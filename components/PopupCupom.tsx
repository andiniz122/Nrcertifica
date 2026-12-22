'use client'

import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import { X, Gift, Copy, CheckCircle2 } from 'lucide-react'
import { CURSOS } from '../lib/seo'
import { NUMERO } from './WhatsAppButton'
import { rastrear } from '../lib/analytics'

// Pop-up de captação nas páginas de curso: nome + WhatsApp em troca de um
// cupom de 10% (uso único, 7 dias). Abre por tempo, rolagem ou intenção de
// saída, e no máximo uma vez a cada 7 dias por navegador.

const CHAVE_VISTO = 'nrc_popup_cupom_visto'
const CHAVE_CUPOM = 'nrc_cupom'
const INTERVALO_MS = 7 * 86400000
const ESPERA_MS = 25000

function ler(k: string): string | null { try { return localStorage.getItem(k) } catch { return null } }
function gravar(k: string, v: string) { try { localStorage.setItem(k, v) } catch {} }

export function PopupCupom() {
  const pathname = usePathname() || ''
  const vendaveis = CURSOS.filter((c) => c.ativo && c.slugBanco)
  // Rota exata primeiro: /nr20/basico e um curso proprio, nao o de /nr20.
  const curso = vendaveis.find((c) => pathname === c.rota) ?? vendaveis.find((c) => pathname.startsWith(c.rota + '/'))
  const [aberto, setAberto] = useState(false)
  const [nome, setNome] = useState('')
  const [whats, setWhats] = useState('')
  const [site, setSite] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [erro, setErro] = useState('')
  const [cupom, setCupom] = useState<{ codigo: string; validoAte: string } | null>(null)
  const [copiado, setCopiado] = useState(false)

  useEffect(() => {
    if (!curso) return
    const visto = Number(ler(CHAVE_VISTO) || 0)
    if (Date.now() - visto < INTERVALO_MS) return

    let feito = false
    const abrir = () => {
      if (feito) return
      feito = true
      gravar(CHAVE_VISTO, String(Date.now()))
      setAberto(true)
      limpar()
    }
    const t = setTimeout(abrir, ESPERA_MS)
    const onScroll = () => {
      const h = document.documentElement
      if (h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight) > 0.6) abrir()
    }
    const onSaida = (e: MouseEvent) => { if (e.clientY <= 0) abrir() }
    window.addEventListener('scroll', onScroll, { passive: true })
    document.addEventListener('mouseleave', onSaida)
    function limpar() {
      clearTimeout(t)
      window.removeEventListener('scroll', onScroll)
      document.removeEventListener('mouseleave', onSaida)
    }
    return limpar
  }, [curso?.rota])

  if (!curso || !aberto) return null

  const nomeCurso = curso.nr && curso.nr.startsWith('NR') ? curso.nr : curso.nomeCurto

  const enviar = async (e: React.FormEvent) => {
    e.preventDefault()
    setErro('')
    setEnviando(true)
    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nome, whatsapp: whats, curso: curso.slugBanco, pagina: pathname, site }),
      })
      const d = await res.json()
      if (!res.ok) throw new Error(d.error || 'Erro ao gerar o cupom')
      setCupom({ codigo: d.cupom, validoAte: d.validoAte })
      gravar(CHAVE_CUPOM, d.cupom)
      rastrear({ nome: 'lead', pagina: pathname, curso: curso.slugBanco || undefined })
    } catch (e: any) {
      setErro(e.message)
    } finally {
      setEnviando(false)
    }
  }

  const copiar = async () => {
    if (!cupom) return
    try { await navigator.clipboard.writeText(cupom.codigo); setCopiado(true) } catch {}
  }

  const linkWhats = cupom
    ? `https://wa.me/${NUMERO}?text=${encodeURIComponent(
        `Olá! Sou ${nome.trim().split(/\s+/)[0]} e peguei o cupom ${cupom.codigo} de 10% para o curso ${nomeCurso}. Pode me ajudar com a matrícula?`
      )}`
    : ''

  return (
    <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-black/50 p-4" role="dialog" aria-modal="true" aria-labelledby="popup-cupom-titulo">
      <div className="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
        <button onClick={() => setAberto(false)} aria-label="Fechar" className="absolute right-3 top-3 p-1 text-gray-400 hover:text-gray-600">
          <X className="h-5 w-5" />
        </button>

        {!cupom ? (
          <form onSubmit={enviar}>
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-orange-100">
              <Gift className="h-6 w-6 text-brand-red" />
            </div>
            <h2 id="popup-cupom-titulo" className="font-display text-xl font-bold text-brand-dark">
              Ganhe 10% de desconto no {nomeCurso}
            </h2>
            <p className="mt-1 mb-4 text-sm text-gray-500">
              Deixe seu nome e WhatsApp e receba agora um cupom válido por 7 dias.
            </p>
            <input value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Seu nome" required autoComplete="given-name"
              className="mb-2 w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm focus:border-brand-red focus:outline-none" />
            <input value={whats} onChange={(e) => setWhats(e.target.value)} placeholder="WhatsApp com DDD" required inputMode="tel" autoComplete="tel"
              className="mb-2 w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm focus:border-brand-red focus:outline-none" />
            <input value={site} onChange={(e) => setSite(e.target.value)} tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
            {erro && <p className="mb-2 text-sm text-red-600">{erro}</p>}
            <button type="submit" disabled={enviando} className="btn-primary w-full justify-center disabled:opacity-60">
              {enviando ? 'Gerando...' : 'Quero meu cupom'}
            </button>
            <p className="mt-3 text-[11px] leading-snug text-gray-400">
              Ao enviar, você aceita receber contato da NR Certifica pelo WhatsApp sobre este curso. Sem spam.
            </p>
          </form>
        ) : (
          <div className="text-center">
            <CheckCircle2 className="mx-auto mb-3 h-12 w-12 text-green-500" />
            <h2 id="popup-cupom-titulo" className="font-display text-xl font-bold text-brand-dark">Seu cupom de 10%</h2>
            <button onClick={copiar} className="mx-auto mt-3 flex items-center gap-2 rounded-xl border-2 border-dashed border-brand-red px-5 py-3 font-mono text-lg font-bold tracking-wider text-brand-red">
              {cupom.codigo} <Copy className="h-4 w-4" />
            </button>
            <p className="mt-2 text-xs text-gray-500">
              {copiado ? 'Copiado! ' : ''}Válido até {new Date(cupom.validoAte).toLocaleDateString('pt-BR')}. Ele já vem preenchido no checkout.
            </p>
            <a href={linkWhats} target="_blank" rel="noopener noreferrer"
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] px-4 py-3 font-semibold text-white hover:opacity-90">
              Receber no WhatsApp
            </a>
            <button onClick={() => setAberto(false)} className="mt-2 w-full py-2 text-sm text-gray-500 hover:text-brand-dark">
              Continuar vendo o curso
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
