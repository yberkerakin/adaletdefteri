/** Panelin kullandığı Notion API uç noktaları: /api/notion/... (yalnızca yönetici ve editör) */
import type { Endpoint, PayloadRequest } from 'payload'

import { rolu } from '../yardimcilar'
import { aktar, listele, onizle } from './aktar'
import { NotionHatasi, notionHazirMi, sayfaKimligi } from './istemci'
import type { IcerikTuru } from './turler'

const TURLER: IcerikTuru[] = ['gunluk', 'rehber', 'dusunce']

function yetkiYok(req: PayloadRequest) {
  const r = rolu(req.user)
  if (r !== 'yonetici' && r !== 'editor')
    return Response.json({ hata: 'Bu işlem için editör veya yönetici olmalısınız.' }, { status: 403 })
  if (!notionHazirMi())
    return Response.json(
      { hata: 'Notion bağlantısı kurulmamış. Vercel’de NOTION_TOKEN ortam değişkenini tanımlayın.', kurulum: true },
      { status: 400 },
    )
  return null
}

const hataYaniti = (e: unknown) => {
  const durum = e instanceof NotionHatasi ? (e.durum && e.durum < 500 ? 400 : 502) : 500
  return Response.json({ hata: e instanceof Error ? e.message : 'Beklenmeyen hata' }, { status: durum })
}

function parametreler(req: PayloadRequest) {
  const url = new URL(req.url || '', 'http://x')
  const tur = url.searchParams.get('tur') as IcerikTuru
  const id = sayfaKimligi(url.searchParams.get('id'))
  if (!TURLER.includes(tur) || !id) return null
  return { tur, id }
}

export const notionUcNoktalari: Endpoint[] = [
  {
    path: '/notion/liste',
    method: 'get',
    handler: async (req) => {
      const y = yetkiYok(req)
      if (y) return y
      try {
        return Response.json({ ogeler: await listele(req.payload) })
      } catch (e) {
        return hataYaniti(e)
      }
    },
  },
  {
    path: '/notion/onizleme',
    method: 'get',
    handler: async (req) => {
      const y = yetkiYok(req)
      if (y) return y
      const p = parametreler(req)
      if (!p) return Response.json({ hata: 'Geçersiz istek' }, { status: 400 })
      try {
        const v = await onizle(p.tur, p.id)
        // Önizlemeye ağır zengin metin yerine düz metin gönder
        const { icerik: _icerik, ...alanlar } = v.alanlar as Record<string, unknown>
        return Response.json({ ...v, alanlar })
      } catch (e) {
        return hataYaniti(e)
      }
    },
  },
  {
    path: '/notion/aktar',
    method: 'post',
    handler: async (req) => {
      const y = yetkiYok(req)
      if (y) return y
      const p = parametreler(req)
      if (!p) return Response.json({ hata: 'Geçersiz istek' }, { status: 400 })
      try {
        const sonuc = await aktar(req, p.tur, p.id)
        try {
          const { revalidatePath } = await import('next/cache')
          revalidatePath('/', 'layout')
        } catch {}
        return Response.json(sonuc)
      } catch (e) {
        return hataYaniti(e)
      }
    },
  },
]
