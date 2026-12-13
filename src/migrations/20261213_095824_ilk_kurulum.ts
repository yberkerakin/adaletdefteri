import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_yazilar_tur" AS ENUM('gunluk', 'deneme', 'hikaye', 'manifesto');
  CREATE TYPE "public"."enum_yazilar_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__yazilar_v_version_tur" AS ENUM('gunluk', 'deneme', 'hikaye', 'manifesto');
  CREATE TYPE "public"."enum__yazilar_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_sayfalar_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__sayfalar_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_rehberler_hukukcu_incelemesi_durum" AS ENUM('bekliyor', 'duzeltme', 'onaylandi');
  CREATE TYPE "public"."enum_rehberler_kategori" AS ENUM('ilk-24-saat', 'gozalti-ve-tutuklama', 'avukat-ve-hukuki-surecler', 'ilk-hafta', 'cezaevi-ziyaretleri', 'telefon-egorus-mektup', 'kantin-para-esya', 'aile-hayati', 'dolandiricilik', 'tahliye-ve-sonrasi');
  CREATE TYPE "public"."enum_rehberler_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__rehberler_v_version_hukukcu_incelemesi_durum" AS ENUM('bekliyor', 'duzeltme', 'onaylandi');
  CREATE TYPE "public"."enum__rehberler_v_version_kategori" AS ENUM('ilk-24-saat', 'gozalti-ve-tutuklama', 'avukat-ve-hukuki-surecler', 'ilk-hafta', 'cezaevi-ziyaretleri', 'telefon-egorus-mektup', 'kantin-para-esya', 'aile-hayati', 'dolandiricilik', 'tahliye-ve-sonrasi');
  CREATE TYPE "public"."enum__rehberler_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_kurumlar_dogrulama_durum" AS ENUM('dogrulanmadi', 'kismen', 'dogrulandi');
  CREATE TYPE "public"."enum_kurumlar_tur" AS ENUM('kampus', 'kurum', 'adliye');
  CREATE TYPE "public"."enum_kurumlar_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__kurumlar_v_version_dogrulama_durum" AS ENUM('dogrulanmadi', 'kismen', 'dogrulandi');
  CREATE TYPE "public"."enum__kurumlar_v_version_tur" AS ENUM('kampus', 'kurum', 'adliye');
  CREATE TYPE "public"."enum__kurumlar_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_kisiler_sure_kesinligi" AS ENUM('kesin', 'yaklasik', 'dogrulanacak');
  CREATE TYPE "public"."enum_kisiler_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__kisiler_v_version_sure_kesinligi" AS ENUM('kesin', 'yaklasik', 'dogrulanacak');
  CREATE TYPE "public"."enum__kisiler_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_davalar_hukuki_sonuc" AS ENUM('suruyor', 'mahkumiyet', 'beraat', 'dusme', 'af', 'hak-ihlali', 'diger');
  CREATE TYPE "public"."enum_davalar_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__davalar_v_version_hukuki_sonuc" AS ENUM('suruyor', 'mahkumiyet', 'beraat', 'dusme', 'af', 'hak-ihlali', 'diger');
  CREATE TYPE "public"."enum__davalar_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_mahpusluk_donemleri_statu" AS ENUM('gozalti', 'tutukluluk', 'hukumluluk', 'surgun', 'ev-hapsi', 'yurt-disi');
  CREATE TYPE "public"."enum_mahpusluk_donemleri_kesinlik" AS ENUM('kesin', 'yaklasik', 'belirsiz');
  CREATE TYPE "public"."enum_mahpusluk_donemleri_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__mahpusluk_donemleri_v_version_statu" AS ENUM('gozalti', 'tutukluluk', 'hukumluluk', 'surgun', 'ev-hapsi', 'yurt-disi');
  CREATE TYPE "public"."enum__mahpusluk_donemleri_v_version_kesinlik" AS ENUM('kesin', 'yaklasik', 'belirsiz');
  CREATE TYPE "public"."enum__mahpusluk_donemleri_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_kitaplar_durum" AS ENUM('oneri', 'okunuyor', 'okundu');
  CREATE TYPE "public"."enum_kitaplar_kapak_rengi" AS ENUM('bordo', 'murekkep', 'tas');
  CREATE TYPE "public"."enum_kitaplar_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__kitaplar_v_version_durum" AS ENUM('oneri', 'okunuyor', 'okundu');
  CREATE TYPE "public"."enum__kitaplar_v_version_kapak_rengi" AS ENUM('bordo', 'murekkep', 'tas');
  CREATE TYPE "public"."enum__kitaplar_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_kaynaklar_tur" AS ENUM('resmi', 'mevzuat', 'karar', 'akademik', 'basin', 'kitap', 'arsiv', 'stk');
  CREATE TYPE "public"."enum_kullanicilar_rol" AS ENUM('yonetici', 'editor', 'yazar');
  CREATE TYPE "public"."enum_payload_jobs_log_task_slug" AS ENUM('inline', 'schedulePublish');
  CREATE TYPE "public"."enum_payload_jobs_log_state" AS ENUM('failed', 'succeeded');
  CREATE TYPE "public"."enum_payload_jobs_task_slug" AS ENUM('inline', 'schedulePublish');
  CREATE TABLE "yazilar" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"baslik" varchar,
  	"ozet" varchar,
  	"icerik" jsonb,
  	"kapak_id" integer,
  	"editor_notu" varchar,
  	"ozel_notlar" varchar,
  	"kontroller_mahremiyet" boolean,
  	"kontroller_kronoloji" boolean,
  	"kontroller_hukuk" boolean,
  	"slug" varchar,
  	"tur" "enum_yazilar_tur" DEFAULT 'gunluk',
  	"dizi" varchar DEFAULT 'Dışarıda Kalanlar',
  	"sira" numeric,
  	"gun" numeric,
  	"yayin_tarihi" timestamp(3) with time zone,
  	"okuma_suresi" numeric,
  	"yazar_id" integer,
  	"one_cikan" boolean,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_yazilar_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "yazilar_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"rehberler_id" integer,
  	"kurumlar_id" integer,
  	"kitaplar_id" integer,
  	"kaynaklar_id" integer
  );
  
  CREATE TABLE "_yazilar_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_baslik" varchar,
  	"version_ozet" varchar,
  	"version_icerik" jsonb,
  	"version_kapak_id" integer,
  	"version_editor_notu" varchar,
  	"version_ozel_notlar" varchar,
  	"version_kontroller_mahremiyet" boolean,
  	"version_kontroller_kronoloji" boolean,
  	"version_kontroller_hukuk" boolean,
  	"version_slug" varchar,
  	"version_tur" "enum__yazilar_v_version_tur" DEFAULT 'gunluk',
  	"version_dizi" varchar DEFAULT 'Dışarıda Kalanlar',
  	"version_sira" numeric,
  	"version_gun" numeric,
  	"version_yayin_tarihi" timestamp(3) with time zone,
  	"version_okuma_suresi" numeric,
  	"version_yazar_id" integer,
  	"version_one_cikan" boolean,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__yazilar_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean,
  	"autosave" boolean
  );
  
  CREATE TABLE "_yazilar_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"rehberler_id" integer,
  	"kurumlar_id" integer,
  	"kitaplar_id" integer,
  	"kaynaklar_id" integer
  );
  
  CREATE TABLE "sayfalar" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"baslik" varchar,
  	"spot" varchar,
  	"icerik" jsonb,
  	"slug" varchar,
  	"sira" numeric,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_sayfalar_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "_sayfalar_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_baslik" varchar,
  	"version_spot" varchar,
  	"version_icerik" jsonb,
  	"version_slug" varchar,
  	"version_sira" numeric,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__sayfalar_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "rehberler_kontrol_listesi" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"madde" varchar
  );
  
  CREATE TABLE "rehberler_adimlar" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"baslik" varchar,
  	"aciklama" varchar,
  	"dayanak" varchar
  );
  
  CREATE TABLE "rehberler_aile_deneyimleri" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"metin" varchar,
  	"kaynak_yazi_id" integer
  );
  
  CREATE TABLE "rehberler_sik_hatalar" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"metin" varchar
  );
  
  CREATE TABLE "rehberler" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"kod" varchar,
  	"baslik" varchar,
  	"ne_zaman" varchar,
  	"icerik" jsonb,
  	"hukukcu_incelemesi_durum" "enum_rehberler_hukukcu_incelemesi_durum" DEFAULT 'bekliyor',
  	"hukukcu_incelemesi_inceleyen" varchar,
  	"hukukcu_incelemesi_tarih" timestamp(3) with time zone,
  	"hukukcu_incelemesi_not" varchar,
  	"son_dogrulama" timestamp(3) with time zone,
  	"slug" varchar,
  	"kategori" "enum_rehberler_kategori",
  	"ozet" varchar,
  	"okuma_suresi" numeric,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_rehberler_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "rehberler_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"kaynaklar_id" integer,
  	"rehberler_id" integer,
  	"yazilar_id" integer
  );
  
  CREATE TABLE "_rehberler_v_version_kontrol_listesi" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"madde" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_rehberler_v_version_adimlar" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"baslik" varchar,
  	"aciklama" varchar,
  	"dayanak" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_rehberler_v_version_aile_deneyimleri" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"metin" varchar,
  	"kaynak_yazi_id" integer,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_rehberler_v_version_sik_hatalar" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"metin" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_rehberler_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_kod" varchar,
  	"version_baslik" varchar,
  	"version_ne_zaman" varchar,
  	"version_icerik" jsonb,
  	"version_hukukcu_incelemesi_durum" "enum__rehberler_v_version_hukukcu_incelemesi_durum" DEFAULT 'bekliyor',
  	"version_hukukcu_incelemesi_inceleyen" varchar,
  	"version_hukukcu_incelemesi_tarih" timestamp(3) with time zone,
  	"version_hukukcu_incelemesi_not" varchar,
  	"version_son_dogrulama" timestamp(3) with time zone,
  	"version_slug" varchar,
  	"version_kategori" "enum__rehberler_v_version_kategori",
  	"version_ozet" varchar,
  	"version_okuma_suresi" numeric,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__rehberler_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean,
  	"autosave" boolean
  );
  
  CREATE TABLE "_rehberler_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"kaynaklar_id" integer,
  	"rehberler_id" integer,
  	"yazilar_id" integer
  );
  
  CREATE TABLE "kurumlar_aile_deneyimleri" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"metin" varchar,
  	"tarih" timestamp(3) with time zone,
  	"kaynak_yazi_id" integer,
  	"editor_kontrolu" boolean
  );
  
  CREATE TABLE "kurumlar" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"ad" varchar,
  	"kisa_ad" varchar,
  	"il" varchar,
  	"ilce" varchar,
  	"adres" varchar,
  	"enlem" numeric,
  	"boylam" numeric,
  	"resmi_site" varchar,
  	"telefon" varchar,
  	"toplu_tasima" varchar,
  	"ozel_arac" varchar,
  	"erisilebilirlik" varchar,
  	"ziyaret" varchar,
  	"ziyaret_saatleri" varchar,
  	"kantin" varchar,
  	"esya" varchar,
  	"telefon_egorus" varchar,
  	"mektup" varchar,
  	"cevre" varchar,
  	"dogrulama_durum" "enum_kurumlar_dogrulama_durum" DEFAULT 'dogrulanmadi',
  	"dogrulama_son_kontrol" timestamp(3) with time zone,
  	"dogrulama_tekrar_kontrol" timestamp(3) with time zone,
  	"slug" varchar,
  	"tur" "enum_kurumlar_tur" DEFAULT 'kurum',
  	"kampus_id" integer,
  	"kurum_tipi" varchar,
  	"one_cikan" boolean,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_kurumlar_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "kurumlar_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"kaynaklar_id" integer
  );
  
  CREATE TABLE "_kurumlar_v_version_aile_deneyimleri" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"metin" varchar,
  	"tarih" timestamp(3) with time zone,
  	"kaynak_yazi_id" integer,
  	"editor_kontrolu" boolean,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_kurumlar_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_ad" varchar,
  	"version_kisa_ad" varchar,
  	"version_il" varchar,
  	"version_ilce" varchar,
  	"version_adres" varchar,
  	"version_enlem" numeric,
  	"version_boylam" numeric,
  	"version_resmi_site" varchar,
  	"version_telefon" varchar,
  	"version_toplu_tasima" varchar,
  	"version_ozel_arac" varchar,
  	"version_erisilebilirlik" varchar,
  	"version_ziyaret" varchar,
  	"version_ziyaret_saatleri" varchar,
  	"version_kantin" varchar,
  	"version_esya" varchar,
  	"version_telefon_egorus" varchar,
  	"version_mektup" varchar,
  	"version_cevre" varchar,
  	"version_dogrulama_durum" "enum__kurumlar_v_version_dogrulama_durum" DEFAULT 'dogrulanmadi',
  	"version_dogrulama_son_kontrol" timestamp(3) with time zone,
  	"version_dogrulama_tekrar_kontrol" timestamp(3) with time zone,
  	"version_slug" varchar,
  	"version_tur" "enum__kurumlar_v_version_tur" DEFAULT 'kurum',
  	"version_kampus_id" integer,
  	"version_kurum_tipi" varchar,
  	"version_one_cikan" boolean,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__kurumlar_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "_kurumlar_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"kaynaklar_id" integer
  );
  
  CREATE TABLE "kisiler" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"ad" varchar,
  	"kisa_tanim" varchar,
  	"yasam_araligi" varchar,
  	"portre_id" integer,
  	"biyografi" jsonb,
  	"eserler" varchar,
  	"tahliye_sonrasi" varchar,
  	"toplam_sure" varchar,
  	"sure_kesinligi" "enum_kisiler_sure_kesinligi" DEFAULT 'dogrulanacak',
  	"slug" varchar,
  	"one_cikan" boolean,
  	"dosya" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_kisiler_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "kisiler_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"davalar_id" integer,
  	"kaynaklar_id" integer
  );
  
  CREATE TABLE "_kisiler_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_ad" varchar,
  	"version_kisa_tanim" varchar,
  	"version_yasam_araligi" varchar,
  	"version_portre_id" integer,
  	"version_biyografi" jsonb,
  	"version_eserler" varchar,
  	"version_tahliye_sonrasi" varchar,
  	"version_toplam_sure" varchar,
  	"version_sure_kesinligi" "enum__kisiler_v_version_sure_kesinligi" DEFAULT 'dogrulanacak',
  	"version_slug" varchar,
  	"version_one_cikan" boolean,
  	"version_dosya" varchar,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__kisiler_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "_kisiler_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"davalar_id" integer,
  	"kaynaklar_id" integer
  );
  
  CREATE TABLE "davalar" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"ad" varchar,
  	"tarihler" varchar,
  	"suclamalar" varchar,
  	"hukuki_sonuc" "enum_davalar_hukuki_sonuc",
  	"aciklama" jsonb,
  	"slug" varchar,
  	"guncellik" timestamp(3) with time zone,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_davalar_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "davalar_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"kisiler_id" integer,
  	"kaynaklar_id" integer
  );
  
  CREATE TABLE "_davalar_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_ad" varchar,
  	"version_tarihler" varchar,
  	"version_suclamalar" varchar,
  	"version_hukuki_sonuc" "enum__davalar_v_version_hukuki_sonuc",
  	"version_aciklama" jsonb,
  	"version_slug" varchar,
  	"version_guncellik" timestamp(3) with time zone,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__davalar_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "_davalar_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"kisiler_id" integer,
  	"kaynaklar_id" integer
  );
  
  CREATE TABLE "mahpusluk_donemleri" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"kisi_id" integer,
  	"statu" "enum_mahpusluk_donemleri_statu",
  	"baslangic" varchar,
  	"bitis" varchar,
  	"kesinlik" "enum_mahpusluk_donemleri_kesinlik" DEFAULT 'yaklasik',
  	"sure_gun" numeric,
  	"yer" varchar,
  	"kurum_id" integer,
  	"dava_id" integer,
  	"etiket" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_mahpusluk_donemleri_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "mahpusluk_donemleri_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"kaynaklar_id" integer
  );
  
  CREATE TABLE "_mahpusluk_donemleri_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_kisi_id" integer,
  	"version_statu" "enum__mahpusluk_donemleri_v_version_statu",
  	"version_baslangic" varchar,
  	"version_bitis" varchar,
  	"version_kesinlik" "enum__mahpusluk_donemleri_v_version_kesinlik" DEFAULT 'yaklasik',
  	"version_sure_gun" numeric,
  	"version_yer" varchar,
  	"version_kurum_id" integer,
  	"version_dava_id" integer,
  	"version_etiket" varchar,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__mahpusluk_donemleri_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "_mahpusluk_donemleri_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"kaynaklar_id" integer
  );
  
  CREATE TABLE "kitaplar" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"eser" varchar,
  	"yazar" varchar,
  	"yayin_bilgisi" varchar,
  	"durum" "enum_kitaplar_durum" DEFAULT 'oneri',
  	"okuma_tarihi" timestamp(3) with time zone,
  	"neden" varchar,
  	"degerlendirme" jsonb,
  	"slug" varchar,
  	"kapak_id" integer,
  	"kapak_rengi" "enum_kitaplar_kapak_rengi" DEFAULT 'bordo',
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_kitaplar_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "kitaplar_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"yazilar_id" integer
  );
  
  CREATE TABLE "_kitaplar_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_eser" varchar,
  	"version_yazar" varchar,
  	"version_yayin_bilgisi" varchar,
  	"version_durum" "enum__kitaplar_v_version_durum" DEFAULT 'oneri',
  	"version_okuma_tarihi" timestamp(3) with time zone,
  	"version_neden" varchar,
  	"version_degerlendirme" jsonb,
  	"version_slug" varchar,
  	"version_kapak_id" integer,
  	"version_kapak_rengi" "enum__kitaplar_v_version_kapak_rengi" DEFAULT 'bordo',
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__kitaplar_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "_kitaplar_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"yazilar_id" integer
  );
  
  CREATE TABLE "kaynaklar" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"baslik" varchar NOT NULL,
  	"yayimlayan" varchar,
  	"tur" "enum_kaynaklar_tur" DEFAULT 'resmi',
  	"url" varchar,
  	"aciklama" varchar,
  	"belge_tarihi" timestamp(3) with time zone,
  	"erisim_tarihi" timestamp(3) with time zone,
  	"belge_id" integer,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "medya" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"alt" varchar NOT NULL,
  	"altyazi" varchar,
  	"telif" varchar,
  	"temsili" boolean DEFAULT false,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"url" varchar,
  	"thumbnail_u_r_l" varchar,
  	"filename" varchar,
  	"mime_type" varchar,
  	"filesize" numeric,
  	"width" numeric,
  	"height" numeric,
  	"focal_x" numeric,
  	"focal_y" numeric,
  	"sizes_kucuk_url" varchar,
  	"sizes_kucuk_width" numeric,
  	"sizes_kucuk_height" numeric,
  	"sizes_kucuk_mime_type" varchar,
  	"sizes_kucuk_filesize" numeric,
  	"sizes_kucuk_filename" varchar,
  	"sizes_orta_url" varchar,
  	"sizes_orta_width" numeric,
  	"sizes_orta_height" numeric,
  	"sizes_orta_mime_type" varchar,
  	"sizes_orta_filesize" numeric,
  	"sizes_orta_filename" varchar,
  	"sizes_genis_url" varchar,
  	"sizes_genis_width" numeric,
  	"sizes_genis_height" numeric,
  	"sizes_genis_mime_type" varchar,
  	"sizes_genis_filesize" numeric,
  	"sizes_genis_filename" varchar
  );
  
  CREATE TABLE "kullanicilar_sessions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"created_at" timestamp(3) with time zone,
  	"expires_at" timestamp(3) with time zone NOT NULL
  );
  
  CREATE TABLE "kullanicilar" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"ad" varchar NOT NULL,
  	"rol" "enum_kullanicilar_rol" DEFAULT 'yazar' NOT NULL,
  	"imza" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"email" varchar NOT NULL,
  	"reset_password_token" varchar,
  	"reset_password_expiration" timestamp(3) with time zone,
  	"salt" varchar,
  	"hash" varchar,
  	"reset_password_requested_at" timestamp(3) with time zone,
  	"login_attempts" numeric DEFAULT 0,
  	"lock_until" timestamp(3) with time zone
  );
  
  CREATE TABLE "payload_kv" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar NOT NULL,
  	"data" jsonb NOT NULL
  );
  
  CREATE TABLE "payload_jobs_log" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"executed_at" timestamp(3) with time zone NOT NULL,
  	"completed_at" timestamp(3) with time zone NOT NULL,
  	"task_slug" "enum_payload_jobs_log_task_slug" NOT NULL,
  	"task_i_d" varchar NOT NULL,
  	"input" jsonb,
  	"output" jsonb,
  	"state" "enum_payload_jobs_log_state" NOT NULL,
  	"error" jsonb
  );
  
  CREATE TABLE "payload_jobs" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"input" jsonb,
  	"completed_at" timestamp(3) with time zone,
  	"total_tried" numeric DEFAULT 0,
  	"has_error" boolean DEFAULT false,
  	"error" jsonb,
  	"task_slug" "enum_payload_jobs_task_slug",
  	"queue" varchar DEFAULT 'default',
  	"wait_until" timestamp(3) with time zone,
  	"processing" boolean DEFAULT false,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_locked_documents" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"global_slug" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_locked_documents_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"yazilar_id" integer,
  	"sayfalar_id" integer,
  	"rehberler_id" integer,
  	"kurumlar_id" integer,
  	"kisiler_id" integer,
  	"davalar_id" integer,
  	"mahpusluk_donemleri_id" integer,
  	"kitaplar_id" integer,
  	"kaynaklar_id" integer,
  	"medya_id" integer,
  	"kullanicilar_id" integer
  );
  
  CREATE TABLE "payload_preferences" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar,
  	"value" jsonb,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_preferences_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"kullanicilar_id" integer
  );
  
  CREATE TABLE "payload_migrations" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"batch" numeric,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "site_ayarlari" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"slogan" varchar DEFAULT 'Her hükmün üzerinde zamanın hükmü vardır.',
  	"ilke_alintisi" varchar DEFAULT 'Kimsenin suçunu aklamak için değil, herkesin adil yargılanma hakkını savunmak için buradayız.',
  	"alt_bilgi_alintisi" varchar DEFAULT 'Adalet yalnızca bizim gibi düşünenler için talep edildiğinde, adalet olmaktan çıkar.',
  	"alt_bilgi_metni" varchar DEFAULT 'Bağımsız, ücretsiz, reklamsız ve üyelik gerektirmeyen bir dijital yayın. Hukuk bürosu, haber portalı veya siyasi hareket değildir.',
  	"bant_baslik" varchar DEFAULT 'Yakınınız mı gözaltına alındı veya tutuklandı?',
  	"bant_metin" varchar DEFAULT 'İlk saatlerde ne yapacağınızı, avukata nasıl ulaşacağınızı ve yakınınızın bulunduğu kurumu adım adım anlatan pratik rehberler.',
  	"ilk24_rehber_id" integer,
  	"hafiza_baslik" varchar DEFAULT 'İki Ayrı Dünya, Aynı Dört Duvar',
  	"hafiza_metin" varchar DEFAULT 'Farklı dünya görüşlerinden kişiler aynı araştırma disipliniyle ele alınır. Arşivde yer almak, düşüncelerin veya eylemlerin desteklendiği anlamına gelmez.',
  	"yayin_kurallari_rehber_hukukcu_onayi" boolean DEFAULT true,
  	"yayin_kurallari_kisi_kaynak_zorunlu" boolean DEFAULT true,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  ALTER TABLE "yazilar" ADD CONSTRAINT "yazilar_kapak_id_medya_id_fk" FOREIGN KEY ("kapak_id") REFERENCES "public"."medya"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "yazilar" ADD CONSTRAINT "yazilar_yazar_id_kullanicilar_id_fk" FOREIGN KEY ("yazar_id") REFERENCES "public"."kullanicilar"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "yazilar_rels" ADD CONSTRAINT "yazilar_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."yazilar"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "yazilar_rels" ADD CONSTRAINT "yazilar_rels_rehberler_fk" FOREIGN KEY ("rehberler_id") REFERENCES "public"."rehberler"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "yazilar_rels" ADD CONSTRAINT "yazilar_rels_kurumlar_fk" FOREIGN KEY ("kurumlar_id") REFERENCES "public"."kurumlar"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "yazilar_rels" ADD CONSTRAINT "yazilar_rels_kitaplar_fk" FOREIGN KEY ("kitaplar_id") REFERENCES "public"."kitaplar"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "yazilar_rels" ADD CONSTRAINT "yazilar_rels_kaynaklar_fk" FOREIGN KEY ("kaynaklar_id") REFERENCES "public"."kaynaklar"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_yazilar_v" ADD CONSTRAINT "_yazilar_v_parent_id_yazilar_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."yazilar"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_yazilar_v" ADD CONSTRAINT "_yazilar_v_version_kapak_id_medya_id_fk" FOREIGN KEY ("version_kapak_id") REFERENCES "public"."medya"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_yazilar_v" ADD CONSTRAINT "_yazilar_v_version_yazar_id_kullanicilar_id_fk" FOREIGN KEY ("version_yazar_id") REFERENCES "public"."kullanicilar"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_yazilar_v_rels" ADD CONSTRAINT "_yazilar_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_yazilar_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_yazilar_v_rels" ADD CONSTRAINT "_yazilar_v_rels_rehberler_fk" FOREIGN KEY ("rehberler_id") REFERENCES "public"."rehberler"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_yazilar_v_rels" ADD CONSTRAINT "_yazilar_v_rels_kurumlar_fk" FOREIGN KEY ("kurumlar_id") REFERENCES "public"."kurumlar"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_yazilar_v_rels" ADD CONSTRAINT "_yazilar_v_rels_kitaplar_fk" FOREIGN KEY ("kitaplar_id") REFERENCES "public"."kitaplar"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_yazilar_v_rels" ADD CONSTRAINT "_yazilar_v_rels_kaynaklar_fk" FOREIGN KEY ("kaynaklar_id") REFERENCES "public"."kaynaklar"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_sayfalar_v" ADD CONSTRAINT "_sayfalar_v_parent_id_sayfalar_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."sayfalar"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "rehberler_kontrol_listesi" ADD CONSTRAINT "rehberler_kontrol_listesi_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."rehberler"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "rehberler_adimlar" ADD CONSTRAINT "rehberler_adimlar_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."rehberler"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "rehberler_aile_deneyimleri" ADD CONSTRAINT "rehberler_aile_deneyimleri_kaynak_yazi_id_yazilar_id_fk" FOREIGN KEY ("kaynak_yazi_id") REFERENCES "public"."yazilar"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "rehberler_aile_deneyimleri" ADD CONSTRAINT "rehberler_aile_deneyimleri_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."rehberler"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "rehberler_sik_hatalar" ADD CONSTRAINT "rehberler_sik_hatalar_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."rehberler"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "rehberler_rels" ADD CONSTRAINT "rehberler_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."rehberler"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "rehberler_rels" ADD CONSTRAINT "rehberler_rels_kaynaklar_fk" FOREIGN KEY ("kaynaklar_id") REFERENCES "public"."kaynaklar"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "rehberler_rels" ADD CONSTRAINT "rehberler_rels_rehberler_fk" FOREIGN KEY ("rehberler_id") REFERENCES "public"."rehberler"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "rehberler_rels" ADD CONSTRAINT "rehberler_rels_yazilar_fk" FOREIGN KEY ("yazilar_id") REFERENCES "public"."yazilar"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_rehberler_v_version_kontrol_listesi" ADD CONSTRAINT "_rehberler_v_version_kontrol_listesi_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_rehberler_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_rehberler_v_version_adimlar" ADD CONSTRAINT "_rehberler_v_version_adimlar_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_rehberler_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_rehberler_v_version_aile_deneyimleri" ADD CONSTRAINT "_rehberler_v_version_aile_deneyimleri_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_rehberler_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_rehberler_v_version_aile_deneyimleri" ADD CONSTRAINT "_rehberler_v_version_aile_deneyimleri_kaynak_yazi_i_c1c0b516_fk" FOREIGN KEY ("kaynak_yazi_id") REFERENCES "public"."yazilar"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_rehberler_v_version_sik_hatalar" ADD CONSTRAINT "_rehberler_v_version_sik_hatalar_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_rehberler_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_rehberler_v" ADD CONSTRAINT "_rehberler_v_parent_id_rehberler_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."rehberler"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_rehberler_v_rels" ADD CONSTRAINT "_rehberler_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_rehberler_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_rehberler_v_rels" ADD CONSTRAINT "_rehberler_v_rels_kaynaklar_fk" FOREIGN KEY ("kaynaklar_id") REFERENCES "public"."kaynaklar"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_rehberler_v_rels" ADD CONSTRAINT "_rehberler_v_rels_rehberler_fk" FOREIGN KEY ("rehberler_id") REFERENCES "public"."rehberler"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_rehberler_v_rels" ADD CONSTRAINT "_rehberler_v_rels_yazilar_fk" FOREIGN KEY ("yazilar_id") REFERENCES "public"."yazilar"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "kurumlar_aile_deneyimleri" ADD CONSTRAINT "kurumlar_aile_deneyimleri_kaynak_yazi_id_yazilar_id_fk" FOREIGN KEY ("kaynak_yazi_id") REFERENCES "public"."yazilar"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "kurumlar_aile_deneyimleri" ADD CONSTRAINT "kurumlar_aile_deneyimleri_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."kurumlar"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "kurumlar" ADD CONSTRAINT "kurumlar_kampus_id_kurumlar_id_fk" FOREIGN KEY ("kampus_id") REFERENCES "public"."kurumlar"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "kurumlar_rels" ADD CONSTRAINT "kurumlar_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."kurumlar"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "kurumlar_rels" ADD CONSTRAINT "kurumlar_rels_kaynaklar_fk" FOREIGN KEY ("kaynaklar_id") REFERENCES "public"."kaynaklar"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_kurumlar_v_version_aile_deneyimleri" ADD CONSTRAINT "_kurumlar_v_version_aile_deneyimleri_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_kurumlar_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_kurumlar_v_version_aile_deneyimleri" ADD CONSTRAINT "_kurumlar_v_version_aile_deneyimleri_kaynak_yazi_id_b0f063e2_fk" FOREIGN KEY ("kaynak_yazi_id") REFERENCES "public"."yazilar"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_kurumlar_v" ADD CONSTRAINT "_kurumlar_v_parent_id_kurumlar_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."kurumlar"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_kurumlar_v" ADD CONSTRAINT "_kurumlar_v_version_kampus_id_kurumlar_id_fk" FOREIGN KEY ("version_kampus_id") REFERENCES "public"."kurumlar"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_kurumlar_v_rels" ADD CONSTRAINT "_kurumlar_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_kurumlar_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_kurumlar_v_rels" ADD CONSTRAINT "_kurumlar_v_rels_kaynaklar_fk" FOREIGN KEY ("kaynaklar_id") REFERENCES "public"."kaynaklar"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "kisiler" ADD CONSTRAINT "kisiler_portre_id_medya_id_fk" FOREIGN KEY ("portre_id") REFERENCES "public"."medya"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "kisiler_rels" ADD CONSTRAINT "kisiler_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."kisiler"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "kisiler_rels" ADD CONSTRAINT "kisiler_rels_davalar_fk" FOREIGN KEY ("davalar_id") REFERENCES "public"."davalar"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "kisiler_rels" ADD CONSTRAINT "kisiler_rels_kaynaklar_fk" FOREIGN KEY ("kaynaklar_id") REFERENCES "public"."kaynaklar"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_kisiler_v" ADD CONSTRAINT "_kisiler_v_parent_id_kisiler_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."kisiler"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_kisiler_v" ADD CONSTRAINT "_kisiler_v_version_portre_id_medya_id_fk" FOREIGN KEY ("version_portre_id") REFERENCES "public"."medya"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_kisiler_v_rels" ADD CONSTRAINT "_kisiler_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_kisiler_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_kisiler_v_rels" ADD CONSTRAINT "_kisiler_v_rels_davalar_fk" FOREIGN KEY ("davalar_id") REFERENCES "public"."davalar"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_kisiler_v_rels" ADD CONSTRAINT "_kisiler_v_rels_kaynaklar_fk" FOREIGN KEY ("kaynaklar_id") REFERENCES "public"."kaynaklar"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "davalar_rels" ADD CONSTRAINT "davalar_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."davalar"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "davalar_rels" ADD CONSTRAINT "davalar_rels_kisiler_fk" FOREIGN KEY ("kisiler_id") REFERENCES "public"."kisiler"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "davalar_rels" ADD CONSTRAINT "davalar_rels_kaynaklar_fk" FOREIGN KEY ("kaynaklar_id") REFERENCES "public"."kaynaklar"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_davalar_v" ADD CONSTRAINT "_davalar_v_parent_id_davalar_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."davalar"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_davalar_v_rels" ADD CONSTRAINT "_davalar_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_davalar_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_davalar_v_rels" ADD CONSTRAINT "_davalar_v_rels_kisiler_fk" FOREIGN KEY ("kisiler_id") REFERENCES "public"."kisiler"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_davalar_v_rels" ADD CONSTRAINT "_davalar_v_rels_kaynaklar_fk" FOREIGN KEY ("kaynaklar_id") REFERENCES "public"."kaynaklar"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "mahpusluk_donemleri" ADD CONSTRAINT "mahpusluk_donemleri_kisi_id_kisiler_id_fk" FOREIGN KEY ("kisi_id") REFERENCES "public"."kisiler"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "mahpusluk_donemleri" ADD CONSTRAINT "mahpusluk_donemleri_kurum_id_kurumlar_id_fk" FOREIGN KEY ("kurum_id") REFERENCES "public"."kurumlar"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "mahpusluk_donemleri" ADD CONSTRAINT "mahpusluk_donemleri_dava_id_davalar_id_fk" FOREIGN KEY ("dava_id") REFERENCES "public"."davalar"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "mahpusluk_donemleri_rels" ADD CONSTRAINT "mahpusluk_donemleri_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."mahpusluk_donemleri"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "mahpusluk_donemleri_rels" ADD CONSTRAINT "mahpusluk_donemleri_rels_kaynaklar_fk" FOREIGN KEY ("kaynaklar_id") REFERENCES "public"."kaynaklar"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_mahpusluk_donemleri_v" ADD CONSTRAINT "_mahpusluk_donemleri_v_parent_id_mahpusluk_donemleri_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."mahpusluk_donemleri"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_mahpusluk_donemleri_v" ADD CONSTRAINT "_mahpusluk_donemleri_v_version_kisi_id_kisiler_id_fk" FOREIGN KEY ("version_kisi_id") REFERENCES "public"."kisiler"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_mahpusluk_donemleri_v" ADD CONSTRAINT "_mahpusluk_donemleri_v_version_kurum_id_kurumlar_id_fk" FOREIGN KEY ("version_kurum_id") REFERENCES "public"."kurumlar"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_mahpusluk_donemleri_v" ADD CONSTRAINT "_mahpusluk_donemleri_v_version_dava_id_davalar_id_fk" FOREIGN KEY ("version_dava_id") REFERENCES "public"."davalar"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_mahpusluk_donemleri_v_rels" ADD CONSTRAINT "_mahpusluk_donemleri_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_mahpusluk_donemleri_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_mahpusluk_donemleri_v_rels" ADD CONSTRAINT "_mahpusluk_donemleri_v_rels_kaynaklar_fk" FOREIGN KEY ("kaynaklar_id") REFERENCES "public"."kaynaklar"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "kitaplar" ADD CONSTRAINT "kitaplar_kapak_id_medya_id_fk" FOREIGN KEY ("kapak_id") REFERENCES "public"."medya"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "kitaplar_rels" ADD CONSTRAINT "kitaplar_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."kitaplar"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "kitaplar_rels" ADD CONSTRAINT "kitaplar_rels_yazilar_fk" FOREIGN KEY ("yazilar_id") REFERENCES "public"."yazilar"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_kitaplar_v" ADD CONSTRAINT "_kitaplar_v_parent_id_kitaplar_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."kitaplar"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_kitaplar_v" ADD CONSTRAINT "_kitaplar_v_version_kapak_id_medya_id_fk" FOREIGN KEY ("version_kapak_id") REFERENCES "public"."medya"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_kitaplar_v_rels" ADD CONSTRAINT "_kitaplar_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_kitaplar_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_kitaplar_v_rels" ADD CONSTRAINT "_kitaplar_v_rels_yazilar_fk" FOREIGN KEY ("yazilar_id") REFERENCES "public"."yazilar"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "kaynaklar" ADD CONSTRAINT "kaynaklar_belge_id_medya_id_fk" FOREIGN KEY ("belge_id") REFERENCES "public"."medya"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "kullanicilar_sessions" ADD CONSTRAINT "kullanicilar_sessions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."kullanicilar"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_jobs_log" ADD CONSTRAINT "payload_jobs_log_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."payload_jobs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."payload_locked_documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_yazilar_fk" FOREIGN KEY ("yazilar_id") REFERENCES "public"."yazilar"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_sayfalar_fk" FOREIGN KEY ("sayfalar_id") REFERENCES "public"."sayfalar"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_rehberler_fk" FOREIGN KEY ("rehberler_id") REFERENCES "public"."rehberler"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_kurumlar_fk" FOREIGN KEY ("kurumlar_id") REFERENCES "public"."kurumlar"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_kisiler_fk" FOREIGN KEY ("kisiler_id") REFERENCES "public"."kisiler"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_davalar_fk" FOREIGN KEY ("davalar_id") REFERENCES "public"."davalar"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_mahpusluk_donemleri_fk" FOREIGN KEY ("mahpusluk_donemleri_id") REFERENCES "public"."mahpusluk_donemleri"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_kitaplar_fk" FOREIGN KEY ("kitaplar_id") REFERENCES "public"."kitaplar"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_kaynaklar_fk" FOREIGN KEY ("kaynaklar_id") REFERENCES "public"."kaynaklar"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_medya_fk" FOREIGN KEY ("medya_id") REFERENCES "public"."medya"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_kullanicilar_fk" FOREIGN KEY ("kullanicilar_id") REFERENCES "public"."kullanicilar"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."payload_preferences"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_kullanicilar_fk" FOREIGN KEY ("kullanicilar_id") REFERENCES "public"."kullanicilar"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_ayarlari" ADD CONSTRAINT "site_ayarlari_ilk24_rehber_id_rehberler_id_fk" FOREIGN KEY ("ilk24_rehber_id") REFERENCES "public"."rehberler"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "yazilar_kapak_idx" ON "yazilar" USING btree ("kapak_id");
  CREATE UNIQUE INDEX "yazilar_slug_idx" ON "yazilar" USING btree ("slug");
  CREATE INDEX "yazilar_yazar_idx" ON "yazilar" USING btree ("yazar_id");
  CREATE INDEX "yazilar_updated_at_idx" ON "yazilar" USING btree ("updated_at");
  CREATE INDEX "yazilar_created_at_idx" ON "yazilar" USING btree ("created_at");
  CREATE INDEX "yazilar__status_idx" ON "yazilar" USING btree ("_status");
  CREATE INDEX "yazilar_rels_order_idx" ON "yazilar_rels" USING btree ("order");
  CREATE INDEX "yazilar_rels_parent_idx" ON "yazilar_rels" USING btree ("parent_id");
  CREATE INDEX "yazilar_rels_path_idx" ON "yazilar_rels" USING btree ("path");
  CREATE INDEX "yazilar_rels_rehberler_id_idx" ON "yazilar_rels" USING btree ("rehberler_id");
  CREATE INDEX "yazilar_rels_kurumlar_id_idx" ON "yazilar_rels" USING btree ("kurumlar_id");
  CREATE INDEX "yazilar_rels_kitaplar_id_idx" ON "yazilar_rels" USING btree ("kitaplar_id");
  CREATE INDEX "yazilar_rels_kaynaklar_id_idx" ON "yazilar_rels" USING btree ("kaynaklar_id");
  CREATE INDEX "_yazilar_v_parent_idx" ON "_yazilar_v" USING btree ("parent_id");
  CREATE INDEX "_yazilar_v_version_version_kapak_idx" ON "_yazilar_v" USING btree ("version_kapak_id");
  CREATE INDEX "_yazilar_v_version_version_slug_idx" ON "_yazilar_v" USING btree ("version_slug");
  CREATE INDEX "_yazilar_v_version_version_yazar_idx" ON "_yazilar_v" USING btree ("version_yazar_id");
  CREATE INDEX "_yazilar_v_version_version_updated_at_idx" ON "_yazilar_v" USING btree ("version_updated_at");
  CREATE INDEX "_yazilar_v_version_version_created_at_idx" ON "_yazilar_v" USING btree ("version_created_at");
  CREATE INDEX "_yazilar_v_version_version__status_idx" ON "_yazilar_v" USING btree ("version__status");
  CREATE INDEX "_yazilar_v_created_at_idx" ON "_yazilar_v" USING btree ("created_at");
  CREATE INDEX "_yazilar_v_updated_at_idx" ON "_yazilar_v" USING btree ("updated_at");
  CREATE INDEX "_yazilar_v_latest_idx" ON "_yazilar_v" USING btree ("latest");
  CREATE INDEX "_yazilar_v_autosave_idx" ON "_yazilar_v" USING btree ("autosave");
  CREATE INDEX "_yazilar_v_rels_order_idx" ON "_yazilar_v_rels" USING btree ("order");
  CREATE INDEX "_yazilar_v_rels_parent_idx" ON "_yazilar_v_rels" USING btree ("parent_id");
  CREATE INDEX "_yazilar_v_rels_path_idx" ON "_yazilar_v_rels" USING btree ("path");
  CREATE INDEX "_yazilar_v_rels_rehberler_id_idx" ON "_yazilar_v_rels" USING btree ("rehberler_id");
  CREATE INDEX "_yazilar_v_rels_kurumlar_id_idx" ON "_yazilar_v_rels" USING btree ("kurumlar_id");
  CREATE INDEX "_yazilar_v_rels_kitaplar_id_idx" ON "_yazilar_v_rels" USING btree ("kitaplar_id");
  CREATE INDEX "_yazilar_v_rels_kaynaklar_id_idx" ON "_yazilar_v_rels" USING btree ("kaynaklar_id");
  CREATE UNIQUE INDEX "sayfalar_slug_idx" ON "sayfalar" USING btree ("slug");
  CREATE INDEX "sayfalar_updated_at_idx" ON "sayfalar" USING btree ("updated_at");
  CREATE INDEX "sayfalar_created_at_idx" ON "sayfalar" USING btree ("created_at");
  CREATE INDEX "sayfalar__status_idx" ON "sayfalar" USING btree ("_status");
  CREATE INDEX "_sayfalar_v_parent_idx" ON "_sayfalar_v" USING btree ("parent_id");
  CREATE INDEX "_sayfalar_v_version_version_slug_idx" ON "_sayfalar_v" USING btree ("version_slug");
  CREATE INDEX "_sayfalar_v_version_version_updated_at_idx" ON "_sayfalar_v" USING btree ("version_updated_at");
  CREATE INDEX "_sayfalar_v_version_version_created_at_idx" ON "_sayfalar_v" USING btree ("version_created_at");
  CREATE INDEX "_sayfalar_v_version_version__status_idx" ON "_sayfalar_v" USING btree ("version__status");
  CREATE INDEX "_sayfalar_v_created_at_idx" ON "_sayfalar_v" USING btree ("created_at");
  CREATE INDEX "_sayfalar_v_updated_at_idx" ON "_sayfalar_v" USING btree ("updated_at");
  CREATE INDEX "_sayfalar_v_latest_idx" ON "_sayfalar_v" USING btree ("latest");
  CREATE INDEX "rehberler_kontrol_listesi_order_idx" ON "rehberler_kontrol_listesi" USING btree ("_order");
  CREATE INDEX "rehberler_kontrol_listesi_parent_id_idx" ON "rehberler_kontrol_listesi" USING btree ("_parent_id");
  CREATE INDEX "rehberler_adimlar_order_idx" ON "rehberler_adimlar" USING btree ("_order");
  CREATE INDEX "rehberler_adimlar_parent_id_idx" ON "rehberler_adimlar" USING btree ("_parent_id");
  CREATE INDEX "rehberler_aile_deneyimleri_order_idx" ON "rehberler_aile_deneyimleri" USING btree ("_order");
  CREATE INDEX "rehberler_aile_deneyimleri_parent_id_idx" ON "rehberler_aile_deneyimleri" USING btree ("_parent_id");
  CREATE INDEX "rehberler_aile_deneyimleri_kaynak_yazi_idx" ON "rehberler_aile_deneyimleri" USING btree ("kaynak_yazi_id");
  CREATE INDEX "rehberler_sik_hatalar_order_idx" ON "rehberler_sik_hatalar" USING btree ("_order");
  CREATE INDEX "rehberler_sik_hatalar_parent_id_idx" ON "rehberler_sik_hatalar" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "rehberler_kod_idx" ON "rehberler" USING btree ("kod");
  CREATE UNIQUE INDEX "rehberler_slug_idx" ON "rehberler" USING btree ("slug");
  CREATE INDEX "rehberler_updated_at_idx" ON "rehberler" USING btree ("updated_at");
  CREATE INDEX "rehberler_created_at_idx" ON "rehberler" USING btree ("created_at");
  CREATE INDEX "rehberler__status_idx" ON "rehberler" USING btree ("_status");
  CREATE INDEX "rehberler_rels_order_idx" ON "rehberler_rels" USING btree ("order");
  CREATE INDEX "rehberler_rels_parent_idx" ON "rehberler_rels" USING btree ("parent_id");
  CREATE INDEX "rehberler_rels_path_idx" ON "rehberler_rels" USING btree ("path");
  CREATE INDEX "rehberler_rels_kaynaklar_id_idx" ON "rehberler_rels" USING btree ("kaynaklar_id");
  CREATE INDEX "rehberler_rels_rehberler_id_idx" ON "rehberler_rels" USING btree ("rehberler_id");
  CREATE INDEX "rehberler_rels_yazilar_id_idx" ON "rehberler_rels" USING btree ("yazilar_id");
  CREATE INDEX "_rehberler_v_version_kontrol_listesi_order_idx" ON "_rehberler_v_version_kontrol_listesi" USING btree ("_order");
  CREATE INDEX "_rehberler_v_version_kontrol_listesi_parent_id_idx" ON "_rehberler_v_version_kontrol_listesi" USING btree ("_parent_id");
  CREATE INDEX "_rehberler_v_version_adimlar_order_idx" ON "_rehberler_v_version_adimlar" USING btree ("_order");
  CREATE INDEX "_rehberler_v_version_adimlar_parent_id_idx" ON "_rehberler_v_version_adimlar" USING btree ("_parent_id");
  CREATE INDEX "_rehberler_v_version_aile_deneyimleri_order_idx" ON "_rehberler_v_version_aile_deneyimleri" USING btree ("_order");
  CREATE INDEX "_rehberler_v_version_aile_deneyimleri_parent_id_idx" ON "_rehberler_v_version_aile_deneyimleri" USING btree ("_parent_id");
  CREATE INDEX "_rehberler_v_version_aile_deneyimleri_kaynak_yazi_idx" ON "_rehberler_v_version_aile_deneyimleri" USING btree ("kaynak_yazi_id");
  CREATE INDEX "_rehberler_v_version_sik_hatalar_order_idx" ON "_rehberler_v_version_sik_hatalar" USING btree ("_order");
  CREATE INDEX "_rehberler_v_version_sik_hatalar_parent_id_idx" ON "_rehberler_v_version_sik_hatalar" USING btree ("_parent_id");
  CREATE INDEX "_rehberler_v_parent_idx" ON "_rehberler_v" USING btree ("parent_id");
  CREATE INDEX "_rehberler_v_version_version_kod_idx" ON "_rehberler_v" USING btree ("version_kod");
  CREATE INDEX "_rehberler_v_version_version_slug_idx" ON "_rehberler_v" USING btree ("version_slug");
  CREATE INDEX "_rehberler_v_version_version_updated_at_idx" ON "_rehberler_v" USING btree ("version_updated_at");
  CREATE INDEX "_rehberler_v_version_version_created_at_idx" ON "_rehberler_v" USING btree ("version_created_at");
  CREATE INDEX "_rehberler_v_version_version__status_idx" ON "_rehberler_v" USING btree ("version__status");
  CREATE INDEX "_rehberler_v_created_at_idx" ON "_rehberler_v" USING btree ("created_at");
  CREATE INDEX "_rehberler_v_updated_at_idx" ON "_rehberler_v" USING btree ("updated_at");
  CREATE INDEX "_rehberler_v_latest_idx" ON "_rehberler_v" USING btree ("latest");
  CREATE INDEX "_rehberler_v_autosave_idx" ON "_rehberler_v" USING btree ("autosave");
  CREATE INDEX "_rehberler_v_rels_order_idx" ON "_rehberler_v_rels" USING btree ("order");
  CREATE INDEX "_rehberler_v_rels_parent_idx" ON "_rehberler_v_rels" USING btree ("parent_id");
  CREATE INDEX "_rehberler_v_rels_path_idx" ON "_rehberler_v_rels" USING btree ("path");
  CREATE INDEX "_rehberler_v_rels_kaynaklar_id_idx" ON "_rehberler_v_rels" USING btree ("kaynaklar_id");
  CREATE INDEX "_rehberler_v_rels_rehberler_id_idx" ON "_rehberler_v_rels" USING btree ("rehberler_id");
  CREATE INDEX "_rehberler_v_rels_yazilar_id_idx" ON "_rehberler_v_rels" USING btree ("yazilar_id");
  CREATE INDEX "kurumlar_aile_deneyimleri_order_idx" ON "kurumlar_aile_deneyimleri" USING btree ("_order");
  CREATE INDEX "kurumlar_aile_deneyimleri_parent_id_idx" ON "kurumlar_aile_deneyimleri" USING btree ("_parent_id");
  CREATE INDEX "kurumlar_aile_deneyimleri_kaynak_yazi_idx" ON "kurumlar_aile_deneyimleri" USING btree ("kaynak_yazi_id");
  CREATE UNIQUE INDEX "kurumlar_slug_idx" ON "kurumlar" USING btree ("slug");
  CREATE INDEX "kurumlar_kampus_idx" ON "kurumlar" USING btree ("kampus_id");
  CREATE INDEX "kurumlar_updated_at_idx" ON "kurumlar" USING btree ("updated_at");
  CREATE INDEX "kurumlar_created_at_idx" ON "kurumlar" USING btree ("created_at");
  CREATE INDEX "kurumlar__status_idx" ON "kurumlar" USING btree ("_status");
  CREATE INDEX "kurumlar_rels_order_idx" ON "kurumlar_rels" USING btree ("order");
  CREATE INDEX "kurumlar_rels_parent_idx" ON "kurumlar_rels" USING btree ("parent_id");
  CREATE INDEX "kurumlar_rels_path_idx" ON "kurumlar_rels" USING btree ("path");
  CREATE INDEX "kurumlar_rels_kaynaklar_id_idx" ON "kurumlar_rels" USING btree ("kaynaklar_id");
  CREATE INDEX "_kurumlar_v_version_aile_deneyimleri_order_idx" ON "_kurumlar_v_version_aile_deneyimleri" USING btree ("_order");
  CREATE INDEX "_kurumlar_v_version_aile_deneyimleri_parent_id_idx" ON "_kurumlar_v_version_aile_deneyimleri" USING btree ("_parent_id");
  CREATE INDEX "_kurumlar_v_version_aile_deneyimleri_kaynak_yazi_idx" ON "_kurumlar_v_version_aile_deneyimleri" USING btree ("kaynak_yazi_id");
  CREATE INDEX "_kurumlar_v_parent_idx" ON "_kurumlar_v" USING btree ("parent_id");
  CREATE INDEX "_kurumlar_v_version_version_slug_idx" ON "_kurumlar_v" USING btree ("version_slug");
  CREATE INDEX "_kurumlar_v_version_version_kampus_idx" ON "_kurumlar_v" USING btree ("version_kampus_id");
  CREATE INDEX "_kurumlar_v_version_version_updated_at_idx" ON "_kurumlar_v" USING btree ("version_updated_at");
  CREATE INDEX "_kurumlar_v_version_version_created_at_idx" ON "_kurumlar_v" USING btree ("version_created_at");
  CREATE INDEX "_kurumlar_v_version_version__status_idx" ON "_kurumlar_v" USING btree ("version__status");
  CREATE INDEX "_kurumlar_v_created_at_idx" ON "_kurumlar_v" USING btree ("created_at");
  CREATE INDEX "_kurumlar_v_updated_at_idx" ON "_kurumlar_v" USING btree ("updated_at");
  CREATE INDEX "_kurumlar_v_latest_idx" ON "_kurumlar_v" USING btree ("latest");
  CREATE INDEX "_kurumlar_v_rels_order_idx" ON "_kurumlar_v_rels" USING btree ("order");
  CREATE INDEX "_kurumlar_v_rels_parent_idx" ON "_kurumlar_v_rels" USING btree ("parent_id");
  CREATE INDEX "_kurumlar_v_rels_path_idx" ON "_kurumlar_v_rels" USING btree ("path");
  CREATE INDEX "_kurumlar_v_rels_kaynaklar_id_idx" ON "_kurumlar_v_rels" USING btree ("kaynaklar_id");
  CREATE INDEX "kisiler_portre_idx" ON "kisiler" USING btree ("portre_id");
  CREATE UNIQUE INDEX "kisiler_slug_idx" ON "kisiler" USING btree ("slug");
  CREATE INDEX "kisiler_updated_at_idx" ON "kisiler" USING btree ("updated_at");
  CREATE INDEX "kisiler_created_at_idx" ON "kisiler" USING btree ("created_at");
  CREATE INDEX "kisiler__status_idx" ON "kisiler" USING btree ("_status");
  CREATE INDEX "kisiler_rels_order_idx" ON "kisiler_rels" USING btree ("order");
  CREATE INDEX "kisiler_rels_parent_idx" ON "kisiler_rels" USING btree ("parent_id");
  CREATE INDEX "kisiler_rels_path_idx" ON "kisiler_rels" USING btree ("path");
  CREATE INDEX "kisiler_rels_davalar_id_idx" ON "kisiler_rels" USING btree ("davalar_id");
  CREATE INDEX "kisiler_rels_kaynaklar_id_idx" ON "kisiler_rels" USING btree ("kaynaklar_id");
  CREATE INDEX "_kisiler_v_parent_idx" ON "_kisiler_v" USING btree ("parent_id");
  CREATE INDEX "_kisiler_v_version_version_portre_idx" ON "_kisiler_v" USING btree ("version_portre_id");
  CREATE INDEX "_kisiler_v_version_version_slug_idx" ON "_kisiler_v" USING btree ("version_slug");
  CREATE INDEX "_kisiler_v_version_version_updated_at_idx" ON "_kisiler_v" USING btree ("version_updated_at");
  CREATE INDEX "_kisiler_v_version_version_created_at_idx" ON "_kisiler_v" USING btree ("version_created_at");
  CREATE INDEX "_kisiler_v_version_version__status_idx" ON "_kisiler_v" USING btree ("version__status");
  CREATE INDEX "_kisiler_v_created_at_idx" ON "_kisiler_v" USING btree ("created_at");
  CREATE INDEX "_kisiler_v_updated_at_idx" ON "_kisiler_v" USING btree ("updated_at");
  CREATE INDEX "_kisiler_v_latest_idx" ON "_kisiler_v" USING btree ("latest");
  CREATE INDEX "_kisiler_v_rels_order_idx" ON "_kisiler_v_rels" USING btree ("order");
  CREATE INDEX "_kisiler_v_rels_parent_idx" ON "_kisiler_v_rels" USING btree ("parent_id");
  CREATE INDEX "_kisiler_v_rels_path_idx" ON "_kisiler_v_rels" USING btree ("path");
  CREATE INDEX "_kisiler_v_rels_davalar_id_idx" ON "_kisiler_v_rels" USING btree ("davalar_id");
  CREATE INDEX "_kisiler_v_rels_kaynaklar_id_idx" ON "_kisiler_v_rels" USING btree ("kaynaklar_id");
  CREATE UNIQUE INDEX "davalar_slug_idx" ON "davalar" USING btree ("slug");
  CREATE INDEX "davalar_updated_at_idx" ON "davalar" USING btree ("updated_at");
  CREATE INDEX "davalar_created_at_idx" ON "davalar" USING btree ("created_at");
  CREATE INDEX "davalar__status_idx" ON "davalar" USING btree ("_status");
  CREATE INDEX "davalar_rels_order_idx" ON "davalar_rels" USING btree ("order");
  CREATE INDEX "davalar_rels_parent_idx" ON "davalar_rels" USING btree ("parent_id");
  CREATE INDEX "davalar_rels_path_idx" ON "davalar_rels" USING btree ("path");
  CREATE INDEX "davalar_rels_kisiler_id_idx" ON "davalar_rels" USING btree ("kisiler_id");
  CREATE INDEX "davalar_rels_kaynaklar_id_idx" ON "davalar_rels" USING btree ("kaynaklar_id");
  CREATE INDEX "_davalar_v_parent_idx" ON "_davalar_v" USING btree ("parent_id");
  CREATE INDEX "_davalar_v_version_version_slug_idx" ON "_davalar_v" USING btree ("version_slug");
  CREATE INDEX "_davalar_v_version_version_updated_at_idx" ON "_davalar_v" USING btree ("version_updated_at");
  CREATE INDEX "_davalar_v_version_version_created_at_idx" ON "_davalar_v" USING btree ("version_created_at");
  CREATE INDEX "_davalar_v_version_version__status_idx" ON "_davalar_v" USING btree ("version__status");
  CREATE INDEX "_davalar_v_created_at_idx" ON "_davalar_v" USING btree ("created_at");
  CREATE INDEX "_davalar_v_updated_at_idx" ON "_davalar_v" USING btree ("updated_at");
  CREATE INDEX "_davalar_v_latest_idx" ON "_davalar_v" USING btree ("latest");
  CREATE INDEX "_davalar_v_rels_order_idx" ON "_davalar_v_rels" USING btree ("order");
  CREATE INDEX "_davalar_v_rels_parent_idx" ON "_davalar_v_rels" USING btree ("parent_id");
  CREATE INDEX "_davalar_v_rels_path_idx" ON "_davalar_v_rels" USING btree ("path");
  CREATE INDEX "_davalar_v_rels_kisiler_id_idx" ON "_davalar_v_rels" USING btree ("kisiler_id");
  CREATE INDEX "_davalar_v_rels_kaynaklar_id_idx" ON "_davalar_v_rels" USING btree ("kaynaklar_id");
  CREATE INDEX "mahpusluk_donemleri_kisi_idx" ON "mahpusluk_donemleri" USING btree ("kisi_id");
  CREATE INDEX "mahpusluk_donemleri_kurum_idx" ON "mahpusluk_donemleri" USING btree ("kurum_id");
  CREATE INDEX "mahpusluk_donemleri_dava_idx" ON "mahpusluk_donemleri" USING btree ("dava_id");
  CREATE INDEX "mahpusluk_donemleri_updated_at_idx" ON "mahpusluk_donemleri" USING btree ("updated_at");
  CREATE INDEX "mahpusluk_donemleri_created_at_idx" ON "mahpusluk_donemleri" USING btree ("created_at");
  CREATE INDEX "mahpusluk_donemleri__status_idx" ON "mahpusluk_donemleri" USING btree ("_status");
  CREATE INDEX "mahpusluk_donemleri_rels_order_idx" ON "mahpusluk_donemleri_rels" USING btree ("order");
  CREATE INDEX "mahpusluk_donemleri_rels_parent_idx" ON "mahpusluk_donemleri_rels" USING btree ("parent_id");
  CREATE INDEX "mahpusluk_donemleri_rels_path_idx" ON "mahpusluk_donemleri_rels" USING btree ("path");
  CREATE INDEX "mahpusluk_donemleri_rels_kaynaklar_id_idx" ON "mahpusluk_donemleri_rels" USING btree ("kaynaklar_id");
  CREATE INDEX "_mahpusluk_donemleri_v_parent_idx" ON "_mahpusluk_donemleri_v" USING btree ("parent_id");
  CREATE INDEX "_mahpusluk_donemleri_v_version_version_kisi_idx" ON "_mahpusluk_donemleri_v" USING btree ("version_kisi_id");
  CREATE INDEX "_mahpusluk_donemleri_v_version_version_kurum_idx" ON "_mahpusluk_donemleri_v" USING btree ("version_kurum_id");
  CREATE INDEX "_mahpusluk_donemleri_v_version_version_dava_idx" ON "_mahpusluk_donemleri_v" USING btree ("version_dava_id");
  CREATE INDEX "_mahpusluk_donemleri_v_version_version_updated_at_idx" ON "_mahpusluk_donemleri_v" USING btree ("version_updated_at");
  CREATE INDEX "_mahpusluk_donemleri_v_version_version_created_at_idx" ON "_mahpusluk_donemleri_v" USING btree ("version_created_at");
  CREATE INDEX "_mahpusluk_donemleri_v_version_version__status_idx" ON "_mahpusluk_donemleri_v" USING btree ("version__status");
  CREATE INDEX "_mahpusluk_donemleri_v_created_at_idx" ON "_mahpusluk_donemleri_v" USING btree ("created_at");
  CREATE INDEX "_mahpusluk_donemleri_v_updated_at_idx" ON "_mahpusluk_donemleri_v" USING btree ("updated_at");
  CREATE INDEX "_mahpusluk_donemleri_v_latest_idx" ON "_mahpusluk_donemleri_v" USING btree ("latest");
  CREATE INDEX "_mahpusluk_donemleri_v_rels_order_idx" ON "_mahpusluk_donemleri_v_rels" USING btree ("order");
  CREATE INDEX "_mahpusluk_donemleri_v_rels_parent_idx" ON "_mahpusluk_donemleri_v_rels" USING btree ("parent_id");
  CREATE INDEX "_mahpusluk_donemleri_v_rels_path_idx" ON "_mahpusluk_donemleri_v_rels" USING btree ("path");
  CREATE INDEX "_mahpusluk_donemleri_v_rels_kaynaklar_id_idx" ON "_mahpusluk_donemleri_v_rels" USING btree ("kaynaklar_id");
  CREATE UNIQUE INDEX "kitaplar_slug_idx" ON "kitaplar" USING btree ("slug");
  CREATE INDEX "kitaplar_kapak_idx" ON "kitaplar" USING btree ("kapak_id");
  CREATE INDEX "kitaplar_updated_at_idx" ON "kitaplar" USING btree ("updated_at");
  CREATE INDEX "kitaplar_created_at_idx" ON "kitaplar" USING btree ("created_at");
  CREATE INDEX "kitaplar__status_idx" ON "kitaplar" USING btree ("_status");
  CREATE INDEX "kitaplar_rels_order_idx" ON "kitaplar_rels" USING btree ("order");
  CREATE INDEX "kitaplar_rels_parent_idx" ON "kitaplar_rels" USING btree ("parent_id");
  CREATE INDEX "kitaplar_rels_path_idx" ON "kitaplar_rels" USING btree ("path");
  CREATE INDEX "kitaplar_rels_yazilar_id_idx" ON "kitaplar_rels" USING btree ("yazilar_id");
  CREATE INDEX "_kitaplar_v_parent_idx" ON "_kitaplar_v" USING btree ("parent_id");
  CREATE INDEX "_kitaplar_v_version_version_slug_idx" ON "_kitaplar_v" USING btree ("version_slug");
  CREATE INDEX "_kitaplar_v_version_version_kapak_idx" ON "_kitaplar_v" USING btree ("version_kapak_id");
  CREATE INDEX "_kitaplar_v_version_version_updated_at_idx" ON "_kitaplar_v" USING btree ("version_updated_at");
  CREATE INDEX "_kitaplar_v_version_version_created_at_idx" ON "_kitaplar_v" USING btree ("version_created_at");
  CREATE INDEX "_kitaplar_v_version_version__status_idx" ON "_kitaplar_v" USING btree ("version__status");
  CREATE INDEX "_kitaplar_v_created_at_idx" ON "_kitaplar_v" USING btree ("created_at");
  CREATE INDEX "_kitaplar_v_updated_at_idx" ON "_kitaplar_v" USING btree ("updated_at");
  CREATE INDEX "_kitaplar_v_latest_idx" ON "_kitaplar_v" USING btree ("latest");
  CREATE INDEX "_kitaplar_v_rels_order_idx" ON "_kitaplar_v_rels" USING btree ("order");
  CREATE INDEX "_kitaplar_v_rels_parent_idx" ON "_kitaplar_v_rels" USING btree ("parent_id");
  CREATE INDEX "_kitaplar_v_rels_path_idx" ON "_kitaplar_v_rels" USING btree ("path");
  CREATE INDEX "_kitaplar_v_rels_yazilar_id_idx" ON "_kitaplar_v_rels" USING btree ("yazilar_id");
  CREATE INDEX "kaynaklar_belge_idx" ON "kaynaklar" USING btree ("belge_id");
  CREATE INDEX "kaynaklar_updated_at_idx" ON "kaynaklar" USING btree ("updated_at");
  CREATE INDEX "kaynaklar_created_at_idx" ON "kaynaklar" USING btree ("created_at");
  CREATE INDEX "medya_updated_at_idx" ON "medya" USING btree ("updated_at");
  CREATE INDEX "medya_created_at_idx" ON "medya" USING btree ("created_at");
  CREATE UNIQUE INDEX "medya_filename_idx" ON "medya" USING btree ("filename");
  CREATE INDEX "medya_sizes_kucuk_sizes_kucuk_filename_idx" ON "medya" USING btree ("sizes_kucuk_filename");
  CREATE INDEX "medya_sizes_orta_sizes_orta_filename_idx" ON "medya" USING btree ("sizes_orta_filename");
  CREATE INDEX "medya_sizes_genis_sizes_genis_filename_idx" ON "medya" USING btree ("sizes_genis_filename");
  CREATE INDEX "kullanicilar_sessions_order_idx" ON "kullanicilar_sessions" USING btree ("_order");
  CREATE INDEX "kullanicilar_sessions_parent_id_idx" ON "kullanicilar_sessions" USING btree ("_parent_id");
  CREATE INDEX "kullanicilar_updated_at_idx" ON "kullanicilar" USING btree ("updated_at");
  CREATE INDEX "kullanicilar_created_at_idx" ON "kullanicilar" USING btree ("created_at");
  CREATE UNIQUE INDEX "kullanicilar_email_idx" ON "kullanicilar" USING btree ("email");
  CREATE UNIQUE INDEX "payload_kv_key_idx" ON "payload_kv" USING btree ("key");
  CREATE INDEX "payload_jobs_log_order_idx" ON "payload_jobs_log" USING btree ("_order");
  CREATE INDEX "payload_jobs_log_parent_id_idx" ON "payload_jobs_log" USING btree ("_parent_id");
  CREATE INDEX "payload_jobs_completed_at_idx" ON "payload_jobs" USING btree ("completed_at");
  CREATE INDEX "payload_jobs_total_tried_idx" ON "payload_jobs" USING btree ("total_tried");
  CREATE INDEX "payload_jobs_has_error_idx" ON "payload_jobs" USING btree ("has_error");
  CREATE INDEX "payload_jobs_task_slug_idx" ON "payload_jobs" USING btree ("task_slug");
  CREATE INDEX "payload_jobs_queue_idx" ON "payload_jobs" USING btree ("queue");
  CREATE INDEX "payload_jobs_wait_until_idx" ON "payload_jobs" USING btree ("wait_until");
  CREATE INDEX "payload_jobs_processing_idx" ON "payload_jobs" USING btree ("processing");
  CREATE INDEX "payload_jobs_updated_at_idx" ON "payload_jobs" USING btree ("updated_at");
  CREATE INDEX "payload_jobs_created_at_idx" ON "payload_jobs" USING btree ("created_at");
  CREATE INDEX "payload_locked_documents_global_slug_idx" ON "payload_locked_documents" USING btree ("global_slug");
  CREATE INDEX "payload_locked_documents_updated_at_idx" ON "payload_locked_documents" USING btree ("updated_at");
  CREATE INDEX "payload_locked_documents_created_at_idx" ON "payload_locked_documents" USING btree ("created_at");
  CREATE INDEX "payload_locked_documents_rels_order_idx" ON "payload_locked_documents_rels" USING btree ("order");
  CREATE INDEX "payload_locked_documents_rels_parent_idx" ON "payload_locked_documents_rels" USING btree ("parent_id");
  CREATE INDEX "payload_locked_documents_rels_path_idx" ON "payload_locked_documents_rels" USING btree ("path");
  CREATE INDEX "payload_locked_documents_rels_yazilar_id_idx" ON "payload_locked_documents_rels" USING btree ("yazilar_id");
  CREATE INDEX "payload_locked_documents_rels_sayfalar_id_idx" ON "payload_locked_documents_rels" USING btree ("sayfalar_id");
  CREATE INDEX "payload_locked_documents_rels_rehberler_id_idx" ON "payload_locked_documents_rels" USING btree ("rehberler_id");
  CREATE INDEX "payload_locked_documents_rels_kurumlar_id_idx" ON "payload_locked_documents_rels" USING btree ("kurumlar_id");
  CREATE INDEX "payload_locked_documents_rels_kisiler_id_idx" ON "payload_locked_documents_rels" USING btree ("kisiler_id");
  CREATE INDEX "payload_locked_documents_rels_davalar_id_idx" ON "payload_locked_documents_rels" USING btree ("davalar_id");
  CREATE INDEX "payload_locked_documents_rels_mahpusluk_donemleri_id_idx" ON "payload_locked_documents_rels" USING btree ("mahpusluk_donemleri_id");
  CREATE INDEX "payload_locked_documents_rels_kitaplar_id_idx" ON "payload_locked_documents_rels" USING btree ("kitaplar_id");
  CREATE INDEX "payload_locked_documents_rels_kaynaklar_id_idx" ON "payload_locked_documents_rels" USING btree ("kaynaklar_id");
  CREATE INDEX "payload_locked_documents_rels_medya_id_idx" ON "payload_locked_documents_rels" USING btree ("medya_id");
  CREATE INDEX "payload_locked_documents_rels_kullanicilar_id_idx" ON "payload_locked_documents_rels" USING btree ("kullanicilar_id");
  CREATE INDEX "payload_preferences_key_idx" ON "payload_preferences" USING btree ("key");
  CREATE INDEX "payload_preferences_updated_at_idx" ON "payload_preferences" USING btree ("updated_at");
  CREATE INDEX "payload_preferences_created_at_idx" ON "payload_preferences" USING btree ("created_at");
  CREATE INDEX "payload_preferences_rels_order_idx" ON "payload_preferences_rels" USING btree ("order");
  CREATE INDEX "payload_preferences_rels_parent_idx" ON "payload_preferences_rels" USING btree ("parent_id");
  CREATE INDEX "payload_preferences_rels_path_idx" ON "payload_preferences_rels" USING btree ("path");
  CREATE INDEX "payload_preferences_rels_kullanicilar_id_idx" ON "payload_preferences_rels" USING btree ("kullanicilar_id");
  CREATE INDEX "payload_migrations_updated_at_idx" ON "payload_migrations" USING btree ("updated_at");
  CREATE INDEX "payload_migrations_created_at_idx" ON "payload_migrations" USING btree ("created_at");
  CREATE INDEX "site_ayarlari_ilk24_rehber_idx" ON "site_ayarlari" USING btree ("ilk24_rehber_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "yazilar" CASCADE;
  DROP TABLE "yazilar_rels" CASCADE;
  DROP TABLE "_yazilar_v" CASCADE;
  DROP TABLE "_yazilar_v_rels" CASCADE;
  DROP TABLE "sayfalar" CASCADE;
  DROP TABLE "_sayfalar_v" CASCADE;
  DROP TABLE "rehberler_kontrol_listesi" CASCADE;
  DROP TABLE "rehberler_adimlar" CASCADE;
  DROP TABLE "rehberler_aile_deneyimleri" CASCADE;
  DROP TABLE "rehberler_sik_hatalar" CASCADE;
  DROP TABLE "rehberler" CASCADE;
  DROP TABLE "rehberler_rels" CASCADE;
  DROP TABLE "_rehberler_v_version_kontrol_listesi" CASCADE;
  DROP TABLE "_rehberler_v_version_adimlar" CASCADE;
  DROP TABLE "_rehberler_v_version_aile_deneyimleri" CASCADE;
  DROP TABLE "_rehberler_v_version_sik_hatalar" CASCADE;
  DROP TABLE "_rehberler_v" CASCADE;
  DROP TABLE "_rehberler_v_rels" CASCADE;
  DROP TABLE "kurumlar_aile_deneyimleri" CASCADE;
  DROP TABLE "kurumlar" CASCADE;
  DROP TABLE "kurumlar_rels" CASCADE;
  DROP TABLE "_kurumlar_v_version_aile_deneyimleri" CASCADE;
  DROP TABLE "_kurumlar_v" CASCADE;
  DROP TABLE "_kurumlar_v_rels" CASCADE;
  DROP TABLE "kisiler" CASCADE;
  DROP TABLE "kisiler_rels" CASCADE;
  DROP TABLE "_kisiler_v" CASCADE;
  DROP TABLE "_kisiler_v_rels" CASCADE;
  DROP TABLE "davalar" CASCADE;
  DROP TABLE "davalar_rels" CASCADE;
  DROP TABLE "_davalar_v" CASCADE;
  DROP TABLE "_davalar_v_rels" CASCADE;
  DROP TABLE "mahpusluk_donemleri" CASCADE;
  DROP TABLE "mahpusluk_donemleri_rels" CASCADE;
  DROP TABLE "_mahpusluk_donemleri_v" CASCADE;
  DROP TABLE "_mahpusluk_donemleri_v_rels" CASCADE;
  DROP TABLE "kitaplar" CASCADE;
  DROP TABLE "kitaplar_rels" CASCADE;
  DROP TABLE "_kitaplar_v" CASCADE;
  DROP TABLE "_kitaplar_v_rels" CASCADE;
  DROP TABLE "kaynaklar" CASCADE;
  DROP TABLE "medya" CASCADE;
  DROP TABLE "kullanicilar_sessions" CASCADE;
  DROP TABLE "kullanicilar" CASCADE;
  DROP TABLE "payload_kv" CASCADE;
  DROP TABLE "payload_jobs_log" CASCADE;
  DROP TABLE "payload_jobs" CASCADE;
  DROP TABLE "payload_locked_documents" CASCADE;
  DROP TABLE "payload_locked_documents_rels" CASCADE;
  DROP TABLE "payload_preferences" CASCADE;
  DROP TABLE "payload_preferences_rels" CASCADE;
  DROP TABLE "payload_migrations" CASCADE;
  DROP TABLE "site_ayarlari" CASCADE;
  DROP TYPE "public"."enum_yazilar_tur";
  DROP TYPE "public"."enum_yazilar_status";
  DROP TYPE "public"."enum__yazilar_v_version_tur";
  DROP TYPE "public"."enum__yazilar_v_version_status";
  DROP TYPE "public"."enum_sayfalar_status";
  DROP TYPE "public"."enum__sayfalar_v_version_status";
  DROP TYPE "public"."enum_rehberler_hukukcu_incelemesi_durum";
  DROP TYPE "public"."enum_rehberler_kategori";
  DROP TYPE "public"."enum_rehberler_status";
  DROP TYPE "public"."enum__rehberler_v_version_hukukcu_incelemesi_durum";
  DROP TYPE "public"."enum__rehberler_v_version_kategori";
  DROP TYPE "public"."enum__rehberler_v_version_status";
  DROP TYPE "public"."enum_kurumlar_dogrulama_durum";
  DROP TYPE "public"."enum_kurumlar_tur";
  DROP TYPE "public"."enum_kurumlar_status";
  DROP TYPE "public"."enum__kurumlar_v_version_dogrulama_durum";
  DROP TYPE "public"."enum__kurumlar_v_version_tur";
  DROP TYPE "public"."enum__kurumlar_v_version_status";
  DROP TYPE "public"."enum_kisiler_sure_kesinligi";
  DROP TYPE "public"."enum_kisiler_status";
  DROP TYPE "public"."enum__kisiler_v_version_sure_kesinligi";
  DROP TYPE "public"."enum__kisiler_v_version_status";
  DROP TYPE "public"."enum_davalar_hukuki_sonuc";
  DROP TYPE "public"."enum_davalar_status";
  DROP TYPE "public"."enum__davalar_v_version_hukuki_sonuc";
  DROP TYPE "public"."enum__davalar_v_version_status";
  DROP TYPE "public"."enum_mahpusluk_donemleri_statu";
  DROP TYPE "public"."enum_mahpusluk_donemleri_kesinlik";
  DROP TYPE "public"."enum_mahpusluk_donemleri_status";
  DROP TYPE "public"."enum__mahpusluk_donemleri_v_version_statu";
  DROP TYPE "public"."enum__mahpusluk_donemleri_v_version_kesinlik";
  DROP TYPE "public"."enum__mahpusluk_donemleri_v_version_status";
  DROP TYPE "public"."enum_kitaplar_durum";
  DROP TYPE "public"."enum_kitaplar_kapak_rengi";
  DROP TYPE "public"."enum_kitaplar_status";
  DROP TYPE "public"."enum__kitaplar_v_version_durum";
  DROP TYPE "public"."enum__kitaplar_v_version_kapak_rengi";
  DROP TYPE "public"."enum__kitaplar_v_version_status";
  DROP TYPE "public"."enum_kaynaklar_tur";
  DROP TYPE "public"."enum_kullanicilar_rol";
  DROP TYPE "public"."enum_payload_jobs_log_task_slug";
  DROP TYPE "public"."enum_payload_jobs_log_state";
  DROP TYPE "public"."enum_payload_jobs_task_slug";`)
}
