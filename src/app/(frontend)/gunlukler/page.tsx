import type { Metadata } from 'next'

import { YaziListesi } from '@/components/site/YaziListesi'
import { liste } from '@/lib/veri'
import type { Yazilar } from '@/payload-types'

export const metadata: Metadata = { title: 'Günlükler — Dışarıda Kalanlar' }

export default async function Gunlukler() {
  const yazilar = await liste<Yazilar>('yazilar', { where: { tur: { equals: 'gunluk' } }, sort: '-sira', depth: 0 })
  return (
    <div className="kap" style={{ paddingBottom: 96 }}>
      <header className="sayfa-bas">
        <p className="ust-etiket">Günlükler</p>
        <h1 className="h1">Dışarıda Kalanlar</h1>
        <p className="giris ikincil">
          Bir mahpus yakınının günlükleri. Yaşadıklarımızı yazıyor, bilmediklerimizi araştırıyor, öğrendiklerimizi
          paylaşıyoruz.
        </p>
      </header>
      <div style={{ marginTop: 32, borderTop: '1px solid var(--murekkep)' }}>
        <YaziListesi yazilar={yazilar} bosMetin="Henüz yayımlanmış günlük yok." />
      </div>
    </div>
  )
}
