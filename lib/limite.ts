/**
 * Limite de chamadas por janela fixa, em memoria.
 *
 * Serve porque o site roda em um processo so no PM2 (modo fork). Se um dia
 * passar para cluster, cada processo tera a propria contagem.
 */
export function criarLimite(max: number, janelaMs: number, maxChaves = 10_000) {
  const mapa = new Map<string, { n: number; fim: number }>()

  return function permitir(chave: string, agora: number = Date.now()): boolean {
    const atual = mapa.get(chave)
    if (atual && atual.fim > agora) {
      if (atual.n >= max) return false
      atual.n++
      return true
    }
    if (mapa.size >= maxChaves) {
      mapa.forEach((v, k) => { if (v.fim <= agora) mapa.delete(k) })
      // ainda cheio: descarta a chave mais antiga para a memoria nao crescer
      if (mapa.size >= maxChaves) mapa.delete(mapa.keys().next().value as string)
    }
    mapa.set(chave, { n: 1, fim: agora + janelaMs })
    return true
  }
}

const LOCAL = /^(::1|127\.|::ffff:127\.)/

/**
 * IP do visitante segundo o nginx, ou null quando o proxy nao informa.
 *
 * No X-Forwarded-For vale o ULTIMO endereco, que e o que o nginx acrescentou; os
 * anteriores vem do navegador e podem ser forjados.
 */
export function ipDoVisitante(headers: { get(nome: string): string | null }): string | null {
  const real = headers.get('x-real-ip')?.trim()
  const encaminhado = headers.get('x-forwarded-for')?.split(',').pop()?.trim()
  const ip = real || encaminhado || ''
  return ip && !LOCAL.test(ip) ? ip : null
}
