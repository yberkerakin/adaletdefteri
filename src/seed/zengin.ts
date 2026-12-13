/** Başlangıç içeriği için küçük Lexical (zengin metin) yardımcıları */

type Dugum = Record<string, unknown>

const metinDugumu = (text: string, format = 0): Dugum => ({
  type: 'text',
  text,
  format,
  detail: 0,
  mode: 'normal',
  style: '',
  version: 1,
})

export const p = (text: string, format = 0): Dugum => ({
  type: 'paragraph',
  format: '',
  indent: 0,
  version: 1,
  direction: 'ltr',
  textFormat: format,
  textStyle: '',
  children: [metinDugumu(text, format)],
})

export const kalin = (text: string) => p(text, 1)
export const italik = (text: string) => p(text, 2)

export const h = (text: string, tag: 'h2' | 'h3' = 'h2'): Dugum => ({
  type: 'heading',
  tag,
  format: '',
  indent: 0,
  version: 1,
  direction: 'ltr',
  children: [metinDugumu(text)],
})

export const liste = (maddeler: string[], tur: 'bullet' | 'number' = 'bullet'): Dugum => ({
  type: 'list',
  listType: tur,
  tag: tur === 'number' ? 'ol' : 'ul',
  start: 1,
  format: '',
  indent: 0,
  version: 1,
  direction: 'ltr',
  children: maddeler.map((m, i) => ({
    type: 'listitem',
    value: i + 1,
    format: '',
    indent: 0,
    version: 1,
    direction: 'ltr',
    children: [metinDugumu(m)],
  })),
})

let sayac = 0
export const blok = (blockType: string, fields: Record<string, unknown>): Dugum => ({
  type: 'block',
  format: '',
  version: 2,
  fields: { id: `seed${Date.now().toString(36)}${(sayac++).toString(36)}`, blockName: '', blockType, ...fields },
})

export const belge = (...children: Dugum[]) => ({
  root: {
    type: 'root',
    format: '' as const,
    indent: 0,
    version: 1,
    direction: 'ltr' as const,
    children,
  },
})

/** Boş satırla ayrılmış düz metni paragraflara çevirir */
export const paragraflar = (metin: string) =>
  metin
    .trim()
    .split(/\n\s*\n/)
    .map((x) => p(x.replace(/\s*\n\s*/g, ' ').trim()))
