import { NextRequest, NextResponse } from 'next/server'
import { processarFila } from '../../../../lib/instagramFila'

export const dynamic = 'force-dynamic'
export const maxDuration = 300

// Chamado a cada 5 min pelo robô (scripts/instagram-bot.js) com o header
// x-cron-secret. Publica no máximo 1 post por chamada, o mais antigo vencido.
export async function POST(req: NextRequest) {
  const segredo = process.env.CRON_SECRET
  if (!segredo || req.headers.get('x-cron-secret') !== segredo) {
    return NextResponse.json({ error: 'Acesso negado' }, { status: 403 })
  }
  const r = await processarFila()
  if (r.erro) return NextResponse.json({ ok: false, erro: r.erro }, { status: 500 })
  if (r.motivo) return NextResponse.json({ ok: r.motivo === 'pausado', motivo: r.motivo })
  return NextResponse.json({ ok: true, publicado: r.publicado || null, permalink: r.permalink })
}
