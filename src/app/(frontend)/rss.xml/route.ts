import config from '@payload-config'
import { getPayload } from 'payload'

import type { Kullanicilar, Yazilar } from '@/payload-types'
import { metinHTML, rssXml, rssYaniti } from '@/lib/rss'
import { siteYolu } from '@/lib/yardimcilar'

export const revalidate = 600

const turAdi = { gunluk: 'Günlük', deneme: 'Deneme', hikaye: 'Hikâye', manifesto: 'Manifesto' } as const

/** Günlükler ve Düşünce yazıları: /rss.xml */
export async function GET() {
  const payload = await getPayload({ config })
  const { docs } = await payload.find({
    collection: 'yazilar',
    where: { _status: { equals: 'published' } },
    sort: '-yayinTarihi',
    limit: 30,
    depth: 2,
    overrideAccess: false,
  })
  const xml = rssXml({
    baslik: 'Adalet Defteri',
    aciklama: 'Dışarıda Kalanlar günlükleri ve adalet, devlet ve zaman üzerine yazılar.',
    yol: '/',
    akisYolu: '/rss.xml',
    ogeler: (docs as Yazilar[]).map((y) => ({
      baslik: y.tur === 'gunluk' && y.sira ? `Günlük ${String(y.sira).padStart(3, '0')} — ${y.baslik}` : y.baslik,
      yol: siteYolu('yazilar', y as never),
      tarih: y.yayinTarihi,
      ozet: y.ozet,
      html: metinHTML(y.icerik),
      kategori: y.tur === 'gunluk' ? y.dizi || 'Dışarıda Kalanlar' : turAdi[y.tur],
      yazar: (y.yazar && typeof y.yazar === 'object' ? (y.yazar as Kullanicilar).imza : undefined) || undefined,
    })),
  })
  return rssYaniti(xml)
}
