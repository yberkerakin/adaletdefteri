import type { CollectionConfig, Field } from 'payload'
import {
  editorVeUstu,
  girisYapmis,
  kaynaklarAlani,
  onizlemeAdresi,
  slugAlani,
  yayindaVeyaGiris,
  yazarYayimlayamaz,
  yenileSilince,
  yenileSonrasi,
} from '../lib/yardimcilar'

const bilgi = (name: string, label: string, description?: string): Field => ({
  name,
  label,
  type: 'textarea',
  admin: { description: description || 'Boş bırakılırsa sitede “Doğrulanacak” yazar.' },
})

export const Kurumlar: CollectionConfig = {
  slug: 'kurumlar',
  labels: { singular: 'Kurum', plural: 'Cezaevi Atlası' },
  admin: {
    useAsTitle: 'ad',
    group: 'Aile Rehberi ve Atlas',
    defaultColumns: ['ad', 'tur', 'il', 'dogrulama.durum', '_status'],
    description:
      'Kampüsler, tekil ceza infaz kurumları, adliyeler ve gözaltı yerleri (kolluk birimleri). Kampüs ile tekil kurum, gözaltı yeri ile cezaevi ayrı kayıttır; bir kurumun uygulaması diğerine genellenmez.',
    preview: onizlemeAdresi('kurumlar'),
    listSearchableFields: ['ad', 'il', 'ilce'],
  },
  versions: { drafts: true, maxPerDoc: 30 },
  access: {
    read: yayindaVeyaGiris,
    create: girisYapmis,
    update: editorVeUstu,
    delete: editorVeUstu,
  },
  hooks: {
    beforeChange: [yazarYayimlayamaz],
    afterChange: [yenileSonrasi],
    afterDelete: [yenileSilince],
  },
  defaultSort: 'ad',
  fields: [
    { name: 'ad', label: 'Resmî ad', type: 'text', required: true },
    {
      name: 'kisaAd',
      label: 'Kısa ad',
      type: 'text',
      admin: { description: 'Haritada ve listelerde. Ör. “Marmara (Silivri)”' },
    },
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Konum',
          fields: [
            {
              type: 'row',
              fields: [
                { name: 'il', label: 'İl', type: 'text', required: true, admin: { width: '50%' } },
                { name: 'ilce', label: 'İlçe', type: 'text', admin: { width: '50%' } },
              ],
            },
            { name: 'adres', label: 'Açık adres', type: 'textarea' },
            {
              type: 'row',
              fields: [
                {
                  name: 'enlem',
                  label: 'Enlem',
                  type: 'number',
                  admin: { width: '50%', step: 0.000001, description: 'Ör. 41.0731 — doğrulanmış koordinat girin' },
                },
                {
                  name: 'boylam',
                  label: 'Boylam',
                  type: 'number',
                  admin: { width: '50%', step: 0.000001, description: 'Ör. 28.2462' },
                },
              ],
            },
          ],
        },
        {
          label: 'İletişim ve ulaşım',
          fields: [
            { name: 'resmiSite', label: 'Resmî internet sitesi', type: 'text' },
            { name: 'telefon', label: 'Kamuya açık telefon', type: 'text' },
            bilgi('topluTasima', 'Toplu taşıma'),
            bilgi('ozelArac', 'Özel araç ve otopark'),
            bilgi('erisilebilirlik', 'Erişilebilirlik'),
          ],
        },
        {
          label: 'Ziyaret ve işlemler',
          fields: [
            bilgi('ziyaret', 'Açık / kapalı görüş', 'Kuruma özgü görüş bilgileri ve gerekli belgeler.'),
            bilgi('ziyaretSaatleri', 'Ziyaret günleri ve saatleri'),
            bilgi('kantin', 'Kantin hesabına para yatırma'),
            bilgi('esya', 'Eşya ve kitap teslimi'),
            bilgi('telefonEgorus', 'Telefon ve E-Görüş'),
            bilgi('mektup', 'Mektup'),
            bilgi('cevre', 'Çevredeki imkânlar', 'Ulaşım, bekleme, yeme-içme, konaklama.'),
          ],
        },
        {
          label: 'Tarihçe',
          fields: [
            {
              name: 'tarihce',
              label: 'Tarihçe ve hafıza',
              type: 'textarea',
              admin: {
                rows: 14,
                description:
                  'Kurumun kuruluşu, dönüşümleri ve kamuoyuna mal olmuş olaylar. Her bilgi “Kaynaklar” sekmesindeki bir kaynağa dayanmalı. Paragrafları boş satırla ayırın.',
              },
            },
          ],
        },
        {
          label: 'Aile deneyimleri',
          fields: [
            {
              name: 'aileDeneyimleri',
              label: 'Aile deneyimleri',
              type: 'array',
              labels: { singular: 'Deneyim', plural: 'Deneyimler' },
              admin: {
                description:
                  'Tarihli kişisel gözlemler. Sitede “Resmî bilgi değildir” etiketiyle gösterilir. Yalnızca editör kontrolü işaretli olanlar yayımlanır.',
              },
              fields: [
                { name: 'metin', label: 'Gözlem', type: 'textarea', required: true },
                { name: 'tarih', label: 'Tarih', type: 'date', admin: { date: { pickerAppearance: 'dayOnly' } } },
                { name: 'kaynakYazi', label: 'Kaynak günlük', type: 'relationship', relationTo: 'yazilar' },
                { name: 'editorKontrolu', label: 'Editör kontrolünden geçti', type: 'checkbox' },
              ],
            },
          ],
        },
        {
          label: 'Kaynak ve doğrulama',
          fields: [
            kaynaklarAlani(),
            {
              name: 'dogrulama',
              label: 'Doğrulama',
              type: 'group',
              fields: [
                {
                  name: 'durum',
                  label: 'Durum',
                  type: 'select',
                  defaultValue: 'dogrulanmadi',
                  options: [
                    { label: 'Doğrulanmadı', value: 'dogrulanmadi' },
                    { label: 'Kısmen doğrulandı', value: 'kismen' },
                    { label: 'Doğrulandı', value: 'dogrulandi' },
                  ],
                },
                { name: 'sonKontrol', label: 'Son kontrol', type: 'date', admin: { date: { pickerAppearance: 'dayOnly' } } },
                { name: 'tekrarKontrol', label: 'Tekrar kontrol tarihi', type: 'date', admin: { date: { pickerAppearance: 'dayOnly' } } },
              ],
            },
          ],
        },
      ],
    },
    slugAlani('ad'),
    {
      name: 'tur',
      label: 'Tür',
      type: 'select',
      required: true,
      defaultValue: 'kurum',
      options: [
        { label: 'Kampüs', value: 'kampus' },
        { label: 'Ceza infaz kurumu', value: 'kurum' },
        { label: 'Adliye', value: 'adliye' },
        { label: 'Kolluk birimi (gözaltı yeri)', value: 'kolluk' },
      ],
      admin: { position: 'sidebar' },
    },
    {
      name: 'kampus',
      label: 'Bağlı olduğu kampüs',
      type: 'relationship',
      relationTo: 'kurumlar',
      filterOptions: { tur: { equals: 'kampus' } },
      admin: { position: 'sidebar', condition: (d) => d?.tur === 'kurum' },
    },
    {
      name: 'tekilKurumlar',
      label: 'Bu kampüsteki kurumlar',
      type: 'join',
      collection: 'kurumlar',
      on: 'kampus',
      admin: { condition: (d) => d?.tur === 'kampus' },
    },
    {
      name: 'kurumTipi',
      label: 'Kurum tipi',
      type: 'text',
      admin: { position: 'sidebar', description: 'Ör. L Tipi Kapalı, Açık, Kadın kapalı' },
    },
    {
      name: 'oneCikan',
      label: 'Ana sayfada göster',
      type: 'checkbox',
      admin: { position: 'sidebar' },
    },
  ],
}
