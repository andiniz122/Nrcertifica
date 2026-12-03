import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { GuiaPagina } from '../../../../components/GuiaPagina'
import { GUIAS, getGuia } from '../../../../lib/guias'
import { SITE, absUrl } from '../../../../lib/seo'

export const dynamicParams = false

export function generateStaticParams() {
  return GUIAS.map((g) => ({ slug: g.slug }))
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const guia = getGuia(params.slug)
  if (!guia) return {}
  const url = absUrl(`/guias/${guia.slug}`)
  const og = `/og${guia.rotaCurso}`
  return {
    title: { absolute: `${guia.tituloSeo} | ${SITE.nome}` },
    description: guia.descricao,
    keywords: guia.keywords,
    alternates: { canonical: url },
    openGraph: {
      type: 'article',
      locale: SITE.locale,
      url,
      siteName: SITE.nome,
      title: guia.tituloSeo,
      description: guia.descricao,
      modifiedTime: guia.atualizadoEm,
      images: [{ url: og, width: 1200, height: 630, alt: guia.titulo }],
    },
    twitter: { card: 'summary_large_image', title: guia.tituloSeo, description: guia.descricao, images: [og] },
  }
}

export default async function Page({ params }: { params: { slug: string } }) {
  const guia = getGuia(params.slug)
  if (!guia) notFound()
  return <GuiaPagina guia={guia} />
}
