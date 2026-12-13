# Adalet Defteri

> Her hükmün üzerinde zamanın hükmü vardır.

Adalet Defteri'nin web sitesi ve yönetim paneli. Site, Figma'daki tasarım sistemiyle yapıldı (kâğıt, mürekkep, bordo; Cormorant Garamond, Source Serif 4, Source Sans 3). İçerikler **Payload CMS** paneliyle yönetilir.

- **Site:** `https://alanadiniz/`
- **Yönetim paneli:** `https://alanadiniz/admin`

---

## Panelde neler var?

| Bölüm | Ne eklenir | Sitede nerede görünür |
|---|---|---|
| **Yazılar** | Günlükler (Dışarıda Kalanlar), denemeler, hikâyeler, manifesto | `/gunlukler`, `/dusunce`, ana sayfa manşeti |
| **Aile Rehberi** | AR kodlu rehberler: kontrol listesi, adım adım süreç, aile deneyimi, sık hatalar, kaynaklar | `/aile-rehberi` |
| **Cezaevi Atlası** | Kampüs, tekil ceza infaz kurumu, adliye; ziyaret, kantin, ulaşım, koordinat | `/atlas` (harita + kartlar) |
| **Kişiler / Davalar / Mahpusluk dönemleri** | Hafıza arşivi | `/hafiza` |
| **Kitaplık** | Kitap ve okuma notu | `/kaynaklar/kitaplik` |
| **Kaynaklar ve Belgeler** | Resmî sayfa, mevzuat, karar; diğer içeriklerden bağlanır | İlgili sayfaların “Kaynaklar” bölümünde |
| **Sabit sayfalar** | Manifesto, Yayın ilkeleri, Düzeltme politikası, Gizlilik, İletişim | `/hakkimizda/...` |
| **Medya** | Fotoğraf, illüstrasyon (“Temsilî görsel” işaretlenebilir) | Kapak ve portrelerde |
| **Site ayarları** | Slogan, ana sayfa metinleri, yayın kuralları | Tüm site |

### Yeni günlük eklemek

1. Panel → **Yeni günlük yaz**.
2. Başlığı ve spotu yazın. Metni “Metin” sekmesine doğal üslubunuzla yazın (Word'den yapıştırabilirsiniz).
3. Metnin içine **+** menüsünden şunları ekleyebilirsiniz: **Rehbere köprü**, **Çekme alıntı**, **Aile deneyimi**, **Bilgi notu**.
4. Sağda **Günlük no** (ör. 2) ve **Kaçıncı gün** alanlarını doldurun.
5. **Bağlantılar** sekmesinde geçen kurumları ve ilgili rehberleri seçin. Bunlar yazının yanında “Bu yazıda geçenler” olarak görünür.
6. **Editoryal** sekmesinde özel notlarınızı yazın (sitede görünmez) ve yayın öncesi kontrol kutularını işaretleyin.
7. Yazı otomatik olarak taslak kaydedilir. Sağ üstteki **önizleme** düğmesiyle sitede nasıl görüneceğine bakın, hazır olunca **Yayınla** deyin. Site birkaç saniye içinde güncellenir.

### Notion'dan içe aktarma

Yazılar Notion'da yazılır, siteye panel üzerinden **onayla** aktarılır:

1. Notion'da **02 — Düzenlenmiş Günlükler**, **03 — Aile Rehberi** veya **05 — Düşünce ve Denemeler** altına yeni bir sayfa açın.
   - Günlük başlığı: `003 — Başlık` · Rehber başlığı: `AR-009 — Başlık`
   - İlk italik satırlar künye olarak okunur (ör. *Dışarıda Kalanlar — Günlük 003 · 12 Aralık 2026 · 50. Gün*).
   - Sayfadaki ilk ayraçtan (`---`) ya da “Editoryal notlar — yayımlanmayacak” başlığından sonrası **siteye gitmez**; panelde özel notlara yazılır.
   - Rehberlerde yapılacaklar kutuları → kontrol listesi, iki sütunlu tablo → sözlük, **Günlükten ders:** → aile deneyimi, **Kaynak:** / **Hukuki kaynak:** → kaynaklar olur.
2. Panel → **Notion’dan içe aktar**: yeni ve Notion'da değişmiş sayfalar listelenir. **Önizle** ile sitede görünecek metni ve ayıklanan bölümleri görün, **Onayla** deyin.
3. Yazı panelde **taslak** olarak açılır (yayındaki bir sayfa güncelleniyorsa yayındaki sürüm değişmez). Kontrol edip **Yayınla**'ya basın.

**01 — Ham Günlükler (Özel)** hiçbir zaman okunmaz.

#### Notion bağlantısını kurmak (bir kez)

1. [notion.so/profile/integrations](https://www.notion.so/profile/integrations) → **Yeni entegrasyon** → tür **Internal**, çalışma alanı Adalet Defteri'nin bulunduğu alan. Yetki olarak yalnızca **İçerik okuma** yeterli.
2. **Internal Integration Secret** anahtarını Vercel'de `NOTION_TOKEN` ortam değişkeni olarak ekleyin (Secret) ve yeniden yayınlayın.
3. Notion'da 02, 03 ve 05 sayfalarının her birinde **⋯ → Bağlantılar** → entegrasyonu ekleyin. Ham günlükler sayfasını eklemeyin.
4. Kaynak sayfalar değişirse: Panel → Site ayarları → Notion sekmesi.

### RSS akışları

- `/rss.xml` — günlükler ve Düşünce yazıları (son 30 yazı, tam metin)
- `/aile-rehberi/rss.xml` — yeni ve güncellenen Aile Rehberi sayfaları

Yalnızca yayımlanmış içerik akışa girer; taslaklar ve özel notlar hiçbir zaman görünmez. Akış adresleri sayfa başlığında da duyurulur, bu yüzden okuyucular yalnızca site adresini (`adaletdefteri.org`) girerek de abone olabilir.

### Roller

- **Yönetici:** Her şey, kullanıcı ekleme ve yayın kuralları dahil.
- **Editör:** Tüm içerikleri düzenler ve yayımlar.
- **Yazar:** Yalnızca kendi yazılarını **taslak** olarak hazırlar; yayımlayamaz. Bir editör inceleyip yayımlar.

Panelde oluşturulan **ilk hesap otomatik olarak yönetici** olur. Yeni kişileri **Yönetim → Kullanıcılar** bölümünden eklersiniz.

### Yayın kuralları (Site ayarları → Yayın kuralları)

Yayın ilkelerini panel kendisi uygular:

- Aile Rehberi sayfaları, “Doğrulama” sekmesinde **hukukçu incelemesi: Onaylandı** yapılmadan yayımlanamaz.
- Hafıza kişi kayıtları **en az bir kaynak** eklenmeden yayımlanamaz.
- Ziyaretçiler taslakları ve “özel notları” hiçbir zaman göremez.
- Aile deneyimleri, resmî bilgiden ayrı ve “Resmî bilgi değildir” etiketiyle gösterilir. Atlas'ta yalnızca “Editör kontrolünden geçti” işaretli deneyimler yayımlanır.
- Boş bırakılan kurum bilgileri sitede “Doğrulanacak” olarak görünür. Haritada yalnızca koordinatı girilmiş kurumlar gösterilir.

Kuralları yalnızca yönetici kapatabilir.

---

## X’te makale olarak yayımlama (onaylı)

Yayımlanmış bir yazıyı veya Hafıza kişi kaydını X hesabında **tam metin makale (X Article)** olarak yayımlar. Hiçbir şey kendiliğinden gönderilmez; her makale yönetici ya da editörün iki adımlı onayından geçer.

**Kurulum (bir kez):**

1. developer.x.com’da bir uygulama oluşturun. *User authentication settings*:
   - App permissions: **Read and write**
   - Type of App: **Web App, Automated App or Bot** (confidential client)
   - Callback URI: `https://adaletdefteri.org/api/x/geri-donus` (`NEXT_PUBLIC_SERVER_URL` ile birebir aynı olmalı)
   - Website URL: `https://adaletdefteri.org`
2. *Keys and tokens* bölümündeki **OAuth 2.0 Client ID** ve **Client Secret** değerlerini Vercel’e ekleyin (tür: Secret):
   `X_CLIENT_ID`, `X_CLIENT_SECRET`. Ardından yeniden deploy edin.
3. X API kullandıkça ödemeli (kredi) çalışır; geliştirici hesabına kredi yükleyin. Makale (Articles) özelliği için hesabın X Premium olması gerekebilir.
4. Panel → Yönetim → **X bağlantısı** → “X hesabını bağla”. Erişim anahtarları veritabanında şifreli (AES-256-GCM, `PAYLOAD_SECRET`’ten türetilen anahtarla) saklanır; panelden ve API’den okunamaz.

**Kullanım:** Yazılar ve Hafıza → Kişiler kayıtlarının sağ kenar çubuğunda **“X’te makale”** bölümü vardır.
“X önizlemesini aç” → metni kontrol edin → “X’te makale olarak yayımla” → “Onaylıyorum, yayımla”.

- Yalnızca **yayımlanmış** sürüm gönderilir; taslaklar ve özel notlar asla gitmez.
- Her makalenin sonunda sitedeki kaynağa bağlantı yer alır.
- Aynı kayıt ikinci kez yayımlanamaz; tüm gönderimler (başarılı/hatalı) **X paylaşımları** kaydında tutulur.
- Sınır: yaklaşık 10.000 karakter. Daha uzun metinler önizlemede uyarı verir ve gönderilmez.

## Yayına alma (önerilen: Vercel + Neon)

Bu kurulum küçük bir yayın için ücretsiz katmanlarla başlatılabilir. Fiyat ve limitleri kendi hesabınızda kontrol edin.

1. Kod GitHub'da: `yberkerakin/adaletdefteri`.
2. **Veritabanı:** [neon.tech](https://neon.tech) üzerinde bir PostgreSQL veritabanı oluşturun ve bağlantı adresini kopyalayın.
3. **Vercel:** [vercel.com](https://vercel.com) → *Add New Project* → GitHub deposunu seçin.
   - **Build Command:** `pnpm build:vercel`. Bu komut önce veritabanı tablolarını kurar (migration), sonra siteyi derler.
   - **Environment Variables:**
     - `DATABASE_URL`: Neon bağlantı adresi
     - `PAYLOAD_SECRET`: `openssl rand -hex 32` ile üretin
     - `NEXT_PUBLIC_SERVER_URL`: ör. `https://adaletdefteri.org` (tür: **Config**; herkese açık bir değer)
     - `NOTION_TOKEN`: Notion entegrasyon anahtarı (yukarıya bakın)
4. **Görseller:** Vercel'de *Storage → Blob* oluşturup projeye bağlayın. `BLOB_READ_WRITE_TOKEN` otomatik eklenir ve yüklenen görseller orada saklanır.
5. Yayına aldıktan sonra `https://alanadiniz/admin` adresine gidin ve **ilk (yönetici) hesabınızı oluşturun**.
6. **Başlangıç içeriği (isteğe bağlı):** Bilgisayarınızda `.env` dosyasına Neon adresini yazıp `pnpm seed` çalıştırın.
7. **Alan adı:** Vercel → *Settings → Domains* bölümünden `adaletdefteri.org` adresini bağlayın.

> Veritabanı şemasını değiştirirseniz (yeni alan, yeni koleksiyon) yayına almadan önce `pnpm payload migrate:create degisiklik-adi` komutunu çalıştırıp oluşan dosyayı da GitHub'a gönderin.

---

## Bilgisayarda çalıştırma

```bash
pnpm install
cp .env.example .env          # değerleri doldurun
docker compose up -d          # yerel PostgreSQL (veya kendi Postgres'iniz)
pnpm dev                      # http://localhost:3000  ·  panel: /admin
pnpm seed                     # isteğe bağlı başlangıç içeriği
```

Node.js 22 veya üstü ve pnpm gerekir.

## Başlangıç içeriği

`pnpm seed` komutu proje dokümanındaki ilk içerikleri yükler: Günlük 001, AR-001…AR-005, Metris / Marmara (Silivri) / Bakırköy Adliyesi kayıtları, “Neden Adalet Defteri?”, Hakkımızda sayfaları ve üç kitap. Bu içerikler hakkında bilmeniz gerekenler:

- **Rehberler:** Yayımlanmış olarak gelir ama sitede “Hukukçu kontrolü bekliyor” etiketi taşır. Kural açık olduğu için hukukçu onayı verilmeden yeniden yayımlanamaz.
- **Kurumlar:** “Doğrulama bekliyor” durumunda, adres, telefon ve koordinat olmadan gelir. Resmî kaynaklardan kontrol edip doldurun.
- **Hafıza kayıtları** (Hikmet Kıvılcımlı, Muhsin Yazıcıoğlu): Kaynak eklenene kadar **taslak** kalır.
- **Günlük 001:** Özel notlarında yayın öncesi yapılacak kronoloji ve mahremiyet kontrolleri listelenir.

## Teknik yapı

- Next.js 16 (App Router) + Payload CMS 3 (panel ve site aynı uygulamada)
- PostgreSQL (`@payloadcms/db-postgres`), migration dosyaları `src/migrations/` altında
- Zengin metin: Lexical editör ve özel bloklar (`src/lib/editor.ts`)
- Harita: Leaflet + OpenStreetMap
- Görseller: yerelde `media/` klasörü, Vercel'de Vercel Blob
- Türkçe panel arayüzü; panel teması `src/app/(payload)/custom.scss` dosyasında

```
src/
├── collections/        İçerik türleri (Yazılar, Rehberler, Kurumlar, Hafıza, Kitaplık…)
├── globals/            Site ayarları
├── components/site/    Site bileşenleri (üst menü, kartlar, harita, zengin metin)
├── components/admin/   Panel logosu ve karşılama ekranı
├── app/(frontend)/     Site sayfaları
├── app/(payload)/      Yönetim paneli
├── seed/               Başlangıç içeriği
└── migrations/         Veritabanı şeması
```
