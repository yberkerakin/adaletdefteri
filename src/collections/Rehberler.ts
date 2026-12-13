import type { CollectionConfig } from 'payload'
import { APIError } from 'payload'
import { zenginMetin } from '../lib/editor'
import {
  editorVeUstu,
  girisYapmis,
  kaynaklarAlani,
  onizlemeAdresi,
  notionAlanlari,
  slugAlani,
  yayinKurallari,
  yayindaVeyaGiris,
  yazarYayimlayamaz,
  yenileSilince,
  yenileSonrasi,
} from '../lib/yardimcilar'

export const REHBER_KATEGORILERI = [
  { label: 'İlk 24 Saat', value: 'ilk-24-saat' },
  { label: 'Gözaltı ve Tutuklama', value: 'gozalti-ve-tutuklama' },
  { label: 'Avukat ve Hukuki Süreçler', value: 'avukat-ve-hukuki-surecler' },
  { label: 'İlk Hafta', value: 'ilk-hafta' },
  { label: 'Cezaevi Ziyaretleri', value: 'cezaevi-ziyaretleri' },
  { label: 'Telefon, E-Görüş, Mektup', value: 'telefon-egorus-mektup' },
  { label: 'Kantin, Para ve Eşya Teslimi', value: 'kantin-para-esya' },
  { label: 'Aile Hayatı ve İş Bölümü', value: 'aile-hayati' },
  { label: 'Dolandırıcılıktan Korunma', value: 'dolandiricilik' },
  { label: 'Tahliye ve Sonrası', value: 'tahliye-ve-sonrasi' },
  { label: 'Hukuki Sözlük', value: 'hukuki-sozluk' },
  { label: 'Belirsizlikle Yaşamak ve Destek', value: 'destek' },
]

export const Rehberler: CollectionConfig = {
  slug: 'rehberler',
  labels: { singular: 'Rehber', plural: 'Aile Rehberi' },
  admin: {
    useAsTitle: 'baslik',
    group: 'Aile Rehberi ve Atlas',
    defaultColumns: ['kod', 'baslik', 'kategori', '_status', 'hukukcuIncelemesi.durum'],
    description:
      'Pratik başvuru sayfaları. Kısa kontrol listesiyle başlar. Yayın kuralları açıksa hukukçu onayı olmadan yayımlanmaz.',
    preview: onizlemeAdresi('rehberler'),
  },
  versions: { drafts: { autosave: { interval: 2000 } }, maxPerDoc: 50 },
  access: {
    read: yayindaVeyaGiris,
    create: girisYapmis,
    update: editorVeUstu,
    delete: editorVeUstu,
  },
  hooks: {
    beforeChange: [
      yazarYayimlayamaz,
      async ({ data, req, context }) => {
        if (context?.kurallariAtla) return data
        if (data?._status === 'published') {
          const kurallar = await yayinKurallari(req)
          if (kurallar.rehberHukukcuOnayi && data?.hukukcuIncelemesi?.durum !== 'onaylandi') {
            throw new APIError(
              'Bu rehber hukukçu onayı olmadan yayımlanamaz. “Doğrulama” sekmesinde hukukçu incelemesini “Onaylandı” yapın ya da taslak olarak kaydedin.',
              400,
              null,
              true,
            )
          }
        }
        return data
      },
    ],
    afterChange: [yenileSonrasi],
    afterDelete: [yenileSilince],
  },
  defaultSort: 'kod',
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'kod',
          label: 'Kod',
          type: 'text',
          required: true,
          unique: true,
          admin: { width: '25%', description: 'Ör. AR-006' },
        },
        { name: 'baslik', label: 'Başlık', type: 'text', required: true, admin: { width: '75%' } },
      ],
    },
    {
      name: 'neZaman',
      label: 'Bu rehberi ne zaman okumalı?',
      type: 'textarea',
      admin: { description: 'Ör. “Yakınınızın gözaltına alındığını öğrendiğiniz ilk saatlerde okuyun.”' },
    },
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Kontrol listesi',
          fields: [
            {
              name: 'kontrolListesi',
              label: 'İlk yapılacaklar',
              type: 'array',
              labels: { singular: 'Madde', plural: 'Maddeler' },
              admin: { description: 'Sürükleyerek sıralayabilirsiniz.' },
              fields: [{ name: 'madde', label: 'Madde', type: 'textarea', required: true }],
            },
          ],
        },
        {
          label: 'Sözlük',
          description: 'Terim tablosu olan rehberler için (ör. AR-007). Sitede sözlük görünümünde gösterilir.',
          fields: [
            {
              name: 'sozluk',
              label: 'Terimler',
              type: 'array',
              labels: { singular: 'Terim', plural: 'Terimler' },
              fields: [
                { name: 'terim', label: 'Terim', type: 'text', required: true },
                { name: 'aciklama', label: 'Sade açıklama', type: 'textarea', required: true },
              ],
            },
          ],
        },
        {
          label: 'Adım adım',
          fields: [
            {
              name: 'adimlar',
              label: 'Süreç adımları',
              type: 'array',
              labels: { singular: 'Adım', plural: 'Adımlar' },
              admin: { description: 'Sayfada numaralı süreç şeması olarak gösterilir.' },
              fields: [
                { name: 'baslik', label: 'Adım', type: 'text', required: true },
                { name: 'aciklama', label: 'Açıklama', type: 'textarea' },
                { name: 'dayanak', label: 'Hukuki dayanak (ör. CMK m. 91)', type: 'text' },
              ],
            },
            {
              name: 'icerik',
              label: 'Ayrıntılı metin',
              type: 'richText',
              editor: zenginMetin,
            },
          ],
        },
        {
          label: 'Deneyim ve uyarılar',
          fields: [
            {
              name: 'aileDeneyimleri',
              label: 'Aile deneyimleri',
              type: 'array',
              labels: { singular: 'Deneyim', plural: 'Deneyimler' },
              admin: { description: 'Resmî bilgiden ayrı, “Aile deneyimi” etiketiyle gösterilir.' },
              fields: [
                { name: 'metin', label: 'Deneyim', type: 'textarea', required: true },
                {
                  name: 'kaynakYazi',
                  label: 'Kaynak günlük',
                  type: 'relationship',
                  relationTo: 'yazilar',
                },
              ],
            },
            {
              name: 'sikHatalar',
              label: 'Sık karşılaşılan hatalar',
              type: 'array',
              labels: { singular: 'Hata', plural: 'Hatalar' },
              fields: [{ name: 'metin', label: 'Hata / dikkat', type: 'textarea', required: true }],
            },
          ],
        },
        {
          label: 'Kaynaklar ve bağlantılar',
          fields: [
            kaynaklarAlani('Mevzuat, resmî sayfalar ve kurum bağlantıları.'),
            {
              name: 'ilgiliRehberler',
              label: 'İlgili rehberler',
              type: 'relationship',
              relationTo: 'rehberler',
              hasMany: true,
            },
            {
              name: 'ilgiliYazilar',
              label: 'İlgili günlükler',
              type: 'relationship',
              relationTo: 'yazilar',
              hasMany: true,
            },
          ],
        },
        {
          label: 'Doğrulama',
          fields: [
            {
              name: 'hukukcuIncelemesi',
              label: 'Hukukçu incelemesi',
              type: 'group',
              fields: [
                {
                  name: 'durum',
                  label: 'Durum',
                  type: 'select',
                  defaultValue: 'bekliyor',
                  options: [
                    { label: 'Bekliyor', value: 'bekliyor' },
                    { label: 'Düzeltme istendi', value: 'duzeltme' },
                    { label: 'Onaylandı', value: 'onaylandi' },
                  ],
                },
                { name: 'inceleyen', label: 'İnceleyen', type: 'text' },
                { name: 'tarih', label: 'İnceleme tarihi', type: 'date', admin: { date: { pickerAppearance: 'dayOnly' } } },
                { name: 'not', label: 'İnceleme notu (sitede görünmez)', type: 'textarea', access: { read: ({ req }) => Boolean(req.user) } },
              ],
            },
            {
              name: 'sonDogrulama',
              label: 'Son doğrulama tarihi',
              type: 'date',
              admin: { date: { pickerAppearance: 'dayOnly' } },
            },
          ],
        },
      ],
    },
    slugAlani(),
    {
      name: 'kategori',
      label: 'Bölüm',
      type: 'select',
      required: true,
      options: REHBER_KATEGORILERI,
      admin: { position: 'sidebar' },
    },
    {
      name: 'ozet',
      label: 'Kısa özet',
      type: 'textarea',
      admin: { position: 'sidebar', description: 'Kartlarda görünür.' },
    },
    {
      name: 'surum',
      label: 'Sürüm',
      type: 'text',
      admin: { position: 'sidebar', description: 'Ör. 1.0 — içerik değiştikçe artırın.' },
    },
    {
      name: 'okumaSuresi',
      label: 'Okuma süresi (dk)',
      type: 'number',
      admin: { position: 'sidebar' },
    },
    ...notionAlanlari,
  ],
}
