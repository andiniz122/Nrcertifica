import { connectDB } from '../../../lib/db'
import Order from '../../../models/Order'
import '../../../models/User'
import { CURSOS, SITE } from '../../../lib/seo'
import { MessageCircle, ShoppingCart, Clock } from 'lucide-react'

export const dynamic = 'force-dynamic'

// Carrinhos abandonados: o checkout exige login, então todo pedido pendente
// tem nome, e-mail e (quase sempre) telefone. Esta tela lista quem começou a
// pagar e não concluiu, com um botão de WhatsApp com a mensagem pronta.

const MIN_IDADE_MIN = 30 // dá tempo de o PIX/boleto compensar
const MAX_IDADE_DIAS = 14

function rotaDoSlug(slug?: string): string {
  const c = CURSOS.find((c) => c.slugBanco === slug)
  return c ? c.rota : '/cursos'
}

function primeiroNome(nome?: string): string {
  const n = (nome || '').trim().split(/\s+/)[0] || ''
  return n ? n.charAt(0).toUpperCase() + n.slice(1).toLowerCase() : ''
}

function linkWhats(telefone: string, nome: string, curso: string, rota: string): string | null {
  let fone = (telefone || '').replace(/\D/g, '')
  if (fone.length < 10) return null
  if (!fone.startsWith('55')) fone = '55' + fone
  const ola = nome ? `Oi, ${nome}! ` : 'Oi! '
  const msg =
    `${ola}Aqui é da NR Certifica. Vi que você começou a matrícula no curso ${curso} e não chegou a finalizar. ` +
    `Ficou alguma dúvida ou deu algum problema no pagamento? Posso te ajudar por aqui. ` +
    `O link do curso: ${SITE.url}${rota}`
  return `https://wa.me/${fone}?text=${encodeURIComponent(msg)}`
}

function idade(d: Date): string {
  const min = Math.floor((Date.now() - new Date(d).getTime()) / 60000)
  if (min < 60) return `${min} min`
  const h = Math.floor(min / 60)
  if (h < 24) return `${h} h`
  return `${Math.floor(h / 24)} d`
}

export default async function AdminRecuperacao() {
  await connectDB()

  const agora = Date.now()
  const pendentes = (await Order.find({
    status: 'pendente',
    criadoEm: {
      $lte: new Date(agora - MIN_IDADE_MIN * 60000),
      $gte: new Date(agora - MAX_IDADE_DIAS * 86400000),
    },
  })
    .sort({ criadoEm: -1 })
    .populate('usuario_id', 'nome email telefone')
    .lean()) as any[]

  // Quem já pagou depois não entra na lista
  const usuarios = Array.from(new Set(pendentes.map((p) => String(p.usuario_id?._id || p.usuario_id))))
  const pagos = (await Order.find({ status: 'aprovado', usuario_id: { $in: usuarios } })
    .select('usuario_id criadoEm')
    .lean()) as any[]
  const ultimoPago = new Map<string, number>()
  for (const p of pagos) {
    const k = String(p.usuario_id)
    ultimoPago.set(k, Math.max(ultimoPago.get(k) || 0, new Date(p.criadoEm).getTime()))
  }

  // Um por aluno (o pedido pendente mais recente)
  const vistos = new Set<string>()
  const lista = pendentes.filter((p) => {
    const k = String(p.usuario_id?._id || p.usuario_id)
    if (vistos.has(k)) return false
    vistos.add(k)
    const pago = ultimoPago.get(k)
    return !(pago && pago >= new Date(p.criadoEm).getTime())
  })

  const valorEmAberto = lista.reduce((s, p) => s + (p.total || 0), 0)

  return (
    <div className="p-8">
      <div className="mb-6">
        <h1 className="font-display text-2xl font-bold text-brand-dark flex items-center gap-2">
          <ShoppingCart className="w-6 h-6 text-brand-red" /> Recuperar carrinhos
        </h1>
        <p className="text-gray-400 text-sm mt-1">
          Pedidos pendentes há mais de {MIN_IDADE_MIN} min e menos de {MAX_IDADE_DIAS} dias, sem compra aprovada depois.
          {' '}{lista.length} aluno(s), R$ {valorEmAberto.toLocaleString('pt-BR', { minimumFractionDigits: 2 })} em aberto.
        </p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Aluno</th>
              <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Cursos</th>
              <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Valor</th>
              <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Há</th>
              <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Contato</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {lista.length === 0 ? (
              <tr><td colSpan={5} className="text-center py-12 text-gray-400">Nenhum carrinho para recuperar agora</td></tr>
            ) : lista.map((o) => {
              const u = o.usuario_id || {}
              const titulos = (o.itens || []).map((i: any) => i.titulo).filter(Boolean)
              const whats = linkWhats(u.telefone, primeiroNome(u.nome), titulos.join(' + ') || 'NR', rotaDoSlug(o.itens?.[0]?.slug))
              return (
                <tr key={String(o._id)} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4">
                    <p className="font-medium text-brand-dark text-sm">{u.nome || '—'}</p>
                    <p className="text-xs text-gray-400">{u.email}</p>
                    {u.telefone && <p className="text-xs text-gray-400">{u.telefone}</p>}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-col gap-0.5">
                      {titulos.map((t: string, i: number) => <span key={i} className="text-xs text-gray-600">{t}</span>)}
                    </div>
                  </td>
                  <td className="px-6 py-4 font-bold text-brand-dark">R$ {o.total?.toFixed(2).replace('.', ',')}</td>
                  <td className="px-6 py-4 text-xs text-gray-500">
                    <span className="inline-flex items-center gap-1"><Clock className="w-3.5 h-3.5" />{idade(o.criadoEm)}</span>
                  </td>
                  <td className="px-6 py-4">
                    {whats ? (
                      <a href={whats} target="_blank" rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#25D366] text-white text-xs font-semibold hover:opacity-90">
                        <MessageCircle className="w-4 h-4" /> WhatsApp
                      </a>
                    ) : (
                      <a href={`mailto:${u.email}`} className="text-xs text-brand-red underline">E-mail</a>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
