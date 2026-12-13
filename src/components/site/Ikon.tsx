import React from 'react'

const yollar: Record<string, React.ReactNode> = {
  ok: <path d="M5 12h14M13 6l6 6-6 6" />,
  arama: (
    <>
      <circle cx="11" cy="11" r="6.5" />
      <path d="M16 16l4.5 4.5" />
    </>
  ),
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  konum: (
    <>
      <path d="M12 21s-6.5-6.2-6.5-11a6.5 6.5 0 0113 0c0 4.8-6.5 11-6.5 11z" />
      <circle cx="12" cy="10" r="2.3" />
    </>
  ),
  dis: <path d="M14 5h5v5M19 5l-8 8M17 14v5H5V7h5" />,
  saat: (
    <>
      <circle cx="12" cy="12" r="8" />
      <path d="M12 7.5V12l3 2" />
    </>
  ),
  telefon: (
    <path d="M6.5 4h3l1.5 4-2 1.3a10 10 0 005.7 5.7L16 13l4 1.5v3a2 2 0 01-2 2A15 15 0 014.5 6a2 2 0 012-2z" />
  ),
  kapat: <path d="M6 6l12 12M18 6L6 18" />,
}

export type IkonAdi = keyof typeof yollar

export function Ikon({ ad, boyut = 20, className }: { ad: IkonAdi; boyut?: number; className?: string }) {
  return (
    <svg
      width={boyut}
      height={boyut}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      {yollar[ad]}
    </svg>
  )
}

export function Ayrac({ yukseklik = 50 }: { yukseklik?: number }) {
  return (
    <svg width={yukseklik * 0.4} height={yukseklik} viewBox="0 0 16 40" aria-hidden="true">
      <path d="M0 0h16v40l-8-7-8 7z" fill="#782E32" />
    </svg>
  )
}
