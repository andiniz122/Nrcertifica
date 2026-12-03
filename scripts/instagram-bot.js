/**
 * Robô do Instagram: a cada 5 minutos pede ao site para publicar o próximo
 * post aprovado e vencido da fila (/admin/instagram).
 *
 * Na VPS:  pm2 start scripts/instagram-bot.js --name instagram-bot && pm2 save
 * Env (.env.local): CRON_SECRET e, opcional, BOT_SITE_URL (padrão http://127.0.0.1:3002)
 */
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env.local') })

const SITE = process.env.BOT_SITE_URL || 'http://127.0.0.1:3002'
const INTERVALO = 5 * 60_000
let rodando = false

async function ciclo() {
  if (rodando) return
  rodando = true
  try {
    // Publica em sequência enquanto houver post vencido (máx. 3 por ciclo).
    for (let i = 0; i < 3; i++) {
      const res = await fetch(`${SITE}/api/cron/instagram`, {
        method: 'POST',
        headers: { 'x-cron-secret': process.env.CRON_SECRET || '' },
      })
      const j = await res.json().catch(() => ({}))
      if (j.publicado) console.log(new Date().toISOString(), 'publicado:', j.publicado, j.permalink || '')
      else if (j.erro) console.error(new Date().toISOString(), 'erro:', j.erro)
      else if (j.motivo) console.log(new Date().toISOString(), j.motivo)
      if (!j.publicado) break
    }
  } catch (e) {
    console.error(new Date().toISOString(), 'falha ao chamar o site:', e.message)
  } finally {
    rodando = false
  }
}

if (!process.env.CRON_SECRET) console.warn('CRON_SECRET não definido: o site vai recusar as chamadas.')
console.log('instagram-bot iniciado, verificando a cada 5 min em', SITE)
ciclo()
setInterval(ciclo, INTERVALO)
