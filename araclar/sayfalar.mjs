// Ürün, ebat, görünüm, renk ve marka sayfalarını, site haritasını ve robots.txt'yi üretir: node araclar/sayfalar.mjs
import fs from 'node:fs'; import path from 'node:path'; import vm from 'node:vm';
const KOK = path.resolve(import.meta.dirname, '..'), oku = f => fs.readFileSync(path.join(KOK, f), 'utf8'), w = { }; w.window = w; vm.createContext(w); for (const f of ['urunler.js', 'karo.js', 'araclar/ortak.js']) vm.runInContext(oku(f), w);
const { K, YOL, MEKAN, SITE } = w, P = K.P, TEL = '905373970768', e = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]), low = s => s.toLocaleLowerCase('tr'), kes = s => YOL({ ad: s, sor: 1 }), fmt = K.fmt;
const ind = oku('index.html').replace(/\r/g, ''), sembol = (...a) => `<svg width="0" height="0" style="position:absolute" aria-hidden="true">${a.map(i => ind.match(new RegExp(`<symbol id="i-${i}".*?</symbol>`, 's'))[0]).join('')}</svg>`, ic = n => `<svg class="i" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const GOR = { 'Sırlı': 'sırlı', Metro: 'metro tarzı', Desenli: 'desenli', Mermer: 'mermer görünümlü', 'Taş ve beton': 'taş ve beton görünümlü', 'Ahşap': 'ahşap görünümlü', Terrazzo: 'terrazzo görünümlü', 'Düz': 'düz renk', 'Bar çubuğu': 'bar önü için yarım yuvarlak' }, renk = p => p.renk === 'Karışık' ? 'çok renkli' : low(p.renk) + ' tonlarda', eb = p => p.bilinmez ? '' : `${fmt(p.w)}x${fmt(p.h)}`, url = p => `/seramik/${YOL(p)}`, buyuk = s => s[0].toLocaleUpperCase('tr') + s.slice(1);
const yollar = P.map(url); if (new Set(yollar).size !== P.length) throw new Error('Aynı adlı iki ürün sayfası var');

// Liste sayfaları: yalnız içi dolu olanlar
const HUB = []; const hub = (tur, ad, yol, h1, acik, f) => { const l = P.filter(f); if (l.length >= 4) HUB.push({ tur, ad, yol, h1, acik, l }); };
for (const [a, b] of [...new Set(P.filter(p => !p.bilinmez).sort((a, b) => b.w * b.h - a.w * a.h).map(p => `${p.w}|${p.h}`))].map(s => s.split('|').map(Number))) { const t = `${fmt(a)}x${fmt(b)}`; hub('Ebada göre', `${fmt(a)} × ${fmt(b)}`, `/seramik/ebat/${kes(t.replace(',', '-'))}`, `${t} seramik modelleri`, `${fmt(a)} × ${fmt(b)} cm ebadındaki karolarımız`, p => !p.bilinmez && p.w === a && p.h === b); }
for (const g in GOR) hub('Görünüme göre', g, `/seramik/gorunum/${kes(g)}`, `${buyuk(GOR[g])} seramikler`, `${buyuk(GOR[g])} karolarımız`, p => p.gor === g);
for (const r of new Set(P.map(p => p.renk))) if (r !== 'Karışık') hub('Renge göre', r, `/seramik/renk/${kes(r)}`, `${r} seramik modelleri`, `${r} tonlardaki karolarımız`, p => p.renk === r);
for (const m of new Set(P.map(p => p.marka).filter(Boolean))) hub('Markaya göre', m, `/seramik/marka/${kes(m)}`, `${m} modelleri`, `Mağazamızdaki ${m} karoları`, p => p.marka === m);
const hubs = `<nav class="hub" aria-label="Seramik grupları">${[...new Set(HUB.map(h => h.tur))].map(t => `<div><h3>${t}</h3><p>${HUB.filter(h => h.tur === t).map(h => `<a href="${h.yol}">${h.ad}</a>`).join('')}</p></div>`).join('')}</nav>`;

const NAV = [['/#urunler', 'Ürünler'], ['/seramik', 'Tüm seramikler'], ['/#uygulama', 'Uygulamalar'], ['/#mainzu', 'Mainzu'], ['/#katalog', 'Kataloglar'], ['/#hakkimizda', 'Hakkımızda'], ['/#iletisim', 'İletişim']];
const sayfa = ({ yol, title, desc, img, ld, iz, govde }) => {
  const crumbs = [['Ana sayfa', '/'], ...iz], graf = [...ld, { '@type': 'BreadcrumbList', itemListElement: crumbs.map(([n, u], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: SITE + (u || yol) })) }];
  const h = `<!DOCTYPE html>
<html lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${e(title)}</title>
<meta name="description" content="${e(desc)}">
<link rel="canonical" href="${SITE}${yol}">
<meta property="og:type" content="website"><meta property="og:locale" content="tr_TR"><meta property="og:site_name" content="CSM Grup Seramik"><meta property="og:url" content="${SITE}${yol}">
<meta property="og:title" content="${e(title)}"><meta property="og:description" content="${e(desc)}">
<meta property="og:image" content="${SITE}${img}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="900"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#ffffff">
<link rel="icon" href="/logo/ikon.png"><link rel="apple-touch-icon" href="/logo/ikon.png">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bitter:wght@700&family=Instrument+Sans:wght@400;600;700&display=swap">
<link rel="stylesheet" href="/stil.css">
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graf }).replace(/</g, '\\u003c')}</script>
</head>
<body class="alt">
${sembol('whatsapp-logo', 'zemin', 'duvar', 'phone', 'sag')}
<a class="skip" href="#ic">İçeriğe geç</a>
<header><div class="w"><a class="logo" href="/" aria-label="CSM Grup ana sayfa"><img src="/logo/csm-logo.webp" width="613" height="169" alt="CSM Grup"></a>
<div class="perde" id="perde" hidden></div><nav id="menu" class="ana" aria-label="Ana menü">${NAV.map(([u, a]) => `<a href="${u}"${u === '/seramik' ? ' class="on"' : ''}>${a}</a>`).join('')}</nav>
<a class="b s ara2" href="tel:+903123090681">${ic('phone')}<span>0312 309 06 81</span></a><button class="mb" id="menuAc" type="button" aria-label="Menüyü aç" aria-expanded="false" aria-controls="menu"><i></i><i></i></button></div></header>
<main id="ic" class="w">
<nav class="iz" aria-label="Sayfa yolu"><ol>${crumbs.map(([n, u]) => `<li>${u ? `<a href="${u}">${e(n)}</a>` : `<span aria-current="page">${e(n)}</span>`}</li>`).join('')}</ol></nav>
${govde}
</main>
<footer><div class="w"><img src="/logo/csm-logo-tam.webp" width="313" height="148" alt="CSM Grup: Ege Seramik, Bien Seramik, Seranova" loading="lazy"><div class="t">Mağaza: Rüzgarlı Sokak, Eser İş Hanı No: 14/64, Ulus, Ankara. Telefon: <a href="tel:+903123090681">0312 309 06 81</a><br>Bu site bir <a href="https://explorience.com.tr/tr">Explorience</a> demosudur. Yayındaki site: <a href="https://www.csmseramik.com/">csmseramik.com</a></div><a href="/seramik">Tüm seramikler</a></div></footer>
<script>(() => { const $ = i => document.getElementById(i), f = v => { $('menu').classList.toggle('acik', v); $('perde').hidden = !v; $('menuAc').setAttribute('aria-expanded', v); $('menuAc').setAttribute('aria-label', v ? 'Menüyü kapat' : 'Menüyü aç'); }; $('menuAc').onclick = () => f($('perde').hidden); $('perde').onclick = () => f(false); $('menu').onclick = () => f(false); addEventListener('keydown', e => e.key === 'Escape' && f(false)); })();</script>
</body>
</html>
`;
  const d = path.join(KOK, yol); fs.mkdirSync(d, { recursive: true }); fs.writeFileSync(path.join(d, 'index.html'), h);
};
const kart = p => `<li><a href="${url(p)}"><img src="/seramik/gorsel/${YOL(p)}-doku.webp" width="640" height="640" alt="${e(`${p.ad} ${eb(p)} ${GOR[p.gor]} karo`)}" loading="lazy" decoding="async"><span class="eb">${K.ebat(p)}</span><b>${e(p.ad)}</b><small>${e(p.marka)}</small></a></li>`, liste = l => `<ul class="kartlar">${l.map(kart).join('')}</ul>`;
const wa = t => `https://wa.me/${TEL}?text=${encodeURIComponent(t)}`, MAGAZA = { '@id': SITE + '/#magaza' }, kisaBaslik = s => s.length > 48 ? s : `${s} | CSM Grup Seramik`;

for (const d of ['seramik']) for (const f of fs.readdirSync(path.join(KOK, d), { withFileTypes: true })) if (f.isDirectory() && f.name !== 'gorsel') fs.rmSync(path.join(KOK, d, f.name), { recursive: true }); // eski sayfalar kalmasın
for (const p of P) {
  const yol = url(p), g = `/seramik/gorsel/${YOL(p)}`; for (const f of [g + '.jpg', g + '-doku.webp']) if (!fs.existsSync(path.join(KOK, f))) throw new Error('Görsel yok, önce gorsel.mjs: ' + f);
  const [sahne, oda, yer] = MEKAN(p, p.id), yerAd = low(K.SC[sahne].ad), dos = Object.keys(K.PAT).filter(k => K.can(p, k)).map(k => low(K.PAT[k])), sirli = ['Sırlı', 'Metro', 'Bar çubuğu'].includes(p.gor), tam = `${p.ad} ${eb(p)}`.trim();
  const tanim = `${p.ad}, ${p.bilinmez ? '' : `${fmt(p.w)} × ${fmt(p.h)} cm ebadında, `}${renk(p)}${p.renk === 'Karışık' ? ', ' : ' '}${GOR[p.gor]} bir karo.${p.marka ? ` Markası ${p.marka}.` : ''}`;
  const stu = (o, y) => `/?karo=${p.slug}&amp;oda=${o}&amp;yer=${y}`, benzer = [...P].filter(q => q !== p).map(q => [q, (q.gor === p.gor) * 3 + (q.w === p.w && q.h === p.h) * 2 + (q.renk === p.renk) * 2 + (q.marka === p.marka && !!p.marka)]).sort((a, b) => b[1] - a[1] || a[0].id - b[0].id).slice(0, 8).map(a => a[0]), ait = HUB.filter(h => h.l.includes(p));
  const oz = [['Ebat', p.bilinmez ? 'Mağazada sorun' : K.ebat(p)], ['Marka', p.marka || 'Mağazada sorun'], ['Görünüm', p.gor], ['Renk', p.renk], ['Döşeme', buyuk(dos.join(', '))]];
  sayfa({ yol, title: kisaBaslik([tam, p.marka].filter(Boolean).join(' ')), desc: `${tanim} Karoyu duvarda ve zeminde deneyin, fiyatını WhatsApp'tan sorun. CSM Grup, Ulus, Ankara.`, img: g + '.jpg', iz: [['Seramikler', '/seramik'], [p.ad, '']],
    ld: [{ '@type': 'Product', '@id': SITE + yol + '#urun', name: tam, description: tanim, url: SITE + yol, sku: p.slug, category: 'Seramik karo', color: p.renk, image: [SITE + g + '.jpg', SITE + g + '-doku.webp'], ...(p.marka && { brand: { '@type': 'Brand', name: p.marka } }), ...(!p.bilinmez && { size: `${fmt(p.w)} × ${fmt(p.h)} cm`, width: { '@type': 'QuantitativeValue', value: p.w, unitCode: 'CMT' }, height: { '@type': 'QuantitativeValue', value: p.h, unitCode: 'CMT' } }) }],
    govde: `<article class="ur"><figure><img src="${g}.jpg" width="1200" height="900" alt="${e(`${tam} ${GOR[p.gor]} karo, ${yerAd}`)}" fetchpriority="high"><figcaption>${buyuk(yerAd)}, temsili görsel</figcaption></figure>
<div><p class="eb">${p.bilinmez ? 'Ebadı mağazada sorun' : K.ebat(p)}</p><h1>${e(p.ad)}</h1><p class="ta">${e(tanim)}</p><dl>${oz.map(([a, b]) => `<div><dt>${a}</dt><dd>${e(b)}</dd></div>`).join('')}</dl>
<a class="b p" href="${wa(`Merhaba, ${tam}${p.marka ? ` (${p.marka})` : ''} için fiyat ve stok bilgisi alabilir miyim?\n${SITE}${yol}`)}">${ic('whatsapp-logo')}WhatsApp'tan fiyat sor</a>
<div class="row"><a class="b" href="${stu(yer === 'zemin' ? oda : 'salon', 'zemin')}">${ic('zemin')}Zeminde dene</a><a class="b" href="${yer === 'zemin' ? stu('banyo', 'duvar') : stu(oda, yer)}">${ic('duvar')}Duvarda dene</a></div>
<p class="hint">${sirli ? 'Sırlı küçük karolar çoğunlukla duvarda kullanılır. ' : ''}Zemine ve dış mekâna uygunluğunu mağazaya sorun. Renk ekrana göre değişebilir.</p></div></article>
<section class="yakin"><img src="${g}-doku.webp" width="640" height="640" alt="${e(tam)} karo dokusu, yakından" loading="lazy" decoding="async"><div><h2>Yakından bakın</h2><p>Bu karede 120 cm'lik bir alan var. ${dos.length > 1 ? `${e(p.ad)} şu şekillerde döşenebilir: ${dos.join(', ')}.` : ''}</p>${ait.length ? `<p class="ait">${ait.map(h => `<a href="${h.yol}">${h.h1}</a>`).join('')}</p>` : ''}</div></section>
<section><h2>Benzer seramikler</h2>${liste(benzer)}</section>` });
}
const listeSayfa = (yol, h1, desc, l, iz, ek = '') => sayfa({ yol, title: kisaBaslik(h1 + (h1.includes('Ankara') ? '' : ', Ankara')), desc, img: `/seramik/gorsel/${YOL(l[0])}.jpg`, iz, ld: [{ '@type': 'CollectionPage', name: h1, url: SITE + yol, description: desc, about: MAGAZA, mainEntity: { '@type': 'ItemList', numberOfItems: l.length, itemListElement: l.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: SITE + url(p), name: p.ad })) } }], govde: `<h1 class="lb">${h1}</h1><p class="la">${desc}</p>${ek}${liste(l)}${ek ? '' : `<section><h2>Diğer gruplar</h2>${hubs}</section>`}` });
for (const h of HUB) { const o = [...new Set(h.l.map(p => p.renk).filter(r => r !== 'Karışık'))].slice(0, 4).map(low); listeSayfa(h.yol, h.h1, `${h.acik}: ${h.l.length} model.${h.tur !== 'Renge göre' && o.length > 1 ? ` Renkler arasında ${o.slice(0, -1).join(', ')} ve ${o.at(-1)} var.` : ''} Birini seçin, kendi mekânınıza benzer bir odada deneyin, fiyatını WhatsApp'tan sorun.`, h.l, [['Seramikler', '/seramik'], [h.ad, '']]); }
listeSayfa('/seramik', 'Seramik ve fayans modelleri', `Ankara Ulus'taki mağazamızdan ${P.length} seramik ve fayans modeli. Ebada, görünüme, renge veya markaya göre seçin.`, P, [['Seramikler', '']], hubs);

const bugun = new Date().toISOString().slice(0, 10), yaz = (f, s) => fs.writeFileSync(path.join(KOK, f), s), kayit = (u, img) => `<url><loc>${SITE}${u}</loc><lastmod>${bugun}</lastmod>${img ? `<image:image><image:loc>${SITE}${img}</image:loc></image:image>` : ''}</url>`;
yaz('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${[kayit('/'), kayit('/seramik'), ...HUB.map(h => kayit(h.yol)), ...P.map(p => kayit(url(p), `/seramik/gorsel/${YOL(p)}.jpg`))].join('\n')}\n</urlset>\n`);
yaz('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
// Ana sayfadaki grup bağlantıları ve adresler de buradan yenilenir
const ham = oku('index.html'), A = '<!-- hub -->', B = '<!-- /hub -->', i = ham.indexOf(A), j = ham.indexOf(B); if (i < 0 || j < 0) throw new Error('index.html içinde hub işaretleri yok');
yaz('index.html', (ham.slice(0, i) + A + hubs + ham.slice(j)).replace(/(rel="canonical" href="|property="og:url" content=")https?:\/\/[^"/]+/g, `$1${SITE}`).replace(/(property="og:image" content=")https?:\/\/[^"/]+/g, `$1${SITE}`));
console.log(P.length, 'ürün,', HUB.length, 'grup,', HUB.map(h => h.yol.replace('/seramik/', '')).join(' '));
