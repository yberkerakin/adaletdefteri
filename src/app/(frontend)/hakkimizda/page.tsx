import type { Metadata } from 'next'
import React from 'react'

import { SabitSayfa } from '@/components/site/SabitSayfa'

export const metadata: Metadata = { title: 'Hakkımızda' }

export default function HakkimizdaSayfasi() {
  return <SabitSayfa slug="hakkimizda" />
}
