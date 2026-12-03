import { connectDB } from '../../../lib/db'
import Lead from '../../../models/Lead'
import Coupon from '../../../models/Coupon'
import { CURSOS } from '../../../lib/seo'
import { origemDe } from '../../../lib/attribution'
import { UserPlus, MessageCircle } from 'lucide-react'

export const dynamic = 'force-dynamic'

function nomeCurso(slug?: string): string {
  const c = CURSOS.find((c) => c.slugBanco === slug)
  return c ? (c.nr.startsWith('NR') ? c.nr : c.nomeCurto) : slug || '—'
}

export default async function AdminLeads() {
  await connectDB()
  const leads = (await Lead.find().sort({ criadoEm: -1 }).limit(300).lean()) as any[]
  const codigos = leads.map((l) => l.cupom).filter(Boolean)
  const cupons = (await Coupon.find({ codigo: { $in: codigos } }).select('codigo usos').lean()) as any[]
  const usado = new Set(cupons.filter((c) => c.usos > 0).map((c) => c.codigo))
  const convertidos = leads.filter((l) => usado.has(l.cupom)).length

  return (
    <div className="p-8">
      <div className="mb-6">
        <h1 className="font-display text-2xl font-bold text-brand-dark flex items-center gap-2">
          <UserPlus className="w-6 h-6 text-brand-red" /> Leads do cupom
        </h1>
        <p className="text-gray-400 text-sm mt-1">
          {leads.length} lead(s) (últimos 300), {convertidos} usaram o cupom.
        </p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              {['Lead', 'Curso', 'Cupom', 'Origem', 'Data', 'Contato'].map((h) => (
                <th key={h} className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {leads.length === 0 ? (
              <tr><td colSpan={6} className="text-center py-12 text-gray-400">Nenhum lead ainda</td></tr>
            ) : leads.map((l) => {
              const primeiro = String(l.nome || '').split(/\s+/)[0]
              const curso = nomeCurso(l.curso_slug)
              const msg = `Oi, ${primeiro}! Aqui é da NR Certifica. Seu cupom ${l.cupom} de 10% para o ${curso} vale até ${new Date(l.cupomValidoAte).toLocaleDateString('pt-BR')}. Posso te ajudar a fazer a matrícula?`
              return (
                <tr key={String(l._id)} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4">
                    <p className="font-medium text-brand-dark text-sm">{l.nome}</p>
                    <p className="text-xs text-gray-400">+{l.whatsapp}</p>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">{curso}</td>
                  <td className="px-6 py-4 text-xs">
                    <span className="font-mono">{l.cupom}</span>
                    {usado.has(l.cupom) && <span className="ml-2 rounded-full bg-green-100 px-2 py-0.5 font-semibold text-green-700">usado</span>}
                  </td>
                  <td className="px-6 py-4 text-xs text-gray-500">{origemDe(l.atribuicao?.last || l.atribuicao?.first)}</td>
                  <td className="px-6 py-4 text-xs text-gray-400">{new Date(l.criadoEm).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' })}</td>
                  <td className="px-6 py-4">
                    <a href={`https://wa.me/${l.whatsapp}?text=${encodeURIComponent(msg)}`} target="_blank" rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#25D366] text-white text-xs font-semibold hover:opacity-90">
                      <MessageCircle className="w-4 h-4" /> WhatsApp
                    </a>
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
