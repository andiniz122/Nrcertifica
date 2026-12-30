import Link from 'next/link'
import { BookOpen } from 'lucide-react'

/** Moldura das telas de senha, igual a do login. */
export function CartaoAcesso({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <main className="min-h-screen bg-brand-dark flex items-center justify-center px-4 py-8">
      <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-md">
        <div className="text-center mb-6">
          <Link href="/" className="inline-flex items-center gap-2 mb-4">
            <div className="bg-brand-red rounded-lg p-1.5"><BookOpen className="w-5 h-5 text-white" /></div>
            <span className="font-display font-bold text-brand-dark text-xl">NR Certifica</span>
          </Link>
          <h1 className="font-display text-2xl font-bold text-brand-dark">{titulo}</h1>
        </div>
        {children}
      </div>
    </main>
  )
}
