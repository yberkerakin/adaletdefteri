import type { GlobalConfig } from 'payload'

import { rolu } from '../lib/yardimcilar'

const kapali = () => false
const yalnizYonetici = ({ req }: { req: { user?: unknown } }) => rolu(req.user) === 'yonetici'

/** X hesabı bağlantısı. Anahtarlar şifreli saklanır ve panelde gösterilmez. */
export const XBaglantisi: GlobalConfig = {
  slug: 'x-baglantisi',
  label: 'X (Twitter) bağlantısı',
  admin: {
    group: 'Yönetim',
    description: 'Onayladığınız yazıların X’te makale olarak yayımlanacağı hesap.',
  },
  access: { read: yalnizYonetici, update: yalnizYonetici },
  fields: [
    {
      name: 'durumPaneli',
      type: 'ui',
      admin: { components: { Field: '/components/admin/XBaglantiDurumu#XBaglantiDurumu' } },
    },
    // Yalnızca sunucu (overrideAccess) okur ve yazar; panelden ya da API'den erişilemez
    { name: 'kullaniciAdi', type: 'text', admin: { hidden: true }, access: { update: kapali } },
    { name: 'kullaniciId', type: 'text', admin: { hidden: true }, access: { update: kapali } },
    { name: 'erisim', type: 'text', admin: { hidden: true }, access: { read: kapali, update: kapali } },
    { name: 'yenileme', type: 'text', admin: { hidden: true }, access: { read: kapali, update: kapali } },
    { name: 'sonKullanma', type: 'date', admin: { hidden: true }, access: { read: kapali, update: kapali } },
    { name: 'baglanmaTarihi', type: 'date', admin: { hidden: true }, access: { update: kapali } },
  ],
}
