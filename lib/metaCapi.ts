import crypto from 'crypto'

// Meta Conversions API: envia a compra direto do servidor (webhook do Mercado
// Pago). Isso pega as vendas por PIX/boleto, em que o aluno não volta para
// /pagamento/sucesso, e as que o bloqueador de anúncio esconderia do Pixel.
// Precisa de META_CAPI_TOKEN no servidor; o Pixel padrão é o "NR Certifica Site".

const sha256 = (v: string) => crypto.createHash('sha256').update(v.trim().toLowerCase()).digest('hex')

type DadosCompra = {
  orderId: string
  total: number
  slugs: string[]
  email?: string
  telefone?: string
  fbclid?: string
  fbclidTs?: string
}

export async function enviarCompraMeta(d: DadosCompra): Promise<void> {
  const pixel = process.env.META_PIXEL_ID || process.env.NEXT_PUBLIC_META_PIXEL_ID || '4503952363187876'
  const token = process.env.META_CAPI_TOKEN
  if (!pixel || !token) return

  const user_data: Record<string, unknown> = {}
  if (d.email) user_data.em = [sha256(d.email)]
  const fone = (d.telefone || '').replace(/\D/g, '')
  if (fone) user_data.ph = [sha256(fone.startsWith('55') ? fone : '55' + fone)]
  user_data.external_id = [sha256(d.orderId)]
  if (d.fbclid) {
    const ts = Date.parse(d.fbclidTs || '') || Date.now()
    user_data.fbc = `fb.1.${ts}.${d.fbclid}`
  }

  const body = {
    data: [
      {
        event_name: 'Purchase',
        event_time: Math.floor(Date.now() / 1000),
        event_id: 'purchase_' + d.orderId,
        action_source: 'website',
        event_source_url: (process.env.NEXT_PUBLIC_URL || 'https://www.nrcertifica.com.br') + '/pagamento/sucesso',
        user_data,
        custom_data: {
          currency: 'BRL',
          value: d.total,
          content_type: 'product',
          content_ids: d.slugs,
          order_id: d.orderId,
        },
      },
    ],
  }

  const res = await fetch(`https://graph.facebook.com/${process.env.META_GRAPH_VERSION || "v26.0"}/${pixel}/events?access_token=${encodeURIComponent(token)}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  if (!res.ok) console.error('[META CAPI]', res.status, (await res.text()).slice(0, 300))
}
