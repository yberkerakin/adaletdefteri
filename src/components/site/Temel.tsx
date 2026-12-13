import Link from 'next/link'
import React from 'react'

import { Ikon } from './Ikon'

type EtiketTuru = 'resmi' | 'aile' | 'dogrulanacak' | 'taslak' | 'kategori'

export function Etiket({ tur = 'resmi', children }: { tur?: EtiketTuru; children: React.ReactNode }) {
  return <span className={`etiket${tur === 'resmi' ? '' : ` etiket--${tur}`}`}>{children}</span>
}

type DugmeTuru = 'birincil' | 'ikincil' | 'rehber' | 'metin'

export function Dugme({
  href,
  tur = 'birincil',
  ok = true,
  children,
  disari,
}: {
  href: string
  tur?: DugmeTuru
  ok?: boolean
  children: React.ReactNode
  disari?: boolean
}) {
  const icerik = (
    <>
      {children}
      {ok && <Ikon ad={disari ? 'dis' : 'ok'} boyut={18} />}
    </>
  )
  if (disari)
    return (
      <a className={`dugme dugme--${tur}`} href={href} target="_blank" rel="noreferrer">
        {icerik}
      </a>
    )
  return (
    <Link className={`dugme dugme--${tur}`} href={href}>
      {icerik}
    </Link>
  )
}

export function BolumBasligi({
  ust,
  baslik,
  aciklama,
  bag,
}: {
  ust: string
  baslik: string
  aciklama?: string | null
  bag?: { href: string; etiket: string }
}) {
  return (
    <div className="bolum-basligi">
      <div className="bolum-basligi__sol">
        <p className="ust-etiket">{ust}</p>
        <h2 className="h2">{baslik}</h2>
        {aciklama && <p className="kucuk-metin ikincil">{aciklama}</p>}
      </div>
      {bag && (
        <Dugme href={bag.href} tur="metin">
          {bag.etiket}
        </Dugme>
      )}
    </div>
  )
}

export function AltBaslik({ ust, baslik, id }: { ust: string; baslik: string; id?: string }) {
  return (
    <div className="alt-baslik" id={id}>
      <p className="ust-etiket">{ust}</p>
      <h2 className="h2">{baslik}</h2>
    </div>
  )
}

export function Not({ baslik = 'Yayın notu', children }: { baslik?: string; children: React.ReactNode }) {
  return (
    <aside className="not">
      <p className="ust-etiket">{baslik}</p>
      <p>{children}</p>
    </aside>
  )
}

export function Bos({ children }: { children: React.ReactNode }) {
  return <p className="bos-durum">{children}</p>
}
