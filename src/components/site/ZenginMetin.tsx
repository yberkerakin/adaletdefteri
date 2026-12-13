import type { DefaultNodeTypes, SerializedBlockNode } from '@payloadcms/richtext-lexical'
import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical'
import { type JSXConvertersFunction, LinkJSXConverter, RichText } from '@payloadcms/richtext-lexical/react'
import Link from 'next/link'
import React from 'react'

import type { AileDeneyimiBlok, BilgiNotuBlok, CekmeAlintiBlok, RehberKoprusuBlok, Rehberler } from '@/payload-types'
import { siteYolu } from '@/lib/yardimcilar'

import { Etiket, Not } from './Temel'
import { Ikon } from './Ikon'

type Dugumler =
  | DefaultNodeTypes
  | SerializedBlockNode<RehberKoprusuBlok | BilgiNotuBlok | AileDeneyimiBlok | CekmeAlintiBlok>

const notBasliklari = { yayin: 'Yayın notu', editor: 'Editör notu', uyari: 'Uyarı' } as const

const donusturuculer: JSXConvertersFunction<Dugumler> = ({ defaultConverters }) => ({
  ...defaultConverters,
  ...LinkJSXConverter({
    internalDocToHref: ({ linkNode }) => {
      const doc = linkNode.fields.doc
      if (!doc || typeof doc.value !== 'object') return '#'
      return siteYolu(doc.relationTo, doc.value as Record<string, unknown>)
    },
  }),
  blocks: {
    rehberKoprusu: ({ node }) => {
      const r = node.fields.rehber as Rehberler | number
      if (!r || typeof r !== 'object') return null
      return (
        <aside className="kopru">
          <p className="ust-etiket">Bu deneyimden çıkan rehber · {r.kod}</p>
          {node.fields.metin && <p className="h4">{node.fields.metin}</p>}
          <Link className="dugme dugme--metin" href={siteYolu('rehberler', r as never)}>
            {r.baslik} <Ikon ad="ok" boyut={18} />
          </Link>
        </aside>
      )
    },
    bilgiNotu: ({ node }) => (
      <Not baslik={node.fields.baslik || notBasliklari[node.fields.tur || 'yayin']}>{node.fields.metin}</Not>
    ),
    aileDeneyimi: ({ node }) => (
      <aside className="deneyim">
        <Etiket tur="aile">{node.fields.kaynak ? `Aile deneyimi · ${node.fields.kaynak}` : 'Aile deneyimi'}</Etiket>
        <p className="alinti">“{node.fields.metin}”</p>
      </aside>
    ),
    cekmeAlinti: ({ node }) => (
      <blockquote className="cekme-alinti" style={{ borderLeft: 0, padding: '28px 0', color: 'inherit' }}>
        <p className="alinti">“{node.fields.metin}”</p>
      </blockquote>
    ),
  },
})

export function ZenginMetin({ veri, className = 'metin' }: { veri?: unknown; className?: string }) {
  if (!veri || typeof veri !== 'object') return null
  return <RichText className={className} converters={donusturuculer} data={veri as SerializedEditorState} />
}
