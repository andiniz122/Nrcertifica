import { connectDB } from '../../../lib/db'
import InstagramPost from '../../../models/InstagramPost'
import { instagramConfigurado } from '../../../lib/instagram'
import { InstagramFila } from '../../../components/admin/InstagramFila'
import { Instagram } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default async function AdminInstagram() {
  await connectDB()
  const posts = (await InstagramPost.find({ status: { $ne: 'cancelado' } }).sort({ publicarEm: 1 }).limit(200).lean()) as any[]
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
  }))
  const fila = dados.filter((p) => p.status === 'aprovado').length

  return (
    <div className="p-8">
      <div className="mb-6">
        <h1 className="font-display text-2xl font-bold text-brand-dark flex items-center gap-2">
          <Instagram className="w-6 h-6 text-brand-red" /> Instagram
        </h1>
        <p className="text-gray-400 text-sm mt-1">
          {fila} post(s) aprovado(s) na fila. O robô publica sozinho no horário; rascunhos só saem depois de aprovados.
        </p>
        {!instagramConfigurado() && (
          <p className="mt-3 rounded-xl border border-orange-200 bg-orange-50 p-3 text-sm text-gray-700">
            O Instagram ainda não está conectado (faltam IG_USER_ID e IG_ACCESS_TOKEN no .env). Os posts ficam na fila e saem assim que conectar.
          </p>
        )}
      </div>
      <InstagramFila posts={dados} />
    </div>
  )
}
