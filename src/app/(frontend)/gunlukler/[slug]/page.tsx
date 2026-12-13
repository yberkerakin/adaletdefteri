import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { YaziSayfasi } from '@/components/site/YaziSayfasi'
import { tekil } from '@/lib/veri'
import type { Yazilar } from '@/payload-types'

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const y = await tekil<Yazilar>('yazilar', (await params).slug, 0)
  return y ? { title: y.baslik, description: y.ozet || undefined } : {}
}

export default async function GunlukSayfasi({ params }: Props) {
  const yazi = await tekil<Yazilar>('yazilar', (await params).slug)
  if (!yazi || yazi.tur !== 'gunluk') notFound()
  return <YaziSayfasi yazi={yazi} />
}
