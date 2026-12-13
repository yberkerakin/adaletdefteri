import type { Metadata } from 'next'
import Link from 'next/link'
import React from 'react'

import { REHBER_KATEGORILERI } from '@/collections/Rehberler'
import { RehberKarti } from '@/components/site/Kartlar'
import { Not } from '@/components/site/Temel'
import { liste } from '@/lib/veri'
import type { Rehberler } from '@/payload-types'

export const metadata: Metadata = {
  title: 'Aile Rehberi',
  description: 'Yakını gözaltına alınan veya tutuklanan aileler için ücretsiz, adım adım pratik rehberler.',
}

export default async function AileRehberi() {
  const rehberler = await liste<Rehberler>('rehberler', { sort: 'kod', depth: 0 })
  const dolu = REHBER_KATEGORILERI.filter((k) => rehberler.some((r) => r.kategori === k.value))
  return (
    <>
      <div className="rehber-bas">
        <div className="kap">
          <p className="ust-etiket">Aile Rehberi · Ücretsiz · Üyelik gerektirmez</p>
          <h1 className="h1">Yakınınız mı gözaltına alındı veya tutuklandı?</h1>
          <p className="giris">
            İhtiyacınız olan bilgiye günlükleri okumak zorunda kalmadan ulaşın. Her rehber kısa bir kontrol listesiyle
            başlar; ayrıntılar ve kaynaklar aşağıdadır.
          </p>
        </div>
      </div>
      <div className="kap rehber-govde">
        <nav className="rehber-menu" aria-label="Rehber bölümleri">
          <p className="ust-etiket" style={{ color: 'var(--murekkep-2)', fontSize: 11, marginBottom: 8 }}>
            Bölümler
          </p>
          {REHBER_KATEGORILERI.map((k) => {
            const var_ = rehberler.some((r) => r.kategori === k.value)
            return (
              <Link key={k.value} href={var_ ? `#${k.value}` : '#'} aria-disabled={!var_} style={var_ ? undefined : { color: 'var(--murekkep-2)' }}>
                {k.label}
                {!var_ && <span className="kunye" style={{ fontSize: 12 }}> · yakında</span>}
              </Link>
            )
          })}
        </nav>
        <div className="rehber-icerik">
          <Not>
            Genel bilgilendirme amaçlıdır; kişiye ve dosyaya özgü hukuki danışmanlık değildir. Süreler ve uygulamalar
            dosyaya göre değişebilir. Acil durumda bir avukata veya baronuzun CMK birimine başvurun.
          </Not>
          {dolu.map((k) => (
            <section key={k.value} id={k.value} style={{ display: 'flex', flexDirection: 'column', gap: 28, scrollMarginTop: 24 }}>
              <div className="alt-baslik">
                <p className="ust-etiket">Bölüm</p>
                <h2 className="h2">{k.label}</h2>
              </div>
              <div className="izgara izgara--2">
                {rehberler
                  .filter((r) => r.kategori === k.value)
                  .map((r) => (
                    <RehberKarti key={r.id} r={r} />
                  ))}
              </div>
            </section>
          ))}
          {!dolu.length && <p className="bos-durum">Rehberler hazırlanıyor.</p>}
        </div>
      </div>
    </>
  )
}
