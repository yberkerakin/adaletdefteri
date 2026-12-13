import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TYPE "public"."enum_rehberler_kategori" ADD VALUE 'hukuki-sozluk';
  ALTER TYPE "public"."enum_rehberler_kategori" ADD VALUE 'destek';
  ALTER TYPE "public"."enum__rehberler_v_version_kategori" ADD VALUE 'hukuki-sozluk';
  ALTER TYPE "public"."enum__rehberler_v_version_kategori" ADD VALUE 'destek';
  ALTER TYPE "public"."enum_kurumlar_tur" ADD VALUE 'kolluk';
  ALTER TYPE "public"."enum__kurumlar_v_version_tur" ADD VALUE 'kolluk';
  CREATE TABLE "rehberler_sozluk" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"terim" varchar,
  	"aciklama" varchar
  );
  
  CREATE TABLE "_rehberler_v_version_sozluk" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"terim" varchar,
  	"aciklama" varchar,
  	"_uuid" varchar
  );
  
  ALTER TABLE "yazilar" ADD COLUMN "notion_id" varchar;
  ALTER TABLE "yazilar" ADD COLUMN "notion_guncelleme" timestamp(3) with time zone;
  ALTER TABLE "_yazilar_v" ADD COLUMN "version_notion_id" varchar;
  ALTER TABLE "_yazilar_v" ADD COLUMN "version_notion_guncelleme" timestamp(3) with time zone;
  ALTER TABLE "rehberler" ADD COLUMN "surum" varchar;
  ALTER TABLE "rehberler" ADD COLUMN "notion_id" varchar;
  ALTER TABLE "rehberler" ADD COLUMN "notion_guncelleme" timestamp(3) with time zone;
  ALTER TABLE "_rehberler_v" ADD COLUMN "version_surum" varchar;
  ALTER TABLE "_rehberler_v" ADD COLUMN "version_notion_id" varchar;
  ALTER TABLE "_rehberler_v" ADD COLUMN "version_notion_guncelleme" timestamp(3) with time zone;
  ALTER TABLE "site_ayarlari" ADD COLUMN "notion_gunlukler" varchar DEFAULT '42fd5536765481708d4dc0db7bc1ea4c';
  ALTER TABLE "site_ayarlari" ADD COLUMN "notion_rehberler" varchar DEFAULT '42fd5536765481938b9de48a1a5f32c3';
  ALTER TABLE "site_ayarlari" ADD COLUMN "notion_dusunce" varchar DEFAULT '42fd5536765481eaa40ff5c62ffdc452';
  ALTER TABLE "rehberler_sozluk" ADD CONSTRAINT "rehberler_sozluk_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."rehberler"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_rehberler_v_version_sozluk" ADD CONSTRAINT "_rehberler_v_version_sozluk_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_rehberler_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "rehberler_sozluk_order_idx" ON "rehberler_sozluk" USING btree ("_order");
  CREATE INDEX "rehberler_sozluk_parent_id_idx" ON "rehberler_sozluk" USING btree ("_parent_id");
  CREATE INDEX "_rehberler_v_version_sozluk_order_idx" ON "_rehberler_v_version_sozluk" USING btree ("_order");
  CREATE INDEX "_rehberler_v_version_sozluk_parent_id_idx" ON "_rehberler_v_version_sozluk" USING btree ("_parent_id");
  CREATE INDEX "yazilar_notion_id_idx" ON "yazilar" USING btree ("notion_id");
  CREATE INDEX "_yazilar_v_version_version_notion_id_idx" ON "_yazilar_v" USING btree ("version_notion_id");
  CREATE INDEX "rehberler_notion_id_idx" ON "rehberler" USING btree ("notion_id");
  CREATE INDEX "_rehberler_v_version_version_notion_id_idx" ON "_rehberler_v" USING btree ("version_notion_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "rehberler_sozluk" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_rehberler_v_version_sozluk" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "rehberler_sozluk" CASCADE;
  DROP TABLE "_rehberler_v_version_sozluk" CASCADE;
  ALTER TABLE "rehberler" ALTER COLUMN "kategori" SET DATA TYPE text;
  DROP TYPE "public"."enum_rehberler_kategori";
  CREATE TYPE "public"."enum_rehberler_kategori" AS ENUM('ilk-24-saat', 'gozalti-ve-tutuklama', 'avukat-ve-hukuki-surecler', 'ilk-hafta', 'cezaevi-ziyaretleri', 'telefon-egorus-mektup', 'kantin-para-esya', 'aile-hayati', 'dolandiricilik', 'tahliye-ve-sonrasi');
  ALTER TABLE "rehberler" ALTER COLUMN "kategori" SET DATA TYPE "public"."enum_rehberler_kategori" USING "kategori"::"public"."enum_rehberler_kategori";
  ALTER TABLE "_rehberler_v" ALTER COLUMN "version_kategori" SET DATA TYPE text;
  DROP TYPE "public"."enum__rehberler_v_version_kategori";
  CREATE TYPE "public"."enum__rehberler_v_version_kategori" AS ENUM('ilk-24-saat', 'gozalti-ve-tutuklama', 'avukat-ve-hukuki-surecler', 'ilk-hafta', 'cezaevi-ziyaretleri', 'telefon-egorus-mektup', 'kantin-para-esya', 'aile-hayati', 'dolandiricilik', 'tahliye-ve-sonrasi');
  ALTER TABLE "_rehberler_v" ALTER COLUMN "version_kategori" SET DATA TYPE "public"."enum__rehberler_v_version_kategori" USING "version_kategori"::"public"."enum__rehberler_v_version_kategori";
  ALTER TABLE "kurumlar" ALTER COLUMN "tur" SET DATA TYPE text;
  ALTER TABLE "kurumlar" ALTER COLUMN "tur" SET DEFAULT 'kurum'::text;
  DROP TYPE "public"."enum_kurumlar_tur";
  CREATE TYPE "public"."enum_kurumlar_tur" AS ENUM('kampus', 'kurum', 'adliye');
  ALTER TABLE "kurumlar" ALTER COLUMN "tur" SET DEFAULT 'kurum'::"public"."enum_kurumlar_tur";
  ALTER TABLE "kurumlar" ALTER COLUMN "tur" SET DATA TYPE "public"."enum_kurumlar_tur" USING "tur"::"public"."enum_kurumlar_tur";
  ALTER TABLE "_kurumlar_v" ALTER COLUMN "version_tur" SET DATA TYPE text;
  ALTER TABLE "_kurumlar_v" ALTER COLUMN "version_tur" SET DEFAULT 'kurum'::text;
  DROP TYPE "public"."enum__kurumlar_v_version_tur";
  CREATE TYPE "public"."enum__kurumlar_v_version_tur" AS ENUM('kampus', 'kurum', 'adliye');
  ALTER TABLE "_kurumlar_v" ALTER COLUMN "version_tur" SET DEFAULT 'kurum'::"public"."enum__kurumlar_v_version_tur";
  ALTER TABLE "_kurumlar_v" ALTER COLUMN "version_tur" SET DATA TYPE "public"."enum__kurumlar_v_version_tur" USING "version_tur"::"public"."enum__kurumlar_v_version_tur";
  DROP INDEX "yazilar_notion_id_idx";
  DROP INDEX "_yazilar_v_version_version_notion_id_idx";
  DROP INDEX "rehberler_notion_id_idx";
  DROP INDEX "_rehberler_v_version_version_notion_id_idx";
  ALTER TABLE "yazilar" DROP COLUMN "notion_id";
  ALTER TABLE "yazilar" DROP COLUMN "notion_guncelleme";
  ALTER TABLE "_yazilar_v" DROP COLUMN "version_notion_id";
  ALTER TABLE "_yazilar_v" DROP COLUMN "version_notion_guncelleme";
  ALTER TABLE "rehberler" DROP COLUMN "surum";
  ALTER TABLE "rehberler" DROP COLUMN "notion_id";
  ALTER TABLE "rehberler" DROP COLUMN "notion_guncelleme";
  ALTER TABLE "_rehberler_v" DROP COLUMN "version_surum";
  ALTER TABLE "_rehberler_v" DROP COLUMN "version_notion_id";
  ALTER TABLE "_rehberler_v" DROP COLUMN "version_notion_guncelleme";
  ALTER TABLE "site_ayarlari" DROP COLUMN "notion_gunlukler";
  ALTER TABLE "site_ayarlari" DROP COLUMN "notion_rehberler";
  ALTER TABLE "site_ayarlari" DROP COLUMN "notion_dusunce";`)
}
