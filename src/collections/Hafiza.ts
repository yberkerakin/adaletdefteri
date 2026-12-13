import type { CollectionConfig } from 'payload'
import { APIError } from 'payload'
import { zenginMetin } from '../lib/editor'
import { xAlanlari } from '../lib/x/alanlar'
import {
  editorVeUstu,
  girisYapmis,
  kaynaklarAlani,
  onizlemeAdresi,
  slugAlani,
  yayinKurallari,
  yayindaVeyaGiris,
  yazarYayimlayamaz,
  yenileSilince,
  yenileSonrasi,
} from '../lib/yardimcilar'

const ortakErisim = {
  read: yayindaVeyaGiris,
  create: girisYapmis,
  update: editorVeUstu,
  delete: editorVeUstu,
}

const ortakKancalar = {
  beforeChange: [yazarYayimlayamaz],
  afterChange: [yenileSonrasi],
  afterDelete: [yenileSilince],
}

/* ------------------------------------------------------------------ */
/* Kişiler                                                              */
/* ------------------------------------------------------------------ */

export const Kisiler: CollectionConfig = {
  slug: 'kisiler',
  labels: { singular: 'Kişi', plural: 'Kişiler' },
  admin: {
    useAsTitle: 'ad',
    group: 'Hafıza',
    defaultColumns: ['ad', 'kisaTanim', 'toplamSure', '_status'],
    description:
      'Türkiye’nin mahpusluk tarihi. Farklı görüşlerden kişilere aynı araştırma standardı uygulanır. Arşivde yer almak, görüşlerin desteklendiği anlamına gelmez.',
    preview: onizlemeAdresi('kisiler'),
  },
  versions: { drafts: true, maxPerDoc: 30 },
  access: ortakErisim,
  hooks: {
    ...ortakKancalar,
    beforeChange: [
      yazarYayimlayamaz,
      async ({ data, req, context }) => {
        if (context?.kurallariAtla) return data
        if (data?._status === 'published') {
          const k = await yayinKurallari(req)
          if (k.kisiKaynakZorunlu && !(Array.isArray(data?.kaynaklar) && data.kaynaklar.length > 0)) {
            throw new APIError(
              'Kaynaksız kişi kaydı yayımlanamaz. “Kaynaklar” alanına en az bir kaynak ekleyin.',
              400,
              null,
              true,
            )
          }
        }
        return data
      },
    ],
  },
  defaultSort: 'ad',
  fields: [
    { name: 'ad', label: 'Ad soyad', type: 'text', required: true },
    {
      name: 'kisaTanim',
      label: 'Kısa tanım',
      type: 'text',
      admin: { description: 'Ör. “Düşünür, hekim ve yazar”' },
    },
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Biyografi',
          fields: [
            { name: 'yasamAraligi', label: 'Yaşam aralığı', type: 'text', admin: { description: 'Ör. 1902–1971' } },
            { name: 'portre', label: 'Portre', type: 'upload', relationTo: 'medya' },
            {
              name: 'biyografi',
              label: 'Yaşam öyküsü ve tarihsel bağlam',
              type: 'richText',
              editor: zenginMetin,
            },
            { name: 'eserler', label: 'Eserler', type: 'textarea' },
            { name: 'tahliyeSonrasi', label: 'Tahliye sonrası hayat', type: 'textarea' },
          ],
        },
        {
          label: 'Mahpusluk',
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'toplamSure',
                  label: 'Fiilî toplam süre',
                  type: 'text',
                  admin: { width: '50%', description: 'Ör. “yaklaşık 22 yıl”. Verilen ceza değil, fiilen geçirilen süre.' },
                },
                {
                  name: 'sureKesinligi',
                  label: 'Kesinlik',
                  type: 'select',
                  defaultValue: 'dogrulanacak',
                  options: [
                    { label: 'Kesin', value: 'kesin' },
                    { label: 'Yaklaşık', value: 'yaklasik' },
                    { label: 'Doğrulanacak', value: 'dogrulanacak' },
                  ],
                  admin: { width: '50%' },
                },
              ],
            },
            {
              name: 'donemler',
              label: 'Mahpusluk dönemleri',
              type: 'join',
              collection: 'mahpusluk-donemleri',
              on: 'kisi',
              admin: { description: 'Dönemleri “Mahpusluk dönemleri” bölümünden ekleyin; burada otomatik listelenir.' },
            },
            {
              name: 'davalar',
              label: 'İlgili davalar',
              type: 'relationship',
              relationTo: 'davalar',
              hasMany: true,
            },
          ],
        },
        {
          label: 'Kaynaklar',
          fields: [kaynaklarAlani('Yayın kuralları açıksa en az bir kaynak olmadan yayımlanamaz.')],
        },
      ],
    },
    slugAlani('ad'),
    {
      name: 'oneCikan',
      label: 'Ana sayfada göster',
      type: 'checkbox',
      admin: { position: 'sidebar' },
    },
    {
      name: 'dosya',
      label: 'Karşılaştırmalı dosya',
      type: 'text',
      admin: { position: 'sidebar', description: 'Ör. “İki Ayrı Dünya, Aynı Dört Duvar”' },
    },
    ...xAlanlari,
  ],
}

/* ------------------------------------------------------------------ */
/* Davalar                                                              */
/* ------------------------------------------------------------------ */

export const Davalar: CollectionConfig = {
  slug: 'davalar',
  labels: { singular: 'Dava', plural: 'Davalar' },
  admin: {
    useAsTitle: 'ad',
    group: 'Hafıza',
    defaultColumns: ['ad', 'tarihler', 'hukukiSonuc', '_status'],
    description: 'Hak ihlali kararı beraatle karıştırılmaz; hukuki sonuç açıkça seçilir.',
  },
  versions: { drafts: true },
  access: ortakErisim,
  hooks: ortakKancalar,
  fields: [
    { name: 'ad', label: 'Dava adı', type: 'text', required: true },
    { name: 'tarihler', label: 'Tarih aralığı', type: 'text', admin: { description: 'Ör. 1938–1950' } },
    { name: 'kisiler', label: 'Kişiler', type: 'relationship', relationTo: 'kisiler', hasMany: true },
    { name: 'suclamalar', label: 'Suçlamalar', type: 'textarea' },
    {
      name: 'hukukiSonuc',
      label: 'Hukuki sonuç',
      type: 'select',
      options: [
        { label: 'Yargılama sürüyor', value: 'suruyor' },
        { label: 'Mahkûmiyet', value: 'mahkumiyet' },
        { label: 'Beraat', value: 'beraat' },
        { label: 'Düşme / zamanaşımı', value: 'dusme' },
        { label: 'Af', value: 'af' },
        { label: 'Hak ihlali kararı (AYM / AİHM)', value: 'hak-ihlali' },
        { label: 'Diğer', value: 'diger' },
      ],
    },
    { name: 'aciklama', label: 'Açıklama', type: 'richText', editor: zenginMetin },
    kaynaklarAlani('Kararlar, belgeler ve birincil kaynaklar.'),
    slugAlani('ad'),
    { name: 'guncellik', label: 'Son güncelleme', type: 'date', admin: { position: 'sidebar' } },
  ],
}

/* ------------------------------------------------------------------ */
/* Mahpusluk dönemleri                                                  */
/* ------------------------------------------------------------------ */

export const MahpuslukDonemleri: CollectionConfig = {
  slug: 'mahpusluk-donemleri',
  labels: { singular: 'Mahpusluk dönemi', plural: 'Mahpusluk dönemleri' },
  admin: {
    useAsTitle: 'etiket',
    group: 'Hafıza',
    defaultColumns: ['etiket', 'statu', 'kesinlik'],
    description:
      'Her tutukluluk, hükümlülük, sürgün veya ev hapsi dönemi ayrı kayıttır. Belirsiz tarihler kesin sayı olarak girilmez.',
  },
  versions: { drafts: true },
  access: ortakErisim,
  hooks: {
    ...ortakKancalar,
    beforeChange: [
      yazarYayimlayamaz,
      async ({ data, req }) => {
        if (!data) return data
        let ad = ''
        if (data.kisi) {
          try {
            const k = await req.payload.findByID({
              collection: 'kisiler',
              id: typeof data.kisi === 'object' ? data.kisi.id : data.kisi,
              depth: 0,
              draft: true,
              req,
            })
            ad = (k as { ad?: string }).ad || ''
          } catch {}
        }
        data.etiket = [ad, data.baslangic && `${data.baslangic}–${data.bitis || '?'}`].filter(Boolean).join(' · ')
        return data
      },
    ],
  },
  fields: [
    { name: 'kisi', label: 'Kişi', type: 'relationship', relationTo: 'kisiler', required: true },
    {
      name: 'statu',
      label: 'Statü',
      type: 'select',
      required: true,
      options: [
        { label: 'Gözaltı', value: 'gozalti' },
        { label: 'Tutukluluk', value: 'tutukluluk' },
        { label: 'Hükümlülük', value: 'hukumluluk' },
        { label: 'Sürgün', value: 'surgun' },
        { label: 'Ev hapsi', value: 'ev-hapsi' },
        { label: 'Yurt dışında mahpusluk', value: 'yurt-disi' },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'baslangic', label: 'Başlangıç', type: 'text', admin: { width: '33%', description: 'Ör. 1938 veya 03.1938' } },
        { name: 'bitis', label: 'Bitiş', type: 'text', admin: { width: '33%' } },
        {
          name: 'kesinlik',
          label: 'Kesinlik',
          type: 'select',
          defaultValue: 'yaklasik',
          options: [
            { label: 'Kesin', value: 'kesin' },
            { label: 'Yaklaşık', value: 'yaklasik' },
            { label: 'Belirsiz', value: 'belirsiz' },
          ],
          admin: { width: '33%' },
        },
      ],
    },
    { name: 'sureGun', label: 'Fiilî süre (gün, biliniyorsa)', type: 'number' },
    { name: 'yer', label: 'Yer', type: 'text' },
    { name: 'kurum', label: 'Atlas kaydı (varsa)', type: 'relationship', relationTo: 'kurumlar' },
    { name: 'dava', label: 'Dava', type: 'relationship', relationTo: 'davalar' },
    kaynaklarAlani(),
    { name: 'etiket', type: 'text', admin: { hidden: true } },
  ],
}
