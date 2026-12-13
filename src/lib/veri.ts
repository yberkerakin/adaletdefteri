import config from '@payload-config'
import { draftMode } from 'next/headers'
import type { CollectionSlug, Where } from 'payload'
import { getPayload } from 'payload'
import { cache } from 'react'

import type { SiteAyarlari } from '@/payload-types'

export const payloadAl = cache(async () => getPayload({ config }))

/** Panelden “Önizleme” ile gelindiyse taslaklar da gösterilir */
export async function onizlemeMi() {
  try {
    return (await draftMode()).isEnabled
  } catch {
    return false
  }
}

type SorguSecenekleri = {
  where?: Where
  sort?: string
  limit?: number
  depth?: number
}

/** Ziyaretçiye yalnızca yayımlanmış içeriği, önizlemede taslakları getirir */
export async function liste<T = unknown>(collection: CollectionSlug, s: SorguSecenekleri = {}) {
  const payload = await payloadAl()
  const taslak = await onizlemeMi()
  const r = await payload.find({
    collection,
    draft: taslak,
    overrideAccess: taslak,
    depth: s.depth ?? 1,
    limit: s.limit ?? 100,
    sort: s.sort,
    where: s.where,
    pagination: false,
  })
  return r.docs as T[]
}

export async function tekil<T = unknown>(collection: CollectionSlug, slug: string, depth = 2) {
  const docs = await liste<T>(collection, { where: { slug: { equals: slug } }, limit: 1, depth })
  return docs[0] ?? null
}

export const ayarlarAl = cache(async () => {
  const payload = await payloadAl()
  try {
    return (await payload.findGlobal({ slug: 'site-ayarlari', depth: 1 })) as SiteAyarlari
  } catch {
    return {} as SiteAyarlari
  }
})

export const tarih = (d?: string | null) =>
  d ? new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(d)) : ''

export const ucHane = (n?: number | null) => (n ? String(n).padStart(3, '0') : '')

/** İlişki alanından nesneleri ayıklar (ID olarak kalanları atar) */
export function nesneler<T>(dizi: unknown): T[] {
  if (!Array.isArray(dizi)) return []
  return dizi.filter((x) => x && typeof x === 'object') as T[]
}

export function nesne<T>(x: unknown): T | null {
  return x && typeof x === 'object' ? (x as T) : null
}

export const basHarfler = (ad: string) =>
  ad
    .split(/\s+/)
    .filter(Boolean)
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toLocaleUpperCase('tr')

/** Zengin metin alanı gerçekten içerik taşıyor mu? */
export function metinVarMi(rt: unknown): boolean {
  const cocuklar = (rt as { root?: { children?: { type?: string; children?: unknown[] }[] } } | null)?.root?.children
  return Boolean(cocuklar?.some((c) => (c.children && c.children.length > 0) || c.type === 'block' || c.type === 'horizontalrule'))
}
