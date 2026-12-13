import { postgresAdapter } from '@payloadcms/db-postgres'
import { vercelBlobStorage } from '@payloadcms/storage-vercel-blob'
import { tr } from '@payloadcms/translations/languages/tr'
import path from 'path'
import { buildConfig } from 'payload'
import sharp from 'sharp'
import { fileURLToPath } from 'url'

import { Hafiza } from './collections/Hafiza.barrel'
import { Kaynaklar, Kitaplar, Sayfalar } from './collections/Kaynaklar'
import { Kullanicilar } from './collections/Kullanicilar'
import { Kurumlar } from './collections/Kurumlar'
import { Medya } from './collections/Medya'
import { Rehberler } from './collections/Rehberler'
import { Yazilar } from './collections/Yazilar'
import { SiteAyarlari } from './globals/SiteAyarlari'
import { zenginMetin } from './lib/editor'
import { notionUcNoktalari } from './lib/notion/ucNoktalar'
import { XPaylasimlari } from './lib/x/alanlar'
import { xUcNoktalari } from './lib/x/ucNoktalar'
import { XBaglantisi } from './globals/XBaglantisi'

/**
 * Çerezle giriş yapılmış panelden gelen POST isteklerini kabul edeceğimiz adresler.
 * Vercel'in kendi alan adları da eklenir; böylece site hangi adresten açılırsa açılsın
 * panelin “Notion’dan içe aktar” gibi işlemleri çalışır.
 */
const adres = (s?: string) => (s ? (s.startsWith('http') ? s : `https://${s}`).replace(/\/+$/, '') : '')
// Alan adının www'li ve www'siz hâli birlikte kabul edilir (panel hangisinden açılırsa açılsın)
const ikizAdres = (a?: string) => {
  if (!a) return undefined
  try {
    const u = new URL(a)
    u.hostname = u.hostname.startsWith('www.') ? u.hostname.slice(4) : `www.${u.hostname}`
    return u.origin
  } catch {
    return undefined
  }
}

const guvenilirAdresler = [
  adres(process.env.NEXT_PUBLIC_SERVER_URL),
  ikizAdres(adres(process.env.NEXT_PUBLIC_SERVER_URL)),
  adres(process.env.VERCEL_PROJECT_PRODUCTION_URL),
  adres(process.env.VERCEL_URL),
  adres(process.env.VERCEL_BRANCH_URL),
  'http://localhost:3000',
].filter((a): a is string => Boolean(a))

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export default buildConfig({
  serverURL: adres(process.env.NEXT_PUBLIC_SERVER_URL),
  csrf: guvenilirAdresler,
  admin: {
    user: Kullanicilar.slug,
    importMap: { baseDir: path.resolve(dirname) },
    dateFormat: 'd MMMM yyyy',
    theme: 'light',
    avatar: 'default',
    meta: {
      titleSuffix: ' — Adalet Defteri Paneli',
      description: 'Adalet Defteri yönetim paneli',
      icons: [{ rel: 'icon', type: 'image/svg+xml', url: '/favicon.svg' }],
    },
    components: {
      graphics: {
        Logo: '/components/admin/Marka#Logo',
        Icon: '/components/admin/Marka#Ikon',
      },
      beforeDashboard: ['/components/admin/Pano#Pano'],
      afterNavLinks: ['/components/admin/NotionAktar#NotionMenuBaglantisi'],
      views: {
        notionAktar: {
          Component: '/components/admin/NotionAktar#NotionAktar',
          path: '/notion',
        },
      },
    },
  },
  i18n: {
    supportedLanguages: { tr },
    fallbackLanguage: 'tr',
  },
  collections: [Yazilar, Sayfalar, Rehberler, Kurumlar, ...Hafiza, Kitaplar, Kaynaklar, Medya, Kullanicilar, XPaylasimlari],
  globals: [SiteAyarlari, XBaglantisi],
  endpoints: [...notionUcNoktalari, ...xUcNoktalari],
  editor: zenginMetin,
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
  db: postgresAdapter({
    pool: { connectionString: process.env.DATABASE_URL || '' },
    migrationDir: path.resolve(dirname, 'migrations'),
  }),
  sharp,
  plugins: [
    vercelBlobStorage({
      enabled: Boolean(process.env.BLOB_READ_WRITE_TOKEN),
      collections: { medya: true },
      token: process.env.BLOB_READ_WRITE_TOKEN || '',
    }),
  ],
})
