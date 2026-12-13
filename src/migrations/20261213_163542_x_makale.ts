import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_x_paylasimlari_koleksiyon" AS ENUM('yazilar', 'kisiler');
  CREATE TYPE "public"."enum_x_paylasimlari_durum" AS ENUM('yayimlandi', 'hata');
  CREATE TABLE "x_paylasimlari" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"baslik" varchar,
  	"koleksiyon" "enum_x_paylasimlari_koleksiyon",
  	"kayit_id" numeric,
  	"durum" "enum_x_paylasimlari_durum",
  	"baglanti" varchar,
  	"makale_id" varchar,
  	"gonderi_id" varchar,
  	"hata" varchar,
  	"onaylayan" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "x_baglantisi" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"kullanici_adi" varchar,
  	"kullanici_id" varchar,
  	"erisim" varchar,
  	"yenileme" varchar,
  	"son_kullanma" timestamp(3) with time zone,
  	"baglanma_tarihi" timestamp(3) with time zone,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "x_paylasimlari_id" integer;
  CREATE INDEX "x_paylasimlari_kayit_id_idx" ON "x_paylasimlari" USING btree ("kayit_id");
  CREATE INDEX "x_paylasimlari_updated_at_idx" ON "x_paylasimlari" USING btree ("updated_at");
  CREATE INDEX "x_paylasimlari_created_at_idx" ON "x_paylasimlari" USING btree ("created_at");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_x_paylasimlari_fk" FOREIGN KEY ("x_paylasimlari_id") REFERENCES "public"."x_paylasimlari"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_x_paylasimlari_id_idx" ON "payload_locked_documents_rels" USING btree ("x_paylasimlari_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "x_paylasimlari" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "x_baglantisi" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "x_paylasimlari" CASCADE;
  DROP TABLE "x_baglantisi" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_x_paylasimlari_fk";
  
  DROP INDEX "payload_locked_documents_rels_x_paylasimlari_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "x_paylasimlari_id";
  DROP TYPE "public"."enum_x_paylasimlari_koleksiyon";
  DROP TYPE "public"."enum_x_paylasimlari_durum";`)
}
