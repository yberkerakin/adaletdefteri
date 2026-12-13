'use client'

import React, { useCallback, useEffect, useState } from 'react'

type Tur = 'gunluk' | 'rehber' | 'dusunce'
type Oge = {
  notionId: string
  tur: Tur
  baslik: string
  sonDuzenleme: string
  notionUrl: string
  durum: 'yeni' | 'degisti' | 'guncel'
  site?: { id: number; koleksiyon: string; yayinda: boolean }
}
type Onizleme = {
  baslik: string
  alanlar: Record<string, unknown>
  kaynaklar: { baslik: string; url?: string }[]
  ayiklanan: string
  uyarilar: string[]
  duzMetin: string
}
type Sonuc = { islem: string; koleksiyon: string; id: number; baslik: string; notlar: string[] }

const grupAdi: Record<Tur, string> = {
  gunluk: 'Düzenlenmiş günlükler',
  rehber: 'Aile Rehberi',
  dusunce: 'Düşünce ve denemeler',
}
const durumAdi = { yeni: 'Yeni', degisti: 'Notion’da değişti', guncel: 'Güncel' }
const tarih = (s: string) =>
  new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }).format(new Date(s))

const ALAN_ADLARI: Record<string, string> = {
  kod: 'Kod',
  baslik: 'Başlık',
  tur: 'Tür',
  sira: 'Günlük no',
  gun: 'Kaçıncı gün',
  yayinTarihi: 'Tarih',
  okumaSuresi: 'Okuma süresi (dk)',
  surum: 'Sürüm',
  kategori: 'Bölüm',
  ozet: 'Spot / özet',
  kontrolListesi: 'Kontrol listesi',
  sozluk: 'Sözlük',
  aileDeneyimleri: 'Aile deneyimi',
}

const DEGER_ADLARI: Record<string, string> = {
  gunluk: 'Günlük',
  deneme: 'Deneme',
  hikaye: 'Hikâye',
  manifesto: 'Manifesto',
  'ilk-24-saat': 'İlk 24 Saat',
  'gozalti-ve-tutuklama': 'Gözaltı ve Tutuklama',
  'avukat-ve-hukuki-surecler': 'Avukat ve Hukuki Süreçler',
  'ilk-hafta': 'İlk Hafta',
  'cezaevi-ziyaretleri': 'Cezaevi Ziyaretleri',
  'telefon-egorus-mektup': 'Telefon, E-Görüş, Mektup',
  'kantin-para-esya': 'Kantin, Para ve Eşya Teslimi',
  'aile-hayati': 'Aile Hayatı ve İş Bölümü',
  dolandiricilik: 'Dolandırıcılıktan Korunma',
  'tahliye-ve-sonrasi': 'Tahliye ve Sonrası',
  'hukuki-sozluk': 'Hukuki Sözlük',
  destek: 'Belirsizlikle Yaşamak ve Destek',
}

function alanDegeri(k: string, v: unknown): string {
  if (v === undefined || v === null || v === '') return '—'
  if (typeof v === 'string' && DEGER_ADLARI[v]) return DEGER_ADLARI[v]
  if (k === 'yayinTarihi') return new Intl.DateTimeFormat('tr-TR', { dateStyle: 'long' }).format(new Date(String(v)))
  if (Array.isArray(v)) return `${v.length} öğe`
  return String(v)
}

export function NotionListesi() {
  const [ogeler, setOgeler] = useState<Oge[] | null>(null)
  const [hata, setHata] = useState<string | null>(null)
  const [kurulum, setKurulum] = useState(false)
  const [acik, setAcik] = useState<string | null>(null)
  const [onizleme, setOnizleme] = useState<Record<string, Onizleme | { hata: string }>>({})
  const [isleniyor, setIsleniyor] = useState<string | null>(null)
  const [sonuclar, setSonuclar] = useState<Record<string, Sonuc | { hata: string }>>({})

  const yukle = useCallback(async () => {
    setHata(null)
    setOgeler(null)
    try {
      const r = await fetch('/api/notion/liste', { credentials: 'include' })
      const j = await r.json()
      if (!r.ok) {
        setHata(j.hata || 'Liste alınamadı')
        setKurulum(Boolean(j.kurulum))
        setOgeler([])
        return
      }
      setOgeler(j.ogeler)
    } catch {
      setHata('Sunucuya ulaşılamadı.')
      setOgeler([])
    }
  }, [])

  useEffect(() => {
    yukle()
  }, [yukle])

  const onizle = async (o: Oge) => {
    if (acik === o.notionId) {
      setAcik(null)
      return
    }
    setAcik(o.notionId)
    if (onizleme[o.notionId]) return
    const r = await fetch(`/api/notion/onizleme?tur=${o.tur}&id=${o.notionId}`, { credentials: 'include' })
    const j = await r.json()
    setOnizleme((p) => ({ ...p, [o.notionId]: r.ok ? j : { hata: j.hata || 'Önizleme alınamadı' } }))
  }

  const aktar = async (o: Oge) => {
    setIsleniyor(o.notionId)
    try {
      const r = await fetch(`/api/notion/aktar?tur=${o.tur}&id=${o.notionId}`, { method: 'POST', credentials: 'include' })
      const j = await r.json()
      setSonuclar((p) => ({ ...p, [o.notionId]: r.ok ? j : { hata: j.hata || 'Aktarılamadı' } }))
      if (r.ok) {
        setOgeler((liste) =>
          (liste || []).map((x) =>
            x.notionId === o.notionId
              ? { ...x, durum: 'guncel', site: { id: j.id, koleksiyon: j.koleksiyon, yayinda: x.site?.yayinda || false } }
              : x,
          ),
        )
      }
    } finally {
      setIsleniyor(null)
    }
  }

  if (ogeler === null) return <p className="ad-notion__bilgi">Notion okunuyor…</p>

  if (kurulum)
    return (
      <div className="ad-notion__kurulum">
        <h2>Notion bağlantısını kurun</h2>
        <ol>
          <li>
            <a href="https://www.notion.so/profile/integrations" target="_blank" rel="noreferrer">
              notion.so/profile/integrations
            </a>{' '}
            adresinde <strong>Yeni entegrasyon</strong> oluşturun (tür: Dahili / Internal, çalışma alanı: Adalet Defteri’nin
            bulunduğu alan). Yalnızca <strong>İçerik okuma</strong> yetkisi yeterli.
          </li>
          <li>Oluşan <strong>Internal Integration Secret</strong> anahtarını kopyalayın.</li>
          <li>
            Vercel → Settings → Environment Variables’a <code>NOTION_TOKEN</code> adıyla ekleyin (Secret), sonra
            Redeploy edin.
          </li>
          <li>
            Notion’da <strong>02 — Düzenlenmiş Günlükler</strong>, <strong>03 — Aile Rehberi</strong> ve{' '}
            <strong>05 — Düşünce ve Denemeler</strong> sayfalarını açın; her birinde ⋯ → <strong>Bağlantılar</strong> →
            oluşturduğunuz entegrasyonu ekleyin. Ham günlükler sayfasını eklemeyin.
          </li>
        </ol>
        <p>{hata}</p>
      </div>
    )

  const gruplar = (['gunluk', 'rehber', 'dusunce'] as Tur[]).map((t) => ({ tur: t, ogeler: ogeler.filter((o) => o.tur === t) }))
  const bekleyen = ogeler.filter((o) => o.durum !== 'guncel').length

  return (
    <div>
      <div className="ad-notion__ozet">
        <span>
          <strong>{bekleyen}</strong> sayfa onay bekliyor · {ogeler.length} sayfa okundu
        </span>
        <button type="button" className="ad-notion__dugme ad-notion__dugme--ikincil" onClick={yukle}>
          Yenile
        </button>
      </div>
      {hata && <p className="ad-notion__hata">{hata}</p>}
      <p className="ad-notion__bilgi">
        İpucu: Önce günlükleri, sonra rehberleri aktarın; rehberlerdeki “Kaynak günlük” bağlantısı böylece kurulur.
      </p>

      {gruplar.map((g) => (
        <section key={g.tur} className="ad-notion__grup">
          <h2>{grupAdi[g.tur]}</h2>
          {!g.ogeler.length && <p className="ad-notion__bilgi">Bu bölümde alt sayfa bulunamadı.</p>}
          {g.ogeler.map((o) => {
            const on = onizleme[o.notionId]
            const sonuc = sonuclar[o.notionId]
            return (
              <div key={o.notionId} className={`ad-notion__satir ad-notion__satir--${o.durum}`}>
                <div className="ad-notion__satir-ust">
                  <div>
                    <span className={`ad-notion__durum ad-notion__durum--${o.durum}`}>{durumAdi[o.durum]}</span>
                    <strong className="ad-notion__baslik">{o.baslik || '(başlıksız)'}</strong>
                    <span className="ad-notion__kunye">
                      Notion’da son düzenleme: {tarih(o.sonDuzenleme)}
                      {o.site && (
                        <>
                          {' · '}
                          <a href={`/admin/collections/${o.site.koleksiyon}/${o.site.id}`}>
                            Panelde aç ({o.site.yayinda ? 'yayında' : 'taslak'})
                          </a>
                        </>
                      )}
                      {' · '}
                      <a href={o.notionUrl} target="_blank" rel="noreferrer">
                        Notion’da aç ↗
                      </a>
                    </span>
                  </div>
                  <div className="ad-notion__dugmeler">
                    <button type="button" className="ad-notion__dugme ad-notion__dugme--ikincil" onClick={() => onizle(o)}>
                      {acik === o.notionId ? 'Önizlemeyi kapat' : 'Önizle'}
                    </button>
                    {o.durum !== 'guncel' && (
                      <button
                        type="button"
                        className="ad-notion__dugme"
                        disabled={isleniyor === o.notionId}
                        onClick={() => aktar(o)}
                      >
                        {isleniyor === o.notionId
                          ? 'Aktarılıyor…'
                          : o.site
                            ? 'Onayla: güncellemeyi taslak olarak al'
                            : 'Onayla: taslak olarak ekle'}
                      </button>
                    )}
                  </div>
                </div>

                {sonuc && (
                  <div className={'hata' in sonuc ? 'ad-notion__hata' : 'ad-notion__basari'}>
                    {'hata' in sonuc ? (
                      sonuc.hata
                    ) : (
                      <>
                        <strong>{sonuc.islem === 'olusturuldu' ? 'Taslak oluşturuldu.' : 'Taslak güncellendi.'}</strong>{' '}
                        <a href={`/admin/collections/${sonuc.koleksiyon}/${sonuc.id}`}>Panelde incele ve yayınla →</a>
                        {sonuc.notlar.length > 0 && (
                          <ul>
                            {sonuc.notlar.map((n) => (
                              <li key={n}>{n}</li>
                            ))}
                          </ul>
                        )}
                      </>
                    )}
                  </div>
                )}

                {acik === o.notionId && (
                  <div className="ad-notion__onizleme">
                    {!on ? (
                      <p>Önizleme hazırlanıyor…</p>
                    ) : 'hata' in on ? (
                      <p className="ad-notion__hata">{on.hata}</p>
                    ) : (
                      <>
                        <dl className="ad-notion__alanlar">
                          {Object.entries(on.alanlar)
                            .filter(([k]) => ALAN_ADLARI[k])
                            .map(([k, v]) => (
                              <React.Fragment key={k}>
                                <dt>{ALAN_ADLARI[k]}</dt>
                                <dd>{alanDegeri(k, v)}</dd>
                              </React.Fragment>
                            ))}
                          {on.kaynaklar.length > 0 && (
                            <>
                              <dt>Kaynaklar</dt>
                              <dd>{on.kaynaklar.map((k) => k.baslik).join(' · ')}</dd>
                            </>
                          )}
                        </dl>
                        {on.uyarilar.length > 0 && (
                          <ul className="ad-notion__uyarilar">
                            {on.uyarilar.map((u) => (
                              <li key={u}>{u}</li>
                            ))}
                          </ul>
                        )}
                        <div className="ad-notion__metinler">
                          <div>
                            <h3>Sitede görünecek metin</h3>
                            <pre>{on.duzMetin}</pre>
                          </div>
                          <div>
                            <h3>Siteye gitmeyecek (özel notlara yazılır)</h3>
                            <pre>{on.ayiklanan || '—'}</pre>
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </section>
      ))}
    </div>
  )
}
