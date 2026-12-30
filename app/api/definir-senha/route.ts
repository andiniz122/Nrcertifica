import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { connectDB } from '../../../lib/db'
import { hashToken, identificarConta, tokenValido, validarNovaSenha } from '../../../lib/recuperarSenha'
import PasswordReset from '../../../models/PasswordReset'
import User from '../../../models/User'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const INVALIDO = 'Este link venceu ou já foi usado.'

function responder(corpo: Record<string, unknown>, status = 200) {
  return NextResponse.json(corpo, { status, headers: { 'Cache-Control': 'no-store' } })
}

/**
 * POST /api/definir-senha
 *   { token }         confere o link, sem gastar
 *   { token, senha }  grava a senha e gasta o link
 *
 * O token vem no corpo, e nao na URL, para nao ficar no log do nginx.
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null)
    const token = body?.token
    if (!tokenValido(token)) return responder({ error: INVALIDO, invalido: true }, 400)

    await connectDB()
    const valido = { tokenHash: hashToken(token), usadoEm: null, expiraEm: { $gt: new Date() } }

    const link = await PasswordReset.findOne(valido)
    const usuario = link && (await User.findById(link.userId).select('email cpf ativo'))
    if (!link || !usuario || usuario.ativo === false) return responder({ error: INVALIDO, invalido: true }, 400)

    if (body.senha === undefined) {
      return responder({ ok: true, conta: identificarConta(usuario.email, usuario.cpf) })
    }

    const erroSenha = validarNovaSenha(body.senha)
    if (erroSenha) return responder({ error: erroSenha }, 400)

    // mesmo custo do pre('save') do User
    const hash = await bcrypt.hash(body.senha, 12)

    // Gasta o link antes de gravar. A condicao vai junto no update: de dois
    // envios simultaneos com o mesmo link, so um passa.
    const gasto = await PasswordReset.updateOne({ _id: link._id, ...valido }, { $set: { usadoEm: new Date() } })
    if (gasto.modifiedCount !== 1) return responder({ error: INVALIDO, invalido: true }, 400)

    // updateOne nao passa pelo pre('save'), entao nao ha hash duplo; e nao
    // revalida o resto do cadastro, que pode ser antigo e incompleto.
    await User.updateOne({ _id: usuario._id }, { $set: { senha: hash, precisa_definir_senha: false } })

    // senha trocada: os outros links abertos desta conta deixam de valer
    await PasswordReset.updateMany({ userId: usuario._id, usadoEm: null }, { $set: { usadoEm: new Date() } })

    console.log(`[DEFINIR-SENHA] senha definida para o usuario ${usuario._id}`)
    return responder({ ok: true })
  } catch (e: any) {
    console.error('[DEFINIR-SENHA] erro', e?.name, e?.code ?? '')
    return responder({ error: 'Não foi possível concluir. Tente de novo em instantes.' }, 500)
  }
}
