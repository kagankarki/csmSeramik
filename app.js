{
  const { P, PAT, SC, ebat, fmt, can, defPat, draw, swatch, load } = K, $ = i => document.getElementById(i), TEL = '905373970768';
  const wa = t => `https://wa.me/${TEL}?text=${encodeURIComponent(t)}`;
  const ic = n => `<svg class="i" aria-hidden="true"><use href="#i-${n}"/></svg>`, ODA = { banyo: 'bathtub', mutfak: 'cooking-pot', bar: 'coffee' };
  // Döşeme şekillerinin küçük krokileri
  const kro = d => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true" style="fill:none;stroke:currentColor;stroke-width:1.8"><path d="${d}"/></svg>`;
  const KRO = { duz: 'M2 3h20v18H2zM2 9h20M2 15h20M12 3v18', kaydir: 'M2 3h20v18H2zM2 9h20M2 15h20M12 3v6M7 9v6M17 9v6M12 15v6', dik: 'M3 2h18v20H3zM9 2v20M15 2v20M3 12h18', dikkay: 'M3 2h18v20H3zM9 2v20M15 2v20M3 12h6M9 7h6M9 17h6M15 12h6', balik: 'M2 9l10-7 10 7M2 16l10-7 10 7M2 23l10-7 10 7M12 2v21' };
  const calm = matchMedia('(prefers-reduced-motion:reduce)');
  const num = v => { const n = parseFloat(String(v).replace(',', '.')); return n > 0 && n < 1000 ? n : 0; };
  const tr = (n, d = 1) => n.toLocaleString('tr-TR', { maximumFractionDigits: d });
  const low = s => s.toLocaleLowerCase('tr');
  const DERZ = { Beyaz: '#eeeeea', Gri: '#a9adb0', Antrasit: '#3c4045', Bej: '#d8c7a8', Kobalt: '#1f49b0' };
  let st = { p: 0, oda: 'banyo', pat: 'dik', derz: 'Beyaz', over: [], fir: 1 }, list = [];
  try { list = (JSON.parse(localStorage.getItem('csm-liste-2')) || []).filter(q => P[q.id]); } catch { }

  /* ---- Duvar ---- */
  const cv = $('cv'); let o = null, raf = 0, ov = new Map();
  const base = () => ({ oda: st.oda, p: P[st.p], pat: st.pat, derz: DERZ[st.derz], over: ov });
  let sira = 0;
  async function paint(anim, org) {
    const no = ++sira, gerek = [st.p, ...new Set(ov.values())].map(i => P[i]);
    if (!o) draw(cv, o = base());
    await Promise.all(gerek.map(load)); if (no !== sira) return;
    cancelAnimationFrame(raf); let prev = null;
    // Zemin ve eski karolar altta kalır, yeniler üstüne yerleşir
    if (anim && !calm.matches && o) { prev = K.mk(cv.width, cv.height); const q = prev.getContext('2d'); q.drawImage(cv, 0, 0); }
    o = { ...base(), prev, org }; if (!prev) { draw(cv, o); return; }
    const t0 = performance.now(), step = n => { o.t = n - t0; if (draw(cv, o)) raf = requestAnimationFrame(step); else { o.t = null; o.prev = null; draw(cv, o); } }; raf = requestAnimationFrame(step);
  }
  const press = (box, f) => [...box.children].forEach(b => b.setAttribute('aria-pressed', f(b)));
  function sync() {
    const p = P[st.p]; if (!can(p, st.pat)) st.pat = defPat(p);
    $('now').innerHTML = `${p.ad} <span>${p.marka ? p.marka + ', ' : ''}${ebat(p)}</span>`; cv.setAttribute('aria-label', `${SC[st.oda].ad} sahnesinde ${p.ad} ${ebat(p)}, ${PAT[st.pat]} döşeme, ${st.derz} derz`);
    press($('sw'), b => +b.dataset.i === st.p); press($('oda'), b => b.dataset.k === st.oda); press($('pat'), b => b.dataset.k === st.pat); press($('derz'), b => b.dataset.k === st.derz);
    [...$('pat').children].forEach(b => b.disabled = !can(p, b.dataset.k));
    const es = P.filter(q => q.id !== p.id && q.w === p.w && q.h === p.h); if (!es.some(q => q.id === st.fir)) st.fir = es[0]?.id ?? -1;
    $('firca').innerHTML = es.length ? es.map(q => `<option value="${q.id}">${q.ad}</option>`).join('') : '<option value="-1">Bu ebatta başka karo yok</option>'; $('firca').value = st.fir; $('firca').disabled = $('mix').disabled = $('unmix').disabled = !es.length;
    $('mixh').textContent = es.length ? 'Tek tek değiştirmek için resimdeki karolara dokunun.' : 'Karıştırmak için 10 × 10 veya 10 × 30 gibi bir ebat seçin.'; sum();
  }
  function calc() { const p = P[st.p], m = num($('en').value) * num($('boy').value), f = 1 + $('fire').value / 100; return { m, al: Math.ceil(m * f * 10) / 10, n: Math.ceil(m * f * 1e4 / (p.w * p.h * (p.hex ? .75 : 1))) }; }
  function wallText() { const p = P[st.p], c = calc(), mixed = [...new Set(ov.values())].map(i => P[i].ad); return `Merhaba, şu seramik için fiyat ve stok bilgisi alabilir miyim?\n${p.ad}${p.marka ? ' (' + p.marka + ')' : ''}, ${ebat(p)}${mixed.length ? '\nKarışım: ' + mixed.join(', ') : ''}\nDöşeme: ${PAT[st.pat]}, derz: ${st.derz}${c.m ? `\nYaklaşık ${tr(c.al)} m² (fire dâhil)` : ''}`; }
  function sum() { const c = calc(), p = P[st.p]; $('sum').textContent = c.m ? `${tr(c.al)} m² alın${p.bilinmez ? '' : `, yaklaşık ${tr(c.n, 0)} karo`}` : 'En ve yüksekliği metre olarak yazın'; $('heroWa').href = wa(wallText()); }
  function pick(i, org) { const same = P[i].w === P[st.p].w && P[i].h === P[st.p].h; st.p = i; if (!same) st.pat = defPat(P[i]); ov = new Map(); sync(); paint(true, org); }

  $('sw').innerHTML = P.map(p => `<button type="button" data-i="${p.id}"><canvas></canvas>${p.ad}</button>`).join('');
  $('oda').innerHTML = Object.entries(SC).map(([k, v]) => `<button type="button" data-k="${k}">${ic(ODA[k])}${v.ad}</button>`).join('');
  $('pat').innerHTML = Object.entries(PAT).map(([k, v]) => `<button type="button" data-k="${k}">${kro(KRO[k])}${v}</button>`).join('');
  $('derz').innerHTML = Object.entries(DERZ).map(([k, v]) => `<button type="button" data-k="${k}" aria-label="${k}" title="${k}" style="background:${v}"></button>`).join('');
  const on = (id, f) => $(id).addEventListener('click', e => { const b = e.target.closest('button'); if (b && !b.disabled) f(b); });
  on('sw', b => pick(+b.dataset.i)); on('oda', b => { st.oda = b.dataset.k; ov = new Map(); sync(); paint(); }); on('pat', b => { st.pat = b.dataset.k; ov = new Map(); sync(); paint(true); }); on('derz', b => { st.derz = b.dataset.k; sync(); paint(); });
  $('firca').addEventListener('change', e => st.fir = +e.target.value);
  $('mix').addEventListener('click', () => { ov = new Map(); o.list.forEach((_, i) => Math.random() < .38 && ov.set(i, st.fir)); sync(); paint(true); });
  $('unmix').addEventListener('click', () => { ov = new Map(); sync(); paint(true); });
  cv.addEventListener('click', e => {
    if (st.fir < 0 || !o?.list) return; const b = cv.getBoundingClientRect(), x = (e.clientX - b.left - b.width / 2) / o.S, y = (e.clientY - b.top) / o.S, p = P[st.p], Q = SC[st.oda].reg(o.V); if (y < Q.y || y > Q.y + Q.h) return;
    const i = o.list.findIndex(q => { const c = Math.cos(-q.r), s = Math.sin(-q.r), X = x - q.x, Y = y - q.y; return Math.abs(X * c - Y * s) <= p.w / 2 + .2 && Math.abs(X * s + Y * c) <= p.h / 2 + .2; });
    if (i < 0) return; ov.get(i) === st.fir ? ov.delete(i) : ov.set(i, st.fir); sum(); paint();
  });
  for (const i of ['en', 'boy', 'fire']) $(i).addEventListener('input', sum);

  /* ---- Çizim kuyruğu: küçük resimler kareler arasına yayılır ---- */
  const q = []; let run = false; const later = f => { q.push(f); if (!run) { run = true; requestAnimationFrame(pump); } };
  function pump() { const t = performance.now(); while (q.length && performance.now() - t < 14) q.shift()(); if (q.length) requestAnimationFrame(pump); else run = false; }

  /* ---- Ürünler ---- */
  const uniq = f => [...new Set(P.map(f).filter(Boolean))], opt = (id, all, v) => $(id).innerHTML = `<option value="">${all}</option>` + v.map(a => `<option>${a}</option>`).join('');
  opt('fe', 'Tüm ebatlar', [...P].filter(p => !p.bilinmez).sort((a, b) => a.w * a.h - b.w * b.h).map(ebat).filter((v, i, a) => a.indexOf(v) === i)); opt('fr', 'Tüm renkler', uniq(p => p.renk).sort((a, b) => a.localeCompare(b, 'tr'))); opt('fg', 'Tüm görünümler', uniq(p => p.gor)); opt('fm', 'Tüm markalar', uniq(p => p.marka).sort((a, b) => a.localeCompare(b, 'tr')));
  const OK = ic('check') + 'Listede'; let lim = 12;
  function show() {
    const t = low($('ara').value.trim()), [e, r, g, m] = ['fe', 'fr', 'fg', 'fm'].map(i => $(i).value);
    const f = P.filter(p => (!e || ebat(p) === e) && (!r || p.renk === r) && (!g || p.gor === g) && (!m || p.marka === m) && t.split(/\s+/).every(w => low(`${p.ad} ${p.marka} ${ebat(p)} ${p.w}x${p.h} ${p.renk} ${p.gor}`).includes(w)));
    $('cnt').textContent = `${f.length} ürün`; $('sil').hidden = !(t || e || r || g || m); $('daha').hidden = f.length <= lim;
    $('grid').innerHTML = f.length ? f.slice(0, lim).map(p => `<article class="it"><button class="pic" type="button" data-d="${p.id}" aria-label="${p.ad} ayrıntıları"><canvas data-c="${p.id}"></canvas></button><h3>${p.ad}</h3><p>${ebat(p)}${p.marka ? ', ' + p.marka : ''}</p><div class="row"><button class="b s" type="button" data-t="${p.id}">${ic('paint-roller')}Duvarda dene</button><button class="b s" type="button" data-a="${p.id}">${list.some(q => q.id === p.id) ? OK : ic('plus') + 'Listeye ekle'}</button></div></article>`).join('') : '<p class="empty">Bu filtrelerle ürün yok. Bir filtreyi kaldırın veya aradığınızı WhatsApp\'tan yazın.</p>';
    $('grid').querySelectorAll('canvas').forEach(c => later(() => c.isConnected && swatch(c, P[c.dataset.c])));
  }
  for (const i of ['ara', 'fe', 'fr', 'fg', 'fm']) $(i).addEventListener('input', () => { lim = 12; show(); });
  $('sil').addEventListener('click', () => { for (const i of ['ara', 'fe', 'fr', 'fg', 'fm']) $(i).value = ''; lim = 12; show(); }); $('daha').addEventListener('click', () => { lim += 12; show(); });
  const goWall = i => { pick(i); $('ust').scrollIntoView(); };
  $('grid').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.t) goWall(+b.dataset.t); else if (b.dataset.a) { add(+b.dataset.a); b.innerHTML = OK; } else if (b.dataset.d) detail(+b.dataset.d); });

  /* ---- Ayrıntı ---- */
  let cur = 0; function detail(i) {
    cur = i; const p = P[i]; $('dn').textContent = p.ad; $('ds').innerHTML = [['Ebat', ebat(p)], ['Marka', p.marka || 'Mağazada sorun'], ['Görünüm', p.gor], ['Renk', p.renk], ...(p.bilinmez ? [] : [['1 m² için', `${tr(1e4 / (p.w * p.h * (p.hex ? .75 : 1)))} karo`]])].map(a => `<div><dt>${a[0]}</dt><dd>${a[1]}</dd></div>`).join('');
    $('dWa').href = wa(`Merhaba, ${p.ad}${p.marka ? ' (' + p.marka + ')' : ''}, ${ebat(p)} için fiyat ve stok bilgisi alabilir miyim?`); $('dAdd').innerHTML = ic('plus') + 'Listeme ekle'; $('dlg').showModal(); swatch($('dc'), p, 240);
  }
  $('dTry').addEventListener('click', () => { $('dlg').close(); goWall(cur); }); $('dAdd').addEventListener('click', () => { add(cur); $('dAdd').innerHTML = OK; });

  /* ---- Teklif listesi ---- */
  const save = () => { $('say').textContent = list.length; try { localStorage.setItem('csm-liste-2', JSON.stringify(list)); } catch { } };
  function add(id, m = '') { const q = list.find(q => q.id === id); if (q) { if (m) q.m = m; } else list.push({ id, m }); save(); }
  const ltext = () => { $('lt').textContent = 'Merhaba, şu ürünler için fiyat ve stok bilgisi alabilir miyim?\n' + list.map(q => { const p = P[q.id]; return `• ${p.ad}${p.marka ? ' (' + p.marka + ')' : ''}, ${ebat(p)}${num(q.m) ? `, ${q.m} m²` : ''}`; }).join('\n'); $('lw').href = wa($('lt').textContent); };
  function lshow() { $('lb').innerHTML = list.length ? list.map(q => { const p = P[q.id]; return `<div class="li"><canvas data-c="${p.id}"></canvas><div><b>${p.ad}</b><small>${ebat(p)}</small></div><div><label for="m${p.id}">m²</label><input id="m${p.id}" data-m="${p.id}" inputmode="decimal"></div><button class="b s" type="button" data-r="${p.id}">Çıkar</button></div>`; }).join('') : '<p>Listeniz boş. Ürünlerdeki "Listeye ekle" düğmesiyle beğendiklerinizi burada toplayın.</p>'; $('la').hidden = !list.length; $('la').style.display = list.length ? '' : 'none'; $('lb').querySelectorAll('input').forEach(i => i.value = list.find(q => q.id === +i.dataset.m).m); $('lb').querySelectorAll('canvas').forEach(c => swatch(c, P[c.dataset.c], 60)); ltext(); }
  $('listeAc').addEventListener('click', () => { $('lst').showModal(); lshow(); });
  $('lb').addEventListener('input', e => { list.find(q => q.id === +e.target.dataset.m).m = e.target.value.slice(0, 8); save(); ltext(); }); $('lb').addEventListener('click', e => { const r = e.target.closest('[data-r]')?.dataset.r; if (r) { list = list.filter(q => q.id !== +r); save(); lshow(); show(); } });
  $('ekle').addEventListener('click', () => { const c = calc(); add(st.p, c.m ? fmt(c.al) : ''); for (const i of new Set(ov.values())) add(i); show(); $('lst').showModal(); lshow(); });

  /* ---- Ebat cetveli ---- */
  const EB = [[7.5, 15, 'Metro karosu. Dar tezgâh aralarında ve kolon kaplamasında rahat döşenir.'], [10, 10, 'Küçük kare. Renk karıştırmaya ve bar önlerine çok uygun, derz çizgisi boldur.'], [10, 30, 'İnce uzun fırça karo. Dikey dizilirse tavanı yüksek gösterir.'], [20, 20, 'Desenli karoların klasik ebadı. Motif dört karoda bir tamamlanır.'], [30, 60, 'Banyo duvarlarının alışılmış ebadı. Az fireyle döşenir.'], [45, 45, 'Orta boy kare. Kafe ve ev zeminlerinde sık kullanılır.'], [60, 60, 'Geniş zeminler için. Zeminin düzgün olması önemlidir.'], [60, 120, 'Büyük plaka. Derzi azdır, taşıma ve kesim için deneyimli usta ister.']];
  let eb = 7; function scale() {
    const s = $('olcek'), W = s.clientWidth, H = s.clientHeight, small = W < 640, sz = small ? [EB[eb]] : EB, k = Math.min((H - 34) / 212, W / (small ? 230 : 560)), y = H - 28; let x = 0, h = '';
    const tot = 90 + 62 + sz.reduce((a, e) => a + e[0] + (small ? 20 : 24), 0); x = Math.max(0, (W / k - tot) / 2);
    const X = v => (v * k).toFixed(1), Y = v => (y - v * k).toFixed(1), tx = (a, t, b) => `<text x="${X(a)}" y="${y + 20}" text-anchor="middle" font-size="14" font-weight="${b ? 700 : 400}" fill="#fff">${t}</text>`;
    h += `<rect x="${X(x)}" y="${Y(210)}" width="${X(82)}" height="${X(210)}" fill="#c3e8eb"/><rect x="${X(x + 5)}" y="${Y(205)}" width="${X(72)}" height="${X(205)}" fill="#27a5b4"/><rect x="${X(x + 15)}" y="${Y(192)}" width="${X(52)}" height="${X(80)}" fill="#1f8e9c"/><rect x="${X(x + 15)}" y="${Y(100)}" width="${X(52)}" height="${X(84)}" fill="#1f8e9c"/><circle cx="${X(x + 70)}" cy="${Y(100)}" r="${X(2.6)}" fill="#f4d58a"/>` + tx(x + 41, '210 cm'); x += 90;
    const c = x + 25; h += `<g><circle cx="${X(c)}" cy="${Y(158)}" r="${X(11)}" fill="#f3c9a5"/><path d="M${X(c - 12)} ${Y(159)}a${X(12)} ${X(12)} 0 0 1 ${X(24)} 0q${X(-9)} ${X(-7)} ${X(-24)} 0" fill="#2a1a14"/><path d="M${X(c - 11)} ${Y(82)}L${X(c - 10)} ${Y(3)}h${X(8)}L${X(c)} ${Y(74)}L${X(c + 2)} ${Y(3)}h${X(8)}L${X(c + 11)} ${Y(82)}z" fill="#0b1c4a"/><path d="M${X(c - 19)} ${Y(138)}q${X(19)} ${X(-10)} ${X(38)} 0L${X(c + 21)} ${Y(84)}h${X(-7)}L${X(c + 12)} ${Y(78)}h${X(-24)}L${X(c - 14)} ${Y(84)}h${X(-7)}z" fill="#ef5f42"/></g>` + tx(c, '170 cm'); x += 58;
    const cs = ['#fff', '#ffb9a8', '#fff', '#a9dfe5', '#fff', '#c9d6fb', '#fff', '#ffd9a0']; sz.forEach(e => { const i = EB.indexOf(e), a = i === eb; h += `<g data-e="${i}" style="cursor:pointer"><rect x="${X(x)}" y="${Y(e[1])}" width="${X(e[0])}" height="${X(e[1])}" fill="${a ? '#ef5f42' : cs[i]}"/><rect x="${X(x)}" y="${Y(e[1])}" width="${X(e[0])}" height="${X(e[1])}" fill="none" stroke="#0b1c4a" stroke-opacity=".3"/></g>` + (small || e[0] * k + 24 * k > 62 || a ? tx(x + e[0] / 2, `${fmt(e[0])} × ${fmt(e[1])}`, a) : ''); x += e[0] + 24; });
    s.innerHTML = `<line x1="0" x2="${W}" y1="${y}" y2="${y}" stroke="#fff" stroke-opacity=".6"/>` + h; $('ebt').textContent = EB[eb][2]; press($('ebs'), b => +b.dataset.e === eb);
  }
  $('ebs').innerHTML = EB.map((e, i) => `<button type="button" data-e="${i}">${fmt(e[0])} × ${fmt(e[1])}</button>`).join(''); on('ebs', b => { eb = +b.dataset.e; scale(); }); $('olcek').addEventListener('click', e => { const g = e.target.closest('[data-e]'); if (g) { eb = +g.dataset.e; scale(); } });

  /* ---- Uygulamalar, rehber ---- */
  const find = n => P.find(p => p.ad === n), PR = [
    { ad: 'Renkli bar önü', alt: 'Kırmızı, sarı, bej ve lacivert karolarla döşenmiş kafe tezgâhı', img: 'bar.jpg', w: 1760, h: 760, acik: 'Vitra Retromix, 10 × 10 cm, dört renk karışık', oda: 'bar', p: 'Retromix Lava Kırmızı', pat: 'duz', mix: ['Retromix Amber Sarı', 'Retromix Kil Bej', 'Retromix Safir Mavi'] },
    { ad: 'Dikey yeşil banyo', alt: 'Açık yeşil dikey karolu banyoda küvet ve ahşap tabure', img: 'banyo.jpg', w: 1200, h: 900, acik: 'Verona Açık Yeşil, 10 × 30 cm', oda: 'banyo', p: 'Verona Açık Yeşil', pat: 'dik' },
    { ad: 'Balıksırtı tezgâh arası', alt: 'Sarı balıksırtı karolu, mavi dolaplı mutfak', img: 'mutfak.jpg', w: 1200, h: 900, acik: 'Verona Sarı, 10 × 30 cm', oda: 'mutfak', p: 'Verona Sarı', pat: 'balik' },
    { ad: 'Hamam çinili lavabo', alt: 'Lale desenli çini duvar önünde mermer kurna', img: 'hamam.jpg', w: 1200, h: 900, acik: 'Hamam Çini ve Nube', oda: 'banyo', p: 'Hamam Çini', pat: 'dik' },
    { ad: 'Yeşil mermer duş', alt: 'Yeşil mermer görünümlü plakalarla kaplı duş ve cam bölme', img: 'dus.jpg', w: 1200, h: 900, acik: 'Decovita Antik Green, 60 × 120 cm', oda: 'banyo', p: 'Antik Green', pat: 'dik' }];
  $('proj').innerHTML = PR.map((a, i) => `<figure><img src="${a.img}" width="${a.w}" height="${a.h}" alt="${a.alt}" loading="lazy" decoding="async"><figcaption><div><b>${a.ad}</b>${a.acik}</div><button class="b s" type="button" data-g="${i}">${ic('paint-roller')}Duvarda dene</button></figcaption></figure>`).join('');
  $('proj').addEventListener('click', e => {
    const b = e.target.closest('[data-g]'); if (!b) return; const a = PR[b.dataset.g]; st.oda = a.oda; pick(find(a.p).id); st.pat = a.pat; sync(); paint();
    if (a.mix) { o.list.forEach((_, i) => { const v = Math.random() * 4 | 0; if (v) ov.set(i, find(a.mix[v - 1]).id); }); sync(); paint(); }
    $('ust').scrollIntoView();
  });
  const TIP = [['En az beş mağaza gezin', 'Modeli beğenmek zaman alır. Karoyu elinize alın, gün ışığında bakın.'], ['Mağazanın Google yorumlarını okuyun', 'Yorumları kötü olan yerden uzak durun.'], ['Ustanın ısrarla götürdüğü mağazaya dikkat edin', 'Bazı ustalar komisyon alır. Dürüst çalışanlar da çoktur, siz yine de fiyat karşılaştırın.'], ['Toplam fiyatı sorun', 'Sadece seramik fiyatına takılmayın. Yapıştırıcı, derz ve diğer sarf malzemeleriyle çıkan tutar önemlidir.'], ['Kaliteyi hem alırken hem teslimatta kontrol edin', 'Kutunun üzerinde birinci kalite, end veya defolu yazar.']];
  $('tips').innerHTML = TIP.map((t, i) => `<li><input type="checkbox" id="tip${i}"><label for="tip${i}">${t[0]}</label><p>${t[1]}</p></li>`).join('');
  const drawKal = () => document.querySelectorAll('.kal canvas').forEach(c => later(async () => { const k = +c.dataset.k, p = find('Metro Yeşil'); const ton = [p, { ...p, id: 900, ton: 'rgba(0,25,45,.38)' }, { ...p, id: 901, ton: 'rgba(255,255,255,.34)' }]; await swatch(c, p, 90, 'kaydir', '#f2f2ee', i => k === 2 ? ton[[0, 1, 0, 2, 0, 0, 1, 2][i * 5 % 8]] : p); const x = c.getContext('2d'), S = c.width / 90, H = c.height / S; if (k === 3) { x.strokeStyle = '#1d3f44'; x.lineWidth = .35; x.beginPath(); [[20, 12], [23, 14], [24, 17], [28, 18]].forEach(a => x.lineTo(...a)); x.stroke(); x.fillStyle = '#e8dccb'; x.beginPath(); [[58, 23.2], [63, 23.2], [61, 25.4], [58, 26]].forEach(a => x.lineTo(...a)); x.fill(); x.fillStyle = '#d9eceb'; for (const a of [[40, 5], [42, 6.4], [72, 20]]) { x.beginPath(); x.arc(a[0], a[1], .55, 0, 7); x.fill(); } } }));

  /* ---- Form, pencereler, menü ---- */
  $('form').addEventListener('submit', e => { e.preventDefault(); const er = !$('msg').value.trim() ? ['msg', 'Mesajınızı yazın.'] : !$('kv').checked ? ['kv', 'Devam etmek için aydınlatma metnini okuduğunuzu işaretleyin.'] : 0; $('err').textContent = er ? er[1] : ''; $('out').hidden = !!er; if (er) return $(er[0]).focus(); const t = `Merhaba${$('ad').value.trim() ? ', ben ' + $('ad').value.trim() : ''}.\nİş: ${$('is').value}\n${$('msg').value.trim()}`; $('outt').textContent = t; $('outa').href = wa(t); });
  document.addEventListener('click', async e => {
    const c = e.target.closest('[data-copy]'); if (e.target.closest('[data-kv]')) $('kvd').showModal(); if (e.target.closest('[data-x]') || e.target.tagName === 'DIALOG') e.target.closest('dialog').close();
    if (c) { const l = c.querySelector('span'), old = c.dataset.old ||= l.textContent; try { await navigator.clipboard.writeText($(c.dataset.copy).textContent); l.textContent = 'Kopyalandı'; } catch { l.textContent = 'Kopyalanamadı'; } setTimeout(() => l.textContent = old, 1800); }
    if (e.target.closest('#menu')) { const v = $('nav').classList.toggle('on'); $('menu').setAttribute('aria-expanded', v); } else if (e.target.closest('nav a')) { $('nav').classList.remove('on'); $('menu').setAttribute('aria-expanded', false); }
  });
  $('lst').addEventListener('close', show);

  /* ---- Başlat; yeni sürüm yüklenirse yazılanlar geri gelir ---- */
  const FL = ['en', 'boy', 'fire', 'ara', 'fe', 'fr', 'fg', 'fm', 'ad', 'is', 'msg'];
  function start(d) {
    if (d?.st && P[d.st.p]) { st = d.st; ov = new Map(d.st.over); FL.forEach(i => { if (d.f?.[i] != null) $(i).value = d.f[i]; }); }
    save(); sync(); paint(); show(); drawKal(); scale(); $('sw').querySelectorAll('canvas').forEach((c, i) => later(() => swatch(c, P[i], 62)));
    let w = innerWidth, T; const ro = new ResizeObserver(() => { clearTimeout(T); T = setTimeout(() => { if (!raf || o) paint(); if (w !== innerWidth) { w = innerWidth; scale(); drawKal(); show(); } }, 120); }); ro.observe(cv);
  }
  const hot = window.claude?.hot; hot?.snapshot?.(() => ({ st: { ...st, over: [...ov] }, f: Object.fromEntries(FL.map(i => [i, $(i).value])) }));
  hot?.ready ? hot.ready(start) : start(hot?.data);
}
