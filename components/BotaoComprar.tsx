'use client'
import { useEffect } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import Link from 'next/link'
import { useCart, CartItem } from './CartProvider'
import { rastrear } from '../lib/analytics'
import { ShoppingCart, CheckCircle2, Users } from 'lucide-react'

interface Props {
  curso: CartItem
  className?: string
  /** oculta a chamada para os planos corporativos */
  semEmpresas?: boolean
}

export function BotaoComprar({ curso, className, semEmpresas }: Props) {
  const { adicionarItem, temItem } = useCart()
  const router = useRouter()
  const jaNoCarrinho = temItem(curso.slug)
  const pathname = usePathname()

  // ViewContent/view_item: uma vez por página de curso (há 2 botões por página;
  // no catálogo /cursos não conta como visualização do curso)
  useEffect(() => {
    if (!pathname || pathname === '/cursos') return
    const w = window as any
    w.__nrcVistos = w.__nrcVistos || new Set<string>()
    const chave = pathname + '|' + curso.slug
    if (w.__nrcVistos.has(chave)) return
    w.__nrcVistos.add(chave)
    rastrear({ nome: 'view_item', item: { slug: curso.slug, titulo: curso.titulo, preco: curso.preco } })
  }, [pathname, curso.slug, curso.titulo, curso.preco])

  const handleClick = () => {
    if (!jaNoCarrinho) {
      adicionarItem(curso)
      rastrear({ nome: 'add_to_cart', item: { slug: curso.slug, titulo: curso.titulo, preco: curso.preco } })
    }
    router.push('/carrinho')
  }

  return (
    <>
      <button onClick={handleClick} className={className || 'btn-primary'}>
        {jaNoCarrinho ? (
          <><CheckCircle2 className="w-5 h-5" /> Ver no carrinho</>
        ) : (
          <><ShoppingCart className="w-5 h-5" /> Matricular-me agora</>
        )}
      </button>

      {!semEmpresas && (
        <Link
          href="/empresas"
          className="mt-3 flex items-center justify-center gap-1.5 text-sm text-gray-500
                     hover:text-brand-red transition-colors"
        >
          <Users className="w-4 h-4" />
          Matricular minha equipe
        </Link>
      )}
    </>
  )
}
