import { NextRequest, NextResponse } from 'next/server'
import crypto from 'crypto'
import { connectDB } from '../../../lib/db'
import Lead from '../../../models/Lead'
import Coupon from '../../../models/Coupon'
import { lerAtribuicao } from '../../../lib/attribution'

export const dynamic = 'force-dynamic'

const PERCENTUAL = 10
const VALIDADE_DIAS = 7

function normalizarWhats(v: unknown): string | null {
  let d = String(v || '').replace(/\D/g, '')
  if (d.startsWith('55') && d.length >= 12) d = d.slice(2)
  if (d.length < 10 || d.length > 11) return null
  return '55' + d
}

function novoCodigo(): string {
  // sem 0/O/1/I para não confundir quem digita
  const abc = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  const b = crypto.randomBytes(6)
  let s = ''
  for (let i = 0; i < 6; i++) s += abc[b[i] % abc.length]
  return 'DESC10-' + s
}

// Cria o lead e um cupom de uso único de 10%, válido por 7 dias.
// O mesmo WhatsApp recebe de volta o cupom ainda válido, em vez de um novo.
export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null)
    const nome = String(body?.nome || '').trim().slice(0, 80)
    const whatsapp = normalizarWhats(body?.whatsapp)
    if (nome.length < 2 || !whatsapp) {
      return NextResponse.json({ error: 'Informe seu nome e um WhatsApp com DDD.' }, { status: 400 })
    }
    if (body?.site) return NextResponse.json({ error: 'Erro' }, { status: 400 }) // honeypot

    await connectDB()

    const existente: any = await Lead.findOne({ whatsapp, cupomValidoAte: { $gt: new Date() } })
      .sort({ criadoEm: -1 })
      .lean()
    if (existente?.cupom) {
      const c: any = await Coupon.findOne({ codigo: existente.cupom }).lean()
      if (c && c.ativo && c.usos < c.maxUsos) {
        return NextResponse.json({ cupom: existente.cupom, validoAte: existente.cupomValidoAte, percentual: PERCENTUAL })
      }
    }

    const validoAte = new Date(Date.now() + VALIDADE_DIAS * 86400000)
    let codigo = ''
    for (let i = 0; i < 5 && !codigo; i++) {
      const tentativa = novoCodigo()
      try {
        await Coupon.create({ codigo: tentativa, tipo: 'percentual', valor: PERCENTUAL, maxUsos: 1, validoAte, ativo: true })
        codigo = tentativa
      } catch (e: any) {
        if (e?.code !== 11000) throw e
      }
    }
    if (!codigo) throw new Error('não gerou código único')

    await Lead.create({
      nome,
      whatsapp,
      curso_slug: String(body?.curso || '').slice(0, 60) || undefined,
      pagina: String(body?.pagina || '').slice(0, 120) || undefined,
      cupom: codigo,
      cupomValidoAte: validoAte,
      atribuicao: lerAtribuicao(req),
    })

    return NextResponse.json({ cupom: codigo, validoAte, percentual: PERCENTUAL })
  } catch (error) {
    console.error('[LEADS]', error)
    return NextResponse.json({ error: 'Não foi possível gerar o cupom agora. Tente de novo.' }, { status: 500 })
  }
}
