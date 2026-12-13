import React from 'react'
import '@fontsource/cormorant-garamond/600.css'
import '@fontsource/cormorant-garamond/700.css'

const Ayrac = ({ h = 34 }: { h?: number }) => (
  <svg width={h * 0.4} height={h} viewBox="0 0 16 40" aria-hidden="true">
    <path d="M0 0h16v40l-8-7-8 7z" fill="#782E32" />
  </svg>
)

/** Giriş ekranındaki logo */
export const Logo = () => (
  <div className="ad-logo">
    <Ayrac h={44} />
    <div>
      <div className="ad-logo__ad">Adalet Defteri</div>
      <div className="ad-logo__alt">Yönetim paneli</div>
    </div>
  </div>
)

/** Kenar çubuğundaki küçük simge */
export const Ikon = () => <Ayrac h={26} />
