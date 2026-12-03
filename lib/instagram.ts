import { SITE } from './seo'
import InstagramToken from '../models/InstagramToken'

// Publicação pela API do Instagram. Fluxo: cria um contêiner por imagem,
// espera o contêiner ficar FINISHED e chama media_publish.
//
// Dois jeitos de conectar (IG_LOGIN, ou detectado pelo prefixo do token):
//   instagram           API com login do Instagram, graph.instagram.com. Não
//                       precisa de Página do Facebook. O token dura 60 dias e
//                       é renovado sozinho toda semana (guardado no banco).
//   facebook            graph.facebook.com, token de usuário do sistema que não
//                       expira (é o que o painel "login unificado" gera). Sem
//                       renovação.
//
// Env:
//   IG_USER_ID        id da conta do Instagram (não é o @)
//   IG_ACCESS_TOKEN   token inicial
//   IG_LOGIN          opcional: instagram | facebook
//   META_GRAPH_VERSION opcional, ex.: v23.0

const VERSAO = process.env.META_GRAPH_VERSION || 'v23.0'
// Sem IG_LOGIN, decide pelo token: tokens do login do Instagram começam com
// "IG"; tokens de usuário do sistema / login do Facebook começam com "EA".
const LOGIN_INSTAGRAM = process.env.IG_LOGIN
  ? process.env.IG_LOGIN !== 'facebook'
  : (process.env.IG_ACCESS_TOKEN || '').startsWith('IG')
const HOST = LOGIN_INSTAGRAM ? 'https://graph.instagram.com' : 'https://graph.facebook.com'
const BASE = `${HOST}/${VERSAO}`
const RENOVAR_A_CADA_MS = 7 * 24 * 3600_000

let tokenAtual: string | undefined

async function obterToken(): Promise<string> {
  if (!LOGIN_INSTAGRAM) return process.env.IG_ACCESS_TOKEN!
  const doc: any = await InstagramToken.findById('principal').lean()
  tokenAtual = doc?.token || process.env.IG_ACCESS_TOKEN!
  return tokenAtual!
}

// Renova o token do login do Instagram (válido por 60 dias) uma vez por semana.
export async function renovarTokenSeNecessario(): Promise<void> {
  if (!LOGIN_INSTAGRAM || !instagramConfigurado()) return
  const doc: any = await InstagramToken.findById('principal').lean()
  if (!doc) {
    // Primeiro uso: guarda o token do .env e renova daqui a ~1 dia (a Meta só
    // renova tokens com mais de 24 h).
    await InstagramToken.create({ _id: 'principal', token: process.env.IG_ACCESS_TOKEN!, renovadoEm: new Date(Date.now() - RENOVAR_A_CADA_MS + 24 * 3600_000) })
    return
  }
  if (Date.now() - new Date(doc.renovadoEm).getTime() < RENOVAR_A_CADA_MS) return
  const atual = doc.token
  const res = await fetch(
    `${HOST}/refresh_access_token?grant_type=ig_refresh_token&access_token=${encodeURIComponent(atual)}`,
    { cache: 'no-store' },
  )
  const j: any = await res.json().catch(() => ({}))
  if (!res.ok || !j.access_token) {
    console.error('[INSTAGRAM] falha ao renovar token:', j.error?.message || res.status)
    return
  }
  await InstagramToken.updateOne(
    { _id: 'principal' },
    { $set: { token: j.access_token, renovadoEm: new Date(), expiraEm: new Date(Date.now() + (j.expires_in || 0) * 1000) } },
    { upsert: true },
  )
}

export function instagramConfigurado(): boolean {
  return Boolean(process.env.IG_USER_ID && process.env.IG_ACCESS_TOKEN)
}

export function urlPublica(img: string): string {
  return img.startsWith('http') ? img : `${SITE.url}${img.startsWith('/') ? '' : '/'}${img}`
}

async function graph(path: string, params: Record<string, string>, method: 'GET' | 'POST' = 'POST') {
  const qs = new URLSearchParams({ ...params, access_token: tokenAtual || process.env.IG_ACCESS_TOKEN! })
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
  await obterToken()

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

export type ContaInstagram = { username?: string; seguidores?: number; posts?: number }

// Confere se o token funciona e traz os dados básicos da conta.
export async function verificarConta(): Promise<ContaInstagram> {
  await obterToken()
  const j = await graph(process.env.IG_USER_ID!, { fields: 'username,followers_count,media_count' }, 'GET')
  return { username: j.username, seguidores: j.followers_count, posts: j.media_count }
}

export type MetricasPost = { alcance?: number; curtidas?: number; comentarios?: number; salvamentos?: number; compartilhamentos?: number }

const NOMES: Record<string, keyof MetricasPost> = {
  reach: 'alcance', likes: 'curtidas', comments: 'comentarios', saved: 'salvamentos', shares: 'compartilhamentos',
}

// Métricas de um post publicado (insights do Instagram).
export async function metricasDoPost(mediaId: string): Promise<MetricasPost> {
  await obterToken()
  const j = await graph(`${mediaId}/insights`, { metric: Object.keys(NOMES).join(',') }, 'GET')
  const out: MetricasPost = {}
  for (const d of j.data || []) {
    const chave = NOMES[d.name]
    const v = d.total_value?.value ?? d.values?.[0]?.value
    if (chave && typeof v === 'number') out[chave] = v
  }
  return out
}
