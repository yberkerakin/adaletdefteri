import type { Metadata } from 'next'

import { YaziListesi } from '@/components/site/YaziListesi'
import { liste } from '@/lib/veri'
import type { Yazilar } from '@/payload-types'

export const metadata: Metadata = { title: 'Düşünce' }

export default async function Dusunce() {
  const yazilar = await liste<Yazilar>('yazilar', { where: { tur: { not_equals: 'gunluk' } }, sort: '-yayinTarihi', depth: 0 })
  return (
    <div className="kap" style={{ paddingBottom: 96 }}>
      <header className="sayfa-bas">
        <p className="ust-etiket">Düşünce</p>
        <h1 className="h1">Adalet, devlet, zaman ve insan üzerine</h1>
        <p className="giris ikincil">Denemeler, hikâyeler ve kurucu manifesto.</p>
      </header>
      <div style={{ marginTop: 32, borderTop: '1px solid var(--murekkep)' }}>
        <YaziListesi yazilar={yazilar} bosMetin="Düşünce yazıları yakında." />
      </div>
    </div>
  )
}
