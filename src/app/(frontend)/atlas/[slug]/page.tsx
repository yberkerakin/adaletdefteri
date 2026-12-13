import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import React from 'react'

import { AtlasHaritasi } from '@/components/site/AtlasHaritasi'
import { Ikon } from '@/components/site/Ikon'
import { Dugme, Etiket, Not } from '@/components/site/Temel'
import { liste, nesne, nesneler, tarih, tekil } from '@/lib/veri'
import type { Kaynaklar, Kurumlar, Yazilar } from '@/payload-types'

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const k = await tekil<Kurumlar>('kurumlar', (await params).slug, 0)
  return k ? { title: k.ad } : {}
}

const turAdi = { kampus: 'Kampüs', kurum: 'Ceza infaz kurumu', adliye: 'Adliye', kolluk: 'Gözaltı yeri (kolluk birimi)' } as const
const dogrulamaAdi = { dogrulanmadi: 'Doğrulama bekliyor', kismen: 'Kısmen doğrulandı', dogrulandi: 'Doğrulandı' } as const

function Satir({ ad, deger }: { ad: string; deger?: string | null }) {
  return (
    <div className="bilgi-satiri">
      <dt>{ad}</dt>
      <dd className={deger ? undefined : 'bos'}>{deger || 'Doğrulanacak'}</dd>
    </div>
  )
}

function Blok({ ust, baslik, children, sag }: { ust: string; baslik: string; children: React.ReactNode; sag?: React.ReactNode }) {
  return (
    <section className="bilgi-blogu">
      <div className="bilgi-blogu__bas">
        <div>
          <p className="ust-etiket" style={{ fontSize: 11 }}>
            {ust}
          </p>
          <h2 className="h3">{baslik}</h2>
        </div>
        {sag ?? <Etiket>Resmî bilgi</Etiket>}
      </div>
      <dl style={{ margin: 0 }}>{children}</dl>
    </section>
  )
}

export default async function KurumSayfasi({ params }: Props) {
  const k = await tekil<Kurumlar>('kurumlar', (await params).slug)
  if (!k) notFound()
  const kampus = nesne<Kurumlar>(k.kampus)
  const tekiller =
    k.tur === 'kampus'
      ? await liste<Kurumlar>('kurumlar', { where: { kampus: { equals: k.id } }, sort: 'ad', depth: 0 })
      : []
  const ilgiliYazilar = await liste<Yazilar>('yazilar', { where: { ilgiliKurumlar: { contains: k.id } }, sort: '-yayinTarihi', limit: 3, depth: 0 })
  const kaynaklar = nesneler<Kaynaklar>(k.kaynaklar)
  const deneyimler = (k.aileDeneyimleri || []).filter((d) => d.editorKontrolu)
  const koordinat = k.enlem && k.boylam
  const tarihce = (k.tarihce || '')
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean)
  const sekmeler = ['Genel bakış', ...(tarihce.length ? ['Tarihçe'] : []), 'Ziyaret', 'Günlük işlemler', 'Ulaşım', 'Aile deneyimleri', 'Kaynaklar']
  const sekmeId = ['genel', ...(tarihce.length ? ['tarihce'] : []), 'ziyaret', 'islemler', 'ulasim', 'deneyim', 'kaynaklar']

  return (
    <>
      <header className="kap sayfa-bas" style={{ paddingBottom: 32 }}>
        <nav className="kirinti" aria-label="Konum">
          <Link href="/atlas">Cezaevi Atlası</Link>
          <span aria-hidden>›</span>
          <Link href={`/atlas?q=${encodeURIComponent(k.il)}`}>{k.il}</Link>
          {kampus && (
            <>
              <span aria-hidden>›</span>
              <Link href={`/atlas/${kampus.slug}`}>{kampus.kisaAd || kampus.ad}</Link>
            </>
          )}
        </nav>
        <p className="ust-etiket" style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <Ikon ad="konum" boyut={16} /> {[k.il, k.ilce, turAdi[k.tur], k.kurumTipi].filter(Boolean).join(' · ')}
        </p>
        <h1 className="h1">{k.ad}</h1>
        <div className="etiketler" style={{ gap: 10 }}>
          <Etiket tur={k.dogrulama?.durum === 'dogrulandi' ? 'resmi' : 'dogrulanacak'}>{dogrulamaAdi[k.dogrulama?.durum || 'dogrulanmadi']}</Etiket>
          <span className="kunye">
            Son kontrol: {k.dogrulama?.sonKontrol ? tarih(k.dogrulama.sonKontrol) : '—'}
            {k.dogrulama?.tekrarKontrol ? ` · Tekrar kontrol: ${tarih(k.dogrulama.tekrarKontrol)}` : ''}
          </span>
        </div>
        {k.tur === 'kampus' && (
          <div style={{ maxWidth: 820 }}>
            <Not baslik="Kampüs ve tekil kurumlar">
              Bu sayfa kampüs düzeyindedir. Kampüsteki her ceza infaz kurumu ayrı kayıttır; bir kurumun uygulaması bütün
              kampüse genellenmez.
            </Not>
          </div>
        )}
        <nav className="etiketler" aria-label="Sayfa bölümleri" style={{ gap: 28, borderBottom: '1px solid var(--murekkep)', marginTop: 16 }}>
          {sekmeler.map((s, i) => (
            <a key={s} href={`#${sekmeId[i]}`} className="kunye" style={{ padding: '12px 0', textDecoration: 'none', color: i === 0 ? 'var(--bordo)' : undefined, borderBottom: i === 0 ? '3px solid var(--bordo)' : undefined }}>
              {s}
            </a>
          ))}
        </nav>
      </header>

      <div className="kap kurum-govde">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 36, minWidth: 0 }}>
          <div id="genel" style={{ display: 'flex', flexDirection: 'column', gap: 36 }}>
            <Blok ust="Kurum kimliği" baslik="Genel bilgiler">
              <Satir ad="Resmî ad" deger={k.ad} />
              <Satir ad="Tür" deger={[turAdi[k.tur], k.kurumTipi].filter(Boolean).join(' · ')} />
              <Satir ad="İl / ilçe" deger={[k.il, k.ilce].filter(Boolean).join(' / ')} />
              {kampus && <Satir ad="Bağlı olduğu kampüs" deger={kampus.ad} />}
            </Blok>
            <section className="bilgi-blogu" style={{ gap: 14 }}>
              <div className="bilgi-blogu__bas">
                <div>
                  <p className="ust-etiket" style={{ fontSize: 11 }}>
                    Konum
                  </p>
                  <h2 className="h3">Adres ve harita</h2>
                </div>
                {koordinat && (
                  <Dugme href={`https://www.openstreetmap.org/directions?to=${k.enlem}%2C${k.boylam}`} tur="ikincil" disari>
                    Yol tarifi al
                  </Dugme>
                )}
              </div>
              <AtlasHaritasi kucuk noktalar={koordinat ? [{ ad: k.kisaAd || k.ad, slug: k.slug!, enlem: k.enlem!, boylam: k.boylam! }] : []} />
              <p className={`kucuk-metin${k.adres ? '' : ' ikincil italik'}`}>{k.adres || 'Adres: kurumun resmî sayfasından doğrulanacak'}</p>
            </section>
          </div>
          {tarihce.length > 0 && (
            <section id="tarihce" className="bilgi-blogu">
              <div className="bilgi-blogu__bas">
                <div>
                  <p className="ust-etiket" style={{ fontSize: 11 }}>
                    Hafıza
                  </p>
                  <h2 className="h3">Tarihçe</h2>
                </div>
                <Etiket>Kaynaklı</Etiket>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {tarihce.map((p, i) => (
                  <p key={i} className="kucuk-metin" style={{ margin: 0 }}>
                    {p}
                  </p>
                ))}
              </div>
              <p className="kunye" style={{ fontSize: 13 }}>
                Dayanılan kaynaklar sayfanın sonundaki “Kaynaklar” bölümündedir.
              </p>
            </section>
          )}
          <div id="ziyaret">
            <Blok ust="Ziyaret" baslik="Açık ve kapalı görüş">
              <Satir ad="Görüş bilgileri" deger={k.ziyaret} />
              <Satir ad="Ziyaret günleri ve saatleri" deger={k.ziyaretSaatleri} />
            </Blok>
          </div>
          <div id="islemler">
            <Blok ust="Günlük işlemler" baslik="Para, kantin, eşya, iletişim">
              <Satir ad="Kantin hesabına para" deger={k.kantin} />
              <Satir ad="Eşya ve kitap teslimi" deger={k.esya} />
              <Satir ad="Telefon ve E-Görüş" deger={k.telefonEgorus} />
              <Satir ad="Mektup" deger={k.mektup} />
            </Blok>
          </div>
          <div id="ulasim">
            <Blok ust="Ulaşım" baslik="Nasıl gidilir?">
              <Satir ad="Toplu taşıma" deger={k.topluTasima} />
              <Satir ad="Özel araç / otopark" deger={k.ozelArac} />
              <Satir ad="Erişilebilirlik" deger={k.erisilebilirlik} />
              <Satir ad="Çevredeki imkânlar" deger={k.cevre} />
            </Blok>
          </div>
          <section id="deneyim" className="deneyim" style={{ alignItems: 'stretch' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
              <h2 className="h3">Aile deneyimleri</h2>
              <Etiket tur="aile">Resmî bilgi değildir</Etiket>
            </div>
            {deneyimler.length ? (
              deneyimler.map((d, i) => {
                const y = nesne<Yazilar>(d.kaynakYazi)
                return (
                  <div key={d.id || i} style={{ borderTop: '1px solid var(--cizgi)', paddingTop: 12 }}>
                    <p className="kucuk-metin italik">“{d.metin}”</p>
                    <p className="kunye" style={{ fontSize: 13, marginTop: 6 }}>
                      {[y && y.baslik, d.tarih && tarih(d.tarih), 'Editör kontrolünden geçti'].filter(Boolean).join(' · ')}
                    </p>
                  </div>
                )
              })
            ) : (
              <p className="kucuk-metin ikincil">Bu kurum için henüz paylaşılmış aile deneyimi yok.</p>
            )}
          </section>
          <section id="kaynaklar">
            <div className="alt-baslik">
              <p className="ust-etiket">Kaynaklar</p>
              <h2 className="h3">Bu sayfanın dayandığı kaynaklar</h2>
            </div>
            <div className="kaynak-listesi">
              {kaynaklar.map((s) => (
                <a key={s.id} className="kaynak" href={s.url || '#'} target="_blank" rel="noreferrer">
                  <div>
                    <strong>{s.baslik}</strong>
                    <span>{[s.yayimlayan, s.erisimTarihi && `Erişim: ${tarih(s.erisimTarihi)}`].filter(Boolean).join(' · ')}</span>
                  </div>
                  <Ikon ad="dis" boyut={18} />
                </a>
              ))}
              {!kaynaklar.length && <p className="kucuk-metin ikincil">Kaynak eklenecek.</p>}
            </div>
          </section>
        </div>

        <aside className="yan">
          <div className="hizli">
            <h2 className="h4">Hızlı bilgiler</h2>
            <div className="hizli__satir">
              <Ikon ad="telefon" />
              <div>
                <strong>Telefon</strong>
                {k.telefon ? <a href={`tel:${k.telefon.replace(/\s/g, '')}`}>{k.telefon}</a> : <span>Resmî siteden doğrulanacak</span>}
              </div>
            </div>
            <div className="hizli__satir">
              <Ikon ad="dis" />
              <div>
                <strong>Resmî site</strong>
                {k.resmiSite ? (
                  <a href={k.resmiSite} target="_blank" rel="noreferrer">
                    {k.resmiSite.replace(/^https?:\/\//, '')}
                  </a>
                ) : (
                  <span>Eklenecek</span>
                )}
              </div>
            </div>
            <div className="hizli__satir">
              <Ikon ad="saat" />
              <div>
                <strong>Ziyaret saatleri</strong>
                <span>{k.ziyaretSaatleri ? 'Aşağıda' : 'Kuruma özgü · doğrulanacak'}</span>
              </div>
            </div>
            <div className="hizli__satir">
              <Ikon ad="konum" />
              <div>
                <strong>Adres</strong>
                <span>{k.adres || 'Doğrulanacak'}</span>
              </div>
            </div>
          </div>

          {k.tur === 'kampus' && (
            <div className="yan-grup">
              <div className="yan-baslik" style={{ marginBottom: 12 }}>
                <h2 className="h4">Bu kampüsteki kurumlar</h2>
              </div>
              {tekiller.map((t) => (
                <Link key={t.id} className="yan-bag" href={`/atlas/${t.slug}`}>
                  <div>
                    <strong>{t.ad}</strong>
                    {t.kurumTipi && <span>{t.kurumTipi}</span>}
                  </div>
                  <Ikon ad="ok" boyut={16} />
                </Link>
              ))}
              {!tekiller.length && <p className="kunye">Tekil kurum kayıtları eklenecek.</p>}
            </div>
          )}

          {ilgiliYazilar.map((y) => (
            <div key={y.id} style={{ borderTop: '1px solid var(--murekkep)', paddingTop: 14, display: 'flex', flexDirection: 'column', gap: 8 }}>
              <p className="ust-etiket" style={{ color: 'var(--murekkep-2)', fontSize: 11 }}>
                İlgili günlük
              </p>
              <h3 className="h4">{y.baslik}</h3>
              <Dugme href={`/gunlukler/${y.slug}`} tur="metin">
                Oku
              </Dugme>
            </div>
          ))}

          <div className="not" style={{ borderLeft: 0 }}>
            <p className="ust-etiket" style={{ color: 'var(--murekkep)' }}>
              Bir bilgi hatalı mı?
            </p>
            <p className="kunye">Düzeltmeler görünür biçimde yayımlanır. Lütfen kişisel veya dava bilgisi göndermeyin.</p>
            <Dugme href="/hakkimizda/duzeltme-politikasi" tur="metin">
              Düzeltme politikası
            </Dugme>
          </div>
        </aside>
      </div>
    </>
  )
}
