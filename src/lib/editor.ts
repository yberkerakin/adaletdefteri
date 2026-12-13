import type { Block } from 'payload'
import {
  BlocksFeature,
  FixedToolbarFeature,
  HeadingFeature,
  LinkFeature,
  lexicalEditor,
} from '@payloadcms/richtext-lexical'

/** Metnin içine eklenebilen hazır bloklar (editördeki “+” menüsünden) */
export const RehberKoprusu: Block = {
  slug: 'rehberKoprusu',
  interfaceName: 'RehberKoprusuBlok',
  labels: { singular: 'Rehbere köprü', plural: 'Rehbere köprüler' },
  fields: [
    {
      name: 'rehber',
      label: 'Bağlanacak rehber',
      type: 'relationship',
      relationTo: 'rehberler',
      required: true,
    },
    {
      name: 'metin',
      label: 'Kısa ders / vurgu',
      type: 'textarea',
      admin: { description: 'Günlükten çıkan pratik dersi bir iki cümleyle yazın.' },
    },
  ],
}

export const BilgiNotu: Block = {
  slug: 'bilgiNotu',
  interfaceName: 'BilgiNotuBlok',
  labels: { singular: 'Bilgi notu', plural: 'Bilgi notları' },
  fields: [
    {
      name: 'tur',
      label: 'Tür',
      type: 'select',
      defaultValue: 'yayin',
      options: [
        { label: 'Yayın notu', value: 'yayin' },
        { label: 'Editör notu', value: 'editor' },
        { label: 'Uyarı', value: 'uyari' },
      ],
    },
    { name: 'baslik', label: 'Başlık', type: 'text' },
    { name: 'metin', label: 'Metin', type: 'textarea', required: true },
  ],
}

export const AileDeneyimiBlok: Block = {
  slug: 'aileDeneyimi',
  interfaceName: 'AileDeneyimiBlok',
  labels: { singular: 'Aile deneyimi', plural: 'Aile deneyimleri' },
  fields: [
    {
      name: 'metin',
      label: 'Deneyim',
      type: 'textarea',
      required: true,
      admin: { description: 'Sitede “Aile deneyimi” etiketiyle, resmî bilgiden ayrı gösterilir.' },
    },
    { name: 'kaynak', label: 'Kaynak (ör. Günlük 001)', type: 'text' },
  ],
}

export const CekmeAlinti: Block = {
  slug: 'cekmeAlinti',
  interfaceName: 'CekmeAlintiBlok',
  labels: { singular: 'Çekme alıntı', plural: 'Çekme alıntılar' },
  fields: [{ name: 'metin', label: 'Alıntı', type: 'textarea', required: true }],
}

export const zenginMetin = lexicalEditor({
  features: ({ defaultFeatures }) => [
    ...defaultFeatures.filter((f) => !['link', 'heading'].includes(f.key)),
    HeadingFeature({ enabledHeadingSizes: ['h2', 'h3', 'h4'] }),
    LinkFeature({
      enabledCollections: ['yazilar', 'rehberler', 'kurumlar', 'kisiler', 'sayfalar'],
    }),
    FixedToolbarFeature(),
    BlocksFeature({ blocks: [RehberKoprusu, BilgiNotu, AileDeneyimiBlok, CekmeAlinti] }),
  ],
})
