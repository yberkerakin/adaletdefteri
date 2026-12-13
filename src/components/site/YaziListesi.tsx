import Link from 'next/link'
import React from 'react'

import { tarih, ucHane } from '@/lib/veri'
import type { Yazilar } from '@/payload-types'

import { Bos, Etiket } from './Temel'

const turAdi = { gunluk: 'Günlük', deneme: 'Deneme', hikaye: 'Hikâye', manifesto: 'Manifesto' } as const

export function YaziListesi({ yazilar, bosMetin }: { yazilar: Yazilar[]; bosMetin: string }) {
  if (!yazilar.length) return <Bos>{bosMetin}</Bos>
  return (
    <div>
      {yazilar.map((y) => {
        const href = y.tur === 'gunluk' ? `/gunlukler/${y.slug}` : `/dusunce/${y.slug}`
        return (
          <Link key={y.id} href={href} className="liste-satiri">
            <div>
              <p className="ust-etiket" style={{ fontSize: 11 }}>
                {y.tur === 'gunluk' ? `Günlük ${ucHane(y.sira)}` : turAdi[y.tur]}
              </p>
              <p className="kunye">{tarih(y.yayinTarihi)}</p>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <h2 className="h3">{y.baslik}</h2>
              {y.ozet && <p className="kucuk-metin ikincil">{y.ozet}</p>}
            </div>
            <div className="etiketler">
              {y.gun ? <span className="kunye">{y.gun}. gün</span> : null}
              {y._status === 'draft' && <Etiket tur="taslak">Taslak</Etiket>}
            </div>
          </Link>
        )
      })}
    </div>
  )
}
