'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Activity, CheckCircle2, Pause, Play, RefreshCw, XCircle, AlertTriangle, Info } from 'lucide-react'

type Estado = {
  ultimoSinal: string | null
  pausado: boolean
  pausadoPor: string | null
  tokenOk: boolean | null
  tokenErro: string | null
  verificadoEm: string | null
  conta: { username?: string; seguidores?: number; posts?: number } | null
}
type Resumo = {
  naFila: number
  rascunhos: number
  publicados: number
  comErro: number
  proximo: { titulo: string; publicarEm: string } | null
  alcance: number
  curtidas: number
  salvamentos: number
}
type Log = { id: string; em: string; nivel: string; evento: string; mensagem: string | null; titulo: string | null }

const EVENTOS: Record<string, string> = {
  publicado: 'Publicado',
  falhou: 'Falhou (desistiu após 3 tentativas)',
  falhou_vai_tentar_de_novo: 'Falhou, vai tentar de novo',
  interrompido: 'Publicação interrompida',
  postar_agora: 'Postar agora (manual)',
  token_invalido: 'Conexão com o Instagram falhou',
  token_ok: 'Conexão com o Instagram voltou',
  token_renovacao: 'Erro ao renovar o token',
  pausado: 'Robô pausado',
  retomado: 'Robô retomado',
  aprovado: 'Post aprovado',
  editado: 'Post editado',
  cancelado: 'Post cancelado',
  tirado_da_fila: 'Post tirado da fila',
}

const BRT = { timeZone: 'America/Sao_Paulo' } as const
function quando(iso: string) {
  return new Date(iso).toLocaleString('pt-BR', { ...BRT, day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })
}
function haQuanto(iso: string) {
  const min = Math.round((Date.now() - new Date(iso).getTime()) / 60_000)
  if (min < 1) return 'agora há pouco'
  if (min < 60) return `há ${min} min`
  const h = Math.round(min / 60)
  return h < 48 ? `há ${h} h` : `há ${Math.round(h / 24)} dias`
}
const n = (v: number) => v.toLocaleString('pt-BR')

export function InstagramPainel({ configurado, estado, resumo, logs }: { configurado: boolean; estado: Estado; resumo: Resumo; logs: Log[] }) {
  const router = useRouter()
  const [ocupado, setOcupado] = useState(false)
  const [msg, setMsg] = useState<{ ok: boolean; texto: string } | null>(null)

  const vivo = estado.ultimoSinal && Date.now() - new Date(estado.ultimoSinal).getTime() < 12 * 60_000

  async function acao(acao: string) {
    setOcupado(true)
    setMsg(null)
    const r = await fetch('/api/admin/instagram', {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ acao }),
    })
    const j = await r.json().catch(() => ({}))
    setOcupado(false)
    setMsg(r.ok ? { ok: true, texto: 'Feito.' } : { ok: false, texto: j.error || 'Erro' })
    router.refresh()
  }

  return (
    <div className="space-y-6">
      {msg && <p className={`rounded-xl p-3 text-sm ${msg.ok ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>{msg.texto}</p>}

      <div className="grid gap-4 md:grid-cols-3">
        {/* Robô */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
          <p className="text-xs font-semibold uppercase text-gray-400 mb-2 flex items-center gap-1"><Activity className="w-3.5 h-3.5" /> Robô</p>
          {!configurado ? (
            <p className="text-sm text-orange-700">Instagram não configurado no servidor (IG_USER_ID / IG_ACCESS_TOKEN).</p>
          ) : estado.pausado ? (
            <p className="font-semibold text-yellow-700">Pausado{estado.pausadoPor ? ` por ${estado.pausadoPor}` : ''}</p>
          ) : vivo ? (
            <p className="font-semibold text-green-700 flex items-center gap-1"><CheckCircle2 className="w-4 h-4" /> Funcionando</p>
          ) : (
            <p className="font-semibold text-red-700 flex items-center gap-1"><XCircle className="w-4 h-4" /> Parado</p>
          )}
          <p className="text-xs text-gray-500 mt-1">
            Último sinal: {estado.ultimoSinal ? `${quando(estado.ultimoSinal)} (${haQuanto(estado.ultimoSinal)})` : 'nunca'}
          </p>
          {!vivo && configurado && !estado.pausado && (
            <p className="text-xs text-gray-500 mt-1">Na VPS: <code>pm2 restart instagram-bot</code></p>
          )}
          <button disabled={ocupado} onClick={() => acao(estado.pausado ? 'retomar' : 'pausar')}
            className="mt-3 inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 text-sm">
            {estado.pausado ? <><Play className="w-4 h-4" /> Retomar</> : <><Pause className="w-4 h-4" /> Pausar</>}
          </button>
        </div>

        {/* Conta */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
          <p className="text-xs font-semibold uppercase text-gray-400 mb-2">Conexão com o Instagram</p>
          {estado.tokenOk === null ? (
            <p className="text-sm text-gray-500">Ainda não verificada.</p>
          ) : estado.tokenOk ? (
            <p className="font-semibold text-green-700 flex items-center gap-1"><CheckCircle2 className="w-4 h-4" /> OK{estado.conta?.username ? `: @${estado.conta.username}` : ''}</p>
          ) : (
            <p className="font-semibold text-red-700 flex items-center gap-1"><XCircle className="w-4 h-4" /> Falhou</p>
          )}
          {estado.tokenErro && <p className="text-xs text-red-600 mt-1 break-words">{estado.tokenErro}</p>}
          {estado.conta && (
            <p className="text-xs text-gray-500 mt-1">{n(estado.conta.seguidores || 0)} seguidores · {n(estado.conta.posts || 0)} posts</p>
          )}
          {estado.verificadoEm && <p className="text-xs text-gray-400 mt-1">Verificada {haQuanto(estado.verificadoEm)}</p>}
          <button disabled={ocupado || !configurado} onClick={() => acao('verificar')}
            className="mt-3 inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 text-sm">
            <RefreshCw className="w-4 h-4" /> Verificar agora
          </button>
        </div>

        {/* Resumo */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
          <p className="text-xs font-semibold uppercase text-gray-400 mb-2">Posts</p>
          <p className="text-sm text-gray-700">
            <b>{resumo.naFila}</b> na fila · <b>{resumo.publicados}</b> publicados · <b>{resumo.rascunhos}</b> rascunhos
            {resumo.comErro > 0 && <> · <b className="text-red-600">{resumo.comErro} com erro</b></>}
          </p>
          {resumo.proximo && (
            <p className="text-xs text-gray-500 mt-1">Próximo: {quando(resumo.proximo.publicarEm)} · {resumo.proximo.titulo}</p>
          )}
          <p className="text-sm text-gray-700 mt-3">
            Alcance <b>{n(resumo.alcance)}</b> · Curtidas <b>{n(resumo.curtidas)}</b> · Salvos <b>{n(resumo.salvamentos)}</b>
          </p>
          <p className="text-xs text-gray-400">Soma dos posts publicados (atualiza a cada 6 h)</p>
        </div>
      </div>

      {/* Histórico */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <p className="px-5 pt-4 pb-2 text-xs font-semibold uppercase text-gray-400">Histórico</p>
        {logs.length === 0 ? (
          <p className="px-5 pb-5 text-sm text-gray-400">Nada aconteceu ainda.</p>
        ) : (
          <ul className="divide-y divide-gray-50 max-h-96 overflow-y-auto">
            {logs.map((l) => (
              <li key={l.id} className="px-5 py-2.5 flex gap-3 text-sm">
                {l.nivel === 'ok' ? <CheckCircle2 className="w-4 h-4 mt-0.5 flex-shrink-0 text-green-600" />
                  : l.nivel === 'erro' ? <AlertTriangle className="w-4 h-4 mt-0.5 flex-shrink-0 text-red-600" />
                  : <Info className="w-4 h-4 mt-0.5 flex-shrink-0 text-gray-400" />}
                <span className="w-28 flex-shrink-0 text-gray-400">{quando(l.em)}</span>
                <span className="min-w-0">
                  <b className="text-brand-dark">{EVENTOS[l.evento] || l.evento}</b>
                  {l.titulo && <span className="text-gray-600">: {l.titulo}</span>}
                  {l.mensagem && (
                    l.mensagem.startsWith('http')
                      ? <a href={l.mensagem} target="_blank" rel="noreferrer" className="ml-2 text-brand-red underline">ver no Instagram</a>
                      : <span className={`block text-xs break-words ${l.nivel === 'erro' ? 'text-red-600' : 'text-gray-500'}`}>{l.mensagem}</span>
                  )}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
