import type { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-postgres'

import { sabitSayfalar } from '../seed/sabitSayfalar'

/** Veri göçü: Notion'daki Hakkımızda, Yayın İlkeleri ve İletişim metinlerini (yoksa) yayımlar. */
export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  for (const s of sabitSayfalar) {
    const { totalDocs } = await payload.count({ collection: 'sayfalar', where: { slug: { equals: s.slug } }, req })
    if (totalDocs) continue
    await payload.create({
      collection: 'sayfalar',
      data: { ...s, _status: 'published' } as never,
      context: { yenilemeYok: true },
      overrideAccess: true,
      req,
    })
  }
}

export async function down({ payload, req }: MigrateDownArgs): Promise<void> {
  await payload.delete({
    collection: 'sayfalar',
    where: { slug: { in: sabitSayfalar.map((s) => s.slug) } },
    overrideAccess: true,
    req,
  })
}
