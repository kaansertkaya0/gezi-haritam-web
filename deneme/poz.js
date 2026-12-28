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
  // ---- Tarzlar: her biri çeken kişiye kısa bir tarif. Pozun tarzları pozlar.json'da (st), kapak görseli o tarzdan bir poz ----
  const TARZ = [
    ['dogal', L('Doğal', 'Candid'), L('Poz verme, bir şey yap: yürü, gül, şapkanı düzelt. Çeken kişi deklanşöre basılı tutup seri çeksin, en doğal kareyi sonra birlikte seçin.', 'Do something instead of posing: walk, laugh, fix your hat. The photographer holds the shutter for a burst and you pick the most natural frame together.'), 'p_gulus'],
    ['sirt', L('Sırtı dönük', 'From behind'), L('Yüz görünmez, manzara konuşur. Çeken kişi üç dört adım geride dursun, seni kadrajın alt yarısına alsın ve üstte gökyüzüne yer bıraksın.', 'The face stays hidden and the view does the talking. The photographer stands three or four steps back, keeps you in the lower half and leaves room for the sky.'), 'p_korkuluk'],
    ['hareket', L('Hareketli', 'In motion'), L('Seri çekimi ya da Live Photo\'yu aç. Hareketi üç kez tekrarla, çeken kişi her seferinde aynı yerde dursun. Bulanık çıkarsa daha aydınlık bir yere geç.', 'Turn on burst mode or Live Photo. Repeat the move three times while the photographer stays in the same spot. If it blurs, move somewhere brighter.'), 'p_etek'],
    ['siluet', L('Siluet', 'Silhouette'), L('Güneşi tam arkana al. Çeken kişi ekranda gökyüzüne dokunup parlaklığı aşağı çeksin, gövden kapkara kalsın. En iyi zaman gün batımının yirmi dakika öncesi ve sonrası.', 'Put the sun right behind you. The photographer taps the sky on the screen and drags the brightness down until you turn black. The best time is twenty minutes either side of sunset.'), 'p_siluet'],
    ['romantik', L('Romantik', 'Romantic'), L('Kameraya değil birbirinize bakın. Çeken kişi biraz uzaktan, yakınlaştırarak çeksin, böylece rahat olursunuz. Kalabalık yerde sabah erken saat en iyisi.', 'Look at each other, not at the camera. The photographer steps back and zooms in so you can relax. In busy places, early morning works best.'), 'p_alin'],
    ['eglenceli', L('Eğlenceli', 'Playful'), L('Ciddiyeti bırak. Çeken kişi üçe kadar saysın, üçte hep birlikte yapın. İlk kare tutmazsa gülerek tekrarlayın, en iyisi çoğu zaman üçüncü olur.', 'Drop the serious face. The photographer counts to three and you all go on three. If the first frame misses, laugh and repeat, the third try is usually the keeper.'), 'p_beslik'],
    ['sokak', L('Sokak modası', 'Street style'), L('Çeken kişi telefonu bel hizasına indirsin ve hafif aşağıdan çeksin, bacaklar uzun görünür. Arkada düz bir duvar ya da boş bir sokak olsun, kıyafet öne çıksın.', 'The photographer lowers the phone to waist height and shoots slightly upward, which makes legs look longer. Keep a plain wall or an empty street behind so the outfit stands out.'), 'p_gozluk'],
    ['oturarak', L('Oturarak', 'Seated'), L('Sırtını dik tut, bacaklarını kameraya doğru değil yana uzat. Çeken kişi çömelip göz hizasına insin. Kenarı boşluk olan yere oturma.', 'Keep your back straight and stretch your legs to the side, not toward the camera. The photographer crouches to your eye level. Never sit where there is a drop behind.'), 'p_kahve'],
    ['cerceve', L('Çerçeve içinde', 'Framed'), L('Bir kemerin, kapının ya da dalların arasından çek. Çerçevenin kenarları kadrajın kenarlarını doldursun, kişi tam ortadaki boşlukta dursun.', 'Shoot through an arch, a doorway or branches. Let the frame fill the edges of the picture and place the person in the opening in the middle.'), 'p_kapi'],
    ['minimal', L('Koca manzara', 'Tiny person'), L('Çok geri çekil ya da 0,5x geniş açıya geç. Kişi kadrajın onda biri kadar kalsın, renkli bir kıyafet onu görünür kılar. Kişi düz ve güvenli bir yerde dursun.', 'Step far back or switch to the 0.5x wide lens. Keep the person at about a tenth of the frame, and a bright outfit helps them show. The person stands on safe, level ground.'), 'p_minik'],
    ['alttan', L('Alttan çekim', 'Low angle'), L('Çeken kişi telefonu yere yakın tutup hafif yukarı eğsin. Yapı daha heybetli, kişi daha uzun görünür. Telefonu ters çevirirsen mercek yere daha çok yaklaşır.', 'The photographer holds the phone near the ground and tilts it up a little. The building looks grander and the person taller. Flip the phone upside down to get the lens even lower.'), 't60_4'],
    ['ustten', L('Üstten çekim', 'From above'), L('Çeken kişi bir basamak yukarı çıksın ya da telefonu başının üstüne kaldırıp aşağı eğsin. Yerdeki desen, çim ya da kum arka plan olur.', 'The photographer steps up one stair or lifts the phone overhead and tilts it down. The paving, grass or sand becomes the background.'), 'p_uzan'],
    ['yansima', L('Yansıma', 'Reflection'), L('Su birikintisi, durgun göl ya da vitrin camı bul. Telefonu ters çevirip merceği suya iyice yaklaştır. Kişi suyun öte yanında kıpırdamadan dursun.', 'Find a puddle, a still lake or a shop window. Flip the phone and bring the lens right down to the water. The person stands still on the far side.'), 't17_2'],
    ['gece', L('Gece ışıkları', 'Night lights'), L('Gece modunu aç, telefonu iki elinle tut ya da bir yere yasla. Kişi üç saniye kıpırdamasın. Yüzünü bir vitrin ya da sokak lambası aydınlatsın, flaş kullanma.', 'Turn on night mode and hold the phone with both hands or rest it on something. The person keeps still for three seconds. Let a shop window or street lamp light the face, and skip the flash.'), 't78_8'],
    ['detay', L('Detay', 'Close-up'), L('Bütün gövde şart değil. Elleri, fincanı, çiçeği ya da ayakkabıları yakından çek. Portre modu arkayı yumuşatır.', 'You do not need the whole body. Shoot the hands, the cup, the flower or the shoes up close. Portrait mode softens the background.'), 'p_cay']
  ], tarzBy = Object.fromEntries(TARZ.map(t => [t[0], t]));
  const gorsel = z => z?.r ? 'poz/r/' + (z.pid || z.id) + '.webp' : '', foto = f => 'poz/f/' + f + '.webp', LIS = ['', 'CC BY 2.0', 'CC BY-SA 2.0', 'CC BY-NC 2.0', 'CC BY-NC-SA 2.0'];
  const resim = (src, alt = '') => { const i = el('img', { src, alt, loading: 'lazy', decoding: 'async' }); i.onerror = () => { i.closest('.fotolu')?.classList.remove('fotolu'); i.remove(); }; return i; };
  const pinterest = (t, q) => Y.dis(t, 'https://www.pinterest.com/search/pins/?q=' + encodeURIComponent(q));
  // Poz kartı: görseli varsa görsel, yoksa çizgi
  const pkart = (z, w, f) => { const g = gorsel(z); return el('button', { className: g ? 'fotolu' : '', onclick: f }, ...(g ? [resim(g)] : []), kucuk(z, w), el('b', { textContent: ad(z) })); };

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
  function kucuk(z, w, px = 116, py = 150, renk = '', kadraj) { // liste küçük resmi; yere özel çekimde kadrajın küçüğü
    const o = Math.min(3, devicePixelRatio || 1), c = el('canvas', { width: px * o, height: py * o, className: 'pozc' }); c.setAttribute('aria-hidden', 'true'); c.style.aspectRatio = px + '/' + py;
    const b = kutu(z.k), kd = kadraj && z.yp, s = kd ? Math.min(py * .96 * z.y / b.h, px * .92 / b.w) * o : Math.min(px * .82 / b.w, py * .86 / b.h) * o, sx = kd ? Math.max(b.w * s / 2 + 2, Math.min(px * o - b.w * s / 2 - 2, z.x * px * o)) : px * o / 2, sy = kd ? py * o * .98 - b.h * s / 2 : py * o / 2; const ciz = () => { const r = renk || getComputedStyle(document.documentElement).getPropertyValue('--ink').trim() || '#151a3a'; const X = c.getContext('2d'); if (kd) yapi(X, z.yp, [0, 0, px * o, py * o], 1.5 * o, r); siluet(X, z.k, turler(z, w), [s, sx - (b.x + b.w / 2) * s, sy - (b.y + b.h / 2) * s], 2.2 * o, [r], .1); }; ciz(); return c;
  }

  // ---- Yapı çizgisi ----
  // yp: { s: PozYapi adı, x: yatay orta, y: taban, h: yükseklik }, hepsi kadrajın payı. A: [x, y, genişlik, yükseklik]
  const yapiYol = {};
  function yapi(x, yp, A, kal, renk, ters) {
    const [w, d] = PozYapi[yp.s] || []; if (!d) return; const s = yp.h * A[3] / 100; x.save(); x.beginPath(); x.rect(...A); x.clip();
    x.translate(A[0] + (ters ? 1 - yp.x : yp.x) * A[2] - w * s / 2 * (ters ? -1 : 1), A[1] + yp.y * A[3] - 100 * s); x.scale(ters ? -s : s, s);
    x.lineJoin = x.lineCap = 'round'; x.lineWidth = kal / s; x.setLineDash([kal * 3.2 / s, kal * 2.6 / s]); x.strokeStyle = renk; x.stroke(yapiYol[yp.s] ||= new Path2D(d)); x.restore();
  }
  // Bir yere özel çekim: kadraj ve tarif yere ait, gövde duruşu kitaplıktan
  const TEK = ['kadin', 'erkek', 'cocuk', 'buyuk'], ozel = new WeakMap();
  function ozeller(l, y, w) {
    if (y && !y.oz) turden(y); if (!y?.oz) return []; let m = ozel.get(y); if (!m) ozel.set(y, m = {});
    return m[w] ||= y.oz.map((o, i) => { const g = TEK.includes(w) ? 'tek' : w, b = [o.p[w], o.p[g], g === 'aile' || g === 'arkadas' ? o.p.grup : 0].map(i => l.by[i]).find(z => z && (z.kim.includes(w) || z.kim.length < 1)); return b && !(z => z.u & (y.g || 0) || z.d & (y.o || 0))(b) ? { ...b, pid: b.id, id: 'oz' + i, tr: o.tr, en: o.en, on: o.n, one: o.ne, yp: o.yp, x: o.x, y: o.b, oz: o } : 0; }).filter(Boolean);
  }

  // ---- Listeler ----
  const bekle = () => p(L('Yükleniyor…', 'Loading…')), hata = f => el('div', {}, p(L('Poz bilgisi indirilemedi. İnternet bağlantını kontrol et.', 'Could not download the pose guide. Check your connection.')), btn(L('Tekrar dene', 'Try again'), f));
  function yukle(f) { const d = el('div', {}, bekle()); const g = () => { d.replaceChildren(bekle()); f(d).catch(e => { console.warn(e); d.replaceChildren(hata(g)); }); }; g(); return d; }
  const kimSec = f => el('div', { className: 'kaydir cip pozkim' }, ...KIM.map(([k, t]) => { const b = el('button', { textContent: t, onclick: () => { Y.yaz('pozkim', k); [...b.parentNode.children].forEach(x => x.setAttribute('aria-pressed', x === b)); f(k); } }); b.setAttribute('aria-pressed', k === kim()); return b; }));
  function poz(sid, yid) {
    if (sid === 'tarz') return tarzEkran(yid); if (sid && yid) return yerEkran(sid, yid); if (sid) return sehirEkran(sid);
    const g = yukle(async d => {
      const s = await S(), q = el('input', { className: 'field', type: 'search', placeholder: L('Şehir ya da yer ara', 'Search a city or place'), autocomplete: 'off' }); q.setAttribute('aria-label', q.placeholder); const ul = el('ul', { className: 'list pozsehir' }), yer = el('div', { className: 'pozyer' }), k = await K(), top = s.reduce((a, x) => a + x.y.length, 0);
      const ciz = () => {
        const a = sade(q.value.trim()); let l;
        if (a) { const c = s.filter(x => sade(x.tr + ' ' + x.en + ' ' + (Geo.by[x.c]?.n || '')).includes(a)).map(x => sat(x)), y = s.flatMap(x => x.y.filter(z => sade(z[1] + ' ' + z[2]).includes(a)).map(z => el('li', {}, el('button', { onclick: () => Y.nav('poz', x.id, z[0]) }, Ikon('📍'), el('span', { textContent: DIL === 'en' ? z[2] : z[1] }), el('em', { textContent: ad(x) }))))); l = [...c, ...y].slice(0, 40); if (!l.length) l = [el('li', {}, p(L('Listemizde yok. Dünyadaki bütün yerlerde arayabilirsin.', 'Not in our list. You can search every place in the world.')))]; if (a.length > 2) { const b = btn(L('Dünyanın her yerinde ara', 'Search the whole world'), () => dunyada(b)); l.push(el('li', { className: 'pozdunya' }, b)); } }
        else { const t = s.filter(x => x.c === 'TR'), b = s.filter(x => x.c !== 'TR'), ay = c => el('li', { className: 'pozara' }, h2(c)); l = [ay('Türkiye'), ...t.map(sat), ay(L('Dünya', 'World')), ...b.map(sat)]; } ul.replaceChildren(...l);
      };
      const sat = x => { const b = el('button', { onclick: () => Y.nav('poz', x.id) }, ...(x.kf ? [resim(foto(x.kf))] : []), el('span', { textContent: ad(x) }), el('em', { textContent: L(`${x.y.length} yer`, Cog(x.y.length, 'place')) })), li = el('li', { className: x.kf ? 'fotolu' : 'fotolu bos' }, b); if (!x.kf) wikiKart(li, b, x.y.slice(0, 3).map(z => [{ tr: z[1], en: z[2], la: z[3], lo: z[4] }, x.id + '/' + z[0]]), x.tr + ' ' + x.en); return li; };
      const tarzlar = el('div', { className: 'kaydir poztarz' }, ...TARZ.filter(t => k.some(z => z.st?.includes(t[0]))).map(t => { const g = gorsel(k.by[t[3]]); return el('button', { className: g ? 'fotolu' : '', onclick: () => Y.nav('poz', 'tarz', t[0]) }, ...(g ? [resim(g)] : []), el('b', { textContent: t[1] })); }));
      const ilham = el('div', { className: 'pozduvar' }), ilhamCiz = () => { const w = kim(), l = k.filter(z => z.r && z.kim.includes(w)).sort((a, b) => b.s - a.s).slice(0, 8); ilham.replaceChildren(...l.map(z => pkart(z, w, () => kartAc(z, null, null, w)))); ilhamB.hidden = !l.length; }, ilhamB = btn(L('Bütün pozlara bak', 'See all poses'), () => Y.nav('poz', 'tarz', 'hepsi'));
      q.oninput = ciz; ciz();
      const disAc = async a => { yer.replaceChildren(bekle()); try { yer.replaceChildren(...await burada(null, null, a)); } catch (e) { console.warn(e); yer.replaceChildren(hata(() => disAc(a))); } yer.scrollIntoView({ block: 'start', behavior: 'smooth' }); };
      const disSat = a => el('li', {}, el('button', { onclick: () => disAc(a) }, Ikon('📍'), el('span', { textContent: a.tr }), el('em', { textContent: a.m ? Y.metre(a.m) : a.il })));
      const cevreKutu = o => { const d = el('div', {}); (async () => { try { const j = await Y.getir(`https://photon.komoot.io/reverse?lat=${o.lat.toFixed(3)}&lon=${o.lon.toFixed(3)}&radius=5&limit=50&${ETK}`, {}, 12000), g = new Set(s.flatMap(x => x.y.map(z => sade(z[1])))), l = (j.features || []).map(f => osmYer(f, o)).filter(a => a && a.m > 80 && !g.has(sade(a.tr)) && g.add(sade(a.tr))).sort((a, b) => a.m - b.m).slice(0, 12); if (l.length) d.replaceChildren(h2(L('Çevrende başka neler var?', 'What else is around you?')), el('ul', { className: 'list' }, ...l.map(disSat))); } catch (e) { console.warn(e); } })(); return d; };
      const dunyada = async b => { const a = q.value.trim(); b.disabled = true; b.textContent = L('Aranıyor…', 'Searching…'); try { const j = await Y.getir(`https://photon.komoot.io/api?q=${encodeURIComponent(a)}&limit=15${DIL === 'en' ? '&lang=en' : ''}`, {}, 12000), l = (j.features || []).map(f => osmYer(f, son, true)).filter(Boolean).slice(0, 10); b.parentNode.replaceWith(...(l.length ? l.map(disSat) : [el('li', {}, p(L('Dünyada da bulunamadı. Yazımı kontrol et ya da oraya gidince "Bulunduğum yerin pozları" düğmesine bas.', 'Not found worldwide either. Check the spelling, or tap "Poses for where I am" once you are there.')))])); } catch (e) { console.warn(e); b.disabled = false; b.textContent = L('Aranamadı, tekrar dene', 'Search failed, try again'); } };
      const ara = async () => {
        yak.classList.replace('main', 'soft');
        yer.replaceChildren(p(L('Konumun bulunuyor…', 'Finding your location…')));
        try {
          const o = son = await Y.konum(), l = yakin(s, o), v = l.find(a => a.m < ALAN(a.z[5]));
          const liste = l.filter(a => a !== v && a.m < 6e4).slice(0, v ? 5 : 8), ul = liste.length ? [h2(v ? L('Yakınında', 'Nearby') : L('En yakın çekim yerleri', 'Nearest photo spots')), el('ul', { className: 'list' }, ...liste.map(a => el('li', {}, el('button', { onclick: () => Y.nav('poz', a.x.id, a.z[0]) }, Ikon('📍'), el('span', { textContent: DIL === 'en' ? a.z[2] : a.z[1] }), el('em', { textContent: Y.metre(a.m) })))))] : [];
          if (v) return yer.replaceChildren(...await burada(v.x, v.z[0]), ...ul, cevreKutu(o));
          let g = null; try { g = await cevre(o); } catch (e) { console.warn(e); }
          yer.replaceChildren(...(g ? await burada(null, null, g) : [p(L('Tam bulunduğun nokta için hazır bir çekim yok. Yakındaki yerlere bak ya da kamerayı aç.', 'No ready-made shot for the exact spot you are at. See the places nearby or open the camera.')), btn('📷 ' + L('Kamerayı aç', 'Open camera'), () => kamera(null, null), 'soft')]), ...ul, cevreKutu(o));
        } catch (e) { console.warn(e); yer.replaceChildren(p(L('Konumun alınamadı. Telefonun ayarından konum iznini açabilir ya da aşağıdan yerini seçebilirsin.', 'Could not get your location. Allow location in your phone settings, or choose your place below.')), btn('📷 ' + L('Konumsuz kamerayı aç', 'Open camera without location'), () => kamera(null, null), 'soft')); }
      };
      const yak = btn('📍 ' + L('Bulunduğum yerin pozları', 'Poses for where I am'), ara, 'main'); navigator.permissions?.query({ name: 'geolocation' }).then(a => { if (a.state === 'granted') ara(); }).catch(() => {});
      d.replaceChildren(p(L(`Türkiye'nin 81 ili ve dünyadan ${s.filter(x => x.c !== 'TR').length} şehirde ${say(top)} çekim yeri. Bulunduğun yere göre poz verir. Kişi kameradaki çizgiye girince fotoğraf kendiliğinden çekilir.`, `${say(top)} photo spots in all 81 provinces of Türkiye and ${s.filter(x => x.c !== 'TR').length} cities around the world. It suggests poses for where you are, and takes the photo when the person fits the outline in the camera.`)), yak, yer, h2(L('Tarzlar', 'Styles')), tarzlar, h2(L('İlham al', 'Get inspired')), kimSec(ilhamCiz), ilham, ilhamB, h2(L('Şehirler', 'Cities')), q, ul, kaynak()); ilhamCiz();
    }); return [L('Poz rehberi', 'Pose guide'), [g]];
  }
  // ---- Konuma göre ----
  let son = null; // son bilinen konum
  const ALAN = t => ({ doga: 1200, plaj: 700, manzara: 400, park: 450, su: 400, kalinti: 350, eglence: 500, kopru: 300 }[t] || 220);
  const yakin = (s, o) => s.flatMap(x => x.y.map(z => ({ x, z, m: Y.uzak(o, { lat: z[3], lon: z[4] }) }))).sort((a, b) => a.m - b.m);
  async function burada(x, id, g) { // bulunduğun yerin çekimleri, doğrudan kameraya
    const k = await K(), y = g || (await json(x.id + '.json')).find(a => a.id === id), oz = el('ul', { className: 'pozozel' }), ciz = w => { const q = sec(k, y, w).slice(0, y.oz ? 6 : 4); oz.replaceChildren(...q.map(z => { const D = z.oz ? (DIL === 'en' ? z.oz.de : z.oz.d) : (DIL === 'en' ? z.ne : z.nt); return el('li', {}, el('button', { onclick: () => kartAc(z, y, x, w) }, el('span', { className: 'pozikili' }, kucuk(z, w, 112, 150, '', true), ...(gorsel(z) ? [resim(gorsel(z))] : [])), el('span', {}, el('b', { textContent: ad(z) }), el('small', { textContent: D })))); })); }; ciz(kim());
    return [el('div', { className: 'pozbilgi' }, el('small', { textContent: y.sec ? L('Seçtiğin yer', 'Your pick') : L('Buradasın', 'You are at') }), el('p', { className: 'pozbura', textContent: ad(y) }), ...(y.sec && y.il ? [el('small', { textContent: y.il })] : [])), ...(y.g & 2 ? [p(L('Burası saygı isteyen bir yer. Sessiz dur, ibadet edenleri çekme.', 'This is a place of respect. Stay quiet and do not photograph people at prayer.'), 'uyar')] : []), btn('📷 ' + L('Kamerayı aç', 'Open camera'), () => kamera(y, null, x), 'main'), kimSec(ciz), oz, ...(x ? [btn(L('Bu yerin bütün bilgisi', 'All about this place'), () => Y.nav('poz', x.id, id))] : [])];
  }
  // Listede olmayan yer: OpenStreetMap'te yakında ne varsa onun türüne göre çekim
  const TUR = [
    ['selale', q => q.osm_value === 'waterfall' || /şelale|waterfall/i.test(q.name), 'su', 0, 'şelale', 'the waterfall'],
    ['cami1', q => q.osm_value === 'place_of_worship' && /cami|camii|mescit|mosque|masjid/i.test(q.name), 'cephe', 2, 'cami', 'the mosque'],
    ['kumbet', q => /kümbet|türbe|tomb/i.test(q.name), 'cephe', 2, 'kümbet', 'the tomb'],
    ['kilise', q => q.osm_value === 'place_of_worship' && /kilise|church|cathedral|katedral|basilica|église|iglesia|kirche|chiesa/i.test(q.name), 'cephe', 2, 'kilise', 'the church'],
    ['kale', q => /^(castle|fort|city_gate|citywalls)$/.test(q.osm_value) || /kalesi|castle|tabya/i.test(q.name), 'kalinti', 0, 'kale', 'the castle'],
    ['kopru', q => q.osm_value === 'bridge' || /köprüsü|bridge/i.test(q.name), 'kopru', 0, 'köprü', 'the bridge'],
    ['saatkulesi', q => /saat kulesi|clock tower/i.test(q.name), 'kule', 0, 'saat kulesi', 'the clock tower'],
    ['kule', q => q.osm_value === 'tower' || /kulesi$|tower$/i.test(q.name), 'kule', 0, 'kule', 'the tower'],
    ['sutunlar', q => /^(archaeological_site|ruins)$/.test(q.osm_value), 'kalinti', 0, 'kalıntı', 'the ruins'],
    ['heykel', q => /^(monument|memorial|artwork)$/.test(q.osm_value), 'heykel', 0, 'anıt', 'the monument'],
    ['kiyi', q => /^(beach|bay|cape)$/.test(q.osm_value), 'plaj', 0, 'deniz', 'the sea'],
    ['dag', q => /^(peak|viewpoint|ridge|volcano)$/.test(q.osm_value), 'manzara', 0, 'manzara', 'the view'],
    ['magara', q => q.osm_value === 'cave_entrance', 'doga', 1, 'mağara', 'the cave'],
    ['konak', q => q.osm_value === 'museum' || /konağı|konak|medrese|han[ıi]?$/i.test(q.name), 'cephe', 0, 'yapı', 'the building'],
    ['tekagac', q => /^(park|garden|nature_reserve)$/.test(q.osm_value), 'park', 0, 'ağaç', 'a tree'],
    ['konak', q => q.osm_value === 'place_of_worship', 'cephe', 2, 'yapı', 'the building']
  ];
  // Kendi çekimi yazılmamış yer: adına, olmazsa türüne göre
  const TIPTEN = { kule: 'kule', cephe: 'konak', kopru: 'kopru', heykel: 'heykel', kalinti: 'sutunlar', su: 'gol', plaj: 'kiyi', manzara: 'dag' };
  function turden(y) {
    if (y.gen || !TIPTEN[y.tip]) return; y.gen = 1; const t = TUR.find(t => t[1]({ name: y.tr + ' ' + y.en }) && t[2] === y.tip) || TUR.find(t => t[0] === TIPTEN[y.tip]);
    y.oz = t ? genel(t[0], t[4], t[5]) : y.tip === 'su' ? genel('gol', 'su', 'the water') : null;
  }
  // Türüne göre dört kadraj; a, b: yapının Türkçe ve İngilizce adı
  const genel = (s, a, b) => { const DG = ['selale', 'gol', 'kiyi', 'dag', 'magara'].includes(s), B = a[0].toLocaleUpperCase('tr') + a.slice(1), E = b.replace(/^the |^a /, ''), E2 = E[0].toUpperCase() + E.slice(1); return [
    { tr: `${B} tam arkanda`, en: `${E2} right behind you`, d: DG ? `Kenardan uzak, düz bir yerde dur. ${B} arkanı doldursun.` : `${B} ile aranda en az yirmi adım bırak, kadrajın ortasında dur.`, de: DG ? `Stand on level ground away from any edge and let ${b} fill the background.` : `Leave at least twenty steps between you and ${b}, and stand in the middle.`, n: `${B} kesik çizgiye otursun, sen ortada dur.`, ne: `Fit ${b} to the dashed line and stand in the middle.`, x: .5, b: .52, yp: { s, x: .5, y: .94, h: .86 }, p: { tek: 't17_2', cocuk: 't76_2', cift: 'c38_5', grup: 'u9_7' } },
    { tr: `${B} yanında kalsın`, en: `${E2} at your side`, d: `Kadrajın bir kenarına geç, ${a} öteki yarıda boş alanda kalsın.`, de: `Move to one side of the frame and leave ${b} in the other half.`, n: `${B} çizginin olduğu yarıda kalsın, sen öteki yanda dur.`, ne: `Keep ${b} in the half with the dashed line and stand on the other side.`, x: .27, b: .8, yp: { s, x: .68, y: .88, h: .58 }, p: { tek: 't60_4', cocuk: 't78_8', cift: 'c3_1', grup: 'u18_3' } },
    { tr: 'Sırtın dönük, ona bakarken', en: 'Back turned, looking at it', d: `Kameraya sırtını dön, yüzün ${a} tarafında olsun.`, de: `Turn your back to the camera and face ${b}.`, n: `${B} başının üstünde ve iki yanında görünsün.`, ne: `${E2} should show above and around your head.`, x: .5, b: .5, yp: { s, x: .5, y: .9, h: .82 }, p: { tek: 't79_3', cift: 'c18_5', grup: 'u24_1' } },
    ...(DG ? [] : [{ tr: 'Avucunun içinde', en: 'In the palm of your hand', d: `${B} uzakta kalacak kadar öne gel, kolunu yana uzat.`, de: `Come forward until ${b} looks small, and reach out to the side.`, n: `Uzaktaki yapıyı avucunun tam üstüne getir.`, ne: `Place ${b} right on top of your palm.`, x: .36, b: .8, yp: { s, x: .8, y: .42, h: .24 }, p: { tek: 't26_4' } }])
  ]; };
  const ETK = ['tourism', 'historic', 'natural', 'man_made', 'waterway:waterfall', 'amenity:place_of_worship', 'leisure:park', 'leisure:garden'].map(t => 'osm_tag=' + t).join('&');
  // OpenStreetMap'teki bir yerden çekim yeri: türü bilinirse türüne göre kadraj, bilinmezse meydan pozları
  const osmYer = (f, o, gevsek) => { const q = f.properties, t = q?.name && TUR.find(t => t[1](q)), la = f.geometry.coordinates[1], lo = f.geometry.coordinates[0]; if (!q?.name || !t && !(gevsek && /^(tourism|historic|leisure|natural|man_made|amenity|building)$/.test(q.osm_key))) return null;
    return { id: 'osm', tr: q.name, en: q.name, la, lo, tip: t ? t[2] : 'meydan', g: t ? t[3] : 0, o: 0, oz: t ? genel(t[0], t[4], t[5]) : null, sec: 1, m: o ? Y.uzak(o, { lat: la, lon: lo }) : 0, il: [q.city || q.county || q.state, q.country].filter(Boolean).join(', ') }; };
  async function cevre(o) {
    const j = await Y.getir(`https://photon.komoot.io/reverse?lat=${o.lat.toFixed(3)}&lon=${o.lon.toFixed(3)}&radius=0.4&limit=40&${['tourism', 'historic', 'natural', 'man_made', 'waterway:waterfall', 'amenity:place_of_worship', 'leisure:park', 'leisure:garden'].map(t => 'osm_tag=' + t).join('&')}`, {}, 12000);
    const l = (j.features || []).filter(f => f.properties?.name).map(f => ({ q: f.properties, la: f.geometry.coordinates[1], lo: f.geometry.coordinates[0], t: TUR.find(t => t[1](f.properties)) })).filter(a => a.t).map(a => ({ ...a, m: Y.uzak(o, { lat: a.la, lon: a.lo }) + TUR.indexOf(a.t) * 8 })).filter(a => a.m < 420).sort((a, b) => a.m - b.m)[0];
    return l ? { id: 'osm', tr: l.q.name, en: l.q.name, la: l.la, lo: l.lo, tip: l.t[2], g: l.t[3], o: 0, oz: genel(l.t[0], l.t[4], l.t[5]) } : null;
  }

  const kaynak = () => p(L('Pozlardaki örnek görseller yapay zekâ ile üretildi, gerçek kişileri göstermez. Yer fotoğrafları Flickr\'da Creative Commons lisansıyla paylaşılmıştır, sahibi ve lisansı her fotoğrafın altında yazar.', 'The example pictures on the poses are made with AI and show no real person. Place photos were shared on Flickr under Creative Commons licences, and each one carries its owner and licence.'), 'dip');
  const kunye = (f, uzun) => el('a', { href: 'https://www.flickr.com/photos/' + f[1] + '/' + f[0], target: '_blank', rel: 'noopener noreferrer', textContent: (uzun ? L('Fotoğraf: ', 'Photo: ') : '') + 'Flickr/' + f[1] + ', ' + LIS[f[2]] });
  // Fotoğrafı olmayan yer: yakınındaki Vikipedi maddelerinden adı uyanın görseli (yalnız özgür lisanslılar gelir)
  const BOS = new Set('cami camii mescit kale kalesi medrese medresesi muze muzesi kilise kilisesi kopru koprusu park parki meydan meydani turbe turbesi hamam hamami carsi carsisi evleri saray sarayi kule kulesi golu selale selalesi antik kenti kent milli tarihi buyuk kucuk yeni eski church mosque museum castle bridge tower square palace lake cathedral saint santa temple street market garden national city house great little park beach plaza piazza place platz church'.split(' '));
  async function wikiFoto(y, anah = y.id, haric = '') {
    const m = Y.oku('pozwiki', {}); if (m[anah] !== undefined) return m[anah]; const ke = t => new Set(sade(t).split(/[^a-z0-9]+/).filter(k => k.length > 3 && !BOS.has(k))), H = ke(haric), K = new Set([...ke(y.tr + ' ' + y.en)].filter(k => !H.has(k))); let r = 0, tamam = false; if (!K.size) return 0;
    for (const d of DIL === 'en' ? ['en', 'tr'] : ['tr', 'en']) { try { const j = await Y.getir(`https://${d}.wikipedia.org/w/api.php?action=query&format=json&origin=*&generator=geosearch&ggscoord=${y.la.toFixed(4)}%7C${y.lo.toFixed(4)}&ggsradius=2500&ggslimit=40&prop=pageimages&piprop=thumbnail&pithumbsize=800`, {}, 9000); tamam = true;
        const b = Object.values(j.query?.pages || {}).filter(x => x.thumbnail?.source && !/\.svg/i.test(x.thumbnail.source)).map(x => [[...ke(x.title)].filter(k => K.has(k)).length, x]).filter(a => a[0]).sort((a, b) => b[0] - a[0] || a[1].index - b[1].index)[0]; if (b) { r = [b[1].thumbnail.source, b[1].title, d]; break; } } catch (e) { console.warn(e); } }
    if (tamam || r) { const m2 = Y.oku('pozwiki', {}), k = Object.keys(m2); if (k.length > 600) delete m2[k[0]]; m2[anah] = r; Y.yaz('pozwiki', m2); } return r;
  }
  // Kart görününce çalışır; aynı anda en çok üç istek
  const gorunce = (e, f) => { if (!window.IntersectionObserver) return; const g = new IntersectionObserver(l => { if (l.some(x => x.isIntersecting)) { g.disconnect(); f(); } }, { rootMargin: '200px' }); g.observe(e); };
  const wikiKart = (li, dugme, yerler, haric) => gorunce(li, async () => { for (const [y, anah] of yerler) { let w = 0; try { w = await wikiFoto(y, anah, haric); } catch (e) { console.warn(e); } if (w) { if (!li.isConnected) return; dugme.prepend(resim(w[0])); li.classList.add('fotolu'); li.classList.remove('bos'); return; } } });
  // ---- Poz kartı: büyük örnek görsel, tarif, tarzın ipucu ----
  function kartAc(z, y, s, w) {
    const g = gorsel(z), o = z.oz, T = (z.st || []).map(i => tarzBy[i]).filter(Boolean).slice(0, 2), D = el('dialog', { className: 'pozkart' });
    const kap = el('button', { className: 'pozkapat', onclick: () => D.close() }, Ikon('x')); kap.setAttribute('aria-label', L('Kapat', 'Close'));
    D.append(el('div', { className: 'pozkic' }, el('div', { className: 'pozkres' + (g ? ' fotolu' : '') }, ...(g ? [resim(g, ad(z))] : []), kucuk(z, w, 232, 300, g ? '#fff' : ''), ...(g ? [el('small', { textContent: L('Örnek görsel yapay zekâ ile üretildi', 'Example picture made with AI') })] : [])),
      el('h2', { textContent: ad(z) }), ...(o ? [p(DIL === 'en' ? o.de : o.d)] : []), p(DIL === 'en' ? z.ne : z.nt), ...T.map(t => el('p', { className: 'pozipucu' }, el('b', { textContent: t[1] + ': ' }), t[2])),
      pinterest(L('Pinterest\'te benzerlerine bak', 'See similar ones on Pinterest'), (y ? y.en + ' ' : '') + z.en + ' photo pose')),
      el('div', { className: 'pozkalt' }, btn('📷 ' + L('Bu pozu çek', 'Shoot this pose'), () => { D.close(); kamera(y, z.id, s); }, 'main')), kap);
    const kapa = () => D.close(); document.body.append(D); D.addEventListener('close', () => { removeEventListener('hashchange', kapa); D.remove(); }); addEventListener('hashchange', kapa); D.showModal();
  }
  // ---- Tarz ekranı: tarif ve o tarza uyan pozlar ----
  function tarzEkran(id) {
    const t = tarzBy[id], g = yukle(async d => { const k = await K(), iz = el('div', { className: 'pozduvar' }), bos = p(L('Bu seçimde poz yok. Başka birini seç.', 'No poses for this choice. Pick someone else.'));
      const ciz = w => { const l = k.filter(z => z.kim.includes(w) && (!t || z.st?.includes(id))).sort((a, b) => !!b.r - !!a.r || b.s - a.s); iz.replaceChildren(...l.map(z => pkart(z, w, () => kartAc(z, null, null, w)))); bos.hidden = !!l.length; };
      d.replaceChildren(...(t ? [el('p', { className: 'pozipucu' }, el('b', { textContent: L('Nasıl çekilir? ', 'How to shoot it: ') }), t[2])] : [p(L('Bir poza dokun, büyük görselini ve tarifini gör, sonra kamerada çizgisine gir.', 'Tap a pose to see its picture and how to do it, then step into its outline in the camera.'))]), h2(L('Kim çekiliyor?', 'Who is in the photo?')), kimSec(ciz), iz, bos, ...(t ? [pinterest(L('Pinterest\'te bu tarza bak', 'See this style on Pinterest'), t[1] + ' travel photo ideas')] : []), kaynak()); ciz(kim()); });
    return [t ? t[1] : L('Bütün pozlar', 'All poses'), [g]];
  }
  function sehirEkran(sid) {
    let bas = L('Çekim yerleri', 'Photo spots');
    const g = yukle(async d => { const s = (await S()).find(x => x.id === sid); if (!s) { Y.nav('poz'); return; } document.getElementById('title').textContent = ad(s); const l = await json(sid + '.json'); d.replaceChildren(p(L(`${l.length} çekim yeri. Yeri seç, orada hangi pozların yakıştığını gör.`, `${Cog(l.length, 'photo spot')}. Choose one to see the poses that suit it.`)), el('ul', { className: 'pozyerler' }, ...l.map(y => { const b = el('button', { onclick: () => Y.nav('poz', sid, y.id) }, ...(y.ft ? [resim(foto(y.ft[0][0]))] : []), el('span', {}, el('b', { textContent: ad(y) }), el('small', { textContent: TIP[y.tip] }))), li = el('li', { className: y.ft ? 'fotolu' : '' }, b); if (!y.ft) wikiKart(li, b, [[y, sid + '/' + y.id]], s.tr + ' ' + s.en); return li; })), pinterest(L(`Pinterest'te ${ad(s)} pozlarına bak`, `See ${ad(s)} poses on Pinterest`), s.en + ' photo ideas poses'), ...(l.some(y => y.ft) ? [el('details', { className: 'acilir pozkunye' }, el('summary', { textContent: L('Fotoğrafların sahipleri', 'Photo credits') }), el('ul', {}, ...l.filter(y => y.ft).map(y => el('li', {}, ad(y) + ': ', kunye(y.ft[0])))))] : []), kaynak()); });
    return [bas, [g]];
  }
  // Yere yakışan pozlar: o yerde sık görülen, türüne uyan, jürinin yüksek puanladıkları önce
  // z.u: 1 tehlikeli yerde, 2 saygı isteyen yerde önerilmez. z.d: 1 oturarak, 2 yaslanarak; y.o o yerdeki yasak
  function sec(l, y, w) { return [...ozeller(l, y, w), ...klasik(l, y, w)].slice(0, 40); }
  function klasik(l, y, w) {
    const uy = z => z.kim.includes(w) && !(y && (z.u & y.g || z.d & y.o)), a = (y?.p?.[w] || []).map(i => l.by[i]).filter(z => z && uy(z));
    const b = l.filter(z => uy(z) && !a.includes(z)).sort((q, r) => r.s - q.s), yer = z => !z.t.length || !y || z.t.includes(y.tip), o = [...a, ...b.filter(yer)];
    if (o.length < 16) o.push(...b.filter(z => z.a && !yer(z)).slice(0, 16 - o.length)); return o.slice(0, 36); // az kalırsa her yerde yapılabilen ayakta pozlar
  }
  function yerEkran(sid, yid) {
    const g = yukle(async d => {
      const [s, l, k] = [(await S()).find(x => x.id === sid), await json(sid + '.json'), await K()], y = l.find(x => x.id === yid); if (!y) { Y.nav('poz', sid); return; } ozeller(k, y, kim());
      document.getElementById('title').textContent = ad(y);
      const iz = el('div', { className: 'pozizgara' }), hep = btn('', () => ciz(kim(), true)), oz = el('ul', { className: 'pozozel' }), ozb = h2(y.gen ? L('Bu tür bir yere uyan çekimler', 'Shots for this kind of place') : L('Buraya özel çekimler', 'Shots made for this place')), kl = el(y.oz ? 'details' : 'div', y.oz ? { className: 'acilir' } : {}, y.oz ? el('summary', { textContent: L('Her yerde yapılabilen pozlar', 'Poses that work anywhere') }) : '', iz, hep); kl.className = (kl.className + ' pozduvarli').trim(); iz.className = 'pozduvar';
      const kart = w => z => pkart(z, w, () => kartAc(z, y, s, w)); let tarz = '';
      const tz = el('div', { className: 'kaydir cip poztz' }), tzIp = el('p', { className: 'pozipucu', hidden: true });
      const fotolar = el('div', { className: 'pozfoto' }, ...(y.ft || []).map(f => el('figure', {}, resim(f[3] ? 'https://live.staticflickr.com/' + f[3] + '_b.jpg' : foto(f[0]), ad(y)), el('figcaption', {}, kunye(f, true)))));
      if (!y.ft) wikiFoto(y, sid + '/' + y.id, s.tr + ' ' + s.en).then(w => { if (w) fotolar.replaceChildren(el('figure', {}, resim(w[0], ad(y)), el('figcaption', {}, el('a', { href: `https://${w[2]}.wikipedia.org/wiki/${encodeURIComponent(w[1].replace(/ /g, '_'))}`, target: '_blank', rel: 'noopener noreferrer', textContent: L('Görsel: Vikipedi, ', 'Image: Wikipedia, ') + w[1] })))); }).catch(e => console.warn(e));
      const satir = w => z => { const o = z.oz, D = DIL === 'en' ? o.de : o.d, C = DIL === 'en' ? o.ce : o.c; return el('li', {}, el('button', { onclick: () => kartAc(z, y, s, w) }, el('span', { className: 'pozikili' }, kucuk(z, w, 112, 150, '', true), ...(gorsel(z) ? [resim(gorsel(z))] : [])), el('span', {}, el('b', { textContent: ad(z) }), ...(D ? [el('small', { textContent: D })] : []), ...(C ? [el('small', { textContent: L('Çeken: ', 'Photographer: ') + C })] : [])))); };
      const ciz = (w, tam) => { const q = ozeller(k, y, w), a0 = klasik(k, y, w), var_ = TARZ.filter(t => a0.some(z => z.st?.includes(t[0]))); if (tarz && !var_.some(t => t[0] === tarz)) tarz = ''; const a = tarz ? a0.filter(z => z.st.includes(tarz)) : a0, n = tam === true ? a.length : 12;
        tz.replaceChildren(...[['', L('Hepsi', 'All')], ...var_].map(t => { const b = el('button', { textContent: t[1], onclick: () => { tarz = t[0]; ciz(kim(), tam); if (tarz) kl.open = true; } }); b.setAttribute('aria-pressed', t[0] === tarz); return b; })); tzIp.hidden = !tarz; if (tarz) tzIp.replaceChildren(el('b', { textContent: L('Nasıl çekilir? ', 'How to shoot it: ') }), tarzBy[tarz][2]); oz.replaceChildren(...q.map(satir(w))); ozb.hidden = oz.hidden = !q.length; if (y.oz && !q.length) kl.open = true; iz.replaceChildren(...a.slice(0, n).map(kart(w))); hep.hidden = a.length <= n; hep.textContent = L(`${a.length - n} poz daha göster`, `Show ${Cog(a.length - n, 'more pose')}`); }; ciz(kim());
      const N = DIL === 'en' ? y.ne : y.nr, Z = DIL === 'en' ? y.ze : y.zr, R = DIL === 'en' ? y.ke : y.kr;
      d.replaceChildren(fotolar, el('div', { className: 'pozbilgi' }, el('small', { textContent: L('Nerede dur?', 'Where to stand') }), p(N), ...(Z ? [el('small', { textContent: L('Ne zaman?', 'When') }), p(Z)] : []), ...(R ? [el('small', { textContent: L('Kural', 'Rule') }), el('p', {}, R + ' ', y.ku ? el('a', { href: y.ku, target: '_blank', rel: 'noopener noreferrer', textContent: L('Kaynak', 'Source') }) : '')] : [])),
        ...(y.g & 1 ? [p(L('Dikkat: Burada güvenlik fotoğraftan önce gelir. Kenara, yola ya da raya çıkma.', 'Careful: safety comes before the photo here. Stay off edges, roads and tracks.'), 'uyar')] : []), ...(y.g & 2 ? [p(L('Burası saygı isteyen bir yer. Sessiz dur, ibadet edenleri çekme.', 'This is a place of respect. Stay quiet and do not photograph people at prayer.'), 'uyar')] : []),
        btn('📷 ' + L('Kamerayı aç', 'Open camera'), () => kamera(y, null, s), 'main'), ...(son && Y.uzak(son, { lat: y.la, lon: y.lo }) < 2e5 ? [p(L(`Buraya uzaklığın: ${Y.metre(Y.uzak(son, { lat: y.la, lon: y.lo }))}`, `Distance from you: ${Y.metre(Y.uzak(son, { lat: y.la, lon: y.lo }))}`), 'dip')] : []), h2(L('Kim çekiliyor?', 'Who is in the photo?')), kimSec(ciz), ozb, oz, h2(L('Tarzını seç', 'Pick a style')), tz, tzIp, kl,
        y.oz ? '' : p(y.n >= 100 ? L(`Bu yerde çekilmiş ${say(y.f)} fotoğraf incelendi, ${say(y.n)} pozdan seçildi.`, `Chosen from ${say(y.n)} poses in ${Cog(say(y.f), 'photo')} taken here.`) : y.n ? L(`Bu yerde ${say(y.n)} poz bulunabildi. Kalan öneriler benzer yerlerdeki pozlardan seçildi.`, `Only ${say(y.n)} poses were found here. The rest come from similar places.`) : L('Bu yerde poz örneği bulunamadı. Öneriler benzer yerlerdeki pozlardan seçildi.', 'No pose examples were found here. Suggestions come from similar places.'), 'dip'),
        pinterest(L('Pinterest\'te bu yerin pozlarına bak', 'See poses at this place on Pinterest'), y.en + ' ' + s.en + ' photo ideas'), Y.dis('🧭 ' + L('Yol tarifi', 'Directions'), Y.yol({ lat: y.la, lon: y.lo })));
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
    let w = kim(), liste = sec(k, y, w), z = liste.find(a => a.id === id) || (k.by[id]?.kim.includes(w) ? k.by[id] : liste[0]), ters = false, on = false, akis = null, dur = false, m = null, son = 0, iyi = 0, oto = Y.oku('pozoto', true), sesli = Y.oku('pozses', true), cekiyor = false, sinir = 750, yerles = null, sonuc = null, sonSoz = '', sozZ = 0, motorHata = false, cizgiler = Y.oku('pozyapi', true), acSay = 0, yuk = 0;
    const v = el('video', { playsInline: true, muted: true, autoplay: true }), c = el('canvas', {}), ip = el('div', { className: 'pozip', role: 'status' }), halka = el('i', {}), serit = el('div', { className: 'pozserit' }), kimler = el('div', { className: 'pozkimler' });
    const dug = (i, t, f, cls = '') => { const b = el('button', { className: cls, onclick: f }, Ikon(i)); b.setAttribute('aria-label', t); b.title = t; return b; };
    const otoB = el('button', { className: 'pozoto', onclick: () => { oto = !oto; Y.yaz('pozoto', oto); iyi = 0; ayar(); } }), sesB = dug('volume-2', L('Sesli yönlendirme', 'Voice guidance'), () => { sesli = !sesli; Y.yaz('pozses', sesli); if (!sesli) speechSynthesis?.cancel(); ayar(); });
    const yapB = dug('landmark', L('Yapı çizgisi', 'Landmark outline'), () => { cizgiler = !cizgiler; Y.yaz('pozyapi', cizgiler); yapB.setAttribute('aria-pressed', cizgiler); }); yapB.setAttribute('aria-pressed', cizgiler); yapB.hidden = !y?.oz;
    const cek = dug('camera', L('Fotoğraf çek', 'Take photo'), () => geri(0), 'pozcek'); cek.append(halka);
    const ref = el('button', { className: 'pozref', hidden: true, onclick: () => ref.classList.toggle('buyuk') }, el('img', { alt: '' })); ref.setAttribute('aria-label', L('Örnek görseli büyüt ya da küçült', 'Enlarge or shrink the example picture')); ref.firstChild.onerror = () => { ref.hidden = true; };
    const D = el('dialog', { id: 'pozd' }, v, c, el('div', { className: 'pozust' }, dug('x', L('Kapat', 'Close'), () => D.close()), el('b', { textContent: y ? ad(y) : L('Poz kamerası', 'Pose camera') }), yapB, sesB, dug('switch-camera', L('Ön ya da arka kamera', 'Switch camera'), () => { on = !on; ac(); })), ip, ref,
      el('div', { className: 'pozalt' }, kimler, serit, el('div', { className: 'pozdug' }, otoB, cek, dug('flip-vertical-2', L('Çizgiyi ters çevir', 'Flip the outline'), () => { ters = !ters; sonraki(); }, 'pozters'))));
    const ayar = () => { otoB.replaceChildren(oto ? L('Otomatik', 'Auto') : L('Elle', 'Manual')); otoB.setAttribute('aria-pressed', oto); sesB.setAttribute('aria-pressed', sesli); sesB.replaceChildren(Ikon(sesli ? 'volume-2' : 'volume-x')); };
    const soz = (a, t, zorla) => { if (!sesli || !window.speechSynthesis) return; const n = Date.now(); if (!zorla && (n - sozZ < 3500 || a === sonSoz && n - sozZ < 9000)) return; sonSoz = a; sozZ = n; speechSynthesis.cancel(); const q = new SpeechSynthesisUtterance(t.replace(/[←→]/g, '')); q.lang = YEREL; q.rate = 1.05; speechSynthesis.speak(q); };
    const yaz = t => { if (ip.textContent !== t) ip.textContent = t; };
    const seritCiz = () => { serit.replaceChildren(...liste.map(x => { const b = el('button', { onclick: () => { z = x; sonraki(); } }, kucuk(x, w, 62, 80, '#fff', true)); b.setAttribute('aria-label', ad(x)); b.setAttribute('aria-pressed', x === z); return b; })); kimler.replaceChildren(...KIM.map(([q, t]) => { const b = el('button', { textContent: t, onclick: () => { w = q; Y.yaz('pozkim', q); liste = sec(k, y, w); if (!liste.includes(z)) z = liste[0]; seritCiz(); sonraki(); } }); b.setAttribute('aria-pressed', q === w); return b; })); };
    const sonraki = () => { yerles = null; iyi = 0; [...serit.children].forEach((b, i) => { const a = liste[i] === z; b.setAttribute('aria-pressed', a); if (a) serit.scrollTo({ left: b.offsetLeft - serit.clientWidth / 2 + b.offsetWidth / 2, behavior: 'smooth' }); }); if (!z) return; { const g = gorsel(z); ref.hidden = !g; ref.classList.remove('buyuk'); if (g && ref.firstChild.getAttribute('src') !== g) ref.firstChild.src = g; } const n = ++sira, t = DIL === 'en' ? z.ne : z.nt, o = DIL === 'en' ? z.one : z.on; // yere özelse önce kadraj, sonra duruş
      yaz(o || t); sozZ = Date.now() - 1500; bas = Date.now(); tut = bas + (o ? 8200 : 2600), cekZ = bas + 2600; soz('poz', o ? o + ' ' + t : t, true); if (o) setTimeout(() => { if (n === sira && !dur && !cekiyor) yaz(t); }, 4600); };
    let bas = Date.now(), tut = 0, cekZ = 0, sira = 0; // yeni pozun tarifi ekranda bir süre kalsın
    // Çizginin yeri: kişiler sürükleyip iki parmakla büyütebilir
    const alan = () => { const r = D.getBoundingClientRect(), a = D.querySelector('.pozust').getBoundingClientRect().bottom + 44, b = D.querySelector('.pozalt').getBoundingClientRect().top - 10; return { W: r.width, H: r.height, a, b }; };
    const hedef = () => {
      if (!z) return []; const l = ters ? aynala(z.k) : z.k, b = kutu(l), A = alan();
      if (!yerles) { const yuk = Math.min((A.b - A.a) * (z.y || .8), (A.b - A.a) * .96), s = Math.min(yuk / b.h, A.W * .9 / b.w), bos = A.W - b.w * s; yerles = { s, x: Math.max(8 + b.w * s / 2, Math.min(A.W - 8 - b.w * s / 2, A.W * (z.yp || y?.x && z.n === 1 ? (a => ters ? 1 - a : a)(z.yp ? z.x : y.x) : .5))), y: A.b - b.h * s / 2 }; if (bos < 16) yerles.x = A.W / 2; if (z.yp) yerles.y -= (A.b - A.a) * .02; }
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
        if (oto && iyi > sinir && Date.now() > cekZ) geri(z?.h ? 0 : 1);
      }
      halka.style.setProperty('--d', Math.min(1, iyi / sinir)); D.classList.toggle('tam', iyi > 0);
      x.clearRect(0, 0, c.width, c.height); if (z?.yp && cizgiler) { const A = alan(), q = [0, A.a * o, c.width, (A.b - A.a) * o]; yapi(x, z.yp, q, 5 * o, '#0009', ters); yapi(x, z.yp, q, 2.4 * o, '#ffd23f', ters); } if (H.length) siluet(x, H.l, turler(z, w), [yerles.s * o, (yerles.x - (H.b.x + H.b.w / 2) * yerles.s) * o, (yerles.y - (H.b.y + H.b.h / 2) * yerles.s) * o], 4 * o, H.map((_, i) => uyar(sonuc?.[i], P) ? '#4dffa0' : '#ffffff'), .1);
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
  return { kur: y => { Y = y; }, ekran: { poz }, uyum, kutu, siluet, turler, kucuk, ozeller, KARE: () => [['📷', L('Poz rehberi', 'Pose guide'), 'poz']] };
})();
