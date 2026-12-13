import Link from 'next/link'
import React from 'react'

import { ayarlarAl, liste } from '@/lib/veri'
import type { Sayfalar } from '@/payload-types'

import { BugununTarihi } from './BugununTarihi'
import { Ayrac, Ikon } from './Ikon'

const menu = [
  { href: '/gunlukler', etiket: 'Günlükler' },
  { href: '/atlas', etiket: 'Cezaevi Atlası' },
  { href: '/dusunce', etiket: 'Düşünce' },
  { href: '/hafiza', etiket: 'Hafıza' },
  { href: '/kaynaklar/kitaplik', etiket: 'Kaynaklar' },
]

export function Logo({ kucuk = false }: { kucuk?: boolean }) {
  return (
    <Link href="/" className={`logo${kucuk ? ' logo--kucuk' : ''}`} aria-label="Adalet Defteri ana sayfa">
      <Ayrac yukseklik={kucuk ? 27 : 50} />
      <span className="logo__ad">Adalet Defteri</span>
    </Link>
  )
}

export async function Ust() {
  const ayar = await ayarlarAl()
  return (
    <header className="ust">
      <a className="atla" href="#icerik">
        İçeriğe geç
      </a>
      <div className="ust__bant">
        <div className="kap">
          <span className="kunye">
            <BugununTarihi />
          </span>
          <nav aria-label="Yardımcı menü">
            <Link href="/hakkimizda">Hakkımızda</Link>
            <Link href="/hakkimizda/yayin-ilkeleri">Yayın İlkeleri</Link>
            <Link href="/hakkimizda/iletisim">İletişim</Link>
            <Link href="/arama" aria-label="Sitede ara">
              <Ikon ad="arama" />
            </Link>
          </nav>
        </div>
      </div>
      <div className="kap">
        <div className="ust__kunye">
          <Logo />
          <p className="slogan">{ayar.slogan || 'Her hükmün üzerinde zamanın hükmü vardır.'}</p>
        </div>
        <nav className="ust__menu" aria-label="Ana menü">
          {menu.map((m) => (
            <Link key={m.href} href={m.href}>
              {m.etiket}
            </Link>
          ))}
          <Link className="dugme dugme--birincil" href="/aile-rehberi">
            Aile Rehberi
          </Link>
        </nav>
      </div>

      <div className="ust__mobil">
        <div className="ust__mobil-satir">
          <Logo kucuk />
          <div className="ust__mobil-sag">
            <Link href="/arama" aria-label="Sitede ara">
              <Ikon ad="arama" boyut={24} />
            </Link>
            <details>
              <summary aria-label="Menüyü aç">
                <Ikon ad="menu" boyut={24} />
              </summary>
              <nav className="ust__mobil-panel" aria-label="Mobil menü">
                {menu.map((m) => (
                  <Link key={m.href} href={m.href}>
                    {m.etiket}
                  </Link>
                ))}
                <Link href="/hakkimizda">Hakkımızda</Link>
                <Link className="dugme dugme--birincil" href="/aile-rehberi">
                  Aile Rehberi
                </Link>
              </nav>
            </details>
          </div>
        </div>
      </div>
    </header>
  )
}

export async function Alt() {
  const ayar = await ayarlarAl()
  const sayfalar = await liste<Sayfalar>('sayfalar', { sort: 'sira', depth: 0 })
  return (
    <footer className="alt">
      <div className="kap">
        <div className="alt__ust">
          <div className="alt__marka">
            <span className="logo__ad">Adalet Defteri</span>
            <p className="alinti">“{ayar.altBilgiAlintisi || 'Adalet yalnızca bizim gibi düşünenler için talep edildiğinde, adalet olmaktan çıkar.'}”</p>
            <p>{ayar.altBilgiMetni}</p>
          </div>
          <div className="alt__sutun">
            <h2>Bölümler</h2>
            <Link href="/aile-rehberi">Aile Rehberi</Link>
            <Link href="/atlas">Cezaevi Atlası</Link>
            <Link href="/gunlukler">Günlükler</Link>
            <Link href="/dusunce">Düşünce</Link>
            <Link href="/hafiza">Hafıza</Link>
            <Link href="/kaynaklar/kitaplik">Kitaplık</Link>
          </div>
          <div className="alt__sutun">
            <h2>Hakkımızda</h2>
            {sayfalar.map((s) => (
              <Link key={s.id} href={s.slug === 'hakkimizda' ? '/hakkimizda' : `/hakkimizda/${s.slug}`}>
                {s.baslik}
              </Link>
            ))}
          </div>
          <div className="alt__sutun">
            <h2>Acil başvuru</h2>
            <a href="https://www.istanbulbarosu.org.tr/" target="_blank" rel="noreferrer">
              İstanbul Barosu
            </a>
            <a href="https://www.mevzuat.gov.tr/" target="_blank" rel="noreferrer">
              Mevzuat Bilgi Sistemi
            </a>
            <a href="https://cte.adalet.gov.tr/" target="_blank" rel="noreferrer">
              Ceza ve Tevkifevleri Genel Müdürlüğü
            </a>
          </div>
        </div>
        <div className="alt__dip">
          <span>© {new Date().getFullYear()} Adalet Defteri · Kuruluş: 7 Aralık 2026</span>
          <span>
            İçerikler genel bilgilendirme amaçlıdır; hukuki danışmanlığın yerini almaz. ·{' '}
            <a href="/rss.xml">RSS: Yazılar</a> · <a href="/aile-rehberi/rss.xml">RSS: Aile Rehberi</a>
          </span>
        </div>
      </div>
    </footer>
  )
}
