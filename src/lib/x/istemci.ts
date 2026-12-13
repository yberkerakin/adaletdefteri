/** X API: OAuth 2.0 (PKCE) ve makale (Article) uç noktaları */
import type { Payload } from 'payload'

import { coz, sifrele } from './sifre'

const API = () => process.env.X_API_URL || 'https://api.x.com'
const YETKI = () => process.env.X_AUTH_URL || 'https://x.com/i/oauth2/authorize'
export const KAPSAMLAR = ['tweet.read', 'tweet.write', 'users.read', 'offline.access']

export class XHatasi extends Error {
  constructor(
    mesaj: string,
    public durum?: number,
  ) {
    super(mesaj)
  }
}

// Vercel'e yapıştırılırken araya giren boşluk/satır sonu, X'in istemciyi tanımamasına yol açar
const ortam = (ad: string) => (process.env[ad] || '').trim()
const istemciId = () => ortam('X_CLIENT_ID')
const istemciSirri = () => ortam('X_CLIENT_SECRET')
export const istemciOzeti = () => {
  const id = istemciId()
  return id ? `${id.slice(0, 6)}…${id.slice(-4)} (${id.length} karakter)` : ''
}
export const xHazirMi = () => Boolean(istemciId())

export const geriDonusAdresi = () =>
  `${(process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000').trim().replace(/\/+$/, '')}/api/x/geri-donus`

export function yetkiAdresi(state: string, challenge: string) {
  const u = new URL(YETKI())
  u.search = new URLSearchParams({
    response_type: 'code',
    client_id: istemciId(),
    redirect_uri: geriDonusAdresi(),
    scope: KAPSAMLAR.join(' '),
    state,
    code_challenge: challenge,
    code_challenge_method: 'S256',
  }).toString()
  return u.toString()
}

type Jeton = { access_token: string; refresh_token?: string; expires_in?: number; scope?: string }

async function jetonIstegi(govde: Record<string, string>): Promise<Jeton> {
  const basliklar: Record<string, string> = { 'Content-Type': 'application/x-www-form-urlencoded' }
  if (istemciSirri()) {
    basliklar.Authorization =
      'Basic ' + Buffer.from(`${istemciId()}:${istemciSirri()}`).toString('base64')
  }
  const r = await fetch(`${API()}/2/oauth2/token`, {
    method: 'POST',
    headers: basliklar,
    body: new URLSearchParams({ client_id: istemciId(), ...govde }).toString(),
    cache: 'no-store',
  })
  const j = (await r.json().catch(() => ({}))) as Jeton & { error?: string; error_description?: string }
  if (!r.ok || !j.access_token)
    throw new XHatasi(`X oturum açma hatası: ${j.error_description || j.error || r.status}`, r.status)
  return j
}

export const koduJetonaCevir = (code: string, verifier: string) =>
  jetonIstegi({ grant_type: 'authorization_code', code, redirect_uri: geriDonusAdresi(), code_verifier: verifier })

async function xIstegi<T>(yol: string, jeton: string, govde?: unknown): Promise<T> {
  const r = await fetch(`${API()}${yol}`, {
    method: govde === undefined ? 'GET' : 'POST',
    headers: { Authorization: `Bearer ${jeton}`, 'Content-Type': 'application/json' },
    body: govde === undefined ? undefined : JSON.stringify(govde),
    cache: 'no-store',
  })
  const j = (await r.json().catch(() => ({}))) as T & {
    detail?: string
    title?: string
    errors?: { message?: string; detail?: string }[]
  }
  if (!r.ok) {
    const ayrinti = j.detail || j.errors?.map((e) => e.message || e.detail).join('; ') || j.title || ''
    let mesaj = `X yanıtı ${r.status}${ayrinti ? `: ${ayrinti}` : ''}`
    if (r.status === 402) mesaj += ' — X geliştirici hesabınızda kredi bitmiş olabilir.'
    if (r.status === 403) mesaj += ' — Hesabın makale yayımlama yetkisi (X Premium) veya uygulama izinleri eksik olabilir.'
    throw new XHatasi(mesaj, r.status)
  }
  return j
}

export const benKimim = (jeton: string) =>
  xIstegi<{ data: { id: string; username: string; name: string } }>('/2/users/me', jeton)

/* ------------------------------------------------------------------ */
/* Saklama ve yenileme                                                  */
/* ------------------------------------------------------------------ */

type Kayit = {
  kullaniciAdi?: string | null
  kullaniciId?: string | null
  erisim?: string | null
  yenileme?: string | null
  sonKullanma?: string | null
  baglanmaTarihi?: string | null
}

export async function baglantiyiKaydet(payload: Payload, jeton: Jeton, kullanici?: { id: string; username: string }) {
  await payload.updateGlobal({
    slug: 'x-baglantisi',
    overrideAccess: true,
    data: {
      erisim: sifrele(jeton.access_token),
      ...(jeton.refresh_token ? { yenileme: sifrele(jeton.refresh_token) } : {}),
      sonKullanma: new Date(Date.now() + (jeton.expires_in || 7200) * 1000 - 60_000).toISOString(),
      ...(kullanici ? { kullaniciAdi: kullanici.username, kullaniciId: kullanici.id, baglanmaTarihi: new Date().toISOString() } : {}),
    } as never,
  })
}

export async function baglantiyiKes(payload: Payload) {
  await payload.updateGlobal({
    slug: 'x-baglantisi',
    overrideAccess: true,
    data: { erisim: null, yenileme: null, sonKullanma: null, kullaniciAdi: null, kullaniciId: null, baglanmaTarihi: null } as never,
  })
}

export async function baglantiDurumu(payload: Payload) {
  const k = (await payload.findGlobal({ slug: 'x-baglantisi', overrideAccess: true, depth: 0 })) as Kayit
  return { bagli: Boolean(k.erisim && k.kullaniciAdi), kullaniciAdi: k.kullaniciAdi || null, baglanmaTarihi: k.baglanmaTarihi || null }
}

/** Geçerli erişim anahtarını verir; süresi dolmuşsa yeniler */
export async function erisimAnahtari(payload: Payload): Promise<string> {
  const k = (await payload.findGlobal({ slug: 'x-baglantisi', overrideAccess: true, depth: 0 })) as Kayit
  const erisim = coz(k.erisim)
  if (!erisim) throw new XHatasi('X hesabı bağlı değil. Panel → Yönetim → X bağlantısı bölümünden bağlayın.')
  if (k.sonKullanma && new Date(k.sonKullanma).getTime() > Date.now()) return erisim
  const yenileme = coz(k.yenileme)
  if (!yenileme) throw new XHatasi('X oturumunun süresi doldu. X bağlantısı bölümünden hesabı yeniden bağlayın.')
  const jeton = await jetonIstegi({ grant_type: 'refresh_token', refresh_token: yenileme })
  await baglantiyiKaydet(payload, jeton)
  return jeton.access_token
}

/* ------------------------------------------------------------------ */
/* Makale                                                               */
/* ------------------------------------------------------------------ */

export type IcerikDurumu = {
  blocks: {
    key?: string
    text: string
    type: string
    inline_style_ranges?: { offset: number; length: number; style: string }[]
    entity_ranges?: { key: number; offset: number; length: number }[]
  }[]
  entities: { key: number; value: { type: string; mutability: string; data: Record<string, unknown> } }[]
}

export async function makaleYayimla(payload: Payload, baslik: string, icerik: IcerikDurumu) {
  const jeton = await erisimAnahtari(payload)
  const taslak = await xIstegi<{ data: { id: string } }>('/2/articles/draft', jeton, { title: baslik, content_state: icerik })
  const yayin = await xIstegi<{ data: { post_id: string } }>(`/2/articles/${taslak.data.id}/publish`, jeton, {})
  return { makaleId: taslak.data.id, gonderiId: yayin.data.post_id }
}
