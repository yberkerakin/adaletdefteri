import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import React from 'react'

import { SabitSayfa } from '@/components/site/SabitSayfa'
import { tekil } from '@/lib/veri'
import type { Sayfalar } from '@/payload-types'

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const s = await tekil<Sayfalar>('sayfalar', (await params).slug, 0)
  return s ? { title: s.baslik } : {}
}

export default async function SabitSayfaRotasi({ params }: Props) {
  const { slug } = await params
  if (slug === 'hakkimizda') redirect('/hakkimizda')
  return <SabitSayfa slug={slug} />
}
