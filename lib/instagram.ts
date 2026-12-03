import { SITE } from './seo'

// Publicação pela API do Instagram (login do Facebook / conta profissional
// ligada a uma Página). Fluxo: cria um contêiner por imagem, espera o
// contêiner ficar FINISHED e chama media_publish.
//
// Env:
//   IG_USER_ID        id da conta do Instagram (não é o @)
//   IG_ACCESS_TOKEN   token do usuário do sistema (não expira)
//   META_GRAPH_VERSION opcional, ex.: v23.0

const VERSAO = process.env.META_GRAPH_VERSION || 'v23.0'
const BASE = `https://graph.facebook.com/${VERSAO}`

export function instagramConfigurado(): boolean {
  return Boolean(process.env.IG_USER_ID && process.env.IG_ACCESS_TOKEN)
}

export function urlPublica(img: string): string {
  return img.startsWith('http') ? img : `${SITE.url}${img.startsWith('/') ? '' : '/'}${img}`
}

async function graph(path: string, params: Record<string, string>, method: 'GET' | 'POST' = 'POST') {
  const qs = new URLSearchParams({ ...params, access_token: process.env.IG_ACCESS_TOKEN! })
  const url = method === 'GET' ? `${BASE}/${path}?${qs}` : `${BASE}/${path}`
  const res = await fetch(url, method === 'GET' ? { cache: 'no-store' } : { method, body: qs, cache: 'no-store' })
  const json: any = await res.json().catch(() => ({}))
  if (!res.ok || json.error) {
    const e = json.error
    throw new Error(e ? `${e.message} (code ${e.code}${e.error_subcode ? '/' + e.error_subcode : ''})` : `HTTP ${res.status}`)
  }
  return json
}

const espera = (ms: number) => new Promise((r) => setTimeout(r, ms))

async function aguardarContainer(id: string) {
  for (let i = 0; i < 20; i++) {
    const { status_code, status } = await graph(id, { fields: 'status_code,status' }, 'GET')
    if (status_code === 'FINISHED') return
    if (status_code === 'ERROR' || status_code === 'EXPIRED') throw new Error(`Contêiner ${id}: ${status || status_code}`)
    await espera(3000)
  }
  throw new Error(`Contêiner ${id} não ficou pronto a tempo`)
}

export async function publicarNoInstagram(imagens: string[], legenda: string): Promise<{ id: string; permalink?: string }> {
  if (!instagramConfigurado()) throw new Error('IG_USER_ID / IG_ACCESS_TOKEN não configurados')
  if (imagens.length < 1 || imagens.length > 10) throw new Error('O post precisa ter de 1 a 10 imagens')
  const ig = process.env.IG_USER_ID!

  let creation: string
  if (imagens.length === 1) {
    const c = await graph(`${ig}/media`, { image_url: urlPublica(imagens[0]), caption: legenda })
    creation = c.id
  } else {
    const filhos: string[] = []
    for (const img of imagens) {
      const c = await graph(`${ig}/media`, { image_url: urlPublica(img), is_carousel_item: 'true' })
      filhos.push(c.id)
    }
    for (const f of filhos) await aguardarContainer(f)
    const c = await graph(`${ig}/media`, { media_type: 'CAROUSEL', children: filhos.join(','), caption: legenda })
    creation = c.id
  }
  await aguardarContainer(creation)
  const pub = await graph(`${ig}/media_publish`, { creation_id: creation })
  let permalink: string | undefined
  try {
    permalink = (await graph(pub.id, { fields: 'permalink' }, 'GET')).permalink
  } catch {}
  return { id: pub.id, permalink }
}
