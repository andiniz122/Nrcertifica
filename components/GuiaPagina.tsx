import Link from 'next/link'
import { Header } from './Header'
import { Footer } from './Footer'
import { Breadcrumb } from './Breadcrumb'
import { JsonLd } from './JsonLd'
import { getCurso, RESPONSAVEL, absUrl } from '../lib/seo'
import { schemaBreadcrumb, ID_ORGANIZACAO, ID_PESSOA } from '../lib/schemas'
import { getPrecos, precoDe, brl } from '../lib/precos'
import { GUIAS, type Guia, type Bloco } from '../lib/guias'
import { BookOpen, Clock, ArrowRight, AlertTriangle, ChevronRight } from 'lucide-react'

// Texto com [links](/rota) e **negrito**, sem HTML cru.
function Rico({ texto }: { texto: string }) {
  const partes: React.ReactNode[] = []
  const re = /\[([^\]]+)\]\(([^)]+)\)|\*\*([^*]+)\*\*/g
  let ultimo = 0
  let m: RegExpExecArray | null
  let i = 0
  while ((m = re.exec(texto))) {
    if (m.index > ultimo) partes.push(texto.slice(ultimo, m.index))
    if (m[1]) {
      partes.push(
        <Link key={i++} href={m[2]} className="text-brand-red underline underline-offset-2 hover:no-underline">
          {m[1]}
        </Link>,
      )
    } else {
      partes.push(<strong key={i++} className="font-semibold text-brand-dark">{m[3]}</strong>)
    }
    ultimo = re.lastIndex
  }
  if (ultimo < texto.length) partes.push(texto.slice(ultimo))
  return <>{partes}</>
}

function BlocoView({ bloco, guia }: { bloco: Bloco; guia: Guia }) {
  if (bloco.t === 'p') {
    return <p className="text-gray-700 leading-relaxed mb-4"><Rico texto={bloco.texto} /></p>
  }
  if (bloco.t === 'lista') {
    return (
      <ul className="mb-4 space-y-2">
        {bloco.itens.map((it) => (
          <li key={it} className="flex gap-2 text-gray-700 leading-relaxed">
            <ChevronRight className="mt-1 h-4 w-4 flex-shrink-0 text-brand-red" aria-hidden="true" />
            <span><Rico texto={it} /></span>
          </li>
        ))}
      </ul>
    )
  }
  if (bloco.t === 'aviso') {
    return (
      <div className="mb-4 flex gap-3 rounded-xl border border-orange-200 bg-orange-50 p-4 text-sm text-gray-700">
        <AlertTriangle className="h-5 w-5 flex-shrink-0 text-brand-red" aria-hidden="true" />
        <p><Rico texto={bloco.texto} /></p>
      </div>
    )
  }
  // Reciclagem: sai SEMPRE de lib/seo.ts (texto normativo validado), nunca do guia.
  const curso = getCurso(bloco.rota ?? guia.rotaCurso)
  const rec = curso.reciclagem
  const anos = rec.validFor?.match(/^P(\d+)Y$/)?.[1]
  if (!rec.periodicaFixa || !rec.periodicidade) {
    return <p className="text-gray-700 leading-relaxed mb-4">{rec.base}</p>
  }
  return (
    <>
      <p className="text-gray-700 leading-relaxed mb-4">
        A periodicidade da reciclagem {curso.nr} é <strong className="font-semibold text-brand-dark">{rec.periodicidade.charAt(0).toLowerCase() + rec.periodicidade.slice(1)}{anos ? ` (a cada ${anos} anos)` : ''}</strong>
        {rec.base ? `, conforme ${rec.base}` : ''}.
        {rec.situacoes?.length ? ' Além do prazo, a reciclagem também é exigida nestas situações:' : ''}
      </p>
      {rec.situacoes?.length ? (
        <ul className="mb-4 space-y-2">
          {rec.situacoes.map((s) => (
            <li key={s} className="flex gap-2 text-gray-700">
              <ChevronRight className="mt-1 h-4 w-4 flex-shrink-0 text-brand-red" aria-hidden="true" />
              <span>{s}</span>
            </li>
          ))}
        </ul>
      ) : null}
      {rec.temPagina ? (
        <p className="text-gray-700 mb-4">
          Precisa renovar? Veja a <Link href={`${curso.rota}/reciclagem`} className="text-brand-red underline">reciclagem {curso.nr} online</Link>.
        </p>
      ) : null}
    </>
  )
}

export async function GuiaPagina({ guia }: { guia: Guia }) {
  const curso = getCurso(guia.rotaCurso)
  const preco = precoDe(await getPrecos(), curso.slugBanco, curso.preco)
  const rota = `/guias/${guia.slug}`
  const nomeCurso = curso.nr.startsWith('NR') ? `Curso ${curso.nr} online` : `Curso de ${curso.nome}`
  const relacionados = GUIAS.filter((g) => g.slug !== guia.slug).slice(0, 3)

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Article',
        headline: guia.titulo,
        description: guia.descricao,
        url: absUrl(rota),
        mainEntityOfPage: absUrl(rota),
        inLanguage: 'pt-BR',
        datePublished: guia.publicadoEm,
        dateModified: guia.atualizadoEm,
        author: { '@id': ID_PESSOA },
        publisher: { '@id': ID_ORGANIZACAO },
        about: { '@type': 'Thing', name: curso.nome },
      },
      schemaBreadcrumb([
        { nome: 'Início', path: '' },
        { nome: 'Guias', path: '/guias' },
        { nome: guia.titulo, path: rota },
      ]),
    ],
  }

  return (
    <>
      <JsonLd data={jsonLd} />
      <Header />
      <main>
        <Breadcrumb itens={[{ nome: 'Início', href: '/' }, { nome: 'Guias', href: '/guias' }, { nome: guia.tituloCurto }]} />

        <section className="bg-brand-dark text-white pt-8 pb-12 px-4">
          <div className="max-w-3xl mx-auto">
            <span className="badge bg-brand-red/20 text-brand-red border border-brand-red/30 mb-4">
              <BookOpen className="w-3.5 h-3.5" /> Guia {curso.nr.startsWith('NR') ? curso.nr : curso.nomeCurto}
            </span>
            <h1 className="font-display text-3xl md:text-4xl font-bold mt-2 mb-4 leading-tight">{guia.titulo}</h1>
            <p className="text-gray-300 leading-relaxed">{guia.resumo}</p>
            <p className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-400">
              <span>Por <Link href={RESPONSAVEL.rota} className="underline hover:text-white">{RESPONSAVEL.nome}</Link> · {RESPONSAVEL.crea}</span>
              <span className="inline-flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> Atualizado em {new Date(guia.atualizadoEm + 'T12:00:00').toLocaleDateString('pt-BR')}</span>
            </p>
          </div>
        </section>

        <article className="py-12 px-4 bg-white">
          <div className="max-w-3xl mx-auto">
            {guia.secoes.map((s) => (
              <section key={s.titulo} className="mb-8">
                <h2 className="font-display text-2xl font-bold text-brand-dark mb-4">{s.titulo}</h2>
                {s.blocos.map((b, i) => <BlocoView key={i} bloco={b} guia={guia} />)}
              </section>
            ))}

            <div className="mt-10 rounded-2xl bg-brand-dark p-6 text-white md:flex md:items-center md:justify-between md:gap-6">
              <div>
                <p className="font-display text-xl font-bold">{nomeCurso}</p>
                <p className="mt-1 text-sm text-gray-300">
                  {curso.cargaHoraria} · certificado em PDF após a aprovação · R$ {brl(preco)}
                </p>
              </div>
              <Link href={curso.rota} className="btn-primary mt-4 inline-flex md:mt-0 whitespace-nowrap">
                Ver o curso <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </article>

        {relacionados.length > 0 && (
          <section className="py-12 px-4 bg-brand-light">
            <div className="max-w-3xl mx-auto">
              <h2 className="font-display text-xl font-bold text-brand-dark mb-4">Outros guias</h2>
              <ul className="grid gap-3 md:grid-cols-3">
                {relacionados.map((g) => (
                  <li key={g.slug}>
                    <Link href={`/guias/${g.slug}`} className="block h-full rounded-xl bg-white p-4 text-sm font-semibold text-brand-dark shadow-sm hover:text-brand-red">
                      {g.titulo}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}
      </main>
      <Footer />
    </>
  )
}
