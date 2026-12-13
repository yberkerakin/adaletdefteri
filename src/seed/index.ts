/**
 * Başlangıç içeriği: `pnpm seed`
 *
 * Proje dokümanındaki ilk içerikleri (Günlük 001, AR-001…AR-005, ilk Atlas kayıtları,
 * Hafıza adayları, kitaplar, Hakkımızda sayfaları) veritabanına yükler.
 * Veritabanında zaten yazı varsa hiçbir şey yapmaz.
 *
 * İsteğe bağlı: SEED_EMAIL, SEED_SIFRE ve SEED_AD ortam değişkenleri verilirse
 * bu bilgilerle bir yönetici hesabı da oluşturulur.
 */
import config from '@payload-config'
import { getPayload } from 'payload'

import { belge, blok, h, italik, kalin, liste, p, paragraflar } from './zengin'

const payload = await getPayload({ config })
const ctx = { kurallariAtla: true, yenilemeYok: true }

const { totalDocs } = await payload.count({ collection: 'yazilar' })
if (totalDocs > 0) {
  payload.logger.info('Veritabanında zaten içerik var; başlangıç içeriği yüklenmedi.')
  process.exit(0)
}

/* ---------- Yönetici hesabı (isteğe bağlı) ---------- */
let yazarId: number | undefined
if (process.env.SEED_EMAIL && process.env.SEED_SIFRE) {
  const u = await payload.create({
    collection: 'kullanicilar',
    data: {
      email: process.env.SEED_EMAIL,
      password: process.env.SEED_SIFRE,
      ad: process.env.SEED_AD || 'Kurucu',
      rol: 'yonetici',
      imza: 'Kurucu ve yayın yönetmeni',
    },
    context: ctx,
  })
  yazarId = u.id
  payload.logger.info(`Yönetici hesabı oluşturuldu: ${u.email}`)
}

/* ---------- Kaynaklar ---------- */
const kaynak = (data: Record<string, unknown>) =>
  payload.create({ collection: 'kaynaklar', data: data as never, context: ctx }).then((d) => d.id)

const kCTE = await kaynak({ baslik: 'Ceza ve Tevkifevleri Genel Müdürlüğü', yayimlayan: 'Adalet Bakanlığı', tur: 'resmi', url: 'https://cte.adalet.gov.tr/' })
const kCTEListe = await kaynak({ baslik: 'Ceza infaz kurumları listesi ve haritası', yayimlayan: 'Ceza ve Tevkifevleri Genel Müdürlüğü', tur: 'resmi', url: 'https://cte.adalet.gov.tr/Home/haritaliste' })
const kMevzuat = await kaynak({ baslik: 'Ceza Muhakemesi Kanunu', yayimlayan: 'Mevzuat Bilgi Sistemi', tur: 'mevzuat', url: 'https://www.mevzuat.gov.tr/', aciklama: 'm. 91 (gözaltı), m. 100–101 (tutuklama), m. 109 (adli kontrol), m. 147, 149–150 — doğrulanacak' })
const kBaro = await kaynak({ baslik: 'İstanbul Barosu — CMK birimleri ve iletişim', yayimlayan: 'İstanbul Barosu', tur: 'stk', url: 'https://www.istanbulbarosu.org.tr/' })
const kCISST = await kaynak({ baslik: 'Ceza İnfaz Sisteminde Sivil Toplum Derneği (CİSST)', yayimlayan: 'CİSST', tur: 'stk', url: 'https://cisst.org.tr/' })
await kaynak({ baslik: 'Anayasa Mahkemesi Kararlar Bilgi Bankası', yayimlayan: 'Anayasa Mahkemesi', tur: 'karar', url: 'https://kararlarbilgibankasi.anayasa.gov.tr/' })
await kaynak({ baslik: 'AİHM HUDOC karar veri tabanı', yayimlayan: 'Avrupa İnsan Hakları Mahkemesi', tur: 'karar', url: 'https://hudoc.echr.coe.int/' })
const kBakirkoy = await kaynak({ baslik: 'Bakırköy Adliyesi — ulaşım', yayimlayan: 'Bakırköy Cumhuriyet Başsavcılığı', tur: 'resmi', url: 'https://bakirkoy.adalet.gov.tr/ulasim' })
const kMetris = await kaynak({ baslik: 'Metris ceza infaz kurumu sitesi', yayimlayan: 'Adalet Bakanlığı', tur: 'resmi', url: 'https://metristcik.adalet.gov.tr/' })

/* ---------- Atlas ---------- */
const kurum = (data: Record<string, unknown>) =>
  payload.create({ collection: 'kurumlar', data: { _status: 'published', ...data } as never, context: ctx }).then((d) => d.id)

const marmara = await kurum({
  ad: 'Marmara (Silivri) Ceza İnfaz Kurumları',
  kisaAd: 'Marmara (Silivri)',
  tur: 'kampus',
  il: 'İstanbul',
  ilce: 'Silivri',
  oneCikan: true,
  kaynaklar: [kCTEListe],
  dogrulama: { durum: 'dogrulanmadi' },
})
const metris = await kurum({
  ad: 'Metris Ceza İnfaz Kurumları',
  kisaAd: 'Metris',
  tur: 'kampus',
  il: 'İstanbul',
  oneCikan: true,
  resmiSite: 'https://metristcik.adalet.gov.tr/',
  kaynaklar: [kCTEListe, kMetris],
  dogrulama: { durum: 'dogrulanmadi' },
})
const bakirkoy = await kurum({
  ad: 'Bakırköy Adliyesi',
  tur: 'adliye',
  il: 'İstanbul',
  ilce: 'Bakırköy',
  oneCikan: true,
  resmiSite: 'https://bakirkoy.adalet.gov.tr/',
  kaynaklar: [kBakirkoy],
  dogrulama: { durum: 'dogrulanmadi' },
})

/* ---------- Aile Rehberi ---------- */
const rehber = (data: Record<string, unknown>) =>
  payload
    .create({ collection: 'rehberler', data: { _status: 'published', ...data } as never, context: ctx })
    .then((d) => d.id)

const ar001 = await rehber({
  kod: 'AR-001',
  baslik: 'Yakınım gözaltına alındı, ne yapmalıyım?',
  kategori: 'ilk-24-saat',
  ozet: 'Kolluk birimini öğrenme, avukata ulaşma, gözaltı saatini not etme ve aile içi iletişim.',
  neZaman: 'Bu rehberi yakınınızın gözaltına alındığını öğrendiğiniz ilk saatlerde okuyun. Kısa kontrol listesiyle başlar; ayrıntılar aşağıdadır.',
  okumaSuresi: 5,
  kontrolListesi: [
    'Yakınınızın hangi kolluk biriminde bulunduğunu öğrenmeye çalışın.',
    'Bir ceza hukuku avukatına ulaşın veya müdafi görevlendirilmesi hakkında bilgi alın.',
    'Gözaltının başlangıç tarihini ve saatini kaydedin.',
    'Avukatınızdan suçlama ve süreç hakkında bilgi isteyin; dosyaya erişimde yasal sınırlamalar olabileceğini unutmayın.',
    'Aile içerisinde bir iletişim sorumlusu belirleyin.',
    'Avukatlık hizmetinin kapsamını ve ücretini yazılı olarak netleştirin.',
    'Acil iş ve aile sorumluluklarını diğer yakınlarınızla paylaşın.',
    'Önemli telefonları, belgeleri ve görüşmeleri güvenli biçimde kaydedin.',
  ].map((madde) => ({ madde })),
  adimlar: [
    { baslik: 'Yakalama ve gözaltı', aciklama: 'Kişi kolluk birimine götürülür. Gözaltı süresi suç türüne ve dosyaya göre değişir.', dayanak: 'CMK m. 91 — doğrulanacak' },
    { baslik: 'Kolluk işlemleri ve müdafi desteği', aciklama: 'İfade alınır. Şüphelinin avukat (müdafi) yardımından yararlanma hakkı vardır.', dayanak: 'CMK m. 147, 149–150 — doğrulanacak' },
    { baslik: 'Cumhuriyet savcılığı', aciklama: 'Savcı ifadeyi alır; serbest bırakabilir veya sulh ceza hâkimliğine sevk edebilir.' },
    { baslik: 'Sulh ceza hâkimliği', aciklama: 'Hâkim serbest bırakma, adli kontrol veya tutuklama kararı verir. Soruşturma aşamasında tutuklama kararını hâkim verir.', dayanak: 'CMK m. 100–101, 109 — doğrulanacak' },
  ],
  aileDeneyimleri: [
    {
      metin:
        'Yakınınızın avukat desteği almasını geciktirmeyin ama yaşadığınız paniğin etkisiyle uzun vadeli kararlar vermek zorunda olduğunuzu da düşünmeyin. Mümkün olduğunca başka avukatlarla görüşün, alternatifleri değerlendirin.',
    },
  ],
  sikHatalar: [
    'Şok anında tek bir görüşmeyle uzun vadeli avukatlık sözleşmesi imzalamak.',
    'Tahliye garantisi veren ya da “tanıdığım var” diyen kişilere ödeme yapmak.',
    'Ailede herkesin aynı kişiyi araması; bilginin tek elde toplanmaması.',
    'Gözaltı başlangıç saatini ve görüşülen kişileri kaydetmemek.',
  ].map((metin) => ({ metin })),
  kaynaklar: [kMevzuat, kBaro, kCTE],
  hukukcuIncelemesi: { durum: 'bekliyor' },
})
const ar002 = await rehber({
  kod: 'AR-002',
  baslik: 'Avukat seçerken nelere dikkat edilmeli?',
  kategori: 'avukat-ve-hukuki-surecler',
  ozet: 'Uzmanlık, hizmet kapsamı, ücret, barodan müdafi ve gerçekçi beklentiler.',
  neZaman: 'İlk günün paniğinde uzun vadeli bir karar vermeden önce okuyun.',
  kontrolListesi: [
    'Avukatın ceza hukuku alanında çalışıp çalışmadığını sorun.',
    'Hizmetin kapsamını (soruşturma, kovuşturma, itirazlar) ve ücretini yazılı olarak netleştirin.',
    'Mümkünse ikinci bir görüş alın.',
    'Düzenli bilgilendirme için iletişim sıklığını baştan konuşun.',
    'Hiçbir avukatın belirli bir tahliye sonucunu garanti edemeyeceğini unutmayın.',
  ].map((madde) => ({ madde })),
  kaynaklar: [kBaro],
  hukukcuIncelemesi: { durum: 'bekliyor' },
})
const ar003 = await rehber({
  kod: 'AR-003',
  baslik: 'Karakoldan cezaevine uzanan süreç',
  kategori: 'gozalti-ve-tutuklama',
  ozet: 'İfade, savcılık, hâkim sorgusu ve olası kararlar: basitleştirilmiş soruşturma akışı.',
  adimlar: [
    { baslik: 'Yakalama ve gözaltı' },
    { baslik: 'Kolluk işlemleri ve müdafi desteği' },
    { baslik: 'Cumhuriyet savcılığı', aciklama: 'Serbest bırakma veya sulh ceza hâkimliğine sevk.' },
    { baslik: 'Sulh ceza hâkimliği', aciklama: 'Serbest bırakma, adli kontrol veya tutuklama.' },
  ],
  kaynaklar: [kMevzuat],
  hukukcuIncelemesi: { durum: 'bekliyor' },
})
const ar004 = await rehber({
  kod: 'AR-004',
  baslik: 'Aile içinde iş bölümü nasıl yapılmalı?',
  kategori: 'aile-hayati',
  ozet: 'Hukuki takip, iş ve ekonomik sorumluluklar, aile büyüklerinin bilgilendirilmesi.',
  kontrolListesi: [
    'Hukuki takipten sorumlu bir kişi belirleyin.',
    'Aile büyüklerine haberi kimin, nasıl vereceğini konuşun.',
    'İş ve ekonomik sorumlulukları paylaştırın.',
    'Ziyaret, ulaşım ve telefon trafiği için ortak bir takvim tutun.',
  ].map((madde) => ({ madde })),
  aileDeneyimleri: [
    { metin: 'Aile amcamda, işler bende. Babamın eşi de sonrasında avukatlarla yürütülen süreçlerle ilgilenecekti. Her şeyin takibini sağlayacak bir kişi olması çok önemli.' },
  ],
  hukukcuIncelemesi: { durum: 'bekliyor' },
})
const ar005 = await rehber({
  kod: 'AR-005',
  baslik: 'Umut tacirlerine ve dolandırıcılara dikkat',
  kategori: 'dolandiricilik',
  ozet: 'Tahliye garantisi, nüfuz iddiası ve şüpheli ödeme isteklerine karşı önlemler.',
  sikHatalar: [
    'Tahliye garantisi veren kişilere güvenmek.',
    'Nüfuz sahibi olduğunu iddia edenlere ödeme yapmak.',
    'Avukat kimliğini baro kaydından doğrulamamak.',
    'Dava belgelerini ve kişisel verileri tanımadığınız kişilerle paylaşmak.',
  ].map((metin) => ({ metin })),
  hukukcuIncelemesi: { durum: 'bekliyor' },
})

/* ---------- Günlük 001 ---------- */
const gunluk001 = await payload.create({
  collection: 'yazilar',
  context: ctx,
  data: {
    _status: 'published',
    baslik: 'Hayatımın En Uzun Günü',
    ozet: 'Bir doğum günü, adliyede bitmek bilmeyen bir gece ve aileyi bir arada tutmaya karar veren biri. Dışarıda kalanların ilk sayfası.',
    tur: 'gunluk',
    dizi: 'Dışarıda Kalanlar',
    sira: 1,
    gun: 42,
    okumaSuresi: 8,
    oneCikan: true,
    yayinTarihi: '2026-12-07T09:00:00.000Z',
    yazar: yazarId,
    ilgiliKurumlar: [metris, marmara, bakirkoy],
    ilgiliRehberler: [ar001, ar002, ar004, ar005],
    editorNotu:
      'Bu yazı kişisel bir deneyim anlatısıdır; hukuki değerlendirme içermez. Devam eden yargılama nedeniyle üçüncü kişilere ait bilgiler ve dosya ayrıntıları yayımlanmamıştır.',
    ozelNotlar:
      '42. gün, 30 Ekim, yaş ve gözaltı başlangıç/bitiş tarihleri yayımdan önce kronolojik olarak doğrulanacak. Dosya içeriği, mütalaa ve üçüncü kişilerin bilgileri avukatla değerlendirilecek. Tarih, kurum ve aile ilişkileri birlikte kimlik tespitine yol açabilir.',
    icerik: belge(
      p('Bugün neler oldu?'),
      ...paragraflar(`
Öncelikle bir avukatla daha görüştüm. Dosyayı anlattığım kim bilir kaçıncı kişi… On bir avukat, şirket avukatlarımız, baro başkanları ve daha nice insanlar. Bugün de bilirkişi raporuna karşı bir uzman mütalaası hazırlatmak için yola çıktık. Bakalım sonuç ne olacak.

Tabii bu kadar insanın hepsi babamı ziyarete gitmedi. Can kardeşim, akrabalarımız, babamın yakın arkadaşları ve bahsettiğim avukatlardan bazıları gitti.

Neyse…

Bugün 42. gün. Babam artık Silivri'de. Hikâyemiz ise Metris'te başlamıştı.

İlk gün yakınınız gözaltına alındığında, yaşadığınız şok nedeniyle avukat seçimi sizin için oldukça maliyetli bir başlangıç olabiliyor.

Biz de babam götürülür götürülmez şirket avukatımız ve bir akrabamızla birlikte peşinden gittik. Ceza hukuku alanında çalışan bir avukat bulduk. Babamla karakolda görüştüler ve anlaştılar.

Sizlere ilk tavsiyem şu: Yakınınızın avukat desteği almasını geciktirmeyin ama yaşadığınız paniğin etkisiyle uzun vadeli kararlar vermek zorunda olduğunuzu da düşünmeyin. Mümkün olduğunca başka avukatlarla görüşün, alternatifleri değerlendirin. Gerektiğinde baroya da başvurabilirsiniz.`),
      blok('rehberKoprusu', {
        rehber: ar002,
        metin: 'Avukat desteğini geciktirmeyin; ama panikle uzun vadeli karar vermek zorunda olduğunuzu da düşünmeyin.',
      }),
      ...paragraflar(`
Biz o avukata çok güvendik. Her dediğini dinledik.

Sonuç ne oldu?

Babam hakkında tutuklama kararı verildi.

Elbette hiçbir avukat tahliyeyi garanti edemez. Ama bugün geriye dönüp baktığımda, o ilk birkaç günü daha farklı değerlendirebileceğimizi düşünüyorum.

O güne kadar mümkünse işi gücü bir kenara bırakın. Avukatınızla görüşün, dosyanın üzerinde çalışmasını isteyin. Ne yapıldığını, ne yapılacağını sorun. İfadeye hazırlık sürecini ihmal etmeyin. Şoktasınız, biliyorum. Ama o günler çok önemli.

Karakolda alınan ilk ifade, ardından savcılık ifadesi ve sonrasında hâkim karşısına çıkılması…

Bizim için adliyede geçen o bir tam gün, bitmek bilmedi.

Gece boyunca bekledik. Sabah saat beş civarında sorgu başladı. Saat altı buçukta ise beklediğimiz haber geldi. Bizim dosyamızda dört günlük gözaltı süresinin ardından herkes hakkında tutuklama kararı verilmişti.

İşte hikâye aslında tam olarak orada başlıyor.

O andan itibaren zor bir dönem sizi bekliyor. Ne kadar süreceğini bilmiyorsunuz. Çok sabır gerekecek, sinirler gerilecek. Bu konuda dürüst olayım: Gerçekten zor bir dönem.

O gün 30 Ekim'di.

Doğum günümdü ve hayatımın en uzun günüydü.`),
      kalin('31 yaşımda yeniden doğdum.'),
      ...paragraflar(`
O an bir karar aldım. Ailemin sorumluluğunu üstlenmem gerektiğini düşündüm. Her şeyden önce aile birliğini koruyacaktım. Herkes bir arada olacaktı.

Bir sigara yaktım. Bir nefes aldım. Babamın eşi fenalaşırsa diye arabayı en yakına çektim.

Bir de tabii bu haberi açıklayacağınız eş, dost, akrabalar, arkadaşlar var.

Bakın, ilk günlerde telefonlarınız susmayacak. Hele ki çevreniz genişse herkese aynı hikâyeyi defalarca anlatacaksınız.

Zaman geçtikçe aramalar azalabilir. Bazı insanlar uzaklaşacak, bazıları ise hiç beklemediğiniz kadar yanınızda olacak. Umarım yakınınız o kadar uzun süre içeride kalmaz ama bu süreç uzarsa kimin gerçekten yanınızda olduğunu daha iyi anlayacaksınız.

Bizim için en zor olanı, babaanneme ve dedeme söylemekti.

Babamı nereye götürdüklerini öğrenmek için bir arkadaşımla İstanbul'da kaldım. Bizim işlemlerimiz Bakırköy Adliyesi'nde görülmüştü. Amcam, babamın eşini alıp Bursa'ya döndü. Aileye o söyleyecekti.

İş bölümü yaptık.

Aile amcamda, işler bende. Babamın eşi de sonrasında avukatlarla yürütülen süreçlerle ilgilenecekti.

Bu konuda da tavsiyem, aile içerisinde mutlaka iş bölümü yapmanız. Her şeyin takibini sağlayacak bir kişi olması çok önemli.

Bizim ailede o kişi ben oldum.

Kendime üzülmeyi bir süre ertelemem gerektiğini söyledim. Birinin ayakta kalması, toparlanması, bu yeni hayata alışması gerekiyordu.`),
      blok('cekmeAlinti', {
        metin: 'Çünkü o adaletin çekici herkesin kafasına inse de o çekicin kıramayacağı bir kafa lazım.',
      }),
      ...paragraflar(`
Sanırım o ben olmalıyım, dedim.

Ya da bilmiyorum, biraz taş kafalıyım herhâlde.

Ama o çekiç öyle sert iniyor ki işte o zaman diyorsunuz:

Hayat herkes için yeniden başlıyor.

Gerçekten de öyle. Bambaşka bir hikâye başlıyor herkes için.

Buna hazır olun.

Konfor alanınızdan çıkacaksınız. Silivri soğuğu, kantin, Adalet Mağazası, hiç bilmediğiniz hukuki terimler, bir sürü insan, umut tacirleri, bol bol yolculuk…

Bir de zaman.

Ah zaman…`),
      kalin('İşte en büyük mücadele onunla.'),
      ...paragraflar(`
Bazen çok hızlı geçiyor, bazense geçmek bilmiyor. Bu hikâyenin ilerleyen sayfalarında zaman kavramını bol bol konuşacağız.

Elimden geldiğince yaşadıklarımı, öğrendiklerimi ve önemli olduğunu düşündüğüm noktaları anlatacağım.

Bu internet sitesinde hikâyemi okumak istemeyenler için de bir aile rehberi ve farklı içerikler bulunacak.

Benim niyetim, bu hikâyeyi yaşamak zorunda kalan aileler için bir yardımcı el kitabı oluşturmak.

Neler yapmalıyız?

Nelere dikkat etmeliyiz?

Ne, nerede? Ne, nasıl oluyor?

Ve en çok da birbirimize nasıl yardımcı oluruz?

Umarım ben de sizlere yardımcı olabilirim.`),
      italik('Hikâyemiz başlıyor…'),
    ) as never,
  } as never,
})

// Rehber ↔ günlük ve Atlas deneyim bağlantıları
await payload.update({
  collection: 'rehberler',
  id: ar001,
  context: ctx,
  data: { aileDeneyimleri: [{ metin: 'Yakınınızın avukat desteği almasını geciktirmeyin ama yaşadığınız paniğin etkisiyle uzun vadeli kararlar vermek zorunda olduğunuzu da düşünmeyin. Mümkün olduğunca başka avukatlarla görüşün, alternatifleri değerlendirin.', kaynakYazi: gunluk001.id }], ilgiliYazilar: [gunluk001.id], ilgiliRehberler: [ar002, ar003, ar004] } as never,
})
await payload.update({
  collection: 'kurumlar',
  id: marmara,
  context: ctx,
  data: {
    aileDeneyimleri: [
      {
        metin: 'Silivri soğuğu, kantin, Adalet Mağazası… Konfor alanınızdan çıkacaksınız. Yolculuğa hazırlıklı gidin.',
        tarih: '2026-12-07',
        kaynakYazi: gunluk001.id,
        editorKontrolu: true,
      },
    ],
  } as never,
})

/* ---------- Manifesto (Düşünce) ---------- */
await payload.create({
  collection: 'yazilar',
  context: ctx,
  data: {
    _status: 'published',
    baslik: 'Neden Adalet Defteri?',
    tur: 'manifesto',
    ozet: 'Unutmak kolay, hatırlamak ise bir sorumluluktur. Bu defter bir ailenin yaşadıklarını kaydetmesiyle başladı.',
    yayinTarihi: '2026-12-07T08:00:00.000Z',
    yazar: yazarId,
    icerik: belge(
      ...paragraflar(`
Çünkü unutmak kolay, hatırlamak ise bir sorumluluktur.

Bu defter, bir ailenin yaşadıklarını kaydetmesiyle başladı. Zamanla başka ailelerin yolunu aydınlatacak bir rehbere, geçmişi anlamaya çalışan bir hafızaya ve adalet üzerine düşünen bağımsız bir yayına dönüşmesini istiyoruz.

Burada yaşadıklarımızı yazıyor, bilmediklerimizi araştırıyor, öğrendiklerimizi paylaşıyoruz.

Kim olduğunuza, neye inandığınıza veya nasıl düşündüğünüze bakmaksızın.`),
      blok('cekmeAlinti', { metin: 'Adalet yalnızca bizim gibi düşünenler için talep edildiğinde, adalet olmaktan çıkar.' }),
    ) as never,
  } as never,
})

/* ---------- Hafıza (doğrulanana kadar taslak) ---------- */
for (const k of [
  { ad: 'Hikmet Kıvılcımlı', kisaTanim: 'Marksist düşünür, hekim ve yazar', toplamSure: 'yaklaşık 22 yıl' },
  { ad: 'Muhsin Yazıcıoğlu', kisaTanim: 'Milliyetçi siyasetçi', toplamSure: 'yaklaşık 7,5 yıl' },
]) {
  await payload.create({
    collection: 'kisiler',
    context: ctx,
    draft: true,
    data: {
      _status: 'draft',
      ...k,
      sureKesinligi: 'dogrulanacak',
      oneCikan: true,
      dosya: 'İki Ayrı Dünya, Aynı Dört Duvar',
    } as never,
  })
}

/* ---------- Kitaplık ---------- */
for (const [eser, yazar, kapakRengi] of [
  ['Sakıncalı Piyade', 'Uğur Mumcu', 'bordo'],
  ['Allah, Peygamber, Kitap', 'Hikmet Kıvılcımlı', 'murekkep'],
  ['Abi: Kabadayılar, Mafya ve Derin Devlet', 'Doğan Yurdakul', 'tas'],
]) {
  await payload.create({
    collection: 'kitaplar',
    context: ctx,
    data: { _status: 'published', eser, yazar, kapakRengi, durum: 'oneri', neden: 'Okuma notları geldikçe kişisel değerlendirme eklenecek.' } as never,
  })
}

/* ---------- Hakkımızda sayfaları ---------- */
const sayfa = (sira: number, baslik: string, slug: string, spot: string, icerik: ReturnType<typeof belge>) =>
  payload.create({ collection: 'sayfalar', context: ctx, data: { _status: 'published', sira, baslik, slug, spot, icerik } as never })

await sayfa(
  1,
  'Manifesto',
  'manifesto',
  'Adalet Defteri bir hukuk bürosu, haber portalı veya siyasi hareket değildir.',
  belge(
    ...paragraflar(`
Adalet Defteri, bir mahpus yakınının yaşadığı deneyimleri kaydetmesiyle başlayan; bu deneyimleri başka ailelerin faydalanabileceği pratik bilgilere, kaynaklandırılmış araştırmalara ve kalıcı bir toplumsal hafızaya dönüştürmeyi amaçlayan bağımsız bir dijital yayındır.

Proje, özgürlüğünden mahrum bırakılan insanların yanı sıra dışarıda kalan ailelerin hayatlarını da görünür kılar. Gözaltı, tutukluluk, cezaevi ziyaretleri ve tahliye gibi süreçlerle ilk kez karşılaşan kişilere erişilebilir, ücretsiz ve güvenilir bir başlangıç noktası sunmayı hedefler.`),
    h('Temel amaçlar'),
    liste([
      'Yardım etmek: Mahpus yakınlarının günlük ve hukuki süreçlerde ihtiyaç duyduğu genel bilgilere ulaşmasını kolaylaştırmak.',
      'Kaydetmek: Yaşanmış deneyimleri, ailelerin karşılaştığı güçlükleri ve pratik çözümleri belgelemek.',
      'Hatırlamak: Türkiye’nin mahpusluk tarihini farklı dünya görüşlerinden kişiler ve davalar üzerinden araştırmak.',
      'Düşünmek: Adalet, hukuk, devlet, insan onuru, özgürlük ve zaman üzerine bağımsız bir yayın oluşturmak.',
    ]),
    blok('cekmeAlinti', { metin: 'Kimsenin suçunu aklamak için değil, herkesin adil yargılanma hakkını savunmak için buradayız.' }),
  ),
)
await sayfa(
  2,
  'Yayın ilkeleri',
  'yayin-ilkeleri',
  'Adalet yalnızca bizim gibi düşünenler için talep edildiğinde, adalet olmaktan çıkar.',
  belge(
    liste(
      [
        'Her insanın adil yargılanma ve insan onuruna uygun muamele görme hakkı vardır.',
        'Tutukluluk suçlulukla eşdeğer değildir. Mahkûmiyet, beraat, tahliye, devam eden yargılama ve hak ihlali kararları birbirinden ayrılır.',
        'Bir kişinin arşivde yer alması, düşüncelerinin veya eylemlerinin desteklendiği anlamına gelmez.',
        'Farklı siyasi görüşlerden kişilere aynı araştırma standardı uygulanır; objektiflik yalnızca farklı görüşlere yer vermekle sağlanmaz.',
        'Kişisel deneyimler, iddialar, yorumlar ve doğrulanmış olgular açıkça ayrılır.',
        'Hukuki içerikler genel bilgilendirme amaçlıdır; yayımdan önce hukukçu kontrolünden geçirilir.',
        'Kuruma özgü uygulamalarda resmî bilgi ile aile deneyimi ayrı gösterilir; kaynak ve son kontrol tarihi belirtilir.',
        'Devam eden dosyalarda gizlilik, üçüncü kişilerin mahremiyeti, masumiyet karinesi ve kişisel verilerin korunması gözetilir.',
        'Doğrulanmamış suçlamalar kesin olgu olarak yayımlanmaz. Yanlış bilgiler görünür biçimde düzeltilir.',
        'Temel rehber ve atlas içerikleri ücretsiz, üyelik gerektirmeden erişilebilir olur.',
      ],
      'number',
    ),
  ),
)
await sayfa(
  3,
  'Düzeltme politikası',
  'duzeltme-politikasi',
  'Yanlış bilgiler görünür biçimde düzeltilir.',
  belge(
    ...paragraflar(`
Bir rehberde, kurum profilinde veya arşiv kaydında hata fark ederseniz İletişim sayfasındaki adresten bize yazın. Lütfen mesajınızda kişisel veri, dava evrakı veya üçüncü kişilere ait bilgi paylaşmayın.

Düzeltilen içeriklerde değişikliğin ne olduğu ve tarihi sayfanın altında belirtilir. Hukuki içeriklerdeki düzeltmeler hukukçu kontrolünden geçirilir.`),
  ),
)
await sayfa(
  4,
  'Gizlilik',
  'gizlilik',
  'Üyelik, yorum veya form yoluyla kişisel veri toplamıyoruz.',
  belge(
    ...paragraflar(`
Adalet Defteri ilk aşamada üyelik sistemi, yorum, dava evrakı yükleme veya hassas veri toplayan form içermez. Reklam ve izleme çerezleri kullanılmaz.

Haritalar OpenStreetMap altyapısıyla gösterilir; harita görüntülenirken tarayıcınız harita karolarını OpenStreetMap sunucularından indirir.`),
  ),
)
await sayfa(5, 'İletişim', 'iletisim', 'Bize ulaşın.', belge(p('İletişim adresi yakında burada yayımlanacak.')))

/* ---------- Site ayarları ---------- */
await payload.updateGlobal({ slug: 'site-ayarlari', context: ctx, data: { ilk24Rehber: ar001 } as never })

payload.logger.info('Başlangıç içeriği yüklendi.')
process.exit(0)
