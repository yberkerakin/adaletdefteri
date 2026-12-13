'use client'

import dynamic from 'next/dynamic'
import React from 'react'

export type HaritaNoktasi = { ad: string; slug: string; enlem: number; boylam: number }

const Harita = dynamic(() => import('./HaritaIc'), {
  ssr: false,
  loading: () => (
    <div className="harita__bos">
      <span>Harita yükleniyor…</span>
    </div>
  ),
})

export function AtlasHaritasi({ noktalar, kucuk = false }: { noktalar: HaritaNoktasi[]; kucuk?: boolean }) {
  return (
    <div className={`harita${kucuk ? ' harita--kucuk' : ''}`}>
      {noktalar.length ? (
        <Harita noktalar={noktalar} />
      ) : (
        <div className="harita__bos">
          <span>Doğrulanmış koordinatı olan kurum eklendiğinde harita burada görünür.</span>
        </div>
      )}
    </div>
  )
}
