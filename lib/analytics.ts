'use client'

// Camada única de eventos de marketing. Cada evento vai para o GA4 (gtag) e
// para o Meta Pixel (fbq) quando eles estiverem carregados. Sem IDs
// configurados, tudo vira no-op: rastreamento nunca pode quebrar a página.

export type ItemAnalytics = { slug: string; titulo: string; preco: number }

type Evento =
  | { nome: 'view_item'; item: ItemAnalytics }
  | { nome: 'add_to_cart'; item: ItemAnalytics }
  | { nome: 'begin_checkout'; itens: ItemAnalytics[]; total: number }
  | { nome: 'purchase'; itens?: ItemAnalytics[]; total?: number; orderId: string }
  | { nome: 'whatsapp_click'; pagina: string }
  | { nome: 'lead'; pagina: string; curso?: string }

const META: Record<Evento['nome'], string> = {
  view_item: 'ViewContent',
  add_to_cart: 'AddToCart',
  begin_checkout: 'InitiateCheckout',
  purchase: 'Purchase',
  whatsapp_click: 'Contact',
  lead: 'Lead',
}

function gaItens(itens: ItemAnalytics[]) {
  return itens.map((i) => ({ item_id: i.slug, item_name: i.titulo, price: i.preco, quantity: 1 }))
}

export function rastrear(ev: Evento): void {
  try {
    const w = window as any
    const gtag = typeof w.gtag === 'function' ? w.gtag : null
    const fbq = typeof w.fbq === 'function' ? w.fbq : null

    const itens: ItemAnalytics[] =
      'item' in ev ? [ev.item] : 'itens' in ev && ev.itens ? ev.itens : []
    const valor =
      'total' in ev && typeof ev.total === 'number'
        ? ev.total
        : itens.reduce((s, i) => s + (i.preco || 0), 0)

    if (ev.nome === 'lead') {
      gtag?.('event', 'generate_lead', { method: 'popup_cupom', page_path: ev.pagina, item_id: ev.curso })
      fbq?.('track', 'Lead', { content_name: ev.curso || ev.pagina })
      return
    }

    if (ev.nome === 'whatsapp_click') {
      gtag?.('event', 'generate_lead', { method: 'whatsapp', page_path: ev.pagina })
      fbq?.('track', 'Contact', { content_name: ev.pagina })
      return
    }

    const gaParams: Record<string, unknown> = { currency: 'BRL', value: valor, items: gaItens(itens) }
    if (ev.nome === 'purchase') gaParams.transaction_id = ev.orderId
    gtag?.('event', ev.nome, gaParams)

    const metaParams = {
      currency: 'BRL',
      value: valor,
      content_type: 'product',
      content_ids: itens.map((i) => i.slug),
      num_items: itens.length || undefined,
    }
    // eventID igual ao da Conversions API (webhook) para o Meta deduplicar
    const opts = ev.nome === 'purchase' ? { eventID: 'purchase_' + ev.orderId } : undefined
    fbq?.('track', META[ev.nome], metaParams, opts)
  } catch {
    /* nunca quebrar a página por causa de rastreamento */
  }
}
