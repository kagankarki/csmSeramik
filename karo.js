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
  const defPat = p => p.hex || p.w === p.h ? 'duz' : p.h >= 60 ? 'dik' : p.gor === 'Metro' ? 'kaydir' : p.w <= 10 ? 'dik' : 'duz';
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
  // en: karo düzleminde görüntü eni, ust/alt: karolu bölge, odak/genis: dar ve geniş ekranda ortada kalacak yer (0-1)
  const SC = {
    banyo: { ad: 'Banyo', en: 390, boy: 219.4, ust: 0, alt: 183.4, odak: .575, genis: .42 },
    mutfak: { ad: 'Mutfak', en: 310, boy: 174.4, ust: 0, alt: 130, odak: .54, genis: .42 },
    bar: { ad: 'Bar önü', en: 450, boy: 253.1, ust: 124, alt: 229.4, odak: .62, genis: .5 },
    ebat: { ad: 'Ebat', en: 660, boy: 260, ust: 0, alt: 230, odak: .5, genis: .5 }
  };
  const PARLAK = { 'Sırlı': 1, Metro: 1, Mermer: .85, Desenli: .65, Terrazzo: .4, 'Ahşap': .12, 'Taş ve beton': .12 };
  const katman = new Map();
  const sahne = oda => {
    let q = katman.get(oda);
    if (!q) {
      q = {}; q.ok = Promise.all(['on', 'isik', 'parlak'].map(k => new Promise(r => { const im = new Image(); im.onload = () => { q[k] = im; r(); }; im.onerror = r; im.src = `sahne/${oda}-${k}.webp`; }))).then(() => { q.hazir = !!(q.on && q.isik && q.parlak); }); katman.set(oda, q);
    }
    return q;
  };
  // Görüntü tuvali kaplar; dar ekranda odak noktası ortada kalır
  function yerles(s, W, H) { const S = Math.max(W / s.en, H / s.boy), w = s.en * S, h = s.boy * S; return { S, w, h, X: Math.min(0, Math.max(W - w, W / 2 - (W / w > .62 ? s.genis : s.odak) * w)), Y: (H - h) * .7 }; }
  // Her karo milimetrik farklı açıyla durur: yansıma karodan karoya kırılır
  function yansima(o, im, W, H, y) {
    const k = .6, c = mk(W * k, H * k), x = c.getContext('2d'), p = o.p, a = im.naturalWidth / SC[o.oda].en, r = rng(41), m = p.w >= 45 ? 1.2 : 7;
    x.setTransform(y.S * k, 0, 0, y.S * k, (y.X + y.w / 2) * k, y.Y * k);
    for (const q of o.list) {
      const dx = (r() - .5) * m, dy = (r() - .5) * m * 1.4, eg = Math.abs(Math.sin(2 * q.r)) > .5, yan = Math.abs(Math.sin(q.r)) > .9, w = eg ? (p.w + p.h) * Math.SQRT1_2 : yan ? p.h : p.w, h = eg ? w : yan ? p.w : p.h, X = q.x - w / 2, Y = q.y - h / 2;
      x.globalAlpha = .72 + r() * .28; if (eg) { x.save(); x.translate(q.x, q.y); x.rotate(q.r); x.beginPath(); x.rect(-p.w / 2, -p.h / 2, p.w, p.h); x.restore(); x.save(); x.clip(); }
      x.drawImage(im, (X + dx + SC[o.oda].en / 2) * a, (Y + dy) * a, w * a, h * a, X, Y, w, h); if (eg) x.restore();
    }
    return c;
  }
  function draw(cv, o) { // o: {oda,p,pat,derz,over,t,org,prev}; duvar ayrı tuvalde döşenir, sonra ışıkla birleşir
    const b = o.box || cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1), W = Math.round(b.width * d), H = Math.round(b.height * d); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    const s = SC[o.oda], y = yerles(s, W, H), S = y.S, Q = { x: -s.en / 2, y: s.ust, w: s.en, h: s.alt - s.ust }, x = cv.getContext('2d'), k = sahne(o.oda); if (!o.list) o.list = layout(o.p, o.pat, Q, Math.max(.28, 1.1 * d / S));
    if (!o.duvar || o.duvar.width !== W || o.duvar.height !== H) o.duvar = mk(W, H);
    const u = o.duvar.getContext('2d'); u.setTransform(1, 0, 0, 1, 0, 0);
    if (o.prev && o.t != null) u.drawImage(o.prev, 0, 0, W, H); else { u.fillStyle = o.derz; u.fillRect(0, 0, W, H); }
    u.setTransform(S, 0, 0, S, y.X + y.w / 2, y.Y); u.imageSmoothingQuality = 'high'; const busy = lay(u, o.list, S, i => o.over && o.over.has(i) ? P[o.over.get(i)] : o.p, o.t, o.org || [(W / 2 - y.X - y.w / 2) / S, Q.y + Q.h / 2]);
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.imageSmoothingQuality = 'high'; x.drawImage(o.duvar, 0, 0);
    if (k.hazir) {
      const g = PARLAK[o.p.gor] ?? .5; if (!o.yan || o.yanW !== W || o.yanH !== H) { o.yan = yansima(o, k.parlak, W, H, y); o.yanW = W; o.yanH = H; }
      x.globalCompositeOperation = 'multiply'; x.drawImage(k.isik, y.X, y.Y, y.w, y.h);
      x.globalCompositeOperation = 'screen'; x.globalAlpha = g; x.drawImage(o.yan, 0, 0, W, H); x.globalAlpha = 1;
      x.globalCompositeOperation = 'source-over'; x.drawImage(k.on, y.X, y.Y, y.w, y.h);
    }
    o.S = S / d; o.X = (y.X + y.w / 2) / d; o.Y = y.Y / d; o.Q = Q; return busy;
  }
  return { P, PAT, SC, ebat, fmt, can, defPat, draw, swatch, load, mk, sahne, yerles, imgs };
})();
