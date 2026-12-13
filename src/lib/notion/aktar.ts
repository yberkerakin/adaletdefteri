/**
 * Notion → Adalet Defteri paneli: listeleme, önizleme ve onaylanınca taslak olarak kaydetme.
 * Hiçbir zaman doğrudan yayımlamaz; kayıtlar taslak olarak oluşur, “Yayınla”ya editör basar.
 */
import type { Payload, PayloadRequest, Where } from 'payload'

import { ayristir } from './donustur'
import { altBloklar, altSayfalar, sayfaKimligi, sayfaOzeti } from './istemci'
import type { AyiklanmisIcerik, IcerikTuru } from './turler'

const KOLEKSIYON = { gunluk: 'yazilar', dusunce: 'yazilar', rehber: 'rehberler' } as const

type Ayar = { notion?: { gunlukler?: string | null; rehberler?: string | null; dusunce?: string | null } }

/** Site ayarlarında boşsa kullanılacak Adalet Defteri Notion sayfaları */
const VARSAYILAN = {
  gunluk: '42fd5536765481708d4dc0db7bc1ea4c', // 02 — Düzenlenmiş Günlükler
  rehber: '42fd5536765481938b9de48a1a5f32c3', // 03 — Aile Rehberi
  dusunce: '42fd5536765481eaa40ff5c62ffdc452', // 05 — Düşünce ve Denemeler
}

export async function kaynakSayfalar(payload: Payload) {
  let a: Ayar = {}
  try {
    a = (await payload.findGlobal({ slug: 'site-ayarlari', depth: 0 })) as Ayar
  } catch {}
  return {
    gunluk: sayfaKimligi(a.notion?.gunlukler) || VARSAYILAN.gunluk,
    rehber: sayfaKimligi(a.notion?.rehberler) || VARSAYILAN.rehber,
    dusunce: sayfaKimligi(a.notion?.dusunce) || VARSAYILAN.dusunce,
  }
}

type SiteKaydi = { id: number; _status?: string | null; notionGuncelleme?: string | null; baslik?: string }

async function siteKaydiBul(payload: Payload, tur: IcerikTuru, notionId: string): Promise<SiteKaydi | null> {
  const r = await payload.find({
    collection: KOLEKSIYON[tur],
    where: { notionId: { equals: notionId } },
    draft: true,
    limit: 1,
    depth: 0,
    overrideAccess: true,
  })
  return (r.docs[0] as unknown as SiteKaydi) || null
}

export type ListeOgesi = {
  notionId: string
  tur: IcerikTuru
  baslik: string
  sonDuzenleme: string
  notionUrl: string
  durum: 'yeni' | 'degisti' | 'guncel'
  site?: { id: number; koleksiyon: string; yayinda: boolean }
}

export async function listele(payload: Payload): Promise<ListeOgesi[]> {
  const kaynaklar = await kaynakSayfalar(payload)
  const sonuc: ListeOgesi[] = []
  for (const tur of ['gunluk', 'rehber', 'dusunce'] as IcerikTuru[]) {
    const kok = kaynaklar[tur]
    if (!kok) continue
    const sayfalar = await altSayfalar(kok)
    for (const s of sayfalar) {
      const kayit = await siteKaydiBul(payload, tur, s.id)
      let durum: ListeOgesi['durum'] = 'yeni'
      if (kayit) {
        const onceki = kayit.notionGuncelleme ? new Date(kayit.notionGuncelleme).getTime() : 0
        durum = new Date(s.sonDuzenleme).getTime() > onceki ? 'degisti' : 'guncel'
      }
      sonuc.push({
        notionId: s.id,
        tur,
        baslik: s.baslik,
        sonDuzenleme: s.sonDuzenleme,
        notionUrl: s.url,
        durum,
        site: kayit
          ? { id: kayit.id, koleksiyon: KOLEKSIYON[tur], yayinda: kayit._status === 'published' }
          : undefined,
      })
    }
  }
  return sonuc
}

/** Notion sayfasını okuyup sitenin biçimine çevirir (kaydetmez) */
export async function onizle(tur: IcerikTuru, notionId: string): Promise<AyiklanmisIcerik> {
  const [ozet, bloklar] = await Promise.all([sayfaOzeti(notionId), altBloklar(notionId)])
  return ayristir(tur, { id: ozet.id, baslik: ozet.baslik, sonDuzenleme: ozet.sonDuzenleme }, bloklar)
}

async function kaynakBulVeyaOlustur(payload: Payload, k: AyiklanmisIcerik['kaynaklar'][number], req: PayloadRequest) {
  if (k.url) {
    const r = await payload.find({ collection: 'kaynaklar', where: { url: { equals: k.url } }, limit: 1, depth: 0, req })
    if (r.docs[0]) return r.docs[0].id
  } else {
    const r = await payload.find({ collection: 'kaynaklar', where: { baslik: { equals: k.baslik } }, limit: 1, depth: 0, req })
    if (r.docs[0]) return r.docs[0].id
  }
  const tur = !k.url ? 'mevzuat' : /mevzuat/.test(k.url) ? 'mevzuat' : /anayasa|hudoc|karar/.test(k.url) ? 'karar' : 'resmi'
  let yayimlayan: string | undefined
  try {
    yayimlayan = k.url ? new URL(k.url).hostname.replace(/^www\./, '') : undefined
  } catch {}
  const d = await payload.create({
    collection: 'kaynaklar',
    data: { baslik: k.baslik, url: k.url, aciklama: k.aciklama, tur, yayimlayan, erisimTarihi: new Date().toISOString() } as never,
    req,
  })
  return d.id
}

const idler = (x: unknown): number[] =>
  Array.isArray(x) ? x.map((v) => (typeof v === 'object' && v ? (v as { id: number }).id : (v as number))).filter(Boolean) : []

export type AktarimSonucu = {
  islem: 'olusturuldu' | 'guncellendi'
  koleksiyon: string
  id: number
  baslik: string
  notlar: string[]
}

/** Onaylanan Notion sayfasını panelde TASLAK olarak oluşturur veya günceller */
export async function aktar(req: PayloadRequest, tur: IcerikTuru, notionId: string): Promise<AktarimSonucu> {
  const { payload } = req
  const veri = await onizle(tur, notionId)
  const koleksiyon = KOLEKSIYON[tur]
  const notlar = [...veri.uyarilar]

  // Mevcut kayıt: önce Notion kimliğiyle, yoksa aynı başlıklı (Notion'suz) kayıtla eşleştir
  let mevcut = (await siteKaydiBul(payload, tur, veri.notionId)) as (SiteKaydi & Record<string, unknown>) | null
  if (!mevcut) {
    const where: Where =
      tur === 'rehber' && veri.alanlar.kod
        ? { kod: { equals: veri.alanlar.kod as string } }
        : { baslik: { equals: veri.baslik } }
    const r = await payload.find({ collection: koleksiyon, where, draft: true, limit: 1, depth: 0, overrideAccess: true })
    const aday = r.docs[0] as unknown as (SiteKaydi & Record<string, unknown> & { notionId?: string }) | undefined
    if (aday && !aday.notionId) {
      mevcut = aday
      notlar.push('Panelde aynı adlı bir kayıt vardı; yeni kayıt açmak yerine o güncellendi ve Notion sayfasına bağlandı.')
    }
  } else {
    // Ayrıntılı alanlar için tam kaydı al
    mevcut = (await payload.findByID({ collection: koleksiyon, id: mevcut.id, draft: true, depth: 0, overrideAccess: true })) as never
  }

  // Anılan günlükleri (ör. “Kaynak günlük”) panel kayıtlarına bağla
  const anilanYazilar: number[] = []
  for (const sid of veri.anilanSayfalar) {
    const r = await payload.find({ collection: 'yazilar', where: { notionId: { equals: sid } }, draft: true, limit: 1, depth: 0, overrideAccess: true })
    if (r.docs[0]) anilanYazilar.push(r.docs[0].id as number)
  }

  const ortak = {
    notionId: veri.notionId,
    notionGuncelleme: veri.notionGuncelleme,
    _status: 'draft' as const,
  }

  let data: Record<string, unknown>
  if (tur === 'rehber') {
    const kaynakIdleri: number[] = []
    for (const k of veri.kaynaklar) kaynakIdleri.push(await kaynakBulVeyaOlustur(payload, k, req))
    const kaynakYazi = anilanYazilar[0]
    const a = veri.alanlar as Record<string, unknown> & { aileDeneyimleri: { metin: string }[] }
    data = {
      ...a,
      ...ortak,
      aileDeneyimleri: a.aileDeneyimleri.map((d) => ({ ...d, kaynakYazi })),
      kaynaklar: [...new Set([...idler(mevcut?.kaynaklar), ...kaynakIdleri])],
      ilgiliYazilar: [...new Set([...idler(mevcut?.ilgiliYazilar), ...anilanYazilar])],
    }
    if (mevcut) {
      // Panelde bilinçli değiştirilmiş olabilecek alanlara dokunma
      delete data.kategori
      if (mevcut.ozet) delete data.ozet
      const inceleme = mevcut.hukukcuIncelemesi as { durum?: string } | undefined
      if (inceleme?.durum === 'onaylandi') {
        data.hukukcuIncelemesi = { ...inceleme, durum: 'bekliyor' }
        notlar.push('Rehberin içeriği değiştiği için hukukçu incelemesi “Bekliyor” durumuna alındı.')
      }
    }
  } else {
    const a = veri.alanlar as Record<string, unknown>
    // Editörün kendi notlarını koru; yalnızca önceki Notion bölümünü yenile
    const ISARET = '=== Notion’dan ayıklanan bölümler'
    const oncekiNot = String(mevcut?.ozelNotlar || '').split(ISARET)[0].trim()
    const yeniNot = veri.ayiklanan ? `${ISARET} (${new Date().toLocaleDateString('tr-TR')}) ===\n\n${veri.ayiklanan}` : ''
    data = {
      ...a,
      ...ortak,
      ozelNotlar: [oncekiNot, yeniNot].filter(Boolean).join('\n\n'),
    }
    if (mevcut) {
      // Spot, kapak, bağlantılar ve öne çıkarma panelde yönetilir
      if (mevcut.ozet) delete data.ozet
      if (mevcut.yayinTarihi) delete data.yayinTarihi
      if (mevcut.gun && !a.gun) delete data.gun
    } else {
      data.yazar = req.user?.id
    }
  }
  if (tur === 'rehber' && veri.ayiklanan) {
    const onceki = (mevcut?.hukukcuIncelemesi as { not?: string } | undefined)?.not
    data.hukukcuIncelemesi = {
      ...((data.hukukcuIncelemesi as object) || (mevcut?.hukukcuIncelemesi as object) || {}),
      not: [onceki, `Notion’dan ayıklanan bölümler:\n${veri.ayiklanan}`].filter(Boolean).join('\n\n'),
    }
  }

  if (mevcut) {
    const d = await payload.update({
      collection: koleksiyon,
      id: mevcut.id,
      data: data as never,
      draft: true,
      req,
      context: { yenilemeYok: true },
    })
    if (mevcut._status === 'published')
      notlar.push('Sitedeki yayımlanmış sürüm değişmedi. Güncelleme taslak olarak kaydedildi; panelde inceleyip “Yayınla” deyin.')
    return { islem: 'guncellendi', koleksiyon, id: d.id as number, baslik: veri.baslik, notlar }
  }
  const d = await payload.create({ collection: koleksiyon, data: data as never, draft: true, req, context: { yenilemeYok: true } })
  return { islem: 'olusturuldu', koleksiyon, id: d.id as number, baslik: veri.baslik, notlar }
}
