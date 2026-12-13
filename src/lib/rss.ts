/** RSS 2.0 akışları: /rss.xml (yazılar) ve /aile-rehberi/rss.xml (rehberler) */
import type { DefaultNodeTypes, SerializedBlockNode } from '@payloadcms/richtext-lexical'
import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical'
import { convertLexicalToHTML, type HTMLConvertersFunction, LinkHTMLConverter } from '@payloadcms/richtext-lexical/html'

import { siteYolu } from './yardimcilar'

export const siteAdresi = () =>
  (process.env.NEXT_PUBLIC_SERVER_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'http://localhost:3000')
  ).replace(/\/+$/, '')

export const kacis = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;')

const cdata = (s: string) => `<![CDATA[${s.replace(/]]>/g, ']]]]><![CDATA[>')}]]>`

type BlokAlanlari = {
  blockType: string
  metin?: string
  baslik?: string
  kaynak?: string
  rehber?: { baslik?: string; kod?: string; slug?: string } | number
}

const donusturuculer: HTMLConvertersFunction<DefaultNodeTypes | SerializedBlockNode<BlokAlanlari>> = ({ defaultConverters }) => ({
  ...defaultConverters,
  ...LinkHTMLConverter({
    internalDocToHref: ({ linkNode }) => {
      const doc = linkNode.fields.doc
      if (!doc || typeof doc.value !== 'object') return siteAdresi()
      return siteAdresi() + siteYolu(doc.relationTo, doc.value as Record<string, unknown>)
    },
  }),
  blocks: {
    rehberKoprusu: ({ node }) => {
      const r = node.fields.rehber
      if (!r || typeof r !== 'object') return ''
      const href = `${siteAdresi()}/aile-rehberi/${r.slug}`
      return `<blockquote><p>${kacis(node.fields.metin || '')}</p><p><a href="${href}">${kacis(`${r.kod} · ${r.baslik}`)}</a></p></blockquote>`
    },
    bilgiNotu: ({ node }) => `<blockquote><p><strong>${kacis(node.fields.baslik || 'Not')}:</strong> ${kacis(node.fields.metin || '')}</p></blockquote>`,
    aileDeneyimi: ({ node }) => `<blockquote><p><em>Aile deneyimi:</em> “${kacis(node.fields.metin || '')}”</p></blockquote>`,
    cekmeAlinti: ({ node }) => `<blockquote><p>“${kacis(node.fields.metin || '')}”</p></blockquote>`,
  },
})

export function metinHTML(veri: unknown): string {
  if (!veri || typeof veri !== 'object') return ''
  try {
    return convertLexicalToHTML({ data: veri as SerializedEditorState, converters: donusturuculer, disableContainer: true })
  } catch {
    return ''
  }
}

export type AkisOgesi = {
  baslik: string
  yol: string
  tarih: string
  ozet?: string | null
  html?: string
  kategori?: string
  yazar?: string
}

export function rssXml(k: { baslik: string; aciklama: string; yol: string; akisYolu: string; ogeler: AkisOgesi[] }) {
  const site = siteAdresi()
  const son = k.ogeler[0]?.tarih ? new Date(k.ogeler[0].tarih) : new Date()
  const ogeler = k.ogeler
    .map(
      (o) => `    <item>
      <title>${kacis(o.baslik)}</title>
      <link>${site}${o.yol}</link>
      <guid isPermaLink="true">${site}${o.yol}</guid>
      <pubDate>${new Date(o.tarih).toUTCString()}</pubDate>${o.kategori ? `\n      <category>${kacis(o.kategori)}</category>` : ''}${o.yazar ? `\n      <dc:creator>${kacis(o.yazar)}</dc:creator>` : ''}
      <description>${cdata(o.ozet || '')}</description>${o.html ? `\n      <content:encoded>${cdata(o.html)}</content:encoded>` : ''}
    </item>`,
    )
    .join('\n')
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/" xmlns:dc="http://purl.org/dc/elements/1.1/">
  <channel>
    <title>${kacis(k.baslik)}</title>
    <link>${site}${k.yol}</link>
    <description>${kacis(k.aciklama)}</description>
    <language>tr</language>
    <lastBuildDate>${son.toUTCString()}</lastBuildDate>
    <atom:link href="${site}${k.akisYolu}" rel="self" type="application/rss+xml" />
${ogeler}
  </channel>
</rss>
`
}

export const rssYaniti = (xml: string) =>
  new Response(xml, {
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
      'Cache-Control': 'public, s-maxage=600, stale-while-revalidate=3600',
    },
  })
