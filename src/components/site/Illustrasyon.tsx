import React from 'react'

import type { Medya } from '@/payload-types'

/** Özgün temsilî illüstrasyon: duvarın dışında bekleyen biri ve zaman (Figma’daki çizim) */
export function Illustrasyon({ etiket = true }: { etiket?: boolean }) {
  return (
    <div className="illustrasyon">
      <svg viewBox="0 0 800 500" fill="none" role="img" aria-label="Temsilî illüstrasyon: duvarın dışında bekleyen biri ve bir saat">
        <path d="M0 300H800" stroke="#242424" strokeWidth="1.5" />
        <rect x="430" y="232" width="330" height="68" stroke="#242424" strokeWidth="1.5" />
        <path
          d="M448 232v68M466 232v68M484 232v68M502 232v68M520 232v68M538 232v68M556 232v68M574 232v68M592 232v68M640 232v68M658 232v68M676 232v68M694 232v68M712 232v68M730 232v68M748 232v68"
          stroke="#A49B8E"
        />
        <rect x="604" y="186" width="28" height="46" stroke="#242424" strokeWidth="1.5" />
        <path d="M598 186h40l-20-16z" stroke="#242424" strokeWidth="1.5" strokeLinejoin="round" />
        <rect x="452" y="264" width="26" height="36" fill="#F8F5ED" stroke="#242424" strokeWidth="1.5" />
        <path d="M240 500L455 300M570 500L475 300" stroke="#242424" strokeWidth="1.5" />
        <path d="M405 500L465 300" stroke="#A49B8E" strokeDasharray="6 8" />
        <circle cx="190" cy="140" r="62" stroke="#782E32" strokeWidth="1.8" />
        <path d="M190 140V96M190 140l30 18" stroke="#782E32" strokeWidth="1.8" strokeLinecap="round" />
        <circle cx="318" cy="398" r="9" stroke="#242424" strokeWidth="1.5" />
        <path
          d="M318 407v42M318 449l-8 30M318 449l8 30M318 420l-12 18M318 420l12 16"
          stroke="#242424"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <path
          d="M330 360c8-6 16-6 22 0M356 350c6-5 12-5 18 0M300 330c6-5 12-5 18 0"
          stroke="#242424"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        <path d="M0 340h120M40 372h160M600 360h200M650 400h150" stroke="#A49B8E" />
      </svg>
      {etiket && <span className="illustrasyon__etiket">Temsilî illüstrasyon</span>}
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
