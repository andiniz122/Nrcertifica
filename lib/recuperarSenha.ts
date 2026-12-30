import crypto from 'crypto'
import { ehEmailPlaceholder, onlyDigits, validarEmail } from './b2b/validators'

/**
 * Regras do "Esqueci minha senha".
 *
 * Este arquivo nao importa mongoose nem SMTP de proposito: quem chama passa as
 * portas (banco e e-mail), e o teste roda com dublês em memoria.
 *
 * Regras de seguranca:
 *  - a resposta ao visitante nunca diz se a conta existe
 *  - o token so existe no e-mail; o banco guarda o SHA-256
 *  - uso unico, com validade curta
 *  - token, senha, CPF e e-mail nunca vao para o log
 */

/** Validade do link pedido pelo proprio aluno. */
export const VALIDADE_MS = 2 * 60 * 60 * 1000
export const VALIDADE_TEXTO = '2 horas'

/** Pedidos aceitos por conta a cada janela. Acima disso, nada e enviado. */
export const MAX_PEDIDOS_POR_CONTA = 3
export const JANELA_CONTA_MS = 60 * 60 * 1000

export const MOTIVO_ESQUECI = 'esqueci-senha'

export const SENHA_MIN = 8
/** O bcrypt ignora o que passa de 72 bytes: melhor recusar do que cortar calado. */
export const SENHA_MAX_BYTES = 72

export type FiltroConta = { cpf: string } | { email: string }

export interface Conta {
  id: string
  nome: string
  email: string
  ativo: boolean
}

export interface PortasPedido {
  buscarConta(filtro: FiltroConta): Promise<Conta | null>
  contarPedidos(contaId: string, desde: Date): Promise<number>
  gravarToken(t: { contaId: string; tokenHash: string; criadoEm: Date; expiraEm: Date }): Promise<void>
  enviarEmail(m: { para: string; assunto: string; texto: string; html: string }): Promise<void>
}

/** So para log e teste. NUNCA devolver ao visitante: revelaria se a conta existe. */
export type ResultadoPedido = 'enviado' | 'sem-conta' | 'inativa' | 'sem-email' | 'limite'

export function gerarToken(): { token: string; tokenHash: string } {
  const token = crypto.randomBytes(32).toString('hex')
  return { token, tokenHash: hashToken(token) }
}

export function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex')
}

export function tokenValido(token: unknown): token is string {
  return typeof token === 'string' && /^[a-f0-9]{64}$/.test(token)
}

/**
 * Mesma leitura que o login faz em lib/auth.ts: sem "@" e com 11 digitos e CPF,
 * com "@" e e-mail. Devolve null quando nao e nem um nem outro.
 */
export function interpretarLogin(bruto: unknown): FiltroConta | null {
  if (typeof bruto !== 'string') return null
  const login = bruto.trim().slice(0, 254)
  if (login.includes('@')) return validarEmail(login) ? { email: login.toLowerCase() } : null
  const digitos = onlyDigits(login)
  return digitos.length === 11 ? { cpf: digitos } : null
}

export function validarNovaSenha(senha: unknown): string | null {
  if (typeof senha !== 'string' || senha.length < SENHA_MIN) {
    return `A senha deve ter no mínimo ${SENHA_MIN} caracteres.`
  }
  if (Buffer.byteLength(senha, 'utf8') > SENHA_MAX_BYTES) {
    return 'A senha é longa demais. Use até 72 caracteres, sem emojis.'
  }
  return null
}

/** "maria@empresa.com.br" -> "ma***@empresa.com.br". Sem e-mail real, mostra o fim do CPF. */
export function identificarConta(email: string, cpf: string): string {
  if (!email || ehEmailPlaceholder(email)) return `CPF terminado em ${onlyDigits(cpf).slice(-2)}`
  const [usuario, dominio] = email.split('@')
  return `${usuario.slice(0, 2)}***@${dominio ?? ''}`
}

/**
 * O token vai depois do "#", e nao em "?token=": o que vem depois do "#" o
 * navegador nao manda ao servidor, entao ele nao aparece no log do nginx.
 */
export function montarLink(baseUrl: string, token: string): string {
  return `${baseUrl.replace(/\/+$/, '')}/definir-senha#token=${token}`
}

function escaparHtml(v: string): string {
  return v
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

export function montarEmail(nome: string, link: string) {
  const primeiro = String(nome ?? '').trim().split(/\s+/)[0]?.slice(0, 40) || ''
  const ola = primeiro ? `Olá, ${primeiro}.` : 'Olá.'

  const texto = [
    ola,
    '',
    'Recebemos um pedido para criar uma nova senha na sua conta do NR Certifica.',
    '',
    'Abra este link para criar a senha:',
    link,
    '',
    `O link vale por ${VALIDADE_TEXTO} e só pode ser usado uma vez.`,
    '',
    'Se não foi você, ignore este e-mail. Sua senha atual continua a mesma.',
    '',
    'NR Certifica',
  ].join('\n')

  const html = `<!doctype html>
<html lang="pt-BR"><body style="margin:0;background:#EFF2F6;padding:24px;font-family:Arial,Helvetica,sans-serif;color:#1A2433">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;background:#ffffff;border-radius:12px">
<tr><td style="padding:32px;font-size:15px;line-height:1.6">
<p style="margin:0 0 20px;font-size:18px;font-weight:bold;color:#0E1B2B">NR Certifica</p>
<p style="margin:0 0 16px">${escaparHtml(ola)}</p>
<p style="margin:0 0 24px">Recebemos um pedido para criar uma nova senha na sua conta.</p>
<p style="margin:0 0 24px"><a href="${escaparHtml(link)}" style="display:inline-block;background:#E97824;color:#ffffff;text-decoration:none;font-weight:bold;padding:14px 28px;border-radius:8px">Criar nova senha</a></p>
<p style="margin:0 0 16px">O link vale por ${VALIDADE_TEXTO} e só pode ser usado uma vez.</p>
<p style="margin:0 0 16px">Se não foi você, ignore este e-mail. Sua senha atual continua a mesma.</p>
<p style="margin:24px 0 0;font-size:12px;color:#5B6779;word-break:break-all">Se o botão não abrir, copie este endereço no navegador:<br>${escaparHtml(link)}</p>
</td></tr></table>
</td></tr></table>
</body></html>`

  return { assunto: 'NR Certifica: crie uma nova senha', texto, html }
}

export async function processarPedido(
  filtro: FiltroConta,
  baseUrl: string,
  portas: PortasPedido,
  agora: Date = new Date()
): Promise<ResultadoPedido> {
  const conta = await portas.buscarConta(filtro)
  if (!conta) return 'sem-conta'
  if (!conta.ativo) return 'inativa'

  // Cadastro feito pela empresa sem e-mail: o endereco e inventado e nao recebe
  // nada. A tela orienta a pedir a senha ao RH, que tem o botao no painel.
  if (!validarEmail(conta.email) || ehEmailPlaceholder(conta.email)) return 'sem-email'

  const desde = new Date(agora.getTime() - JANELA_CONTA_MS)
  if ((await portas.contarPedidos(conta.id, desde)) >= MAX_PEDIDOS_POR_CONTA) return 'limite'

  // Os links anteriores continuam valendo ate vencer. Se cada pedido anulasse o
  // anterior, qualquer pessoa com o CPF do aluno derrubaria o link dele.
  const { token, tokenHash } = gerarToken()
  await portas.gravarToken({
    contaId: conta.id,
    tokenHash,
    criadoEm: agora,
    expiraEm: new Date(agora.getTime() + VALIDADE_MS),
  })
  await portas.enviarEmail({ para: conta.email, ...montarEmail(conta.nome, montarLink(baseUrl, token)) })
  return 'enviado'
}
