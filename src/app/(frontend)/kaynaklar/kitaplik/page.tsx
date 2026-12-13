import type { Metadata } from 'next'
import React from 'react'

import { KitapKarti } from '@/components/site/Kartlar'
import { Bos } from '@/components/site/Temel'
import { liste } from '@/lib/veri'
import type { Kitaplar } from '@/payload-types'

export const metadata: Metadata = { title: 'Kitaplık' }

export default async function Kitaplik() {
  const kitaplar = await liste<Kitaplar>('kitaplar', { sort: 'eser' })
  return (
    <div className="kap" style={{ paddingBottom: 96 }}>
      <header className="sayfa-bas">
        <p className="ust-etiket">Kaynaklar · Kitaplık</p>
        <h1 className="h1">Okuduklarımız ve önerilerimiz</h1>
        <p className="giris ikincil">
          Okuma notları geldikçe kişisel değerlendirmeler eklenir. Listede yer almak, kitabın bitirildiği ya da her
          yönüyle önerildiği anlamına gelmez.
        </p>
      </header>
      <div className="izgara izgara--2" style={{ marginTop: 40, rowGap: 48 }}>
        {kitaplar.map((k) => (
          <KitapKarti key={k.id} k={k} />
        ))}
      </div>
      {!kitaplar.length && <Bos>Kitaplık hazırlanıyor.</Bos>}
    </div>
  )
}
