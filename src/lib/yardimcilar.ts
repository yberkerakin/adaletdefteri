import type { Access, CollectionAfterChangeHook, CollectionAfterDeleteHook, CollectionBeforeChangeHook, Field, PayloadRequest } from 'payload'
import { APIError } from 'payload'

/* ------------------------------------------------------------------ */
/* Roller                                                              */
/* ------------------------------------------------------------------ */

export type Rol = 'yonetici' | 'editor' | 'yazar'

export const rolu = (user: unknown): Rol | undefined =>
  (user as { rol?: Rol } | null | undefined)?.rol

/** Giriş yapmış herkes */
export const girisYapmis: Access = ({ req }) => Boolean(req.user)

/** Yalnızca yönetici */
export const yonetici: Access = ({ req }) => rolu(req.user) === 'yonetici'

/** Yönetici veya editör */
export const editorVeUstu: Access = ({ req }) => {
  const r = rolu(req.user)
  return r === 'yonetici' || r === 'editor'
}

/** Ziyaretçiler yalnızca yayımlanmış içeriği görür; panel kullanıcıları taslakları da görür */
export const yayindaVeyaGiris: Access = ({ req }) =>
  req.user ? true : { _status: { equals: 'published' } }

/** Yazarlar yalnızca kendi yazılarını düzenler */
export const kendiYazisiVeyaEditor: Access = ({ req }) => {
  if (!req.user) return false
  if (rolu(req.user) === 'yazar') return { yazar: { equals: req.user.id } }
  return true
}

/** Yazar rolündekiler yayımlayamaz, yalnızca taslak kaydeder */
export const yazarYayimlayamaz: CollectionBeforeChangeHook = ({ data, req }) => {
  if (rolu(req.user) === 'yazar' && data?._status === 'published') {
    throw new APIError(
      'Yazar rolündeki kullanıcılar içerik yayımlayamaz. Taslağı kaydedin; bir editör inceleyip yayımlayacak.',
      403,
      null,
      true,
    )
  }
  return data
}

/* ------------------------------------------------------------------ */
/* Yayın kuralları (Site Ayarları > Yayın kuralları)                    */
/* ------------------------------------------------------------------ */

export async function yayinKurallari(req: PayloadRequest) {
  try {
    const ayar = (await req.payload.findGlobal({ slug: 'site-ayarlari', req, depth: 0 })) as {
      yayinKurallari?: {
        rehberHukukcuOnayi?: boolean | null
        kisiKaynakZorunlu?: boolean | null
      }
    }
    return {
      rehberHukukcuOnayi: ayar?.yayinKurallari?.rehberHukukcuOnayi ?? true,
      kisiKaynakZorunlu: ayar?.yayinKurallari?.kisiKaynakZorunlu ?? true,
    }
  } catch {
    return { rehberHukukcuOnayi: true, kisiKaynakZorunlu: true }
  }
}

/* ------------------------------------------------------------------ */
/* Önbellek yenileme: içerik değişince site anında güncellenir          */
/* ------------------------------------------------------------------ */

async function siteyiYenile(req: PayloadRequest) {
  if (req.context?.yenilemeYok) return
  try {
    const { revalidatePath } = await import('next/cache')
    revalidatePath('/', 'layout')
  } catch {
    // Next.js dışında (ör. seed betiği) çalışırken sessizce geç
  }
}

export const yenileSonrasi: CollectionAfterChangeHook = async ({ doc, req }) => {
  await siteyiYenile(req)
  return doc
}

export const yenileSilince: CollectionAfterDeleteHook = async ({ doc, req }) => {
  await siteyiYenile(req)
  return doc
}

/* ------------------------------------------------------------------ */
/* Slug                                                                 */
/* ------------------------------------------------------------------ */

export const slugify = (s: string) =>
  s
    .toLocaleLowerCase('tr')
    .replace(/ç/g, 'c')
    .replace(/ğ/g, 'g')
    .replace(/ı/g, 'i')
    .replace(/ö/g, 'o')
    .replace(/ş/g, 's')
    .replace(/ü/g, 'u')
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

export const slugAlani = (kaynak = 'baslik'): Field => ({
  name: 'slug',
  label: 'Web adresi (slug)',
  type: 'text',
  index: true,
  unique: true,
  admin: {
    position: 'sidebar',
    description: 'Boş bırakırsanız başlıktan otomatik oluşturulur. Örn. hayatimin-en-uzun-gunu',
  },
  hooks: {
    beforeValidate: [
      ({ value, data }) => {
        if (typeof value === 'string' && value.trim()) return slugify(value)
        const k = data?.[kaynak]
        return typeof k === 'string' && k ? slugify(k) : value
      },
    ],
  },
})

/* ------------------------------------------------------------------ */
/* Sitedeki adresler (önizleme ve bağlantılar için)                     */
/* ------------------------------------------------------------------ */

export function siteYolu(koleksiyon: string, doc: Record<string, unknown> | null | undefined): string {
  const slug = (doc?.slug as string) || ''
  switch (koleksiyon) {
    case 'yazilar':
      return doc?.tur === 'gunluk' ? `/gunlukler/${slug}` : `/dusunce/${slug}`
    case 'rehberler':
      return `/aile-rehberi/${slug}`
    case 'kurumlar':
      return `/atlas/${slug}`
    case 'kisiler':
      return `/hafiza/${slug}`
    case 'sayfalar':
      return slug === 'hakkimizda' ? '/hakkimizda' : `/hakkimizda/${slug}`
    case 'kitaplar':
      return `/kaynaklar/kitaplik#${slug}`
    default:
      return '/'
  }
}

export const onizlemeAdresi =
  (koleksiyon: string) =>
  (doc: Record<string, unknown>): string =>
    `/onizleme?yol=${encodeURIComponent(siteYolu(koleksiyon, doc))}`

/** Kaynak listesi için ortak ilişki alanı */
export const kaynaklarAlani = (aciklama?: string): Field => ({
  name: 'kaynaklar',
  label: 'Kaynaklar',
  type: 'relationship',
  relationTo: 'kaynaklar',
  hasMany: true,
  admin: {
    description:
      aciklama ||
      'Bu içerikte dayanılan resmî sayfa, mevzuat, karar veya yayınlar. Listede yoksa “Yeni ekle” ile oluşturun.',
  },
})

/** Notion'dan içe aktarılan kayıtların eşleştirme alanları */
export const notionAlanlari: Field[] = [
  {
    name: 'notionId',
    label: 'Notion sayfası',
    type: 'text',
    index: true,
    admin: {
      position: 'sidebar',
      readOnly: true,
      description: 'Bu kayıt Notion’dan içe aktarıldıysa kaynak sayfanın kimliği.',
      condition: (d) => Boolean(d?.notionId),
    },
  },
  {
    name: 'notionGuncelleme',
    label: 'Notion’daki son düzenleme',
    type: 'date',
    admin: {
      position: 'sidebar',
      readOnly: true,
      date: { pickerAppearance: 'dayAndTime' },
      condition: (d) => Boolean(d?.notionId),
    },
  },
]
