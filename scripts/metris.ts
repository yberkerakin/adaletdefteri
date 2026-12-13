/**
 * Metris ceza infaz kurumları yerleşkesi için Atlas kayıtlarını oluşturur.
 * Kaynaklar: kurumların resmî sayfaları ve ziyaret çizelgeleri, TİHEK, TBMM, basın ve STK kayıtları.
 * Çalıştırma: DATABASE_URL=... pnpm payload run scripts/metris.ts
 */
import { getPayload } from 'payload'
import config from '@payload-config'

const ERISIM = '2026-12-13'
const TEKRAR = '2027-03-13'

type K = { baslik: string; yayimlayan: string; tur: string; url: string; aciklama?: string; belgeTarihi?: string }

const kaynakListesi: Record<string, K> = {
  m2iletisim: {
    baslik: 'Metris 2 Nolu T Tipi Kapalı Ceza İnfaz Kurumu — İletişim',
    yayimlayan: 'T.C. Adalet Bakanlığı',
    tur: 'resmi',
    url: 'https://metris2tcik.adalet.gov.tr/iletisim',
  },
  m2para: {
    baslik: 'Metris 2 Nolu — Hükümlü ve tutuklu hesabına para yatırma (ATM) işlemleri',
    yayimlayan: 'T.C. Adalet Bakanlığı',
    tur: 'resmi',
    url: 'https://metris2tcik.adalet.gov.tr/atm-para-yatirma-islemleri',
  },
  m2cizelge: {
    baslik: 'Metris 2 Nolu T Tipi — 2025 ziyaret çizelgesi (PDF)',
    yayimlayan: 'T.C. Adalet Bakanlığı',
    tur: 'resmi',
    url: 'https://rayp.adalet.gov.tr/resimler/267/dosya/ziyaret-yeni202527-02-20252-04-pm.pdf',
    belgeTarihi: '2025-02-26',
  },
  m2bayram: {
    baslik: 'Metris 2 Nolu T ve R Tipi — 2026 Kurban Bayramı açık ziyaret programı (PDF)',
    yayimlayan: 'T.C. Adalet Bakanlığı',
    tur: 'resmi',
    url: 'https://rayp.adalet.gov.tr/resimler/267/dosya/kurban-bayrami-ziyaret-202613-05-20262-39-pm.pdf',
    aciklama: 'Ziyaret edebilecek yakınlar, 5 kişi sınırı, E-görüşme ile haber verme',
    belgeTarihi: '2026-05-13',
  },
  m2rtipi: {
    baslik: 'Metris 2 Nolu R Tipi — ziyaret programı (PDF)',
    yayimlayan: 'T.C. Adalet Bakanlığı',
    tur: 'resmi',
    url: 'https://rayp.adalet.gov.tr/resimler/267/dosya/r-tipi-ziyarettt-programi28-06-20228-50-am.pdf',
    belgeTarihi: '2022-06-28',
  },
  m1cizelge: {
    baslik: 'Metris 1 Nolu T Tipi — 2026 yılı açık ve kapalı ziyaret günleri (PDF)',
    yayimlayan: 'T.C. Adalet Bakanlığı',
    tur: 'resmi',
    url: 'https://rayp.adalet.gov.tr/resimler/363/dosya/2026-acik-gorus-son02-04-20261-25-pm.pdf',
  },
  m1haftalik: {
    baslik: 'Metris 1 Nolu T Tipi — 2026 yılı haftalık ziyaret gün ve saatleri (PDF)',
    yayimlayan: 'T.C. Adalet Bakanlığı',
    tur: 'resmi',
    url: 'https://rayp.adalet.gov.tr/resimler/363/dosya/20266-acik-grs-sonnn31-03-202610-49-am.pdf',
    belgeTarihi: '2026-03-31',
  },
  tihek: {
    baslik: 'Metris R Tipi Kapalı Ceza İnfaz Kurumu Ziyareti Raporu (Rapor No: 2024/14)',
    yayimlayan: 'Türkiye İnsan Hakları ve Eşitlik Kurumu (Ulusal Önleme Mekanizması)',
    tur: 'resmi',
    url: 'https://www.tihek.gov.tr/public/images/kararlar/bc3kus.pdf',
    belgeTarihi: '2024-02-29',
  },
  tbmm: {
    baslik: 'TBMM İnsan Haklarını İnceleme Komisyonu — Engin Çeber raporu',
    yayimlayan: 'Türkiye Büyük Millet Meclisi',
    tur: 'resmi',
    url: 'https://www.tbmm.gov.tr/Haber/engin-ceber-raporu-20221130163551',
    belgeTarihi: '2008-12-04',
  },
  af: {
    baslik: 'Turkey: Testimony on Torture (EUR 44/023/1985)',
    yayimlayan: 'Uluslararası Af Örgütü',
    tur: 'stk',
    url: 'https://amnesty.org/en/wp-content/uploads/2021/06/eur440231985en.pdf',
    aciklama: '1984 Metris ve Sağmalcılar askeri cezaevlerindeki açlık grevi',
  },
  hrw: {
    baslik: 'Türkiye: İşkence Davasında Çığır Açıcı Karar',
    yayimlayan: 'Human Rights Watch',
    tur: 'stk',
    url: 'https://www.hrw.org/tr/news/2010/06/03/239742',
    belgeTarihi: '2010-06-03',
  },
  bianetCeber: {
    baslik: 'Engin Çeber davası: İşkenceye göz yuman müdüre müebbet hapis onandı',
    yayimlayan: 'bianet',
    tur: 'basin',
    url: 'https://bianet.org/haber/iskenceye-goz-yuman-mudure-muebbet-hapis-151222',
  },
  bianetAdliTip: {
    baslik: 'Adli Tıp: “Çeber’i Metris’teki işkence öldürdü”',
    yayimlayan: 'bianet',
    tur: 'basin',
    url: 'https://bianet.org/haber/ceber-i-metris-teki-iskence-oldurdu-139121',
  },
  evrensel: {
    baslik: 'Metris’te isyan',
    yayimlayan: 'Evrensel',
    tur: 'basin',
    url: 'https://www.evrensel.net/haber/119109/metris-te-isyan',
    belgeTarihi: '1999-12-06',
  },
  medyascope: {
    baslik: 'Faruk Eren anlattı — 12 Eylül Askerî Darbesi: 46 yıldır bitmeyen yas, öfke, adaletsizlik',
    yayimlayan: 'Medyascope',
    tur: 'basin',
    url: 'https://medyascope.tv/2026/09/11/12-eylul-askeri-darbesi-46-yildir-bitmeyen-yas-ofke-adaletsizlik/',
    belgeTarihi: '2026-09-11',
  },
  wiki: {
    baslik: 'Metris Prison',
    yayimlayan: 'Wikipedia (İngilizce) — kurumun eski resmî “Kurumumuz Hakkında” sayfasına ve Hürriyet arşivine dayanır',
    tur: 'basin',
    url: 'https://en.wikipedia.org/wiki/Metris_Prison',
  },
}

const TARIHCE = `Metris, İstanbul Esenler’de Eski Edirne Asfaltı üzerindeki ceza infaz kurumları yerleşkesinin adıdır. 12 Eylül 1980 darbesinin ardından, sıkıyönetim döneminde Millî Savunma Bakanlığı tarafından kuruldu ve 17 Nisan 1981’de “Metris Askeri Cezaevi” olarak açıldı.

12 Eylül yıllarında İstanbul’da siyasi tutukluların tutulduğu askeri cezaevlerinden biriydi. Uluslararası Af Örgütü, 1984’ün Nisan–Haziran aylarında Metris ve Sağmalcılar askeri cezaevlerindeki tutukluların, başka taleplerin yanı sıra işkence ve kötü muameleyi protesto etmek için açlık grevi yaptığını kaydetti. Darbeden sonra 18 yaşında tutuklanan gazeteci Faruk Eren, Metris’te 36 ay tutuklu kaldığını anlatıyor.

25 Mart 1988’de sabaha karşı, cezaevi hâlâ askeri yönetimdeyken 29 siyasi tutuklu ve hükümlü, elle kazılmış yaklaşık 60 metrelik bir tünelden firar etti. Tünelin yaklaşık altı ayda kazıldığı ve çıkan toprağın kanalizasyona döküldüğü aktarılır.

Cezaevi 1 Ağustos 1988’de Adalet Bakanlığı’na devredildi; o tarihten beri Bakırköy’e bağlı sivil bir kapalı ceza infaz kurumu olarak çalışıyor. Aralık 1999’da bir grup tutuklunun başka cezaevine nakledilmek istenmesi üzerine cezaevinde isyan ve çatışma çıktı; basına göre çok sayıda asker yaralandı.

2007 ve 2008’de yerleşkede yeni T tipi binalar hizmete girdi. Bugün burada iki ayrı müdürlük bulunuyor: Metris 1 Nolu T Tipi Kapalı Ceza İnfaz Kurumu ve Metris 2 Nolu T ve R Tipi Kapalı Ceza İnfaz Kurumu. 2010’da açılan R tipi bölüm, bedensel ya da ruhsal engeli olan, bakıma muhtaç veya sağlık nedeniyle olağan bir kurumda kalamayan mahpuslar için rehabilitasyon tipi bir kurumdur.

28 Eylül 2008’de Sarıyer’de gözaltına alınan Engin Çeber, ertesi gün tutuklanarak Metris’e götürüldü; karakolda ve cezaevinde işkence gördü, 10 Ekim 2008’de hastanede hayatını kaybetti. TBMM İnsan Haklarını İnceleme Alt Komisyonu, Çeber’in cezaevi görevlilerince dövüldüğü kanaatine vardı; Adli Tıp Kurumu ölümün Metris’te gördüğü işkenceden kaynaklandığını raporladı. Bakırköy 14. Ağır Ceza Mahkemesi 2010’da cezaevi görevlilerine müebbet hapis cezası verdi. Karar Yargıtay’dan bozulup yeniden yargılama yapıldıktan sonra, iki başgardiyan ile dönemin bir cezaevi müdürüne verilen müebbet hapis cezaları onandı. Dava, Türkiye’de işkence yargılamalarında dönüm noktası olarak anılır.

Türkiye İnsan Hakları ve Eşitlik Kurumu, 20 Haziran 2023’te R tipi kuruma habersiz bir ziyaret yaptı. Kurumun raporuna göre 150 kişilik kurumda o gün 145 mahpus vardı. Raporda kuruma psikiyatrist atanmamış olmasına, hastane sevklerinde yeterli jandarma bulunmamasına ve diyet yemeklerinin yetersizliğine dikkat çekildi.`

async function main() {
  const payload = await getPayload({ config })
  const ctx = { yenilemeYok: true, kurallariAtla: true }
  const id: Record<string, number> = {}
  for (const [anahtar, k] of Object.entries(kaynakListesi)) {
    const d = await payload.create({
      collection: 'kaynaklar',
      data: { ...k, tur: k.tur as never, erisimTarihi: ERISIM },
      context: ctx,
      overrideAccess: true,
    })
    id[anahtar] = d.id as number
  }
  const ks = (...a: string[]) => a.map((x) => id[x])
  const dogrulama = { durum: 'kismen' as const, sonKontrol: ERISIM, tekrarKontrol: TEKRAR }

  const kampus = await payload.create({
    collection: 'kurumlar',
    context: ctx,
    overrideAccess: true,
    data: {
      _status: 'published',
      ad: 'Metris Ceza İnfaz Kurumları Yerleşkesi',
      kisaAd: 'Metris (Esenler)',
      tur: 'kampus',
      il: 'İstanbul',
      ilce: 'Esenler',
      adres:
        '15 Temmuz Mahallesi, Eski Edirne Asfaltı Üzeri No: 419, 34200 Esenler / İstanbul (Metris 2 Nolu kurumun resmî adresi)',
      enlem: 41.07826,
      boylam: 28.876095,
      ziyaret:
        'Yerleşkede iki ayrı müdürlük var ve ziyaret düzeni kuruma, hatta koğuşa göre değişiyor. Yakınınızın hangi kurumda ve hangi koğuşta olduğunu öğrenip aşağıdaki kurum sayfasına bakın.',
      kantin: 'Kuruma göre değişir; ilgili kurumun sayfasına bakın.',
      tarihce: TARIHCE,
      kaynaklar: ks('wiki', 'af', 'medyascope', 'evrensel', 'tbmm', 'bianetAdliTip', 'hrw', 'bianetCeber', 'tihek', 'm2iletisim'),
      dogrulama,
    },
  })

  await payload.create({
    collection: 'kurumlar',
    context: ctx,
    overrideAccess: true,
    data: {
      _status: 'published',
      ad: 'Metris 1 Nolu T Tipi Kapalı Ceza İnfaz Kurumu',
      kisaAd: 'Metris 1 Nolu (T tipi)',
      tur: 'kurum',
      kampus: kampus.id,
      kurumTipi: 'T Tipi Kapalı',
      il: 'İstanbul',
      ilce: 'Esenler',
      ziyaret:
        'Görüşler, koğuşlara ayrılmış gün ve saatlerde yapılır. Kurumun 2026 çizelgesine göre her ayın tam olan son pazartesi gününe denk gelen haftada açık görüş, diğer haftalarda kapalı görüş yapılır. Bayramlar ve özel günler için ayrıca açık görüş programı yayımlanır.',
      ziyaretSaatleri:
        'Pazartesi–Cuma; 09:00–11:45 ve 13:00–15:45 arasında 45 dakikalık seanslar. Her seans belirli koğuşlara ayrılmıştır; revir ve tekli odalar için ayrı seanslar vardır. Gününüzü yakınınızın koğuş numarasına göre kurumun güncel çizelgesinden kontrol edin.',
      kaynaklar: ks('m1cizelge', 'm1haftalik', 'wiki'),
      dogrulama,
    },
  })

  await payload.create({
    collection: 'kurumlar',
    context: ctx,
    overrideAccess: true,
    data: {
      _status: 'published',
      ad: 'Metris 2 Nolu T ve R Tipi Kapalı Ceza İnfaz Kurumu',
      kisaAd: 'Metris 2 Nolu (T ve R tipi)',
      tur: 'kurum',
      kampus: kampus.id,
      kurumTipi: 'T Tipi ve R Tipi (rehabilitasyon) Kapalı',
      il: 'İstanbul',
      ilce: 'Esenler',
      adres: '15 Temmuz Mahallesi, Eski Edirne Asfaltı Üzeri No: 419, 34200 Esenler / İstanbul',
      enlem: 41.07826,
      boylam: 28.876095,
      resmiSite: 'https://metris2tcik.adalet.gov.tr',
      telefon: '0212 477 66 15',
      ziyaret:
        'Görüşler, koğuşlara ayrılmış gün ve saatlerde yapılır; aynı hafta içinde görüş yapan mahpusa ikinci kez görüş yaptırılmaz. Açık ve kapalı görüşler 5 ziyaretçiyle sınırlıdır. Ziyaret edebilecekler: eş, anne-baba, büyükanne-büyükbaba, çocuk, torun, kardeş ve mevzuatta sayılan diğer yakınlar ile vasi ve kayyım; bayram açık görüşlerinde mahpusun bildirdiği 3 kişi de katılabilir. Hücre cezası veya ziyaretten men cezası infaz edilen mahpuslar ziyaret yapamaz. R tipi bölümün programına göre her ayın ilk tam haftası açık, diğer haftalar kapalı görüş yapılır (2022 tarihli program; güncelliğini teyit edin).',
      ziyaretSaatleri:
        'Pazartesi–Cuma; 09:00–11:45 ve 13:00–15:45 arasında 45 dakikalık seanslar. Her seans belirli koğuş ya da odalara ayrılmıştır (tekli odalar, revir ve geçici odalar için ayrı seanslar vardır). Gününüzü yakınınızın koğuş numarasına göre kurumun güncel çizelgesinden kontrol edin.',
      kantin:
        'Kurum kantinde kartlı sisteme geçti; para yalnızca VakıfBank ATM’lerinden yatırılabiliyor. Banka veya PTT üzerinden EFT/havale ve ziyarette elden para yatırma kullanılmıyor. Gerekenler: mahpusun kart numarası ya da 8–9 haneli hükümlü numarası, yatıranın T.C. kimlik numarası ve cep telefonu. ATM’de kartsız işlemler → nakit para yatırma → ön ödemeli karta para yatırma adımlarını izleyin; ekrandaki baş harfleri kontrol edin ve “İşleminiz tamamlanmıştır” uyarısını görmeden ayrılmayın. Kart/hükümlü numarasını bilmiyorsanız ya da yurt dışından gönderecekseniz Emanet Para Birimi’ni arayın: 0212 477 66 15.',
      esya:
        'Kurumun sitesi giyim ve eşya için Adalet Bakanlığı’nın genel “eşya hakkı” sayfasına yönlendiriyor. Kuruma özgü kabul günlerini ve kargo kuralını telefonla teyit edin.',
      telefonEgorus:
        'E-görüşme yapabilen mahpuslar ziyaret gün ve saatini ailelerine kendileri bildirir; yapamayanlar ziyaret gününden önce kuruma dilekçe verir ve aileye haber verilir. Telefonla görüşme şartları kurumun sitesinde 26.03.2026 tarihli duyuruda yer alıyor.',
      kaynaklar: ks('m2iletisim', 'm2para', 'm2cizelge', 'm2bayram', 'm2rtipi', 'tihek'),
      dogrulama,
    },
  })

  console.log('TAMAM', JSON.stringify(id), kampus.id)
  process.exit(0)
}

await main()
