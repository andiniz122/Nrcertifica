import type { Metadata } from 'next'
import { LandingNR20 } from '../../../../components/LandingNR20'
import { metadataCurso } from '../../../../lib/seo'

export const metadata: Metadata = metadataCurso('/nr20/basico')

export default function Page() {
  return <LandingNR20 rota="/nr20/basico" />
}
