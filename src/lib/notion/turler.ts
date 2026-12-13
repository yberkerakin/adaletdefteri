/** Notion API'sinden gelen blokların bizim kullandığımız kısmı (API sürümü 2022-06-28) */

export type NotionZenginMetin = {
  type: 'text' | 'mention' | 'equation'
  plain_text: string
  href?: string | null
  text?: { content: string; link?: { url: string } | null }
  mention?: { type: string; page?: { id: string } }
  annotations?: {
    bold?: boolean
    italic?: boolean
    strikethrough?: boolean
    underline?: boolean
    code?: boolean
  }
}

export type NotionBlok = {
  id: string
  type: string
  has_children?: boolean
  children?: NotionBlok[]
  [anahtar: string]: unknown
}

export type IcerikTuru = 'gunluk' | 'rehber' | 'dusunce'

export type LexicalDugum = Record<string, unknown>

export type AyiklanmisIcerik = {
  tur: IcerikTuru
  notionId: string
  notionGuncelleme?: string
  baslik: string
  /** Sitede görünecek alanlar (Payload'a gidecek veri) */
  alanlar: Record<string, unknown>
  /** Rehberlerde bağlanacak kaynaklar (bulunur ya da oluşturulur) */
  kaynaklar: { baslik: string; url?: string; aciklama?: string }[]
  /** Metinde anılan diğer Notion sayfaları (ör. kaynak günlük) */
  anilanSayfalar: string[]
  /** Siteye gitmeyen editoryal bölümler, düz metin */
  ayiklanan: string
  uyarilar: string[]
  /** Önizleme için düz metin */
  duzMetin: string
}
