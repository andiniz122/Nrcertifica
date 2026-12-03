import { NextRequest, NextResponse } from 'next/server'
import { connectDB } from '../../../../lib/db'
import InstagramPost from '../../../../models/InstagramPost'
import { instagramConfigurado, publicarNoInstagram, renovarTokenSeNecessario } from '../../../../lib/instagram'

export const dynamic = 'force-dynamic'
export const maxDuration = 300

const MAX_TENTATIVAS = 3

// Chamado a cada 5 min pelo robô (scripts/instagram-bot.js) com o header
// x-cron-secret. Publica no máximo 1 post por chamada, o mais antigo vencido.
export async function POST(req: NextRequest) {
  const segredo = process.env.CRON_SECRET
  if (!segredo || req.headers.get('x-cron-secret') !== segredo) {
    return NextResponse.json({ error: 'Acesso negado' }, { status: 403 })
  }
  if (!instagramConfigurado()) return NextResponse.json({ ok: false, motivo: 'instagram_nao_configurado' })

  await connectDB()
  await renovarTokenSeNecessario().catch((e) => console.error('[INSTAGRAM] renovar token', e))
  // Destrava posts presos em "publicando" há mais de 15 min (processo caiu no meio).
  await InstagramPost.updateMany(
    { status: 'publicando', publicandoDesde: { $lt: new Date(Date.now() - 15 * 60_000) } },
    { $set: { status: 'erro', erro: 'Publicação interrompida; confira no Instagram antes de tentar de novo.' } },
  )

  const post: any = await InstagramPost.findOneAndUpdate(
    { status: 'aprovado', publicarEm: { $lte: new Date() }, tentativas: { $lt: MAX_TENTATIVAS } },
    { $set: { status: 'publicando', publicandoDesde: new Date() }, $inc: { tentativas: 1 } },
    { sort: { publicarEm: 1 }, new: true },
  )
  if (!post) return NextResponse.json({ ok: true, publicado: null })

  try {
    const r = await publicarNoInstagram(post.imagens, post.legenda)
    await InstagramPost.updateOne(
      { _id: post._id },
      { $set: { status: 'publicado', igMediaId: r.id, permalink: r.permalink, publicadoEm: new Date(), erro: null } },
    )
    return NextResponse.json({ ok: true, publicado: post.titulo, permalink: r.permalink })
  } catch (e: any) {
    const msg = String(e?.message || e).slice(0, 500)
    const desistiu = post.tentativas >= MAX_TENTATIVAS
    await InstagramPost.updateOne({ _id: post._id }, { $set: { status: desistiu ? 'erro' : 'aprovado', erro: msg } })
    console.error('[INSTAGRAM]', post.titulo, msg)
    return NextResponse.json({ ok: false, erro: msg }, { status: 500 })
  }
}
