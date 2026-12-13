import type { CollectionConfig, Field } from 'payload'

import { rolu } from '../yardimcilar'

/** Yazılar ve Kişiler kenar çubuğunda X durumu ve onay düğmesi */
export const xAlanlari: Field[] = [
  {
    name: 'xPaylasimi',
    type: 'ui',
    admin: {
      position: 'sidebar',
      components: { Field: '/components/admin/XPaylasim#XPaylasim' },
    },
  },
]

/**
 * X paylaşım geçmişi. Belgelerden bağımsız tutulur; böylece bir yazı sonradan
 * düzenlense de aynı kayıt X'e ikinci kez gönderilmez.
 */
export const XPaylasimlari: CollectionConfig = {
  slug: 'x-paylasimlari',
  labels: { singular: 'X paylaşımı', plural: 'X paylaşım geçmişi' },
  admin: {
    group: 'Yönetim',
    useAsTitle: 'baslik',
    defaultColumns: ['baslik', 'durum', 'baglanti', 'onaylayan', 'createdAt'],
    description:
      'Onaylanarak X’te makale olarak yayımlanan kayıtlar. Bir makaleyi X’ten sildiyseniz ve yeniden yayımlamak istiyorsanız buradaki satırı silin.',
  },
  access: {
    read: ({ req }) => Boolean(req.user),
    create: () => false,
    update: () => false,
    delete: ({ req }) => rolu(req.user) === 'yonetici',
  },
  fields: [
    { name: 'baslik', label: 'Başlık', type: 'text' },
    {
      name: 'koleksiyon',
      label: 'Bölüm',
      type: 'select',
      options: [
        { label: 'Yazılar', value: 'yazilar' },
        { label: 'Kişiler (Hafıza)', value: 'kisiler' },
      ],
    },
    { name: 'kayitId', label: 'Kayıt', type: 'number', index: true },
    {
      name: 'durum',
      label: 'Durum',
      type: 'select',
      options: [
        { label: 'Yayımlandı', value: 'yayimlandi' },
        { label: 'Hata', value: 'hata' },
      ],
    },
    { name: 'baglanti', label: 'X bağlantısı', type: 'text' },
    { name: 'makaleId', type: 'text', admin: { readOnly: true } },
    { name: 'gonderiId', type: 'text', admin: { readOnly: true } },
    { name: 'hata', label: 'Hata', type: 'textarea' },
    { name: 'onaylayan', label: 'Onaylayan', type: 'text' },
  ],
}
