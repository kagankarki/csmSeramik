{
  const { P, PAT, SC, BOL, ebat, fmt, can, defPat, draw, swatch, load, sahne } = K, $ = i => document.getElementById(i), TEL = '905373970768';
  const wa = t => `https://wa.me/${TEL}?text=${encodeURIComponent(t)}`;
  const ic = n => `<svg class="i" aria-hidden="true"><use href="#i-${n}"/></svg>`;
  // Mekânlar ve içinde ayrı ayrı karolanan yerler; ilk yer mekân açılınca seçilir. Bölümlerin (duş içi, şömine...) ölçüsü karo.js BOL'da
  const Z = 'Zemin', bol = (...k) => Object.fromEntries(k.map(k => [k, BOL[k].ad])), ODA = {
    banyo: { ad: 'Banyo', ic: 'bathtub', yer: { zemin: Z, duvar: 'Duvar', ...bol('dus', 'dusz', 'kuvet') } }, salon: { ad: 'Salon', ic: 'koltuk', yer: { zemin: Z, duvar: 'Duvar', ...bol('somine', 'sominez', 'tv', 'hali') } }, teras: { ad: 'Teras', ic: 'gunes', yer: { zemin: Z, ...bol('barbeku', 'oturma'), parapet: 'Parapet' } },
    balkon: { ad: 'Balkon', ic: 'balkon', yer: { zemin: Z, ...bol('masab'), korkuluk: 'Korkuluk altı' } }, mutfak: { ad: 'Tezgâh arkası', ic: 'cooking-pot', yer: { tezgah: 'Tezgâh arkası', ...bol('ocak', 'eviye'), zemin: Z, ...bol('masam') } }, bar: { ad: 'Bar önü', ic: 'coffee', yer: { bar: 'Bar önü', arka: 'Tezgâh arkası', ...bol('eviyeb'), zemin: Z, ...bol('tabure') } } };
  // Bakılan sahnenin duvarı; sah: bir yerin en iyi göründüğü sahne; st.v: şu an bakılan sahne
  const ANAD = { banyo: 'duvar', salon: 'duvar', mutfak: 'tezgah', bar: 'bar', teras: 'parapet', balkon: 'korkuluk', 'bar-arka': 'arka' }, anad = v => ANAD[v.replace('-zemin', '')];
  const sah = (oda, yer) => BOL[yer]?.bak || (yer === 'zemin' || !SC[oda] ? oda + '-zemin' : oda), dik = oda => ANAD[oda], bolum1 = k => BOL[k] && k !== 'arka';
  const zem = () => BOL[st.yer] ? BOL[st.yer].y === 'zemin' : st.yer === 'zemin';
  // Kendi karosu seçilmemiş bölüm ana yüzeyine uyar
  const uyar1 = k => bolum1(k) && st.s[k].p == null, coz = k => uyar1(k) ? st.s[BOL[k].ana] : st.s[k];
  // Yüzeyin çizimdeki adı
  const cizAd = k => { const s = SC[st.v]; if (uyar1(k) && !BOL[k].der) k = BOL[k].ana; return k === 'zemin' ? k : k === anad(st.v) && s.duvar ? 'duvar' : k; }, yuz = () => cizAd(st.yer), asil = k => k === 'duvar' ? anad(st.v) : k;
  // Sahnede görünen öteki ana yüzey: zemine bakarken duvar, duvara bakarken zemin
  const oteki = () => { const s = SC[st.v]; return bolum1(st.yer) ? null : zem() ? s.duvar && anad(st.v) : s.taban && 'zemin'; };
  // Döşeme şekillerinin küçük krokileri
  const kro = d => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true" style="fill:none;stroke:currentColor;stroke-width:1.8"><path d="${d}"/></svg>`;
  const KRO = { duz: 'M2 3h20v18H2zM2 9h20M2 15h20M12 3v18', kaydir: 'M2 3h20v18H2zM2 9h20M2 15h20M12 3v6M7 9v6M17 9v6M12 15v6', dik: 'M3 2h18v20H3zM9 2v20M15 2v20M3 12h18', dikkay: 'M3 2h18v20H3zM9 2v20M15 2v20M3 12h6M9 7h6M9 17h6M15 12h6', balik: 'M2 9l10-7 10 7M2 16l10-7 10 7M2 23l10-7 10 7M12 2v21' };
  const calm = matchMedia('(prefers-reduced-motion:reduce)');
  const num = v => { const n = parseFloat(String(v).replace(',', '.')); return n > 0 && n < 1000 ? n : 0; };
  const tr = (n, d = 1) => n.toLocaleString('tr-TR', { maximumFractionDigits: d });
  const low = s => s.toLocaleLowerCase('tr');
  const DERZ = { Beyaz: '#eeeeea', Gri: '#a9adb0', Antrasit: '#3c4045', Bej: '#d8c7a8', Kobalt: '#1f49b0' };
  // Müşteriler en çok zemin için bakıyor: site zeminle ve zemine uygun bir karoyla açılır
  // Her yüzeyin karosu, döşemesi, derzi ve karışımı ayrı tutulur; p -1 ise duvar boyalıdır
  const kr = slug => P.findIndex(p => p.slug === slug), yz = (slug, pat, derz = 'Beyaz') => ({ p: kr(slug), pat, derz, ov: new Map() });
  let st = { oda: 'banyo', yer: 'zemin', v: 'banyo-zemin', fir: 1, s: { zemin: yz('orlando-gri', 'dik'), duvar: yz('', 'dik'), tezgah: yz('metro-beyaz', 'kaydir', 'Gri'), bar: yz('bar-yesil', 'dik'), arka: yz('aqua', 'dik'), parapet: yz('', 'dik'), korkuluk: yz('', 'dik') } }, list = [];
  for (const k in BOL) st.s[k] ||= { p: null, pat: 'dik', derz: 'Beyaz', ov: new Map() };
  Object.assign(st.s, { dus: yz('verona-yesil', 'dik'), somine: yz('nevada-siyah-beyaz', 'dik'), barbeku: yz('aqua', 'dik') });
  // Bölüm ana yüzeyine uyarken değiştirilirse kendi kopyasıyla ayrılır
  const ayir = () => { if (uyar1(st.yer)) Object.assign(st.s[st.yer], coz(st.yer), { ov: new Map() }); };
  for (const k of ['p', 'pat', 'derz', 'ov']) Object.defineProperty(st, k, { get() { return coz(st.yer)[k]; }, set(v) { ayir(); st.s[st.yer][k] = v; } });
  try { list = (JSON.parse(localStorage.getItem('csm-liste-3')) || []).map(q => ({ ...q, id: kr(q.k) })).filter(q => P[q.id]); } catch { }

  /* ---- Stüdyo ---- */
  const cv = $('cv'); let o = null, raf = 0, sekme = null, renk = '', boy = '', bk = { z: 1, x: 0, y: 0 };
  const yuzler = () => { const s = SC[st.v], y = k => { const q = coz(k); return q.p < 0 ? null : { p: P[q.p], pat: q.pat, derz: DERZ[q.derz], over: q.ov }; }, r = {}; if (s.taban) r.zemin = y('zemin'); if (s.duvar) r.duvar = y(anad(st.v)); for (const k of s.bol) if (!uyar1(k) || BOL[k].der) r[k] = y(k); return r; };
  let sira = 0;
  async function paint(anim, org) {
    const no = ++sira, ad = st.v, yeni = yuzler(), gerek = new Set(); for (const q of Object.values(yeni)) if (q) { gerek.add(q.p); q.over.forEach(i => gerek.add(P[i])); }
    await Promise.all([sahne(ad).ok, ...[...gerek].map(load)]); if (no !== sira) return;
    cancelAnimationFrame(raf); raf = 0; const once = o, ayni = once && once.oda === ad, Y = yuz();
    // Sahne değişirse eski görüntü yumuşakça silinir
    if (once && !ayni && !calm.matches) { const e = K.mk(cv.width, cv.height); e.getContext('2d').drawImage(cv, 0, 0); e.className = 'eski'; cv.after(e); e.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 480, easing: 'ease' }).onfinish = () => e.remove(); }
    if (!ayni) { cancelAnimationFrame(zR); bk = { z: 1, x: 0, y: 0 }; gezDurum(); }
    // Eski karolar altta kalır, yeniler üstüne yerleşir
    let prev = null; const es = ayni && once.yuz[Y]; if (anim && es?.plan && !calm.matches) { prev = K.mk(es.plan.width, es.plan.height); prev.getContext('2d').drawImage(es.plan, 0, 0); }
    // Değişmeyen yüzey yeniden döşenmez
    if (ayni) for (const k in yeni) { const a = once.yuz[k], b = yeni[k]; if (!a || !b || a.p !== b.p || a.pat !== b.pat || (anim && k === Y)) continue; b.list = a.list; b.Q = a.Q; b.yan = a.yan; if (k !== Y && a.derz === b.derz) { b.plan = a.plan; b.PS = a.PS; b.no = a.no; } else b.PS = a.PS; }
    o = { oda: ad, c: ayni && once.c, yuz: yeni, yuzey: Y, prev, org, bak: bk };
    enYakin(); nokKur(); if (!prev) { ciz(); return; }
    const t0 = performance.now(), step = n => { o.t = Math.max(0, n - t0); if (ciz()) raf = requestAnimationFrame(step); else { raf = 0; o.t = o.prev = null; o.yuz[Y].plan = null; ciz(); } }; raf = requestAnimationFrame(step);
  }

  /* ---- Mekânda gezinme: sürükleyerek bakınma, düğmeyle, iki parmakla veya Ctrl + tekerlekle yaklaşma ---- */
  const ENZ = 2.8; let gR = 0, gT = 0, zR = 0; const gezDurum = () => { $('uzak').disabled = bk.z <= 1.01; $('yakin').disabled = bk.z >= ENZ - .01; cv.classList.toggle('gezin', bk.z > 1.01); $('tumu').hidden = bk.z <= 1.01; };
  const ciz = () => { const r = draw(cv, o); nokYer(); return r; };
  function gezCiz() { gezDurum(); clearTimeout(gT); gT = setTimeout(() => { if (o && !raf) { o.hizli = false; enYakin(); ciz(); } }, 170); gR ||= requestAnimationFrame(() => { gR = 0; if (o && !raf) { o.hizli = true; ciz(); } }); }
  function kay(dx, dy) { if (!o) return; const s = SC[o.oda]; bk.x -= dx / (s.en * o.S); bk.y -= dy / (s.boy * o.S); gezCiz(); }
  // px, py noktası ekranda yerinde kalır
  function yak(z, px, py) { if (!o) return; const s = SC[o.oda], b = cv.getBoundingClientRect(), z0 = bk.z; z = Math.min(ENZ, Math.max(1, z)); px ??= b.width / 2; py ??= b.height / 2; const S = o.S * z / z0, fx = (px - o.X) / (s.en * o.S) + .5, fy = (py - o.Y) / (s.boy * o.S); bk.z = z; bk.x = fx - (px - b.width / 2) / (s.en * S) - o.c[0]; bk.y = fy - (py - b.height / 2) / (s.boy * S) - o.c[1]; o.X = px - (fx - .5) * s.en * S; o.Y = py - fy * s.boy * S; o.S = S; gezCiz(); }
  function yakYumusak(k) { cancelAnimationFrame(zR); const a = bk.z, h = Math.min(ENZ, Math.max(1, a * k)); if (calm.matches) return yak(h); const t0 = performance.now(), f = n => { const t = Math.min(1, Math.max(0, n - t0) / 280); yak(a + (h - a) * (1 - (1 - t) ** 3)); if (t < 1) zR = requestAnimationFrame(f); }; zR = requestAnimationFrame(f); }
  function git(x, y, z = Math.max(bk.z, K.YAKIN)) {
    if (!o) return; cancelAnimationFrame(zR); $('ipucu').classList.add('yok'); const a = [bk.z, o.c[0] + bk.x, o.c[1] + bk.y], c = o.c, yer = t => { bk.z = a[0] + (z - a[0]) * t; bk.x = a[1] + (x - a[1]) * t - c[0]; bk.y = a[2] + (y - a[2]) * t - c[1]; gezCiz(); };
    if (calm.matches) return yer(1); const t0 = performance.now(), f = n => { const t = Math.min(1, Math.max(0, n - t0) / 700); yer(t < .5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2); if (t < 1) zR = requestAnimationFrame(f); }; zR = requestAnimationFrame(f);
  }
  // Yakınlaşınca bakılan yerin sık pikselli çizimi yüklenir
  function enYakin() { const s = SC[o.oda], y = s.detay; if (bk.z < 1.25) { o.nok = -1; return; } const u = q => Math.hypot(q[0] - o.c[0] - bk.x, (q[1] - o.c[1] - bk.y) * .56), i = o.c ? y.reduce((a, q, i) => u(q) < u(y[a]) ? i : a, 0) : -1; o.nok = i; if (i < 0) return; const n = o, d = K.detay(o.oda, i); if (!d.im) d.ok.then(() => { if (o === n && o.nok === i && !raf) ciz(); }); }
  const merkez = k => { const y = SC[o.oda].yerler[k]; if (y) return y; const p = K.cevre(o.oda, k), m = i => { const l = p.map(q => Math.max(.02, Math.min(.98, q[i]))); return (Math.min(...l) + Math.max(...l)) / 2; }; return [m(0), m(1)]; };
  function nokKur() {
    if ($('nok').dataset.o === o.oda) return; $('nok').dataset.o = o.oda; const s = SC[o.oda], l = [...s.bol, ...Object.keys(s.yerler)].filter(k => ODA[st.oda].yer[asil(k)]);
    $('nok').innerHTML = l.map(k => { const ad = ODA[st.oda].yer[asil(k)]; return `<button type="button" data-k="${k}" aria-label="${ad}, buranın karosunu seçin"><i></i>${ad}</button>`; }).join('');
  }
  // Seçilen bölümün sınırı kısa süre parlar
  function parlat() { const e = $('cer'), k = BOL[st.yer] && SC[st.v].bol.includes(st.yer) ? st.yer : yuz(); e.dataset.k = k; e.classList.remove('var'); void e.getBoundingClientRect(); e.classList.add('var'); if (o) nokYer(); }
  // Bölüm kadraja sığacak kadar yaklaşılır
  function bolGit(k) { if (!o) return; const s = SC[o.oda], b = cv.getBoundingClientRect(), p = K.cevre(o.oda, k).map(q => q.map(v => Math.max(0, Math.min(1, v)))), a = i => Math.max(...p.map(q => q[i])) - Math.min(...p.map(q => q[i])), S = o.S / bk.z, [x, y] = merkez(k); const en = .8 * b.width / (a(0) * s.en * S), by = .8 * b.height / (a(1) * s.boy * S); git(x, y, Math.max(1.12, Math.min(2.3, en, Math.max(by, 1.7)))); }
  // Düğmeler sahneyle birlikte kayar; kadraj dışında kalan gizlenir, öteki düğmelerin altına girmez
  function nokYer() {
    const s = SC[o.oda], k = cv.getBoundingClientRect(), dolu = ['now', 'gezin', 'tumu'].map($).concat(document.querySelector('.arac')).filter(e => !e.hidden).map(e => { const r = e.getBoundingClientRect(); return [r.left - k.left, r.top - k.top, r.right - k.left, r.bottom - k.top]; });
    if ($('cer').classList.contains('var')) $('cer').firstElementChild.setAttribute('points', K.cevre(o.oda, $('cer').dataset.k).map(([x, y]) => `${(o.X + (x - .5) * s.en * o.S).toFixed(1)},${(o.Y + y * s.boy * o.S).toFixed(1)}`).join(' '));
    // Ölçü çizgileri ve yazıları; karo düğmeleri bunların üstüne binmez
    if (!$('olc').hidden && !o.olc && K.sahne(o.oda).hazir) { o.olc = K.olculer(o.oda, o.yuz, yuz()); $('olc').innerHTML = o.olc.map(q => `<i class="${q.tum ? 'tum' : ''}"></i><b class="${q.tum ? 'tum' : ''}"><span>${q.ad} </span>${fmt(q.cm)} cm</b>`).join(''); $('olc').setAttribute('aria-label', 'Ölçüler: ' + o.olc.map(q => `${q.ad} ${fmt(q.cm)} cm`).join(', ')); }
    if (!$('olc').hidden) { const ks = $('olc').children, yz = []; (o.olc || []).forEach((q, i) => {
      const c = ks[i * 2], b = ks[i * 2 + 1], [x0, y0, x1, y1] = [q.a, q.b].flatMap(([x, y]) => [o.X + (x - .5) * s.en * o.S, o.Y + y * s.boy * o.S]), x = (x0 + x1) / 2, dikey = Math.abs(y1 - y0) > Math.abs(x1 - x0), yok = Math.max(x0, x1) < 6 || Math.min(x0, x1) > k.width - 6 || Math.max(y0, y1) < 6 || Math.min(y0, y1) > k.height - 6 || x < 0 || x > k.width; c.hidden = b.hidden = yok; if (yok) return; const w = b.offsetWidth / 2 + 3, h = b.offsetHeight / 2 + 2, u = dikey ? Math.max(0, Math.min(y0, y1)) : y0;
      const X = Math.max(w, Math.min(k.width - w, x)); let y = Math.max(h, u - h - 1); for (let t = 0; t < 6; t++) for (const r of [...dolu, ...yz]) if (X + w > r[0] && X - w < r[2] && y + h > r[1] && y - h < r[3]) y = r[1] - h > h ? r[1] - h : r[3] + h;
      c.style.width = `${Math.hypot(x1 - x0, y1 - y0)}px`; c.style.transform = `translate(${x0}px,${y0}px) rotate(${Math.atan2(y1 - y0, x1 - x0)}rad)`; b.style.transform = `translate(${X}px,${y}px) translate(-50%,-50%)`; yz.push([X - w, y - h, X + w, y + h]); if (!q.tum) yz.push([Math.min(x0, x1) - 7, Math.min(y0, y1) - 7, Math.max(x0, x1) + 7, Math.max(y0, y1) + 7]);
    }); dolu.push(...yz); }
    [...$('nok').children].forEach((b, i) => {
      const q = merkez(b.dataset.k), w = b.offsetWidth / 2 + 8, h = 26; let x = o.X + (q[0] - .5) * s.en * o.S, y = o.Y + q[1] * s.boy * o.S; const orta = asil(b.dataset.k) === st.yer || x < 14 || x > k.width - 14 || y < 0 || y > k.height;
      x = Math.max(w, Math.min(k.width - w, x)); y = Math.max(h, Math.min(k.height - h, y));
      for (let t = 0; t < 6; t++) for (const r of dolu) if (x + w > r[0] && x - w < r[2] && y + h > r[1] && y - h < r[3]) y = (r[1] + r[3]) / 2 < k.height / 2 ? r[3] + h : r[1] - h;
      b.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%)`; b.classList.toggle('orda', orta); b.tabIndex = orta ? -1 : 0; if (!orta) dolu.push([x - w, y - h, x + w, y + h]);
    });
  }
  // Telefonda bilgi kartı görüntünün altına iner, mekânın üstünü kapatmaz
  { const m = matchMedia('(max-width:900px)'), f = () => m.matches ? $('stage').after($('now')) : $('gezin').before($('now')); f(); m.addEventListener('change', f); }
  $('nok').addEventListener('click', e => { const b = e.target.closest('button'); if (b) yerSec(asil(b.dataset.k), st.oda, true); }); $('tumu').addEventListener('click', () => { git(o.c[0], o.c[1], 1); $('yakin').focus({ preventScroll: true }); });
  $('olcAc').addEventListener('click', () => { const v = $('olc').hidden; $('olc').hidden = !v; $('olcAc').setAttribute('aria-pressed', v); if (o) nokYer(); });
  $('yakin').addEventListener('click', () => yakYumusak(1.4)); $('uzak').addEventListener('click', () => yakYumusak(1 / 1.4));
  $('gezin').addEventListener('keydown', e => { const y = { ArrowLeft: [60, 0], ArrowRight: [-60, 0], ArrowUp: [0, 60], ArrowDown: [0, -60] }[e.key]; if (y) { e.preventDefault(); kay(...y); } });
  cv.addEventListener('wheel', e => { if (!e.ctrlKey) return; e.preventDefault(); const b = cv.getBoundingClientRect(); yak(bk.z * Math.exp(-e.deltaY * .004), e.clientX - b.left, e.clientY - b.top); }, { passive: false });
  const prm = new Map(); let suruk = false, bas = null, ara0 = 0;
  cv.addEventListener('pointerdown', e => { if (e.button) return; if (!prm.size) { suruk = false; bas = [e.clientX, e.clientY]; } prm.set(e.pointerId, [e.clientX, e.clientY]); ara0 = 0; });
  cv.addEventListener('pointermove', e => {
    const a = prm.get(e.pointerId); if (!a) return; const n = [e.clientX, e.clientY];
    if (prm.size === 1) { if (!suruk && Math.hypot(n[0] - bas[0], n[1] - bas[1]) < 7) return; if (!suruk) { suruk = true; cv.setPointerCapture(e.pointerId); cancelAnimationFrame(zR); } prm.set(e.pointerId, n); kay(n[0] - a[0], n[1] - a[1]); return; }
    suruk = true; prm.set(e.pointerId, n); const [p, q] = [...prm.values()], m = Math.hypot(p[0] - q[0], p[1] - q[1]), b = cv.getBoundingClientRect(); if (ara0) yak(bk.z * m / ara0, (p[0] + q[0]) / 2 - b.left, (p[1] + q[1]) / 2 - b.top); ara0 = m;
  });
  for (const t of ['pointerup', 'pointercancel']) cv.addEventListener(t, e => { prm.delete(e.pointerId); ara0 = 0; });

  const press = (box, f) => [...box.children].forEach(b => b.setAttribute('aria-pressed', f(b)));
  const esler = () => { const p = P[st.p]; return P.filter(q => q.id !== p.id && q.w === p.w && q.h === p.h && !q.hex === !p.hex).sort((a, b) => (b.gor === p.gor) - (a.gor === p.gor)); };
  let fircaIcin = -1;
  function sync() {
    const p = P[st.p]; if (!can(p, st.pat)) st.pat = defPat(p);
    const ot = oteki(), oq = ot && st.s[ot], op = oq && P[oq.p], ad = ODA[st.oda].yer, oad = ot && ad[ot], bl = bolum1(st.yer), an = bl && ad[BOL[st.yer].ana];
    const alt = ot ? `<button type="button" data-ote>${oad}: <b>${op ? op.ad : 'boyalı, karo seçin'}</b></button>${op && zem() ? `<button type="button" data-boya aria-label="${oad} karosunu kaldır" title="Karoyu kaldır">${ic('x')}</button>` : ''}` : bl ? uyar1(st.yer) ? `<span>${an} ile aynı. Karo seçin, yalnız burası değişsin.</span>` : `<button type="button" data-ayni><b>${an} ile aynı yap</b></button>` : '';
    $('now').innerHTML = `<small>${bl ? ad[st.yer] + ', ' : ''}${ebat(p)}</small>${p.ad}${p.marka ? `<span>${p.marka}</span>` : ''}${alt ? `<div class="ote">${alt}</div>` : ''}`; cv.setAttribute('aria-label', `${SC[st.v].ad}, ${ad[st.yer]}: ${ebat(p)} ${p.ad}, ${PAT[st.pat]} döşeme, ${st.derz} derz`);
    $('v-karo').textContent = `${p.bilinmez ? '' : `${fmt(p.w)} × ${fmt(p.h)}, `}${p.ad}`; $('v-dos').textContent = PAT[st.pat]; $('v-derz').textContent = st.derz;
    for (const k of ['sw', 'sw2']) press($(k), b => +b.dataset.i === st.p); press($('oda'), b => b.dataset.k === st.oda); if ($('yer').dataset.o !== st.oda) { const y = ODA[st.oda].yer; $('yer').dataset.o = st.oda; $('yer').hidden = Object.keys(y).length < 2; $('yer').innerHTML = Object.entries(y).map(([k, v]) => `<button type="button" data-k="${k}">${ic((BOL[k]?.y || k) === 'zemin' ? 'zemin' : 'duvar')}${v}</button>`).join(''); } press($('yer'), b => b.dataset.k === st.yer); { const y = $('yer'), b = y.querySelector('[aria-pressed=true]'); if (b) y.scrollTo({ left: b.offsetLeft - (y.clientWidth - b.offsetWidth) / 2, behavior: calm.matches ? 'auto' : 'smooth' }); }
    $('fiy').textContent = bolum1(st.yer) ? 'Bu karonun fiyatını sor' : zem() ? 'Bu zeminin fiyatını sor' : 'Bu duvarın fiyatını sor'; $('enl').textContent = zem() ? 'Zemin eni (metre)' : 'Duvar eni (metre)'; $('boyl').textContent = zem() ? 'Zemin boyu (metre)' : 'Duvar yüksekliği (metre)'; press($('pat'), b => b.dataset.k === st.pat); press($('derz'), b => b.dataset.k === st.derz); press($('fireb'), b => b.dataset.v === $('fire').value);
    [...$('pat').children].forEach(b => b.disabled = !can(p, b.dataset.k));
    const es = esler(); if (!es.some(q => q.id === st.fir)) st.fir = es[0]?.id ?? -1; $('mix').disabled = $('unmix').disabled = !es.length;
    if (fircaIcin !== st.p) { fircaIcin = st.p; $('firca').innerHTML = es.map(q => `<button type="button" data-i="${q.id}">${kucuk(q)}${q.ad}</button>`).join(''); if (sekme === 'mix') fircaCiz(); }
    press($('firca'), b => +b.dataset.i === st.fir);
    $('mixh').textContent = es.length ? `İkinci karoyu seçin, sonra ${zem() ? 'zeminde' : 'duvarda'} istediğiniz yere dokunun.` : 'Bu ebatta başka karo yok. 10 × 10 veya 10 × 30 gibi bir ebat seçin.'; sum();
  }
  // Küçük resimler ancak görünmeye yaklaşınca çizilir
  const goz = new IntersectionObserver(l => l.forEach(e => { if (e.isIntersecting) { goz.unobserve(e.target); const c = e.target; later(() => c.isConnected && swatch(c, P[c.dataset.c], +c.dataset.cm || 120)); } }), { rootMargin: '250px' });
  const bak = k => k.querySelectorAll('canvas[data-c]').forEach(c => goz.observe(c)), kucuk = p => `<canvas data-c="${p.id}" data-cm="62"></canvas>`;
  const fircaCiz = () => bak($('firca')), PB = { karo: 'Karo seçin', dos: 'Döşeme şekli', derz: 'Derz rengi', mix: 'İkinci karo', met: 'Metraj' };
  function ac(k) {
    sekme = k; $('panel').hidden = !k; $('ayar').querySelectorAll('button').forEach(b => b.setAttribute('aria-expanded', b.dataset.p === k)); if (!k) return;
    $('pt').textContent = PB[k]; Object.keys(PB).forEach(q => $('t-' + q).hidden = q !== k); if (k === 'mix') fircaCiz();
    if (innerWidth <= 900) scrollTo({ top: $('oda').getBoundingClientRect().top + scrollY - document.querySelector('header').offsetHeight - 8 });
    if (k === 'mix' && st.fir >= 0) ipucu(zem() ? 'Zemindeki karolara dokunun' : 'Duvardaki karolara dokunun');
  }
  let ipT; function ipucu(t, ms = 4200) { $('ipucu').textContent = t; $('ipucu').classList.remove('yok'); clearTimeout(ipT); ipT = setTimeout(() => $('ipucu').classList.add('yok'), ms); }
  function calc() { const m = num($('en').value) * num($('boy').value), f = 1 + $('fire').value / 100; return { m, al: Math.ceil(Math.round(m * f * 1e4) / 1e3) / 10 }; }
  const yazi = (q, k) => { const p = P[q.p], mix = [...new Set(q.ov.values())].map(i => P[i].ad); return `${k}: ${ebat(p)} ${p.ad}${p.marka ? ' (' + p.marka + ')' : ''}${mix.length ? ', karışım: ' + mix.join(', ') : ''}, ${low(PAT[q.pat])} döşeme, ${low(q.derz)} derz`; };
  function wallText() { const c = calc(), f = +$('fire').value, ad = ODA[st.oda].yer, diger = [...new Set(['zemin', anad(st.v), ...SC[st.v].bol])].filter(k => k !== st.yer && ad[k] && st.s[k].sec && st.s[k].p >= 0); return `Merhaba, şu seramik için fiyat ve stok bilgisi alabilir miyim?\n${yazi(coz(st.yer), bolum1(st.yer) ? `${ODA[st.oda].ad}, ${low(ad[st.yer])}` : SC[sah(st.oda, st.yer)].ad)}${c.m ? `\nMetraj: ${tr(c.al)} m²${f ? ` (%${f} fire dâhil)` : ''}` : ''}${zem() ? '\nBu karo zemine uygun mu?' : ''}${diger.map(k => '\nAynı mekânda ' + yazi(st.s[k], low(ad[k]))).join('')}`; }
  function sum() {
    const c = calc(); $('sum').textContent = c.m ? `${tr(c.al)} m²` : `${zem() ? 'Zemin' : 'Duvar'} ölçüsünü metre olarak yazın`; $('v-met').textContent = c.m ? `${tr(c.al)} m²` : 'Ölçü girin';
    $('v-mix').textContent = [...new Set(st.ov.values())].map(i => P[i].ad).join(', ') || 'Tek karo'; $('heroWa').href = wa(wallText());
  }
  function pick(i, org) { const a = P[st.p], same = a && P[i].w === a.w && P[i].h === a.h; st.p = i; st.s[st.yer].sec = true; if (!same) st.pat = defPat(P[i]); st.ov = new Map(); sync(); paint(true, org); uyar(); adres(); }
  // Seçilen karo ve mekân adrese yazılır: bağlantıyı açan aynı görüntüyle başlar
  const adres = () => { try { history.replaceState(null, '', `?karo=${P[st.p].slug}&oda=${st.oda}&yer=${st.yer}`); } catch { } };
  function adresten() { const q = new URLSearchParams(location.search), i = kr(q.get('karo')), oda = ODA[q.get('oda')] ? q.get('oda') : 'banyo', yer = ODA[oda].yer[q.get('yer')] ? q.get('yer') : Object.keys(ODA[oda].yer)[0]; if (i < 0) return; st.oda = oda; st.yer = yer; st.v = sah(oda, yer); st.p = i; st.s[yer].sec = true; st.pat = defPat(P[i]); }
  // Küçük sırlı karolar çoğunlukla duvar içindir; müşteri yanılmasın
  const uyar = () => { const p = P[st.p]; if (zem() && (p.gor === 'Sırlı' || p.gor === 'Metro' || p.gor === 'Bar çubuğu')) ipucu(UYARI); else if ($('ipucu').textContent === UYARI) $('ipucu').classList.add('yok'); }, UYARI = 'Zemine uygunluğunu mağazaya sorun';
  const ortala = () => { const s = $('sw'), b = s.querySelector('[aria-pressed=true]'); if (b && !b.hidden) s.scrollLeft = b.offsetLeft - s.offsetLeft - (s.clientWidth - b.offsetWidth) / 2; };
  // kal: seçilen yer bakılan sahnede görünüyorsa sahne değişmez; dur: oraya yaklaşma
  function yerSec(k, oda = st.oda, kal = false, dur = false) {
    const s = SC[st.v], v = kal && oda === st.oda && (s.bol.includes(k) || k === 'zemin' && s.taban || k === anad(st.v)) ? st.v : sah(oda, k), yeni = v !== st.v; st.oda = oda; st.yer = k; st.v = v;
    if (st.p < 0) { st.p = kr('oslo-fildisi'); st.s[k].sec = true; } if (yeni) for (const q of Object.values(st.s)) q.ov = new Map(); // karo dizilişi sahneye özeldir
    sync(); uyar(); adres(); ortala(); for (const q of Object.keys(ODA[oda].yer)) sahne(sah(oda, q));
    return paint().then(() => { if (st.yer !== k || o?.oda !== v) return; if (!dur) { if (bolum1(k)) bolGit(k); else if (!yeni) git(o.c[0], o.c[1], 1); } if (!yeni || bolum1(k)) parlat(); });
  }

  const RENK = { 'Beyaz': '#f4f2ec', 'Bej': '#dcc9a6', 'Gri': '#a4a8ab', 'Kahve': '#8a5f3f', 'Siyah': '#23262a', 'Mavi': '#2f5fb8', 'Yeşil': '#4c8a63', 'Sarı': '#e3ab2b', 'Kırmızı': '#b23a2c', 'Karışık': 'conic-gradient(#ff3c00,#e3ab2b,#4c8a63,#2f5fb8,#ff3c00)' };
  $('renk').innerHTML = Object.entries(RENK).filter(([k]) => P.some(p => p.renk === k)).map(([k, v]) => `<button type="button" data-k="${k}" aria-label="${k}" title="${k}" aria-pressed="false"><i style="background:${v}"></i></button>`).join('');
  const kisa = p => p.bilinmez ? 'Ebat sorun' : `${fmt(p.w)} × ${fmt(p.h)}`, BOY = [...new Set([...P].filter(p => !p.bilinmez).sort((a, b) => b.w * b.h - a.w * a.h).map(kisa))];
  $('boyut').innerHTML = ['', ...BOY].map(k => `<button type="button" data-k="${k}" aria-pressed="${!k}">${k || 'Tüm ebatlar'}</button>`).join('');
  $('sw').innerHTML = P.map(p => `<button type="button" data-i="${p.id}">${kucuk(p)}<small>${kisa(p)}</small><span>${p.ad}</span></button>`).join(''); $('sw2').innerHTML = P.map(p => `<button type="button" data-i="${p.id}">${kucuk(p)}<small>${kisa(p)}</small>${p.ad}</button>`).join('');
  $('oda').innerHTML = Object.keys(ODA).map(k => `<button type="button" data-k="${k}" aria-label="${ODA[k].ad}">${ic(ODA[k].ic)}<span>${ODA[k].ad}</span></button>`).join('');
  $('pat').innerHTML = Object.entries(PAT).map(([k, v]) => `<button type="button" data-k="${k}">${kro(KRO[k])}${v}</button>`).join('');
  $('derz').innerHTML = Object.entries(DERZ).map(([k, v]) => `<button type="button" data-k="${k}"><i style="background:${v}"></i>${k}</button>`).join('');
  const on = (id, f) => $(id).addEventListener('click', e => { const b = e.target.closest('button'); if (b && !b.disabled) f(b); });
  const suz = () => { press($('renk'), q => q.dataset.k === renk); press($('boyut'), q => q.dataset.k === boy); let n = 0; for (const k of ['sw', 'sw2']) { [...$(k).children].forEach(q => { const p = P[q.dataset.i]; q.hidden = !!renk && p.renk !== renk || !!boy && kisa(p) !== boy; n += !q.hidden; }); $(k).scrollTo(0, 0); } $('bosk').hidden = n > 0; };
  on('renk', b => { renk = renk === b.dataset.k ? '' : b.dataset.k; suz(); }); on('boyut', b => { boy = b.dataset.k; suz(); });
  on('sw', b => pick(+b.dataset.i)); on('sw2', b => { pick(+b.dataset.i); $('sw').querySelector(`[data-i="${b.dataset.i}"]`).scrollIntoView({ block: 'nearest', inline: 'center' }); }); on('yer', b => yerSec(b.dataset.k)); on('oda', b => yerSec(Object.keys(ODA[b.dataset.k].yer)[0], b.dataset.k));
  $('now').addEventListener('click', e => { if (e.target.closest('[data-ote]')) yerSec(oteki(), st.oda, true); else if (e.target.closest('[data-ayni]')) { Object.assign(st.s[st.yer], { p: null, sec: false, ov: new Map() }); if (st.p < 0) st.s[BOL[st.yer].ana].p = kr('oslo-fildisi'); sync(); paint(); } else if (e.target.closest('[data-boya]')) { st.s[oteki()].p = -1; sync(); paint(); } });
  on('pat', b => { st.pat = b.dataset.k; st.ov = new Map(); sync(); paint(true); }); on('derz', b => { st.derz = b.dataset.k; sync(); paint(); });
  on('firca', b => { st.fir = +b.dataset.i; sync(); if (!st.ov.size) $('mix').click(); }); on('fireb', b => { $('fire').value = b.dataset.v; sync(); });
  on('ayar', b => ac(sekme === b.dataset.p ? null : b.dataset.p)); $('pk').addEventListener('click', () => { const k = sekme; ac(null); $('ayar').querySelector(`[data-p=${k}]`).focus({ preventScroll: true }); });
  $('panel').addEventListener('keydown', e => { if (e.key === 'Escape') $('pk').click(); });
  $('mix').addEventListener('click', async () => { if (uyar1(st.yer)) { ayir(); await paint(); } const l = o?.yuz[yuz()]?.list; if (!l) return; st.ov = new Map(); l.forEach((_, i) => Math.random() < .38 && st.ov.set(i, st.fir)); sync(); paint(true); });
  $('unmix').addEventListener('click', () => { st.ov = new Map(); sync(); paint(true); });
  cv.addEventListener('click', e => {
    if (suruk) { suruk = false; return; } if (!o) return;
    const b = cv.getBoundingClientRect();
    // Dokunmak karoyu değiştirmez, o yere götürür; tek tek karo yalnız Karıştır açıkken değişir
    if (sekme !== 'mix') {
      const s = SC[o.oda], x = (e.clientX - b.left - o.X) / (s.en * o.S) + .5, y = (e.clientY - b.top - o.Y) / (s.boy * o.S); const n = K.karolu(o.oda, x, y) && K.nokta(o, e.clientX - b.left, e.clientY - b.top), k = n && asil(n.yuz);
      if (k && ODA[st.oda].yer[k] && coz(k).p >= 0) { if (k === st.yer) return git(x, y); return bolum1(k) ? yerSec(k, st.oda, true) : yerSec(k, st.oda, true, true).then(() => git(x, y)); } if (n) return git(x, y);
      const l = [...$('nok').children].map(b => b.dataset.k), u = k => { const q = merkez(k); return Math.hypot(q[0] - x, (q[1] - y) * .56); }; return yerSec(asil(l.reduce((a, k) => u(k) < u(a) ? k : a)), st.oda, true); // eşyaya dokununca en yakın karolu yere gidilir
    }
    const n = K.nokta(o, e.clientX - b.left, e.clientY - b.top, true); if (!n) return;
    if (n.yuz !== yuz()) return;
    const y1 = o.yuz[n.yuz], Q = y1?.Q, p = P[st.p], { x, y } = n; if (!Q || y > Q.y + Q.h) return; if (st.fir < 0) return ipucu('Bu ebatta karıştıracak başka karo yok');
    const i = y1.list.findIndex(q => { const c = Math.cos(-q.r), s = Math.sin(-q.r), X = x - q.x, Y = y - q.y; return Math.abs(X * c - Y * s) <= p.w / 2 + .2 && Math.abs(X * s + Y * c) <= p.h / 2 + .2; });
    if (i < 0) return; st.ov.get(i) === st.fir ? st.ov.delete(i) : st.ov.set(i, st.fir); sum(); paint();
  });
  for (const i of ['en', 'boy']) $(i).addEventListener('input', sum);
  $('t-met').addEventListener('click', e => { const b = e.target.closest('[data-ad]'); if (!b) return; const i = $(b.dataset.ad); i.value = fmt(Math.max(.1, Math.round((num(i.value) + b.dataset.y * .1) * 10) / 10)); sum(); });
  // Öneri: renk uyumu bozulmasın diye karışım yalnız küçük sırlı karolarda yapılır
  $('sans').addEventListener('click', () => { const r = a => a[Math.random() * a.length | 0], oda = r(Object.keys(ODA)), yer = Object.keys(ODA[oda].yer)[0], l = P.filter(p => p.id !== st.p && (yer === 'zemin' ? p.gor !== 'Sırlı' && p.gor !== 'Metro' && p.gor !== 'Bar çubuğu' : p.gor !== 'Taş ve beton')); st.s[yer].p = r(l).id; st.s[yer].sec = true; const p = P[st.s[yer].p]; st.s[yer].pat = r(Object.keys(PAT).filter(k => can(p, k))); st.s[yer].derz = r(['Beyaz', 'Gri', 'Bej']); st.s[yer].ov = new Map(); if (st.oda === oda && st.yer === yer) { sync(); paint(true); } else yerSec(yer, oda); ipucu(`${p.ad}, ${PAT[st.pat].toLocaleLowerCase('tr')} döşeme`); });
  $('foto').addEventListener('click', () => { if (o) cv.toBlob(b => { if (!b) return; const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `csm-${st.v}-${P[st.p].slug}.jpg`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); ipucu('Görsel indirildi'); }, 'image/jpeg', .92); });
  if (!document.fullscreenEnabled) $('tam').hidden = true; $('tam').addEventListener('click', () => document.fullscreenElement ? document.exitFullscreen() : $('stage').requestFullscreen());

  /* ---- Çizim kuyruğu: küçük resimler kareler arasına yayılır ---- */
  const q = []; let run = false; const later = f => { q.push(f); if (!run) { run = true; requestAnimationFrame(pump); } };
  function pump() { const t = performance.now(); while (q.length && performance.now() - t < 14) q.shift()(); if (q.length) requestAnimationFrame(pump); else run = false; }

  /* ---- Ürünler ---- */
  const uniq = f => [...new Set(P.map(f).filter(Boolean))], opt = (id, all, v) => $(id).innerHTML = `<option value="">${all}</option>` + v.map(a => `<option>${a}</option>`).join('');
  opt('fe', 'Tüm ebatlar', [...P].filter(p => !p.bilinmez).sort((a, b) => a.w * a.h - b.w * b.h).map(ebat).filter((v, i, a) => a.indexOf(v) === i)); opt('fr', 'Tüm renkler', uniq(p => p.renk).sort((a, b) => a.localeCompare(b, 'tr'))); opt('fg', 'Tüm görünümler', uniq(p => p.gor));
  const GOR = { 'Sırlı': 'sirli', Metro: 'metro', Desenli: 'desen', Mermer: 'mermer', 'Taş ve beton': 'tas', 'Ahşap': 'tahta', Terrazzo: 'terrazzo', 'Düz': 'duvar', 'Bar çubuğu': 'coffee' };
  $('gor').innerHTML = `<button type="button" data-k="">${ic('grid-four')}Hepsi</button>` + Object.keys(GOR).filter(k => P.some(p => p.gor === k)).map(k => `<button type="button" data-k="${k}">${ic(GOR[k])}${k}</button>`).join('');
  on('gor', b => { $('fg').value = b.dataset.k; lim = 12; show(); });
  opt('fm', 'Tüm markalar', uniq(p => p.marka).sort((a, b) => a.localeCompare(b, 'tr')));
  const OK = ic('check') + 'Listede'; let lim = 12;
  $('fac').addEventListener('click', () => $('fac').setAttribute('aria-expanded', $('fil').classList.toggle('acik')));
  const isaret = (b, v) => { b.setAttribute('aria-pressed', v); b.innerHTML = ic(v ? 'check' : 'plus'); };
  function show() {
    const t = low($('ara').value.trim()), [e, r, g, m] = ['fe', 'fr', 'fg', 'fm'].map(i => $(i).value);
    const f = P.filter(p => (!e || ebat(p) === e) && (!r || p.renk === r) && (!g || p.gor === g) && (!m || p.marka === m) && t.split(/\s+/).every(w => low(`${p.ad} ${p.marka} ${ebat(p)} ${p.w}x${p.h} ${p.renk} ${p.gor}`).includes(w)));
    $('cnt').textContent = `${f.length} ürün`; press($('gor'), b => b.dataset.k === g); $('sil').hidden = !(t || e || r || g || m); $('daha').hidden = f.length <= lim;
    $('grid').innerHTML = f.length ? f.slice(0, lim).map(p => `<article class="it"><button class="pic" type="button" data-d="${p.id}" aria-label="${p.ad} ayrıntıları"><canvas data-c="${p.id}"></canvas></button><button class="art" type="button" data-a="${p.id}" aria-label="${p.ad}, teklif listesine ekle" aria-pressed="${list.some(q => q.id === p.id)}">${ic(list.some(q => q.id === p.id) ? 'check' : 'plus')}</button><p class="eb">${ebat(p)}</p><h3><a href="/seramik/${YOL(p)}">${p.ad}</a></h3><p>${p.marka || '&nbsp;'}</p><div class="dns"><button class="dn" type="button" data-t="${p.id}" data-y="zemin" aria-label="${p.ad}, zeminde dene">${ic('zemin')}Zeminde</button><button class="dn" type="button" data-t="${p.id}" data-y="duvar" aria-label="${p.ad}, duvarda dene">${ic('duvar')}Duvarda</button></div></article>`).join('') : '<p class="empty">Bu filtrelerle ürün yok. Bir filtreyi kaldırın veya aradığınızı WhatsApp\'tan yazın.</p>';
    bak($('grid'));
  }
  for (const i of ['ara', 'fe', 'fr', 'fg', 'fm']) $(i).addEventListener('input', () => { lim = 12; show(); });
  $('sil').addEventListener('click', () => { for (const i of ['ara', 'fe', 'fr', 'fg', 'fm']) $(i).value = ''; lim = 12; show(); }); $('daha').addEventListener('click', () => { lim += 12; show(); });
  // Terasın ve balkonun duvarı alçak: duvar denemesi banyoya geçer
  const goWall = (i, y) => { const oda = y === 'zemin' || SC[st.oda] ? st.oda : 'banyo', k = zem() === (y === 'zemin') && oda === st.oda ? st.yer : y === 'zemin' ? y : dik(oda); if (k !== st.yer || oda !== st.oda) { st.oda = oda; st.yer = k; st.v = sah(oda, k); } pick(i); yukari(); };
  $('grid').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.t) goWall(+b.dataset.t, b.dataset.y); else if (b.dataset.a) { add(+b.dataset.a); isaret(b, true); } else if (b.dataset.d) detail(+b.dataset.d); });

  /* ---- Ayrıntı ---- */
  let cur = 0; function detail(i) {
    cur = i; const p = P[i]; $('dn').textContent = p.ad; $('ds').innerHTML = [['Ebat', ebat(p)], ['Marka', p.marka || 'Mağazada sorun'], ['Görünüm', p.gor], ['Renk', p.renk], ...(p.bilinmez ? [] : [['1 m² için', `${tr(1e4 / (p.w * p.h * (p.hex ? .75 : 1)))} karo`]])].map(a => `<div><dt>${a[0]}</dt><dd>${a[1]}</dd></div>`).join('');
    $('dYol').href = `/seramik/${YOL(p)}`; $('dWa').href = wa(`Merhaba, ${p.ad}${p.marka ? ' (' + p.marka + ')' : ''}, ${ebat(p)} için fiyat ve stok bilgisi alabilir miyim?`); $('dAdd').innerHTML = ic('plus') + 'Listeme ekle'; $('dlg').showModal(); swatch($('dc'), p, 240);
  }
  for (const [k, y] of [['dZem', 'zemin'], ['dTry', 'duvar']]) $(k).addEventListener('click', () => { $('dlg').close(); goWall(cur, y); }); $('dAdd').addEventListener('click', () => { add(cur); $('dAdd').innerHTML = OK; });

  /* ---- Teklif listesi ---- */
  const save = () => { $('say').textContent = list.length; try { localStorage.setItem('csm-liste-3', JSON.stringify(list.map(q => ({ ...q, k: P[q.id].slug })))); } catch { } };
  function add(id, m = '') { const q = list.find(q => q.id === id); if (q) { if (m) q.m = m; } else list.push({ id, m }); save(); }
  const ltext = () => { $('lt').textContent = 'Merhaba, şu ürünler için fiyat ve stok bilgisi alabilir miyim?\n' + list.map(q => { const p = P[q.id]; return `• ${p.ad}${p.marka ? ' (' + p.marka + ')' : ''}, ${ebat(p)}${num(q.m) ? `, ${q.m} m²` : ''}`; }).join('\n'); $('lw').href = wa($('lt').textContent); };
  function lshow() { $('lb').innerHTML = list.length ? list.map(q => { const p = P[q.id]; return `<div class="li"><canvas data-c="${p.id}"></canvas><div><small>${ebat(p)}</small><b>${p.ad}</b></div><div><label for="m${p.id}">m²</label><input id="m${p.id}" data-m="${p.id}" inputmode="decimal"></div><button type="button" data-r="${p.id}" aria-label="${p.ad}, listeden çıkar">${ic('x')}</button></div>`; }).join('') : '<p>Listeniz boş. Ürünlerdeki artı düğmesiyle beğendiklerinizi burada toplayın.</p>'; $('la').hidden = !list.length; $('lb').querySelectorAll('input').forEach(i => i.value = list.find(q => q.id === +i.dataset.m).m); $('lb').querySelectorAll('canvas').forEach(c => swatch(c, P[c.dataset.c], 60)); ltext(); }
  $('listeAc').addEventListener('click', () => { $('lst').showModal(); lshow(); });
  $('lb').addEventListener('input', e => { list.find(q => q.id === +e.target.dataset.m).m = e.target.value.slice(0, 8); save(); ltext(); }); $('lb').addEventListener('click', e => { const r = e.target.closest('[data-r]')?.dataset.r; if (r) { list = list.filter(q => q.id !== +r); save(); lshow(); show(); } });
  $('ekle').addEventListener('click', () => { const c = calc(); add(st.p, c.m ? fmt(c.al) : ''); for (const i of new Set(st.ov.values())) add(i); show(); $('lst').showModal(); lshow(); });

  /* ---- Ebat sahnesi: Blender odasında gerçek ölçekli karolar ---- */
  const EB = [[7.5, 15, 'Metro karosu. Dar tezgâh aralarında ve kolon kaplamasında rahat döşenir.', 'metro-beyaz'], [10, 10, 'Küçük kare. Renk karıştırmaya ve bar önlerine çok uygun, derz çizgisi boldur.', 'amber'], [10, 30, 'İnce uzun fırça karo. Dikey dizilirse tavanı yüksek gösterir.', 'verona-yesil'], [20, 20, 'Desenli karoların klasik ebadı. Motif dört karoda bir tamamlanır.', 'ocean-beyaz'], [30, 60, 'Banyo duvarlarının alışılmış ebadı. Az fireyle döşenir.', 'dione-beyaz'], [45, 45, 'Orta boy kare. Kafe ve ev zeminlerinde sık kullanılır.', 'solo'], [60, 60, 'Geniş zeminler için. Zeminin düzgün olması önemlidir.', 'terrazzo-gri'], [60, 120, 'Büyük plaka. Derzi azdır, taşıma ve kesim için deneyimli usta ister.', 'nevada-siyah-beyaz']];
  let eb = 7, ebY = [];
  async function scale() {
    const c = $('olcek'), s = SC.ebat, k = K.sahne('ebat'), slug = EB.map(e => P.find(p => p.slug === e[3])); await Promise.all([k.ok, document.fonts?.load('700 16px Bitter'), ...slug.map(load)]);
    press($('ebs'), b => +b.dataset.e === eb); $('ebt').textContent = EB[eb][2];
    const b = c.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1), W = c.width = Math.round(b.width * d), H = c.height = Math.round(b.height * d), x = c.getContext('2d'), dar = b.width < 860, S = Math.max(W / s.en, H / s.boy), w = s.en * S, h = s.boy * S, X = dar ? Math.max(W - w, -12 * S) : (W - w) / 2, Y = H - h; x.imageSmoothingQuality = 'high';
    x.fillStyle = '#ece6da'; x.fillRect(0, 0, W, H); x.setTransform(S, 0, 0, S, X + w / 2, Y); ebY = []; let a = dar ? -145 : -136;
    EB.forEach((e, i) => {
      if (dar && i !== eb) return; const y = s.alt - e[1], im = K.imgs.get(slug[i].slug).img, n = slug[i].n, sw = im.naturalWidth / n;
      x.save(); x.shadowColor = '#0b153066'; x.shadowBlur = 5 * S; x.shadowOffsetX = 2.4 * S; x.shadowOffsetY = 1.2 * S; x.fillStyle = '#888'; x.fillRect(a, y, e[0], e[1]); x.restore();
      const o = e[0] / e[1], io = (sw - 2) / im.naturalHeight, cw = io > o ? im.naturalHeight * o : sw - 2, ch = io > o ? im.naturalHeight : (sw - 2) / o; x.drawImage(im, 1 + (sw - 2 - cw) / 2, (im.naturalHeight - ch) / 2, cw, ch, a, y, e[0], e[1]);
      x.fillStyle = '#ffffff55'; x.fillRect(a, y, e[0], .5); x.fillRect(a, y, .5, e[1]); x.fillStyle = '#05102a44'; x.fillRect(a + e[0] - .5, y, .5, e[1]);
      ebY.push({ i, x: (X + w / 2 + a * S) / d, y: (Y + y * S) / d, w: e[0] * S / d, h: e[1] * S / d }); a += e[0] + 18.5;
    });
    x.setTransform(1, 0, 0, 1, 0, 0); if (k.hazir) { x.globalCompositeOperation = 'multiply'; x.drawImage(k.isik, X, Y, w, h); x.globalCompositeOperation = 'source-over'; x.drawImage(k.on, X, Y, w, h); }
    const q = ebY.find(q => q.i === eb); x.setTransform(d, 0, 0, d, 0, 0); x.strokeStyle = '#ff3c00'; x.lineWidth = 3; x.strokeRect(q.x - 3, q.y - 3, q.w + 6, q.h + 6);
    const etiket = (t, cx, cy) => { x.font = '700 16px Bitter, serif'; const g = x.measureText(t).width + 22; cx = Math.max(g / 2 + 6, Math.min(b.width - g / 2 - 6, cx)); x.fillStyle = '#ff3c00'; x.beginPath(); x.roundRect(cx - g / 2, cy - 15, g, 30, 8); x.fill(); x.fillStyle = '#111113'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t, cx, cy + 1); }; etiket(`${fmt(EB[eb][0])} × ${fmt(EB[eb][1])} cm`, q.x + q.w / 2, q.y - 27);
    x.font = '600 14px "Instrument Sans", sans-serif'; x.fillStyle = '#fff'; x.textAlign = 'center'; x.fillText('210 cm', (X + w / 2 - 262 * S) / d, (Y + 38 * S) / d);
  }
  $('ebs').innerHTML = EB.map((e, i) => `<button type="button" data-e="${i}">${fmt(e[0])} × ${fmt(e[1])}</button>`).join(''); on('ebs', b => { eb = +b.dataset.e; scale(); });
  $('olcek').addEventListener('click', e => { const b = e.currentTarget.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top, q = ebY.find(q => x > q.x - 8 && x < q.x + q.w + 8 && y > q.y - 12 && y < q.y + q.h + 12); if (q) { eb = q.i; scale(); } });

  /* ---- Hazır fikirler ---- */
  const find = n => P.find(p => p.ad === n), PR = [
    { ad: 'Renkli bar önü', img: 'bar.jpg', oda: 'bar', p: 'Retromix Lava Kırmızı', pat: 'duz', mix: ['Retromix Amber Sarı', 'Retromix Kil Bej', 'Retromix Safir Mavi'] },
    { ad: 'Dikey yeşil banyo', img: 'banyo.jpg', oda: 'banyo', p: 'Verano Açık Yeşil', pat: 'dik' },
    { ad: 'Balıksırtı tezgâh arası', img: 'mutfak.jpg', oda: 'mutfak', p: 'Verano Sarı', pat: 'balik' },
    { ad: 'Hamam çinili lavabo', img: 'hamam.jpg', oda: 'banyo', p: 'Hamam Çini', pat: 'dik' },
    { ad: 'Yeşil mermer banyo', img: 'dus.jpg', oda: 'banyo', p: 'Antik Green', pat: 'dik' }].filter(a => find(a.p));
  $('proj').innerHTML = PR.map((a, i) => `<button type="button" data-g="${i}"><img src="${a.img}" alt="" loading="lazy" decoding="async"><span>${a.ad}</span></button>`).join('');
  async function uygula(a) {
    st.oda = a.oda; st.yer = dik(a.oda); st.v = sah(a.oda, st.yer); st.s[st.yer].sec = true; st.p = find(a.p).id; st.pat = a.pat; st.ov = new Map(); sync(); await paint();
    const l = o?.yuz.duvar?.list; if (a.mix && l) { l.forEach((_, i) => { const v = Math.random() * (a.mix.length + 1) | 0; if (v) st.ov.set(i, find(a.mix[v - 1]).id); }); sync(); paint(); }
  }
  const yukari = () => $('stu').scrollIntoView({ block: 'start' });
  on('proj', b => { uygula(PR[b.dataset.g]); yukari(); }); $('barDene').addEventListener('click', () => { uygula({ oda: 'bar', p: 'Bar Önü Yeşil', pat: 'dik' }); yukari(); });

  /* ---- Gerçek uygulamalar ve fotoğraf gezgini ---- */
  const seri = (k, n) => Array.from({ length: n }, (_, i) => `foto/${k}-${i + 1}.webp`);
  const IS = [
    { ad: 'Joya ve Hipnoz ile komple ev', acik: 'Koridor, mutfak, banyo ve teras', f: seri('joya-ev', 8) },
    { ad: 'Joya duvar kaplaması', acik: '60 × 120 cm', f: seri('joya-duvar', 2) },
    { ad: 'Pulpis Nero mutfak ve hol', acik: '60 × 120 cm', f: seri('pulpis', 5) },
    { ad: 'Desenli karo pano', acik: 'Bordürlü çini desen', f: seri('desen', 1) },
    { ad: 'Çift lavabolu banyo', acik: 'Mozaik ve taş görünümlü karo', f: seri('lavabo', 2) },
    { ad: 'Kafe zemini', acik: 'Ahşap görünümlü karo', f: seri('kafe', 1) },
    { ad: 'Pastane zemini', acik: 'Desenli karo halı', f: seri('pastane', 1) }], BR = { ad: 'Bar önü seramikleri', acik: 'Tezgâh ve bar kaplaması', f: seri('bar', 5) };
  $('isler').innerHTML = IS.map((a, i) => `<button type="button" data-i="${i}"><span class="f"><img src="${a.f[0]}" alt="" loading="lazy" decoding="async">${a.f.length > 1 ? `<em>${ic('foto')}${a.f.length}</em>` : ''}</span><b>${a.ad}</b><small>${a.acik}</small></button>`).join('');
  $('barg').innerHTML = BR.f.map((f, i) => `<button type="button" data-i="${i}" aria-label="Bar önü fotoğrafı ${i + 1}"><img src="${f}" alt="" loading="lazy" decoding="async"></button>`).join('');
  let gz = IS[0], gn = 0; const goster = n => { gn = (n + gz.f.length) % gz.f.length; $('gi').src = gz.f[gn]; $('gi').alt = `${gz.ad}, ${gn + 1}. fotoğraf`; $('gp').textContent = `${gz.acik}${gz.f.length > 1 ? ` (${gn + 1}/${gz.f.length})` : ''}`; press($('gk'), b => +b.dataset.i === gn); $('gk').children[gn]?.scrollIntoView({ block: 'nearest', inline: 'center' }); };
  const gez = (a, n = 0) => { gz = a; $('gn').textContent = a.ad; const tek = a.f.length < 2; $('gk').hidden = tek; document.querySelectorAll('#gal .ok').forEach(b => b.hidden = tek); $('gk').innerHTML = a.f.map((f, i) => `<button type="button" data-i="${i}" aria-label="${i + 1}. fotoğraf"><img src="${f}" alt=""></button>`).join(''); $('gal').showModal(); goster(n); };
  on('isler', b => gez(IS[b.dataset.i])); on('barg', b => gez(BR, +b.dataset.i)); on('gk', b => goster(+b.dataset.i));
  $('gal').addEventListener('click', e => { const b = e.target.closest('[data-n]'); if (b) goster(gn + +b.dataset.n); }); $('gal').addEventListener('keydown', e => { const y = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (y) goster(gn + y); });
  let dx = 0; $('gi').addEventListener('touchstart', e => dx = e.touches[0].clientX, { passive: true }); $('gi').addEventListener('touchend', e => { const f = e.changedTouches[0].clientX - dx; if (Math.abs(f) > 45) goster(gn - Math.sign(f)); }, { passive: true });

  /* ---- Referans logoları ---- */
  { const a = $('akan'), y = a.firstElementChild, k = y.firstElementChild.cloneNode(true); k.setAttribute('aria-hidden', 'true'); k.querySelectorAll('img').forEach(i => i.alt = ''); y.append(k); a.addEventListener('click', () => a.classList.toggle('dur')); }

  /* ---- Mainzu ve kataloglar ---- */
  const MZ = [['fuocco', 'Bellagio Fuocco'], ['escama', 'Escama Blu ve Bellagio Blu'], ['armoni', 'Armoni Green'], ['samui', 'Samui Green Stone'], ['anticato', 'Anticato Color'], ['bellagio', 'Bellagio Aquamarine'], ['portofino', 'Portofino ve Carino Bleu'], ['argile', 'Argile Rose'], ['bayonne', 'Bayonne Green'], ['infantas', 'Infantas Cocina'], ['alboran', 'Alboran Aqua'], ['tropic', 'Tropic White'], ['arrebato', 'Arrebato Emerald ve Tahiti'], ['bissel', 'Bissel Negro'], ['compass', 'Bali Compass Sand'], ['elios', 'Elios ve Armoni White'], ['alhaurin', 'Alhaurin Green'], ['bali', 'Bali Stones White']];
  $('serit').innerHTML = MZ.map(([k, ad]) => `<figure><img src="foto/mainzu-${k}.webp" alt="${ad} karolu mekân" loading="lazy" decoding="async"><figcaption><b>${ad}</b><a class="b s" href="${wa(`Merhaba, Mainzu ${ad} serisi için fiyat ve stok bilgisi alabilir miyim?`)}">${ic('whatsapp-logo')}Fiyat sor</a></figcaption></figure>`).join('');
  document.querySelector('.oklar').addEventListener('click', e => { const b = e.target.closest('button'); if (b) $('serit').scrollBy({ left: b.dataset.k * ($('serit').firstElementChild.offsetWidth + 16), behavior: calm.matches ? 'auto' : 'smooth' }); });
  const KT = [['ege', 'Ege Seramik genel katalog', 'https://www.csmseramik.com/wp-content/uploads/2025/11/53009738b1.pdf', 34], ['newarc', 'NewArc armatür, fiyatlı katalog 2025', 'http://www.newarc.com.tr/wp-content/uploads/2025/11/2025-Fiyatli-Katalog-Web-2.pdf', 21], ['shower', 'Shower katalog', 'https://shower.com.tr/wp-content/uploads/2025/11/Shower_06112025_WebMobile.pdf', 0], ['tile', 'Mainzu seramik 2026', 'https://www.mainzu.com/src/pdf/en/Catalogo-Creative-Ceramics-Mainzu-2026.pdf', 17], ['porselen', 'Mainzu porselen 2026', 'https://www.mainzu.com/src/pdf/en/Catalogo-Porcelain-Book-Optym-Mainzu-2026.pdf', 25]];
  $('kt').innerHTML = KT.map(([k, ad, u, mb]) => `<a href="${u}" target="_blank" rel="noopener"><span class="kp"><img src="foto/kat-${k}.webp" alt="" loading="lazy" decoding="async"></span><b>${ad}</b><small>${ic('file-pdf')}PDF${mb ? `, ${mb} MB` : ''}</small></a>`).join('');

  /* ---- Form, pencereler, menü ---- */
  $('form').addEventListener('submit', e => { e.preventDefault(); const er = !$('msg').value.trim() ? ['msg', 'Mesajınızı yazın.'] : !$('kv').checked ? ['kv', 'Devam etmek için aydınlatma metnini okuduğunuzu işaretleyin.'] : 0; $('err').textContent = er ? er[1] : ''; $('out').hidden = !!er; if (er) return $(er[0]).focus(); const t = `Merhaba${$('ad').value.trim() ? ', ben ' + $('ad').value.trim() : ''}.\nİş: ${$('is').value}\n${$('msg').value.trim()}`; $('outt').textContent = t; $('outa').href = wa(t); });
  document.addEventListener('click', async e => {
    const c = e.target.closest('[data-copy]'); if (e.target.closest('[data-kv]')) $('kvd').showModal(); if (e.target.closest('[data-x]') || e.target.tagName === 'DIALOG') e.target.closest('dialog').close();
    if (c) { const l = c.querySelector('span'), old = c.dataset.old ||= l.textContent; try { await navigator.clipboard.writeText($(c.dataset.copy).textContent); l.textContent = 'Kopyalandı'; } catch { l.textContent = 'Kopyalanamadı'; } setTimeout(() => l.textContent = old, 1800); }
    if (e.target.closest('.logo, nav a')) { ac(null); menu(false); }
  });
  $('lst').addEventListener('close', show);
  // Telefon menüsü: sağ üstten açılır; dışına dokununca, bağlantıya basınca veya Esc ile kapanır
  function menu(v) { $('menu').classList.toggle('acik', v); $('perde').hidden = !v; $('menuAc').setAttribute('aria-expanded', v); $('menuAc').setAttribute('aria-label', v ? 'Menüyü kapat' : 'Menüyü aç'); if (v) { ac(null); isaretle(); } }
  $('menuAc').addEventListener('click', () => menu($('perde').hidden)); $('perde').addEventListener('click', () => menu(false)); $('listeAc').addEventListener('click', () => menu(false));
  addEventListener('keydown', e => { if (e.key === 'Escape' && !$('perde').hidden) { menu(false); $('menuAc').focus(); } }); matchMedia('(min-width:901px)').addEventListener('change', () => menu(false));
  // Bulunulan bölüm menüde işaretlenir
  const bolum = ['ust', 'urunler', 'uygulama', 'mainzu', 'katalog', 'neden', 'hakkimizda', 'iletisim'].map(i => i === 'ust' ? $('stu') : $(i)); let bekle = 0;
  const isaretle = () => { bekle = 0; const y = innerHeight * .4, b = bolum.filter(b => b.getBoundingClientRect().top < y).pop() || bolum[0], id = b.id === 'stu' ? 'ust' : b.id; document.querySelectorAll('nav.ana a').forEach(a => a.classList.toggle('on', a.hash === '#' + id)); if (sekme && innerWidth <= 900 && $('stu').getBoundingClientRect().bottom < innerHeight * .35) ac(null); };
  addEventListener('scroll', () => { bekle ||= requestAnimationFrame(isaretle); }, { passive: true });
  // Sıradaki sahneler boşta kalınca, ötekiler düğmesine yaklaşınca hazırlanır
  $('oda').addEventListener('pointerover', e => { const b = e.target.closest('button'); if (b) sahne(sah(b.dataset.k, Object.keys(ODA[b.dataset.k].yer)[0])); });
  addEventListener('load', () => setTimeout(() => ['banyo', 'salon-zemin'].forEach(sahne), 1500));

  /* ---- Başlat; yeni sürüm yüklenirse yazılanlar geri gelir ---- */
  const FL = ['en', 'boy', 'fire', 'ara', 'fe', 'fr', 'fg', 'fm', 'ad', 'is', 'msg'];
  function start(d) {
    if (d?.st?.s) { Object.assign(st, { oda: d.st.oda, yer: d.st.yer, v: d.st.v || sah(d.st.oda, d.st.yer), fir: d.st.fir }); for (const k in d.st.s) st.s[k] = { ...d.st.s[k], ov: new Map(d.st.s[k].ov) }; FL.forEach(i => { if (d.f?.[i] != null) $(i).value = d.f[i]; }); }
    else adresten();
    ac(null); save(); sync(); paint(); show(); bak($('sw')); bak($('sw2')); ortala(); setTimeout(() => ipucu('Bir yere dokunun, oranın karosunu seçin', 4500), window.DEMO ? 5000 : 1500); scale();
    let w = innerWidth, T; const ro = new ResizeObserver(() => { clearTimeout(T); T = setTimeout(() => { paint(); if (w !== innerWidth) { w = innerWidth; scale(); show(); } }, 120); }); ro.observe(cv);
  }
  const hot = window.claude?.hot; hot?.snapshot?.(() => ({ st: { oda: st.oda, yer: st.yer, v: st.v, fir: st.fir, s: Object.fromEntries(Object.entries(st.s).map(([k, q]) => [k, { ...q, ov: [...q.ov] }])) }, f: Object.fromEntries(FL.map(i => [i, $(i).value])) }));
  hot?.ready ? hot.ready(start) : start(hot?.data);
}
