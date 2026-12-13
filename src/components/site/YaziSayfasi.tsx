import Link from 'next/link'
import React from 'react'

import { liste, nesne, nesneler, tarih, ucHane } from '@/lib/veri'
import type { Kaynaklar, Kitaplar, Kullanicilar, Kurumlar, Rehberler, Yazilar } from '@/payload-types'

import { KapakGorseli } from './Illustrasyon'
import { Ikon } from './Ikon'
import { kategoriAdi } from './Kartlar'
import { Dugme, Etiket, Not } from './Temel'
import { ZenginMetin } from './ZenginMetin'

const turAdi = { gunluk: 'Günlük', deneme: 'Deneme', hikaye: 'Hikâye', manifesto: 'Manifesto' } as const

function YanBag({ href, baslik, alt, disari }: { href: string; baslik: string; alt?: string | null; disari?: boolean }) {
  const ic = (
    <>
      <div>
        <strong>{baslik}</strong>
        {alt && <span>{alt}</span>}
      </div>
      <Ikon ad={disari ? 'dis' : 'ok'} boyut={16} />
    </>
  )
  return disari ? (
    <a className="yan-bag" href={href} target="_blank" rel="noreferrer">
      {ic}
    </a>
  ) : (
    <Link className="yan-bag" href={href}>
      {ic}
    </Link>
  )
}

export async function YaziSayfasi({ yazi }: { yazi: Yazilar }) {
  const gunluk = yazi.tur === 'gunluk'
  const yazar = nesne<Kullanicilar>(yazi.yazar)
  const kurumlar = nesneler<Kurumlar>(yazi.ilgiliKurumlar)
  const rehberler = nesneler<Rehberler>(yazi.ilgiliRehberler)
  const kitaplar = nesneler<Kitaplar>(yazi.ilgiliKitaplar)
  const kaynaklar = nesneler<Kaynaklar>(yazi.kaynaklar)
  const yanVar = kurumlar.length + rehberler.length + kitaplar.length + kaynaklar.length > 0

  // Dizideki sonraki / önceki günlük
  let sonraki: Yazilar | undefined
  let onceki: Yazilar | undefined
  if (gunluk && yazi.sira) {
    const [s, o] = await Promise.all([
      liste<Yazilar>('yazilar', { where: { and: [{ tur: { equals: 'gunluk' } }, { sira: { greater_than: yazi.sira } }] }, sort: 'sira', limit: 1, depth: 0 }),
      liste<Yazilar>('yazilar', { where: { and: [{ tur: { equals: 'gunluk' } }, { sira: { less_than: yazi.sira } }] }, sort: '-sira', limit: 1, depth: 0 }),
    ])
    sonraki = s[0]
    onceki = o[0]
  }

  const ust = gunluk ? `${yazi.dizi || 'Dışarıda Kalanlar'} · Günlük ${ucHane(yazi.sira)}` : `Düşünce · ${turAdi[yazi.tur]}`

  return (
    <article>
      <header className="kap makale-bas">
        <nav className="kirinti" aria-label="Konum">
          <Link href={gunluk ? '/gunlukler' : '/dusunce'}>{gunluk ? 'Günlükler' : 'Düşünce'}</Link>
          <span aria-hidden>›</span>
          <span>{gunluk ? `Günlük ${ucHane(yazi.sira)}` : turAdi[yazi.tur]}</span>
        </nav>
        <p className="ust-etiket">{ust}</p>
        <h1 className="display display--buyuk">{yazi.baslik}</h1>
        {yazi.ozet && <p className="giris">{yazi.ozet}</p>}
        <div className="kunye-satiri">
          {yazar?.imza && <span className="kunye" style={{ color: 'var(--murekkep)' }}>{yazar.imza}</span>}
          <span className="kunye">
            {[tarih(yazi.yayinTarihi), yazi.gun && `${yazi.gun}. gün`, yazi.okumaSuresi && `${yazi.okumaSuresi} dk okuma`]
              .filter(Boolean)
              .join('  ·  ')}
          </span>
          {gunluk && <Etiket tur="aile">Kişisel anlatı</Etiket>}
          {yazi._status === 'draft' && <Etiket tur="taslak">Taslak</Etiket>}
        </div>
      </header>

      <figure className="kap makale-gorsel" style={{ margin: '0 auto' }}>
        <KapakGorseli gorsel={yazi.kapak} />
        {!(yazi.kapak && typeof yazi.kapak === 'object') && (
          <figcaption className="kunye" style={{ fontSize: 13 }}>
            Temsilî editoryal illüstrasyon: duvarın dışında bekleyen biri ve geçmek bilmeyen zaman.
          </figcaption>
        )}
        {yazi.kapak && typeof yazi.kapak === 'object' && (yazi.kapak.altyazi || yazi.kapak.telif) && (
          <figcaption className="kunye" style={{ fontSize: 13 }}>
            {[yazi.kapak.altyazi, yazi.kapak.telif].filter(Boolean).join(' · ')}
          </figcaption>
        )}
      </figure>

      <div className={`kap makale-govde${yanVar ? '' : ' makale-govde--tek'}`}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 32, minWidth: 0 }}>
          <ZenginMetin veri={yazi.icerik} />
          {yazi.editorNotu && <Not baslik="Editör notu">{yazi.editorNotu}</Not>}
          {gunluk && (
            <nav className="sonraki" aria-label="Dizide gezin">
              {onceki ? (
                <Link href={`/gunlukler/${onceki.slug}`}>
                  <p className="ust-etiket" style={{ color: 'var(--murekkep-2)', fontSize: 11 }}>
                    Önceki günlük
                  </p>
                  <span className="h4">{onceki.baslik}</span>
                </Link>
              ) : (
                <span />
              )}
              {sonraki ? (
                <Link href={`/gunlukler/${sonraki.slug}`} style={{ textAlign: 'right' }}>
                  <p className="ust-etiket" style={{ color: 'var(--murekkep-2)', fontSize: 11 }}>
                    Sonraki günlük
                  </p>
                  <span className="h4">{sonraki.baslik}</span>
                </Link>
              ) : (
                <Dugme href="/gunlukler" tur="ikincil" ok={false}>
                  Tüm günlükler
                </Dugme>
              )}
            </nav>
          )}
        </div>

        {yanVar && (
          <aside className="yan" aria-labelledby="yan-gecenler">
            <div className="yan-baslik" style={{ marginBottom: 0 }}>
              <h2 id="yan-gecenler" className="h4">
                Bu yazıda geçenler
              </h2>
            </div>
            {kurumlar.length > 0 && (
              <div className="yan-grup">
                <p className="etiket-baslik">Cezaevi Atlası</p>
                {kurumlar.map((k) => (
                  <YanBag key={k.id} href={`/atlas/${k.slug}`} baslik={k.ad} alt={[k.il, ({ kampus: 'kampüs', adliye: 'adliye', kolluk: 'gözaltı yeri', kurum: 'kurum' } as const)[k.tur]].join(' · ')} />
                ))}
              </div>
            )}
            {rehberler.length > 0 && (
              <div className="yan-grup">
                <p className="etiket-baslik">Aile Rehberi</p>
                {rehberler.map((r) => (
                  <YanBag key={r.id} href={`/aile-rehberi/${r.slug}`} baslik={`${r.kod} · ${kategoriAdi(r.kategori)}`} alt={r.baslik} />
                ))}
              </div>
            )}
            {kitaplar.length > 0 && (
              <div className="yan-grup">
                <p className="etiket-baslik">Kitaplık</p>
                {kitaplar.map((k) => (
                  <YanBag key={k.id} href={`/kaynaklar/kitaplik#${k.slug}`} baslik={k.eser} alt={k.yazar} />
                ))}
              </div>
            )}
            {kaynaklar.length > 0 && (
              <div className="yan-grup">
                <p className="etiket-baslik">Kaynaklar</p>
                {kaynaklar.map((k) => (
                  <YanBag key={k.id} href={k.url || '#'} disari={Boolean(k.url)} baslik={k.baslik} alt={k.yayimlayan} />
                ))}
              </div>
            )}
          </aside>
        )}
      </div>
    </article>
  )
}
