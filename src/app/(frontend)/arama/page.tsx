import type { Metadata } from 'next'
import Link from 'next/link'
import React from 'react'

import { Bos } from '@/components/site/Temel'
import { liste } from '@/lib/veri'
import { siteYolu } from '@/lib/yardimcilar'
import type { Kisiler, Kitaplar, Kurumlar, Rehberler, Yazilar } from '@/payload-types'

export const metadata: Metadata = { title: 'Arama' }

type Props = { searchParams: Promise<{ q?: string }> }

export default async function Arama({ searchParams }: Props) {
  const q = ((await searchParams).q || '').trim()
  let sonuclar: { tur: string; baslik: string; alt?: string | null; href: string }[] = []
  if (q.length >= 2) {
    const [yazilar, rehberler, kurumlar, kisiler, kitaplar] = await Promise.all([
      liste<Yazilar>('yazilar', { where: { or: [{ baslik: { like: q } }, { ozet: { like: q } }] }, depth: 0, limit: 20 }),
      liste<Rehberler>('rehberler', { where: { or: [{ baslik: { like: q } }, { ozet: { like: q } }, { kod: { like: q } }] }, depth: 0, limit: 20 }),
      liste<Kurumlar>('kurumlar', { where: { or: [{ ad: { like: q } }, { il: { like: q } }, { ilce: { like: q } }] }, depth: 0, limit: 20 }),
      liste<Kisiler>('kisiler', { where: { or: [{ ad: { like: q } }, { kisaTanim: { like: q } }] }, depth: 0, limit: 20 }),
      liste<Kitaplar>('kitaplar', { where: { or: [{ eser: { like: q } }, { yazar: { like: q } }] }, depth: 0, limit: 20 }),
    ])
    sonuclar = [
      ...rehberler.map((r) => ({ tur: `Aile Rehberi · ${r.kod}`, baslik: r.baslik, alt: r.ozet, href: siteYolu('rehberler', r as never) })),
      ...kurumlar.map((k) => ({ tur: 'Cezaevi Atlası', baslik: k.ad, alt: [k.il, k.ilce].filter(Boolean).join(' · '), href: siteYolu('kurumlar', k as never) })),
      ...yazilar.map((y) => ({ tur: y.tur === 'gunluk' ? 'Günlük' : 'Düşünce', baslik: y.baslik, alt: y.ozet, href: siteYolu('yazilar', y as never) })),
      ...kisiler.map((k) => ({ tur: 'Hafıza', baslik: k.ad, alt: k.kisaTanim, href: siteYolu('kisiler', k as never) })),
      ...kitaplar.map((k) => ({ tur: 'Kitaplık', baslik: k.eser, alt: k.yazar, href: siteYolu('kitaplar', k as never) })),
    ]
  }
  return (
    <div className="kap" style={{ paddingBottom: 96 }}>
      <header className="sayfa-bas">
        <p className="ust-etiket">Arama</p>
        <h1 className="h1">Sitede arayın</h1>
      </header>
      <form className="arama" action="/arama" role="search" style={{ marginTop: 24 }}>
        <label className="gizli" htmlFor="q">
          Aranacak kelime
        </label>
        <input id="q" name="q" defaultValue={q} placeholder="Rehber, kurum, günlük, kişi veya kitap" autoFocus />
        <button className="dugme dugme--birincil" type="submit">
          Ara
        </button>
      </form>
      <div style={{ marginTop: 40, borderTop: q ? '1px solid var(--murekkep)' : undefined }}>
        {q && !sonuclar.length && <Bos>“{q}” için sonuç bulunamadı.</Bos>}
        {sonuclar.map((s) => (
          <Link key={s.href} href={s.href} className="liste-satiri" style={{ gridTemplateColumns: '200px 1fr' }}>
            <p className="ust-etiket" style={{ fontSize: 11 }}>
              {s.tur}
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <h2 className="h3">{s.baslik}</h2>
              {s.alt && <p className="kucuk-metin ikincil">{s.alt}</p>}
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
