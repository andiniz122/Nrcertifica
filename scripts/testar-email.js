/**
 * Manda UM e-mail de teste pela mesma configuracao do "Esqueci minha senha".
 * Nao le nem altera o banco.
 *
 * Uso: node scripts/testar-email.js voce@exemplo.com
 */
require('dotenv').config({ path: '.env.local' })
const nodemailer = require('nodemailer')

const para = process.argv[2]
if (!/^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]{2,}$/.test(para || '')) {
  console.error('Uso: node scripts/testar-email.js voce@exemplo.com')
  process.exit(1)
}

// espelha lib/email.ts
const host = process.env.EMAIL_SMTP_HOST || '127.0.0.1'
const port = Number(process.env.EMAIL_SMTP_PORT || 25)
const user = process.env.EMAIL_SMTP_USER
const pass = process.env.EMAIL_SMTP_PASS
const local = ['127.0.0.1', '::1', 'localhost'].includes(host)

nodemailer
  .createTransport({
    host,
    port,
    secure: port === 465,
    ignoreTLS: local,
    requireTLS: !local && port !== 465,
    auth: user && pass ? { user, pass } : undefined,
    name: 'nrcertifica.com.br',
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 20000,
  })
  .sendMail({
    from: process.env.EMAIL_FROM || 'NR Certifica <contato@nrcertifica.com.br>',
    to: { name: '', address: para },
    subject: 'NR Certifica: teste de envio',
    text: 'Se este e-mail chegou, o envio do site está funcionando.',
  })
  .then((r) => console.log('ENVIO ACEITO:', r.response))
  .catch((e) => {
    console.error('ENVIO FALHOU:', e.code || '', e.message)
    process.exit(1)
  })
