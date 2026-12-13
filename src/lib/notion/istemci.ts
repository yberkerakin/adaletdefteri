/** Notion API istemcisi (yalnızca okuma). Anahtar: NOTION_TOKEN ortam değişkeni. */
import type { NotionBlok } from './turler'

const API = process.env.NOTION_API_URL || 'https://api.notion.com/v1'
const SURUM = '2022-06-28'

export class NotionHatasi extends Error {
  constructor(
    mesaj: string,
    public durum?: number,
  ) {
    super(mesaj)
  }
}

export const notionHazirMi = () => Boolean(process.env.NOTION_TOKEN)

/** Notion bağlantısı veya düz kimlikten 32 haneli sayfa kimliğini çıkarır */
export function sayfaKimligi(girdi?: string | null): string | null {
  if (!girdi) return null
  const temiz = girdi.split('?')[0].replace(/-/g, '')
  const m = temiz.match(/([0-9a-f]{32})(?!.*[0-9a-f]{32})/i)
  return m ? m[1].toLowerCase() : null
}

async function istek<T>(yol: string): Promise<T> {
  const anahtar = process.env.NOTION_TOKEN
  if (!anahtar) throw new NotionHatasi('NOTION_TOKEN tanımlı değil.')
  for (let deneme = 0; deneme < 3; deneme++) {
    const yanit = await fetch(`${API}${yol}`, {
      headers: { Authorization: `Bearer ${anahtar}`, 'Notion-Version': SURUM },
      cache: 'no-store',
    })
    if (yanit.status === 429) {
      const bekle = Number(yanit.headers.get('retry-after') || 1) * 1000
      await new Promise((r) => setTimeout(r, bekle))
      continue
    }
    if (!yanit.ok) {
      let mesaj = `Notion yanıtı: ${yanit.status}`
      try {
        const j = (await yanit.json()) as { message?: string }
        if (j.message) mesaj += ` — ${j.message}`
      } catch {}
      if (yanit.status === 404)
        mesaj += '. Sayfanın Notion entegrasyonuyla paylaşıldığından emin olun (sayfa → ⋯ → Bağlantılar).'
      if (yanit.status === 401) mesaj += '. NOTION_TOKEN geçersiz.'
      throw new NotionHatasi(mesaj, yanit.status)
    }
    return (await yanit.json()) as T
  }
  throw new NotionHatasi('Notion çok fazla istek nedeniyle yanıt vermedi; biraz sonra tekrar deneyin.', 429)
}

type Sayfalanan<T> = { results: T[]; has_more: boolean; next_cursor: string | null }

/** Bir bloğun/sayfanın alt bloklarını (gerekirse iç içe) getirir */
export async function altBloklar(id: string, derinlik = 2): Promise<NotionBlok[]> {
  const sonuc: NotionBlok[] = []
  let imlec: string | null = null
  do {
    const r: Sayfalanan<NotionBlok> = await istek(
      `/blocks/${id}/children?page_size=100${imlec ? `&start_cursor=${imlec}` : ''}`,
    )
    sonuc.push(...r.results)
    imlec = r.has_more ? r.next_cursor : null
  } while (imlec)

  if (derinlik > 0) {
    await Promise.all(
      sonuc
        .filter((b) => b.has_children && !['child_page', 'child_database'].includes(b.type))
        .map(async (b) => {
          b.children = await altBloklar(b.id, b.type === 'table' ? 0 : derinlik - 1)
        }),
    )
  }
  return sonuc
}

export type NotionSayfaOzeti = { id: string; baslik: string; sonDuzenleme: string; url: string }

export async function sayfaOzeti(id: string): Promise<NotionSayfaOzeti> {
  const s = await istek<{
    id: string
    url: string
    last_edited_time: string
    properties: Record<string, { type: string; title?: { plain_text: string }[] }>
  }>(`/pages/${id}`)
  const baslikOzelligi = Object.values(s.properties).find((p) => p.type === 'title')
  return {
    id: s.id.replace(/-/g, ''),
    baslik: (baslikOzelligi?.title || []).map((t) => t.plain_text).join('').trim(),
    sonDuzenleme: s.last_edited_time,
    url: s.url,
  }
}

/** Bir sayfanın doğrudan alt sayfalarını listeler */
export async function altSayfalar(id: string): Promise<NotionSayfaOzeti[]> {
  const bloklar = await altBloklar(id, 0)
  const sayfalar = bloklar.filter((b) => b.type === 'child_page')
  return Promise.all(sayfalar.map((b) => sayfaOzeti(b.id)))
}
