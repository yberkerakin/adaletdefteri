import type { AdminViewServerProps } from 'payload'
import { DefaultTemplate } from '@payloadcms/next/templates'
import { Gutter } from '@payloadcms/ui'
import React from 'react'

import { NotionListesi } from './NotionListesi'

/** Panel → /admin/notion : Notion’daki yazıları onaylayıp taslak olarak içe aktarma ekranı */
export function NotionAktar({ initPageResult, params, searchParams }: AdminViewServerProps) {
  const { req, permissions, visibleEntities, locale } = initPageResult
  const rol = (req.user as { rol?: string } | null)?.rol
  return (
    <DefaultTemplate
      i18n={req.i18n}
      locale={locale}
      params={params}
      payload={req.payload}
      permissions={permissions}
      searchParams={searchParams}
      user={req.user || undefined}
      visibleEntities={visibleEntities}
    >
      <Gutter>
        <div className="ad-notion">
          <div className="ad-pano__ust">
            <div>
              <div className="ad-pano__etiket">Notion</div>
              <h1 className="ad-pano__baslik">Notion’dan içe aktar</h1>
              <p className="ad-pano__metin">
                Notion’daki düzenlenmiş günlükler, Aile Rehberi ve Düşünce sayfaları burada listelenir. Önizleyin, uygunsa
                onaylayın: yazı panelde <strong>taslak</strong> olarak açılır. Siteye çıkması için yine “Yayınla”ya
                basmanız gerekir. Ham (özel) günlükler hiçbir zaman okunmaz.
              </p>
            </div>
          </div>
          {!req.user ? (
            <p>Bu sayfayı görmek için giriş yapın.</p>
          ) : rol !== 'yonetici' && rol !== 'editor' ? (
            <p>Bu ekranı yalnızca editör ve yöneticiler kullanabilir.</p>
          ) : (
            <NotionListesi />
          )}
        </div>
      </Gutter>
    </DefaultTemplate>
  )
}

/** Kenar menüsüne bağlantı */
export function NotionMenuBaglantisi() {
  return (
    <a href="/admin/notion" className="ad-menu-baglanti">
      ↧ Notion’dan içe aktar
    </a>
  )
}
