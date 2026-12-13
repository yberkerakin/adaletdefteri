import React from 'react'

import { Dugme } from '@/components/site/Temel'

export default function Bulunamadi() {
  return (
    <div className="kap sayfa-bas" style={{ paddingBottom: 120, alignItems: 'flex-start' }}>
      <p className="ust-etiket">404</p>
      <h1 className="h1">Aradığınız sayfa bulunamadı.</h1>
      <p className="giris ikincil">Sayfa taşınmış ya da henüz yayımlanmamış olabilir.</p>
      <div className="rehber-bandi__dugmeler" style={{ marginTop: 16 }}>
        <Dugme href="/aile-rehberi">Aile Rehberine Git</Dugme>
        <Dugme href="/" tur="ikincil" ok={false}>
          Ana sayfa
        </Dugme>
      </div>
    </div>
  )
}
