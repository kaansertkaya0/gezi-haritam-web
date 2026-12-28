// Poz rehberi: 100 şehrin çekim yerleri, poz çizgileri ve çizgiye girince kendiliğinden çeken kamera.
// Metinler L('Türkçe', 'English') ile yazılır; dosya iki dilde ortaktır. Veri poz/ klasöründe, açıldıkça iner ve telefonda kalır.
const Poz = (() => {
  let Y; const L = (a, b) => DIL === 'en' ? b : a, el = (...a) => Y.el(...a), p = (...a) => Y.p(...a), h2 = t => Y.h2(t), btn = (...a) => Y.btn(...a);
  const KIM = [['kadin', L('Kadın', 'Woman'), 1], ['erkek', L('Erkek', 'Man'), 1], ['cocuk', L('Çocuk', 'Child'), 1], ['cift', L('Çift', 'Couple'), 2], ['aile', L('Aile', 'Family'), 3], ['arkadas', L('Arkadaşlar', 'Friends'), 2], ['buyuk', L('Büyükler', 'Seniors'), 1]];
  const TIP = { kule: L('Kule ve anıt', 'Tower or monument'), cephe: L('Tarihî yapı', 'Historic building'), icmekan: L('İç mekân', 'Indoors'), meydan: L('Meydan', 'Square'), sokak: L('Sokak', 'Street'), merdiven: L('Merdiven', 'Steps'), manzara: L('Manzara', 'Viewpoint'), kopru: L('Köprü', 'Bridge'), su: L('Su kenarı', 'Waterside'), plaj: L('Plaj', 'Beach'), park: L('Park ve bahçe', 'Park or garden'), kalinti: L('Antik kalıntı', 'Ruins'), heykel: L('Heykel', 'Sculpture'), eglence: L('Eğlence', 'Theme park'), doga: L('Doğa', 'Nature') };
  const say = n => n.toLocaleString(YEREL), sade = s => Y.sade(s), al = {};
  const json = u => al[u] ||= fetch('poz/' + u).then(r => { if (!r.ok) throw Error('HTTP ' + r.status); return r.json(); }).catch(e => { delete al[u]; throw e; });
  const S = () => json('sehirler.json'), K = () => json('pozlar.json').then(l => (l.by ||= Object.fromEntries(l.map(x => [x.id, x])), l));
  const kim = () => Y.oku('pozkim', 'kadin'), ad = x => DIL === 'en' ? x.en : x.tr;

  // ---- Siluet: 17 noktalı iskeletten gövde çizgisi ----
  // k: [[x,y]*17], birim gövde boyu (omuz ortası ile kalça ortası).
  const orta = (a, b, t = .5) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], ara = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  function olcek(k) { const g = ara(orta(k[5], k[6]), orta(k[11], k[12])), l = [g, ara(k[11], k[13]) * 1.12, ara(k[12], k[14]) * 1.12, ara(k[13], k[15]) * 1.15, ara(k[14], k[16]) * 1.15, ara(k[5], k[7]) * 1.6, ara(k[6], k[8]) * 1.6].sort((a, b) => b - a); return (l[1] + l[2]) / 2; }
  function parcalar(k, tur) {
    const u = olcek(k), o = orta(k[5], k[6]), h = orta(k[11], k[12]), kulak = orta(k[3], k[4]), goz = orta(k[1], k[2]), bas = [(kulak[0] * 2 + goz[0]) / 3, (kulak[1] * 2 + goz[1]) / 3 - .02 * u], c = tur === 'cocuk' ? 1.32 : 1, kd = tur === 'kadin', d = [], e = .98;
    const R = { ust: kd ? .088 : .102, dir: .07, bil: .055, el: .066, but: kd ? .15 : .148, diz: .102, ayak: .066, omuz: kd ? .08 : .1, kal: kd ? .14 : .122 };
    const kap = (a, b, r, s) => d.push([a, b, r * u * e, s * u * e]);
    const son = (a, b, m) => { const q = ara(a, b) || 1; return [b[0] + (b[0] - a[0]) / q * m * u, b[1] + (b[1] - a[1]) / q * m * u]; };
    for (const [a, b, w] of [[5, 7, 9], [6, 8, 10]]) { kap(k[a], k[b], R.ust, R.dir); kap(k[b], k[w], R.dir, R.bil); kap(k[w], son(k[b], k[w], .15), R.el, R.el * .8); }
    for (const [a, b, w] of [[11, 13, 15], [12, 14, 16]]) {
      kap(k[a], k[b], R.but, R.diz); kap(k[b], k[w], R.diz, R.ayak);
      const x = k[w][0] - k[b][0], y = k[w][1] - k[b][1], q = Math.hypot(x, y) || 1, yon = Math.abs(goz[0] - kulak[0]) > .07 * u ? Math.sign(goz[0] - kulak[0]) : Math.sign(k[w][0] - h[0]) * .55, dik = Math.max(0, y / q); // ayak baldıra dik, bakılan yöne
      kap(k[w], [k[w][0] + (dik * .2 * yon + x / q * .06) * u, k[w][1] + (y / q * .08 + (1 - dik) * -.05) * u], R.ayak, R.ayak * .85);
    }
    const bel = orta(o, h, .62), g = Math.max(ara(k[5], k[6]) / 2, .1 * u), kg = Math.max(ara(k[11], k[12]) / 2, .06 * u), v = ara(o, h) || 1, nx = -(h[1] - o[1]) / v, ny = (h[0] - o[0]) / v, bg = Math.min(g, kg * 1.15) * (kd ? .72 : .9);
    d.push({ p: [k[5], k[6], [bel[0] - nx * bg * Math.sign((k[5][0] - k[6][0]) * nx + (k[5][1] - k[6][1]) * ny || 1), bel[1] - ny * bg * Math.sign((k[5][0] - k[6][0]) * nx + (k[5][1] - k[6][1]) * ny || 1)], k[12], k[11], [bel[0] + nx * bg * Math.sign((k[5][0] - k[6][0]) * nx + (k[5][1] - k[6][1]) * ny || 1), bel[1] + ny * bg * Math.sign((k[5][0] - k[6][0]) * nx + (k[5][1] - k[6][1]) * ny || 1)]], r: R.omuz * u * .92 });
    const by = Math.atan2(bas[0] - o[0], o[1] - bas[1]) * .7, yanda = Math.abs(goz[0] - kulak[0]) > .1 * u; kap(orta(o, bas, .1), bas, kd ? .085 : .1, kd ? .085 : .1);
    const boyun = orta(o, bas, .5), bn = (kd ? .08 : .1) * u; d.push({ p: [k[5], [boyun[0] + Math.sign(k[5][0] - k[6][0] || 1) * bn, boyun[1]], [boyun[0] - Math.sign(k[5][0] - k[6][0] || 1) * bn, boyun[1]], k[6]], r: .045 * u }); // omuza inen boyun eğimi
    d.push({ c: bas, rx: .165 * u * c, ry: .215 * u * c, a: by });
    if (yanda) d.push({ c: [bas[0] + Math.sign(goz[0] - kulak[0]) * .165 * u * c, bas[1] + .03 * u], rx: .045 * u, ry: .04 * u, a: 0 }); // burun
    if (kd) { const ar = yanda ? -Math.sign(goz[0] - kulak[0]) * .07 * u : 0; d.push({ c: [bas[0] + ar * .5, bas[1] - .03 * u], rx: .2 * u, ry: .21 * u, a: by }); const uc = orta(bas, o, .95); kap([bas[0] + ar, bas[1] + .02 * u], [uc[0] + ar * 1.6, uc[1]], .19, .2); }
    return d;
  }
  function doldur(x, d) {
    for (const s of d) {
      x.beginPath();
      if (s.c) x.ellipse(s.c[0], s.c[1], s.rx, s.ry, s.a, 0, 7);
      else if (s.p) { s.p.forEach((q, i) => i ? x.lineTo(...q) : x.moveTo(...q)); x.closePath(); x.lineJoin = 'round'; x.lineWidth = 2 * s.r; x.stroke(); }
      else { const [a, b, A, T] = s, m = Math.atan2(b[1] - a[1], b[0] - a[0]), f = Math.acos(Math.max(-1, Math.min(1, (A - T) / (ara(a, b) || 1)))); x.arc(a[0], a[1], A, m + f, m - f + 2 * Math.PI); x.arc(b[0], b[1], T, m - f, m + f); x.closePath(); }
      x.fill();
    }
  }
  const kutu = l => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const k of l) { const u = olcek(k); for (const [i, q] of k.entries()) { const r = (i < 5 ? .26 : i > 14 ? .12 : .1) * u; a = Math.min(a, q[0] - r); c = Math.max(c, q[0] + r); b = Math.min(b, q[1] - r); d = Math.max(d, q[1] + r); } } return { x: a, y: b, w: c - a, h: d - b }; };
  // Gövde parçalarını küçük bir tuvalde birleştirir, köşeleri yumuşatır ve kenarını tek çizgi olarak izler. Poz başına bir kez hesaplanır.
  const yollar = new WeakMap(), tuval = document.createElement('canvas');
  function yol(k, tur) {
    let y = yollar.get(k); if (!y) yollar.set(k, y = {}); if (y[tur]) return y[tur];
    const u = olcek(k), b = kutu([k]), M = 46 / u, pay = 14, W = Math.ceil(b.w * M) + 2 * pay, H = Math.ceil(b.h * M) + 2 * pay; tuval.width = W; tuval.height = H;
    const x = tuval.getContext('2d', { willReadFrequently: true }); x.setTransform(M, 0, 0, M, pay - b.x * M, pay - b.y * M); x.fillStyle = x.strokeStyle = '#000'; doldur(x, parcalar(k, tur));
    const q = x.getImageData(0, 0, W, H).data; let g = new Float32Array(W * H), t = new Float32Array(W * H); for (let i = 0; i < g.length; i++) g[i] = q[i * 4 + 3] / 255;
    for (let n = 0; n < 2; n++) for (const [A, B, da, db] of [[W, H, 1, W], [H, W, W, 1]]) { for (let j = 0; j < B; j++) for (let i = 0; i < A; i++) { let s = 0; for (let r = -2; r < 3; r++) s += g[Math.max(0, Math.min(A - 1, i + r)) * da + j * db]; t[i * da + j * db] = s / 5; } [g, t] = [t, g]; }
    // Kareleri gezip .5 seviyesinin kenarını bul, parçaları uç uca ekle
    const uc = new Map(), E = .5, al2 = (i, j) => g[i + j * W], an = (a, b) => (E - a) / (b - a), D = [];
    for (let j = 0; j < H - 1; j++) for (let i = 0; i < W - 1; i++) {
      const a = al2(i, j), b2 = al2(i + 1, j), c = al2(i + 1, j + 1), d = al2(i, j + 1), v = (a > E) | (b2 > E) << 1 | (c > E) << 2 | (d > E) << 3; if (!v || v === 15) continue;
      const N = { u: [2 * (i + j * W), i + an(a, b2), j], r: [2 * (i + 1 + j * W) + 1, i + 1, j + an(b2, c)], d: [2 * (i + (j + 1) * W), i + an(d, c), j + 1], l: [2 * (i + j * W) + 1, i, j + an(a, d)] };
      for (const [s, z] of { 1: ['lu'], 2: ['ur'], 3: ['lr'], 4: ['rd'], 5: ['lu', 'rd'], 6: ['ud'], 7: ['ld'], 8: ['dl'], 9: ['du'], 10: ['ur', 'dl'], 11: ['dr'], 12: ['rl'], 13: ['ru'], 14: ['ul'] }[v]) uc.set(N[s][0], [N[s], N[z]]);
    }
    while (uc.size) { const l = []; let [i, e] = uc.entries().next().value; while (e) { uc.delete(i); l.push([e[0][1], e[0][2]]); i = e[1][0]; e = uc.get(i); } if (l.length > 24) D.push(l); }
    const P = new Path2D(); for (const l of D) { const n = l.filter((_, i) => i % 2 === 0).map(a => [(a[0] - pay + .5) / M + b.x, (a[1] - pay + .5) / M + b.y]); n.forEach((a, i) => { const z = n[(i + 1) % n.length], o = orta(a, z); i ? P.quadraticCurveTo(a[0], a[1], o[0], o[1]) : P.moveTo(...orta(n[n.length - 1], a)), i || P.quadraticCurveTo(a[0], a[1], o[0], o[1]); }); P.closePath(); }
    return y[tur] = P;
  }
  // l: poz birimindeki iskeletler, [s, x, y]: ölçek ve kayma. Öndeki kişi arkadakinin çizgisini kapatır
  function siluet(x, l, turler, [s, dx, dy], kal, renk, ic) {
    x.save(); x.setTransform(s, 0, 0, s, dx, dy); x.lineJoin = 'round';
    const B = l.map(k => { const b = kutu([k]); return b.y + b.h; }); // ayağı aşağıda olan öndedir, çocuk hep önde
    for (const i of l.map((_, i) => i).sort((a, b) => (turler[a] === 'cocuk') - (turler[b] === 'cocuk') || B[a] - B[b])) {
      const P = yol(l[i], turler[i]), r = renk[i] || renk[0]; x.globalCompositeOperation = 'destination-out'; x.fill(P, 'evenodd'); x.globalCompositeOperation = 'source-over';
      if (ic) { x.globalAlpha = ic; x.fillStyle = r; x.fill(P, 'evenodd'); x.globalAlpha = 1; } x.strokeStyle = r; x.lineWidth = kal / s; x.stroke(P);
    }
    x.restore();
  }
  // Kişi türleri: ailede en kısa olanlar çocuk, çiftte biri kadın biri erkek
  function turler(z, w) {
    if (z.n === 1) return [w === 'cocuk' ? 'cocuk' : w === 'erkek' ? 'erkek' : w === 'buyuk' ? 'erkek' : 'kadin'];
    if (w === 'aile') { const B = z.k.map(olcek), m = Math.max(...B); let s = 0; return z.k.map((k, i) => B[i] < .78 * m ? 'cocuk' : s++ % 2 ? 'erkek' : 'kadin'); }
    const u = z.k.map(k => k[0][1]), kis = u.indexOf(Math.max(...u)); return z.k.map((_, i) => w === 'cocuk' ? 'cocuk' : (w === 'cift' ? i === kis : i % 2 === 0) ? 'kadin' : 'erkek');
  }
  const ayn = new WeakMap(), aynala = l => ayn.get(l) || (ayn.set(l, l.map(k => k.map(q => [-q[0], q[1]]))), ayn.get(l));
  function kucuk(z, w, px = 116, py = 150, renk = '') { // liste küçük resmi
    const o = Math.min(3, devicePixelRatio || 1), c = el('canvas', { width: px * o, height: py * o, className: 'pozc' }); c.setAttribute('aria-hidden', 'true'); c.style.aspectRatio = px + '/' + py;
    const b = kutu(z.k), s = Math.min(px * .82 / b.w, py * .86 / b.h) * o; const ciz = () => { const r = renk || getComputedStyle(document.documentElement).getPropertyValue('--ink').trim() || '#151a3a'; siluet(c.getContext('2d'), z.k, turler(z, w), [s, px * o / 2 - (b.x + b.w / 2) * s, py * o / 2 - (b.y + b.h / 2) * s], 2.2 * o, [r], .1); }; ciz(); return c;
  }

  // ---- Listeler ----
  const bekle = () => p(L('Yükleniyor…', 'Loading…')), hata = f => el('div', {}, p(L('Poz bilgisi indirilemedi. İnternet bağlantını kontrol et.', 'Could not download the pose guide. Check your connection.')), btn(L('Tekrar dene', 'Try again'), f));
  function yukle(f) { const d = el('div', {}, bekle()); const g = () => { d.replaceChildren(bekle()); f(d).catch(e => { console.warn(e); d.replaceChildren(hata(g)); }); }; g(); return d; }
  const kimSec = f => el('div', { className: 'kaydir cip pozkim' }, ...KIM.map(([k, t]) => { const b = el('button', { textContent: t, onclick: () => { Y.yaz('pozkim', k); [...b.parentNode.children].forEach(x => x.setAttribute('aria-pressed', x === b)); f(k); } }); b.setAttribute('aria-pressed', k === kim()); return b; }));
  function poz(sid, yid) {
    if (sid && yid) return yerEkran(sid, yid); if (sid) return sehirEkran(sid);
    const g = yukle(async d => {
      const s = await S(), q = el('input', { className: 'field', type: 'search', placeholder: L('Şehir ya da yer ara', 'Search a city or place'), autocomplete: 'off' }); q.setAttribute('aria-label', q.placeholder); const ul = el('ul', { className: 'list' }), yer = el('div', { className: 'pozyer' }), top = s.reduce((a, x) => a + x.y.length, 0);
      const ciz = () => {
        const a = sade(q.value.trim()); let l;
        if (a) { const c = s.filter(x => sade(x.tr + ' ' + x.en + ' ' + (Geo.by[x.c]?.n || '')).includes(a)).map(x => sat(x)), y = s.flatMap(x => x.y.filter(z => sade(z[1] + ' ' + z[2]).includes(a)).map(z => el('li', {}, el('button', { onclick: () => Y.nav('poz', x.id, z[0]) }, Ikon('📍'), el('span', { textContent: DIL === 'en' ? z[2] : z[1] }), el('em', { textContent: ad(x) }))))); l = [...c, ...y].slice(0, 40); if (!l.length) l = [el('li', {}, p(L('Bulunamadı. Listede olmayan bir yerdeysen aşağıdaki kamerayı aç, pozlar orada da çalışır.', 'Not found. If your place is not listed, open the camera below. The poses work anywhere.')))]; }
        else l = s.map(sat); ul.replaceChildren(...l);
      };
      const sat = x => el('li', {}, el('button', { onclick: () => Y.nav('poz', x.id) }, Y.bayrak({ id: x.c }), el('span', { textContent: ad(x) }), el('em', { textContent: L(`${x.y.length} yer`, Cog(x.y.length, 'place')) })));
      q.oninput = ciz; ciz();
      const yak = btn('📍 ' + L('Yakınımdaki çekim yerleri', 'Photo spots near me'), async () => {
        yer.replaceChildren(p(L('Konumun bulunuyor…', 'Finding your location…')));
        try { const o = await Y.konum(), l = s.flatMap(x => x.y.map(z => ({ x, z, m: Y.uzak(o, { lat: z[3], lon: z[4] }) }))).sort((a, b) => a.m - b.m).slice(0, 8).filter(a => a.m < 6e4); yer.replaceChildren(l.length ? el('ul', { className: 'list' }, ...l.map(a => el('li', {}, el('button', { onclick: () => Y.nav('poz', a.x.id, a.z[0]) }, Ikon('📍'), el('span', { textContent: DIL === 'en' ? a.z[2] : a.z[1] }), el('em', { textContent: Y.metre(a.m) }))))) : p(L('Yakınında listedeki bir yer yok. "Olduğun yerde çek" düğmesi her yerde çalışır.', 'No listed place nearby. "Shoot where you are" works anywhere.'))); }
        catch { yer.replaceChildren(p(L('Konumun alınamadı. Telefonun ayarından konum iznini açabilir ya da aşağıdan şehir seçebilirsin.', 'Could not get your location. Allow location in your phone settings, or choose a city below.'))); }
      });
      d.replaceChildren(p(L(`${s.length} şehirde ${say(top)} çekim yeri. Pozu seç, kamerada çizgi çıksın, kişi çizgiye girince fotoğraf kendiliğinden çekilsin.`, `${say(top)} photo spots in ${s.length} cities. Choose a pose, an outline appears in the camera, and the photo is taken when the person fits it.`)), btn('📷 ' + L('Olduğun yerde çek', 'Shoot where you are'), () => kamera(null, null), 'main'), yak, yer, h2(L('Şehirler', 'Cities')), q, ul, kaynak());
    }); return [L('Poz rehberi', 'Pose guide'), [g]];
  }
  const kaynak = () => p(L('Pozlar, Flickr\'da açık lisansla paylaşılmış gerçek gezi fotoğraflarındaki duruşlar incelenerek hazırlandı. Uygulamada kimsenin fotoğrafı yok, çizgiler yeniden çizildi.', 'The poses come from studying how people stand in real travel photos shared on Flickr under open licences. The app contains no one\'s photo; the outlines are drawn from scratch.'), 'dip');
  function sehirEkran(sid) {
    let bas = L('Çekim yerleri', 'Photo spots');
    const g = yukle(async d => { const s = (await S()).find(x => x.id === sid); if (!s) { Y.nav('poz'); return; } document.getElementById('title').textContent = ad(s); const l = await json(sid + '.json'); d.replaceChildren(p(L(`${l.length} çekim yeri. Yeri seç, orada hangi pozların yakıştığını gör.`, `${Cog(l.length, 'photo spot')}. Choose one to see the poses that suit it.`)), el('ul', { className: 'list pozliste' }, ...l.map(y => el('li', {}, el('button', { onclick: () => Y.nav('poz', sid, y.id) }, el('span', {}, el('b', { textContent: ad(y) }), el('small', { textContent: TIP[y.tip] })))))), kaynak()); });
    return [bas, [g]];
  }
  // Yere yakışan pozlar: o yerde sık görülen, türüne uyan, jürinin yüksek puanladıkları önce
  // z.u: 1 tehlikeli yerde, 2 saygı isteyen yerde önerilmez. z.d: 1 oturarak, 2 yaslanarak; y.o o yerdeki yasak
  function sec(l, y, w) {
    const uy = z => z.kim.includes(w) && !(y && (z.u & y.g || z.d & y.o)), a = (y?.p?.[w] || []).map(i => l.by[i]).filter(z => z && uy(z));
    const b = l.filter(z => uy(z) && !a.includes(z)).sort((q, r) => r.s - q.s), yer = z => !z.t.length || !y || z.t.includes(y.tip), o = [...a, ...b.filter(yer)];
    if (o.length < 16) o.push(...b.filter(z => z.a && !yer(z)).slice(0, 16 - o.length)); return o.slice(0, 36); // az kalırsa her yerde yapılabilen ayakta pozlar
  }
  function yerEkran(sid, yid) {
    const g = yukle(async d => {
      const [s, l, k] = [(await S()).find(x => x.id === sid), await json(sid + '.json'), await K()], y = l.find(x => x.id === yid); if (!y) { Y.nav('poz', sid); return; }
      document.getElementById('title').textContent = ad(y);
      const iz = el('div', { className: 'pozizgara' }), hep = btn('', () => ciz(kim(), true)), kart = w => z => el('button', { onclick: () => kamera(y, z.id, s) }, kucuk(z, w), el('b', { textContent: ad(z) }));
      const ciz = (w, tam) => { const a = sec(k, y, w), n = tam === true ? a.length : 12; iz.replaceChildren(...a.slice(0, n).map(kart(w))); hep.hidden = a.length <= n; hep.textContent = L(`${a.length - n} poz daha göster`, `Show ${Cog(a.length - n, 'more pose')}`); }; ciz(kim());
      const N = DIL === 'en' ? y.ne : y.nr, Z = DIL === 'en' ? y.ze : y.zr, R = DIL === 'en' ? y.ke : y.kr;
      d.replaceChildren(el('div', { className: 'pozbilgi' }, el('small', { textContent: L('Nerede dur?', 'Where to stand') }), p(N), ...(Z ? [el('small', { textContent: L('Ne zaman?', 'When') }), p(Z)] : []), ...(R ? [el('small', { textContent: L('Kural', 'Rule') }), el('p', {}, R + ' ', y.ku ? el('a', { href: y.ku, target: '_blank', rel: 'noopener noreferrer', textContent: L('Kaynak', 'Source') }) : '')] : [])),
        ...(y.g & 1 ? [p(L('Dikkat: Burada güvenlik fotoğraftan önce gelir. Kenara, yola ya da raya çıkma.', 'Careful: safety comes before the photo here. Stay off edges, roads and tracks.'), 'uyar')] : []), ...(y.g & 2 ? [p(L('Burası saygı isteyen bir yer. Sessiz dur, ibadet edenleri çekme.', 'This is a place of respect. Stay quiet and do not photograph people at prayer.'), 'uyar')] : []),
        btn('📷 ' + L('Kamerayı aç', 'Open camera'), () => kamera(y, null, s), 'main'), h2(L('Kim çekiliyor?', 'Who is in the photo?')), kimSec(ciz), iz, hep,
        p(y.n >= 100 ? L(`Bu yerde çekilmiş ${say(y.f)} fotoğraf incelendi, ${say(y.n)} pozdan seçildi.`, `Chosen from ${say(y.n)} poses in ${Cog(say(y.f), 'photo')} taken here.`) : y.n ? L(`Bu yerde ${say(y.n)} poz bulunabildi. Kalan öneriler benzer yerlerdeki pozlardan seçildi.`, `Only ${say(y.n)} poses were found here. The rest come from similar places.`) : L('Bu yerde poz örneği bulunamadı. Öneriler benzer yerlerdeki pozlardan seçildi.', 'No pose examples were found here. Suggestions come from similar places.'), 'dip'),
        Y.dis('🧭 ' + L('Yol tarifi', 'Directions'), Y.yol({ lat: y.la, lon: y.lo })));
    }); return [L('Çekim yeri', 'Photo spot'), [g]];
  }

  // ---- Poz tanıma motoru (MediaPipe, telefonda çalışır; görüntü hiçbir yere gönderilmez) ----
  let motorS = null;
  const motor = () => motorS ||= (async () => {
    const T = new URL('poz/motor/', location.href).href;
    // Büyük dosyalar uygulama güncellense de yeniden inmesin diye ayrı saklanır
    try { const c = await caches.open('poz-motor-1'); for (const f of ['pose_lite.task', 'vision_bundle.mjs', 'vision_wasm_internal.js', 'vision_wasm_internal.wasm']) if (!await c.match(T + f)) await c.add(T + f); } catch (e) { console.warn(e); }
    const { PoseLandmarker } = await import(T + 'vision_bundle.mjs'), W = { wasmLoaderPath: T + 'vision_wasm_internal.js', wasmBinaryPath: T + 'vision_wasm_internal.wasm' };
    const o = (d, mod = 'VIDEO', n = 3) => PoseLandmarker.createFromOptions(W, { baseOptions: { modelAssetPath: T + 'pose_lite.task', delegate: d }, runningMode: mod, numPoses: n, minPoseDetectionConfidence: .5, minPosePresenceConfidence: .5, minTrackingConfidence: .5 });
    let d = 'GPU', m; try { m = await o(d); } catch (e) { console.warn(e); m = await o(d = 'CPU'); } let t; m.tek = () => t ||= o(d, 'IMAGE', 1).then(x => m.kirp = x); return m; // tek(): motor kadraj başına tek kişi buluyor; bu ikincisi her çizginin çevresine ayrı bakar
  })().catch(e => { motorS = null; throw e; });
  const MP = [0, 2, 5, 7, 8, 11, 12, 13, 14, 15, 16, 23, 24, 25, 26, 27, 28], SOL = [0, 2, 1, 4, 3, 6, 5, 8, 7, 10, 9, 12, 11, 14, 13, 16, 15];
  const UZUV = [[5, 7, 'k'], [7, 9, 'k'], [6, 8, 'k'], [8, 10, 'k'], [11, 13, 'b'], [13, 15, 'b'], [12, 14, 'b'], [14, 16, 'b']];

  // Tek kişinin çizgiye uyumu. h: hedef (ekran noktası), g: görülen (ekran noktası + görünürlük)
  function uyum(h, g) {
    const dene = G => {
      const v = [5, 6, 11, 12, 13, 14, 15, 16, 7, 8, 9, 10].filter(i => G[i][2] > .4); if (v.filter(i => i < 13 && i > 4).length < 3) return null;
      const m = l => { const x = v.reduce((a, i) => a + l[i][0], 0) / v.length, y = v.reduce((a, i) => a + l[i][1], 0) / v.length; return { x, y, r: Math.sqrt(v.reduce((a, i) => a + (l[i][0] - x) ** 2 + (l[i][1] - y) ** 2, 0) / v.length) || 1 }; };
      const a = m(h), b = m(G), u = olcek(h); let top = 0, ag = 0; const kot = { k: 0, b: 0 };
      for (const [i, j, t] of UZUV) {
        if (G[i][2] < .4 || G[j][2] < .4) continue; const hx = h[j][0] - h[i][0], hy = h[j][1] - h[i][1], gx = (G[j][0] - G[i][0]) / b.r * a.r, gy = (G[j][1] - G[i][1]) / b.r * a.r;
        const f = Math.hypot(hx - gx, hy - gy) / u, s = Math.max(0, 1 - Math.max(0, f - .12) / .55), w = t === 'k' ? 1 : 1.1; top += s * w; ag += w; kot[t] = Math.max(kot[t], f);
      }
      return { poz: ag ? top / ag : 0, olc: b.r / a.r, dx: (b.x - a.x) / u, dy: (b.y - a.y) / u, kot, tam: v.length >= 9 };
    };
    const a = dene(g), b = dene(SOL.map(i => g[i])); return !a ? b : !b ? a : a.poz >= b.poz ? a : b; // arkası dönükken sağ ve sol yer değiştirir
  }
  // Kişiler çizgilere en yakın eşlenir; en zayıf eşleşme sonucu belirler
  function grup(H, G) {
    const o = m => [(m[5][0] + m[6][0] + m[11][0] + m[12][0]) / 4, (m[5][1] + m[6][1] + m[11][1] + m[12][1]) / 4], R = H.map(() => null), bos = new Set(G.keys());
    const c = H.flatMap((h, i) => G.map((g, j) => [ara(o(h), o(g)) / olcek(h), i, j])).sort((a, b) => a[0] - b[0]);
    for (const [d, i, j] of c) if (!R[i] && bos.has(j) && (H.length === 1 || d < 1.6)) { const u = uyum(H[i], G[j]); if (u) { R[i] = u; bos.delete(j); } } return R;
  }
  // Üç ve daha kalabalıkta öndeki arkadakini örtebilir: biri görülemezse ötekilerin uyması yeter, ama daha uzun beklenir
  const gorunen = R => { const g = R.filter(Boolean); return R.length > 2 && g.length === R.length - 1 ? g : R; };
  // Sıkılık: kolay ayarda daha geniş pay
  const PAY = { kolay: { p: .58, o: .26, x: .5, y: .55, u: .95 }, normal: { p: .7, o: .18, x: .34, y: .4, u: .66 } };
  // u: tek bir kol ya da bacak en çok bu kadar sapabilir (gövde boyu birimi)
  const uyar = (u, s) => u && u.poz >= s.p && Math.max(u.kot.k, u.kot.b) < s.u && Math.abs(Math.log(u.olc)) < s.o && Math.abs(u.dx) < s.x && Math.abs(u.dy) < s.y;
  function ipucu(R, s) {
    R = gorunen(R);
    if (R.every(r => !r)) return ['kadraj', L('Kişi kadraja girsin', 'Step into the frame')]; const i = R.findIndex(r => !uyar(r, s)); if (i < 0) return ['tamam', L('Tamam, kıpırdama', 'Perfect, hold still')];
    const r = R[i], k = R.length > 1; if (!r) return ['eksik', L('Kadrajda herkes yok', 'Someone is missing')];
    if (r.olc > Math.exp(s.o)) return ['uzak', L('Bir adım geri', 'One step back')]; if (r.olc < Math.exp(-s.o)) return ['yakin', L('Biraz yaklaş', 'Come a little closer')];
    if (Math.abs(r.dx) >= s.x) return r.dx > 0 ? ['sola', L('← Ekranda sola kay', '← Move left on screen')] : ['saga', L('Ekranda sağa kay →', 'Move right on screen →')]; if (Math.abs(r.dy) >= s.y) return r.dy > 0 ? ['yukari', L('Telefonu biraz aşağı eğ', 'Tilt the phone down a little')] : ['asagi', L('Telefonu biraz yukarı kaldır', 'Tilt the phone up a little')];
    return r.kot.k >= r.kot.b ? ['kol', k ? L('Kollar çizgiye uysun', 'Match your arms to the outline') : L('Kollarını çizgiye uydur', 'Match your arms to the outline')] : ['bacak', k ? L('Bacaklar çizgiye uysun', 'Match your legs to the outline') : L('Bacaklarını çizgiye uydur', 'Match your legs to the outline')];
  }

  // ---- Kamera ekranı ----
  async function kamera(y, id, s) {
    if (!navigator.mediaDevices?.getUserMedia) return Y.uyar(L('Bu tarayıcı kamerayı açamıyor. Safari ya da Chrome ile dene.', 'This browser cannot open the camera. Try Safari or Chrome.'));
    let k; try { k = await K(); } catch { return Y.uyar(L('Pozlar indirilemedi. Bağlantını kontrol et.', 'Could not download the poses. Check your connection.')); }
    let w = kim(), liste = sec(k, y, w), z = k.by[id] && k.by[id].kim.includes(w) ? k.by[id] : liste[0], ters = false, on = false, akis = null, dur = false, m = null, son = 0, iyi = 0, oto = Y.oku('pozoto', true), sesli = Y.oku('pozses', true), cekiyor = false, sinir = 750, yerles = null, sonuc = null, sonSoz = '', sozZ = 0, motorHata = false, acSay = 0, yuk = 0;
    const v = el('video', { playsInline: true, muted: true, autoplay: true }), c = el('canvas', {}), ip = el('div', { className: 'pozip', role: 'status' }), halka = el('i', {}), serit = el('div', { className: 'pozserit' }), kimler = el('div', { className: 'pozkimler' });
    const dug = (i, t, f, cls = '') => { const b = el('button', { className: cls, onclick: f }, Ikon(i)); b.setAttribute('aria-label', t); b.title = t; return b; };
    const otoB = el('button', { className: 'pozoto', onclick: () => { oto = !oto; Y.yaz('pozoto', oto); iyi = 0; ayar(); } }), sesB = dug('volume-2', L('Sesli yönlendirme', 'Voice guidance'), () => { sesli = !sesli; Y.yaz('pozses', sesli); if (!sesli) speechSynthesis?.cancel(); ayar(); });
    const cek = dug('camera', L('Fotoğraf çek', 'Take photo'), () => geri(0), 'pozcek'); cek.append(halka);
    const D = el('dialog', { id: 'pozd' }, v, c, el('div', { className: 'pozust' }, dug('x', L('Kapat', 'Close'), () => D.close()), el('b', { textContent: y ? ad(y) : L('Poz kamerası', 'Pose camera') }), sesB, dug('switch-camera', L('Ön ya da arka kamera', 'Switch camera'), () => { on = !on; ac(); })), ip,
      el('div', { className: 'pozalt' }, kimler, serit, el('div', { className: 'pozdug' }, otoB, cek, dug('flip-vertical-2', L('Çizgiyi ters çevir', 'Flip the outline'), () => { ters = !ters; sonraki(); }, 'pozters'))));
    const ayar = () => { otoB.replaceChildren(oto ? L('Otomatik', 'Auto') : L('Elle', 'Manual')); otoB.setAttribute('aria-pressed', oto); sesB.setAttribute('aria-pressed', sesli); sesB.replaceChildren(Ikon(sesli ? 'volume-2' : 'volume-x')); };
    const soz = (a, t, zorla) => { if (!sesli || !window.speechSynthesis) return; const n = Date.now(); if (!zorla && (n - sozZ < 3500 || a === sonSoz && n - sozZ < 9000)) return; sonSoz = a; sozZ = n; speechSynthesis.cancel(); const q = new SpeechSynthesisUtterance(t.replace(/[←→]/g, '')); q.lang = YEREL; q.rate = 1.05; speechSynthesis.speak(q); };
    const yaz = t => { if (ip.textContent !== t) ip.textContent = t; };
    const seritCiz = () => { serit.replaceChildren(...liste.map(x => { const b = el('button', { onclick: () => { z = x; sonraki(); } }, kucuk(x, w, 62, 80, '#fff')); b.setAttribute('aria-label', ad(x)); b.setAttribute('aria-pressed', x === z); return b; })); kimler.replaceChildren(...KIM.map(([q, t]) => { const b = el('button', { textContent: t, onclick: () => { w = q; Y.yaz('pozkim', q); liste = sec(k, y, w); if (!liste.includes(z)) z = liste[0]; seritCiz(); sonraki(); } }); b.setAttribute('aria-pressed', q === w); return b; })); };
    const sonraki = () => { yerles = null; iyi = 0; [...serit.children].forEach((b, i) => { const a = liste[i] === z; b.setAttribute('aria-pressed', a); if (a) serit.scrollTo({ left: b.offsetLeft - serit.clientWidth / 2 + b.offsetWidth / 2, behavior: 'smooth' }); }); if (!z) return; yaz(DIL === 'en' ? z.ne : z.nt); sozZ = Date.now() - 1500; bas = Date.now(); tut = bas + 2600; soz('poz', DIL === 'en' ? z.ne : z.nt, true); };
    let bas = Date.now(), tut = 0; // yeni pozun tarifi ekranda bir süre kalsın
    // Çizginin yeri: kişiler sürükleyip iki parmakla büyütebilir
    const alan = () => { const r = D.getBoundingClientRect(), a = D.querySelector('.pozust').getBoundingClientRect().bottom + 44, b = D.querySelector('.pozalt').getBoundingClientRect().top - 10; return { W: r.width, H: r.height, a, b }; };
    const hedef = () => {
      if (!z) return []; const l = ters ? aynala(z.k) : z.k, b = kutu(l), A = alan();
      if (!yerles) { const yuk = Math.min((A.b - A.a) * (z.y || .8), (A.b - A.a) * .96), s = Math.min(yuk / b.h, A.W * .9 / b.w), bos = A.W - b.w * s; yerles = { s, x: Math.max(8 + b.w * s / 2, Math.min(A.W - 8 - b.w * s / 2, A.W * (y?.x && z.n === 1 ? (ters ? 1 - y.x : y.x) : .5))), y: A.b - b.h * s / 2 }; if (bos < 16) yerles.x = A.W / 2; }
      return Object.assign(l.map(q => q.map(t => [yerles.x + (t[0] - b.x - b.w / 2) * yerles.s, yerles.y + (t[1] - b.y - b.h / 2) * yerles.s])), { l, b });
    };
    const par = new Map(); c.onpointerdown = e => { c.setPointerCapture(e.pointerId); par.set(e.pointerId, [e.clientX, e.clientY]); };
    c.onpointermove = e => { const o = par.get(e.pointerId); if (!o || !yerles) return; const n = [e.clientX, e.clientY]; if (par.size === 2) { const q = [...par].find(([i]) => i !== e.pointerId)[1], f = ara(n, q) / (ara(o, q) || 1); yerles.s = Math.max(20, Math.min(400, yerles.s * f)); yerles.x += (n[0] - o[0]) / 2; yerles.y += (n[1] - o[1]) / 2; } else { yerles.x += n[0] - o[0]; yerles.y += n[1] - o[1]; } par.set(e.pointerId, n); iyi = 0; };
    c.onpointerup = c.onpointercancel = e => par.delete(e.pointerId);
    async function ac() {
      const n = ++acSay; akis?.getTracks().forEach(t => t.stop()); akis = null; yaz(L('Kamera açılıyor…', 'Opening camera…'));
      try { const a = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: on ? 'user' : 'environment' }, width: { ideal: 2560 }, height: { ideal: 1440 } } }); if (dur || n !== acSay) return a.getTracks().forEach(t => t.stop()); akis = a; v.srcObject = a; D.classList.toggle('on', on); await v.play().catch(() => {}); sonraki(); }
      catch (e) { console.warn(e); if (n === acSay && !dur) yaz(e.name === 'NotAllowedError' ? L('Kamera izni verilmedi. Tarayıcının site ayarlarından kamerayı aç, sonra tekrar dene.', 'Camera permission was denied. Allow the camera in your browser settings and try again.') : L('Kamera açılamadı. Başka bir uygulama kullanıyor olabilir.', 'Could not open the camera. Another app may be using it.')); }
    }
    const donustur = q => { const r = D.getBoundingClientRect(), s = Math.max(r.width / v.videoWidth, r.height / v.videoHeight), W = v.videoWidth * s, H = v.videoHeight * s; const X = (r.width - W) / 2 + q.x * W; return [on ? r.width - X : X, (r.height - H) / 2 + q.y * H, q.visibility ?? 1]; };
    // Bütün kadrajda arar; çizginin yanında kimse bulunamazsa o çizginin çevresini kırparak bir daha arar
    const kirpik = document.createElement('canvas'); kirpik.width = kirpik.height = 256;
    function bul(H) {
      const l = m.detectForVideo(v, performance.now()).landmarks.map(q => MP.map(i => donustur(q[i])));
      m.tek().catch(console.warn); if (!m.kirp) return l; const g = q => [5, 6, 11, 12].reduce((a, i) => [a[0] + q[i][0] / 4, a[1] + q[i][1] / 4], [0, 0]), r = D.getBoundingClientRect(), s = Math.max(r.width / v.videoWidth, r.height / v.videoHeight), ox = (r.width - v.videoWidth * s) / 2, oy = (r.height - v.videoHeight * s) / 2;
      for (const h of H) {
        const u = olcek(h); if (l.some(q => ara(g(q), g(h)) < .4 * u)) continue; const b = kutu([h]), k = Math.max(b.w, b.h) * 1.25, x = b.x + b.w / 2 - k / 2, y2 = b.y + b.h / 2 - k / 2, X = on ? r.width - x - k : x;
        const c2 = kirpik.getContext('2d'); c2.fillStyle = '#000'; c2.fillRect(0, 0, 256, 256); const e = Math.min(k, b.w * 1.36 + .15 * u), kx = (k - e) / 2; c2.drawImage(v, (X + kx - ox) / s, (y2 - oy) / s, e / s, k / s, kx / k * 256, 0, e / k * 256, 256); // yanındaki kişi kareye az girsin
        for (const q of m.kirp.detect(kirpik).landmarks) { const n = MP.map(i => { const a = X + q[i].x * k; return [on ? r.width - a : a, y2 + q[i].y * k, q[i].visibility ?? 1]; }); if (!l.some(z => ara(g(z), g(n)) < .3 * u)) l.push(n); }
      }
      return l;
    }
    function kare(t) {
      if (dur) return; requestAnimationFrame(kare); if (cekiyor || !D.open) return; const o = Math.min(2, devicePixelRatio || 1), r = D.getBoundingClientRect(); if (c.width !== Math.round(r.width * o)) yerles = null; if (c.width !== Math.round(r.width * o) || c.height !== Math.round(r.height * o)) { c.width = Math.round(r.width * o); c.height = Math.round(r.height * o); }
      const H = hedef(), x = c.getContext('2d'), P = PAY[z?.n > 1 || w === 'cocuk' || w === 'buyuk' || Date.now() - bas > 15000 ? 'kolay' : 'normal']; // uzun uğraşana kolaylaşır
      if (m && akis && v.readyState > 1 && t - son > Math.max(70, yuk * 1.8)) {
        const dt = Math.min(400, t - son), t1 = performance.now(); son = t; try { const q = bul(H); sonuc = grup(H, q); } catch (e) { console.warn(e); } yuk = performance.now() - t1; // yavaş telefonda ekran takılmasın
        const gr = sonuc?.length ? gorunen(sonuc) : [], tm = gr.length && gr.every(u => uyar(u, P)); sinir = gr.length < (sonuc?.length || 0) ? 1800 : 750; if (!tm) iyi = Math.max(0, iyi - dt * 1.5); else iyi += dt;
        if (Date.now() > tut && sonuc) { const [a, b] = ipucu(sonuc, P); yaz(b); if (oto || a !== 'tamam') soz(a, b); }
        if (oto && iyi > sinir && Date.now() > tut) geri(z?.h ? 0 : 1);
      }
      halka.style.setProperty('--d', Math.min(1, iyi / sinir)); D.classList.toggle('tam', iyi > 0);
      x.clearRect(0, 0, c.width, c.height); if (H.length) siluet(x, H.l, turler(z, w), [yerles.s * o, (yerles.x - (H.b.x + H.b.w / 2) * yerles.s) * o, (yerles.y - (H.b.y + H.b.h / 2) * yerles.s) * o], 4 * o, H.map((_, i) => uyar(sonuc?.[i], P) ? '#4dffa0' : '#ffffff'), .1);
    }
    async function geri(sure) { // sure: çekmeden önce kısa geri sayım (saniye)
      if (cekiyor || !akis || !v.videoWidth) return; cekiyor = true; iyi = 0;
      if (sure) { yaz(L('Gülümse!', 'Smile!')); soz('gul', L('Gülümse', 'Smile'), true); await new Promise(o => setTimeout(o, 900)); } if (dur) return;
      const g = document.createElement('canvas'), r = D.getBoundingClientRect(), o = r.width / r.height, V = v.videoWidth / v.videoHeight; let W = v.videoWidth, HH = v.videoHeight; if (V > o) W = Math.round(HH * o); else HH = Math.round(W / o); // ekranda görünen kadar
      g.width = W; g.height = HH; const x = g.getContext('2d'); if (on) { x.translate(W, 0); x.scale(-1, 1); } x.drawImage(v, (v.videoWidth - W) / 2, (v.videoHeight - HH) / 2, W, HH, 0, 0, W, HH);
      navigator.vibrate?.(60); D.classList.add('flas'); setTimeout(() => D.classList.remove('flas'), 220);
      const b = await new Promise(o => g.toBlob(o, 'image/jpeg', .93)); if (b && !dur) goster(b); else cekiyor = false;
    }
    function goster(b) {
      const u = URL.createObjectURL(b), f = new File([b], 'poz-' + Date.now() + '.jpg', { type: 'image/jpeg' }), kapa = () => { URL.revokeObjectURL(u); R.remove(); cekiyor = false; sonraki(); }, dm = el('p', { role: 'status' });
      const kay = btn(L('Albümüme ekle', 'Add to my album'), async () => { kay.disabled = true; dm.textContent = L('Ekleniyor…', 'Adding…'); let k = null; try { k = await Y.konum(); } catch { if (y) k = { lat: y.la, lon: y.lo }; } if (y && k && Y.uzak(k, { lat: y.la, lon: y.lo }) > 5e4) k = { ...k }; try { const yer = await Y.fotoEkle(b, k, y ? ad(y) : ''); dm.textContent = yer ? L(`Eklendi: ${yer}`, `Added: ${yer}`) : L('Eklendi. Konumun alınamadı, yerini fotoğrafı açınca seçebilirsin.', 'Added. No location found; open the photo to set its place.'); kay.hidden = true; } catch (e) { console.error(e); kay.disabled = false; dm.textContent = L('Kaydedilemedi, telefonda yer kalmamış olabilir.', 'Could not save. The phone may be full.'); } }, 'main');
      const pay = btn(navigator.canShare?.({ files: [f] }) ? L('Paylaş ya da kaydet', 'Share or save') : L('Telefona indir', 'Download'), async () => { if (navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); } catch {} } else { const a = el('a', { href: u, download: f.name }); a.click(); } });
      const R = el('div', { className: 'pozson' }, el('img', { src: u, alt: L('Çekilen fotoğraf', 'The photo') }), el('div', {}, dm, kay, el('div', { className: 'two' }, pay, btn(L('Tekrar çek', 'Shoot again'), kapa)))); D.append(R); kay.focus({ preventScroll: true });
    }
    document.body.append(D); D.addEventListener('close', () => { dur = true; acSay++; akis?.getTracks().forEach(t => t.stop()); window.speechSynthesis?.cancel(); document.removeEventListener('visibilitychange', gor); removeEventListener('hashchange', kap); D.remove(); });
    const gor = () => { if (document.hidden) { akis?.getTracks().forEach(t => t.stop()); akis = null; } else if (!dur && !akis) ac(); }, kap = () => D.close(); document.addEventListener('visibilitychange', gor); addEventListener('hashchange', kap);
    D.sina = i => { const x = k.by[i]; if (x) { z = x; sonraki(); } return kutu(hedef()); }; // yalnız otomatik denemeler için
    ayar(); D.showModal(); seritCiz(); ac(); requestAnimationFrame(kare);
    motor().then(x => { m = x; }).catch(e => { console.warn(e); motorHata = true; if (!dur) { oto = false; ayar(); yaz(L('Otomatik çekim açılamadı. Çizgiye bakıp düğmeyle çekebilirsin.', 'Auto capture could not start. Use the outline and the shutter button.')); tut = Date.now() + 1e9; } });
  }
  return { kur: y => { Y = y; }, ekran: { poz }, uyum, kutu, siluet, turler, KARE: () => [['📷', L('Poz rehberi', 'Pose guide'), 'poz']] };
})();
