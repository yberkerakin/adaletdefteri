'use client'

import React, { useEffect, useState } from 'react'

type Durum = {
  bagli: boolean
  kullaniciAdi: string | null
  baglanmaTarihi: string | null
  ayarli: boolean
  geriDonus: string
  istemci?: string
  yonetici: boolean
}

const mesajlar: Record<string, string> = {
  tamam: 'X hesabı bağlandı.',
  iptal: 'Bağlantı X tarafında iptal edildi.',
  sure: 'Bağlanma süresi doldu, yeniden deneyin.',
  gecersiz: 'Güvenlik doğrulaması başarısız oldu, yeniden deneyin.',
  yetki: 'X hesabını yalnızca yönetici bağlayabilir.',
  hata: 'X ile bağlantı kurulamadı. Uygulama ayarlarını (geri dönüş adresi, izinler) kontrol edin.',
}

/** Panel → Yönetim → X bağlantısı */
export function XBaglantiDurumu() {
  const [d, setD] = useState<Durum | null>(null)
  const [bilgi, setBilgi] = useState<string | null>(null)

  const yukle = async () => {
    const r = await fetch('/api/x/durum', { credentials: 'include' })
    if (r.ok) setD(await r.json())
  }

  useEffect(() => {
    const p = new URLSearchParams(window.location.search).get('x')
    if (p && mesajlar[p]) setBilgi(mesajlar[p])
    yukle()
  }, [])

  const kes = async () => {
    await fetch('/api/x/kes', { method: 'POST', credentials: 'include' })
    setBilgi('Bağlantı kesildi.')
    yukle()
  }

  if (!d) return <p className="ad-x__metin">Yükleniyor…</p>

  return (
    <div className="ad-x ad-x--genis">
      {bilgi && <p className={bilgi.includes('bağlandı') ? 'ad-x__basari' : 'ad-x__uyari'}>{bilgi}</p>}
      {d.bagli ? (
        <>
          <p>
            Bağlı hesap: <strong>@{d.kullaniciAdi}</strong>
            {d.baglanmaTarihi && (
              <span className="ad-x__metin">
                {' '}
                · {new Intl.DateTimeFormat('tr-TR', { dateStyle: 'long' }).format(new Date(d.baglanmaTarihi))}
              </span>
            )}
          </p>
          <p className="ad-x__metin">
            Yazılar ve Hafıza kişi kayıtlarının kenar çubuğundaki “X’te makale” bölümünden, yalnızca sizin onayınızla
            makale yayımlanır. Otomatik gönderim yoktur.
          </p>
          {d.yonetici && (
            <div className="ad-x__dugmeler">
              <a className="ad-x__dugme ad-x__dugme--ikincil" href="/api/x/baglan">
                Başka hesapla yeniden bağla
              </a>
              <button type="button" className="ad-x__dugme ad-x__dugme--ikincil" onClick={kes}>
                Bağlantıyı kes
              </button>
            </div>
          )}
        </>
      ) : !d.ayarli ? (
        <div className="ad-notion__kurulum">
          <h3>Önce X uygulamasını tanımlayın</h3>
          <ol>
            <li>
              <a href="https://developer.x.com" target="_blank" rel="noreferrer">
                developer.x.com
              </a>{' '}
              → bir uygulama oluşturun. <strong>User authentication settings</strong> bölümünde: izin{' '}
              <strong>Read and write</strong>, tür <strong>Web App (Confidential client)</strong>.
            </li>
            <li>
              <strong>Callback URI</strong> olarak tam şunu yazın: <code>{d.geriDonus}</code>
            </li>
            <li>
              <strong>OAuth 2.0 Client ID</strong> ve <strong>Client Secret</strong> değerlerini Vercel’de{' '}
              <code>X_CLIENT_ID</code> ve <code>X_CLIENT_SECRET</code> olarak ekleyin (Secret) ve yeniden yayınlayın.
            </li>
          </ol>
        </div>
      ) : d.yonetici ? (
        <>
          <p className="ad-x__metin">
            X uygulaması tanımlı. Makalelerin yayımlanacağı hesapla X’te oturum açık olduğundan emin olun ve bağlayın.
          </p>
          <a className="ad-x__dugme" href="/api/x/baglan">
            X hesabını bağla
          </a>
          <p className="ad-x__metin">Geri dönüş adresi (X uygulamasında aynı olmalı): {d.geriDonus}</p>
          {d.istemci ? <p className="ad-x__metin">Kullanılan OAuth 2.0 Client ID: {d.istemci}</p> : null}
        </>
      ) : (
        <p className="ad-x__metin">X hesabını yalnızca yönetici bağlayabilir.</p>
      )}
    </div>
  )
}
