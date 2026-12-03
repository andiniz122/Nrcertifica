import { connectDB } from '../../../lib/db'
import InstagramPost from '../../../models/InstagramPost'
import InstagramEstado from '../../../models/InstagramEstado'
import InstagramLog from '../../../models/InstagramLog'
import { instagramConfigurado } from '../../../lib/instagram'
import { InstagramFila } from '../../../components/admin/InstagramFila'
import { InstagramPainel } from '../../../components/admin/InstagramPainel'
import { Megaphone } from 'lucide-react'

export const dynamic = 'force-dynamic'

const iso = (d?: Date | string | null) => (d ? new Date(d).toISOString() : null)

export default async function AdminMarketing() {
  await connectDB()
  const [posts, estado, logs] = await Promise.all([
    InstagramPost.find({ status: { $ne: 'cancelado' } }).sort({ publicarEm: 1 }).limit(200).lean() as Promise<any[]>,
    InstagramEstado.findById('principal').lean() as Promise<any>,
    InstagramLog.find().sort({ em: -1 }).limit(60).lean() as Promise<any[]>,
  ])

  const dados = posts.map((p) => ({
    id: String(p._id),
    titulo: p.titulo,
    legenda: p.legenda,
    imagens: p.imagens,
    publicarEm: new Date(p.publicarEm).toISOString(),
    status: p.status,
    revisaoTecnica: !!p.revisaoTecnica,
    aprovadoPor: p.aprovadoPor || null,
    erro: p.erro || null,
    permalink: p.permalink || null,
    publicadoEm: iso(p.publicadoEm),
    metricas: p.metricas
      ? {
          alcance: p.metricas.alcance ?? null,
          curtidas: p.metricas.curtidas ?? null,
          comentarios: p.metricas.comentarios ?? null,
          salvamentos: p.metricas.salvamentos ?? null,
          compartilhamentos: p.metricas.compartilhamentos ?? null,
          atualizadoEm: iso(p.metricas.atualizadoEm),
          erro: p.metricas.erro || null,
        }
      : null,
  }))

  const publicados = dados.filter((p) => p.status === 'publicado')
  const soma = (k: 'alcance' | 'curtidas' | 'salvamentos') => publicados.reduce((t, p) => t + (p.metricas?.[k] || 0), 0)
  const proximo = dados.find((p) => p.status === 'aprovado')

  return (
    <div className="p-8">
      <div className="mb-6">
        <h1 className="font-display text-2xl font-bold text-brand-dark flex items-center gap-2">
          <Megaphone className="w-6 h-6 text-brand-red" /> Marketing: Instagram
        </h1>
        <p className="text-gray-400 text-sm mt-1">
          O robô publica sozinho os posts aprovados no horário. Rascunhos só saem depois de aprovados.
        </p>
      </div>

      <InstagramPainel
        configurado={instagramConfigurado()}
        estado={{
          ultimoSinal: iso(estado?.ultimoSinal),
          pausado: !!estado?.pausado,
          pausadoPor: estado?.pausadoPor || null,
          tokenOk: estado?.tokenOk ?? null,
          tokenErro: estado?.tokenErro || null,
          verificadoEm: iso(estado?.verificadoEm),
          conta: estado?.conta?.username ? estado.conta : null,
        }}
        resumo={{
          naFila: dados.filter((p) => p.status === 'aprovado').length,
          rascunhos: dados.filter((p) => p.status === 'rascunho').length,
          publicados: publicados.length,
          comErro: dados.filter((p) => p.status === 'erro').length,
          proximo: proximo ? { titulo: proximo.titulo, publicarEm: proximo.publicarEm } : null,
          alcance: soma('alcance'),
          curtidas: soma('curtidas'),
          salvamentos: soma('salvamentos'),
        }}
        logs={logs.map((l) => ({
          id: String(l._id), em: iso(l.em)!, nivel: l.nivel, evento: l.evento, mensagem: l.mensagem || null, titulo: l.titulo || null,
        }))}
      />

      <h2 className="font-display text-lg font-bold text-brand-dark mt-10 mb-3">Posts</h2>
      <InstagramFila posts={dados} />
    </div>
  )
}
