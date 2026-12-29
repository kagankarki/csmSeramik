# CSM Grup Seramik – site tasarım önerisi

Statik site, derleme adımı yok. Vercel'de **Framework Preset: Other** seçip olduğu gibi yayınlayın.

- `index.html` – sayfa
- `stil.css` – tasarım (renkler logodan: siyah, beyaz, turuncu)
- `logo/` – csmseramik.com'daki logo: üst çubuk, altbilgi ve sekme ikonu; `logo/ref/` referans logoları (csmseramik.com'daki toplu görselden kesildi)
- `urunler.js` – ürün listesi (ad, marka, ebat, renk)
- `karo/` – ürün fotoğraflarından düzleştirilmiş karo yüzleri (`<id>.jpg`, `n` adet yan yana)
- `karo.js` – karo çizimi, döşeme düzenleri, render katmanlarının birleştirilmesi
- `app.js` – stüdyo, katalog, teklif listesi, uygulama galerisi, Mainzu, kataloglar, form
- Mekânlar `app.js` içindeki `ODA` listesindedir: banyo, salon, teras, balkon, tezgâh arkası (mutfak) ve bar önü. Duvarın ve zeminin karosu ayrı seçilir, ikisi aynı sahnede görünür. Zeminde karolar kuş bakışı döşenir, `karo.js` planı perspektife yatırır; kamera ölçüleri (`SC`) `sahneler.py` içindeki `AYAR` ile aynı olmalıdır.
- `sahne/` – Blender katmanları: `-on` (eşyalar), `-isik` (duvar ve zemindeki ışık ve gölge), `-parlak` (sır yansıması)
- `sahne/<ad>-d1.webp` ... – yakınlaşınca eşyaları net gösteren sık pikselli çizimler. Yerleri `karo.js` içinde `detay`, `sahneler.py` içinde `DETAY` listesindedir, ikisi aynı olmalıdır. Düğmelerin götürdüğü karolu yerler `karo.js` içindeki `yerler` listesidir, çizim gerektirmeden değişir. Üretmek için: `python blender/sahneler.py banyo 0.85 72 sahne detay`
- `blender/sahneler.py` – sahnelerin modeli; katmanları yeniden üretir
- `foto/` – csmseramik.com'daki uygulama, bar önü, Mainzu ve katalog görselleri
- `bar|banyo|mutfak|hamam|dus.jpg` – "Hazır fikirler" kartları

Sahneleri yeniden üretmek için (Python 3.13): `pip install bpy==5.3.1 pillow`, ardından `python blender/sahneler.py banyo` (`salon`, `mutfak`, `bar`, `bar-arka`, `ebat`, `banyo-zemin`, `salon-zemin`, `teras-zemin`, `balkon-zemin`, `mutfak-zemin`, `bar-zemin`). Hızlı önizleme: `python blender/sahneler.py banyo 0.3 24 <klasör>`.

Yerelde çalıştırma: `python3 -m http.server`

`vercel.json` önizleme sürümünü arama motorlarından gizler. Site gerçekten yayına alınırken bu dosyadaki `X-Robots-Tag` başlığını ve `index.html` başındaki Explorience demo ekranı ile altbilgideki demo satırını ve rapor bağlantısını (`rapor/` klasörüyle birlikte) kaldırın.

İkonlar: Phosphor Icons 2.1.1 (MIT).
