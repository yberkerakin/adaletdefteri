import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import React from 'react'

import { ZenginMetin } from '@/components/site/ZenginMetin'
import { liste, tekil } from '@/lib/veri'
import type { Sayfalar } from '@/payload-types'

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const s = await tekil<Sayfalar>('sayfalar', (await params).slug, 0)
  return s ? { title: s.baslik } : {}
}

export default async function SabitSayfa({ params }: Props) {
  const { slug } = await params
  const s = await tekil<Sayfalar>('sayfalar', slug)
  if (!s) notFound()
  const tumu = await liste<Sayfalar>('sayfalar', { sort: 'sira', depth: 0 })
  return (
    <div className="kap rehber-govde">
      <nav className="rehber-menu" aria-label="Hakkımızda">
        <p className="ust-etiket" style={{ color: 'var(--murekkep-2)', fontSize: 11, marginBottom: 8 }}>
          Hakkımızda
        </p>
        {tumu.map((x) => (
          <Link key={x.id} href={`/hakkimizda/${x.slug}`} aria-current={x.slug === slug ? 'true' : undefined}>
            {x.baslik}
          </Link>
        ))}
      </nav>
      <article style={{ display: 'flex', flexDirection: 'column', gap: 24, maxWidth: 720 }}>
        <p className="ust-etiket">Hakkımızda</p>
        <h1 className="h1">{s.baslik}</h1>
        {s.spot && <p className="giris ikincil">{s.spot}</p>}
        <ZenginMetin veri={s.icerik} />
      </article>
    </div>
  )
}
