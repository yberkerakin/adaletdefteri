import '@fontsource/cormorant-garamond/500-italic.css'
import '@fontsource/cormorant-garamond/600.css'
import '@fontsource/cormorant-garamond/700.css'
import '@fontsource-variable/source-sans-3/index.css'
import '@fontsource-variable/source-serif-4/index.css'
import '@fontsource-variable/source-serif-4/wght-italic.css'
import './site.css'

import type { Metadata } from 'next'
import Link from 'next/link'
import React from 'react'

import { Alt, Ust } from '@/components/site/Cerceve'
import { onizlemeMi } from '@/lib/veri'

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000'),
  title: { default: 'Adalet Defteri', template: '%s — Adalet Defteri' },
  description:
    'Mahpus yakınları için ücretsiz aile rehberi, cezaevi atlası ve Türkiye’nin mahpusluk tarihi üzerine bağımsız bir dijital yayın.',
  icons: { icon: '/favicon.svg' },
  alternates: {
    types: {
      'application/rss+xml': [
        { url: '/rss.xml', title: 'Adalet Defteri — Yazılar' },
        { url: '/aile-rehberi/rss.xml', title: 'Adalet Defteri — Aile Rehberi' },
      ],
    },
  },
}

export const revalidate = 3600

export default async function Yerlesim({ children }: { children: React.ReactNode }) {
  const onizleme = await onizlemeMi()
  return (
    <html lang="tr">
      <body>
        {onizleme && (
          <div className="onizleme-bandi">
            <span>Önizleme: taslaklar dahil gösteriliyor. Ziyaretçiler yalnızca yayımlanmış içeriği görür.</span>
            <Link href="/onizleme/cik" prefetch={false}>
              Önizlemeden çık
            </Link>
          </div>
        )}
        <Ust />
        <main id="icerik">{children}</main>
        <Alt />
      </body>
    </html>
  )
}
