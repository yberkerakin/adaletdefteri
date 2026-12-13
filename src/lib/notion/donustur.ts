/**
 * Notion blokları → Payload (Lexical) içeriği.
 *
 * Kurallar (Adalet Defteri'nin Notion düzenine göre):
 * - Sayfadaki ilk ayraç (---) ya da “yayımlanmayacak / editoryal not / araştırma kuyruğu …”
 *   başlığından sonrası siteye gitmez; “ayıklanan” olarak panelde özel notlara yazılır.
 * - Sayfa başındaki tamamen italik künye satırları (Günlük 002 · 9 Aralık 2026 …) ayrıştırılıp
 *   metinden çıkarılır.
 * - Rehberlerde: yapılacaklar kutuları → kontrol listesi, terim tablosu → sözlük,
 *   “Günlükten ders:” → aile deneyimi, “Kaynak:” / “Hukuki kaynak:” → kaynaklar.
 */
import type { AyiklanmisIcerik, IcerikTuru, LexicalDugum, NotionBlok, NotionZenginMetin } from './turler'

/* ------------------------------------------------------------------ */
/* Yardımcılar                                                          */
/* ------------------------------------------------------------------ */

const AYLAR = ['ocak', 'şubat', 'mart', 'nisan', 'mayıs', 'haziran', 'temmuz', 'ağustos', 'eylül', 'ekim', 'kasım', 'aralık']

export function tarihBul(metin: string): string | undefined {
  const m = metin.toLocaleLowerCase('tr').match(/(\d{1,2})\s+(ocak|şubat|mart|nisan|mayıs|haziran|temmuz|ağustos|eylül|ekim|kasım|aralık)\s+(\d{4})/)
  if (!m) return undefined
  const ay = AYLAR.indexOf(m[2])
  const d = new Date(Date.UTC(Number(m[3]), ay, Number(m[1]), 9, 0, 0))
  return d.toISOString()
}

export const zm = (b: NotionBlok): NotionZenginMetin[] => {
  const ic = b[b.type] as { rich_text?: NotionZenginMetin[] } | undefined
  return ic?.rich_text || []
}

export const duz = (rt: NotionZenginMetin[]) => rt.map((r) => r.plain_text).join('')

const tamamenItalik = (rt: NotionZenginMetin[]) =>
  rt.length > 0 && rt.every((r) => r.annotations?.italic || !r.plain_text.trim())
const tamamenKalin = (rt: NotionZenginMetin[]) =>
  rt.length > 0 && rt.every((r) => r.annotations?.bold || !r.plain_text.trim())

const KESME_BASLIK = /yayımlanmayacak|yayimlanmayacak|editoryal not|editör notu|editor notu|çıkarılacak içerik|araştırma kuyruğu|yeni fikirler|yayın ilkeleri/i

const BASLIKLAR = ['heading_1', 'heading_2', 'heading_3']

/* ------------------------------------------------------------------ */
/* Lexical düğümleri                                                    */
/* ------------------------------------------------------------------ */

const metinDugumu = (text: string, format = 0): LexicalDugum => ({
  type: 'text',
  text,
  format,
  detail: 0,
  mode: 'normal',
  style: '',
  version: 1,
})

const bicim = (r: NotionZenginMetin) => {
  const a = r.annotations || {}
  return (a.bold ? 1 : 0) | (a.italic ? 2 : 0) | (a.strikethrough ? 4 : 0) | (a.underline ? 8 : 0) | (a.code ? 16 : 0)
}

/** Notion zengin metni → Lexical satır içi düğümleri (bağlantılar ve satır sonları dahil) */
export function satirIci(rt: NotionZenginMetin[], kaldir: Set<number> = new Set()): LexicalDugum[] {
  const sonuc: LexicalDugum[] = []
  rt.forEach((r, i) => {
    if (kaldir.has(i)) return
    const parcalar = r.plain_text.split('\n')
    const url = r.type === 'text' ? r.text?.link?.url || null : null
    parcalar.forEach((p, j) => {
      if (j > 0) sonuc.push({ type: 'linebreak', version: 1 })
      if (!p) return
      const t = metinDugumu(p, bicim(r))
      if (url) {
        sonuc.push({
          type: 'link',
          version: 3,
          direction: 'ltr',
          format: '',
          indent: 0,
          fields: { linkType: 'custom', url, newTab: true },
          children: [t],
        })
      } else sonuc.push(t)
    })
  })
  // baştaki/sondaki satır sonlarını temizle
  while (sonuc[0]?.type === 'linebreak') sonuc.shift()
  while (sonuc[sonuc.length - 1]?.type === 'linebreak') sonuc.pop()
  return sonuc
}

const paragraf = (children: LexicalDugum[]): LexicalDugum => ({
  type: 'paragraph',
  format: '',
  indent: 0,
  version: 1,
  direction: 'ltr',
  textFormat: 0,
  textStyle: '',
  children,
})

const baslik = (tag: 'h2' | 'h3' | 'h4', children: LexicalDugum[]): LexicalDugum => ({
  type: 'heading',
  tag,
  format: '',
  indent: 0,
  version: 1,
  direction: 'ltr',
  children,
})

const liste = (tur: 'bullet' | 'number' | 'check', ogeler: LexicalDugum[][]): LexicalDugum => ({
  type: 'list',
  listType: tur,
  tag: tur === 'number' ? 'ol' : 'ul',
  start: 1,
  format: '',
  indent: 0,
  version: 1,
  direction: 'ltr',
  children: ogeler.map((c, i) => ({
    type: 'listitem',
    value: i + 1,
    format: '',
    indent: 0,
    version: 1,
    direction: 'ltr',
    children: c,
  })),
})

let blokSayac = 0
const blokDugumu = (blockType: string, fields: Record<string, unknown>): LexicalDugum => ({
  type: 'block',
  format: '',
  version: 2,
  fields: { id: `notion${Date.now().toString(36)}${(blokSayac++).toString(36)}`, blockName: '', blockType, ...fields },
})

export const belge = (children: LexicalDugum[]) => ({
  root: { type: 'root', format: '', indent: 0, version: 1, direction: 'ltr', children },
})

/* ------------------------------------------------------------------ */
/* Düz metin (önizleme ve ayıklanan bölümler için)                      */
/* ------------------------------------------------------------------ */

export function bloklarDuzMetin(bloklar: NotionBlok[], girinti = ''): string {
  const satirlar: string[] = []
  for (const b of bloklar) {
    const t = duz(zm(b))
    switch (b.type) {
      case 'heading_1':
      case 'heading_2':
      case 'heading_3':
        satirlar.push(`\n${t.toLocaleUpperCase('tr')}`)
        break
      case 'bulleted_list_item':
      case 'numbered_list_item':
        satirlar.push(`${girinti}• ${t}`)
        break
      case 'to_do':
        satirlar.push(`${girinti}☐ ${t}`)
        break
      case 'divider':
        satirlar.push('———')
        break
      case 'table': {
        for (const satir of b.children || []) {
          const hucreler = ((satir.table_row as { cells?: NotionZenginMetin[][] })?.cells || []).map(duz)
          satirlar.push(`${girinti}${hucreler.join(' | ')}`)
        }
        break
      }
      case 'quote':
        satirlar.push(`${girinti}“${t}”`)
        break
      default:
        if (t) satirlar.push(girinti + t)
    }
    if (b.children?.length && b.type !== 'table') satirlar.push(bloklarDuzMetin(b.children, girinti + '  '))
  }
  return satirlar.join('\n').replace(/\n{3,}/g, '\n\n').trim()
}

/* ------------------------------------------------------------------ */
/* Bloklar → Lexical                                                    */
/* ------------------------------------------------------------------ */

export function bloklarLexical(bloklar: NotionBlok[], uyarilar: string[]): LexicalDugum[] {
  const sonuc: LexicalDugum[] = []
  let i = 0
  while (i < bloklar.length) {
    const b = bloklar[i]
    const rt = zm(b)
    switch (b.type) {
      case 'paragraph': {
        const c = satirIci(rt)
        if (c.length) sonuc.push(paragraf(c))
        if (b.children?.length) sonuc.push(...bloklarLexical(b.children, uyarilar))
        break
      }
      case 'heading_1':
      case 'heading_2':
      case 'heading_3': {
        const c = satirIci(rt)
        if (c.length) sonuc.push(baslik(b.type === 'heading_3' ? 'h3' : 'h2', c))
        if (b.children?.length) sonuc.push(...bloklarLexical(b.children, uyarilar))
        break
      }
      case 'bulleted_list_item':
      case 'numbered_list_item':
      case 'to_do': {
        const tur = b.type
        const ogeler: LexicalDugum[][] = []
        while (i < bloklar.length && bloklar[i].type === tur) {
          const ic = satirIci(zm(bloklar[i]))
          const alt = bloklar[i].children?.length ? bloklarDuzMetin(bloklar[i].children!) : ''
          if (alt) ic.push({ type: 'linebreak', version: 1 }, metinDugumu(alt))
          ogeler.push(ic)
          i++
        }
        sonuc.push(liste(tur === 'numbered_list_item' ? 'number' : 'bullet', ogeler))
        continue
      }
      case 'quote': {
        const c = satirIci(rt)
        if (c.length) sonuc.push({ type: 'quote', format: '', indent: 0, version: 1, direction: 'ltr', children: c })
        break
      }
      case 'callout': {
        const t = duz(rt)
        if (t) sonuc.push(blokDugumu('bilgiNotu', { tur: 'yayin', metin: t }))
        break
      }
      case 'divider':
        sonuc.push({ type: 'horizontalrule', version: 1 })
        break
      case 'toggle': {
        const c = satirIci(rt)
        if (c.length) sonuc.push(paragraf(c))
        if (b.children?.length) sonuc.push(...bloklarLexical(b.children, uyarilar))
        break
      }
      case 'table': {
        for (const satir of b.children || []) {
          const hucreler = ((satir.table_row as { cells?: NotionZenginMetin[][] })?.cells || []).map(duz).filter(Boolean)
          if (hucreler.length) sonuc.push(paragraf([metinDugumu(hucreler.join(' — '))]))
        }
        break
      }
      case 'child_page':
      case 'child_database':
      case 'table_of_contents':
      case 'breadcrumb':
        break
      case 'image':
      case 'file':
      case 'pdf':
      case 'video':
      case 'embed':
      case 'bookmark':
        uyarilar.push(`“${b.type}” türünde bir öğe aktarılmadı; gerekiyorsa panelden ekleyin.`)
        break
      default: {
        const t = duz(rt)
        if (t) sonuc.push(paragraf([metinDugumu(t)]))
        else uyarilar.push(`Desteklenmeyen Notion öğesi atlandı: ${b.type}`)
      }
    }
    i++
  }
  return sonuc
}

/* ------------------------------------------------------------------ */
/* Ortak ayrıştırma                                                     */
/* ------------------------------------------------------------------ */

/** Siteye gidecek bloklar ile ayıklanacak editoryal blokları ayırır */
export function editoryalAyir(bloklar: NotionBlok[]) {
  const kesme = bloklar.findIndex(
    (b) => b.type === 'divider' || (BASLIKLAR.includes(b.type) && KESME_BASLIK.test(duz(zm(b)))),
  )
  if (kesme === -1) return { site: bloklar, ayiklanan: [] as NotionBlok[] }
  return { site: bloklar.slice(0, kesme), ayiklanan: bloklar.slice(kesme) }
}

/** Sayfa başındaki künye satırlarını (tamamen italik veya başlığı tekrarlayan kalın satırlar) ayırır */
export function kunyeAyir(bloklar: NotionBlok[], sayfaBasligi: string) {
  const kunye: string[] = []
  let i = 0
  while (i < bloklar.length && bloklar[i].type === 'paragraph') {
    const rt = zm(bloklar[i])
    const t = duz(rt).trim()
    if (!t) {
      i++
      continue
    }
    const basligiTekrar = tamamenKalin(rt) && sayfaBasligi.toLocaleLowerCase('tr').includes(t.toLocaleLowerCase('tr'))
    if (tamamenItalik(rt) || basligiTekrar) {
      kunye.push(t)
      i++
      continue
    }
    break
  }
  return { kunye: kunye.join('\n'), bloklar: bloklar.slice(i) }
}

const anilanlar = (bloklar: NotionBlok[]) => {
  const ids = new Set<string>()
  const gez = (bs: NotionBlok[]) =>
    bs.forEach((b) => {
      zm(b).forEach((r) => {
        if (r.type === 'mention' && r.mention?.type === 'page' && r.mention.page?.id) ids.add(r.mention.page.id.replace(/-/g, ''))
      })
      if (b.children) gez(b.children)
    })
  gez(bloklar)
  return [...ids]
}

const kelimeSayisi = (s: string) => s.split(/\s+/).filter(Boolean).length

/** İlk içerik paragrafından en fazla ~200 karakterlik bir spot çıkarır */
function spotUret(bloklar: NotionBlok[]): string | undefined {
  const p = bloklar.find((b) => b.type === 'paragraph' && duz(zm(b)).trim().length > 40)
  if (!p) return undefined
  const t = duz(zm(p)).replace(/\s+/g, ' ').trim()
  if (t.length <= 200) return t
  const cumleler = t.match(/[^.!?…]+[.!?…]+/g) || [t]
  let s = ''
  for (const c of cumleler) {
    if ((s + c).length > 200) break
    s += c
  }
  return (s || t.slice(0, 197) + '…').trim()
}

/* ------------------------------------------------------------------ */
/* Günlük                                                               */
/* ------------------------------------------------------------------ */

export function gunlukAyristir(sayfa: { id: string; baslik: string; sonDuzenleme?: string }, bloklar: NotionBlok[]): AyiklanmisIcerik {
  const uyarilar: string[] = []
  const m = sayfa.baslik.match(/^\s*(\d{1,4})\s*[—–-]+\s*(.+)$/)
  const sira = m ? Number(m[1]) : undefined
  const baslikMetni = (m ? m[2] : sayfa.baslik).trim()
  if (!m) uyarilar.push('Sayfa başlığından günlük numarası okunamadı (beklenen biçim: “003 — Başlık”).')

  const { site, ayiklanan } = editoryalAyir(bloklar)
  const { kunye, bloklar: govde } = kunyeAyir(site, sayfa.baslik)
  const yayinTarihi = tarihBul(kunye)
  const gunM = kunye.match(/(\d+)\.\s*gün/i)
  const siraM = kunye.match(/Günlük\s+(\d+)/i)

  const icerik = bloklarLexical(govde, uyarilar)
  const duzMetin = bloklarDuzMetin(govde)
  const ayiklananMetin = [kunye && `Künye: ${kunye}`, bloklarDuzMetin(ayiklanan)].filter(Boolean).join('\n\n')
  if (!yayinTarihi) uyarilar.push('Künyede tarih bulunamadı; bugünün tarihi kullanılacak. Panelden düzeltebilirsiniz.')

  return {
    tur: 'gunluk',
    notionId: sayfa.id,
    notionGuncelleme: sayfa.sonDuzenleme,
    baslik: baslikMetni,
    alanlar: {
      baslik: baslikMetni,
      tur: 'gunluk',
      dizi: 'Dışarıda Kalanlar',
      sira: sira ?? (siraM ? Number(siraM[1]) : undefined),
      gun: gunM ? Number(gunM[1]) : undefined,
      yayinTarihi: yayinTarihi || new Date().toISOString(),
      okumaSuresi: Math.max(1, Math.round(kelimeSayisi(duzMetin) / 200)),
      icerik: belge(icerik),
    },
    kaynaklar: [],
    anilanSayfalar: anilanlar(govde),
    ayiklanan: ayiklananMetin,
    uyarilar,
    duzMetin,
  }
}

/* ------------------------------------------------------------------ */
/* Düşünce (deneme, hikâye, manifesto)                                  */
/* ------------------------------------------------------------------ */

export function dusunceAyristir(sayfa: { id: string; baslik: string; sonDuzenleme?: string }, bloklar: NotionBlok[]): AyiklanmisIcerik {
  const uyarilar: string[] = []
  const parcalar = sayfa.baslik.split(/\s+[—–]\s+/)
  const ek = parcalar.length > 1 ? parcalar[parcalar.length - 1] : ''
  const turEki = /manifesto|deneme|hikâye|hikaye/i.test(ek)
  const baslikMetni = (turEki ? parcalar.slice(0, -1).join(' — ') : sayfa.baslik).trim()
  const tur = /manifesto/i.test(sayfa.baslik) ? 'manifesto' : /hikâye|hikaye/i.test(sayfa.baslik) ? 'hikaye' : 'deneme'

  const { site, ayiklanan } = editoryalAyir(bloklar)
  const { kunye, bloklar: govde } = kunyeAyir(site, sayfa.baslik)
  const icerik = bloklarLexical(govde, uyarilar)
  const duzMetin = bloklarDuzMetin(govde)

  return {
    tur: 'dusunce',
    notionId: sayfa.id,
    notionGuncelleme: sayfa.sonDuzenleme,
    baslik: baslikMetni,
    alanlar: {
      baslik: baslikMetni,
      tur,
      yayinTarihi: tarihBul(kunye) || new Date().toISOString(),
      okumaSuresi: Math.max(1, Math.round(kelimeSayisi(duzMetin) / 200)),
      ozet: spotUret(govde),
      icerik: belge(icerik),
    },
    kaynaklar: [],
    anilanSayfalar: anilanlar(govde),
    ayiklanan: [kunye && `Künye: ${kunye}`, bloklarDuzMetin(ayiklanan)].filter(Boolean).join('\n\n'),
    uyarilar,
    duzMetin,
  }
}

/* ------------------------------------------------------------------ */
/* Aile Rehberi                                                         */
/* ------------------------------------------------------------------ */

const KOD_KATEGORI: Record<string, string> = {
  'AR-001': 'ilk-24-saat',
  'AR-002': 'avukat-ve-hukuki-surecler',
  'AR-003': 'gozalti-ve-tutuklama',
  'AR-004': 'aile-hayati',
  'AR-005': 'dolandiricilik',
  'AR-006': 'gozalti-ve-tutuklama',
  'AR-007': 'hukuki-sozluk',
  'AR-008': 'destek',
}

const ANAHTAR_KATEGORI: [RegExp, string][] = [
  [/sözlük|terim/i, 'hukuki-sozluk'],
  [/ilk (24 saat|saatler)/i, 'ilk-24-saat'],
  [/avukat|hukuki süreç/i, 'avukat-ve-hukuki-surecler'],
  [/ilk hafta/i, 'ilk-hafta'],
  [/ziyaret|görüş/i, 'cezaevi-ziyaretleri'],
  [/telefon|e-görüş|mektup/i, 'telefon-egorus-mektup'],
  [/kantin|para|eşya/i, 'kantin-para-esya'],
  [/aile|iş bölümü|koordinasyon/i, 'aile-hayati'],
  [/dolandırıc|umut tacir|vaat/i, 'dolandiricilik'],
  [/tahliye/i, 'tahliye-ve-sonrasi'],
  [/belirsizlik|umut|destek|psikolojik/i, 'destek'],
  [/gözaltı|tutuklama|sorgu|adliye|ifade/i, 'gozalti-ve-tutuklama'],
]

export function kategoriTahmin(kod: string, baslik: string) {
  if (KOD_KATEGORI[kod]) return KOD_KATEGORI[kod]
  return ANAHTAR_KATEGORI.find(([r]) => r.test(baslik))?.[1] || 'gozalti-ve-tutuklama'
}

const etiketliParagraf = (b: NotionBlok, etiket: RegExp) => {
  if (b.type !== 'paragraph') return null
  const rt = zm(b)
  const ilk = rt[0]
  if (!ilk || !ilk.annotations?.bold) return null
  if (!etiket.test(ilk.plain_text.trim())) return null
  return rt
}

export function rehberAyristir(sayfa: { id: string; baslik: string; sonDuzenleme?: string }, bloklar: NotionBlok[]): AyiklanmisIcerik {
  const uyarilar: string[] = []
  const m = sayfa.baslik.match(/^\s*(AR-\d+)\s*[—–-]+\s*(.+)$/i)
  const kod = m ? m[1].toUpperCase() : ''
  const baslikMetni = (m ? m[2] : sayfa.baslik).trim()
  if (!m) uyarilar.push('Sayfa başlığından rehber kodu okunamadı (beklenen biçim: “AR-009 — Başlık”).')

  const { site, ayiklanan } = editoryalAyir(bloklar)
  const { kunye, bloklar: govde0 } = kunyeAyir(site, sayfa.baslik)
  const surum = kunye.match(/Sürüm\s+([\d.]+)/i)?.[1]

  const kontrolListesi: { madde: string }[] = []
  const sozluk: { terim: string; aciklama: string }[] = []
  const aileDeneyimleri: { metin: string }[] = []
  const kaynaklar: AyiklanmisIcerik['kaynaklar'] = []
  const kalan: NotionBlok[] = []

  for (const b of govde0) {
    const t = duz(zm(b)).trim()
    // Standart uyarı paragrafı: sitede zaten “Yayın notu” olarak gösteriliyor
    if (b.type === 'paragraph' && /bilgilendirme amaçlıdır/i.test(t)) continue
    if (b.type === 'to_do') {
      if (t) kontrolListesi.push({ madde: t })
      continue
    }
    if (b.type === 'table') {
      const satirlar = (b.children || []).map((s) => ((s.table_row as { cells?: NotionZenginMetin[][] })?.cells || []).map((c) => duz(c).trim()))
      const baslikSatiri = (b.table as { has_column_header?: boolean })?.has_column_header
      const veri = baslikSatiri ? satirlar.slice(1) : satirlar
      if (veri.every((r) => r.length >= 2)) {
        veri.forEach((r) => r[0] && r[1] && sozluk.push({ terim: r[0], aciklama: r.slice(1).join(' — ') }))
        continue
      }
    }
    const ders = etiketliParagraf(b, /^günlükten ders:?$/i)
    if (ders) {
      const metin = duz(ders.slice(1)).trim().replace(/^:\s*/, '')
      if (metin) aileDeneyimleri.push({ metin })
      continue
    }
    const kaynak = etiketliParagraf(b, /^(hukuki )?kaynak(lar)?:?$/i)
    if (kaynak) {
      const govdeRt = kaynak.slice(1)
      const baglantilar = govdeRt.filter((r) => r.type === 'text' && r.text?.link?.url)
      const duzKisim = govdeRt
        .filter((r) => !(r.type === 'text' && r.text?.link?.url))
        .map((r) => r.plain_text)
        .join('')
        .replace(/^[\s:;,.]+|[\s:;,.]+$/g, '')
      baglantilar.forEach((r, j) =>
        kaynaklar.push({ baslik: r.plain_text.trim(), url: r.text!.link!.url, aciklama: j === 0 && duzKisim ? duzKisim : undefined }),
      )
      if (!baglantilar.length && duzKisim) kaynaklar.push({ baslik: duzKisim })
      continue
    }
    kalan.push(b)
  }

  // İçeriği kalmayan başlıkları at (ör. yalnızca yapılacaklar kutularını taşıyan “İlk saatlerde yapın”)
  const temiz: NotionBlok[] = []
  kalan.forEach((b, i) => {
    if (BASLIKLAR.includes(b.type)) {
      const sonraki = kalan[i + 1]
      if (!sonraki || BASLIKLAR.includes(sonraki.type)) return
    }
    temiz.push(b)
  })

  const icerik = bloklarLexical(temiz, uyarilar)
  const duzMetin = [
    kontrolListesi.length ? `KONTROL LİSTESİ\n${kontrolListesi.map((k) => `☐ ${k.madde}`).join('\n')}` : '',
    sozluk.length ? `SÖZLÜK\n${sozluk.map((s) => `${s.terim}: ${s.aciklama}`).join('\n')}` : '',
    bloklarDuzMetin(temiz),
    aileDeneyimleri.length ? `AİLE DENEYİMİ\n${aileDeneyimleri.map((a) => a.metin).join('\n')}` : '',
  ]
    .filter(Boolean)
    .join('\n\n')

  return {
    tur: 'rehber',
    notionId: sayfa.id,
    notionGuncelleme: sayfa.sonDuzenleme,
    baslik: baslikMetni,
    alanlar: {
      kod,
      baslik: baslikMetni,
      surum,
      kategori: kategoriTahmin(kod, baslikMetni),
      ozet: spotUret(temiz),
      okumaSuresi: Math.max(1, Math.round(kelimeSayisi(duzMetin) / 200)),
      kontrolListesi,
      sozluk,
      aileDeneyimleri,
      icerik: belge(icerik),
    },
    kaynaklar,
    anilanSayfalar: anilanlar(govde0),
    ayiklanan: [kunye && `Künye: ${kunye}`, bloklarDuzMetin(ayiklanan)].filter(Boolean).join('\n\n'),
    uyarilar,
    duzMetin,
  }
}

export function ayristir(tur: IcerikTuru, sayfa: { id: string; baslik: string; sonDuzenleme?: string }, bloklar: NotionBlok[]) {
  if (tur === 'gunluk') return gunlukAyristir(sayfa, bloklar)
  if (tur === 'rehber') return rehberAyristir(sayfa, bloklar)
  return dusunceAyristir(sayfa, bloklar)
}
