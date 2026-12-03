'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { AlertTriangle, Check, ExternalLink, Pencil, Send, X } from 'lucide-react'

type Post = {
  id: string
  titulo: string
  legenda: string
  imagens: string[]
  publicarEm: string
  status: string
  revisaoTecnica: boolean
  aprovadoPor: string | null
  erro: string | null
  permalink: string | null
  publicadoEm?: string | null
  metricas?: {
    alcance: number | null
    curtidas: number | null
    comentarios: number | null
    salvamentos: number | null
    compartilhamentos: number | null
    atualizadoEm: string | null
    erro: string | null
  } | null
}

const COR: Record<string, string> = {
  rascunho: 'bg-gray-100 text-gray-700',
  aprovado: 'bg-blue-100 text-blue-700',
  publicando: 'bg-yellow-100 text-yellow-800',
  publicado: 'bg-green-100 text-green-700',
  erro: 'bg-red-100 text-red-700',
}

// ISO -> "AAAA-MM-DDTHH:MM" no horário de Brasília (UTC-3).
function paraInput(iso: string): string {
  return new Date(new Date(iso).getTime() - 3 * 3600_000).toISOString().slice(0, 16)
}
function exibir(iso: string): string {
  return new Date(iso).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo', weekday: 'short', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })
}

export function InstagramFila({ posts }: { posts: Post[] }) {
  const router = useRouter()
  const [editando, setEditando] = useState<string | null>(null)
  const [legenda, setLegenda] = useState('')
  const [data, setData] = useState('')
  const [ocupado, setOcupado] = useState(false)
  const [erro, setErro] = useState('')

  async function acao(id: string, acao: string, extra: Record<string, string> = {}) {
    if (acao === 'publicar_agora' && !window.confirm('Publicar este post no Instagram agora?')) return
    setOcupado(true)
    setErro('')
    const r = await fetch('/api/admin/instagram', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, acao, ...extra }),
    })
    const j = await r.json().catch(() => ({}))
    setOcupado(false)
    if (!r.ok) return setErro(j.error || 'Erro ao salvar')
    setEditando(null)
    router.refresh()
  }

  if (posts.length === 0) return <p className="text-gray-400">Nenhum post na fila.</p>

  return (
    <div className="space-y-4">
      {erro && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{erro}</p>}
      {posts.map((p) => {
        const travado = p.status === 'publicado' || p.status === 'publicando'
        return (
          <div key={p.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
            <div className="flex flex-wrap items-center gap-3 mb-3">
              <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${COR[p.status] || ''}`}>{p.status}</span>
              <span className="text-sm text-gray-500">{exibir(p.publicarEm)}</span>
              <span className="font-semibold text-brand-dark">{p.titulo}</span>
              {p.revisaoTecnica && (
                <span className="inline-flex items-center gap-1 text-xs text-orange-700"><AlertTriangle className="w-3.5 h-3.5" /> revisão técnica</span>
              )}
              {p.permalink && (
                <a href={p.permalink} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs text-brand-red underline">
                  ver no Instagram <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>

            <div className="flex gap-2 overflow-x-auto mb-3">
              {p.imagens.map((img) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={img} src={img} alt="" className="h-28 w-28 flex-shrink-0 rounded-lg object-cover border border-gray-100" />
              ))}
            </div>

            {editando === p.id ? (
              <div className="space-y-2">
                <textarea value={legenda} onChange={(e) => setLegenda(e.target.value)} rows={7} className="w-full rounded-xl border border-gray-200 p-3 text-sm" />
                <input type="datetime-local" value={data} onChange={(e) => setData(e.target.value)} className="rounded-xl border border-gray-200 p-2 text-sm" />
                <span className="ml-2 text-xs text-gray-400">horário de Brasília</span>
                <div className="flex gap-2">
                  <button disabled={ocupado} onClick={() => acao(p.id, 'editar', { legenda, publicarEm: data })} className="rounded-lg bg-brand-dark px-3 py-1.5 text-sm text-white">Salvar</button>
                  <button onClick={() => setEditando(null)} className="rounded-lg border px-3 py-1.5 text-sm">Fechar</button>
                </div>
                <p className="text-xs text-gray-400">Mudar a legenda volta o post para rascunho, para você aprovar de novo.</p>
              </div>
            ) : (
              <p className="whitespace-pre-line text-sm text-gray-700 line-clamp-4">{p.legenda}</p>
            )}

            {p.status === 'publicado' && p.metricas && (
              <p className="mt-2 text-xs text-gray-600">
                Alcance <b>{p.metricas.alcance ?? '–'}</b> · Curtidas <b>{p.metricas.curtidas ?? '–'}</b> · Comentários <b>{p.metricas.comentarios ?? '–'}</b> · Salvos <b>{p.metricas.salvamentos ?? '–'}</b> · Compart. <b>{p.metricas.compartilhamentos ?? '–'}</b>
                {p.metricas.erro && <span className="text-red-600"> (métricas: {p.metricas.erro})</span>}
              </p>
            )}
            {p.erro && p.status !== 'publicado' && <p className="mt-2 text-xs text-red-600">Erro: {p.erro}</p>}
            {p.aprovadoPor && p.status !== 'rascunho' && <p className="mt-2 text-xs text-gray-400">Aprovado por {p.aprovadoPor}</p>}

            {!travado && editando !== p.id && (
              <div className="mt-3 flex flex-wrap gap-2">
                {p.status !== 'aprovado' && (
                  <button disabled={ocupado} onClick={() => acao(p.id, 'aprovar')} className="inline-flex items-center gap-1 rounded-lg bg-green-600 px-3 py-1.5 text-sm text-white">
                    <Check className="w-4 h-4" /> {p.status === 'erro' ? 'Tentar de novo' : 'Aprovar'}
                  </button>
                )}
                {(p.status === 'aprovado' || p.status === 'erro') && (
                  <button disabled={ocupado} onClick={() => acao(p.id, 'publicar_agora')} className="inline-flex items-center gap-1 rounded-lg bg-brand-red px-3 py-1.5 text-sm text-white">
                    <Send className="w-4 h-4" /> {ocupado ? 'Publicando…' : 'Postar agora'}
                  </button>
                )}
                {p.status === 'aprovado' && (
                  <button disabled={ocupado} onClick={() => acao(p.id, 'rascunho')} className="rounded-lg border px-3 py-1.5 text-sm">Tirar da fila</button>
                )}
                <button onClick={() => { setEditando(p.id); setLegenda(p.legenda); setData(paraInput(p.publicarEm)) }} className="inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 text-sm">
                  <Pencil className="w-4 h-4" /> Editar
                </button>
                <button disabled={ocupado} onClick={() => acao(p.id, 'cancelar')} className="inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 text-sm text-red-600">
                  <X className="w-4 h-4" /> Cancelar
                </button>
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
