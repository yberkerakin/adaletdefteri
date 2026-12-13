import type { CollectionConfig } from 'payload'
import { editorVeUstu, girisYapmis } from '../lib/yardimcilar'

export const Medya: CollectionConfig = {
  slug: 'medya',
  labels: { singular: 'Görsel', plural: 'Medya' },
  admin: {
    group: 'Kaynaklar',
    description: 'Fotoğraf, illüstrasyon ve belge görselleri.',
    defaultColumns: ['filename', 'alt', 'temsili'],
  },
  access: {
    read: () => true,
    create: girisYapmis,
    update: girisYapmis,
    delete: editorVeUstu,
  },
  upload: {
    mimeTypes: ['image/*', 'application/pdf'],
    imageSizes: [
      { name: 'kucuk', width: 480 },
      { name: 'orta', width: 1080 },
      { name: 'genis', width: 1920 },
    ],
    adminThumbnail: 'kucuk',
  },
  fields: [
    {
      name: 'alt',
      label: 'Alternatif metin',
      type: 'text',
      required: true,
      admin: { description: 'Görme engelli okurlar için görseli bir cümleyle anlatın.' },
    },
    {
      name: 'altyazi',
      label: 'Altyazı',
      type: 'text',
    },
    {
      name: 'telif',
      label: 'Telif / kaynak',
      type: 'text',
      admin: { description: 'Ör. “Arşiv fotoğrafı, X Kütüphanesi” veya “Özgün illüstrasyon”.' },
    },
    {
      name: 'temsili',
      label: 'Temsilî görsel',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        description: 'İşaretlenirse sitede “Temsilî görsel” etiketiyle gösterilir (yayın ilkesi).',
      },
    },
  ],
}
