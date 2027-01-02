# CSM Grup Seramik – site tasarım önerisi

Statik site, derleme adımı yok. Vercel'de **Framework Preset: Other** seçip olduğu gibi yayınlayın.

- `index.html` – sayfa
- `stil.css` – tasarım (renkler logodan: siyah, beyaz, turuncu)
- `logo/` – csmseramik.com'daki logo: üst çubuk, altbilgi ve sekme ikonu; `logo/ref/` referans logoları (csmseramik.com'daki toplu görselden kesildi)
- `urunler.js` – ürün listesi (ad, marka, ebat, renk)
- Ürün gizleme: `urunler.js` içinde `"gizli": 1` olan ürün silinmez ama hiçbir yerde görünmez. Liste mağazanın stok dosyasındaki ürünlerdir; eski ürünler gizlidir. Değişiklikten sonra `araclar/` adımlarını çalıştırın.
- `blender/karolar.py` – temiz fotoğrafı olmayan karoların (Verano, metro, Atelier, düz renkler, bar çubukları) modeli; `karo/` dosyalarını üretir. Rengi tahmin olanlar `RENK_TAHMIN` listesindedir.
- `karo/` – ürün fotoğraflarından düzleştirilmiş karo yüzleri (`<id>.jpg`, `n` adet yan yana)
- `karo.js` – karo çizimi, döşeme düzenleri, render katmanlarının birleştirilmesi
- `app.js` – stüdyo, katalog, teklif listesi, uygulama galerisi, Mainzu, kataloglar, form
- Mekânlar `app.js` içindeki `ODA` listesindedir: banyo, salon, teras, balkon, tezgâh arkası (mutfak) ve bar önü. Duvarın ve zeminin karosu ayrı seçilir, ikisi aynı sahnede görünür. Zeminde karolar kuş bakışı döşenir, `karo.js` planı perspektife yatırır; kamera ölçüleri (`SC`) `sahneler.py` içindeki `AYAR` ile aynı olmalıdır.
- Mekânın içindeki bölümler (duş içi, duş zemini, küvet arkası, şömine, barbekü, ocak arkası, masa altı...) kendi karosunu alır. Listeleri ve santimetre olarak sınırları `karo.js` içinde `BOL`, hangi sahnede göründükleri `SC` içinde `bol` alanındadır. Karosu seçilmemiş bölüm bağlı olduğu duvara veya zemine uyar. `der` alanı olanlar (şömine, barbekü, bar arkası) duvardan önde veya arkadadır; sınırları `sahneler.py` içindeki modelle aynı olmalıdır.
- Ölçü çizgileri karoyu ölçer (`karo.js` içinde `olculer`): duvarda karonun dikey boyu, zeminde yatay eni, turuncu. Seçili yüzeyin kendi yüksekliği veya eni beyaz çizgiyle yazılır. Duvarda ölçülen açıklık `SC` içindeki `olc` alanındadır. Cetvel düğmesi ölçüleri gizler.
- Geniş açı şablonu: bütün mekânlar köşeden köşeye görünür. `AYAR` içindeki `ic` (odanın yarı eni) ve `tavan`, `karo.js` `SC` ile aynı olmalıdır; yan duvar, tavan ve pencere `sahneler.py` içindeki `oda()` ile çizilir, karolanmaz.
- `sahne/` – Blender katmanları: `-on` (eşyalar), `-isik` (duvar ve zemindeki ışık ve gölge), `-parlak` (sır yansıması)
- `sahne/<ad>-d1.webp` ... – yakınlaşınca eşyaları net gösteren sık pikselli çizimler. Yerleri `karo.js` içinde `detay`, `sahneler.py` içinde `DETAY` listesindedir, ikisi aynı olmalıdır.  Üretmek için: `python blender/sahneler.py banyo 0.85 72 sahne detay`
- `blender/sahneler.py` – sahnelerin modeli; katmanları yeniden üretir
- `seramik/` – her ürünün kendi sayfası (`/seramik/antik-green-60x120`), ebat, görünüm, renk ve marka listeleri, `seramik/gorsel/` görselleri. Elle düzenlenmez, `araclar/` üretir.
- `araclar/` – `sayfalar.mjs` sayfaları, `sitemap.xml` ve `robots.txt` dosyalarını yazar; `gorsel.mjs` ürün görsellerini çizer. Yeni ürün: `urunler.js` ve `karo/` dosyasına ekleyin, `node araclar/gorsel.mjs` açıkken `http://localhost:8151/araclar/gorsel.html` sayfasında `uret()` çalıştırın, sonra `node araclar/sayfalar.mjs`.
- Stüdyo bağlantısı: `/?karo=antik-green&oda=salon&yer=zemin` o karoyla ve mekânla açılır.
- `foto/` – csmseramik.com'daki uygulama, bar önü, Mainzu ve katalog görselleri
- `bar|banyo|mutfak|hamam|dus.jpg` – "Hazır fikirler" kartları

Sahneleri yeniden üretmek için (Python 3.13): `pip install bpy==5.3.1 pillow`, ardından `python blender/sahneler.py banyo` (`salon`, `mutfak`, `bar`, `bar-arka`, `ebat`, `banyo-zemin`, `salon-zemin`, `teras-zemin`, `balkon-zemin`, `mutfak-zemin`, `bar-zemin`). Hızlı önizleme: `python blender/sahneler.py banyo 0.3 24 <klasör>`.

Yerelde çalıştırma: `python3 -m http.server`

**Asıl alan adına geçerken:** `araclar/ortak.js` içindeki `SITE` adresini ve `index.html` içindeki yapılandırılmış veri adreslerini değiştirip `node araclar/sayfalar.mjs` çalıştırın, eski csmseramik.com adreslerini `vercel.json` ile yeni sayfalara yönlendirin, `sitemap.xml` adresini Google Search Console'a ekleyin.

`vercel.json` önizleme sürümünü arama motorlarından gizler. Site gerçekten yayına alınırken bu dosyadaki `X-Robots-Tag` başlığını ve `index.html` başındaki Explorience demo ekranı ile altbilgideki demo satırını ve rapor bağlantısını (`rapor/` klasörüyle birlikte) kaldırın.

İkonlar: Phosphor Icons 2.1.1 (MIT).
