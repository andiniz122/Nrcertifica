'use client'
import { useState } from 'react'
import Link from 'next/link'
import { Loader2, MailCheck } from 'lucide-react'
import { SITE } from '../../../lib/seo'

const WHATS = `${SITE.whatsappUrl}?text=${encodeURIComponent('Ola! Preciso de ajuda para recuperar minha senha.')}`

/** Aparece sempre, com ou sem conta: por isso pode falar de quem nao tem e-mail. */
function SemEmail() {
  return (
    <div className="rounded-xl bg-brand-light p-4 text-sm text-gray-600 space-y-2">
      <p className="font-semibold text-brand-dark">Sua empresa fez o seu cadastro?</p>
      <p>
        Se ela não informou seu e-mail, o link não chega até você. Peça uma senha nova ao RH: no painel da
        empresa, a chave ao lado do seu nome é o botão <strong>Gerar nova senha</strong>.
      </p>
      <p>
        Não conseguiu?{' '}
        <a href={WHATS} target="_blank" rel="noopener noreferrer" className="text-brand-red font-semibold hover:underline">
          Fale com o suporte no WhatsApp
        </a>
      </p>
    </div>
  )
}

export function EsqueciSenhaForm() {
  const [login, setLogin] = useState('')
  const [erro, setErro] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [enviado, setEnviado] = useState(false)

  const enviar = async (e: React.FormEvent) => {
    e.preventDefault()
    setErro('')
    setEnviando(true)
    try {
      const res = await fetch('/api/esqueci-senha', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ login }),
      })
      const d = await res.json().catch(() => ({}))
      if (res.ok) setEnviado(true)
      else setErro(d.error || 'Não foi possível concluir. Tente de novo em instantes.')
    } catch {
      setErro('Sem conexão. Verifique a internet e tente de novo.')
    } finally {
      setEnviando(false)
    }
  }

  if (enviado) {
    return (
      <div className="space-y-5">
        <div className="text-center" role="status">
          <MailCheck className="mx-auto mb-3 h-12 w-12 text-brand-success" />
          <p className="text-sm text-gray-600">
            Se houver uma conta com esse CPF ou e-mail, o link para criar a nova senha chega em alguns minutos no{' '}
            <strong>e-mail do cadastro</strong>. Ele vale por 2 horas.
          </p>
          <p className="mt-2 text-sm text-gray-600">Não chegou? Veja também a caixa de spam.</p>
        </div>
        <SemEmail />
        <div className="flex justify-between text-sm">
          <button type="button" onClick={() => setEnviado(false)} className="text-brand-red font-semibold hover:underline">
            Tentar de novo
          </button>
          <Link href="/login" className="text-brand-red font-semibold hover:underline">Voltar para o login</Link>
        </div>
      </div>
    )
  }

  return (
    <form onSubmit={enviar} className="space-y-4">
      <p className="text-sm text-gray-600">
        Digite o CPF ou o e-mail da sua conta. Vamos mandar um link para o e-mail do cadastro.
      </p>
      <div>
        <label htmlFor="login" className="block text-sm font-medium text-gray-700 mb-1">E-mail ou CPF</label>
        <input
          id="login"
          type="text"
          required
          autoComplete="username"
          autoCapitalize="none"
          maxLength={254}
          value={login}
          onChange={(e) => setLogin(e.target.value)}
          placeholder="seu@email.com ou 000.000.000-00"
          className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-red"
        />
      </div>
      {erro && <p role="alert" className="text-red-500 text-sm text-center">{erro}</p>}
      <button type="submit" disabled={enviando} className="btn-primary w-full justify-center py-3.5 disabled:opacity-50">
        {enviando ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Enviar link'}
      </button>
      <SemEmail />
      <p className="text-center text-sm">
        <Link href="/login" className="text-brand-red font-semibold hover:underline">Voltar para o login</Link>
      </p>
    </form>
  )
}
