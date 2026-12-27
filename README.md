# CSM Grup Seramik – site tasarım önerisi

Statik site, derleme adımı yok. Vercel'de **Framework Preset: Other** seçip olduğu gibi yayınlayın.

- `index.html` – sayfa ve stiller
- `urunler.js` – ürün listesi (ad, marka, ebat, renk)
- `karo/` – ürün fotoğraflarından düzleştirilmiş karo yüzleri (`<id>.jpg`, `n` adet yan yana)
- `karo.js` – karo çizimi, döşeme düzenleri, oda sahneleri
- `app.js` – duvar denemesi, katalog, teklif listesi, form
- `bar|banyo|mutfak|hamam|dus.jpg` – Blender ile hazırlanmış mekân görselleri

Yerelde çalıştırma: `python3 -m http.server`

`vercel.json` önizleme sürümünü arama motorlarından gizler. Site gerçekten yayına alınırken bu dosyadaki `X-Robots-Tag` başlığını ve sayfanın üstündeki "Tasarım önerisidir" şeridini kaldırın.

İkonlar: Phosphor Icons 2.1.1 (MIT).
