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

  // ---- Oda sahneleri: x ekseni ortada 0, y yukarıdan aşağı cm ----
  const R = (x, c, a, b, w, h, r = 0) => { x.fillStyle = c; x.beginPath(); x.roundRect(a, b, w, h, r); x.fill(); };
  const E = (x, c, a, b, rx, ry = rx) => { x.fillStyle = c; x.beginPath(); x.ellipse(a, b, rx, ry, 0, 0, 7); x.fill(); };
  const Lg = (x, a, b, c, d, ...st) => { const g = x.createLinearGradient(a, b, c, d); st.forEach((s, i) => g.addColorStop(i / (st.length - 1), s)); return g; };
  const line = (x, c, w, ...p) => { x.strokeStyle = c; x.lineWidth = w; x.lineCap = x.lineJoin = 'round'; x.beginPath(); p.forEach(q => x.lineTo(...q)); x.stroke(); };
  const plant = (x, a, b, s) => { for (let i = -4; i <= 4; i++) { const t = i * .3, X = a + Math.sin(t) * 34 * s, Y = b - Math.cos(t) * 52 * s; x.fillStyle = i % 2 ? '#2f6f55' : '#438a69'; x.beginPath(); x.moveTo(a, b); x.quadraticCurveTo(a + (X - a) * .2 - 7 * s, Y + 16 * s, X, Y); x.quadraticCurveTo(a + (X - a) * .8 + 7 * s, Y + 24 * s, a, b); x.fill(); } x.fillStyle = Lg(x, a - 11 * s, 0, a + 11 * s, 0, '#e9684b', '#b53a20'); x.beginPath(); x.moveTo(a - 12 * s, b - 3 * s); x.lineTo(a + 12 * s, b - 3 * s); x.lineTo(a + 9 * s, b + 19 * s); x.lineTo(a - 9 * s, b + 19 * s); x.fill(); };
  const sun = (x, V, h) => { x.fillStyle = Lg(x, -V / 2, 0, V / 2, h, 'rgba(255,250,235,.2)', 'rgba(255,255,255,0)', 'rgba(10,18,50,.26)'); x.fillRect(-V / 2, 0, V, h); x.fillStyle = 'rgba(255,248,225,.17)'; for (const a of [-.34, -.13]) { x.beginPath(); x.moveTo(V * a, 0); x.lineTo(V * (a + .17), 0); x.lineTo(V * (a + .17) + h * .5, h); x.lineTo(V * a + h * .5, h); x.fill(); } };
  const SC = {
    banyo: { ad: 'Banyo', vh: 235, reg: V => ({ x: -V / 2, y: 0, w: V, h: 203 }), bg() { },
      fg(x, V) {
        sun(x, V, 203); x.fillStyle = Lg(x, 0, 203, 0, 235, '#b9bec6', '#d9dde2'); x.fillRect(-V / 2, 203, V, 32); R(x, '#f4f5f5', -V / 2, 198, V, 6); R(x, 'rgba(10,20,50,.16)', -V / 2, 204, V, 3);
        const c = V * .09, wide = V > 330;
        // küvet
        E(x, 'rgba(15,25,55,.3)', c, 222, 92, 7); const g = Lg(x, c - 90, 0, c + 90, 0, '#ffffff', '#f3f5f7', '#c3cbd6'); x.fillStyle = g; x.beginPath(); x.moveTo(c - 90, 156); x.bezierCurveTo(c - 84, 206, c - 66, 221, c - 40, 221); x.lineTo(c + 40, 221); x.bezierCurveTo(c + 66, 221, c + 84, 206, c + 90, 156); x.fill(); R(x, '#fff', c - 95, 152, 190, 6.5, 3.2); R(x, 'rgba(20,35,70,.16)', c - 88, 158.5, 176, 2.4);
        // havlu küvetin kenarında
        R(x, '#e2492c', c - 62, 150, 32, 40, 1.5); R(x, '#c33a20', c - 62, 180, 32, 3); R(x, '#f2795f', c - 62, 150, 32, 4, 2);
        // ayaklı batarya
        const f = c + 66; line(x, '#a87d35', 3.4, [f, 152], [f, 112]); x.strokeStyle = '#c99b4a'; x.lineWidth = 3.4; x.beginPath(); x.arc(f - 11, 112, 11, 0, Math.PI, true); x.stroke(); line(x, '#c99b4a', 3.4, [f - 22, 112], [f - 22, 119]); line(x, '#c99b4a', 2.4, [f - 8, 136], [f + 8, 136]);
        if (wide) { // lavabo ve ayna
          const l = -V * .3; R(x, 'rgba(10,20,50,.2)', l - 27, 43, 60, 78, 30); R(x, '#c99b4a', l - 31, 38, 62, 80, 31); x.fillStyle = Lg(x, l - 28, 40, l + 28, 116, '#eef5f8', '#b9cdd8', '#e6eff3'); x.beginPath(); x.roundRect(l - 28.5, 40.5, 57, 75, 28); x.fill(); x.fillStyle = 'rgba(255,255,255,.5)'; x.beginPath(); x.moveTo(l - 18, 98); x.lineTo(l + 12, 48); x.lineTo(l + 19, 52); x.lineTo(l - 10, 104); x.fill();
          R(x, 'rgba(10,20,50,.24)', l - 45, 150, 98, 50, 2); R(x, Lg(x, l - 50, 0, l + 50, 0, '#2550b4', '#17398c'), l - 50, 146, 100, 48, 2); line(x, '#0f2a6d', .8, [l, 148], [l, 193]); E(x, '#c99b4a', l - 5, 168, 1.8); E(x, '#c99b4a', l + 5, 168, 1.8); R(x, '#fbfbfa', l - 53, 141, 106, 6, 1); x.fillStyle = Lg(x, l - 24, 0, l + 24, 0, '#fff', '#cfd6df'); x.beginPath(); x.moveTo(l - 25, 127); x.lineTo(l + 25, 127); x.quadraticCurveTo(l + 22, 141, l + 12, 141); x.lineTo(l - 12, 141); x.quadraticCurveTo(l - 22, 141, l - 25, 127); x.fill(); line(x, '#c99b4a', 2.4, [l + 31, 141], [l + 31, 118], [l + 17, 118], [l + 17, 122]);
          plant(x, V * .43, 211, 1.15);
        } else plant(x, -V * .4, 211, .8);
      } },
    mutfak: { ad: 'Mutfak', vh: 178, reg: V => ({ x: -V / 2, y: 0, w: V, h: 108 }), bg() { },
      fg(x, V) {
        sun(x, V, 108); const l = -V / 2;
        // raf
        const sw = Math.min(V * .48, 170), sx = l + V * .06; R(x, 'rgba(10,20,50,.22)', sx + 3, 42, sw, 6); R(x, Lg(x, 0, 36, 0, 41, '#c2905c', '#94643a'), sx, 36, sw, 5, .6);
        for (let i = 0; i < 4; i++) { E(x, ['#fdfdfc', '#27a5b4', '#fdfdfc', '#27a5b4'][i], sx + 20, 34 - i * 3.4, 13 - i * .4, 1.9); }
        [[44, '#17398c', 20], [58, '#e2492c', 15], [70, '#f3e9d2', 17]].forEach(([a, c, h]) => { R(x, c, sx + a, 36 - h, 10, h, 2); R(x, 'rgba(255,255,255,.3)', sx + a + 1.5, 38 - h, 2, h - 5, 1); }); if (sw > 120) { plant(x, sx + sw - 20, 24, .42); }
        // tezgâh, dolaplar
        R(x, 'rgba(10,20,50,.2)', l, 104, V, 4); R(x, Lg(x, 0, 108, 0, 114, '#ffffff', '#d5d9dd'), l, 108, V, 6); R(x, 'rgba(5,15,50,.35)', l, 114, V, 2.4); R(x, '#17398c', l, 115, V, 55); R(x, '#0c1f52', l, 168, V, 10);
        const n = Math.max(3, Math.round(V / 60)), u = V / n; for (let i = 0; i < n; i++) { R(x, Lg(x, l + i * u, 0, l + i * u + u, 0, '#2752b8', '#1c4299'), l + i * u + .8, 117, u - 1.6, 50, .6); x.strokeStyle = 'rgba(255,255,255,.14)'; x.lineWidth = .7; x.strokeRect(l + i * u + 6, 122, u - 12, 40); R(x, '#d3a552', l + i * u + u / 2 - 7, 119, 14, 1.8, .9); }
        // eviye bataryası, tahta, limonlar, çaydanlık
        const a = V * .2; line(x, '#a87d35', 2.6, [a, 108], [a, 82]); x.strokeStyle = '#c99b4a'; x.lineWidth = 2.6; x.beginPath(); x.arc(a - 9, 82, 9, 0, Math.PI, true); x.stroke(); line(x, '#c99b4a', 2.6, [a - 18, 82], [a - 18, 89]); line(x, '#c99b4a', 2, [a, 99], [a + 7, 96]);
        const t = -V * .29; R(x, 'rgba(10,20,50,.22)', t + 3, 70, 26, 38, 3); R(x, Lg(x, t, 0, t + 26, 0, '#cf9d69', '#a87343'), t, 68, 26, 40, 3); E(x, '#7a4d28', t + 13, 73, 1.8);
        const o = -V * .06; [[-7, 101], [0, 99], [7, 101]].forEach(q => E(x, '#f0b92f', o + q[0], q[1], 5.4, 4.8)); x.fillStyle = Lg(x, o - 17, 0, o + 17, 0, '#fff', '#c9d2dc'); x.beginPath(); x.moveTo(o - 17, 101); x.lineTo(o + 17, 101); x.quadraticCurveTo(o + 13, 108, o + 6, 108); x.lineTo(o - 6, 108); x.quadraticCurveTo(o - 13, 108, o - 17, 101); x.fill();
        const k = V * .38; x.strokeStyle = '#7e2412'; x.lineWidth = 2; x.beginPath(); x.arc(k, 90, 9, Math.PI, 0); x.stroke(); x.fillStyle = Lg(x, k - 13, 0, k + 13, 0, '#f0674a', '#b5361c'); x.beginPath(); x.moveTo(k - 10, 91); x.quadraticCurveTo(k, 87, k + 10, 91); x.lineTo(k + 14, 108); x.lineTo(k - 14, 108); x.fill(); line(x, '#c9432a', 3, [k - 12, 101], [k - 20, 93]);
      } },
    bar: { ad: 'Bar önü', vh: 215, reg: V => ({ x: -V / 2, y: 100, w: V, h: 100 }),
      bg(x, V) {
        const l = -V / 2; x.fillStyle = Lg(x, l, 0, -l, 100, '#17606d', '#0f4450'); x.fillRect(l, 0, V, 100); const sw = V * .74;
        for (const y of [38, 66]) { R(x, 'rgba(0,10,25,.3)', -sw / 2 + 2, y + 3, sw, 3); R(x, '#b98552', -sw / 2, y, sw, 3.4); const r = rng(y); let a = -sw / 2 + 5; while (a < sw / 2 - 12) { const h = 9 + r() * 12, w = 5 + r() * 4, c = ['#e2492c', '#f3ead6', '#2a55bd', '#e0a83c', '#cfe3e2', '#0b2f39'][r() * 6 | 0]; if (r() < .45) { R(x, c, a, y - 7, 9, 7, 1.6); x.strokeStyle = c; x.lineWidth = 1.2; x.beginPath(); x.arc(a + 10, y - 4, 2, -1.4, 1.4); x.stroke(); a += 15; } else { R(x, c, a, y - h, w, h, 1.4); R(x, c, a + w * .3, y - h - 4, w * .4, 5, .6); a += w + 4; } } }
      },
      fg(x, V) {
        const l = -V / 2; x.fillStyle = Lg(x, 0, 100, 0, 200, 'rgba(8,14,40,.34)', 'rgba(255,245,225,.06)', 'rgba(8,14,40,.2)'); x.fillRect(l, 100, V, 100);
        x.fillStyle = Lg(x, 0, 200, 0, 215, '#59483c', '#7b6655'); x.fillRect(l, 200, V, 15); R(x, '#22282f', l, 196, V, 4.5); R(x, Lg(x, 0, 93, 0, 100, '#ffffff', '#cfd4d9'), l, 93, V, 7); R(x, 'rgba(0,5,20,.35)', l, 100, V, 2.6);
        // espresso makinesi
        const m = V * .2; R(x, Lg(x, 0, 58, 0, 93, '#f4f6f8', '#a4adb8'), m, 60, 62, 13, 2.5); R(x, '#39424e', m + 4, 72, 54, 15); R(x, '#dfe4e9', m, 87, 62, 6, 1.5); R(x, '#e2492c', m + 3, 63, 16, 4, 1); for (const q of [17, 42]) { R(x, '#cfd6dd', m + q - 5, 73, 10, 3.4); R(x, '#5b3a22', m + q - 1.6, 76, 3.2, 5, 1); R(x, '#fff', m + q - 3.6, 82, 7.2, 5, 1); } for (let i = 0; i < 5; i++) R(x, '#fff', m + 8 + i * 9.5, 54, 7, 6, 1);
        // kek fanusu
        const d = -V * .27; R(x, '#fff', d - 16, 89, 32, 2.4, 1); R(x, '#e8e9ea', d - 5, 91, 10, 2); R(x, '#8a5230', d - 11, 80, 22, 9, 1.5); R(x, '#f6ddc4', d - 11, 78, 22, 4, 2); x.fillStyle = 'rgba(225,242,248,.35)'; x.strokeStyle = 'rgba(255,255,255,.75)'; x.lineWidth = .7; x.beginPath(); x.moveTo(d - 14, 89); x.lineTo(d - 14, 78); x.arc(d, 78, 14, Math.PI, 0); x.lineTo(d + 14, 89); x.fill(); x.stroke(); E(x, '#fff', d, 63, 1.8);
        // sarkıt lambalar
        const nl = V > 300 ? 4 : 3; for (let i = 0; i < nl; i++) { const a = (i - (nl - 1) / 2) * V / nl * .9; const g = x.createRadialGradient(a, 30, 2, a, 30, 52); g.addColorStop(0, 'rgba(255,225,160,.5)'); g.addColorStop(1, 'rgba(255,225,160,0)'); x.fillStyle = g; x.fillRect(a - 55, 0, 110, 90); line(x, '#0a1d24', .7, [a, 0], [a, 14]); x.fillStyle = Lg(x, a - 14, 0, a + 14, 0, '#f27a5c', '#c03a20'); x.beginPath(); x.moveTo(a - 4, 14); x.lineTo(a + 4, 14); x.quadraticCurveTo(a + 14, 19, a + 15, 29); x.lineTo(a - 15, 29); x.quadraticCurveTo(a - 14, 19, a - 4, 14); x.fill(); E(x, '#fff0c4', a, 29.4, 11, 2.2); }
        // tabureler
        const ns = V > 400 ? 4 : V > 260 ? 3 : 2; for (let i = 0; i < ns; i++) { const a = (i - (ns - 1) / 2) * V / ns * .82; E(x, 'rgba(0,5,25,.32)', a, 210, 23, 3); for (const q of [-1, 1]) line(x, '#1b222b', 2.2, [a + q * 9, 137], [a + q * 17, 209]); for (const q of [-1, 1]) line(x, '#2e3844', 1.8, [a + q * 5, 137], [a + q * 8, 205]); line(x, '#1b222b', 1.8, [a - 14, 183], [a + 14, 183]); R(x, Lg(x, a - 17, 0, a + 17, 0, '#c2905c', '#8d5c33'), a - 17, 131, 34, 6.5, 3); }
      } }
  };
  function draw(cv, o) { // o: {oda,p,pat,derz,over,t,org,prev}
    const b = o.box || cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1), W = Math.round(b.width * d), H = Math.round(b.height * d); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    const s = SC[o.oda], S = H / s.vh, V = W / S, x = cv.getContext('2d'), Q = s.reg(V); if (!o.list) o.list = layout(o.p, o.pat, Q, Math.max(.28, 1.2 * d / S));
    x.setTransform(S, 0, 0, S, W / 2, 0); s.bg(x, V); x.save(); x.beginPath(); x.rect(Q.x, Q.y, Q.w, Q.h); x.clip();
    if (o.prev && o.t != null) { x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(o.prev, 0, 0); x.restore(); } else { x.fillStyle = o.derz; x.fillRect(Q.x, Q.y, Q.w, Q.h); }
    const busy = lay(x, o.list, S, i => o.over && o.over.has(i) ? P[o.over.get(i)] : o.p, o.t, o.org || [0, Q.y + Q.h / 2]); x.restore(); s.fg(x, V); x.setTransform(1, 0, 0, 1, 0, 0);
    o.S = S / d; o.V = V; return busy;
  }
  return { P, PAT, SC, ebat, fmt, can, defPat, draw, swatch, load, mk };
})();
