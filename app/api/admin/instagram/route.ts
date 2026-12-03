import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import mongoose from 'mongoose'
import { authOptions } from '../../../../lib/auth'
import { connectDB } from '../../../../lib/db'
import InstagramPost from '../../../../models/InstagramPost'
import { publicarAgora, pausarRobo, verificarSaude, atualizarMetricas, registrar } from '../../../../lib/instagramFila'

export const dynamic = 'force-dynamic'
export const maxDuration = 300

async function exigirAdmin() {
  const session = await getServerSession(authOptions)
  if (!session || session.user.papel !== 'admin') return null
  return session
}

// Data/hora digitada no admin é horário de Brasília (sem horário de verão).
function dataBrasilia(v: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(v)) return null
  const d = new Date(`${v}:00-03:00`)
  return isNaN(d.getTime()) ? null : d
}

export async function PATCH(req: NextRequest) {
  const session = await exigirAdmin()
  if (!session) return NextResponse.json({ error: 'Acesso negado' }, { status: 403 })
  const body = await req.json().catch(() => ({}))
  const { id, acao } = body as { id?: string; acao?: string }
  const quem = session.user.nome || session.user.email

  // Ações do robô (sem post).
  if (acao === 'pausar' || acao === 'retomar') {
    await pausarRobo(acao === 'pausar', quem)
    return NextResponse.json({ ok: true })
  }
  if (acao === 'verificar') {
    await connectDB()
    try {
      await verificarSaude(undefined, true)
      await atualizarMetricas(undefined, true)
      return NextResponse.json({ ok: true })
    } catch (e: any) {
      return NextResponse.json({ error: `Conexão com o Instagram falhou: ${e?.message || e}` }, { status: 502 })
    }
  }

  if (!id || !mongoose.isValidObjectId(id)) return NextResponse.json({ error: 'Post inválido' }, { status: 400 })

  await connectDB()
  const post: any = await InstagramPost.findById(id)
  if (!post) return NextResponse.json({ error: 'Post não encontrado' }, { status: 404 })
  if (['publicando', 'publicado'].includes(post.status)) {
    return NextResponse.json({ error: 'Post já publicado ou em publicação' }, { status: 409 })
  }

  if (acao === 'publicar_agora') {
    const r = await publicarAgora(id)
    if (!r.ok) return NextResponse.json({ error: r.erro }, { status: 502 })
    return NextResponse.json({ ok: true, permalink: r.permalink })
  }

  switch (acao) {
    case 'aprovar':
      post.status = 'aprovado'
      post.aprovadoPor = quem
      post.aprovadoEm = new Date()
      post.tentativas = 0
      post.erro = undefined
      break
    case 'rascunho':
      post.status = 'rascunho'
      break
    case 'cancelar':
      post.status = 'cancelado'
      break
    case 'editar': {
      if (typeof body.legenda === 'string') {
        const leg = body.legenda.trim()
        if (!leg || leg.length > 2200) return NextResponse.json({ error: 'Legenda vazia ou com mais de 2.200 caracteres' }, { status: 400 })
        post.legenda = leg
      }
      if (typeof body.publicarEm === 'string') {
        const d = dataBrasilia(body.publicarEm)
        if (!d) return NextResponse.json({ error: 'Data inválida' }, { status: 400 })
        post.publicarEm = d
      }
      // Mudou o texto: volta para rascunho e precisa de nova aprovação.
      if (typeof body.legenda === 'string' && post.status === 'aprovado') post.status = 'rascunho'
      break
    }
    default:
      return NextResponse.json({ error: 'Ação inválida' }, { status: 400 })
  }
  await post.save()
  await registrar('info', acao === 'aprovar' ? 'aprovado' : acao === 'editar' ? 'editado' : acao === 'cancelar' ? 'cancelado' : 'tirado_da_fila', quem ? `por ${quem}` : undefined, post)
  return NextResponse.json({ ok: true, status: post.status })
}
