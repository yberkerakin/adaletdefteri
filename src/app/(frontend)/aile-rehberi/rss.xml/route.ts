import config from '@payload-config'
import { getPayload } from 'payload'

import { REHBER_KATEGORILERI } from '@/collections/Rehberler'
import type { Rehberler } from '@/payload-types'
import { kacis, metinHTML, rssXml, rssYaniti } from '@/lib/rss'

export const revalidate = 600

/** Aile Rehberi güncellemeleri: /aile-rehberi/rss.xml */
export async function GET() {
  const payload = await getPayload({ config })
  const { docs } = await payload.find({
    collection: 'rehberler',
    where: { _status: { equals: 'published' } },
    sort: '-updatedAt',
    limit: 50,
    depth: 1,
    overrideAccess: false,
  })
  const xml = rssXml({
    baslik: 'Adalet Defteri — Aile Rehberi',
    aciklama: 'Mahpus yakınları için ücretsiz rehberler: yeni ve güncellenen sayfalar.',
    yol: '/aile-rehberi',
    akisYolu: '/aile-rehberi/rss.xml',
    ogeler: (docs as Rehberler[]).map((r) => {
      const liste = r.kontrolListesi?.length
        ? `<h3>İlk yapılacaklar</h3><ul>${r.kontrolListesi.map((m) => `<li>${kacis(m.madde)}</li>`).join('')}</ul>`
        : ''
      const sozluk = r.sozluk?.length
        ? `<dl>${r.sozluk.map((s) => `<dt>${kacis(s.terim)}</dt><dd>${kacis(s.aciklama)}</dd>`).join('')}</dl>`
        : ''
      const not =
        '<p><em>Genel bilgilendirme amaçlıdır; kişiye ve dosyaya özgü hukuki danışmanlık değildir.</em></p>'
      return {
        baslik: `${r.kod} — ${r.baslik}${r.surum ? ` (sürüm ${r.surum})` : ''}`,
        yol: `/aile-rehberi/${r.slug}`,
        tarih: r.updatedAt,
        ozet: r.ozet,
        html: not + liste + sozluk + metinHTML(r.icerik),
        kategori: REHBER_KATEGORILERI.find((k) => k.value === r.kategori)?.label,
      }
    }),
  })
  return rssYaniti(xml)
}
