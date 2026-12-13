import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "kurumlar" ADD COLUMN "tarihce" varchar;
  ALTER TABLE "_kurumlar_v" ADD COLUMN "version_tarihce" varchar;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "kurumlar" DROP COLUMN "tarihce";
  ALTER TABLE "_kurumlar_v" DROP COLUMN "version_tarihce";`)
}
