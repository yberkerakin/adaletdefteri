'use client'

import { useDocumentInfo } from '@payloadcms/ui'
import React, { useState } from 'react'

type Onizleme = {
  baslik: string
  duzMetin: string
  uzunluk: number
  sinir: number
  notlar: string[]
  siteBaglantisi: string
  hesap: string | null
  gecmis: {
    yayimlanan: { baglanti?: string; createdAt: string; onaylayan?: string } | null
    son: { durum?: string; hata?: string; createdAt: string } | null
  }
}

const tarih = (s: string) =>
  new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(
    new Date(s),
  )

/** Kenar çubuğu: “X’te makale olarak yayımla” — önizleme ve iki adımlı onay */
export function XPaylasim() {
  const { id, collectionSlug, hasPublishedDoc } = useDocumentInfo()
  const [onizleme, setOnizleme] = useState<Onizleme | null>(null)
  const [hata, setHata] = useState<string | null>(null)
  const [adim, setAdim] = useState<'kapali' | 'onizleme' | 'onay' | 'gonderiliyor' | 'tamam'>('kapali')
  const [baglanti, setBaglanti] = useState<string | null>(null)

  if (!id) return null
  const sorgu = `koleksiyon=${collectionSlug}&id=${id}`

  const ac = async () => {
    setHata(null)
    setAdim('onizleme')
    const r = await fetch(`/api/x/onizleme?${sorgu}`, { credentials: 'include' })
    const j = await r.json()
    if (!r.ok) {
      setHata(j.hata)
      setOnizleme(null)
      return
    }
    setOnizleme(j)
  }

  const yayimla = async () => {
    setAdim('gonderiliyor')
    setHata(null)
    const r = await fetch(`/api/x/yayimla?${sorgu}`, { method: 'POST', credentials: 'include' })
    const j = await r.json()
    if (!r.ok) {
      setHata(j.hata)
      setAdim('onizleme')
      return
    }
    setBaglanti(j.baglanti)
    setAdim('tamam')
  }

  const yayimlanan = onizleme?.gecmis?.yayimlanan
  const sinirAsildi = onizleme ? onizleme.uzunluk > onizleme.sinir : false

  return (
    <div className="ad-x">
      <div className="ad-x__baslik">X’te makale</div>
      {adim === 'kapali' && (
        <>
          <p className="ad-x__metin">
            {hasPublishedDoc
              ? 'Sitedeki yayımlanmış sürüm X’te makale olarak yayımlanabilir. Yalnızca siz onaylarsanız gönderilir.'
              : 'Önce sitede yayımlayın. X’e yalnızca yayımlanmış sürüm gönderilir.'}
          </p>
          <button type="button" className="ad-x__dugme ad-x__dugme--ikincil" onClick={ac} disabled={!hasPublishedDoc}>
            X önizlemesini aç
          </button>
        </>
      )}

      {adim !== 'kapali' && adim !== 'tamam' && (
        <>
          {!onizleme && !hata && <p className="ad-x__metin">Hazırlanıyor…</p>}
          {onizleme && (
            <>
              {yayimlanan ? (
                <p className="ad-x__basari">
                  Bu kayıt {tarih(yayimlanan.createdAt)} tarihinde X’te yayımlandı
                  {yayimlanan.onaylayan ? ` (onaylayan: ${yayimlanan.onaylayan})` : ''}.{' '}
                  {yayimlanan.baglanti && (
                    <a href={yayimlanan.baglanti} target="_blank" rel="noreferrer">
                      Makaleyi aç ↗
                    </a>
                  )}
                </p>
              ) : (
                <>
                  <dl className="ad-x__bilgi">
                    <dt>Hesap</dt>
                    <dd>{onizleme.hesap ? `@${onizleme.hesap}` : 'Bağlı değil'}</dd>
                    <dt>Başlık</dt>
                    <dd>{onizleme.baslik}</dd>
                    <dt>Uzunluk</dt>
                    <dd className={sinirAsildi ? 'ad-x__uyari' : undefined}>
                      {onizleme.uzunluk.toLocaleString('tr-TR')} / {onizleme.sinir.toLocaleString('tr-TR')} karakter
                    </dd>
                  </dl>
                  {onizleme.notlar.map((n) => (
                    <p key={n} className="ad-x__uyari">
                      {n}
                    </p>
                  ))}
                  <pre className="ad-x__onizleme">{onizleme.duzMetin}</pre>
                  {!onizleme.hesap ? (
                    <p className="ad-x__uyari">
                      X hesabı bağlı değil. <a href="/admin/globals/x-baglantisi">X bağlantısı</a> sayfasından bağlayın.
                    </p>
                  ) : adim === 'onay' || adim === 'gonderiliyor' ? (
                    <div className="ad-x__onay">
                      <strong>Emin misiniz?</strong> Bu metin @{onizleme.hesap} hesabında herkese açık bir makale olarak
                      yayımlanacak. X’te yayımlanan içerik sonradan silinse bile kopyalanmış olabilir.
                      <div className="ad-x__dugmeler">
                        <button type="button" className="ad-x__dugme" onClick={yayimla} disabled={adim === 'gonderiliyor'}>
                          {adim === 'gonderiliyor' ? 'Yayımlanıyor…' : 'Onaylıyorum, yayımla'}
                        </button>
                        <button type="button" className="ad-x__dugme ad-x__dugme--ikincil" onClick={() => setAdim('onizleme')}>
                          Vazgeç
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      className="ad-x__dugme"
                      onClick={() => setAdim('onay')}
                      disabled={sinirAsildi}
                    >
                      X’te makale olarak yayımla
                    </button>
                  )}
                  {onizleme.gecmis?.son?.durum === 'hata' && (
                    <p className="ad-x__metin">
                      Son deneme ({tarih(onizleme.gecmis.son.createdAt)}) başarısız oldu: {onizleme.gecmis.son.hata}
                    </p>
                  )}
                </>
              )}
            </>
          )}
          {hata && <p className="ad-x__hata">{hata}</p>}
          <button
            type="button"
            className="ad-x__kapat"
            onClick={() => {
              setAdim('kapali')
              setOnizleme(null)
              setHata(null)
            }}
          >
            Kapat
          </button>
        </>
      )}

      {adim === 'tamam' && (
        <p className="ad-x__basari">
          X’te yayımlandı.{' '}
          {baglanti && (
            <a href={baglanti} target="_blank" rel="noreferrer">
              Makaleyi aç ↗
            </a>
          )}
        </p>
      )}
    </div>
  )
}
