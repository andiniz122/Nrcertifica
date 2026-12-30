import type { Metadata } from 'next'
import { CartaoAcesso } from '../../../components/CartaoAcesso'
import { EsqueciSenhaForm } from './EsqueciSenhaForm'

export const metadata: Metadata = {
  title: 'Esqueci minha senha',
  robots: { index: false, follow: false },
}

export default function EsqueciSenha() {
  return (
    <CartaoAcesso titulo="Esqueci minha senha">
      <EsqueciSenhaForm />
    </CartaoAcesso>
  )
}
