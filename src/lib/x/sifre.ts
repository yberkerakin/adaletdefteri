/** X anahtarlarını veritabanında PAYLOAD_SECRET'tan türetilen anahtarla şifreli tutar (AES-256-GCM) */
import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'crypto'

const anahtar = () => createHash('sha256').update(`x-baglantisi:${process.env.PAYLOAD_SECRET || ''}`).digest()

export function sifrele(duz: string): string {
  const iv = randomBytes(12)
  const c = createCipheriv('aes-256-gcm', anahtar(), iv)
  const veri = Buffer.concat([c.update(duz, 'utf8'), c.final()])
  return [iv, c.getAuthTag(), veri].map((b) => b.toString('base64url')).join('.')
}

export function coz(sifreli?: string | null): string | null {
  if (!sifreli) return null
  try {
    const [iv, etiket, veri] = sifreli.split('.').map((p) => Buffer.from(p, 'base64url'))
    const d = createDecipheriv('aes-256-gcm', anahtar(), iv)
    d.setAuthTag(etiket)
    return Buffer.concat([d.update(veri), d.final()]).toString('utf8')
  } catch {
    return null
  }
}

export const rastgele = (n = 32) => randomBytes(n).toString('base64url')
export const s256 = (s: string) => createHash('sha256').update(s).digest('base64url')
