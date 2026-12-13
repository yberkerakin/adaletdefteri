import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import React from 'react'

import { REHBER_KATEGORILERI } from '@/collections/Rehberler'
import { Ikon } from '@/components/site/Ikon'
import { kategoriAdi, RehberDurumu, RehberKarti } from '@/components/site/Kartlar'
import { AltBaslik, Etiket, Not } from '@/components/site/Temel'
import { ZenginMetin } from '@/components/site/ZenginMetin'
import { liste, metinVarMi, nesne, nesneler, tarih, tekil } from '@/lib/veri'
import type { Kaynaklar, Rehberler, Yazilar } from '@/payload-types'

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const r = await tekil<Rehberler>('rehberler', (await params).slug, 0)
  return r ? { title: r.baslik, description: r.ozet || r.neZaman || undefined } : {}
}

const durumAdi = { bekliyor: 'Bekliyor', duzeltme: 'Düzeltme istendi', onaylandi: 'Onaylandı' } as const

export default async function RehberSayfasi({ params }: Props) {
  const r = await tekil<Rehberler>('rehberler', (await params).slug)
  if (!r) notFound()
  const tumu = await liste<Rehberler>('rehberler', { sort: 'kod', depth: 0 })
  const kaynaklar = nesneler<Kaynaklar>(r.kaynaklar)
  const ilgili = nesneler<Rehberler>(r.ilgiliRehberler)
  const ilgiliYazilar = nesneler<Yazilar>(r.ilgiliYazilar)
  let n = 0
  const no = () => ++n

  return (
    <>
      <div className="rehber-bas">
        <div className="kap">
          <nav className="kirinti" aria-label="Konum">
            <Link href="/aile-rehberi">Aile Rehberi</Link>
            <span aria-hidden>›</span>
            <span>{kategoriAdi(r.kategori)}</span>
          </nav>
          <p className="ust-etiket">
            {r.kod} · {kategoriAdi(r.kategori)}
          </p>
          <h1 className="h1">{r.baslik}</h1>
          {r.neZaman && <p className="giris">{r.neZaman}</p>}
          <div className="etiketler" style={{ gap: 10 }}>
            <RehberDurumu r={r} />
            <span className="kunye">
              {[r.surum && `Sürüm ${r.surum}`, r.sonDogrulama ? `Son doğrulama: ${tarih(r.sonDogrulama)}` : `Son güncelleme: ${tarih(r.updatedAt)}`, r.okumaSuresi && `${r.okumaSuresi} dk okuma`]
                .filter(Boolean)
                .join(' · ')}
            </span>
          </div>
        </div>
      </div>

      <div className="kap rehber-govde">
        <nav className="rehber-menu" aria-label="Rehber bölümleri">
          <p className="ust-etiket" style={{ color: 'var(--murekkep-2)', fontSize: 11, marginBottom: 8 }}>
            Aile Rehberi
          </p>
          {REHBER_KATEGORILERI.map((k) => {
            const ilk = tumu.find((x) => x.kategori === k.value)
            const aktif = k.value === r.kategori
            return (
              <Link key={k.value} href={ilk ? `/aile-rehberi/${ilk.slug}` : '/aile-rehberi'} aria-current={aktif ? 'true' : undefined}>
                {k.label}
              </Link>
            )
          })}
        </nav>

        <div className="rehber-icerik">
          <Not>
            Genel bilgilendirme amaçlıdır; kişiye ve dosyaya özgü hukuki danışmanlık değildir. Süreler ve uygulamalar
            dosyaya göre değişebilir.
          </Not>

          {r.kontrolListesi && r.kontrolListesi.length > 0 && (
            <section>
              <AltBaslik ust={`${no()} · Kontrol listesi`} baslik="İlk yapılacaklar" id="kontrol" />
              <ul className="kontrol-listesi">
                {r.kontrolListesi.map((m, i) => (
                  <li key={m.id || i}>
                    <input type="checkbox" id={`m-${i}`} />
                    <label htmlFor={`m-${i}`}>{m.madde}</label>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {r.sozluk && r.sozluk.length > 0 && (
            <section>
              <AltBaslik ust={`${no()} · Sözlük`} baslik="Terimler ve sade açıklamaları" id="sozluk" />
              <dl className="sozluk">
                {r.sozluk.map((s, i) => (
                  <div key={s.id || i} id={`terim-${i}`}>
                    <dt>{s.terim}</dt>
                    <dd>{s.aciklama}</dd>
                  </div>
                ))}
              </dl>
            </section>
          )}

          {((r.adimlar && r.adimlar.length > 0) || metinVarMi(r.icerik)) && (
            <section style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <AltBaslik
                ust={`${no()} · ${r.adimlar && r.adimlar.length > 0 ? 'Adım adım' : 'Ayrıntılar'}`}
                baslik={r.adimlar && r.adimlar.length > 0 ? 'Süreç' : 'Bilmeniz gerekenler'}
                id="surec"
              />
              {r.adimlar && r.adimlar.length > 0 && (
                <ol className="surec">
                  {r.adimlar.map((a, i) => (
                    <li key={a.id || i}>
                      <div>
                        <strong>{a.baslik}</strong>
                        {a.aciklama && <p>{a.aciklama}</p>}
                        {a.dayanak && (
                          <p className="kunye" style={{ marginTop: 4 }}>
                            Dayanak: {a.dayanak}
                          </p>
                        )}
                      </div>
                    </li>
                  ))}
                </ol>
              )}
              <ZenginMetin veri={r.icerik} />
            </section>
          )}

          {r.aileDeneyimleri?.map((d, i) => {
            const kaynak = nesne<Yazilar>(d.kaynakYazi)
            return (
              <aside key={d.id || i} className="deneyim">
                <Etiket tur="aile">{kaynak ? `Aile deneyimi · ${kaynak.baslik}` : 'Aile deneyimi'}</Etiket>
                <p className="alinti">“{d.metin}”</p>
                {kaynak && (
                  <Link className="dugme dugme--metin" href={`/gunlukler/${kaynak.slug}`}>
                    Günlüğün tamamını okuyun <Ikon ad="ok" boyut={18} />
                  </Link>
                )}
              </aside>
            )
          })}

          {r.sikHatalar && r.sikHatalar.length > 0 && (
            <section>
              <AltBaslik ust={`${no()} · Dikkat`} baslik="Sık karşılaşılan hatalar" />
              <ul className="hatalar" style={{ marginTop: 16 }}>
                {r.sikHatalar.map((h, i) => (
                  <li key={h.id || i}>{h.metin}</li>
                ))}
              </ul>
            </section>
          )}

          {kaynaklar.length > 0 && (
            <section>
              <AltBaslik ust={`${no()} · Kaynaklar`} baslik="Resmî bağlantılar ve mevzuat" />
              <div className="kaynak-listesi">
                {kaynaklar.map((k) => (
                  <a key={k.id} className="kaynak" href={k.url || '#'} target="_blank" rel="noreferrer">
                    <div>
                      <strong>{k.baslik}</strong>
                      <span>{[k.yayimlayan, k.aciklama].filter(Boolean).join(' · ')}</span>
                    </div>
                    <span className="kaynak__sag">
                      {(k.tur === 'resmi' || k.tur === 'mevzuat') && <Etiket>Resmî</Etiket>}
                      <Ikon ad="dis" boyut={18} />
                    </span>
                  </a>
                ))}
              </div>
            </section>
          )}

          {(ilgili.length > 0 || ilgiliYazilar.length > 0) && (
            <section style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
              <AltBaslik ust="Devam edin" baslik="İlgili sayfalar" />
              <div className="izgara izgara--2">
                {ilgili.map((x) => (
                  <RehberKarti key={x.id} r={x} />
                ))}
                {ilgiliYazilar.map((y) => (
                  <Link key={y.id} className="kart-rehber" href={`/gunlukler/${y.slug}`}>
                    <div className="kart-rehber__ust">
                      <span>Günlük</span>
                      <span>Dışarıda Kalanlar</span>
                    </div>
                    <h3 className="h3">{y.baslik}</h3>
                  </Link>
                ))}
              </div>
            </section>
          )}

          <div className="dogrulama-satiri">
            <div>
              <span className="ust-etiket" style={{ color: 'var(--murekkep-2)', fontSize: 11 }}>
                Hukukçu incelemesi
              </span>
              <span className="kunye" style={{ color: 'var(--murekkep)' }}>
                {durumAdi[r.hukukcuIncelemesi?.durum || 'bekliyor']}
                {r.hukukcuIncelemesi?.tarih ? ` · ${tarih(r.hukukcuIncelemesi.tarih)}` : ''}
              </span>
            </div>
            <div>
              <span className="ust-etiket" style={{ color: 'var(--murekkep-2)', fontSize: 11 }}>
                Son doğrulama
              </span>
              <span className="kunye" style={{ color: 'var(--murekkep)' }}>
                {r.sonDogrulama ? tarih(r.sonDogrulama) : '—'}
              </span>
            </div>
            <div>
              <span className="ust-etiket" style={{ color: 'var(--murekkep-2)', fontSize: 11 }}>
                Hata mı gördünüz?
              </span>
              <Link className="kunye" style={{ color: 'var(--bordo)' }} href="/hakkimizda/duzeltme-politikasi">
                Düzeltme politikası
              </Link>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
