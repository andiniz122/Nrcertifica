import type { Metadata } from 'next'
import Link from 'next/link'
import { Header } from '../../../components/Header'
import { Footer } from '../../../components/Footer'
import { Breadcrumb } from '../../../components/Breadcrumb'
import { JsonLd } from '../../../components/JsonLd'
import { GUIAS } from '../../../lib/guias'
import { SITE, absUrl, getCurso } from '../../../lib/seo'
import { schemaBreadcrumb } from '../../../lib/schemas'
import { BookOpen, ArrowRight } from 'lucide-react'

const TITULO = 'Guias de NR e Elétrica: validade, reciclagem e quem precisa'
const DESCRICAO =
  'Guias práticos sobre NR-10, NR-10 SEP, NR-35, NR-18, NR-20, NR-12 e NR-06: quem precisa do treinamento, validade e reciclagem. E guias de elétrica predial, comandos elétricos e automação.'

export const metadata: Metadata = {
  title: { absolute: `${TITULO} | ${SITE.nome}` },
  description: DESCRICAO,
  alternates: { canonical: absUrl('/guias') },
  openGraph: { type: 'website', locale: SITE.locale, url: absUrl('/guias'), siteName: SITE.nome, title: TITULO, description: DESCRICAO },
}

export default function GuiasIndex() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        name: TITULO,
        description: DESCRICAO,
        url: absUrl('/guias'),
        hasPart: GUIAS.map((g) => ({ '@type': 'Article', headline: g.titulo, url: absUrl(`/guias/${g.slug}`) })),
      },
      schemaBreadcrumb([{ nome: 'Início', path: '' }, { nome: 'Guias', path: '/guias' }]),
    ],
  }
  return (
    <>
      <JsonLd data={jsonLd} />
      <Header />
      <main>
        <Breadcrumb itens={[{ nome: 'Início', href: '/' }, { nome: 'Guias' }]} />
        <section className="bg-brand-dark text-white pt-8 pb-12 px-4">
          <div className="max-w-5xl mx-auto">
            <h1 className="font-display text-3xl md:text-4xl font-bold mb-3">Guias</h1>
            <p className="text-gray-300 max-w-2xl">{DESCRICAO}</p>
          </div>
        </section>
        <section className="py-12 px-4 bg-brand-light">
          <ul className="max-w-5xl mx-auto grid gap-4 md:grid-cols-3">
            {GUIAS.map((g) => {
              const c = getCurso(g.rotaCurso)
              return (
                <li key={g.slug}>
                  <Link href={`/guias/${g.slug}`} className="card flex h-full flex-col hover:shadow-md transition-shadow">
                    <span className="mb-2 inline-flex items-center gap-1.5 text-xs font-semibold text-brand-red">
                      <BookOpen className="w-3.5 h-3.5" /> {c.nr.startsWith('NR') ? c.nr : c.nomeCurto}
                    </span>
                    <span className="font-display font-bold text-brand-dark mb-2">{g.titulo}</span>
                    <span className="text-sm text-gray-500 flex-1">{g.descricao}</span>
                    <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-brand-red">Ler guia <ArrowRight className="w-4 h-4" /></span>
                  </Link>
                </li>
              )
            })}
          </ul>
        </section>
      </main>
      <Footer />
    </>
  )
}
