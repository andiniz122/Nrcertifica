'use client'
import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { CheckCircle2, Loader2 } from 'lucide-react'

type Estado = 'carregando' | 'invalido' | 'falha' | 'form' | 'ok'

async function chamar(corpo: Record<string, string>) {
  const res = await fetch('/api/definir-senha', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(corpo),
  })
  return { ok: res.ok, dados: await res.json().catch(() => ({})) }
}

/** Link novo: #token=... | Link gerado pelo suporte (gerar-link-senha.cjs): ?token=... */
function lerToken(): string {
  const daHash = new URLSearchParams(window.location.hash.replace(/^#/, '')).get('token')
  return daHash || new URLSearchParams(window.location.search).get('token') || ''
}

const CAMPO = 'w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-red'

export function DefinirSenhaForm() {
  const token = useRef('')
  const [estado, setEstado] = useState<Estado>('carregando')
  const [conta, setConta] = useState('')
  const [senha, setSenha] = useState('')
  const [confirmacao, setConfirmacao] = useState('')
  const [erro, setErro] = useState('')
  const [enviando, setEnviando] = useState(false)

  const conferir = () => {
    setEstado('carregando')
    chamar({ token: token.current })
      .then(({ ok, dados }) => {
        if (ok) { setConta(dados.conta || ''); setEstado('form') }
        else setEstado(dados.invalido ? 'invalido' : 'falha')
      })
      .catch(() => setEstado('falha'))
  }

  useEffect(() => {
    token.current = lerToken()
    if (!token.current) { setEstado('invalido'); return }
    conferir()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const salvar = async (e: React.FormEvent) => {
    e.preventDefault()
    setErro('')
    if (senha.length < 8) { setErro('A senha deve ter no mínimo 8 caracteres.'); return }
    if (senha !== confirmacao) { setErro('As senhas não conferem.'); return }
    setEnviando(true)
    try {
      const { ok, dados } = await chamar({ token: token.current, senha })
      if (ok) {
        // tira o link ja gasto da barra de endereco e do historico
        window.history.replaceState(null, '', '/definir-senha')
        setEstado('ok')
      } else if (dados.invalido) setEstado('invalido')
      else setErro(dados.error || 'Não foi possível salvar. Tente de novo.')
    } catch {
      setErro('Sem conexão. Verifique a internet e tente de novo.')
    } finally {
      setEnviando(false)
    }
  }

  if (estado === 'carregando') {
    return <p className="text-center text-gray-400" role="status">Conferindo o link...</p>
  }

  if (estado === 'falha') {
    return (
      <div className="text-center space-y-4">
        <p className="text-sm text-gray-600">Não foi possível conferir o link agora.</p>
        <button type="button" onClick={conferir} className="btn-primary justify-center">Tentar de novo</button>
      </div>
    )
  }

  if (estado === 'invalido') {
    return (
      <div className="text-center space-y-4">
        <p className="text-sm text-gray-600">Este link venceu ou já foi usado.</p>
        <Link href="/esqueci-senha" className="btn-primary justify-center">Pedir um novo link</Link>
      </div>
    )
  }

  if (estado === 'ok') {
    return (
      <div className="text-center space-y-4" role="status">
        <CheckCircle2 className="mx-auto h-12 w-12 text-brand-success" />
        <p className="text-sm text-gray-600">Pronto, sua nova senha está salva.</p>
        <Link href="/login" className="btn-primary justify-center">Entrar</Link>
      </div>
    )
  }

  return (
    <form onSubmit={salvar} className="space-y-4">
      {conta && <p className="text-center text-sm text-gray-600">Conta: <strong>{conta}</strong></p>}
      <div>
        <label htmlFor="senha" className="block text-sm font-medium text-gray-700 mb-1">Nova senha</label>
        <input id="senha" type="password" required autoComplete="new-password" value={senha} onChange={(e) => setSenha(e.target.value)} placeholder="Mínimo de 8 caracteres" className={CAMPO} />
      </div>
      <div>
        <label htmlFor="confirmacao" className="block text-sm font-medium text-gray-700 mb-1">Repita a senha</label>
        <input id="confirmacao" type="password" required autoComplete="new-password" value={confirmacao} onChange={(e) => setConfirmacao(e.target.value)} className={CAMPO} />
      </div>
      {erro && <p role="alert" className="text-red-500 text-sm text-center">{erro}</p>}
      <button type="submit" disabled={enviando} className="btn-primary w-full justify-center py-3.5 disabled:opacity-50">
        {enviando ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Salvar senha'}
      </button>
    </form>
  )
}
