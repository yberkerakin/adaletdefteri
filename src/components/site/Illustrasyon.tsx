import React from 'react'

import type { Medya } from '@/payload-types'

/** Temsilî görsel: cezaevine uzanan yol, ağacın altında bekleyen biri ve güneş/saat (özgün resim) */
export function Illustrasyon({ etiket = true }: { etiket?: boolean }) {
  return (
    <div className="illustrasyon">
      <picture>
        <source
          type="image/webp"
          srcSet="/gorseller/temsili-cezaevi-yolu-800.webp 800w, /gorseller/temsili-cezaevi-yolu.webp 1586w"
          sizes="(max-width: 900px) 100vw, 60vw"
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/gorseller/temsili-cezaevi-yolu.jpg"
          width={1586}
          height={992}
          alt="Temsilî görsel: ıssız bir düzlükte cezaevine uzanan yol; yol kenarında bir ağacın altında bekleyen bir kadın, yürüyen bir adam ve gökyüzünde güneş."
        />
      </picture>
      {etiket && <span className="illustrasyon__etiket">Temsilî görsel</span>}
    </div>
  )
}

/** Yüklenmiş görsel varsa onu, yoksa illüstrasyonu gösterir */
export function KapakGorseli({ gorsel, boyut = 'genis' }: { gorsel?: Medya | number | null; boyut?: 'orta' | 'genis' }) {
  if (!gorsel || typeof gorsel !== 'object' || !gorsel.url) return <Illustrasyon />
  const url = gorsel.sizes?.[boyut]?.url || gorsel.url
  return (
    <div className="gorsel-kutu">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={url} alt={gorsel.alt} />
      {gorsel.temsili && <span className="illustrasyon__etiket">Temsilî görsel</span>}
    </div>
  )
}
