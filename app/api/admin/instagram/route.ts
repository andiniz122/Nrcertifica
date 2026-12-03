import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import mongoose from 'mongoose'
import { authOptions } from '../../../../lib/auth'
import { connectDB } from '../../../../lib/db'
import InstagramPost from '../../../../models/InstagramPost'

export const dynamic = 'force-dynamic'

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
  if (!id || !mongoose.isValidObjectId(id)) return NextResponse.json({ error: 'Post inválido' }, { status: 400 })

  await connectDB()
  const post: any = await InstagramPost.findById(id)
  if (!post) return NextResponse.json({ error: 'Post não encontrado' }, { status: 404 })
  if (['publicando', 'publicado'].includes(post.status)) {
    return NextResponse.json({ error: 'Post já publicado ou em publicação' }, { status: 409 })
  }

  switch (acao) {
    case 'aprovar':
      post.status = 'aprovado'
      post.aprovadoPor = session.user.nome || session.user.email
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
  return NextResponse.json({ ok: true, status: post.status })
}
