import type { CollectionConfig } from 'payload'
import { zenginMetin } from '../lib/editor'
import {
  editorVeUstu,
  girisYapmis,
  onizlemeAdresi,
  slugAlani,
  yayindaVeyaGiris,
  yazarYayimlayamaz,
  yenileSilince,
  yenileSonrasi,
} from '../lib/yardimcilar'

export const Kitaplar: CollectionConfig = {
  slug: 'kitaplar',
  labels: { singular: 'Kitap', plural: 'Kitaplık' },
  admin: {
    useAsTitle: 'eser',
    group: 'Kaynaklar',
    defaultColumns: ['eser', 'yazar', 'durum', '_status'],
    description: 'Okunan ve önerilen kitaplar. Alıntılar kaynak ve sayfa numarasıyla, kısa tutulur.',
    preview: onizlemeAdresi('kitaplar'),
  },
  versions: { drafts: true },
  access: {
    read: yayindaVeyaGiris,
    create: girisYapmis,
    update: ({ req }) => Boolean(req.user),
    delete: editorVeUstu,
  },
  hooks: {
    beforeChange: [yazarYayimlayamaz],
    afterChange: [yenileSonrasi],
    afterDelete: [yenileSilince],
  },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'eser', label: 'Eser adı', type: 'text', required: true, admin: { width: '60%' } },
        { name: 'yazar', label: 'Yazar', type: 'text', required: true, admin: { width: '40%' } },
      ],
    },
    { name: 'yayinBilgisi', label: 'Yayın bilgisi', type: 'text', admin: { description: 'Yayınevi, yıl, baskı' } },
    {
      name: 'durum',
      label: 'Durum',
      type: 'select',
      defaultValue: 'oneri',
      options: [
        { label: 'Okuma listesinde', value: 'oneri' },
        { label: 'Okunuyor', value: 'okunuyor' },
        { label: 'Okundu', value: 'okundu' },
      ],
    },
    { name: 'okumaTarihi', label: 'Okuma tarihi', type: 'date', admin: { date: { pickerAppearance: 'dayOnly' } } },
    { name: 'neden', label: 'Neden öneriyoruz?', type: 'textarea' },
    { name: 'degerlendirme', label: 'Kişisel değerlendirme', type: 'richText', editor: zenginMetin },
    { name: 'ilgiliYazilar', label: 'İlgili yazılar', type: 'relationship', relationTo: 'yazilar', hasMany: true },
    slugAlani('eser'),
    { name: 'kapak', label: 'Kapak görseli', type: 'upload', relationTo: 'medya', admin: { position: 'sidebar' } },
    {
      name: 'kapakRengi',
      label: 'Kapak rengi (görsel yoksa)',
      type: 'select',
      defaultValue: 'bordo',
      options: [
        { label: 'Bordo', value: 'bordo' },
        { label: 'Mürekkep', value: 'murekkep' },
        { label: 'Taş', value: 'tas' },
      ],
      admin: { position: 'sidebar' },
    },
  ],
}

export const Kaynaklar: CollectionConfig = {
  slug: 'kaynaklar',
  labels: { singular: 'Kaynak', plural: 'Kaynaklar ve Belgeler' },
  admin: {
    useAsTitle: 'baslik',
    group: 'Kaynaklar',
    defaultColumns: ['baslik', 'yayimlayan', 'tur', 'erisimTarihi'],
    description: 'Resmî sayfalar, mevzuat, kararlar, akademik çalışmalar ve arşiv belgeleri. Diğer içeriklerden bağlanır.',
  },
  access: {
    read: () => true,
    create: girisYapmis,
    update: girisYapmis,
    delete: editorVeUstu,
  },
  hooks: { afterChange: [yenileSonrasi], afterDelete: [yenileSilince] },
  fields: [
    { name: 'baslik', label: 'Başlık', type: 'text', required: true },
    {
      type: 'row',
      fields: [
        { name: 'yayimlayan', label: 'Yayımlayan', type: 'text', admin: { width: '50%' } },
        {
          name: 'tur',
          label: 'Tür',
          type: 'select',
          defaultValue: 'resmi',
          options: [
            { label: 'Resmî sayfa', value: 'resmi' },
            { label: 'Mevzuat', value: 'mevzuat' },
            { label: 'Mahkeme kararı', value: 'karar' },
            { label: 'Akademik', value: 'akademik' },
            { label: 'Basın', value: 'basin' },
            { label: 'Kitap', value: 'kitap' },
            { label: 'Arşiv belgesi', value: 'arsiv' },
            { label: 'Sivil toplum', value: 'stk' },
          ],
          admin: { width: '50%' },
        },
      ],
    },
    { name: 'url', label: 'Bağlantı', type: 'text' },
    { name: 'aciklama', label: 'Not (ör. madde numarası, sayfa)', type: 'text' },
    {
      type: 'row',
      fields: [
        { name: 'belgeTarihi', label: 'Belge tarihi', type: 'date', admin: { width: '50%', date: { pickerAppearance: 'dayOnly' } } },
        { name: 'erisimTarihi', label: 'Erişim / kontrol tarihi', type: 'date', admin: { width: '50%', date: { pickerAppearance: 'dayOnly' } } },
      ],
    },
    { name: 'belge', label: 'Belge dosyası', type: 'upload', relationTo: 'medya' },
  ],
}

export const Sayfalar: CollectionConfig = {
  slug: 'sayfalar',
  labels: { singular: 'Sayfa', plural: 'Sabit sayfalar' },
  admin: {
    useAsTitle: 'baslik',
    group: 'Yayın',
    defaultColumns: ['baslik', 'slug', '_status'],
    description: 'Hakkımızda bölümü: Manifesto, Yayın ilkeleri, Düzeltme politikası, Gizlilik, İletişim.',
    preview: onizlemeAdresi('sayfalar'),
  },
  versions: { drafts: true },
  access: {
    read: yayindaVeyaGiris,
    create: editorVeUstu,
    update: editorVeUstu,
    delete: editorVeUstu,
  },
  hooks: { afterChange: [yenileSonrasi], afterDelete: [yenileSilince] },
  fields: [
    { name: 'baslik', label: 'Başlık', type: 'text', required: true },
    { name: 'spot', label: 'Spot', type: 'textarea' },
    { name: 'icerik', label: 'Metin', type: 'richText', editor: zenginMetin },
    slugAlani(),
    { name: 'sira', label: 'Menü sırası', type: 'number', admin: { position: 'sidebar' } },
  ],
}
