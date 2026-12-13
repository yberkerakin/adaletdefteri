import Link from 'next/link'
import React from 'react'

import { AtlasHaritasi } from '@/components/site/AtlasHaritasi'
import { KapakGorseli } from '@/components/site/Illustrasyon'
import { KitapKarti, KurumKarti, PortreKarti, RehberKarti } from '@/components/site/Kartlar'
import { BolumBasligi, Bos, Dugme, Etiket } from '@/components/site/Temel'
import { ayarlarAl, liste, nesne, tarih, ucHane } from '@/lib/veri'
import type { Kisiler, Kitaplar, Kurumlar, Rehberler, Yazilar } from '@/payload-types'

export default async function AnaSayfa() {
  const [ayar, oneCikan, sonYazilar, rehberler, kurumlar, kisiler, kitaplar, denemeler] = await Promise.all([
    ayarlarAl(),
    liste<Yazilar>('yazilar', { where: { oneCikan: { equals: true } }, sort: '-yayinTarihi', limit: 1 }),
    liste<Yazilar>('yazilar', { where: { tur: { equals: 'gunluk' } }, sort: '-yayinTarihi', limit: 1 }),
    liste<Rehberler>('rehberler', { sort: 'kod', limit: 4 }),
    liste<Kurumlar>('kurumlar', { sort: 'ad', limit: 50, depth: 0 }),
    liste<Kisiler>('kisiler', { where: { oneCikan: { equals: true } }, limit: 2 }),
    liste<Kitaplar>('kitaplar', { sort: '-createdAt', limit: 3 }),
    liste<Yazilar>('yazilar', { where: { tur: { not_equals: 'gunluk' } }, sort: '-yayinTarihi', limit: 3 }),
  ])
  const manset = oneCikan[0] || sonYazilar[0]
  const ilk24 = nesne<Rehberler>(ayar.ilk24Rehber)
  const vitrinKurumlar = (kurumlar.filter((k) => k.oneCikan).length ? kurumlar.filter((k) => k.oneCikan) : kurumlar).slice(0, 3)
  const manifesto = denemeler.find((d) => d.tur === 'manifesto')
  const digerDenemeler = denemeler.filter((d) => d !== manifesto).slice(0, 2)

  return (
    <>
      {/* Aile Rehberi erişimi */}
      <div className="kap">
        <section className="rehber-bandi" aria-labelledby="bant-baslik">
          <div className="rehber-bandi__metin">
            <p className="ust-etiket">Aile Rehberi · Ücretsiz · Üyelik gerektirmez</p>
            <h1 id="bant-baslik" className="h2">
              {ayar.bantBaslik || 'Yakınınız mı gözaltına alındı veya tutuklandı?'}
            </h1>
            {ayar.bantMetin && <p className="kucuk-metin">{ayar.bantMetin}</p>}
          </div>
          <div className="rehber-bandi__dugmeler">
            <Dugme href="/aile-rehberi">Aile Rehberine Git</Dugme>
            <Dugme href={ilk24 ? `/aile-rehberi/${ilk24.slug}` : '/aile-rehberi'} tur="ikincil" ok={false}>
              İlk 24 Saat
            </Dugme>
            <Dugme href="/atlas" tur="ikincil" ok={false}>
              Cezaevini Bul
            </Dugme>
          </div>
        </section>
      </div>

      {/* Manşet + rehberler */}
      <div className="kap manset">
        <article className="manset__yazi">
          {manset ? (
            <>
              <Link href={manset.tur === 'gunluk' ? `/gunlukler/${manset.slug}` : `/dusunce/${manset.slug}`} className="baslik-bag">
                <KapakGorseli gorsel={manset.kapak} />
              </Link>
              <p className="ust-etiket">
                {manset.tur === 'gunluk' ? `${manset.dizi || 'Dışarıda Kalanlar'} · Günlük ${ucHane(manset.sira)}` : 'Düşünce'}
              </p>
              <Link href={manset.tur === 'gunluk' ? `/gunlukler/${manset.slug}` : `/dusunce/${manset.slug}`} className="baslik-bag">
                <h2 className="display">{manset.baslik}</h2>
              </Link>
              {manset.ozet && <p className="giris">{manset.ozet}</p>}
              <div className="etiketler" style={{ gap: 16 }}>
                <span className="kunye">
                  {[tarih(manset.yayinTarihi), manset.gun && `${manset.gun}. gün`, manset.okumaSuresi && `${manset.okumaSuresi} dk okuma`]
                    .filter(Boolean)
                    .join(' · ')}
                </span>
                {manset.tur === 'gunluk' && <Etiket tur="aile">Kişisel anlatı</Etiket>}
              </div>
              <div>
                <Dugme href={manset.tur === 'gunluk' ? `/gunlukler/${manset.slug}` : `/dusunce/${manset.slug}`} tur="metin">
                  {manset.tur === 'gunluk' ? 'Günlüğü oku' : 'Yazıyı oku'}
                </Dugme>
              </div>
            </>
          ) : (
            <Bos>Henüz yayımlanmış bir yazı yok. Panelden ilk günlüğü ekleyin.</Bos>
          )}
        </article>
        <aside aria-labelledby="yan-rehber">
          <div className="yan-baslik">
            <h2 id="yan-rehber" className="h4">
              Aile Rehberi
            </h2>
            <span className="kunye">{rehberler.length} rehber</span>
          </div>
          <div className="yan-liste">
            {rehberler.map((r) => (
              <RehberKarti key={r.id} r={r} />
            ))}
            <Dugme href="/aile-rehberi" tur="metin">
              Tüm rehberler
            </Dugme>
          </div>
        </aside>
      </div>

      {/* Yayın ilkesi */}
      <div className="kap">
        <section className="ilke">
          <p className="alinti">“{ayar.ilkeAlintisi}”</p>
          <Link href="/hakkimizda/yayin-ilkeleri" className="kunye" style={{ color: 'var(--bordo)' }}>
            Yayın ilkelerimizi okuyun
          </Link>
        </section>
      </div>

      {/* Atlas */}
      <section className="kap bolum" aria-labelledby="atlas-baslik">
        <BolumBasligi
          ust="Cezaevi Atlası"
          baslik="Yakınınızın bulunduğu kurumu bulun"
          aciklama="Ziyaret, ulaşım, kantin, E-Görüş ve eşya teslimi bilgileri tek yerde. Resmî bilgi ile aile deneyimi her zaman ayrı gösterilir; her kayıtta kaynak ve son kontrol tarihi bulunur."
          bag={{ href: '/atlas', etiket: 'Tüm kurumlar' }}
        />
        <form className="arama" action="/atlas" role="search">
          <label className="gizli" htmlFor="atlas-ara">
            İl veya kurum adı
          </label>
          <input id="atlas-ara" name="q" placeholder="İl veya kurum adı yazın — örn. Silivri, Metris" />
          <button className="dugme dugme--birincil" type="submit">
            Ara
          </button>
        </form>
        <div className="atlas">
          <AtlasHaritasi
            noktalar={kurumlar
              .filter((k) => k.enlem && k.boylam)
              .map((k) => ({ ad: k.kisaAd || k.ad, slug: k.slug!, enlem: k.enlem!, boylam: k.boylam! }))}
          />
          <div className="atlas__kartlar">
            {vitrinKurumlar.map((k) => (
              <KurumKarti key={k.id} k={k} />
            ))}
            {!vitrinKurumlar.length && <Bos>Atlas’a henüz kurum eklenmedi.</Bos>}
          </div>
        </div>
      </section>

      {/* Hafıza ve Düşünce */}
      <section className="bolum bolum--koyu" aria-labelledby="hafiza-baslik">
        <div className="kap">
          <BolumBasligi
            ust="Hafıza · Karşılaştırmalı dosya"
            baslik={ayar.hafizaBaslik || 'Hafıza'}
            aciklama={ayar.hafizaMetin}
            bag={{ href: '/hafiza', etiket: 'Hafıza arşivi' }}
          />
          <div className="izgara izgara--3">
            {kisiler.length ? (
              kisiler.map((p) => <PortreKarti key={p.id} p={p} />)
            ) : (
              <div style={{ gridColumn: 'span 2' }}>
                <Bos>Doğrulanmış portreler yayımlandıkça burada görünecek. Kişi kayıtları kaynaklarla doğrulanana kadar taslakta bekler.</Bos>
              </div>
            )}
            <div style={{ borderLeft: '1px solid var(--cizgi)', paddingLeft: 32, display: 'flex', flexDirection: 'column', gap: 20 }}>
              {manifesto && (
                <>
                  <p className="ust-etiket" style={{ fontSize: 11 }}>
                    Düşünce · Kurucu manifesto
                  </p>
                  <h3 className="h2">{manifesto.baslik}</h3>
                  {manifesto.ozet && <p className="kucuk-metin">{manifesto.ozet}</p>}
                  <Dugme href={`/dusunce/${manifesto.slug}`} tur="metin">
                    Manifestoyu oku
                  </Dugme>
                  <hr style={{ border: 0, borderTop: '1px solid var(--cizgi)', margin: 0 }} />
                </>
              )}
              {digerDenemeler.map((d) => (
                <Link key={d.id} href={`/dusunce/${d.slug}`} style={{ textDecoration: 'none' }}>
                  <p className="ust-etiket" style={{ fontSize: 11, color: 'var(--murekkep-2)' }}>
                    {d.tur === 'hikaye' ? 'Hikâye' : 'Deneme'}
                  </p>
                  <h3 className="h4">{d.baslik}</h3>
                </Link>
              ))}
              {!manifesto && !digerDenemeler.length && <Bos>Düşünce yazıları yakında.</Bos>}
            </div>
          </div>
        </div>
      </section>

      {/* Kitaplık */}
      <section className="kap bolum" aria-labelledby="kitaplik-baslik">
        <BolumBasligi ust="Kaynaklar · Kitaplık" baslik="Okuduklarımız ve önerilerimiz" bag={{ href: '/kaynaklar/kitaplik', etiket: 'Kitaplığa git' }} />
        <div className="izgara izgara--3">
          {kitaplar.map((k) => (
            <KitapKarti key={k.id} k={k} />
          ))}
        </div>
      </section>
    </>
  )
}
