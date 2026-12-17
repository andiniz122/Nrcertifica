import Link from 'next/link'
import { ChevronDown } from 'lucide-react'
import type { Curso } from '../lib/seo'
import { RESPONSAVEL } from '../lib/seo'
import { GUIAS } from '../lib/guias'

// Perguntas frequentes da página de curso. As respostas são montadas a partir
// dos dados já validados em lib/seo.ts (carga horária, reciclagem, base
// normativa), para não criar texto normativo novo aqui.
// Sem JSON-LD FAQPage de propósito (ver lib/schemas.ts): o ganho é o conteúdo
// visível, que responde as buscas e é citado por buscadores com IA.

type Pergunta = { p: string; r: React.ReactNode }

function perguntas(curso: Curso): Pergunta[] {
  const nome = curso.nr.startsWith('NR') ? curso.nr : curso.nome
  const ehNR = curso.nr.startsWith('NR')
  const rec = curso.reciclagem
  const lista: Pergunta[] = [
    {
      p: `O curso ${nome} online tem certificado?`,
      r: (
        <>
          Sim. Depois de concluir os módulos e ser aprovado na prova final, o certificado em PDF é liberado na hora,
          emitido sob responsabilidade técnica de {RESPONSAVEL.nome} ({RESPONSAVEL.crea}). Cada certificado tem um
          código que qualquer empresa pode conferir em <Link href="/validar" className="text-brand-red underline">nrcertifica.com.br/validar</Link>.
        </>
      ),
    },
    {
      p: `Quanto tempo dura o curso ${nome}?`,
      r: <>A carga horária é de {curso.cargaHoraria}, 100% online. O acesso é liberado logo após o pagamento e você estuda no seu ritmo, pelo celular ou computador.</>,
    },
  ]

  if (ehNR) {
    if (rec.periodicaFixa && rec.periodicidade) {
      const anos = rec.validFor?.match(/^P(\d+)Y$/)?.[1]
      lista.push({
        p: `De quanto em quanto tempo preciso fazer a reciclagem da ${curso.nr}?`,
        r: (
          <>
            A periodicidade é {rec.periodicidade.charAt(0).toLowerCase() + rec.periodicidade.slice(1)}{anos ? ` (a cada ${anos} anos)` : ''}{rec.base ? `, conforme ${rec.base}` : ''}.
            {rec.situacoes?.length ? <> Além do prazo, a reciclagem também é exigida em caso de: {rec.situacoes.map((s) => s.replace(/\.$/, '').toLowerCase()).join('; ')}.</> : null}
            {rec.temPagina ? <> Veja a <Link href={`${curso.rota}/reciclagem`} className="text-brand-red underline">reciclagem {curso.nr}</Link>.</> : null}
          </>
        ),
      })
    } else if (rec.base) {
      lista.push({ p: `A ${curso.nr} tem prazo de reciclagem?`, r: <>{rec.base}</> })
    }
  } else {
    lista.push({
      p: 'O certificado tem validade?',
      r: <>Não. Por ser um curso livre de capacitação profissional, o certificado não tem data de vencimento.</>,
    })
  }

  lista.push(
    {
      p: 'Quais são as formas de pagamento?',
      r: <>Pix, boleto ou cartão de crédito em até 3x, pelo Mercado Pago. No Pix e no cartão a matrícula é liberada assim que o pagamento é aprovado.</>,
    },
    {
      p: 'Posso matricular a equipe da minha empresa?',
      r: <>Sim. Empresas compram vagas em lote e distribuem para os funcionários, com acompanhamento pelo painel. Veja os <Link href="/empresas" className="text-brand-red underline">planos para empresas</Link>.</>,
    },
  )
  return lista
}

export function FaqCurso({ curso }: { curso: Curso }) {
  const itens = perguntas(curso)
  const guias = GUIAS.filter((g) => g.rotaCurso === curso.rota)
  return (
    <section className="py-16 px-4 bg-white">
      <div className="max-w-3xl mx-auto">
        <h2 className="font-display text-2xl font-bold text-brand-dark mb-6 text-center">Perguntas frequentes</h2>
        <div className="divide-y divide-gray-100 rounded-2xl border border-gray-100">
          {itens.map(({ p, r }) => (
            <details key={p} className="group px-5 py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-brand-dark">
                <h3 className="text-base">{p}</h3>
                <ChevronDown className="h-5 w-5 flex-shrink-0 text-gray-400 transition-transform group-open:rotate-180" />
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-gray-600">{r}</p>
            </details>
          ))}
        </div>
        {guias.length > 0 && (
          <p className="mt-6 text-center text-sm text-gray-600">
            Quer entender melhor?{' '}
            {guias.map((g, i) => (
              <span key={g.slug}>
                {i > 0 && ' · '}
                <Link href={`/guias/${g.slug}`} className="text-brand-red underline">{g.titulo}</Link>
              </span>
            ))}
          </p>
        )}
      </div>
    </section>
  )
}
