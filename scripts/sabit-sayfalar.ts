/** Sabit sayfaları (yoksa) oluşturur. Çalıştırma: DATABASE_URL=... pnpm payload run scripts/sabit-sayfalar.ts */
import { getPayload } from 'payload'
import config from '@payload-config'

import { sabitSayfalar } from '../src/seed/sabitSayfalar'

const payload = await getPayload({ config })
for (const s of sabitSayfalar) {
  const { totalDocs } = await payload.count({ collection: 'sayfalar', where: { slug: { equals: s.slug } } })
  if (totalDocs) continue
  await payload.create({ collection: 'sayfalar', data: { ...s, _status: 'published' } as never, context: { yenilemeYok: true }, overrideAccess: true })
}
console.log('TAMAM')
process.exit(0)
