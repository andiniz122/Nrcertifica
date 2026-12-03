'use client'
import { useState, useEffect } from 'react'
import { rastrear } from '../../../lib/analytics'
import { useCart } from '../../../components/CartProvider'
import { Header } from '../../../components/Header'
import { Footer } from '../../../components/Footer'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { ShieldCheck, Loader2, BookOpen, Tag, X } from 'lucide-react'

export default function Checkout() {
  const { itens, total, limparCarrinho } = useCart()
  const { data: session, status } = useSession()
  const router = useRouter()
  const [carregando, setCarregando] = useState(false)
  const [erro, setErro] = useState('')
  const [cupomInput, setCupomInput] = useState('')
  const [cupomAplicado, setCupomAplicado] = useState<{
    codigo: string; subtotal: number; desconto: number; total: number
  } | null>(null)
  const [cupomErro, setCupomErro] = useState('')
  const [validandoCupom, setValidandoCupom] = useState(false)

  // Carrinho mudou: o desconto precisa ser revalidado
  useEffect(() => { setCupomAplicado(null) }, [itens.length])

  // Cupom do pop-up de captação: já entra preenchido
  useEffect(() => {
    try {
      const salvo = localStorage.getItem('nrc_cupom')
      if (salvo) setCupomInput((v) => v || salvo)
    } catch {}
  }, [])

  useEffect(() => {
    if (status === 'loading') return
    if (!session) {
      router.replace('/login?redirect=/checkout')
      return
    }
    if (itens.length === 0) {
      router.replace('/carrinho')
    }
  }, [status, session, itens.length, router])

  if (status === 'loading' || !session || itens.length === 0) {
    return (
      <>
        <Header />
        <main className="min-h-screen bg-brand-light py-12 px-4 flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-brand-dark" />
        </main>
      </>
    )
  }

  const fmt = (n: number) => `R$ ${n.toFixed(2).replace('.', ',')}`

  const handleAplicarCupom = async () => {
    const codigo = cupomInput.trim()
    if (!codigo) return
    setValidandoCupom(true)
    setCupomErro('')
    try {
      const res = await fetch('/api/cupom/validar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ itens, cupom: codigo }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Cupom inválido')
      setCupomAplicado({
        codigo: data.codigo, subtotal: data.subtotal, desconto: data.desconto, total: data.total,
      })
    } catch (e: any) {
      setCupomAplicado(null)
      setCupomErro(e.message)
    } finally {
      setValidandoCupom(false)
    }
  }

  const removerCupom = () => {
    setCupomAplicado(null)
    setCupomInput('')
    setCupomErro('')
  }

  const handlePagar = async () => {
    setCarregando(true)
    setErro('')

    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ itens, cupom: cupomAplicado?.codigo }),
      })

      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Erro ao criar pedido')

      rastrear({
        nome: 'begin_checkout',
        itens: itens.map((i) => ({ slug: i.slug, titulo: i.titulo, preco: i.preco })),
        total: cupomAplicado?.total ?? total,
      })

      // Redireciona para o Checkout Pro do Mercado Pago
      window.location.href = data.checkout_url
    } catch (e: any) {
      setErro(e.message)
      setCarregando(false)
    }
  }

  return (
    <>
      <Header />
      <main className="min-h-screen bg-brand-light py-12 px-4">
        <div className="max-w-2xl mx-auto">
          <h1 className="font-display text-3xl font-bold text-brand-dark mb-8">Finalizar compra</h1>

          {/* Dados do comprador */}
          <div className="card mb-6">
            <h2 className="font-semibold text-brand-dark mb-4">Seus dados</h2>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <p className="text-gray-400 text-xs">Nome</p>
                <p className="font-medium text-brand-dark">{session.user.nome}</p>
              </div>
              <div>
                <p className="text-gray-400 text-xs">CPF</p>
                <p className="font-medium text-brand-dark">{session.user.cpf}</p>
              </div>
              <div className="col-span-2">
                <p className="text-gray-400 text-xs">E-mail</p>
                <p className="font-medium text-brand-dark">{session.user.email}</p>
              </div>
            </div>
            <p className="text-xs text-gray-400 mt-3">
              * Estes dados serão utilizados no certificado. Se precisar corrigir algo,{' '}
              <a href="/perfil" className="text-brand-red hover:underline">edite seu perfil</a>.
            </p>
          </div>

          {/* Cursos */}
          <div className="card mb-6">
            <h2 className="font-semibold text-brand-dark mb-4">Cursos selecionados</h2>
            <div className="space-y-3">
              {itens.map(item => (
                <div key={item.slug} className="flex items-center gap-3">
                  <div className="w-9 h-9 bg-brand-red/10 rounded-lg flex items-center justify-center flex-shrink-0">
                    <BookOpen className="w-4 h-4 text-brand-red" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-brand-dark">{item.titulo}</p>
                    <p className="text-xs text-gray-400">{item.carga_horaria}</p>
                  </div>
                  <p className="font-semibold text-brand-dark">
                    R$ {item.preco.toFixed(2).replace('.', ',')}
                  </p>
                </div>
              ))}
            </div>
            {/* Cupom de desconto */}
            <div className="border-t border-gray-100 mt-4 pt-4">
              {cupomAplicado ? (
                <div className="flex items-center justify-between bg-green-50 border border-green-200 rounded-lg px-3 py-2 text-sm">
                  <span className="flex items-center gap-2 text-green-700 font-medium">
                    <Tag className="w-4 h-4" /> Cupom {cupomAplicado.codigo} aplicado
                  </span>
                  <button
                    type="button"
                    onClick={removerCupom}
                    className="text-gray-400 hover:text-red-600"
                    aria-label="Remover cupom"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={cupomInput}
                      onChange={e => setCupomInput(e.target.value.toUpperCase())}
                      onKeyDown={e => { if (e.key === 'Enter') handleAplicarCupom() }}
                      placeholder="Cupom de desconto"
                      className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm uppercase focus:outline-none focus:border-brand-red"
                    />
                    <button
                      type="button"
                      onClick={handleAplicarCupom}
                      disabled={validandoCupom || !cupomInput.trim()}
                      className="px-4 py-2 rounded-lg bg-brand-dark text-white text-sm font-medium disabled:opacity-50"
                    >
                      {validandoCupom ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Aplicar'}
                    </button>
                  </div>
                  {cupomErro && <p className="text-xs text-red-600 mt-2">{cupomErro}</p>}
                </>
              )}
            </div>

            {cupomAplicado && (
              <div className="mt-4 space-y-1 text-sm">
                <div className="flex justify-between text-gray-500">
                  <span>Subtotal</span>
                  <span>{fmt(cupomAplicado.subtotal)}</span>
                </div>
                <div className="flex justify-between text-green-700 font-medium">
                  <span>Desconto ({cupomAplicado.codigo})</span>
                  <span>- {fmt(cupomAplicado.desconto)}</span>
                </div>
              </div>
            )}

            <div className="border-t border-gray-100 mt-4 pt-4 flex justify-between">
              <span className="font-bold text-brand-dark">Total</span>
              <span className="font-bold text-brand-red text-xl">
                {fmt(cupomAplicado ? cupomAplicado.total : total)}
              </span>
            </div>
          </div>

          {/* Métodos de pagamento */}
          <div className="card mb-6">
            <h2 className="font-semibold text-brand-dark mb-3">Formas de pagamento</h2>
            <div className="flex gap-3 text-sm text-gray-500">
              <span className="bg-gray-100 rounded-lg px-3 py-1.5">💳 Cartão</span>
              <span className="bg-gray-100 rounded-lg px-3 py-1.5">🏦 Pix</span>
              <span className="bg-gray-100 rounded-lg px-3 py-1.5">📄 Boleto</span>
            </div>
            <p className="text-xs text-gray-400 mt-3">
              Pagamento processado pelo Mercado Pago. Seus dados estão seguros.
            </p>
          </div>

          {erro && (
            <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 mb-4 text-sm">
              {erro}
            </div>
          )}

          <button
            onClick={handlePagar}
            disabled={carregando}
            className="btn-primary w-full justify-center text-base py-4 disabled:opacity-50"
          >
            {carregando ? (
              <><Loader2 className="w-5 h-5 animate-spin" /> Aguarde...</>
            ) : (
              <><ShieldCheck className="w-5 h-5" /> Ir para pagamento</>
            )}
          </button>
          <p className="text-center text-xs text-gray-400 mt-3">
            Você será redirecionado para o ambiente seguro do Mercado Pago
          </p>
        </div>
      </main>
      <Footer />
    </>
  )
}
