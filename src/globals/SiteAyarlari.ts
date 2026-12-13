import type { GlobalConfig } from 'payload'
import { editorVeUstu, rolu } from '../lib/yardimcilar'

export const SiteAyarlari: GlobalConfig = {
  slug: 'site-ayarlari',
  label: 'Site ayarları',
  admin: { group: 'Yönetim', description: 'Ana sayfa metinleri ve yayın kuralları.' },
  access: { read: () => true, update: editorVeUstu },
  hooks: {
    afterChange: [
      async ({ doc }) => {
        try {
          const { revalidatePath } = await import('next/cache')
          revalidatePath('/', 'layout')
        } catch {}
        return doc
      },
    ],
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Genel',
          fields: [
            { name: 'slogan', label: 'Slogan', type: 'text', defaultValue: 'Her hükmün üzerinde zamanın hükmü vardır.' },
            {
              name: 'ilkeAlintisi',
              label: 'Ana sayfa ilke alıntısı',
              type: 'textarea',
              defaultValue:
                'Kimsenin suçunu aklamak için değil, herkesin adil yargılanma hakkını savunmak için buradayız.',
            },
            {
              name: 'altBilgiAlintisi',
              label: 'Alt bilgi alıntısı',
              type: 'textarea',
              defaultValue: 'Adalet yalnızca bizim gibi düşünenler için talep edildiğinde, adalet olmaktan çıkar.',
            },
            {
              name: 'altBilgiMetni',
              label: 'Alt bilgi metni',
              type: 'textarea',
              defaultValue:
                'Bağımsız, ücretsiz, reklamsız ve üyelik gerektirmeyen bir dijital yayın. Hukuk bürosu, haber portalı veya siyasi hareket değildir.',
            },
          ],
        },
        {
          label: 'Aile Rehberi bandı',
          fields: [
            { name: 'bantBaslik', label: 'Başlık', type: 'text', defaultValue: 'Yakınınız mı gözaltına alındı veya tutuklandı?' },
            {
              name: 'bantMetin',
              label: 'Metin',
              type: 'textarea',
              defaultValue:
                'İlk saatlerde ne yapacağınızı, avukata nasıl ulaşacağınızı ve yakınınızın bulunduğu kurumu adım adım anlatan pratik rehberler.',
            },
            {
              name: 'ilk24Rehber',
              label: '“İlk 24 Saat” düğmesinin açacağı rehber',
              type: 'relationship',
              relationTo: 'rehberler',
            },
          ],
        },
        {
          label: 'Hafıza vitrini',
          fields: [
            { name: 'hafizaBaslik', label: 'Bölüm başlığı', type: 'text', defaultValue: 'İki Ayrı Dünya, Aynı Dört Duvar' },
            {
              name: 'hafizaMetin',
              label: 'Açıklama',
              type: 'textarea',
              defaultValue:
                'Farklı dünya görüşlerinden kişiler aynı araştırma disipliniyle ele alınır. Arşivde yer almak, düşüncelerin veya eylemlerin desteklendiği anlamına gelmez.',
            },
          ],
        },
        {
          label: 'Notion',
          description:
            'Panelin “Notion’dan içe aktar” ekranı bu sayfaların alt sayfalarını okur. Notion bağlantı anahtarı Vercel’de NOTION_TOKEN olarak girilir.',
          fields: [
            {
              name: 'notion',
              label: 'Notion kaynak sayfaları',
              type: 'group',
              fields: [
                {
                  name: 'gunlukler',
                  label: 'Düzenlenmiş günlükler sayfası',
                  type: 'text',
                  defaultValue: '42fd5536765481708d4dc0db7bc1ea4c',
                  admin: { description: 'Notion bağlantısı veya sayfa kimliği. Ham (özel) günlükler sayfasını buraya YAZMAYIN.' },
                },
                { name: 'rehberler', label: 'Aile Rehberi sayfası', type: 'text', defaultValue: '42fd5536765481938b9de48a1a5f32c3' },
                { name: 'dusunce', label: 'Düşünce ve Denemeler sayfası', type: 'text', defaultValue: '42fd5536765481eaa40ff5c62ffdc452' },
              ],
            },
          ],
        },
        {
          label: 'Yayın kuralları',
          fields: [
            {
              name: 'yayinKurallari',
              label: 'Yayın kuralları',
              type: 'group',
              access: { update: ({ req }) => rolu(req.user) === 'yonetici' },
              admin: { description: 'Yalnızca yönetici değiştirebilir.' },
              fields: [
                {
                  name: 'rehberHukukcuOnayi',
                  label: 'Aile Rehberi sayfaları hukukçu onayı olmadan yayımlanamaz',
                  type: 'checkbox',
                  defaultValue: true,
                },
                {
                  name: 'kisiKaynakZorunlu',
                  label: 'Hafıza kişi kayıtları kaynaksız yayımlanamaz',
                  type: 'checkbox',
                  defaultValue: true,
                },
              ],
            },
          ],
        },
      ],
    },
  ],
}
