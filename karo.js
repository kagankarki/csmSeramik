/* Karo motoru: ürün fotoğraflarından karo yüzleri, döşeme düzenleri, oda sahneleri.
   Tüm ölçüler santimetredir. Dışarıya window.K nesnesini verir. */
window.K = (() => {
  const P = window.URUNLER.map((u, id) => ({ ...u, slug: u.id, id, bilinmez: !!u.sor }));
  const fmt = n => String(n).replace('.', ',');
  const ebat = p => p.bilinmez ? 'Ebadı sorun' : `${fmt(p.w)} × ${fmt(p.h)} cm`;
  const rng = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
  const lum = h => { const [r, g, b] = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); return (r * .3 + g * .59 + b * .11) / 255; };

  // Fotoğraflar istendikçe yüklenir; aynı ürün bir kez indirilir
  const imgs = new Map();
  const load = p => {
    let q = imgs.get(p.slug);
    if (!q) { q = { img: new Image() }; q.ok = new Promise(r => { q.img.onload = () => { q.hazir = true; r(); }; q.img.onerror = r; }); q.img.src = `karo/${p.slug}.jpg`; imgs.set(p.slug, q); }
    return q.ok;
  };
  // Tek fotoğraflı taş ve mermerler duvarda tekrar etmesin diye çevrilir
  const cevir = p => p.n === 1 && p.gor !== 'Desenli' && p.gor !== 'Ahşap';
  const adet = p => cevir(p) ? 4 : p.n;
  function face(p, W, H, i) {
    const c = mk(W, H), x = c.getContext('2d'), w = c.width, h = c.height, q = imgs.get(p.slug); x.imageSmoothingQuality = 'high';
    if (q?.hazir) {
      const im = q.img, sw = im.naturalWidth / p.n, k = cevir(p) ? 0 : i % p.n; x.save();
      if (cevir(p)) { x.translate(i & 1 ? w : 0, i & 2 ? h : 0); x.scale(i & 1 ? -1 : 1, i & 2 ? -1 : 1); }
      x.drawImage(im, k * sw + .5, 0, sw - 1, im.naturalHeight, 0, 0, w, h); x.restore();
    } else { x.fillStyle = p.c; x.fillRect(0, 0, w, h); }
    if (p.ton) { x.fillStyle = p.ton; x.fillRect(0, 0, w, h); }
    const e = Math.max(1, Math.min(w, h) * (p.gor === 'Sırlı' ? .03 : .008)); x.fillStyle = 'rgba(255,255,255,.28)'; x.fillRect(0, 0, w, e); x.fillRect(0, 0, e, h); x.fillStyle = 'rgba(5,10,30,.26)'; x.fillRect(0, h - e, w, e); x.fillRect(w - e, 0, e, h);
    return c;
  }
  const cache = new Map();
  function faces(p, S) { // S: cm başına cihaz pikseli
    const hazir = imgs.get(p.slug)?.hazir, key = p.id + '|' + S.toFixed(2) + (hazir ? '' : '?'); let f = cache.get(key);
    if (!f) { f = Array.from({ length: adet(p) }, (_, i) => face(p, p.w * S, p.h * S, i)); if (cache.size > 90) cache.delete(cache.keys().next().value); cache.set(key, f); }
    return f;
  }

  const PAT = { duz: 'Düz', kaydir: 'Kaydırmalı', dik: 'Dikey', dikkay: 'Dikey kaydırmalı', balik: 'Balıksırtı' };
  const can = (p, k) => p.hex ? k === 'duz' : p.w === p.h ? k === 'duz' || k === 'kaydir' : k !== 'balik' || Number.isInteger(p.h / p.w);
  const defPat = p => p.hex || p.w === p.h ? 'duz' : p.gor === 'Ahşap' && p.w <= 20 ? 'dikkay' : p.h >= 60 ? 'dik' : p.gor === 'Metro' ? 'kaydir' : p.w <= 10 ? 'dik' : 'duz';
  // Karoların merkezleri ve dönüşleri (cm)
  function layout(p, pat, R, g) {
    const o = [], cx = R.x + R.w / 2, cy = R.y + R.h / 2;
    if (p.hex) { const a = p.w + g, b = p.h * .75 + g; for (let j = -1; j * b < R.h + p.h; j++) for (let i = -1; i * a < R.w + a; i++) o.push({ x: R.x + i * a + (j & 1 ? a / 2 : 0) + p.w / 2, y: R.y + j * b + p.h / 2, r: 0 }); return o; }
    if (pat === 'balik') {
      const W = p.w + g, L = p.h + g, q = Math.SQRT1_2, D = Math.hypot(R.w, R.h) / 2 + L, n = Math.ceil(D / W) + 2, m = Math.ceil(D / L) + 2;
      const add = (X, Y, r) => { if (Math.abs(X) > D || Math.abs(Y) > D) return; const a = cx + (X - Y) * q, b = cy + (X + Y) * q; if (a > R.x - L && a < R.x + R.w + L && b > R.y - L && b < R.y + R.h + L) o.push({ x: a, y: b, r: r + Math.PI / 4 }); };
      for (let i = -n; i <= n; i++) for (let j = -m; j <= m; j++) { const X = i * W + 2 * L * j, Y = i * W; add(X + L / 2, Y + W / 2, Math.PI / 2); add(X + L + W / 2, Y + W - L / 2, 0); }
      return o;
    }
    const up = pat === 'dik' || pat === 'dikkay', tw = (up ? p.w : p.h) + g, th = (up ? p.h : p.w) + g, off = pat === 'kaydir', offv = pat === 'dikkay';
    const nx = Math.ceil(R.w / tw / 2) + 1, ny = Math.ceil(R.h / th) + 1;
    for (let j = 0; j <= ny; j++) for (let i = -nx; i <= nx; i++) { const X = cx + i * tw + (off && j & 1 ? tw / 2 : 0), Y = R.y + R.h - (j + .5) * th + (offv && i & 1 ? th / 2 : 0); if (X + tw / 2 > R.x && X - tw / 2 < R.x + R.w && Y + th / 2 > R.y && Y - th / 2 < R.y + R.h) o.push({ x: X, y: Y, r: up ? 0 : Math.PI / 2 }); }
    return o;
  }
  const hash = (i, n) => (Math.imul(i + 11, 2654435761) >>> 9) % n;
  // Karoları çizer. t verilirse merkezden dışa doğru yerleşir (ms)
  function lay(x, list, S, get, t, org) {
    let busy = false;
    list.forEach((q, i) => {
      let k = 1; if (t != null) { k = (t - Math.hypot(q.x - org[0], q.y - org[1]) * 2.6) / 240; if (k < 1) busy = true; if (k <= 0) return; k = Math.min(1, k); k = 1 - (1 - k) ** 3; }
      const p = get(i), f = faces(p, S), im = f[p.w >= 33 ? (i * 3 + (i / 5 | 0)) % f.length : hash(i, f.length)], w = p.w * k, h = p.h * k;
      // Desenli karolar yatay sıraya da konsa dik durur
      if (!q.r || p.w === p.h) x.drawImage(im, q.x - w / 2, q.y - h / 2, w, h); else { x.save(); x.translate(q.x, q.y); x.rotate(q.r); x.drawImage(im, -w / 2, -h / 2, w, h); x.restore(); }
    });
    return busy;
  }
  async function swatch(cv, p, ...a) { await load(p); if (cv.isConnected) ciz(cv, p, ...a); }
  function ciz(cv, p, cm = 120, pat, grout = '#d8d8d4', get = () => p) {
    const b = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1), W = Math.max(80, b.width) * d, H = Math.max(50, b.height) * d; cv.width = W; cv.height = H;
    const S = W / cm, x = cv.getContext('2d'); x.fillStyle = lum(p.c) < .25 ? '#6d6e70' : grout; x.fillRect(0, 0, W, H); x.scale(S, S); lay(x, layout(p, pat || defPat(p), { x: 0, y: 0, w: cm, h: H / S }, Math.max(.25, 1.1 / S)), S, get);
  }

  // ---- Oda sahneleri: Blender katmanları (blender/sahneler.py). Ölçüler cm, x görüntünün ortasında 0, y yukarıdan aşağı ----
  // en, boy: duvar düzleminde görüntü; duvar: [üst, alt] karolanan duvar; taban: zeminin duvara değdiği yer
  // goz, uzak: kameranın yüksekliği ve duvara uzaklığı (sahneler.py AYAR ile aynı); boya: karosuz duvarın rengi
  // sifir: zemin çizgisinin görüntüdeki yeri (taban yoksa); bol: sahnede ayrıca karolanan bölümler (BOL); yerler: duvar ve zemin düğmelerinin yeri
  // detay: sık pikselli eşya çizimlerinin ortası (sahneler.py DETAY ile aynı), görüntünün oranıdır; YAKIN: oradaki yakınlık
  // odak/genis: dar ve geniş ekranda ortada kalacak yer (0-1)
  // Bölümler: y hangi düzlemde, ana kendi karosu yoksa hangi yüzeye uyar, bak en iyi hangi sahnede görünür
  // x: sağ sol sınırı; duvarda h: yerden yükseklik; zeminde f: duvardan uzaklık; der: duvardan ne kadar önde (eksi: arkada); cita: kenarına metal çıta
  const BOL = {
    kuvet: { ad: 'Küvet arkası', y: 'duvar', ana: 'duvar', bak: 'banyo', x: [-122, 115], h: [0, 400], cita: 1 },
    dus: { ad: 'Duş içi', y: 'duvar', ana: 'duvar', bak: 'banyo', x: [115, 235], h: [0, 400] },
    dusz: { ad: 'Duş zemini', y: 'zemin', ana: 'zemin', bak: 'banyo-zemin', x: [115, 235], f: [0, 90] },
    tv: { ad: 'Televizyon arkası', y: 'duvar', ana: 'duvar', bak: 'salon', x: [-205, -5], h: [0, 400], cita: 1 },
    somine: { ad: 'Şömine', y: 'duvar', ana: 'duvar', bak: 'salon', x: [55, 165], h: [0, 330], der: 35 },
    sominez: { ad: 'Şömine önü', y: 'zemin', ana: 'zemin', bak: 'salon', x: [45, 175], f: [35, 95], cita: 1 },
    hali: { ad: 'Sehpa altı', y: 'zemin', ana: 'zemin', bak: 'salon-zemin', x: [-155, 85], f: [105, 238], cita: 1 },
    barbeku: { ad: 'Barbekü', y: 'duvar', ana: 'parapet', bak: 'teras-zemin', x: [122, 222], h: [0, 84], der: 62 },
    oturma: { ad: 'Oturma altı', y: 'zemin', ana: 'zemin', bak: 'teras-zemin', x: [-160, 80], f: [100, 236], cita: 1 },
    masab: { ad: 'Masa altı', y: 'zemin', ana: 'zemin', bak: 'balkon-zemin', x: [-115, 95], f: [42, 162], cita: 1 },
    ocak: { ad: 'Ocak arkası', y: 'duvar', ana: 'tezgah', bak: 'mutfak', x: [-62, 0], h: [80, 330], cita: 1 },
    eviye: { ad: 'Eviye arkası', y: 'duvar', ana: 'tezgah', bak: 'mutfak', x: [0, 110], h: [80, 330], cita: 1 },
    masam: { ad: 'Masa altı', y: 'zemin', ana: 'zemin', bak: 'mutfak-zemin', x: [-165, -10], f: [66, 196], cita: 1 },
    arka: { ad: 'Tezgâh arkası', y: 'duvar', ana: 'arka', bak: 'bar-arka', x: [-500, 500], h: [30, 390], der: -159.5 },
    eviyeb: { ad: 'Eviye arkası', y: 'duvar', ana: 'arka', bak: 'bar-arka', x: [30, 114], h: [70, 330], cita: 1 },
    tabure: { ad: 'Tabure altı', y: 'zemin', ana: 'zemin', bak: 'bar-zemin', x: [-350, 350], f: [0, 92], cita: 1 }
  };
  const YAKIN = 2.2, SC = {
    banyo: { ad: 'Banyo duvarı', bol: ['kuvet', 'dus', 'dusz'], yerler: { duvar: [0.375, 0.222], zemin: [0.29, 0.74] }, detay: [[0.3, 0.42], [0.53, 0.55], [0.72, 0.42]], en: 880, boy: 495, duvar: [35, 305], taban: 305, goz: 145, uzak: 740, ic: 345, tavan: 270, olc: [0, 270, 'Duvar yüksekliği'], odak: .5, genis: .5 },
    salon: { ad: 'Salon duvarı', bol: ['tv', 'somine', 'sominez'], yerler: { duvar: [0.227, 0.273], zemin: [0.403, 0.74] }, detay: [[0.35, 0.45], [0.7, 0.55]], en: 880, boy: 495, duvar: [35, 305], taban: 305, goz: 145, uzak: 740, ic: 345, tavan: 270, olc: [0, 270, 'Duvar yüksekliği'], odak: .5, genis: .5 },
    mutfak: { ad: 'Mutfak tezgâh arkası', bol: ['ocak', 'eviye'], yerler: { duvar: [0.216, 0.423], zemin: [0.359, 0.819] }, detay: [[0.36, 0.5], [0.63, 0.5]], en: 740, boy: 416.25, duvar: [26.25, 208.25], taban: 296.25, goz: 145, uzak: 680, ic: 310, tavan: 270, olc: [90, 150, 'Tezgâh ile dolap arası'], odak: .5, genis: .5 },
    bar: { ad: 'Bar önü', bol: ['arka', 'tabure'], yerler: { duvar: [0.5, 0.51], zemin: [0.691, 0.753] }, detay: [[0.64, 0.4], [0.36, 0.4]], en: 860, boy: 483.75, duvar: [203.75, 308.75], taban: 308.75, goz: 150, uzak: 740, ic: 350, tavan: 290, olc: [0, 105, 'Bar önü yüksekliği'], odak: .5, genis: .5 },
    'bar-arka': { ad: 'Bar tezgâh arkası', bol: ['eviyeb'], yerler: { duvar: [0.196, 0.578] }, detay: [[0.5, 0.3], [0.3, 0.6], [0.7, 0.6]], en: 560, boy: 315, duvar: [37, 237], sifir: 327, goz: 150, uzak: 560, ic: 245, tavan: 290, olc: [92, 290, 'Tezgâh üstü yüksekliği'], odak: .5, genis: .5 },
    'banyo-zemin': { ad: 'Banyo zemini', bol: ['kuvet', 'dus', 'dusz'], yerler: { duvar: [0.38, 0.179], zemin: [0.282, 0.723] }, detay: [[0.3, 0.4], [0.53, 0.5], [0.72, 0.4]], en: 920, boy: 517.5, duvar: [17.5, 287.5], taban: 287.5, goz: 160, uzak: 740, ic: 345, tavan: 270, olc: [0, 270, 'Duvar yüksekliği'], odak: .5, genis: .5 },
    'salon-zemin': { ad: 'Salon zemini', bol: ['hali'], yerler: { duvar: [0.554, 0.227], zemin: [0.713, 0.713] }, detay: [[0.3, 0.42], [0.47, 0.5], [0.7, 0.47]], en: 920, boy: 517.5, duvar: [17.5, 287.5], taban: 287.5, goz: 160, uzak: 740, ic: 345, tavan: 270, olc: [0, 270, 'Duvar yüksekliği'], odak: .5, genis: .5 },
    'teras-zemin': { ad: 'Teras zemini', bol: ['barbeku', 'oturma'], yerler: { duvar: [0.193, 0.455], zemin: [0.733, 0.707] }, detay: [[0.35, 0.45], [0.62, 0.45]], en: 880, boy: 495, duvar: [205, 255], taban: 255, goz: 165, uzak: 740, boya: '#f0ebe1', olc: [0, 50, 'Parapet yüksekliği'], odak: .5, genis: .5 },
    'balkon-zemin': { ad: 'Balkon zemini', bol: ['masab'], yerler: { duvar: [0.375, 0.485], zemin: [0.796, 0.719] }, detay: [[0.4, 0.45], [0.64, 0.45]], en: 760, boy: 427.5, duvar: [192.5, 227.5], taban: 227.5, goz: 160, uzak: 660, boya: '#e4dfd5', olc: [0, 35, 'Korkuluk altı yüksekliği'], odak: .5, genis: .5 },
    'mutfak-zemin': { ad: 'Mutfak zemini', bol: ['ocak', 'eviye', 'masam'], yerler: { duvar: [0.256, 0.328], zemin: [0.722, 0.731] }, detay: [[0.38, 0.45], [0.62, 0.45]], en: 860, boy: 483.75, duvar: [8.75, 190.75], taban: 278.75, goz: 160, uzak: 720, ic: 310, tavan: 270, olc: [90, 150, 'Tezgâh ile dolap arası'], odak: .5, genis: .5 },
    'bar-zemin': { ad: 'Kafe zemini', bol: ['arka', 'tabure'], yerler: { duvar: [0.5, 0.44], zemin: [0.709, 0.709] }, detay: [[0.38, 0.5], [0.64, 0.4]], en: 920, boy: 517.5, duvar: [182.5, 287.5], taban: 287.5, goz: 165, uzak: 740, ic: 350, tavan: 290, olc: [0, 105, 'Bar önü yüksekliği'], odak: .5, genis: .5 },
    ebat: { ad: 'Ebat', en: 660, boy: 260, ust: 0, alt: 230, odak: .5, genis: .5 }
  };
  const PARLAK = { 'Sırlı': 1, 'Bar çubuğu': 1, 'Düz': .12, Metro: 1, Mermer: .85, Desenli: .65, Terrazzo: .4, 'Ahşap': .12, 'Taş ve beton': .12 };
  const katman = new Map();
  const sahne = oda => {
    let q = katman.get(oda);
    if (!q) {
      q = {}; q.ok = Promise.all(['on', 'isik', 'parlak'].map(k => new Promise(r => { const im = new Image(); im.onload = () => { q[k] = im; r(); }; im.onerror = r; im.src = `sahne/${oda}-${k}.webp`; }))).then(() => { q.hazir = !!(q.on && q.isik && q.parlak); }); katman.set(oda, q);
    }
    return q;
  };
  // Bir noktanın yakın plan çizimi; aynı kameranın kırpılmış, sık pikselli hâlidir ve eşya katmanının üstüne tam oturur
  const yakin = new Map(), detay = (oda, i) => { const a = `${oda}-d${i + 1}`; let q = yakin.get(a); if (!q) { q = {}; q.ok = new Promise(r => { const im = new Image(); im.onload = () => { q.im = im; r(); }; im.onerror = r; im.src = `sahne/${a}.webp`; }); yakin.set(a, q); } return q; };
  // Görüntü tuvali kaplar; dar ekranda odak noktası ortada kalır. v: gezinme (z yakınlık, x ve y ortadan kayma, 0-1)
  function yerles(s, W, H, v) {
    let S = Math.max(W / s.en, H / s.boy), w = s.en * S, h = s.boy * S, X = Math.min(0, Math.max(W - w, W / 2 - (W / w > .62 ? s.genis : s.odak) * w)), Y = (H - h) * .7; const c = [(W / 2 - X) / w, (H / 2 - Y) / h];
    if (v) { S *= v.z; w *= v.z; h *= v.z; X = Math.min(0, Math.max(W - w, W / 2 - (c[0] + v.x) * w)); Y = Math.min(0, Math.max(H - h, H / 2 - (c[1] + v.y) * h)); v.x = (W / 2 - X) / w - c[0]; v.y = (H / 2 - Y) / h - c[1]; }
    return { S, w, h, X, Y, c };
  }
  // Her karo milimetrik farklı açıyla durur: yansıma karodan karoya kırılır
  function yansima(q, s, im) {
    const { p, Q } = q, k = q.PS * .6, c = mk(Q.w * k, Q.h * k), x = c.getContext('2d'), a = im.naturalWidth / s.en, r = rng(41), m = p.w >= 45 ? 1.2 : 7;
    x.setTransform(k, 0, 0, k, -Q.x * k, -Q.y * k);
    for (const t of q.list) {
      const dx = (r() - .5) * m, dy = (r() - .5) * m * 1.4, eg = Math.abs(Math.sin(2 * t.r)) > .5, yan = Math.abs(Math.sin(t.r)) > .9, w = eg ? (p.w + p.h) * Math.SQRT1_2 : yan ? p.h : p.w, h = eg ? w : yan ? p.w : p.h, X = t.x - w / 2, Y = t.y - h / 2;
      x.globalAlpha = .72 + r() * .28; if (eg) { x.save(); x.translate(t.x, t.y); x.rotate(t.r); x.beginPath(); x.rect(-p.w / 2, -p.h / 2, p.w, p.h); x.restore(); x.save(); x.clip(); }
      x.drawImage(im, (X + dx + s.en / 2) * a, (Y + dy) * a, w * a, h * a, X, Y, w, h); if (eg) x.restore();
    }
    return c;
  }
  // ---- Zemin perspektifi: karolar kuş bakışı bir plana döşenir, plan yere yatırılır ----
  // Kamera eğik değil, kaydırılmış: her ekran satırı zeminde tek bir uzaklığa denk gelir
  const derin = s => s.uzak - s.goz * s.uzak / (s.boy - s.taban + s.goz);
  const yere = (s, X, Y) => { const d = s.goz * s.uzak / (Y - s.taban + s.goz); return [X * d / s.uzak, s.uzak - d]; };
  let gl = null;
  function glKur() {
    const c = mk(4, 4), g = c.getContext('webgl2', { alpha: false, antialias: false }); if (!g) return { yok: true };
    c.addEventListener('webglcontextlost', () => { gl = null; });
    const sh = (t, k) => { const q = g.createShader(t); g.shaderSource(q, k); g.compileShader(q); return q; }, pr = g.createProgram();
    g.attachShader(pr, sh(g.VERTEX_SHADER, '#version 300 es\nvoid main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(p,0,1);}'));
    g.attachShader(pr, sh(g.FRAGMENT_SHADER, `#version 300 es
precision highp float;uniform sampler2D t;uniform vec4 g;uniform vec4 k;uniform vec4 q;out vec4 r;
// g: ekran boyu, ölçek, kayma x, kayma y; k: ust, goz, uzak, 0; q: planın sol, arka kenarı, eni, boyu
void main(){float X=(gl_FragCoord.x-g.z)/g.y,Y=max((g.x-gl_FragCoord.y-g.w)/g.y,k.x-1.),d=k.y*k.z/(Y-k.x+k.y);r=vec4(texture(t,vec2((X*d/k.z-q.x)/q.z,(k.z-d-q.y)/q.w)).rgb,1);}`));
    g.linkProgram(pr); if (!g.getProgramParameter(pr, g.LINK_STATUS)) return { yok: true };
    g.useProgram(pr); const e = g.getExtension('EXT_texture_filter_anisotropic');
    const doku = () => { const t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); for (const [a, b] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR]]) g.texParameteri(g.TEXTURE_2D, a, b);
    if (e) g.texParameterf(g.TEXTURE_2D, e.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(16, g.getParameter(e.MAX_TEXTURE_MAX_ANISOTROPY_EXT))); return { t }; };
    return { c, g, doku, dokular: new Map(), enb: g.getParameter(g.MAX_TEXTURE_SIZE), u: n => g.getUniformLocation(pr, n) };
  }
  function yatir(x, q, s, y, W, H, ad) {
    const plan = q.plan, Q = q.Q;
    gl ||= glKur();
    if (!gl.yok) {
      const { c, g, u } = gl; if (c.width !== W || c.height !== H) { c.width = W; c.height = H; } g.viewport(0, 0, W, H);
      let t = gl.dokular.get(ad); if (!t) gl.dokular.set(ad, t = gl.doku()); g.bindTexture(g.TEXTURE_2D, t.t); if (t.no !== q.no) { t.no = q.no; g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, plan); g.generateMipmap(g.TEXTURE_2D); } // gezinirken plan aynı kalır
      g.uniform4f(u('g'), H, y.S, y.X + y.w / 2, y.Y); g.uniform4f(u('k'), s.taban, s.goz, s.uzak, 0); g.uniform4f(u('q'), Q.x, Q.y, Q.w, Q.h); g.drawArrays(g.TRIANGLES, 0, 3);
      if (!g.isContextLost()) { x.drawImage(c, 0, 0); return; }
      gl = null;
    }
    // WebGL yoksa satır satır
    const a = plan.width / Q.w, ox = y.X + y.w / 2;
    for (let r = Math.max(0, Math.floor(y.Y + s.taban * y.S)); r < H; r++) {
      const Y = Math.max(s.taban, (r - y.Y) / y.S), [, f] = yere(s, 0, Y), [, f2] = yere(s, 0, Y + 1 / y.S), sy = (f - Q.y) * a, k = s.uzak / (s.uzak - f) * y.S;
      if (sy >= 0 && sy < plan.height) x.drawImage(plan, 0, sy, plan.width, Math.max(1, Math.min(plan.height - sy, (f2 - f) * a)), ox + Q.x * k, r, Q.w * k, 1);
    }
  }
  // ---- Bölümler: her biri düzleminde bir dikdörtgen; görüntüdeki köşeleri cm olarak döner ----
  const oran = (s, b) => s.uzak ? s.uzak / (s.uzak - (b.der || 0)) : 1, ufuk = s => (s.taban ?? s.sifir) - (s.goz || 0);
  function kose(s, b) {
    if (b.y === 'zemin') { const n = f => { const k = s.uzak / (s.uzak - f); return [k, s.taban - s.goz + s.goz * k]; }, [a, A] = n(b.f[0]), [c, C] = n(b.f[1]); return [[b.x[0] * a, A], [b.x[1] * a, A], [b.x[1] * c, C], [b.x[0] * c, C]]; }
    const k = oran(s, b), g = ufuk(s), z = s.taban ?? s.sifir, Y = h => g + (z - h - g) * k, [a, c] = b.x, e = b.h[0], f = Math.min(b.h[1], s.tavan || 1e3); return [[a * k, Y(f)], [c * k, Y(f)], [c * k, Y(e)], [a * k, Y(e)]];
  }
  // Karolanan dikdörtgen: duvarda yalnız kadraja giren kısım
  function alan(s, b) {
    if (b.y === 'zemin') return { x: b.x[0], y: b.f[0], w: b.x[1] - b.x[0], h: b.f[1] - b.f[0] };
    const k = oran(s, b), g = ufuk(s), z = s.taban ?? s.sifir, m = s.en / 2 / k, x0 = Math.max(b.x[0], -m), x1 = Math.min(b.x[1], m), y0 = Math.max(z - b.h[1], g - g / k), y1 = Math.min(z - b.h[0], g + (s.boy - g) / k); return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
  }
  // Çizim sırası: duvarın arkasındakiler, duvar, duvardaki bölümler, zemin, zemindeki bölümler, öne çıkanlar
  const sira = s => { const l = (s.bol || []).filter(k => BOL[k]), f = q => l.filter(k => q(BOL[k])); return [...f(b => b.der < 0), 'duvar', ...f(b => b.y === 'duvar' && !b.der), 'zemin', ...f(b => b.y === 'zemin'), ...f(b => b.der > 0)]; };
  const icinde = (p, x, y) => { let v = false; for (let i = 0, j = 3; i < 4; j = i++) { const [a, b] = p[i], [c, d] = p[j]; if (b > y !== d > y && x < (c - a) * (y - b) / (d - b) + a) v = !v; } return v; };
  // Tuvaldeki noktanın (CSS pikseli) hangi yüzeyde, nerede olduğu; cizili: yalnız kendi karosu olan bölümler sayılır
  function nokta(o, px, py, cizili) {
    const s = SC[o.oda], X = (px - o.X) / o.S, Y = (py - o.Y) / o.S;
    for (const k of sira(s).reverse()) {
      if (k === 'zemin') { if (s.taban && Y > s.taban) { const [x, y] = yere(s, X, Y); return { yuz: k, x, y }; } continue; }
      if (k === 'duvar') { if (s.duvar && Y >= s.duvar[0] && Y <= s.duvar[1]) return { yuz: k, x: X, y: Y }; continue; }
      const b = BOL[k]; if (cizili && !o.yuz[k] || !icinde(kose(s, b), X, Y)) continue; if (b.y === 'zemin') { const [x, y] = yere(s, X, Y); return { yuz: k, x, y }; }
      const q = oran(s, b), g = ufuk(s); return { yuz: k, x: X / q, y: g + (Y - g) / q };
    }
    return null;
  }
  // ---- Ölçü çizgileri karoyu ölçer: duvarda dikey, zeminde yatay. Eşyanın kapatmadığı bir karo seçilir ----
  // Sonuç: [{ad, cm, a: [x, y], b: [x, y], k: yüzey}] görüntünün oranı olarak; yuz: çizilen yüzeyler, secili: ölçüsü de yazılan yüzey
  function olculer(oda, yuz, secili) {
    const s = SC[oda], g = ufuk(s), z = s.taban ?? s.sifir, l = [], o = ([x, y]) => [x / s.en + .5, y / s.boy];
    const no = sira(s), ust = no.filter(k => BOL[k] && k in yuz), kapali = (k, x, y) => ust.some(u => no.indexOf(u) > no.indexOf(k) && (BOL[u].y === 'zemin') === (k === 'zemin' || BOL[k]?.y === 'zemin') && icinde(kose(s, BOL[u]), x, y));
    // Çizginin ne kadarı açıkta: 0-1
    const acik = (k, a, b) => { let n = 0; for (let i = 0; i <= 8; i++) { const x = a[0] + (b[0] - a[0]) * i / 8, y = a[1] + (b[1] - a[1]) * i / 8, [u, v] = o([x, y]); if (u > .03 && u < .97 && v > .03 && v < .97 && karolu(oda, u, v) && !kapali(k, x, y)) n++; } return n / 9; };
    const duz = (k, x, f) => { const q = s.uzak / (s.uzak - f); return [x * q, g + s.goz * q]; }, dik = (k, x, y) => { const q = BOL[k] ? oran(s, BOL[k]) : 1; return [x * q, g + (y - g) * q]; };
    for (const k in yuz) {
      const q = yuz[k], b = BOL[k], yer = b ? b.y === 'zemin' : k === 'zemin', w = s.ic || s.en / 2 - 20, R = b ? alan(s, b) : yer ? { x: -w, y: 0, w: 2 * w, h: derin(s) } : { x: -w, y: s.duvar[0], w: 2 * w, h: s.duvar[1] - s.duvar[0] }, al = [];
      if (q?.list) {
        // Karonun o yöndeki boyu; çapraz dizilişte karonun kendi uzun kenarı ölçülür
        const p = q.p, mx = R.x + R.w * (yer ? .5 : .62), my = yer ? R.y + Math.min(R.h * .55, 300) : R.y + R.h * .5; let iyi = null, puan = -1; const uz = t => Math.hypot(t.x - mx, (t.y - my) * 1.3);
        for (const t of [...q.list].sort((a, b) => uz(a) - uz(b)).slice(0, 500)) {
          const c = Math.abs(Math.cos(t.r)), yan = c < .1, eg = !yan && c < .9, W = yan ? p.h : p.w, H = yan ? p.w : p.h; let A, B, cm;
          if (eg) { const e = p.h / 2, sx = Math.sin(t.r) * e, sy = -Math.cos(t.r) * e; A = [t.x + sx, t.y + sy]; B = [t.x - sx, t.y - sy]; cm = p.h; }
          else if (yer) { A = [t.x - W / 2, t.y]; B = [t.x + W / 2, t.y]; cm = W; } else { A = [t.x, t.y - H / 2]; B = [t.x, t.y + H / 2]; cm = H; }
          if ([A, B].some(([x, y]) => x < R.x - .5 || x > R.x + R.w + .5 || y < R.y - .5 || y > R.y + R.h + .5)) continue;
          const u = (yer ? duz : dik)(k, ...A), v = (yer ? duz : dik)(k, ...B), m = acik(k, u, v); if (m > puan) { puan = m; iyi = [u, v, cm, m, eg]; } if (m === 1) break;
        }
        if (iyi && iyi[3] > .6) { const [u, v] = iyi[0][yer ? 0 : 1] <= iyi[1][yer ? 0 : 1] ? iyi : [iyi[1], iyi[0]]; l.push({ ad: yer && !iyi[4] ? 'Karo eni' : 'Karo boyu', cm: iyi[2], a: o(u), b: o(v), k }); }
      }
      if (k !== secili) continue;
      // Seçili yüzeyin kendi ölçüsü: duvarda yükseklik, zeminde en
      if (yer) { const y0 = R.y + R.h * .2, y1 = b ? R.y + R.h : Math.min(R.h, s.uzak * (1 - R.w / (s.en * .93))); for (let i = 0; i < 9; i++) { const f = y1 - (y1 - y0) * i / 9, u = duz(k, R.x, f), v = duz(k, R.x + R.w, f); al.push([acik(k, u, v) - i * .02, u, v]); } if (R.w > s.en * .93) al.length = 0; }
      else { const [h0, h1] = b ? [Math.max(b.h[0], k === 'eviyeb' ? 92 : ['ocak', 'eviye'].includes(k) ? 90 : 0), ['ocak', 'eviye'].includes(k) ? 150 : Math.min(b.h[1], s.tavan || 1e3)] : s.olc; for (let i = 0; i < 25; i++) { const x = R.x + R.w * (.03 + .94 * i / 24), u = dik(k, x, z - h1), v = dik(k, x, z - h0); al.push([acik(k, u, v) + Math.abs(i - 12) * .004, u, v, h1 - h0]); } }
      al.sort((a, b) => b[0] - a[0]); if (al[0] && al[0][0] > .45) l.push({ ad: b ? (yer ? `${b.ad} eni` : `${b.ad} yüksekliği`) : yer ? 'Zemin eni' : s.olc[2], cm: Math.round(al[0][3] ?? R.w), a: o(al[0][1]), b: o(al[0][2]), k, tum: 1 });
    }
    return l;
  }
  // Yüzeyin görüntüdeki köşeleri (0-1)
  const cevre = (oda, k) => { const s = SC[oda], o = p => p.map(([x, y]) => [x / s.en + .5, y / s.boy]); if (BOL[k] && s.bol.includes(k)) return o(kose(s, BOL[k])); const [a, b] = k === 'zemin' ? [s.taban, s.boy] : s.duvar; const w = s.ic || s.en / 2, q = k === 'zemin' ? s.uzak / (s.uzak - derin(s)) : 1; return o([[-w, a], [w, a], [w * q, b], [-w * q, b]]); };

  // Görüntüdeki noktada (0-1) karo mu, eşya mı var
  function karolu(oda, x, y) { const k = sahne(oda); if (!k.on) return true; if (!k.dolu) { const c = mk(192, 108), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(k.on, 0, 0, 192, 108); k.dolu = g.getImageData(0, 0, 192, 108).data; } const a = Math.min(191, Math.max(0, x * 192 | 0)), b = Math.min(107, Math.max(0, y * 108 | 0)); return k.dolu[(b * 192 + a) * 4 + 3] < 128; }

  let planNo = 0;
  // Bir yüzeyi kuş bakışı kendi tuvaline döşer
  function dose(q, k, s, S, d, enb, o) {
    const b = BOL[k], Z = b ? b.y === 'zemin' : k === 'zemin', Q = q.Q ||= b ? alan(s, b) : Z ? { x: -s.en / 2, y: 0, w: s.en, h: derin(s) } : { x: -s.en / 2, y: s.duvar[0], w: s.en, h: s.duvar[1] - s.duvar[0] }; if (b && !Z) S *= oran(s, b);
    // Zemin planı öne gelen karolar net kalsın diye ekrandan sık çizilir
    const PS = Math.min(Z ? S * 1.7 : S, enb / Math.max(Q.w, Q.h)), can = o.t != null && o.yuzey === k; if (q.plan && !can && (o.hizli || Math.abs(q.PS / PS - 1) < .004)) return false;
    const W = Math.round(Q.w * PS), H = Math.round(Q.h * PS); q.list ||= layout(q.p, q.pat, Q, Z ? .4 : Math.max(.28, 1.1 * d / S)); if (!q.plan || q.plan.width !== W || q.plan.height !== H) q.plan = mk(W, H);
    if (q.PS !== PS) q.yan = null; q.PS = PS; q.no = ++planNo;
    const u = q.plan.getContext('2d'); u.setTransform(1, 0, 0, 1, 0, 0); if (can && o.prev) u.drawImage(o.prev, 0, 0, W, H); else { u.fillStyle = q.derz; u.fillRect(0, 0, W, H); }
    u.setTransform(PS, 0, 0, PS, -Q.x * PS, -Q.y * PS); u.imageSmoothingQuality = 'high';
    return lay(u, q.list, PS, i => q.over?.has(i) ? P[q.over.get(i)] : q.p, can ? o.t : null, o.org || [Q.x + Q.w / 2, Q.y + Q.h / 2]);
  }
  // o: {oda, yuz: {zemin, duvar, dus...}, yuzey, t, org, prev, bak, hizli}; yüz: {p, pat, derz, over}, boyalı yüzey için null; hiç yazılmayan bölüm altındaki yüzeye uyar
  function draw(cv, o) {
    const b = o.box || cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1), W = Math.round(b.width * d), H = Math.round(b.height * d); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    const s = SC[o.oda], y = yerles(s, W, H, o.bak), S = y.S, x = cv.getContext('2d'), k = sahne(o.oda), enb = b.width > 900 ? 3000 : 2048, X0 = y.X + y.w / 2; let busy = false;
    // Çizilecek yüzeyler, arkadan öne; yol: yüzeyin ekrandaki sınırı
    const l = sira(s).filter(a => a in o.yuz && (BOL[a] || s[a === 'zemin' ? 'taban' : 'duvar'])).map(a => {
      const q = o.yuz[a], z = BOL[a], yer = z ? z.y === 'zemin' : a === 'zemin', g = z ? kose(s, z).map(([u, v]) => [X0 + u * S, y.Y + v * S]) : null, u = y.Y + (yer ? s.taban : s.duvar?.[0]) * S, v = yer ? Math.max(H, u) : y.Y + s.duvar?.[1] * S;
      return { a, q, z, yer, yol: () => { if (g) { g.forEach((n, i) => i ? x.lineTo(...n) : x.moveTo(...n)); x.closePath(); } else x.rect(y.X, u, y.w, v - u); } };
    });
    for (const { a, q } of l) if (q) busy = dose(q, a, s, S, d, enb, o) || busy;
    // Yüzeyin planı ekrana: duvar düz oturur, öne çıkan yüz büyüyerek
    const koy = (im, q, z) => { const n = z ? oran(s, z) : 1, g = z ? ufuk(s) : 0; x.drawImage(im, X0 + q.Q.x * n * S, y.Y + (g + (q.Q.y - g) * n) * S, q.Q.w * n * S, q.Q.h * n * S); };
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.imageSmoothingQuality = 'high'; x.fillStyle = s.boya || '#ebe6dc'; x.fillRect(0, 0, W, H);
    for (const { a, q, z, yer, yol } of l) {
      x.save(); x.beginPath(); yol(); x.clip(); if (!q) { x.fillStyle = s.boya || '#ebe6dc'; x.fillRect(0, 0, W, H); } else if (yer) yatir(x, q, s, y, W, H, a); else koy(q.plan, q, z); x.restore();
      if (z?.cita) { x.beginPath(); yol(); x.lineWidth = Math.max(1.5, 1.3 * S); x.strokeStyle = '#8d7443'; x.stroke(); x.lineWidth *= .45; x.strokeStyle = '#dcc188'; x.stroke(); }
    }
    if (k.hazir) {
      x.globalCompositeOperation = 'multiply'; x.drawImage(k.isik, y.X, y.Y, y.w, y.h); x.globalCompositeOperation = 'screen';
      l.forEach(({ q, z, yer, yol }, i) => {
        if (!q) return; x.save(); x.beginPath(); yol(); x.clip(); for (const n of l.slice(i + 1)) if (n.z) { x.beginPath(); x.rect(-W, -H, W * 3, H * 3); n.yol(); x.clip('evenodd'); }
        x.globalAlpha = (PARLAK[q.p.gor] ?? .5) * (z?.der < 0 ? .35 : 1); if (yer || z?.der) x.drawImage(k.parlak, y.X, y.Y, y.w, y.h); else { q.yan ||= yansima(q, s, k.parlak); koy(q.yan, q, z); } x.restore();
      });
      x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; const im = o.nok >= 0 && y.w > W * 1.2 && yakin.get(`${o.oda}-d${o.nok + 1}`)?.im;
      if (im) {
        const [a, b] = s.detay[o.nok], w = y.w / YAKIN, h = y.h / YAKIN, X = y.X + a * y.w - w / 2, Y = y.Y + b * y.h - h / 2, r = [Math.ceil(X) + 1, Math.ceil(Y) + 1, Math.floor(w) - 3, Math.floor(h) - 3];
        x.save(); x.beginPath(); x.rect(0, 0, W, H); x.rect(...r); x.clip('evenodd'); x.drawImage(k.on, y.X, y.Y, y.w, y.h); x.restore(); x.save(); x.beginPath(); x.rect(...r); x.clip(); x.drawImage(im, X, Y, w, h); x.restore();
      } else x.drawImage(k.on, y.X, y.Y, y.w, y.h);
    }
    o.S = S / d; o.X = (y.X + y.w / 2) / d; o.Y = y.Y / d; o.c = y.c; return busy;
  }
  return { P, PAT, SC, BOL, cevre, olculer, ebat, fmt, can, defPat, draw, swatch, load, mk, sahne, yerles, imgs, nokta, detay, karolu, YAKIN };
})();
