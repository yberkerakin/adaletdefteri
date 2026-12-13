import type { CollectionConfig } from 'payload'
import { rolu } from '../lib/yardimcilar'

export const Kullanicilar: CollectionConfig = {
  slug: 'kullanicilar',
  labels: { singular: 'Kullanıcı', plural: 'Kullanıcılar' },
  auth: {
    tokenExpiration: 60 * 60 * 24 * 7, // 7 gün
    maxLoginAttempts: 8,
    lockTime: 15 * 60 * 1000,
  },
  admin: {
    useAsTitle: 'ad',
    defaultColumns: ['ad', 'email', 'rol'],
    group: 'Yönetim',
    description:
      'Panele girebilen kişiler. Yönetici her şeyi yapar; Editör içerikleri düzenler ve yayımlar; Yazar yalnızca kendi yazılarını taslak olarak hazırlar.',
  },
  access: {
    read: ({ req }) => {
      if (!req.user) return false
      if (rolu(req.user) === 'yonetici') return true
      return { id: { equals: req.user.id } }
    },
    create: ({ req }) => rolu(req.user) === 'yonetici',
    update: ({ req }) => {
      if (!req.user) return false
      if (rolu(req.user) === 'yonetici') return true
      return { id: { equals: req.user.id } }
    },
    delete: ({ req }) => rolu(req.user) === 'yonetici',
  },
  hooks: {
    beforeValidate: [
      async ({ data, operation, req }) => {
        // Panelde oluşturulan ilk hesap otomatik olarak yönetici olur
        if (operation === 'create' && data) {
          const { totalDocs } = await req.payload.count({ collection: 'kullanicilar', req })
          if (totalDocs === 0) data.rol = 'yonetici'
        }
        return data
      },
    ],
  },
  fields: [
    { name: 'ad', label: 'Ad soyad', type: 'text', required: true },
    {
      name: 'rol',
      label: 'Rol',
      type: 'select',
      required: true,
      defaultValue: 'yazar',
      options: [
        { label: 'Yönetici', value: 'yonetici' },
        { label: 'Editör', value: 'editor' },
        { label: 'Yazar', value: 'yazar' },
      ],
      access: {
        update: ({ req }) => rolu(req.user) === 'yonetici',
        create: ({ req }) => rolu(req.user) === 'yonetici',
      },
      admin: {
        position: 'sidebar',
        description:
          'Yönetici: kullanıcılar dahil her şey. Editör: tüm içerikleri düzenler ve yayımlar. Yazar: kendi yazılarını taslak olarak hazırlar.',
      },
    },
    {
      name: 'imza',
      label: 'Sitede görünen imza',
      type: 'text',
      admin: { description: 'Ör. “Kurucu ve yayın yönetmeni”. Boşsa ad gösterilmez.' },
    },
  ],
}
