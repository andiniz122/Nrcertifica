import type { Metadata } from 'next'
import { CartaoAcesso } from '../../../components/CartaoAcesso'
import { DefinirSenhaForm } from './DefinirSenhaForm'

export const metadata: Metadata = {
  title: 'Crie sua senha',
  robots: { index: false, follow: false },
  referrer: 'no-referrer',
}

export default function DefinirSenha() {
  return (
    <CartaoAcesso titulo="Crie sua senha">
      <DefinirSenhaForm />
    </CartaoAcesso>
  )
}
