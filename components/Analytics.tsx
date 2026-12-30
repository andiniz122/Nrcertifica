'use client'

import Script from 'next/script'
import { useEffect, useRef } from 'react'
import { usePathname } from 'next/navigation'

// IDs vêm do ambiente para poder ligar/desligar sem mexer no código.
// Padrões: GA4 e Pixel "NR Certifica Site"; as variáveis só sobrescrevem.
const GADS_ID = process.env.NEXT_PUBLIC_GADS_ID || 'AW-971253223'
const GA4_ID = process.env.NEXT_PUBLIC_GA4_ID || 'G-P4SPNBJBE6'
const PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID || '4503952363187876'

function PixelPageView() {
  const pathname = usePathname()
  const primeiro = useRef(true)
  useEffect(() => {
    // o primeiro PageView sai no snippet de carga; aqui só as navegações SPA
    if (primeiro.current) { primeiro.current = false; return }
    try { (window as any).fbq?.('track', 'PageView') } catch {}
  }, [pathname])
  return null
}

// Sem GA4/Pixel aqui: o endereço desta tela traz o link de uso único da senha,
// e ele não pode ir para terceiros.
const SEM_RASTREIO = ['/definir-senha']

export function Analytics() {
  const pathname = usePathname()
  if (SEM_RASTREIO.includes(pathname ?? '')) return null

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${GA4_ID || GADS_ID}`}
        strategy="afterInteractive"
      />
      <Script id="gtag-base" strategy="afterInteractive">
        {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
window.gtag = gtag;
gtag('js', new Date());
gtag('config', '${GADS_ID}');
${GA4_ID ? `gtag('config', '${GA4_ID}');` : ''}`}
      </Script>

      {PIXEL_ID && (
        <>
          <Script id="meta-pixel" strategy="afterInteractive">
            {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
document,'script','https://connect.facebook.net/en_US/fbevents.js');
fbq('init', '${PIXEL_ID}');
fbq('track', 'PageView');`}
          </Script>
          <PixelPageView />
        </>
      )}
    </>
  )
}
