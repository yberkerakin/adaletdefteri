/** X uç noktaları: /api/x/... (bağlama yalnızca yönetici; yayımlama yönetici ve editör) */
import type { Endpoint, PayloadRequest } from 'payload'

import type { Kisiler, MahpuslukDonemleri, Yazilar } from '@/payload-types'

import { rolu } from '../yardimcilar'
import { kisidenMakale, type XMakalesi, yazidanMakale } from './donustur'
import {
  baglantiDurumu,
  baglantiyiKaydet,
  baglantiyiKes,
  benKimim,
  geriDonusAdresi,
  istemciOzeti,
  koduJetonaCevir,
  makaleYayimla,
  XHatasi,
  xHazirMi,
  yetkiAdresi,
} from './istemci'
import { coz, rastgele, s256, sifrele } from './sifre'

const CEREZ = 'ad_x_oauth'
const SINIR = 10_000

const hata = (mesaj: string, durum = 400) => Response.json({ hata: mesaj }, { status: durum })
const editorMu = (req: PayloadRequest) => ['yonetici', 'editor'].includes(rolu(req.user) || '')

function cerezOku(req: PayloadRequest, ad: string) {
  const c = req.headers.get('cookie') || ''
  const m = c.split(/;\s*/).find((p) => p.startsWith(`${ad}=`))
  return m ? decodeURIComponent(m.slice(ad.length + 1)) : null
}

type Hedef = { koleksiyon: 'yazilar' | 'kisiler'; id: number }

function hedefAl(req: PayloadRequest): Hedef | null {
  const u = new URL(req.url || '', 'http://x')
  const koleksiyon = u.searchParams.get('koleksiyon')
  const id = Number(u.searchParams.get('id'))
  if ((koleksiyon !== 'yazilar' && koleksiyon !== 'kisiler') || !Number.isFinite(id) || id <= 0) return null
  return { koleksiyon, id }
}

/** Sitede YAYIMLANMIŞ sürümü X makalesine çevirir (taslaklar asla gitmez) */
async function sonPaylasim(req: PayloadRequest, h: Hedef) {
  const r = await req.payload.find({
    collection: 'x-paylasimlari',
    where: { and: [{ koleksiyon: { equals: h.koleksiyon } }, { kayitId: { equals: h.id } }] },
    sort: '-createdAt',
    limit: 5,
    depth: 0,
    overrideAccess: true,
  })
  const docs = r.docs as { durum?: string; baglanti?: string; hata?: string; createdAt: string; onaylayan?: string }[]
  return { yayimlanan: docs.find((d) => d.durum === 'yayimlandi') || null, son: docs[0] || null }
}

async function makaleHazirla(req: PayloadRequest, h: Hedef): Promise<{ makale: XMakalesi; doc: Yazilar | Kisiler }> {
  const { payload } = req
  const r = await payload.find({
    collection: h.koleksiyon,
    where: { and: [{ id: { equals: h.id } }, { _status: { equals: 'published' } }] },
    depth: 2,
    limit: 1,
    overrideAccess: true,
  })
  const doc = r.docs[0] as Yazilar | Kisiler | undefined
  if (!doc) throw new XHatasi('Bu kayıt sitede yayımlanmamış. Önce “Yayınla”ya basın; X’e yalnızca sitedeki yayımlanmış sürüm gönderilir.')
  if (h.koleksiyon === 'yazilar') return { makale: yazidanMakale(doc as Yazilar), doc }
  const d = await payload.find({
    collection: 'mahpusluk-donemleri',
    where: { and: [{ kisi: { equals: h.id } }, { _status: { equals: 'published' } }] },
    sort: 'baslangic',
    depth: 0,
    limit: 100,
    overrideAccess: true,
  })
  return { makale: kisidenMakale(doc as Kisiler, d.docs as MahpuslukDonemleri[]), doc }
}

export const xUcNoktalari: Endpoint[] = [
  {
    path: '/x/durum',
    method: 'get',
    handler: async (req) => {
      if (!req.user) return hata('Giriş yapın', 401)
      const d = await baglantiDurumu(req.payload)
      return Response.json({ ...d, ayarli: xHazirMi(), geriDonus: geriDonusAdresi(), istemci: istemciOzeti(), yonetici: rolu(req.user) === 'yonetici' })
    },
  },
  {
    path: '/x/baglan',
    method: 'get',
    handler: async (req) => {
      if (rolu(req.user) !== 'yonetici') return hata('X hesabını yalnızca yönetici bağlayabilir.', 403)
      if (!xHazirMi()) return hata('X_CLIENT_ID ve X_CLIENT_SECRET tanımlı değil.', 400)
      const state = rastgele(24)
      const verifier = rastgele(48)
      const cerez = sifrele(JSON.stringify({ state, verifier, k: req.user!.id }))
      return new Response(null, {
        status: 302,
        headers: {
          Location: yetkiAdresi(state, s256(verifier)),
          'Set-Cookie': `${CEREZ}=${encodeURIComponent(cerez)}; Path=/api/x; HttpOnly; Secure; SameSite=Lax; Max-Age=600`,
        },
      })
    },
  },
  {
    path: '/x/geri-donus',
    method: 'get',
    handler: async (req) => {
      const u = new URL(req.url || '', 'http://x')
      const don = (durum: string) =>
        new Response(null, {
          status: 302,
          headers: {
            Location: `/admin/globals/x-baglantisi?x=${durum}`,
            'Set-Cookie': `${CEREZ}=; Path=/api/x; HttpOnly; Secure; SameSite=Lax; Max-Age=0`,
          },
        })
      if (rolu(req.user) !== 'yonetici') return don('yetki')
      if (u.searchParams.get('error')) return don('iptal')
      const saklanan = coz(cerezOku(req, CEREZ))
      if (!saklanan) return don('sure')
      const { state, verifier, k } = JSON.parse(saklanan) as { state: string; verifier: string; k: number }
      if (state !== u.searchParams.get('state') || k !== req.user!.id) return don('gecersiz')
      try {
        const jeton = await koduJetonaCevir(u.searchParams.get('code') || '', verifier)
        const ben = await benKimim(jeton.access_token)
        await baglantiyiKaydet(req.payload, jeton, ben.data)
        return don('tamam')
      } catch (e) {
        req.payload.logger.error({ msg: 'X bağlantısı kurulamadı', err: e })
        return don('hata')
      }
    },
  },
  {
    path: '/x/kes',
    method: 'post',
    handler: async (req) => {
      if (rolu(req.user) !== 'yonetici') return hata('Yalnızca yönetici', 403)
      await baglantiyiKes(req.payload)
      return Response.json({ tamam: true })
    },
  },
  {
    path: '/x/onizleme',
    method: 'get',
    handler: async (req) => {
      if (!editorMu(req)) return hata('Bu işlem için editör veya yönetici olmalısınız.', 403)
      const h = hedefAl(req)
      if (!h) return hata('Geçersiz istek')
      try {
        const { makale } = await makaleHazirla(req, h)
        const d = await baglantiDurumu(req.payload)
        return Response.json({
          baslik: makale.baslik,
          duzMetin: makale.duzMetin,
          uzunluk: makale.uzunluk,
          sinir: SINIR,
          notlar: makale.notlar,
          siteBaglantisi: makale.siteBaglantisi,
          hesap: d.kullaniciAdi,
          gecmis: await sonPaylasim(req, h),
        })
      } catch (e) {
        return hata(e instanceof Error ? e.message : 'Önizleme hazırlanamadı')
      }
    },
  },
  {
    path: '/x/yayimla',
    method: 'post',
    handler: async (req) => {
      if (!editorMu(req)) return hata('Bu işlem için editör veya yönetici olmalısınız.', 403)
      const h = hedefAl(req)
      if (!h) return hata('Geçersiz istek')
      const { payload } = req
      try {
        const { makale } = await makaleHazirla(req, h)
        const { yayimlanan } = await sonPaylasim(req, h)
        if (yayimlanan)
          return hata(
            `Bu kayıt zaten X’te yayımlandı: ${yayimlanan.baglanti || ''}. Yeniden yayımlamak için önce X paylaşım geçmişindeki satırı silin.`,
            409,
          )
        if (makale.uzunluk > SINIR)
          return hata(
            `Metin X makale sınırını aşıyor (${makale.uzunluk.toLocaleString('tr-TR')} / ${SINIR.toLocaleString('tr-TR')} karakter). Yazıyı bölüp iki makale olarak yayımlamayı düşünün.`,
          )
        const durum = await baglantiDurumu(payload)
        const kayit = {
          baslik: makale.baslik,
          koleksiyon: h.koleksiyon,
          kayitId: h.id,
          onaylayan: (req.user as { ad?: string } | null)?.ad || String(req.user?.id),
        }
        try {
          const { makaleId, gonderiId } = await makaleYayimla(payload, makale.baslik, makale.icerik)
          const baglanti = `https://x.com/${durum.kullaniciAdi || 'i'}/status/${gonderiId}`
          await payload.create({
            collection: 'x-paylasimlari',
            overrideAccess: true,
            data: { ...kayit, durum: 'yayimlandi', makaleId, gonderiId, baglanti },
          })
          return Response.json({ tamam: true, baglanti, notlar: makale.notlar })
        } catch (e) {
          const mesaj = e instanceof Error ? e.message : 'X’e gönderilemedi'
          await payload.create({ collection: 'x-paylasimlari', overrideAccess: true, data: { ...kayit, durum: 'hata', hata: mesaj } })
          return hata(mesaj, 502)
        }
      } catch (e) {
        return hata(e instanceof Error ? e.message : 'Beklenmeyen hata')
      }
    },
  },
]
