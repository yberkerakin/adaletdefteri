import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import React from 'react'

import { Ikon } from '@/components/site/Ikon'
import { Etiket, Not } from '@/components/site/Temel'
import { ZenginMetin } from '@/components/site/ZenginMetin'
import { basHarfler, liste, nesneler, tekil } from '@/lib/veri'
import type { Davalar, Kaynaklar, Kisiler, MahpuslukDonemleri } from '@/payload-types'

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const k = await tekil<Kisiler>('kisiler', (await params).slug, 0)
  return k ? { title: k.ad, description: k.kisaTanim || undefined } : {}
}

const sonucAdi: Record<string, string> = {
  suruyor: 'Yargılama sürüyor',
  mahkumiyet: 'Mahkûmiyet',
  beraat: 'Beraat',
  dusme: 'Düşme / zamanaşımı',
  af: 'Af',
  'hak-ihlali': 'Hak ihlali kararı',
  diger: 'Diğer',
}
const statuAdi: Record<string, string> = {
  gozalti: 'Gözaltı',
  tutukluluk: 'Tutukluluk',
  hukumluluk: 'Hükümlülük',
  surgun: 'Sürgün',
  'ev-hapsi': 'Ev hapsi',
  'yurt-disi': 'Yurt dışında mahpusluk',
}

export default async function KisiSayfasi({ params }: Props) {
  const k = await tekil<Kisiler>('kisiler', (await params).slug)
  if (!k) notFound()
  const donemler = await liste<MahpuslukDonemleri>('mahpusluk-donemleri', { where: { kisi: { equals: k.id } }, sort: 'baslangic', depth: 0 })
  const davalar = nesneler<Davalar>(k.davalar)
  const kaynaklar = nesneler<Kaynaklar>(k.kaynaklar)
  const portre = k.portre && typeof k.portre === 'object' ? k.portre : null

  return (
    <article className="kap" style={{ paddingBottom: 96 }}>
      <header className="sayfa-bas">
        <nav className="kirinti" aria-label="Konum">
          <Link href="/hafiza">Hafıza</Link>
          <span aria-hidden>›</span>
          <span>Kişiler</span>
        </nav>
        <p className="ust-etiket">{k.dosya ? `Hafıza · ${k.dosya}` : 'Hafıza · Portre'}</p>
        <h1 className="h1">{k.ad}</h1>
        <p className="giris ikincil">{[k.kisaTanim, k.yasamAraligi].filter(Boolean).join(' · ')}</p>
      </header>

      <div className="makale-govde" style={{ justifyContent: 'start', paddingTop: 40 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 32, minWidth: 0 }}>
          <ZenginMetin veri={k.biyografi} />
          {!k.biyografi && <p className="kucuk-metin ikincil">Biyografi hazırlanıyor.</p>}

          {donemler.length > 0 && (
            <section>
              <div className="alt-baslik">
                <p className="ust-etiket">Mahpusluk</p>
                <h2 className="h3">Dönemler</h2>
              </div>
              <ol className="surec" style={{ marginTop: 16 }}>
                {donemler.map((d) => (
                  <li key={d.id}>
                    <div>
                      <strong>
                        {[d.baslangic, d.bitis].filter(Boolean).join('–')} · {statuAdi[d.statu]}
                      </strong>
                      <p>
                        {[d.yer, d.kesinlik === 'kesin' ? 'kesin tarih' : d.kesinlik === 'belirsiz' ? 'tarih belirsiz' : 'yaklaşık tarih']
                          .filter(Boolean)
                          .join(' · ')}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </section>
          )}

          {davalar.length > 0 && (
            <section>
              <div className="alt-baslik">
                <p className="ust-etiket">Yargılama</p>
                <h2 className="h3">Davalar ve hukuki sonuçlar</h2>
              </div>
              {davalar.map((d) => (
                <div key={d.id} className="bilgi-satiri">
                  <dt>{d.tarihler}</dt>
                  <dd>
                    <strong style={{ fontFamily: 'var(--f-arayuz)' }}>{d.ad}</strong>
                    {d.suclamalar ? `\n${d.suclamalar}` : ''}
                    {d.hukukiSonuc ? `\nSonuç: ${sonucAdi[d.hukukiSonuc]}` : ''}
                  </dd>
                </div>
              ))}
            </section>
          )}

          {k.eserler && (
            <section>
              <div className="alt-baslik">
                <p className="ust-etiket">Eserler</p>
              </div>
              <p className="kucuk-metin" style={{ whiteSpace: 'pre-line' }}>
                {k.eserler}
              </p>
            </section>
          )}

          <Not baslik="Arşiv ilkesi">
            Bir kişinin arşivde yer alması, düşüncelerinin veya eylemlerinin desteklendiği anlamına gelmez.
          </Not>
        </div>

        <aside className="yan">
          <div className="kart-portre__gorsel" style={{ background: 'var(--beyaz)' }}>
            {portre?.url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={portre.sizes?.orta?.url || portre.url} alt={portre.alt} />
            ) : (
              <span className="kart-portre__harfler">{basHarfler(k.ad)}</span>
            )}
          </div>
          <div className="hizli">
            <div>
              <p className="ust-etiket" style={{ color: 'var(--murekkep-2)', fontSize: 11 }}>
                Fiilî mahpusluk süresi
              </p>
              <p className="h3">{k.toplamSure || '—'}</p>
            </div>
            <div>
              <Etiket tur={k.sureKesinligi === 'kesin' ? 'resmi' : 'dogrulanacak'}>
                {k.sureKesinligi === 'kesin' ? 'Kesin' : k.sureKesinligi === 'yaklasik' ? 'Yaklaşık' : 'Doğrulanacak'}
              </Etiket>
            </div>
            <p className="kunye" style={{ fontSize: 13 }}>
              Verilen ceza değil, kaynaklara göre fiilen cezaevinde geçirilen süre.
            </p>
          </div>
          {kaynaklar.length > 0 && (
            <div className="yan-grup">
              <p className="etiket-baslik">Kaynaklar</p>
              {kaynaklar.map((s) => (
                <a key={s.id} className="yan-bag" href={s.url || '#'} target="_blank" rel="noreferrer">
                  <div>
                    <strong>{s.baslik}</strong>
                    {s.yayimlayan && <span>{s.yayimlayan}</span>}
                  </div>
                  <Ikon ad="dis" boyut={16} />
                </a>
              ))}
            </div>
          )}
        </aside>
      </div>
    </article>
  )
}
