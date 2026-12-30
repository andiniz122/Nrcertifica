import nodemailer, { type Transporter } from 'nodemailer'

/**
 * Envio de e-mail do proprio site (transacional).
 *
 * Padrao: Postfix da mesma VPS, em 127.0.0.1:25, sem senha. Ele ja atende o
 * dominio nrcertifica.com.br e assina com DKIM. As variaveis EMAIL_* so
 * precisam existir se um dia o envio sair por outro servidor.
 *
 * Nao usar para prospeccao: isso sai pelo SendGrid, em outro subdominio, para
 * nao prejudicar a entrega destes avisos.
 */
const HOSTS_LOCAIS = new Set(['127.0.0.1', '::1', 'localhost'])

let transporte: Transporter | null = null

function obterTransporte(): Transporter {
  if (transporte) return transporte

  const host = process.env.EMAIL_SMTP_HOST || '127.0.0.1'
  const port = Number(process.env.EMAIL_SMTP_PORT || 25)
  const user = process.env.EMAIL_SMTP_USER
  const pass = process.env.EMAIL_SMTP_PASS
  const local = HOSTS_LOCAIS.has(host)

  transporte = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    // Dentro da propria maquina nao ha TLS a validar (o certificado do Postfix e
    // de outro nome). Para fora, TLS e obrigatorio.
    ignoreTLS: local,
    requireTLS: !local && port !== 465,
    auth: user && pass ? { user, pass } : undefined,
    name: 'nrcertifica.com.br',
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 20_000,
  })
  return transporte
}

export async function enviarEmail(m: { para: string; assunto: string; texto: string; html: string }): Promise<void> {
  await obterTransporte().sendMail({
    from: process.env.EMAIL_FROM || 'NR Certifica <contato@nrcertifica.com.br>',
    // objeto, e nao texto: assim o endereco nunca e lido como lista de destinatarios
    to: { name: '', address: m.para },
    subject: m.assunto,
    text: m.texto,
    html: m.html,
    headers: { 'Auto-Submitted': 'auto-generated' },
  })
}
