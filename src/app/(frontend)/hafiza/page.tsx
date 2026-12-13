import type { Metadata } from 'next'
import Link from 'next/link'
import React from 'react'

import { PortreKarti } from '@/components/site/Kartlar'
import { Bos, Not } from '@/components/site/Temel'
import { liste, nesne } from '@/lib/veri'
import type { Kisiler, MahpuslukDonemleri } from '@/payload-types'

export const metadata: Metadata = {
  title: 'Hafıza — Türkiye’nin Mahpusluk Tarihi',
}

const statuAdi: Record<string, string> = {
  gozalti: 'Gözaltı',
  tutukluluk: 'Tutukluluk',
  hukumluluk: 'Hükümlülük',
  surgun: 'Sürgün',
  'ev-hapsi': 'Ev hapsi',
  'yurt-disi': 'Yurt dışında mahpusluk',
}
const kesinlikAdi: Record<string, string> = { kesin: 'Kesin', yaklasik: 'Yaklaşık', belirsiz: 'Belirsiz' }

export default async function Hafiza() {
  const [kisiler, donemler] = await Promise.all([
    liste<Kisiler>('kisiler', { sort: 'ad' }),
    liste<MahpuslukDonemleri>('mahpusluk-donemleri', { sort: 'baslangic', depth: 1 }),
  ])
  return (
    <div className="kap" style={{ paddingBottom: 96 }}>
      <header className="sayfa-bas">
        <p className="ust-etiket">Adaletin Hafızası</p>
        <h1 className="h1">Türkiye’nin mahpusluk tarihi</h1>
        <p className="giris ikincil">
          1880’lerden günümüze siyasetçiler, hukukçular, yazarlar, sanatçılar ve gazeteciler. Farklı dünya görüşlerinden
          kişilere aynı araştırma standardı uygulanır.
        </p>
      </header>
      <div style={{ maxWidth: 820, marginTop: 24 }}>
        <Not baslik="Arşiv ilkesi">
          Bir kişinin arşivde yer alması, düşüncelerinin veya eylemlerinin desteklendiği anlamına gelmez. Verilen ceza ile
          fiilen cezaevinde geçirilen süre ayrı tutulur; belirsiz tarihler kesin sayı olarak sunulmaz. Hak ihlali kararı
          beraatle karıştırılmaz.
        </Not>
      </div>

      <section style={{ marginTop: 56 }}>
        <div className="bolum-basligi">
          <div className="bolum-basligi__sol">
            <p className="ust-etiket">Kişiler</p>
            <h2 className="h2">Portreler</h2>
          </div>
        </div>
        {kisiler.length ? (
          <div className="izgara izgara--3">
            {kisiler.map((p) => (
              <PortreKarti key={p.id} p={p} />
            ))}
          </div>
        ) : (
          <Bos>Doğrulanmış kişi kayıtları yayımlandıkça burada görünecek.</Bos>
        )}
      </section>

      <section style={{ marginTop: 72 }}>
        <div className="bolum-basligi">
          <div className="bolum-basligi__sol">
            <p className="ust-etiket">Kronoloji</p>
            <h2 className="h2">Mahpusluk dönemleri</h2>
          </div>
        </div>
        {donemler.length ? (
          <div className="tablo-sar">
            <table className="tablo">
              <thead>
                <tr>
                  <th>Kişi</th>
                  <th>Dönem</th>
                  <th>Statü</th>
                  <th>Yer</th>
                  <th>Kesinlik</th>
                </tr>
              </thead>
              <tbody>
                {donemler.map((d) => {
                  const k = nesne<Kisiler>(d.kisi)
                  return (
                    <tr key={d.id}>
                      <td>{k ? <Link href={`/hafiza/${k.slug}`}>{k.ad}</Link> : '—'}</td>
                      <td>{[d.baslangic, d.bitis].filter(Boolean).join('–') || '—'}</td>
                      <td>{statuAdi[d.statu]}</td>
                      <td>{d.yer || '—'}</td>
                      <td>{kesinlikAdi[d.kesinlik || 'yaklasik']}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <Bos>Kaynakla doğrulanmış dönem kayıtları eklendikçe kronoloji burada oluşacak.</Bos>
        )}
      </section>
    </div>
  )
}
