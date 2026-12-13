import type { BasePayload, TypedUser } from 'payload'
import React from 'react'

type Props = { payload: BasePayload; user?: TypedUser | null }

const kisayollar = [
  { etiket: 'Notion’dan içe aktar', aciklama: 'Notion’daki yeni yazıları önizle ve onayla', href: '/admin/notion' },
  { etiket: 'Yeni günlük yaz', aciklama: 'Dışarıda Kalanlar dizisine yeni sayfa', href: '/admin/collections/yazilar/create' },
  { etiket: 'Yeni rehber', aciklama: 'Aile Rehberi için kontrol listesi ve adımlar', href: '/admin/collections/rehberler/create' },
  { etiket: 'Kurum ekle', aciklama: 'Cezaevi Atlası’na kampüs, kurum veya adliye', href: '/admin/collections/kurumlar/create' },
  { etiket: 'Kitap ekle', aciklama: 'Kitaplığa okuma notu', href: '/admin/collections/kitaplar/create' },
  { etiket: 'Hafıza kaydı', aciklama: 'Kişi, dava veya mahpusluk dönemi', href: '/admin/collections/kisiler/create' },
  { etiket: 'Görsel yükle', aciklama: 'Fotoğraf veya illüstrasyon', href: '/admin/collections/medya/create' },
]

export async function Pano({ payload, user }: Props) {
  const say = async (collection: 'yazilar' | 'rehberler' | 'kurumlar' | 'kisiler', where: object) => {
    try {
      const r = await payload.count({ collection, where: where as never, overrideAccess: true })
      return r.totalDocs
    } catch {
      return 0
    }
  }
  const [taslakYazi, bekleyenRehber, dogrulanmamisKurum, taslakKisi] = await Promise.all([
    say('yazilar', { _status: { equals: 'draft' } }),
    say('rehberler', { 'hukukcuIncelemesi.durum': { not_equals: 'onaylandi' } }),
    say('kurumlar', { 'dogrulama.durum': { not_equals: 'dogrulandi' } }),
    say('kisiler', { _status: { equals: 'draft' } }),
  ])
  const ad = (user as { ad?: string } | null)?.ad?.split(' ')[0]

  return (
    <div className="ad-pano">
      <div className="ad-pano__ust">
        <div>
          <div className="ad-pano__etiket">Adalet Defteri</div>
          <h2 className="ad-pano__baslik">{ad ? `Hoş geldin, ${ad}.` : 'Hoş geldiniz.'}</h2>
          <p className="ad-pano__metin">Sen hikâyeyi yaz; o hikâyeden başka insanların yolunu bulabileceği bir rehber oluşturalım.</p>
        </div>
        <a className="ad-pano__site" href="/" target="_blank" rel="noreferrer">
          Siteyi görüntüle ↗
        </a>
      </div>

      <div className="ad-pano__izgara">
        {kisayollar.map((k) => (
          <a key={k.href} className="ad-pano__kart" href={k.href}>
            <span className="ad-pano__kart-baslik">{k.etiket} →</span>
            <span className="ad-pano__kart-metin">{k.aciklama}</span>
          </a>
        ))}
      </div>

      <div className="ad-pano__durum">
        <a href="/admin/collections/yazilar?where[_status][equals]=draft">
          <strong>{taslakYazi}</strong> taslak yazı
        </a>
        <a href="/admin/collections/rehberler">
          <strong>{bekleyenRehber}</strong> rehber hukukçu onayı bekliyor
        </a>
        <a href="/admin/collections/kurumlar">
          <strong>{dogrulanmamisKurum}</strong> kurum doğrulama bekliyor
        </a>
        <a href="/admin/collections/kisiler">
          <strong>{taslakKisi}</strong> taslak Hafıza kaydı
        </a>
      </div>
    </div>
  )
}
