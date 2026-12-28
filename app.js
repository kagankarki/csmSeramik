{
  const { P, PAT, SC, ebat, fmt, can, defPat, draw, swatch, load, sahne } = K, $ = i => document.getElementById(i), TEL = '905373970768';
  const wa = t => `https://wa.me/${TEL}?text=${encodeURIComponent(t)}`;
  const ic = n => `<svg class="i" aria-hidden="true"><use href="#i-${n}"/></svg>`, ODA = { banyo: 'bathtub', mutfak: 'cooking-pot', bar: 'coffee' };
  // Aynı oda iki yerden denenir: duvar ve zemin ayrı Blender sahneleridir
  const YER = { zemin: 'Zemin', duvar: 'Duvar' }, zem = () => st.yer === 'zemin', sah = () => st.oda + (zem() ? '-zemin' : '');
  // Döşeme şekillerinin küçük krokileri
  const kro = d => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true" style="fill:none;stroke:currentColor;stroke-width:1.8"><path d="${d}"/></svg>`;
  const KRO = { duz: 'M2 3h20v18H2zM2 9h20M2 15h20M12 3v18', kaydir: 'M2 3h20v18H2zM2 9h20M2 15h20M12 3v6M7 9v6M17 9v6M12 15v6', dik: 'M3 2h18v20H3zM9 2v20M15 2v20M3 12h18', dikkay: 'M3 2h18v20H3zM9 2v20M15 2v20M3 12h6M9 7h6M9 17h6M15 12h6', balik: 'M2 9l10-7 10 7M2 16l10-7 10 7M2 23l10-7 10 7M12 2v21' };
  const calm = matchMedia('(prefers-reduced-motion:reduce)');
  const num = v => { const n = parseFloat(String(v).replace(',', '.')); return n > 0 && n < 1000 ? n : 0; };
  const tr = (n, d = 1) => n.toLocaleString('tr-TR', { maximumFractionDigits: d });
  const low = s => s.toLocaleLowerCase('tr');
  const DERZ = { Beyaz: '#eeeeea', Gri: '#a9adb0', Antrasit: '#3c4045', Bej: '#d8c7a8', Kobalt: '#1f49b0' };
  // Müşteriler en çok zemin için bakıyor: site zeminle ve zemine uygun bir karoyla açılır
  let st = { p: Math.max(0, P.findIndex(p => p.slug === 'antik-green')), oda: 'banyo', yer: 'zemin', pat: 'dik', derz: 'Beyaz', over: [], fir: 1 }, list = [];
  try { list = (JSON.parse(localStorage.getItem('csm-liste-2')) || []).filter(q => P[q.id]); } catch { }

  /* ---- Stüdyo ---- */
  const cv = $('cv'); let o = null, raf = 0, ov = new Map(), sekme = null, renk = '';
  const base = () => ({ oda: sah(), p: P[st.p], pat: st.pat, derz: DERZ[st.derz], over: ov });
  let sira = 0;
  async function paint(anim, org) {
    const no = ++sira, gerek = [st.p, ...new Set(ov.values())].map(i => P[i]), k = sahne(sah());
    await Promise.all([k.ok, ...gerek.map(load)]); if (no !== sira) return;
    cancelAnimationFrame(raf); raf = 0; const once = o, ayni = once && once.oda === sah();
    // Oda değişirse eski görüntü yumuşakça silinir
    if (once && !ayni && !calm.matches) { const e = K.mk(cv.width, cv.height); e.getContext('2d').drawImage(cv, 0, 0); e.className = 'eski'; cv.after(e); e.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 480, easing: 'ease' }).onfinish = () => e.remove(); }
    // Eski karolar altta kalır, yeniler üstüne yerleşir
    let prev = null; if (anim && ayni && !calm.matches && once.duvar) { prev = K.mk(once.duvar.width, once.duvar.height); prev.getContext('2d').drawImage(once.duvar, 0, 0); }
    o = { ...base(), prev, org }; if (once && ayni && !anim && once.p === o.p && once.pat === o.pat) { o.list = once.list; o.yan = once.yan; o.yanW = once.yanW; o.yanH = once.yanH; }
    if (!prev) { draw(cv, o); return; }
    const t0 = performance.now(), step = n => { o.t = Math.max(0, n - t0); if (draw(cv, o)) raf = requestAnimationFrame(step); else { raf = 0; o.t = null; o.prev = null; draw(cv, o); } }; raf = requestAnimationFrame(step);
  }
  const press = (box, f) => [...box.children].forEach(b => b.setAttribute('aria-pressed', f(b)));
  const esler = () => { const p = P[st.p]; return P.filter(q => q.id !== p.id && q.w === p.w && q.h === p.h && !q.hex === !p.hex).sort((a, b) => (b.gor === p.gor) - (a.gor === p.gor)); };
  let fircaIcin = -1;
  function sync() {
    const p = P[st.p]; if (!can(p, st.pat)) st.pat = defPat(p);
    $('now').innerHTML = `${p.ad}<span>${p.marka ? p.marka + ', ' : ''}${ebat(p)}</span>`; cv.setAttribute('aria-label', `${SC[sah()].ad} sahnesinde ${p.ad} ${ebat(p)}, ${PAT[st.pat]} döşeme, ${st.derz} derz`);
    $('v-karo').textContent = p.ad; $('v-dos').textContent = PAT[st.pat]; $('v-derz').textContent = st.derz;
    for (const k of ['sw', 'sw2']) press($(k), b => +b.dataset.i === st.p); press($('oda'), b => b.dataset.k === st.oda); press($('yer'), b => b.dataset.k === st.yer);
    $('fiy').textContent = zem() ? 'Bu zeminin fiyatını sor' : 'Bu duvarın fiyatını sor'; $('enl').textContent = zem() ? 'Zemin eni (metre)' : 'Duvar eni (metre)'; $('boyl').textContent = zem() ? 'Zemin boyu (metre)' : 'Duvar yüksekliği (metre)'; press($('pat'), b => b.dataset.k === st.pat); press($('derz'), b => b.dataset.k === st.derz); press($('fireb'), b => b.dataset.v === $('fire').value);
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
  function calc() { const p = P[st.p], m = num($('en').value) * num($('boy').value), f = 1 + $('fire').value / 100; return { m, al: Math.ceil(m * f * 10) / 10, n: Math.ceil(m * f * 1e4 / (p.w * p.h * (p.hex ? .75 : 1))) }; }
  function wallText() { const p = P[st.p], c = calc(), mixed = [...new Set(ov.values())].map(i => P[i].ad); return `Merhaba, şu seramik için fiyat ve stok bilgisi alabilir miyim?\n${p.ad}${p.marka ? ' (' + p.marka + ')' : ''}, ${ebat(p)}${mixed.length ? '\nKarışım: ' + mixed.join(', ') : ''}\nKullanım yeri: ${SC[st.oda].ad === 'Bar önü' && zem() ? 'Kafe' : SC[st.oda].ad}${zem() ? ' zemini. Bu karo zemine uygun mu?' : st.oda === 'bar' ? '' : ' duvarı'}\nDöşeme: ${PAT[st.pat]}, derz: ${st.derz}${c.m ? `\nYaklaşık ${tr(c.al)} m² (fire dâhil)` : ''}`; }
  function sum() {
    const c = calc(), p = P[st.p]; $('sum').textContent = c.m ? `${tr(c.al)} m²${p.bilinmez ? '' : `, yaklaşık ${tr(c.n, 0)} karo`}` : `${YER[st.yer]} ölçüsünü metre olarak yazın`; $('v-met').textContent = c.m ? `${tr(c.al)} m²` : 'Ölçü girin';
    $('v-mix').textContent = [...new Set(ov.values())].map(i => P[i].ad).join(', ') || 'Tek karo'; $('heroWa').href = wa(wallText());
  }
  function pick(i, org) { const same = P[i].w === P[st.p].w && P[i].h === P[st.p].h; st.p = i; if (!same) st.pat = defPat(P[i]); ov = new Map(); sync(); paint(true, org); uyar(); }
  // Küçük sırlı karolar çoğunlukla duvar içindir; müşteri yanılmasın
  const uyar = () => { const p = P[st.p]; if (zem() && (p.gor === 'Sırlı' || p.gor === 'Metro')) ipucu(UYARI); else if ($('ipucu').textContent === UYARI) $('ipucu').classList.add('yok'); }, UYARI = 'Zemine uygunluğunu mağazaya sorun';
  function yerSec(k) { if (st.yer === k) return; st.yer = k; ov = new Map(); sync(); paint(); uyar(); }

  const RENK = { 'Beyaz': '#f4f2ec', 'Bej': '#dcc9a6', 'Gri': '#a4a8ab', 'Kahve': '#8a5f3f', 'Siyah': '#23262a', 'Mavi': '#2f5fb8', 'Yeşil': '#4c8a63', 'Sarı': '#e3ab2b', 'Kırmızı': '#b23a2c', 'Karışık': 'conic-gradient(#ff3c00,#e3ab2b,#4c8a63,#2f5fb8,#ff3c00)' };
  $('renk').innerHTML = Object.entries(RENK).filter(([k]) => P.some(p => p.renk === k)).map(([k, v]) => `<button type="button" data-k="${k}" aria-label="${k}" title="${k}" aria-pressed="false"><i style="background:${v}"></i></button>`).join('');
  $('sw').innerHTML = P.map(p => `<button type="button" data-i="${p.id}">${kucuk(p)}<span>${p.ad}</span></button>`).join(''); $('sw2').innerHTML = P.map(p => `<button type="button" data-i="${p.id}">${kucuk(p)}${p.ad}</button>`).join('');
  $('oda').innerHTML = Object.keys(ODA).map(k => `<button type="button" data-k="${k}" aria-label="${SC[k].ad}">${ic(ODA[k])}<span>${SC[k].ad}</span></button>`).join('');
  $('yer').innerHTML = Object.entries(YER).map(([k, v]) => `<button type="button" data-k="${k}">${ic(k)}${v}</button>`).join('');
  $('pat').innerHTML = Object.entries(PAT).map(([k, v]) => `<button type="button" data-k="${k}">${kro(KRO[k])}${v}</button>`).join('');
  $('derz').innerHTML = Object.entries(DERZ).map(([k, v]) => `<button type="button" data-k="${k}"><i style="background:${v}"></i>${k}</button>`).join('');
  const on = (id, f) => $(id).addEventListener('click', e => { const b = e.target.closest('button'); if (b && !b.disabled) f(b); });
  on('renk', b => { renk = renk === b.dataset.k ? '' : b.dataset.k; press($('renk'), q => q.dataset.k === renk); for (const k of ['sw', 'sw2']) { [...$(k).children].forEach(q => q.hidden = !!renk && P[q.dataset.i].renk !== renk); $(k).scrollTo(0, 0); } });
  on('sw', b => pick(+b.dataset.i)); on('sw2', b => { pick(+b.dataset.i); $('sw').querySelector(`[data-i="${b.dataset.i}"]`).scrollIntoView({ block: 'nearest', inline: 'center' }); }); on('yer', b => yerSec(b.dataset.k)); on('oda', b => { st.oda = b.dataset.k; ov = new Map(); sync(); paint(); }); on('pat', b => { st.pat = b.dataset.k; ov = new Map(); sync(); paint(true); }); on('derz', b => { st.derz = b.dataset.k; sync(); paint(); });
  on('firca', b => { st.fir = +b.dataset.i; sync(); if (!ov.size) $('mix').click(); }); on('fireb', b => { $('fire').value = b.dataset.v; sync(); });
  on('ayar', b => ac(sekme === b.dataset.p ? null : b.dataset.p)); $('pk').addEventListener('click', () => { const k = sekme; ac(null); $('ayar').querySelector(`[data-p=${k}]`).focus({ preventScroll: true }); });
  $('panel').addEventListener('keydown', e => { if (e.key === 'Escape') $('pk').click(); });
  $('mix').addEventListener('click', () => { if (!o?.list) return; ov = new Map(); o.list.forEach((_, i) => Math.random() < .38 && ov.set(i, st.fir)); sync(); paint(true); });
  $('unmix').addEventListener('click', () => { ov = new Map(); sync(); paint(true); });
  cv.addEventListener('click', e => {
    if (!o?.list) return; if (st.fir < 0) return ipucu('Bu ebatta karıştıracak başka karo yok');
    const b = cv.getBoundingClientRect(), n = K.nokta(o, e.clientX - b.left, e.clientY - b.top), p = P[st.p], Q = o.Q; if (!n) return; const [x, y] = n; if (y < Q.y || y > Q.y + Q.h) return;
    const i = o.list.findIndex(q => { const c = Math.cos(-q.r), s = Math.sin(-q.r), X = x - q.x, Y = y - q.y; return Math.abs(X * c - Y * s) <= p.w / 2 + .2 && Math.abs(X * s + Y * c) <= p.h / 2 + .2; });
    if (i < 0) return; if (sekme !== 'mix') ac('mix'); ov.get(i) === st.fir ? ov.delete(i) : ov.set(i, st.fir); sum(); paint();
  });
  for (const i of ['en', 'boy']) $(i).addEventListener('input', sum);
  $('t-met').addEventListener('click', e => { const b = e.target.closest('[data-ad]'); if (!b) return; const i = $(b.dataset.ad); i.value = fmt(Math.max(.1, Math.round((num(i.value) + b.dataset.y * .1) * 10) / 10)); sum(); });
  // Öneri: renk uyumu bozulmasın diye karışım yalnız küçük sırlı karolarda yapılır
  $('sans').addEventListener('click', () => { const r = a => a[Math.random() * a.length | 0], l = P.filter(p => p.id !== st.p && p.gor !== 'Taş ve beton'); st.oda = r(Object.keys(ODA)); st.p = r(l).id; const p = P[st.p]; st.pat = r(Object.keys(PAT).filter(k => can(p, k))); st.derz = r(['Beyaz', 'Gri', 'Bej']); ov = new Map(); sync(); paint(true); ipucu(`${p.ad}, ${PAT[st.pat].toLocaleLowerCase('tr')} döşeme`); });
  $('foto').addEventListener('click', () => { if (o) cv.toBlob(b => { if (!b) return; const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `csm-${sah()}-${P[st.p].slug}.jpg`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); ipucu('Görsel indirildi'); }, 'image/jpeg', .92); });
  if (!document.fullscreenEnabled) $('tam').hidden = true; $('tam').addEventListener('click', () => document.fullscreenElement ? document.exitFullscreen() : $('stage').requestFullscreen());

  /* ---- Çizim kuyruğu: küçük resimler kareler arasına yayılır ---- */
  const q = []; let run = false; const later = f => { q.push(f); if (!run) { run = true; requestAnimationFrame(pump); } };
  function pump() { const t = performance.now(); while (q.length && performance.now() - t < 14) q.shift()(); if (q.length) requestAnimationFrame(pump); else run = false; }

  /* ---- Ürünler ---- */
  const uniq = f => [...new Set(P.map(f).filter(Boolean))], opt = (id, all, v) => $(id).innerHTML = `<option value="">${all}</option>` + v.map(a => `<option>${a}</option>`).join('');
  opt('fe', 'Tüm ebatlar', [...P].filter(p => !p.bilinmez).sort((a, b) => a.w * a.h - b.w * b.h).map(ebat).filter((v, i, a) => a.indexOf(v) === i)); opt('fr', 'Tüm renkler', uniq(p => p.renk).sort((a, b) => a.localeCompare(b, 'tr'))); opt('fg', 'Tüm görünümler', uniq(p => p.gor));
  const GOR = { 'Sırlı': 'sirli', Metro: 'metro', Desenli: 'desen', Mermer: 'mermer', 'Taş ve beton': 'tas', 'Ahşap': 'tahta', Terrazzo: 'terrazzo' };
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
    $('grid').innerHTML = f.length ? f.slice(0, lim).map(p => `<article class="it"><button class="pic" type="button" data-d="${p.id}" aria-label="${p.ad} ayrıntıları"><canvas data-c="${p.id}"></canvas></button><button class="art" type="button" data-a="${p.id}" aria-label="${p.ad}, teklif listesine ekle" aria-pressed="${list.some(q => q.id === p.id)}">${ic(list.some(q => q.id === p.id) ? 'check' : 'plus')}</button><h3>${p.ad}</h3><p>${ebat(p)}${p.marka ? ', ' + p.marka : ''}</p><div class="dns"><button class="dn" type="button" data-t="${p.id}" data-y="zemin" aria-label="${p.ad}, zeminde dene">${ic('zemin')}Zeminde</button><button class="dn" type="button" data-t="${p.id}" data-y="duvar" aria-label="${p.ad}, duvarda dene">${ic('duvar')}Duvarda</button></div></article>`).join('') : '<p class="empty">Bu filtrelerle ürün yok. Bir filtreyi kaldırın veya aradığınızı WhatsApp\'tan yazın.</p>';
    bak($('grid'));
  }
  for (const i of ['ara', 'fe', 'fr', 'fg', 'fm']) $(i).addEventListener('input', () => { lim = 12; show(); });
  $('sil').addEventListener('click', () => { for (const i of ['ara', 'fe', 'fr', 'fg', 'fm']) $(i).value = ''; lim = 12; show(); }); $('daha').addEventListener('click', () => { lim += 12; show(); });
  const goWall = (i, y) => { st.yer = y; pick(i); yukari(); };
  $('grid').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.t) goWall(+b.dataset.t, b.dataset.y); else if (b.dataset.a) { add(+b.dataset.a); isaret(b, true); } else if (b.dataset.d) detail(+b.dataset.d); });

  /* ---- Ayrıntı ---- */
  let cur = 0; function detail(i) {
    cur = i; const p = P[i]; $('dn').textContent = p.ad; $('ds').innerHTML = [['Ebat', ebat(p)], ['Marka', p.marka || 'Mağazada sorun'], ['Görünüm', p.gor], ['Renk', p.renk], ...(p.bilinmez ? [] : [['1 m² için', `${tr(1e4 / (p.w * p.h * (p.hex ? .75 : 1)))} karo`]])].map(a => `<div><dt>${a[0]}</dt><dd>${a[1]}</dd></div>`).join('');
    $('dWa').href = wa(`Merhaba, ${p.ad}${p.marka ? ' (' + p.marka + ')' : ''}, ${ebat(p)} için fiyat ve stok bilgisi alabilir miyim?`); $('dAdd').innerHTML = ic('plus') + 'Listeme ekle'; $('dlg').showModal(); swatch($('dc'), p, 240);
  }
  for (const [k, y] of [['dZem', 'zemin'], ['dTry', 'duvar']]) $(k).addEventListener('click', () => { $('dlg').close(); goWall(cur, y); }); $('dAdd').addEventListener('click', () => { add(cur); $('dAdd').innerHTML = OK; });

  /* ---- Teklif listesi ---- */
  const save = () => { $('say').textContent = list.length; try { localStorage.setItem('csm-liste-2', JSON.stringify(list)); } catch { } };
  function add(id, m = '') { const q = list.find(q => q.id === id); if (q) { if (m) q.m = m; } else list.push({ id, m }); save(); }
  const ltext = () => { $('lt').textContent = 'Merhaba, şu ürünler için fiyat ve stok bilgisi alabilir miyim?\n' + list.map(q => { const p = P[q.id]; return `• ${p.ad}${p.marka ? ' (' + p.marka + ')' : ''}, ${ebat(p)}${num(q.m) ? `, ${q.m} m²` : ''}`; }).join('\n'); $('lw').href = wa($('lt').textContent); };
  function lshow() { $('lb').innerHTML = list.length ? list.map(q => { const p = P[q.id]; return `<div class="li"><canvas data-c="${p.id}"></canvas><div><b>${p.ad}</b><small>${ebat(p)}</small></div><div><label for="m${p.id}">m²</label><input id="m${p.id}" data-m="${p.id}" inputmode="decimal"></div><button type="button" data-r="${p.id}" aria-label="${p.ad}, listeden çıkar">${ic('x')}</button></div>`; }).join('') : '<p>Listeniz boş. Ürünlerdeki artı düğmesiyle beğendiklerinizi burada toplayın.</p>'; $('la').hidden = !list.length; $('lb').querySelectorAll('input').forEach(i => i.value = list.find(q => q.id === +i.dataset.m).m); $('lb').querySelectorAll('canvas').forEach(c => swatch(c, P[c.dataset.c], 60)); ltext(); }
  $('listeAc').addEventListener('click', () => { $('lst').showModal(); lshow(); });
  $('lb').addEventListener('input', e => { list.find(q => q.id === +e.target.dataset.m).m = e.target.value.slice(0, 8); save(); ltext(); }); $('lb').addEventListener('click', e => { const r = e.target.closest('[data-r]')?.dataset.r; if (r) { list = list.filter(q => q.id !== +r); save(); lshow(); show(); } });
  $('ekle').addEventListener('click', () => { const c = calc(); add(st.p, c.m ? fmt(c.al) : ''); for (const i of new Set(ov.values())) add(i); show(); $('lst').showModal(); lshow(); });

  /* ---- Ebat sahnesi: Blender odasında gerçek ölçekli karolar ---- */
  const EB = [[7.5, 15, 'Metro karosu. Dar tezgâh aralarında ve kolon kaplamasında rahat döşenir.', 'metro-yesil'], [10, 10, 'Küçük kare. Renk karıştırmaya ve bar önlerine çok uygun, derz çizgisi boldur.', 'amber'], [10, 30, 'İnce uzun fırça karo. Dikey dizilirse tavanı yüksek gösterir.', 'verona-yesil'], [20, 20, 'Desenli karoların klasik ebadı. Motif dört karoda bir tamamlanır.', 'robinia'], [30, 60, 'Banyo duvarlarının alışılmış ebadı. Az fireyle döşenir.', 'pulpis'], [45, 45, 'Orta boy kare. Kafe ve ev zeminlerinde sık kullanılır.', 'solo'], [60, 60, 'Geniş zeminler için. Zeminin düzgün olması önemlidir.', 'onix-alavastro'], [60, 120, 'Büyük plaka. Derzi azdır, taşıma ve kesim için deneyimli usta ister.', 'antik-green']];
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
    { ad: 'Dikey yeşil banyo', img: 'banyo.jpg', oda: 'banyo', p: 'Verona Açık Yeşil', pat: 'dik' },
    { ad: 'Balıksırtı tezgâh arası', img: 'mutfak.jpg', oda: 'mutfak', p: 'Verona Sarı', pat: 'balik' },
    { ad: 'Hamam çinili lavabo', img: 'hamam.jpg', oda: 'banyo', p: 'Hamam Çini', pat: 'dik' },
    { ad: 'Yeşil mermer banyo', img: 'dus.jpg', oda: 'banyo', p: 'Antik Green', pat: 'dik' }];
  $('proj').innerHTML = PR.map((a, i) => `<button type="button" data-g="${i}"><img src="${a.img}" alt="" loading="lazy" decoding="async"><span>${a.ad}</span></button>`).join('');
  async function uygula(a) {
    st.oda = a.oda; st.yer = 'duvar'; st.p = find(a.p).id; st.pat = a.pat; ov = new Map(); sync(); await paint();
    if (a.mix && o?.list) { o.list.forEach((_, i) => { const v = Math.random() * (a.mix.length + 1) | 0; if (v) ov.set(i, find(a.mix[v - 1]).id); }); sync(); paint(); }
  }
  const yukari = () => $('stu').scrollIntoView({ block: 'start' });
  on('proj', b => { uygula(PR[b.dataset.g]); yukari(); }); $('barDene').addEventListener('click', () => { uygula({ oda: 'bar', p: 'Düz Yeşil', pat: 'dik' }); yukari(); });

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
  // Diğer odalar boşta kalınca hazırlanır
  addEventListener('load', () => setTimeout(() => [...Object.keys(ODA), 'banyo-zemin'].forEach(sahne), 1500));

  /* ---- Başlat; yeni sürüm yüklenirse yazılanlar geri gelir ---- */
  const FL = ['en', 'boy', 'fire', 'ara', 'fe', 'fr', 'fg', 'fm', 'ad', 'is', 'msg'];
  function start(d) {
    if (d?.st && P[d.st.p]) { st = { yer: 'duvar', ...d.st }; ov = new Map(d.st.over); FL.forEach(i => { if (d.f?.[i] != null) $(i).value = d.f[i]; }); }
    ac(null); save(); sync(); paint(); show(); bak($('sw')); bak($('sw2')); { const s = $('sw'), b = s.querySelector('[aria-pressed=true]'); if (b) s.scrollLeft = b.offsetLeft - s.offsetLeft - (s.clientWidth - b.offsetWidth) / 2; } setTimeout(() => ipucu('Karolara dokunun, tek tek değiştirin', 4500), window.DEMO ? 5000 : 1500); scale();
    let w = innerWidth, T; const ro = new ResizeObserver(() => { clearTimeout(T); T = setTimeout(() => { paint(); if (w !== innerWidth) { w = innerWidth; scale(); show(); } }, 120); }); ro.observe(cv);
  }
  const hot = window.claude?.hot; hot?.snapshot?.(() => ({ st: { ...st, over: [...ov] }, f: Object.fromEntries(FL.map(i => [i, $(i).value])) }));
  hot?.ready ? hot.ready(start) : start(hot?.data);
}
