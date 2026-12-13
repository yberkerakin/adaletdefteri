/**
 * Hakkımızda, Yayın İlkeleri ve İletişim sabit sayfalarının içeriği.
 * Kaynak: Notion → 00 — Proje Yönetimi → “Web Sitesi — Hakkımızda, Yayın İlkeleri ve İletişim” (13 Aralık 2026).
 * Notion'daki “Uygulama notları — yayınlanmayacak” bölümü bilerek aktarılmaz.
 */
type D = Record<string, unknown>
const t = (text: string, format = 0): D => ({ type: 'text', text, format, detail: 0, mode: 'normal', style: '', version: 1 })
const ortak = { format: '', indent: 0, version: 1, direction: 'ltr' }
const par = (...children: (D | string)[]): D => ({
  type: 'paragraph',
  ...ortak,
  textFormat: 0,
  textStyle: '',
  children: children.map((c) => (typeof c === 'string' ? t(c) : c)),
})
const kalin = (s: string) => t(s, 1)
const italik = (s: string) => t(s, 2)
const bag = (metin: string, url: string, yeniSekme = false): D => ({
  type: 'link',
  ...ortak,
  version: 3,
  fields: { linkType: 'custom', url, newTab: yeniSekme },
  children: [t(metin)],
})
const baslik = (metin: string, tag: 'h2' | 'h3' = 'h2'): D => ({ type: 'heading', tag, ...ortak, children: [t(metin)] })
const liste = (maddeler: (D | string)[][]): D => ({
  type: 'list',
  listType: 'bullet',
  tag: 'ul',
  start: 1,
  ...ortak,
  children: maddeler.map((m, i) => ({
    type: 'listitem',
    value: i + 1,
    ...ortak,
    children: m.map((c) => (typeof c === 'string' ? t(c) : c)),
  })),
})
const belge = (...children: D[]) => ({ root: { type: 'root', ...ortak, children } })

const hakkimizda = belge(
  par(
    'Adalet Defteri; adalet, cezaevleri, mahpusluk tarihi ve insan üzerine araştırmalar yapan bağımsız, kâr amacı gütmeyen bir dijital yayın girişimidir.',
  ),
  par(
    'Bir ailenin adalet mekanizmasıyla karşılaşması ve bu süreçte yaşadığı deneyimleri kaydetmesiyle doğmuştur. Zamanla başka ailelerin yolunu aydınlatacak bir rehbere, geçmişi anlamaya çalışan bir hafızaya ve adalet üzerine düşünen bir yayına dönüşmeyi amaçlamaktadır.',
  ),
  par(
    'Adaletin yalnızca mahkeme salonlarında değil, adliye koridorlarında, cezaevi kapılarında ve dışarıda kalan insanların hayatlarında da aranması gerektiğine inanıyoruz.',
  ),
  baslik('Ne yapıyoruz?'),
  liste([
    [kalin('Dışarıda Kalanlar: '), 'Mahpus yakınlarının yaşadığı deneyimleri kişisel ', bag('günlükler', '/gunlukler'), ' aracılığıyla anlatıyoruz.'],
    [kalin('Aile Rehberi: '), 'Gözaltı ve tutukluluk süreçleriyle karşılaşan ailelere ', bag('yol gösterici bilgiler', '/aile-rehberi'), ' sunuyoruz.'],
    [kalin('Cezaevi Atlası: '), 'Ceza infaz kurumlarına ilişkin erişilebilir, kaynaklara dayalı bir ', bag('bilgi arşivi', '/atlas'), ' oluşturuyoruz.'],
    [kalin('Adaletin Hafızası: '), 'Tarihsel davaları, mahpusluk deneyimlerini ve adalet mücadelelerini ', bag('araştırıyoruz', '/hafiza'), '.'],
    [kalin('Düşünce ve Denemeler: '), 'Hukuk, devlet, özgürlük, insan ve zaman üzerine ', bag('yazıyoruz', '/dusunce'), '.'],
  ]),
  par(
    'Adalet Defteri herhangi bir siyasi aidiyetten bağımsız olarak herkese eşit araştırma ve değerlendirme ölçütleri uygulamayı esas alır. Bu ölçütleri ',
    bag('Yayın İlkeleri', '/hakkimizda/yayin-ilkeleri'),
    ' sayfamızda bulabilirsiniz.',
  ),
  par('Burada yaşadıklarımızı yazıyor, bilmediklerimizi araştırıyor, öğrendiklerimizi paylaşıyoruz.'),
  par(italik('Çünkü adalet yalnızca bizim gibi düşünenler için talep edildiğinde, adalet olmaktan çıkar.')),
  par('Bu yayının dayandığı fikirler: ', bag('Zamanın Mahkûmları — Kurucu Manifesto', '/dusunce/zamanin-mahkumlari'), '.'),
)

const ilkeler: [string, string][] = [
  ['01 — Adaletin evrenselliği', 'Her insanın düşüncesi, kimliği, siyasi görüşü ve kendisine yöneltilen suçlamadan bağımsız olarak adil yargılanma hakkı vardır.'],
  ['02 — Editoryal bağımsızlık', 'Yayınlarımız herhangi bir siyasi parti veya çıkar grubunun görüşleri doğrultusunda şekillendirilmez.'],
  [
    '03 — Masumiyet karinesi',
    'Kesinleşmiş mahkûmiyet hükmü bulunmadıkça hiç kimse suçlu olarak nitelendirilemez. Tutukluluk, mahkûmiyet, tahliye, beraat ve hak ihlali kavramları birbirinden ayrı değerlendirilir.',
  ],
  [
    '04 — Eşit araştırma standardı',
    'Farklı düşüncelere, siyasi geleneklere ve toplumsal kesimlere mensup kişiler aynı araştırma ölçütleriyle ele alınır. Bir kişinin arşivimizde yer alması, onun düşüncelerinin veya eylemlerinin onaylandığı anlamına gelmez.',
  ],
  [
    '05 — Kaynaklara bağlılık',
    'Tarihsel araştırmalarda, istatistiklerde ve hukuki içeriklerde güvenilir ve mümkün olduğunca birincil kaynaklara başvurulur. İddialar, yorumlar, kişisel deneyimler ve doğrulanmış olgular birbirinden ayrılır.',
  ],
  [
    '06 — Hukuki sorumluluk',
    'Aile Rehberi genel bilgilendirme amacı taşır. Hukuki içeriklerin uzman kontrolünden geçirilmesi esastır. Yayımlanan bilgiler kişiye özel hukuki danışmanlığın yerine geçmez.',
  ],
  [
    '07 — Mahremiyet ve insan onuru',
    'Mahpusların, ailelerinin ve üçüncü kişilerin özel hayatlarına saygı gösterilir. Gereksiz kişisel veriler yayımlanmaz; soruşturma gizliliğine ve ilgili hukuki sınırlamalara dikkat edilir.',
  ],
  [
    '08 — Düzeltme ve şeffaflık',
    'Tespit edilen maddi hatalar düzeltilir. Önemli değişiklikler okuyucuya açıkça bildirilir. Kurum bilgileri mümkün olduğunca kaynakları ve son kontrol tarihleriyle birlikte sunulur.',
  ],
  [
    '09 — Ücretsiz bilgiye erişim',
    'Aile Rehberi ve Cezaevi Atlası başta olmak üzere temel bilgilendirici içeriklerin ücretsiz ve üyelik gerektirmeden erişilebilir olması esastır.',
  ],
  [
    '10 — Toplumsal sorumluluk',
    'Adalet Defteri’nin amacı kişileri hedef göstermek, suç isnatlarını yaymak veya toplumsal ayrışmayı derinleştirmek değil; bilgi üretmek, hafıza oluşturmak ve adalet kültürünün gelişmesine katkıda bulunmaktır.',
  ],
]

const yayinIlkeleri = belge(
  ...ilkeler.flatMap(([b, m]) => [baslik(b, 'h3'), par(m)]),
  par(italik('Bir başkasının haksızlığına karşı çıkarken kendimiz haksızlık yapmayacağız.')),
  par('Bir hata fark ettiyseniz ', bag('İletişim', '/hakkimizda/iletisim'), ' sayfasındaki yollarla bize bildirebilirsiniz.'),
)

const iletisim = belge(
  par(
    'Araştırmalarımıza kaynak önermek, yayımlanan içeriklere ilişkin düzeltme talebinde bulunmak, deneyimlerinizi paylaşmak veya çalışmamıza katkı sunmak için bizimle iletişime geçebilirsiniz.',
  ),
  baslik('Hangi konularda bize ulaşabilirsiniz?'),
  liste([
    ['İçerik önerileri ve düzeltme talepleri'],
    ['Cezaevi Atlası’na ilişkin bilgi güncellemeleri'],
    ['Akademik ve tarihsel araştırma katkıları'],
    ['Hukukçu ve uzman desteği'],
    ['Yayın ve iş birliği önerileri'],
  ]),
  baslik('Nasıl ulaşabilirsiniz?'),
  par('Kurucunun kişisel X hesabı: ', bag('@Babolinkavala', 'https://x.com/Babolinkavala', true), '. Kurumsal e-posta adresimiz yakında burada yer alacak.'),
  baslik('Mahremiyet'),
  par(
    'Lütfen iletişim kanallarımız üzerinden hassas kişisel veriler, kimlik belgeleri, gizli soruşturma evrakları veya üçüncü kişilere ait özel bilgiler göndermeyiniz.',
  ),
  par(kalin('Adalet Defteri bir hukuk bürosu değildir ve kişiye özel hukuki danışmanlık hizmeti sunmaz.')),
  par('Görüşleriniz ve katkılarınız, bu defterin gelişmesine yardımcı olacaktır.'),
)


export const sabitSayfalar = [
  { slug: 'hakkimizda', baslik: 'Hakkımızda', spot: 'Her hükmün üzerinde zamanın hükmü vardır.', sira: 1, icerik: hakkimizda },
  {
    slug: 'yayin-ilkeleri',
    baslik: 'Yayın İlkeleri',
    spot: 'Adalet Defteri, bütün yayınlarında insan onurunu, hukukun üstünlüğünü, araştırma etiğini ve adil yargılanma hakkını esas alır.',
    sira: 2,
    icerik: yayinIlkeleri,
  },
  {
    slug: 'iletisim',
    baslik: 'İletişim',
    spot: 'Adalet Defteri, okuyucularının görüşlerine, eleştirilerine ve katkılarına açıktır.',
    sira: 3,
    icerik: iletisim,
  },
]
