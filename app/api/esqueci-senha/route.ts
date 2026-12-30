import { NextRequest, NextResponse } from 'next/server'
import { connectDB } from '../../../lib/db'
import { enviarEmail } from '../../../lib/email'
import { criarLimite, ipDoVisitante } from '../../../lib/limite'
import { interpretarLogin, processarPedido, MOTIVO_ESQUECI, type PortasPedido } from '../../../lib/recuperarSenha'
import { SITE } from '../../../lib/seo'
import PasswordReset from '../../../models/PasswordReset'
import User from '../../../models/User'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const QUINZE_MIN = 15 * 60 * 1000
const limitePorIp = criarLimite(20, QUINZE_MIN)
const limiteGeral = criarLimite(200, QUINZE_MIN)

const portas: PortasPedido = {
  async buscarConta(filtro) {
    const u = await User.findOne(filtro).select('nome email ativo')
    return u ? { id: String(u._id), nome: u.nome, email: u.email, ativo: u.ativo !== false } : null
  },
  contarPedidos(contaId, desde) {
    return PasswordReset.countDocuments({ userId: contaId, motivo: MOTIVO_ESQUECI, criadoEm: { $gt: desde } })
  },
  async gravarToken({ contaId, tokenHash, criadoEm, expiraEm }) {
    await PasswordReset.create({ userId: contaId, tokenHash, criadoEm, expiraEm, usadoEm: null, motivo: MOTIVO_ESQUECI })
  },
  enviarEmail,
}

/**
 * POST /api/esqueci-senha   body: { login: "CPF ou e-mail" }
 *
 * A resposta e a mesma com ou sem conta, e sai ANTES da busca no banco: nem o
 * texto nem o tempo de resposta mostram quem e aluno.
 */
export async function POST(req: NextRequest) {
  try {
    const ip = ipDoVisitante(req.headers)
    if ((ip && !limitePorIp(ip)) || !limiteGeral('todos')) {
      return NextResponse.json(
        { error: 'Muitos pedidos seguidos. Aguarde 15 minutos e tente de novo.' },
        { status: 429 }
      )
    }

    const body = await req.json().catch(() => null)
    const filtro = interpretarLogin(body?.login)
    if (!filtro) {
      return NextResponse.json({ error: 'Digite o CPF com 11 números ou o e-mail completo.' }, { status: 400 })
    }

    await connectDB() // banco fora do ar vira erro na tela, e nao um "enviamos" falso

    // Processo unico e duradouro no PM2: a tarefa termina depois da resposta.
    void processarPedido(filtro, SITE.url, portas)
      .then((r) => console.log(`[ESQUECI-SENHA] ${r}`))
      .catch((e: any) => {
        // so os codigos: a mensagem do SMTP costuma trazer o e-mail do aluno
        console.error('[ESQUECI-SENHA] falha', e?.name, e?.code ?? '', e?.responseCode ?? '')
      })

    return NextResponse.json({ ok: true })
  } catch (e: any) {
    console.error('[ESQUECI-SENHA] erro', e?.name, e?.code ?? '')
    return NextResponse.json({ error: 'Não foi possível concluir. Tente de novo em instantes.' }, { status: 500 })
  }
}
