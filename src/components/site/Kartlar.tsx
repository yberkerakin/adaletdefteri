import Link from 'next/link'
import React from 'react'

import { REHBER_KATEGORILERI } from '@/collections/Rehberler'
import { basHarfler } from '@/lib/veri'
import type { Kisiler, Kitaplar, Kurumlar, Rehberler } from '@/payload-types'

import { Ikon } from './Ikon'
import { Etiket } from './Temel'

export const kategoriAdi = (v?: string | null) => REHBER_KATEGORILERI.find((k) => k.value === v)?.label || ''

export function RehberDurumu({ r }: { r: Rehberler }) {
  if (r._status === 'draft') return <Etiket tur="taslak">Taslak</Etiket>
  const d = r.hukukcuIncelemesi?.durum
  if (d === 'onaylandi') return <Etiket>Hukukçu kontrolünden geçti</Etiket>
  return <Etiket tur="dogrulanacak">Hukukçu kontrolü bekliyor</Etiket>
}

export function RehberKarti({ r }: { r: Rehberler }) {
  return (
    <Link className="kart-rehber" href={`/aile-rehberi/${r.slug}`}>
      <div className="kart-rehber__ust">
        <span>{r.kod}</span>
        <span>{kategoriAdi(r.kategori)}</span>
      </div>
      <h3 className="h3">{r.baslik}</h3>
      {r.ozet && <p className="kucuk-metin ikincil">{r.ozet}</p>}
      <div>
        <RehberDurumu r={r} />
      </div>
    </Link>
  )
}

const kurumTurleri = { kampus: 'Kampüs', kurum: 'Ceza infaz kurumu', adliye: 'Adliye', kolluk: 'Gözaltı yeri (kolluk birimi)' } as const

export function KurumKarti({ k }: { k: Kurumlar }) {
  const basliklar: [string, unknown][] = [
    ['Ziyaret', k.ziyaret],
    ['Kantin', k.kantin],
    ['E-Görüş', k.telefonEgorus],
    ['Ulaşım', k.topluTasima],
  ]
  const dogrulandi = k.dogrulama?.durum === 'dogrulandi'
  return (
    <Link className="kart-kurum" href={`/atlas/${k.slug}`}>
      <div className="kart-kurum__konum">
        <Ikon ad="konum" boyut={16} />
        <span className="kunye">{[k.il, k.ilce].filter(Boolean).join(' · ')}</span>
      </div>
      <h3 className="h4">{k.ad}</h3>
      <p className="kucuk-metin ikincil">
        {[kurumTurleri[k.tur], k.kurumTipi].filter(Boolean).join(' · ')}
      </p>
      <hr />
      <div className="etiketler">
        {basliklar.map(([b, v]) => (
          <Etiket key={b} tur={v ? 'resmi' : 'dogrulanacak'}>
            {b}
          </Etiket>
        ))}
      </div>
      <div className="kart-kurum__alt">
        <span className="kunye" style={{ fontSize: 13 }}>
          {dogrulandi && k.dogrulama?.sonKontrol
            ? `Son kontrol: ${new Intl.DateTimeFormat('tr-TR', { dateStyle: 'medium' }).format(new Date(k.dogrulama.sonKontrol))}`
            : 'Son kontrol: doğrulanacak'}
        </span>
        <span className="dugme dugme--metin">
          Profil <Ikon ad="ok" boyut={18} />
        </span>
      </div>
    </Link>
  )
}

export function PortreKarti({ p }: { p: Kisiler }) {
  const portre = p.portre && typeof p.portre === 'object' ? p.portre : null
  return (
    <Link className="kart-portre" href={`/hafiza/${p.slug}`}>
      <div className="kart-portre__gorsel">
        {portre?.url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={portre.sizes?.orta?.url || portre.url} alt={portre.alt} />
        ) : (
          <>
            <span className="kart-portre__harfler">{basHarfler(p.ad)}</span>
            <span className="kunye" style={{ fontSize: 13 }}>
              Portre eklenecek
            </span>
          </>
        )}
      </div>
      <p className="ust-etiket" style={{ fontSize: 11 }}>
        Hafıza · Portre
      </p>
      <h3 className="h3">{p.ad}</h3>
      {(p.kisaTanim || p.toplamSure) && (
        <p className="kucuk-metin ikincil">
          {p.kisaTanim}
          {p.kisaTanim && p.toplamSure ? '. ' : ''}
          {p.toplamSure ? `Mahpusluk: ${p.toplamSure}.` : ''}
        </p>
      )}
      {p.sureKesinligi !== 'kesin' && (
        <div>
          <Etiket tur="dogrulanacak">Süre {p.sureKesinligi === 'yaklasik' ? 'yaklaşık' : 'doğrulanacak'}</Etiket>
        </div>
      )}
    </Link>
  )
}

const durumAdi = { oneri: 'Okuma listesinde', okunuyor: 'Okunuyor', okundu: 'Okundu' } as const

export function KitapKarti({ k }: { k: Kitaplar }) {
  const kapak = k.kapak && typeof k.kapak === 'object' ? k.kapak : null
  const soyad = k.yazar.split(' ')
  const kisaYazar = soyad.length > 1 ? `${soyad[0][0]}. ${soyad.slice(1).join(' ')}` : k.yazar
  return (
    <article className="kart-kitap" id={k.slug || undefined}>
      <div className={`kart-kitap__kapak kart-kitap__kapak--${k.kapakRengi || 'bordo'}`}>
        {kapak?.url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={kapak.sizes?.kucuk?.url || kapak.url} alt={kapak.alt} />
        ) : (
          <>
            <span className="kart-kitap__kapak-baslik">{k.eser.split(':')[0]}</span>
            <span className="kart-kitap__kapak-yazar">{kisaYazar}</span>
          </>
        )}
      </div>
      <div className="kart-kitap__bilgi">
        <h3 className="h4">{k.eser}</h3>
        <p className="kunye">
          {k.yazar}
          {k.yayinBilgisi ? ` · ${k.yayinBilgisi}` : ''}
        </p>
        {k.neden && <p className="kucuk-metin">{k.neden}</p>}
        <div>
          <Etiket tur="kategori">{durumAdi[k.durum || 'oneri']}</Etiket>
        </div>
      </div>
    </article>
  )
}
