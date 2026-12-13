import type { CollectionConfig } from 'payload'
import { zenginMetin } from '../lib/editor'
import { xAlanlari } from '../lib/x/alanlar'
import {
  editorVeUstu,
  girisYapmis,
  kaynaklarAlani,
  kendiYazisiVeyaEditor,
  onizlemeAdresi,
  notionAlanlari,
  slugAlani,
  yayindaVeyaGiris,
  yazarYayimlayamaz,
  yenileSilince,
  yenileSonrasi,
} from '../lib/yardimcilar'

export const Yazilar: CollectionConfig = {
  slug: 'yazilar',
  labels: { singular: 'Yazı', plural: 'Yazılar' },
  admin: {
    useAsTitle: 'baslik',
    group: 'Yayın',
    defaultColumns: ['baslik', 'tur', 'yayinTarihi', '_status', 'yazar'],
    description:
      'Günlükler (Dışarıda Kalanlar), denemeler, hikâyeler ve manifesto. Yazıp “Taslak kaydet” deyin; hazır olunca “Yayımla”.',
    preview: onizlemeAdresi('yazilar'),
    listSearchableFields: ['baslik', 'ozet'],
  },
  versions: {
    drafts: { autosave: { interval: 2000 }, schedulePublish: true },
    maxPerDoc: 50,
  },
  access: {
    read: yayindaVeyaGiris,
    create: girisYapmis,
    update: kendiYazisiVeyaEditor,
    delete: editorVeUstu,
  },
  hooks: {
    beforeChange: [yazarYayimlayamaz],
    afterChange: [yenileSonrasi],
    afterDelete: [yenileSilince],
  },
  defaultSort: '-yayinTarihi',
  fields: [
    { name: 'baslik', label: 'Başlık', type: 'text', required: true },
    {
      name: 'ozet',
      label: 'Spot (kısa giriş)',
      type: 'textarea',
      admin: { description: 'Ana sayfada ve paylaşımlarda görünen 1–2 cümle.' },
    },
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Metin',
          fields: [
            {
              name: 'icerik',
              label: 'Metin',
              type: 'richText',
              editor: zenginMetin,
              admin: {
                description:
                  'Doğal üslubunuzla yazın. “+” menüsünden Rehbere köprü, Çekme alıntı, Aile deneyimi veya Bilgi notu ekleyebilirsiniz.',
              },
            },
          ],
        },
        {
          label: 'Görsel',
          fields: [
            {
              name: 'kapak',
              label: 'Kapak görseli',
              type: 'upload',
              relationTo: 'medya',
              admin: { description: 'Boş bırakılırsa sitenin özgün temsilî illüstrasyonu kullanılır.' },
            },
          ],
        },
        {
          label: 'Bağlantılar',
          description: 'Yazının sonunda “Bu yazıda geçenler” bölümünde listelenir.',
          fields: [
            {
              name: 'ilgiliRehberler',
              label: 'İlgili Aile Rehberi sayfaları',
              type: 'relationship',
              relationTo: 'rehberler',
              hasMany: true,
            },
            {
              name: 'ilgiliKurumlar',
              label: 'Geçen kurumlar (Atlas)',
              type: 'relationship',
              relationTo: 'kurumlar',
              hasMany: true,
            },
            {
              name: 'ilgiliKitaplar',
              label: 'İlgili kitaplar',
              type: 'relationship',
              relationTo: 'kitaplar',
              hasMany: true,
            },
            kaynaklarAlani(),
          ],
        },
        {
          label: 'Editoryal',
          fields: [
            {
              name: 'editorNotu',
              label: 'Editör notu (sitede görünür)',
              type: 'textarea',
              admin: {
                description:
                  'Ör. “Devam eden yargılama nedeniyle üçüncü kişilere ait bilgiler yayımlanmamıştır.”',
              },
            },
            {
              name: 'ozelNotlar',
              label: 'Özel çalışma notları (sitede görünmez)',
              type: 'textarea',
              access: { read: ({ req }) => Boolean(req.user) },
              admin: {
                description:
                  'Doğrulama ihtiyaçları, mahremiyet uyarıları, avukata sorulacaklar. Yalnızca panel kullanıcıları görür.',
              },
            },
            {
              name: 'kontroller',
              label: 'Yayın öncesi kontrol',
              type: 'group',
              fields: [
                { name: 'mahremiyet', label: 'Mahremiyet ve üçüncü kişi kontrolü yapıldı', type: 'checkbox' },
                { name: 'kronoloji', label: 'Tarih ve kronoloji doğrulandı', type: 'checkbox' },
                { name: 'hukuk', label: 'Devam eden dosya açısından avukatla değerlendirildi', type: 'checkbox' },
              ],
            },
          ],
        },
      ],
    },
    slugAlani(),
    {
      name: 'tur',
      label: 'Tür',
      type: 'select',
      required: true,
      defaultValue: 'gunluk',
      options: [
        { label: 'Günlük', value: 'gunluk' },
        { label: 'Deneme', value: 'deneme' },
        { label: 'Hikâye', value: 'hikaye' },
        { label: 'Manifesto', value: 'manifesto' },
      ],
      admin: { position: 'sidebar' },
    },
    {
      name: 'dizi',
      label: 'Dizi',
      type: 'text',
      defaultValue: 'Dışarıda Kalanlar',
      admin: { position: 'sidebar', condition: (d) => d?.tur === 'gunluk' },
    },
    {
      name: 'sira',
      label: 'Günlük no',
      type: 'number',
      admin: {
        position: 'sidebar',
        condition: (d) => d?.tur === 'gunluk',
        description: 'Ör. 1 → “Günlük 001”',
      },
    },
    {
      name: 'gun',
      label: 'Kaçıncı gün',
      type: 'number',
      admin: { position: 'sidebar', condition: (d) => d?.tur === 'gunluk', description: 'Ör. 42 → “42. gün”' },
    },
    {
      name: 'yayinTarihi',
      label: 'Tarih',
      type: 'date',
      required: true,
      defaultValue: () => new Date().toISOString(),
      admin: { position: 'sidebar', date: { pickerAppearance: 'dayOnly', displayFormat: 'd MMMM yyyy' } },
    },
    {
      name: 'okumaSuresi',
      label: 'Okuma süresi (dk)',
      type: 'number',
      admin: { position: 'sidebar' },
    },
    {
      name: 'yazar',
      label: 'Yazar',
      type: 'relationship',
      relationTo: 'kullanicilar',
      defaultValue: ({ user }) => user?.id,
      admin: { position: 'sidebar' },
    },
    {
      name: 'oneCikan',
      label: 'Ana sayfada öne çıkar',
      type: 'checkbox',
      admin: { position: 'sidebar', description: 'İşaretli en yeni yazı ana sayfanın manşetinde görünür.' },
    },
    ...notionAlanlari,
    ...xAlanlari,
  ],
}
