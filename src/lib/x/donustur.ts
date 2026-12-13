/**
 * Site içeriği → X makalesi (DraftJS benzeri content_state).
 * Desteklenenler: paragraf, başlık, alıntı, madde ve numaralı liste, kalın/italik/üstü çizili, bağlantılar.
 * Site bloklarından “Rehbere köprü”, “Çekme alıntı”, “Aile deneyimi” ve “Bilgi notu” alıntı olarak aktarılır.
 */
import type { Davalar, Kaynaklar, Kisiler, MahpuslukDonemleri, Yazilar } from '@/payload-types'

import { siteAdresi } from '../rss'
import { siteYolu } from '../yardimcilar'
import type { IcerikDurumu } from './istemci'

type Dugum = Record<string, any> // eslint-disable-line @typescript-eslint/no-explicit-any
type Blok = IcerikDurumu['blocks'][number]

const STIL: [number, string][] = [
  [1, 'bold'],
  [2, 'italic'],
  [4, 'strikethrough'],
]

class Yazici {
  blocks: Blok[] = []
  entities: IcerikDurumu['entities'] = []
  notlar = new Set<string>()
  private sayac = 0

  private anahtar() {
    return `b${(this.sayac++).toString(36)}`
  }

  baglanti(url: string) {
    const key = this.entities.length
    this.entities.push({ key, value: { type: 'link', mutability: 'mutable', data: { url } } })
    return key
  }

  /** Satır içi Lexical düğümlerini tek bir metne ve stil/bağlantı aralıklarına çevirir */
  satir(dugumler: Dugum[] = []) {
    let text = ''
    const stiller: NonNullable<Blok['inline_style_ranges']> = []
    const varliklar: NonNullable<Blok['entity_ranges']> = []
    const gez = (ds: Dugum[], url?: string) => {
      for (const d of ds) {
        if (d.type === 'text') {
          const t = String(d.text || '')
          const offset = text.length
          text += t
          for (const [bit, style] of STIL) if ((d.format || 0) & bit) stiller.push({ offset, length: t.length, style })
          if (url && t.length) varliklar.push({ key: this.baglanti(url), offset, length: t.length })
        } else if (d.type === 'linebreak') {
          text += '\n'
        } else if (d.type === 'link' || d.type === 'autolink') {
          const f = d.fields || {}
          let hedef: string | undefined = f.url
          if (f.linkType === 'internal' && f.doc?.value && typeof f.doc.value === 'object')
            hedef = siteAdresi() + siteYolu(f.doc.relationTo, f.doc.value)
          gez(d.children || [], hedef || undefined)
        } else if (Array.isArray(d.children)) {
          gez(d.children, url)
        }
      }
    }
    gez(dugumler)
    return { text, stiller, varliklar }
  }

  ekle(type: string, dugumler: Dugum[]) {
    const { text, stiller, varliklar } = this.satir(dugumler)
    if (!text.trim()) return
    this.blocks.push({
      key: this.anahtar(),
      text,
      type,
      ...(stiller.length ? { inline_style_ranges: stiller } : {}),
      ...(varliklar.length ? { entity_ranges: varliklar } : {}),
    })
  }

  /** Düz metin satırı ekler; istenirse tamamı italik ya da bağlantılı olur */
  metin(type: string, text: string, secenek: { italik?: boolean; kalin?: boolean; url?: string } = {}) {
    if (!text.trim()) return
    const d: Dugum = { type: 'text', text, format: (secenek.kalin ? 1 : 0) | (secenek.italik ? 2 : 0) }
    this.ekle(type, secenek.url ? [{ type: 'link', fields: { url: secenek.url }, children: [d] }] : [d])
  }

  /** Etiket + bağlantı: “Kaynak: [başlık](url)” */
  etiketliBaglanti(type: string, etiket: string, baslik: string, url?: string | null) {
    const dugumler: Dugum[] = [{ type: 'text', text: etiket, format: 1 }]
    const t: Dugum = { type: 'text', text: baslik, format: 0 }
    dugumler.push(url ? { type: 'link', fields: { url }, children: [t] } : t)
    this.ekle(type, dugumler)
  }

  lexical(veri: unknown) {
    const kok = (veri as { root?: { children?: Dugum[] } } | null)?.root?.children || []
    for (const d of kok) this.dugum(d)
  }

  private liste(d: Dugum) {
    const tur = d.listType === 'number' ? 'ordered-list-item' : 'unordered-list-item'
    for (const oge of d.children || []) {
      const icListe = (oge.children || []).filter((c: Dugum) => c.type === 'list')
      const satirIci = (oge.children || []).filter((c: Dugum) => c.type !== 'list')
      this.ekle(tur, satirIci)
      icListe.forEach((l: Dugum) => this.liste(l))
    }
  }

  private dugum(d: Dugum) {
    switch (d.type) {
      case 'paragraph':
        return this.ekle('unstyled', d.children)
      case 'heading':
        return this.ekle(d.tag === 'h2' || d.tag === 'h1' ? 'header-two' : 'header-three', d.children)
      case 'quote':
        return this.ekle('blockquote', d.children)
      case 'list':
        return this.liste(d)
      case 'horizontalrule':
        return this.metin('unstyled', '⁂')
      case 'upload':
        this.notlar.add('Metindeki görseller X makalesine aktarılmadı.')
        return
      case 'block': {
        const f = d.fields || {}
        if (f.blockType === 'cekmeAlinti') return this.metin('blockquote', `“${f.metin}”`)
        if (f.blockType === 'aileDeneyimi') return this.metin('blockquote', `Aile deneyimi: “${f.metin}”`)
        if (f.blockType === 'bilgiNotu') return this.metin('blockquote', `${f.baslik || 'Not'}: ${f.metin}`)
        if (f.blockType === 'rehberKoprusu') {
          if (f.metin) this.metin('blockquote', f.metin)
          const r = f.rehber
          if (r && typeof r === 'object')
            this.etiketliBaglanti('unstyled', 'Aile Rehberi: ', `${r.kod} · ${r.baslik}`, `${siteAdresi()}/aile-rehberi/${r.slug}`)
          return
        }
        return
      }
      default:
        if (Array.isArray(d.children)) this.ekle('unstyled', d.children)
    }
  }

  kaynaklar(kaynaklar: Kaynaklar[]) {
    if (!kaynaklar.length) return
    this.metin('header-three', 'Kaynaklar')
    for (const k of kaynaklar) {
      const ek = [k.yayimlayan, k.aciklama].filter(Boolean).join(' · ')
      const dugumler: Dugum[] = []
      const t: Dugum = { type: 'text', text: k.baslik, format: 0 }
      dugumler.push(k.url ? { type: 'link', fields: { url: k.url }, children: [t] } : t)
      if (ek) dugumler.push({ type: 'text', text: ` — ${ek}`, format: 0 })
      this.ekle('unordered-list-item', dugumler)
    }
  }

  sonuc(): IcerikDurumu {
    return { blocks: this.blocks, entities: this.entities }
  }

  /** X'in ağırlıklı uzunluk hesabına yakın bir tahmin (metin karakterleri) */
  uzunluk() {
    return this.blocks.reduce((t, b) => t + b.text.length, 0)
  }

  duzMetin() {
    return this.blocks
      .map((b) =>
        b.type.startsWith('header')
          ? `\n${b.text.toLocaleUpperCase('tr')}`
          : b.type === 'blockquote'
            ? `  │ ${b.text}`
            : b.type.endsWith('list-item')
              ? `• ${b.text}`
              : b.text,
      )
      .join('\n')
      .trim()
  }
}

export type XMakalesi = {
  baslik: string
  icerik: IcerikDurumu
  duzMetin: string
  uzunluk: number
  notlar: string[]
  siteBaglantisi: string
}

const tarihMetni = (d?: string | null) =>
  d ? new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(d)) : ''

const nesneler = <T,>(x: unknown) => (Array.isArray(x) ? (x.filter((v) => v && typeof v === 'object') as T[]) : [])

const turAdi = { gunluk: 'Günlük', deneme: 'Deneme', hikaye: 'Hikâye', manifesto: 'Manifesto' } as const

export function yazidanMakale(y: Yazilar): XMakalesi {
  const w = new Yazici()
  const url = siteAdresi() + siteYolu('yazilar', y as never)
  const kunye =
    y.tur === 'gunluk'
      ? [y.dizi || 'Dışarıda Kalanlar', y.sira ? `Günlük ${String(y.sira).padStart(3, '0')}` : '', tarihMetni(y.yayinTarihi)]
      : ['Adalet Defteri', `Düşünce · ${turAdi[y.tur]}`, tarihMetni(y.yayinTarihi)]
  w.metin('unstyled', kunye.filter(Boolean).join(' · '), { italik: true })
  if (y.ozet) w.metin('blockquote', y.ozet)
  w.lexical(y.icerik)
  if (y.editorNotu) w.metin('blockquote', `Editör notu: ${y.editorNotu}`)
  w.kaynaklar(nesneler<Kaynaklar>(y.kaynaklar))
  w.metin('unstyled', '⁂')
  w.etiketliBaglanti('unstyled', 'Bu yazı ilk olarak Adalet Defteri’nde yayımlandı: ', url.replace(/^https?:\/\//, ''), url)
  if (y.tur === 'gunluk')
    w.metin('unstyled', 'Kişisel bir deneyim anlatısıdır; hukuki değerlendirme içermez.', { italik: true })
  return {
    baslik: y.baslik,
    icerik: w.sonuc(),
    duzMetin: w.duzMetin(),
    uzunluk: w.uzunluk(),
    notlar: [...w.notlar],
    siteBaglantisi: url,
  }
}

const statuAdi: Record<string, string> = {
  gozalti: 'Gözaltı',
  tutukluluk: 'Tutukluluk',
  hukumluluk: 'Hükümlülük',
  surgun: 'Sürgün',
  'ev-hapsi': 'Ev hapsi',
  'yurt-disi': 'Yurt dışında mahpusluk',
}
const sonucAdi: Record<string, string> = {
  suruyor: 'Yargılama sürüyor',
  mahkumiyet: 'Mahkûmiyet',
  beraat: 'Beraat',
  dusme: 'Düşme / zamanaşımı',
  af: 'Af',
  'hak-ihlali': 'Hak ihlali kararı',
  diger: 'Diğer',
}

export function kisidenMakale(k: Kisiler, donemler: MahpuslukDonemleri[]): XMakalesi {
  const w = new Yazici()
  const url = siteAdresi() + siteYolu('kisiler', k as never)
  w.metin('unstyled', ['Adaletin Hafızası', k.dosya || 'Portre'].join(' · '), { italik: true })
  const tanim = [k.kisaTanim, k.yasamAraligi].filter(Boolean).join(' · ')
  if (tanim) w.metin('blockquote', tanim)
  w.lexical(k.biyografi)

  if (donemler.length || k.toplamSure) {
    w.metin('header-two', 'Mahpusluk')
    if (k.toplamSure) {
      const kesinlik = k.sureKesinligi === 'kesin' ? 'kesin' : k.sureKesinligi === 'yaklasik' ? 'yaklaşık' : 'doğrulanacak'
      w.ekle('unstyled', [
        { type: 'text', text: 'Fiilen cezaevinde geçirilen toplam süre: ', format: 1 },
        { type: 'text', text: `${k.toplamSure} (${kesinlik})`, format: 0 },
      ])
    }
    for (const d of donemler) {
      const aralik = [d.baslangic, d.bitis].filter(Boolean).join('–')
      const kesinlik = d.kesinlik === 'kesin' ? '' : d.kesinlik === 'belirsiz' ? ' (tarih belirsiz)' : ' (yaklaşık)'
      w.metin('unordered-list-item', `${aralik || 'Tarih belirsiz'} · ${statuAdi[d.statu]}${d.yer ? ` · ${d.yer}` : ''}${kesinlik}`)
    }
  }

  const davalar = nesneler<Davalar>(k.davalar)
  if (davalar.length) {
    w.metin('header-two', 'Davalar ve hukuki sonuçlar')
    for (const d of davalar) {
      w.ekle('unordered-list-item', [
        { type: 'text', text: d.ad, format: 1 },
        {
          type: 'text',
          text: [d.tarihler && ` (${d.tarihler})`, d.hukukiSonuc && ` — ${sonucAdi[d.hukukiSonuc]}`].filter(Boolean).join(''),
          format: 0,
        },
      ])
    }
  }
  if (k.eserler) {
    w.metin('header-two', 'Eserler')
    w.metin('unstyled', k.eserler)
  }
  if (k.tahliyeSonrasi) {
    w.metin('header-two', 'Tahliye sonrası')
    w.metin('unstyled', k.tahliyeSonrasi)
  }
  w.kaynaklar(nesneler<Kaynaklar>(k.kaynaklar))
  w.metin('unstyled', '⁂')
  w.metin(
    'unstyled',
    'Bir kişinin arşivde yer alması, düşüncelerinin veya eylemlerinin desteklendiği anlamına gelmez. Verilen ceza ile fiilen geçirilen süre ayrı tutulur.',
    { italik: true },
  )
  w.etiketliBaglanti('unstyled', 'Kaynaklı tam kayıt: ', url.replace(/^https?:\/\//, ''), url)
  return {
    baslik: `${k.ad} — Adaletin Hafızası`,
    icerik: w.sonuc(),
    duzMetin: w.duzMetin(),
    uzunluk: w.uzunluk(),
    notlar: [...w.notlar],
    siteBaglantisi: url,
  }
}
