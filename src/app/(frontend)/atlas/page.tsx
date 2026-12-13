import type { Metadata } from 'next'
import React from 'react'

import { AtlasHaritasi } from '@/components/site/AtlasHaritasi'
import { KurumKarti } from '@/components/site/Kartlar'
import { Bos } from '@/components/site/Temel'
import { liste } from '@/lib/veri'
import type { Kurumlar } from '@/payload-types'

export const metadata: Metadata = {
  title: 'Cezaevi Atlası',
  description: 'Ceza infaz kurumları ve adliyeler için ziyaret, ulaşım ve günlük işlem bilgileri.',
}

type Props = { searchParams: Promise<{ q?: string }> }

export default async function Atlas({ searchParams }: Props) {
  const q = ((await searchParams).q || '').trim()
  const kurumlar = await liste<Kurumlar>('kurumlar', {
    sort: 'ad',
    depth: 0,
    where: q
      ? { or: [{ ad: { like: q } }, { kisaAd: { like: q } }, { il: { like: q } }, { ilce: { like: q } }] }
      : undefined,
  })
  const iller = [...new Set(kurumlar.map((k) => k.il))].sort((a, b) => a.localeCompare(b, 'tr'))

  return (
    <div className="kap" style={{ paddingBottom: 96 }}>
      <header className="sayfa-bas">
        <p className="ust-etiket">Cezaevi Atlası</p>
        <h1 className="h1">Yakınınızın bulunduğu kurumu bulun</h1>
        <p className="giris ikincil">
          Kamuya açık bilgiler ve ailelerin pratik ihtiyaçları tek yerde. Kampüs ile kampüsteki tekil kurumlar ayrı
          kayıtlardır; resmî bilgi ile aile deneyimi her zaman ayrı gösterilir.
        </p>
      </header>
      <form className="arama" action="/atlas" role="search" style={{ marginTop: 24 }}>
        <label className="gizli" htmlFor="atlas-q">
          İl veya kurum adı
        </label>
        <input id="atlas-q" name="q" defaultValue={q} placeholder="İl veya kurum adı yazın — örn. Silivri, Metris" />
        <button className="dugme dugme--birincil" type="submit">
          Ara
        </button>
      </form>
      {q && (
        <p className="kunye" style={{ marginTop: 12 }}>
          “{q}” için {kurumlar.length} sonuç ·{' '}
          <a href="/atlas" style={{ color: 'var(--bordo)' }}>
            Aramayı temizle
          </a>
        </p>
      )}
      <div className="atlas">
        <AtlasHaritasi
          noktalar={kurumlar
            .filter((k) => k.enlem && k.boylam)
            .map((k) => ({ ad: k.kisaAd || k.ad, slug: k.slug!, enlem: k.enlem!, boylam: k.boylam! }))}
        />
        <div className="atlas__kartlar">
          {iller.map((il) => (
            <section key={il} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <h2 className="ust-etiket" style={{ color: 'var(--murekkep-2)' }}>
                {il}
              </h2>
              {kurumlar
                .filter((k) => k.il === il)
                .map((k) => (
                  <KurumKarti key={k.id} k={k} />
                ))}
            </section>
          ))}
          {!kurumlar.length && <Bos>{q ? 'Bu aramayla eşleşen kurum bulunamadı.' : 'Atlas’a henüz kurum eklenmedi.'}</Bos>}
        </div>
      </div>
    </div>
  )
}
