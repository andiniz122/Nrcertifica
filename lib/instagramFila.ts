import { connectDB } from './db'
import InstagramPost from '../models/InstagramPost'
import InstagramEstado from '../models/InstagramEstado'
import InstagramLog from '../models/InstagramLog'
import {
  instagramConfigurado, publicarNoInstagram, renovarTokenSeNecessario, verificarConta, metricasDoPost,
} from './instagram'

// Lógica do robô do Instagram, usada pelo cron (/api/cron/instagram) e pelos
// botões do admin. Tudo o que acontece vai para InstagramLog.

export const MAX_TENTATIVAS = 3
const CHECAR_CONTA_A_CADA_MS = 60 * 60_000
const METRICAS_A_CADA_MS = 6 * 60 * 60_000
const METRICAS_DIAS = 45

export async function registrar(
  nivel: 'ok' | 'erro' | 'info', evento: string, mensagem?: string, post?: { _id: unknown; titulo?: string },
) {
  try {
    await InstagramLog.create({ nivel, evento, mensagem, postId: post ? String(post._id) : undefined, titulo: post?.titulo })
  } catch (e) {
    console.error('[INSTAGRAM] log', e)
  }
}

export async function obterEstado(): Promise<any> {
  return (await InstagramEstado.findById('principal').lean()) || { _id: 'principal', pausado: false }
}

async function atualizarEstado(set: Record<string, unknown>) {
  await InstagramEstado.updateOne({ _id: 'principal' }, { $set: set }, { upsert: true })
}

// Publica um post que já foi travado em "publicando".
async function publicarTravado(post: any): Promise<{ ok: boolean; permalink?: string; erro?: string }> {
  try {
    const r = await publicarNoInstagram(post.imagens, post.legenda)
    await InstagramPost.updateOne(
      { _id: post._id },
      { $set: { status: 'publicado', igMediaId: r.id, permalink: r.permalink, publicadoEm: new Date(), erro: null } },
    )
    await registrar('ok', 'publicado', r.permalink, post)
    return { ok: true, permalink: r.permalink }
  } catch (e: any) {
    const msg = String(e?.message || e).slice(0, 500)
    const desistiu = post.tentativas >= MAX_TENTATIVAS
    await InstagramPost.updateOne({ _id: post._id }, { $set: { status: desistiu ? 'erro' : 'aprovado', erro: msg } })
    await registrar('erro', desistiu ? 'falhou' : 'falhou_vai_tentar_de_novo', `Tentativa ${post.tentativas}: ${msg}`, post)
    return { ok: false, erro: msg }
  }
}

// Um ciclo do robô: sinal de vida, token, destravar, publicar o próximo.
export async function processarFila(): Promise<{ publicado?: string; permalink?: string; erro?: string; motivo?: string }> {
  await connectDB()
  await atualizarEstado({ ultimoSinal: new Date() })
  if (!instagramConfigurado()) return { motivo: 'instagram_nao_configurado' }

  const estado = await obterEstado()
  await renovarTokenSeNecessario().catch((e) => registrar('erro', 'token_renovacao', String(e?.message || e)))
  await verificarSaude(estado).catch(() => {})
  await atualizarMetricas(estado).catch((e) => console.error('[INSTAGRAM] métricas', e))

  const presos = (await InstagramPost.find({
    status: 'publicando', publicandoDesde: { $lt: new Date(Date.now() - 15 * 60_000) },
  }).lean()) as any[]
  for (const p of presos) {
    await InstagramPost.updateOne({ _id: p._id }, {
      $set: { status: 'erro', erro: 'Publicação interrompida; confira no Instagram antes de tentar de novo.' },
    })
    await registrar('erro', 'interrompido', 'A publicação parou no meio. Confira no Instagram se o post saiu antes de tentar de novo.', p)
  }

  if (estado.pausado) return { motivo: 'pausado' }

  const post: any = await InstagramPost.findOneAndUpdate(
    { status: 'aprovado', publicarEm: { $lte: new Date() }, tentativas: { $lt: MAX_TENTATIVAS } },
    { $set: { status: 'publicando', publicandoDesde: new Date() }, $inc: { tentativas: 1 } },
    { sort: { publicarEm: 1 }, new: true },
  )
  if (!post) return {}
  const r = await publicarTravado(post)
  return r.ok ? { publicado: post.titulo, permalink: r.permalink } : { erro: r.erro }
}

// Botão "Postar agora" do admin: só para post aprovado ou com erro.
export async function publicarAgora(id: string): Promise<{ ok: boolean; erro?: string; permalink?: string }> {
  await connectDB()
  if (!instagramConfigurado()) return { ok: false, erro: 'Instagram não configurado no servidor' }
  const post: any = await InstagramPost.findOneAndUpdate(
    { _id: id, status: { $in: ['aprovado', 'erro'] } },
    // Manual: se falhar, vai direto para "erro" (sem novas tentativas automáticas).
    { $set: { status: 'publicando', publicandoDesde: new Date(), tentativas: MAX_TENTATIVAS } },
    { new: true },
  )
  if (!post) return { ok: false, erro: 'Só dá para postar agora um post aprovado (ou com erro).' }
  await registrar('info', 'postar_agora', 'Publicação manual pelo admin', post)
  return publicarTravado(post)
}

// Confere token e conta a cada 1 h (ou na hora, se forcar).
export async function verificarSaude(estado?: any, forcar = false) {
  estado = estado || (await obterEstado())
  if (!forcar && estado.verificadoEm && Date.now() - new Date(estado.verificadoEm).getTime() < CHECAR_CONTA_A_CADA_MS) return
  try {
    const conta = await verificarConta()
    await atualizarEstado({ tokenOk: true, tokenErro: null, verificadoEm: new Date(), conta })
    if (estado.tokenOk === false) await registrar('ok', 'token_ok', `Conexão com @${conta.username} voltou a funcionar`)
  } catch (e: any) {
    const msg = String(e?.message || e).slice(0, 500)
    await atualizarEstado({ tokenOk: false, tokenErro: msg, verificadoEm: new Date() })
    if (estado.tokenOk !== false) await registrar('erro', 'token_invalido', msg)
    throw e
  }
}

// Atualiza alcance, curtidas etc. dos posts publicados nos últimos 45 dias, a cada 6 h.
export async function atualizarMetricas(estado?: any, forcar = false) {
  estado = estado || (await obterEstado())
  if (!forcar && estado.metricasEm && Date.now() - new Date(estado.metricasEm).getTime() < METRICAS_A_CADA_MS) return
  await atualizarEstado({ metricasEm: new Date() })
  const posts = (await InstagramPost.find({
    status: 'publicado', igMediaId: { $exists: true }, publicadoEm: { $gte: new Date(Date.now() - METRICAS_DIAS * 86_400_000) },
  }).lean()) as any[]
  for (const p of posts) {
    try {
      const m = await metricasDoPost(p.igMediaId)
      await InstagramPost.updateOne({ _id: p._id }, { $set: { metricas: { ...m, atualizadoEm: new Date(), erro: null } } })
    } catch (e: any) {
      await InstagramPost.updateOne({ _id: p._id }, { $set: { 'metricas.erro': String(e?.message || e).slice(0, 300) } })
    }
  }
}

export async function pausarRobo(pausar: boolean, quem?: string) {
  await connectDB()
  await atualizarEstado({ pausado: pausar, pausadoPor: pausar ? quem : null })
  await registrar('info', pausar ? 'pausado' : 'retomado', quem ? `por ${quem}` : undefined)
}
