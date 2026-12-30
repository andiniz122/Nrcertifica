// lib/recuperarSenha.test.ts
// Regras do "Esqueci minha senha", com banco e e-mail em memoria. Dados ficticios.

import { criarLimite, ipDoVisitante } from './limite'
import {
  hashToken, identificarConta, interpretarLogin, montarEmail, montarLink, processarPedido,
  tokenValido, validarNovaSenha, VALIDADE_MS, MAX_PEDIDOS_POR_CONTA, JANELA_CONTA_MS,
  type Conta, type PortasPedido,
} from './recuperarSenha'

let ok = 0
let falhas = 0
function checa(nome: string, passou: boolean) {
  if (passou) ok++
  else falhas++
  console.log(`${passou ? 'ok   ' : 'FALHA'} ${nome}`)
}

const CPF = '00000000191'
const conta = (extra: Partial<Conta> = {}): Conta =>
  ({ id: 'u1', nome: 'Aluno Teste', email: 'aluno@exemplo.com', ativo: true, ...extra })

function cenario(c: Conta | null) {
  const tokens: { contaId: string; tokenHash: string; criadoEm: Date; expiraEm: Date }[] = []
  const emails: { para: string; assunto: string; texto: string; html: string }[] = []
  const filtros: unknown[] = []
  const portas: PortasPedido = {
    async buscarConta(f) { filtros.push(f); return c },
    async contarPedidos(id, desde) { return tokens.filter((t) => t.contaId === id && t.criadoEm > desde).length },
    async gravarToken(t) { tokens.push(t) },
    async enviarEmail(m) { emails.push(m) },
  }
  return { tokens, emails, filtros, portas }
}

const URL_SITE = 'https://site.exemplo'
const AGORA = new Date('2026-12-30T12:00:00Z')

async function main() {
  // ---- leitura do login ----
  const igual = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)
  checa('CPF com pontuacao', igual(interpretarLogin(' 000.000.001-91 '), { cpf: CPF }))
  checa('CPF so numeros', igual(interpretarLogin(CPF), { cpf: CPF }))
  checa('e-mail vira minusculo', igual(interpretarLogin(' Aluno@Exemplo.COM '), { email: 'aluno@exemplo.com' }))
  checa('CPF incompleto e recusado', interpretarLogin('123') === null)
  checa('e-mail incompleto e recusado', interpretarLogin('aluno@') === null)
  checa('objeto no lugar do texto e recusado', interpretarLogin({ $gt: '' }) === null)

  // ---- pedido que envia ----
  {
    const c = cenario(conta())
    const r = await processarPedido({ cpf: CPF }, URL_SITE, c.portas, AGORA)
    checa('envia um e-mail para o endereco do cadastro', r === 'enviado' && c.emails.length === 1 && c.emails[0].para === 'aluno@exemplo.com')
    const token = c.emails[0].texto.match(/#token=([a-f0-9]{64})/)?.[1] ?? ''
    checa('o link traz um token valido', tokenValido(token))
    checa('o token esta depois do #, fora da query', !c.emails[0].texto.includes('?token='))
    checa('o banco guarda so o hash', c.tokens[0].tokenHash === hashToken(token) && !JSON.stringify(c.tokens).includes(token))
    checa('vale 2 horas', c.tokens[0].expiraEm.getTime() - AGORA.getTime() === VALIDADE_MS && VALIDADE_MS === 7_200_000)
    await processarPedido({ cpf: CPF }, URL_SITE, c.portas, AGORA)
    checa('cada pedido gera um token diferente', c.tokens[0].tokenHash !== c.tokens[1].tokenHash)
  }

  // ---- pedidos que nao enviam ----
  for (const [nome, c, esperado] of [
    ['sem conta', null, 'sem-conta'],
    ['conta inativa', conta({ ativo: false }), 'inativa'],
    ['cadastro da empresa sem e-mail', conta({ email: `${CPF}@sem-email.nrcertifica.com.br` }), 'sem-email'],
    ['e-mail vazio', conta({ email: '' }), 'sem-email'],
  ] as const) {
    const s = cenario(c)
    const r = await processarPedido({ cpf: CPF }, URL_SITE, s.portas, AGORA)
    checa(`${nome}: nada enviado nem gravado`, r === esperado && s.emails.length === 0 && s.tokens.length === 0)
  }

  // ---- limite por conta ----
  {
    const c = cenario(conta())
    for (let i = 0; i < MAX_PEDIDOS_POR_CONTA + 2; i++) await processarPedido({ cpf: CPF }, URL_SITE, c.portas, AGORA)
    checa('para no limite por conta', c.emails.length === MAX_PEDIDOS_POR_CONTA)
    const depois = new Date(AGORA.getTime() + JANELA_CONTA_MS + 1)
    checa('libera depois da janela', (await processarPedido({ cpf: CPF }, URL_SITE, c.portas, depois)) === 'enviado')
  }

  // ---- senha, token, link, e-mail ----
  checa('senha com 7 caracteres e recusada', validarNovaSenha('1234567') !== null)
  checa('senha com 8 caracteres passa', validarNovaSenha('12345678') === null)
  checa('senha acima de 72 bytes e recusada', validarNovaSenha('é'.repeat(37)) !== null)
  checa('senha que nao e texto e recusada', validarNovaSenha({ length: 10 }) !== null)
  checa('token fora do formato e recusado', !tokenValido('abc') && !tokenValido({ $ne: null }) && !tokenValido('A'.repeat(64)))
  checa('link sem barra dupla', montarLink('https://site.exemplo/', 'x') === 'https://site.exemplo/definir-senha#token=x')
  checa('nome com HTML e escapado', !montarEmail('<img/src=x>', 'https://x').html.includes('<img'))
  checa('conta mascarada pelo e-mail', identificarConta('aluno@exemplo.com', CPF) === 'al***@exemplo.com')
  checa('sem e-mail real, mostra so o fim do CPF', identificarConta(`${CPF}@sem-email.nrcertifica.com.br`, CPF) === 'CPF terminado em 91')

  // ---- limite por IP ----
  const permitir = criarLimite(2, 1000, 2)
  checa('limite por chave', permitir('a', 0) && permitir('a', 1) && !permitir('a', 2))
  checa('outra chave tem conta propria', permitir('b', 2))
  checa('nova janela libera', permitir('a', 1001))
  const h = (o: Record<string, string>) => ({ get: (n: string) => o[n] ?? null })
  checa('X-Real-IP tem prioridade', ipDoVisitante(h({ 'x-real-ip': '9.9.9.9', 'x-forwarded-for': '1.1.1.1' })) === '9.9.9.9')
  checa('X-Forwarded-For usa o ultimo', ipDoVisitante(h({ 'x-forwarded-for': '1.1.1.1, 8.8.8.8' })) === '8.8.8.8')
  checa('endereco local nao conta como IP', ipDoVisitante(h({ 'x-forwarded-for': '::ffff:127.0.0.1' })) === null)

  console.log(`\n${ok} ok, ${falhas} falha(s)\n`)
  process.exit(falhas ? 1 : 0)
}

void main()
