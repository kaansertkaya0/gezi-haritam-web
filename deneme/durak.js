// Çok duraklı gezi: x.durak = [{ c, ad, lat, lon, a, z }], a varış günü, z ayrılış günü. Geceler a'dan z'ye sayılır; iki durağın ortak günü yeni durağındır.
// Kayıtta x.c hep ilk durağın ülkesidir. planlar() onu bugünkü durağın ülkesiyle verir; belirli bir gün gereken yer durakta(x, gün) ya da gor(x, gün) kullanır.
// Durağı olmayan eski plan hiçbir işlevde değişmez. Ek alanlar: u: "bütün ülke" durağı, ot: otel kaydının anahtarı.
// Metinler L('Türkçe', 'English') ile yazılır; dosya iki dilde ortaktır. rehber.js Durak.kur({...}) ile yardımcılarını verir.
const Durak = (() => {
  let Y; const L = (a, b) => DIL === 'en' ? b : a, el = (...a) => Y.el(...a), p = (t, c) => Y.p(t, c);
  const artir = (g, n) => new Date(Date.parse(g + 'T12:00Z') + n * 864e5).toISOString().slice(0, 10), arasi = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
  const bugun = () => Y ? Y.bugun() : new Date().toISOString().slice(0, 10), gunSec = t => /^\d{4}-\d\d-\d\d$/.test(t) && Date.parse(t) ? t : '', kopya = x => JSON.parse(JSON.stringify(x));

  // ==== Okuma ==== hepsi saf; durağı olmayan planda planın kendi ülkesi ve tarihleri döner
  const liste = x => Array.isArray(x?.durak) ? x.durak : [], gece = d => d.a && d.z ? arasi(d.a, d.z) : 0, tarihli = D => D.length > 0 && D.every(d => d.a && d.z);
  const gunu = (x, g) => typeof g === 'number' ? g && x.a ? artir(x.a, g - 1) : '' : g || bugun();
  // Tek kapı: planın o günkü durağı. gun: 'YYYY-AA-GG', gezinin kaçıncı günü (sayı) ya da boş (bugün)
  function durakta(x, gun) {
    const D = liste(x); if (!D.length) return { c: x?.c }; const g = gunu(x, gun), T = D.filter(d => d.a); if (!T.length || !g) return D[0];
    const son = l => l.reduce((s, d) => d.a >= s.a ? d : s), icinde = T.filter(d => d.a <= g && d.z >= g), once = T.filter(d => d.a <= g); return icinde.length ? son(icinde) : once.length ? son(once) : T[0];
  }
  const gor = (x, gun) => liste(x).length ? { ...x, c: durakta(x, gun).c } : x;
  // O gün bir duraktan ötekine geçiliyorsa ayrıldığı durak
  function gecis(x, gun) { const g = gunu(x, gun), s = durakta(x, g); return s.a && s.a === g ? liste(x).filter(d => d !== s && d.a < g && d.z >= g).at(-1) || null : null; }
  const ulkeler = x => { const D = liste(x); return D.length ? [...new Set(D.map(d => d.c))] : x?.c ? [x.c] : []; }, gecer = (x, c) => ulkeler(x).includes(c), cok = x => liste(x).length > 1;
  // Aynı ülkede art arda geçen duraklar tek parça: { ...plan, c, a, z, A0: gezinin ilk günü, D: duraklar }
  function parcalar(x) { const D = liste(x); if (!D.length) return [{ ...x, A0: x.a, D: [] }]; const o = []; for (const d of D) { const s = o.at(-1); if (s && s.c === d.c) { s.D.push(d); if (d.z > s.z) s.z = d.z; } else o.push({ ...x, c: d.c, a: d.a, z: d.z, A0: x.a, D: [d] }); } return o; }
  const icin = (x, c) => parcalar(x).filter(s => s.c === c), parca = (x, gun) => { const d = durakta(x, gun); return parcalar(x).find(s => s.D.includes(d)) || parcalar(x)[0]; };
  // O ülkenin bitmemiş ilk parçası: tatil, şenlik, bilet satışı buna bakar
  const ilk = (l, c, b = bugun()) => l.flatMap(x => icin(x, c)).filter(s => s.a && (s.z || s.a) >= b).sort((s, t) => s.a.localeCompare(t.a))[0];
  // Ülkede ilk ve son gün. Schengen tek alan sayılır: çıkış günü, alandaki son gündür
  function sure(x, c) { const P = icin(x, c), S = parcalar(x); if (!P.length) return ['', '']; let a = P[0].a, z = P.at(-1).z || ''; if (Hazirlik.sch(c)) for (let i = S.indexOf(S.find(s => s.c === c && s.z === z)) + 1; i > 0 && i < S.length && Hazirlik.sch(S[i].c); i++) if (S[i].z > z) z = S[i].z; return [a || '', z]; }
  // Schengen'de geçen süreler, art arda gelenler birleşik: [[giriş, çıkış]]
  const schengen = x => { const o = []; for (const s of parcalar(x)) { if (!Hazirlik.sch(s.c) || !s.a || !s.z) continue; const y = o.at(-1); if (y && s.a <= y[1]) { if (s.z > y[1]) y[1] = s.z; } else o.push([s.a, s.z]); } return o; };
  // Pasaport bütün ülkelere yetmeli: en kötü sonuç döner
  const KOTU = ['iyi', 'sinir', 'kisa', 'bitik'], pasaport = (x, ev, pas) => ulkeler(x).filter(c => c !== ev).map(c => { const [a, z] = liste(x).length ? sure(x, c) : [x.a, x.z || x.a], q = Hazirlik.pasaport(c, ev, pas, a, z); return q && { ...q, c }; }).filter(Boolean).sort((q, r) => KOTU.indexOf(r.d) - KOTU.indexOf(q.d) || r.en.localeCompare(q.en))[0] || null;
  // O günün noktası: günün yeri belli işi, yoksa durağın kendisi. Hava ve çevre araması kullanır
  function nokta(x, gun) {
    const g = gunu(x, gun), n = x.a && g ? arasi(x.a, g) + 1 : 0, l = x.is.filter(i => i.lat != null), i = l.find(i => i.g === n); if (i) return i; if (!liste(x).length) return l[0] || null;
    const d = durakta(x, g); return d.lat != null ? d : l.find(i => i.g && durakta(x, i.g) === d) || null;
  }
  // Ülke ekranlarında o ülkedeki durak: bugünkü, yoksa sıradaki
  function ulkede(c, x = Y.gezisi(c)) { const D = liste(x).filter(d => d.c === c); if (!D.length) return null; const s = durakta(x); return s.c === c ? s : D.find(d => d.z >= bugun()) || D[0]; }
  // Biletteki hat: art arda aynı ülke tek durak
  const hat = x => parcalar(x).map(s => ({ c: s.c, D: s.D }));
  const adlar = x => [...new Set(liste(x).map(d => d.ad))], ozetAd = l => l.length > 4 ? l.slice(0, 3).join(', ') + L(` ve ${l.length - 3} durak daha`, ` and ${l.length - 3} more`) : l.join(', ');
  // Geceler: durağı olmayan ve iki durağa birden yazılan geceler, art arda gelenler birlikte: [{ tur, a, n, D }]
  function geceler(x) {
    const D = liste(x), o = []; if (!x.a || !x.z || !tarihli(D)) return o; const bas = D.reduce((g, d) => d.a < g ? d.a : g, x.a), son = D.reduce((g, d) => d.z > g ? d.z : g, x.z);
    for (let g = bas, k = 0; g < son && k < 400; g = artir(g, 1), k++) { const l = D.filter(d => d.a <= g && d.z > g), tur = !l.length ? 'bos' : l.length > 1 ? 'cift' : ''; if (!tur) continue; const s = o.at(-1), im = l.map(d => D.indexOf(d)).join(); if (s && s.im === im && artir(s.a, s.n) === g) s.n++; else o.push({ tur, a: g, n: 1, D: l, im }); } return o;
  }

  // ==== Kayıt ==== oku: depodan geleni düzeltir; yaz: ilk ülkeyi ve otel anahtarlarını yerine koyar
  function temiz(l) { return (Array.isArray(l) ? l : []).filter(d => d && /^[A-Z]{2}$/.test(d.c)).slice(0, 30).map(d => { const a = gunSec(d.a), z = gunSec(d.z); return { c: d.c, ad: String(d.ad || d.c).slice(0, 60), ...(d.lat != null && d.lon != null && Math.abs(d.lat) <= 90 && Math.abs(d.lon) <= 180 ? { lat: +d.lat, lon: +d.lon } : {}), a, z: a ? z >= a ? z : a : '', ...d.u ? { u: 1 } : {}, ...d.ot ? { ot: String(d.ot).slice(0, 40) } : {} }; }); }
  function oku(x) { if (x.durak === undefined) return x; const { durak, ...k } = x, D = temiz(durak); return D.length ? gor(otKoy({ ...k, durak: D })) : k; }
  const bosOt = (x, c) => { let n = 1; while (liste(x).some(q => q.ot === `${c}~${x.id}${n}`)) n++; return `${c}~${x.id}${n}`; };
  function otKoy(x) { const D = liste(x); for (const [i, d] of D.entries()) if (!d.ot || D.some((q, k) => k < i && q.ot === d.ot)) d.ot = D.some(q => q !== d && q.ot === d.c) ? bosOt(x, d.c) : d.c; return x; }
  function yaz(x) { if (x.durak === undefined) return x; const D = liste(x); if (!D.length) { delete x.durak; return x; } x.c = D[0].c; return otKoy(x); }
  // Bağlantıya girenler: [ülke, ad, enlem, boylam, varış, ayrılış, bütün ülke mi]
  const kod = x => liste(x).map(d => [d.c, d.ad, d.lat == null ? null : +d.lat.toFixed(4), d.lon == null ? null : +d.lon.toFixed(4), d.a || '', d.z || '', d.u ? 1 : 0]);
  const coz = l => temiz((Array.isArray(l) ? l : []).filter(Array.isArray).map(([c, ad, lat, lon, a, z, u]) => ({ c, ad, lat, lon, a, z, u }))).filter(d => Y.bilgi(d.c)), ayni = (x, y) => JSON.stringify(kod(x)) === JSON.stringify(kod(y));

  // ==== Değiştirme ==== y: degis() içindeki plan; yerinde değişir
  // İşlerin, günlüğün ve güne başlama saatinin gün numarası değişince hepsi birlikte taşınır
  function gunTasi(y, f) { const s = g => Math.max(1, f(+g)); for (const i of y.is || []) if (i.g) i.g = s(i.g); for (const k of ['gl', 'bas']) if (y[k]) { const o = {}; for (const g in y[k]) { const n = s(g); o[n] = k === 'gl' && o[n] ? o[n] + '\n' + y[k][g] : y[k][g]; } y[k] = o; } }
  // Geceleri eşit böler. Gece yetmezse dönüş günü uzar; kaç gün uzadığı döner
  function paylastir(y) {
    const D = liste(y), k = D.length; if (!k) return 0; if (!y.a || !y.z) { for (const d of D) d.a = d.z = ''; return 0; } let N = arasi(y.a, y.z), uz = 0; if (k > 1 && N < k) { uz = k - N; y.z = artir(y.a, k); N = k; }
    let t = y.a; D.forEach((d, i) => { d.a = t; d.z = t = artir(t, Math.floor(N / k) + (i < N % k ? 1 : 0)); }); return uz;
  }
  // Kişi geceleri kendi değiştirmediyse yeni durak eklenince yeniden eşit bölünür
  const esitMi = y => { const q = kopya({ a: y.a, z: y.z, durak: liste(y) }); return !paylastir(q) && q.durak.every((d, i) => d.a === y.durak[i].a && d.z === y.durak[i].z); };
  const otoAd = y => cok(y) ? ozetAd(adlar(y)).slice(0, 80) : Y.geziAdi(y.c);
  // Yola çıkmadan işaretleri tek ülkede planın, çok ülkede plan~ülke adıyla durur
  const hazirKey = (x, c) => ulkeler(x).length > 1 ? `${x.id}~${c}` : x.id;
  function izle(y, f) { // f'nin çevresi: kendiliğinden konan ad ve hazırlık işaretleri yeni durumla uyumlu kalır
    const ad = otoAd(y) === y.ad, U = ulkeler(y), s = f(); if (ad) y.ad = otoAd(y); const V = ulkeler(y); if (U.length > 1 === V.length > 1) return s;
    const H = Y.oku('hazir', {}), [e, n] = U.length > 1 ? [`${y.id}~${V[0]}`, y.id] : [y.id, `${y.id}~${U[0]}`]; if (H.ok?.[e]) { H.ok[n] = H.ok[e]; delete H.ok[e]; Y.yaz('hazir', H); } return s;
  }
  function ekle(y, o) {
    return izle(y, () => {
      const D = y.durak = liste(y), yeni = { c: o.c, ad: o.ad, ...o.lat != null ? { lat: +(+o.lat).toFixed(5), lon: +(+o.lon).toFixed(5) } : {}, a: '', z: '' }, esit = !D.length || !tarihli(D) || esitMi(y);
      if (!D.length && o.c !== y.c) D.push({ c: y.c, ad: Y.ad(y.c), a: '', z: '', u: 1 });
      const u = D.findIndex(d => d.u && d.c === o.c); if (u >= 0) D[u] = { ...yeni, a: D[u].a, z: D[u].z, ...D[u].ot ? { ot: D[u].ot } : {} }; else D.push(yeni);
      if (esit) return paylastir(y); if (u >= 0) return 0; const s = D.at(-2), n = gece(s); yeni.z = y.z;
      if (s.z < y.z) { yeni.a = s.z; return 0; } if (n > 1) { yeni.a = s.z = artir(s.z, -Math.floor(n / 2)); return 0; } yeni.a = s.z; yeni.z = y.z = artir(s.z, 1); return 1;
    });
  }
  // Silinen durağın geceleri komşusuna geçer
  function sil(y, i) { izle(y, () => { const D = y.durak, d = D[i], o = D[i - 1], s = D[i + 1]; if (o && o.z === d.a) o.z = d.z; else if (!o && s && s.a === d.z) s.a = d.a; D.splice(i, 1); }); if (!y.durak.length) delete y.durak; }
  // Sıra değişince her durak kendi gece sayısını ve işlerini yanında götürür
  function sirala(y, i, yon) {
    const D = y.durak, j = i + yon; if (!D[j]) return; const t = tarihli(D) && y.a, G = [...new Set([...(y.is || []).map(q => q.g), ...Object.keys(y.gl || {}), ...Object.keys(y.bas || {})].map(Number))].filter(Boolean), yer = new Map(t ? G.map(g => { const d = durakta(y, g); return [g, [d, arasi(d.a, artir(y.a, g - 1))]]; }) : []);
    izle(y, () => { [D[i], D[j]] = [D[j], D[i]]; }); if (!t) return; let g = y.a; for (const d of D) { const n = gece(d); d.a = g; d.z = g = artir(g, n); } if (g > y.z) y.z = g; gunTasi(y, n => { const q = yer.get(n); return q ? arasi(y.a, artir(q[0].a, q[1])) + 1 : n; });
  }
  // Bir durağın tarihi: bitişik komşusu da onunla kayar, gezinin ilk ve son günü duraklara uyar
  function tarihle(y, i, k, v) {
    const D = y.durak, d = D[i], e = { ...d }, o = D[i - 1], s = D[i + 1]; if (!v) return; d[k] = v; if (d.z < d.a || !d.z) d[k === 'a' ? 'z' : 'a'] = v; if (!d.a) d.a = v;
    if (s && e.z && s.a === e.z && d.z !== e.z && d.z <= s.z) s.a = d.z; if (o && e.a && o.z === e.a && d.a !== e.a && d.a >= o.a) o.z = d.a;
    D.sort((m, n) => m.a && n.a ? m.a.localeCompare(n.a) || m.z.localeCompare(n.z) : 0); if (!tarihli(D)) return;
    const a = D[0].a, z = D.reduce((g, q) => q.z > g ? q.z : g, ''), A = y.a, ucta = e.a === A && i === 0; if (!A || a < A || a > A && ucta) { y.a = a; if (A) gunTasi(y, g => g + arasi(a, A)); } if (!y.z || z > y.z || z < y.z && e.z === y.z) y.z = z;
  }
  // Her durak bir sonrakine varışla biter; boşluk ve çakışma kalmaz
  function ucuca(y) { const D = y.durak; if (D.some((d, i) => i && d.a === D[i - 1].a) || D.at(-1).a >= y.z && y.z > y.a) return paylastir(y); D.forEach((d, i) => { d.z = D[i + 1]?.a || y.z; }); D[0].a = y.a; return 0; }
  // Gezinin kendi tarihi değişti: gidiş günüyle bütün duraklar kayar, dönüş günü son durağı uzatır ya da kısaltır
  function geziTarih(y, a, z) {
    const D = liste(y), A = y.a, Z = y.z; if (!tarihli(D) || !A || !a || !z) { y.a = a; y.z = z; if (D.length && a && z) paylastir(y); return; }
    const n = arasi(A, a), yeniZ = z === Z && n ? artir(Z, n) : z; y.a = a; for (const d of D) { d.a = artir(d.a, n); d.z = artir(d.z, n); } y.z = yeniZ < a ? a : yeniZ; const s = D.at(-1); if (s.z === artir(Z, n) || s.z > y.z) { if (y.z >= s.a) s.z = y.z; else paylastir(y); }
  }

  // ==== Ekran ==== plan sayfasındaki duraklar bölümü
  const aralik = d => Nesne.aralik(d.a, d.z), geceYaz = n => n ? L(`${n} gece`, Cog(n, 'night')) : L('gün içinde', 'day visit'), gunKisa = g => new Date(g + 'T12:00').toLocaleDateString(YEREL, { day: 'numeric', month: 'long' });
  const btn = (i, t, f, c = 'soft') => el('button', { className: c, onclick: f }, i ? Ikon(i) : '', t), alt = d => [d.u ? L('Bütün ülke', 'Whole country') : Y.ad(d.c), d.a && aralik(d), d.a && geceYaz(gece(d))].filter(Boolean).join(', ');
  const sehirAd = (c, t) => SehirVeri.baskent(c, String(t).split(', ')[0]).slice(0, 60); // Firenze yazılan şehir Floransa olur
  let acik = '', ara = ''; // açık durağın ayarı ve arama kutusu, yalnız ekran açıkken
  function bolge(d) { return Y.gezBolge(d.c, d).catch(() => null); }
  const yerBul = d => btn('landmark', L('Yer bul', 'Find places'), async () => { const f = d.lat != null && await Geo.load(d.c).then(() => bolge(d)).catch(() => null); f ? Y.nav('gez', d.c, f.p || f.id, ...f.p ? [f.id] : []) : Y.nav('gez', d.c); }, 'mini');
  function uyarilar(x) {
    const l = geceler(x); if (!l.length) return ''; const yaz = q => { const s = artir(q.a, q.n - 1), g = q.n > 1 ? L(`${Nesne.aralik(q.a, s)} arasındaki ${q.n} gece`, `the ${q.n} nights of ${Nesne.aralik(q.a, s)}`) : L(`${gunKisa(q.a)} gecesi`, `the night of ${gunKisa(q.a)}`); return q.tur === 'bos' ? L(`${g} için durak yok.`, `No stop for ${g}.`) : L(`${g} birden çok durakta görünüyor: ${q.D.map(d => d.ad).join(', ')}.`, `More than one stop on ${g}: ${q.D.map(d => d.ad).join(', ')}.`); };
    return el('div', { className: 'durakuyar', role: 'status' }, ...l.slice(0, 3).map(q => p(yaz(q), 'uyar')), el('button', { className: 'mini', textContent: L('Tarihleri uç uca getir', 'Line up the dates'), onclick: () => { let n = 0; Y.planDegis(x.id, y => { n = ucuca(y); }); Y.uyar(uzadi(x.id, n) || L('Her durak bir sonrakine varışınla bitiyor.', 'Each stop now ends when the next one starts.')); Y.side(); } }));
  }
  const uzadi = (id, n) => { const z = n && Y.planlar().find(q => q.id === id)?.z; return z ? L(`Gece yetmedi, dönüşün ${gunKisa(z)} oldu.`, `There were not enough nights, so you now return on ${gunKisa(z)}.`) : ''; };
  function aramaKutu(x) {
    const s = liste(x).at(-1), c = s?.c || x.c, var_ = new Set(liste(x).map(d => d.ad)), not = p('', 'uyar'); not.setAttribute('role', 'status');
    const koy = o => { if (!Y.bilgi(o.c)) return void (not.textContent = L('Bu yer için ülke bilgisi yok, başka bir şehir dene.', 'There is no country information for this place. Try another city.')); const ad = sehirAd(o.c, o.ad); if (s && !s.u && s.c === o.c && s.ad === ad) return void (not.textContent = L(`${ad} zaten son durağın.`, `${ad} is already your last stop.`)); let n = 0; ara = ''; Y.planDegis(x.id, y => { n = ekle(y, { ...o, ad }); }); Y.uyar(L(`${ad} eklendi.`, `${ad} added.`) + (n ? ' ' + uzadi(x.id, n) : '')); Y.side(); };
    return el('div', { className: 'durakara' }, p(liste(x).length ? L('Sıradaki şehir hangisi?', 'Which city is next?') : L('İlk şehir hangisi?', 'Which city is first?')), ...Secim.sehirAra(c, koy, SehirVeri.liste(c).filter(t => !var_.has(t)).slice(0, 6)), not, btn('', L('Vazgeç', 'Cancel'), () => { ara = ''; Y.side(); }, 'mini'));
  }
  // Duraklar arası: kuş uçuşu uzaklık, dokununca Şehirden şehre dolu açılır
  const aradaki = (a, b) => a.lat == null || b.lat == null ? '' : el('button', { className: 'durakyol', ariaLabel: L(`${a.ad} ile ${b.ad} arasında nasıl gidilir?`, `How to get from ${a.ad} to ${b.ad}`), onclick: () => Secim.sehirdenAc(a, b, y => Y.nav('sehirden', y)) }, Ikon('train-front'), L(`${Y.metre(Y.uzak(a, b))}, nasıl gidilir?`, `${Y.metre(Y.uzak(a, b))}, how to get there`));
  function bolum(x) {
    const D = liste(x), duz = f => { Y.planDegis(x.id, f); Y.side(); }, acAra = () => { ara = x.id; Y.side(); setTimeout(() => document.querySelector('.durakara input')?.focus()); };
    if (!D.length) return [ara === x.id ? aramaKutu(x) : btn('route', L('Birden çok şehir mi? Durak ekle', 'More than one city? Add a stop'), acAra)];
    const b = bugun(), simdi = x.a && x.a <= b && (x.z || x.a) >= b ? durakta(x) : null, h = el('h2', { textContent: L('Duraklar', 'Stops') });
    const satir = (d, i) => {
      const k = x.id + i, ayar = el('div', { className: 'durakayar', hidden: acik !== k }), ac = el('button', { className: 'durakac', onclick: () => { ayar.hidden = !ayar.hidden; acik = ayar.hidden ? '' : k; ac.setAttribute('aria-expanded', !ayar.hidden); } }, el('span', {}, el('b', { textContent: d.ad }), el('small', { textContent: (d === simdi ? L('Bugün buradasın. ', 'You are here today. ') : '') + alt(d) })), el('i', { ariaHidden: 'true', textContent: '⋯' })); ac.setAttribute('aria-expanded', !ayar.hidden);
      const gun = (q, t, o) => el('label', { textContent: t }, el('input', { className: 'field', type: 'date', value: d[q], ...o, onchange: e => { const v = e.target.value; if (!v || v < '2000' || v >= '2100') { e.target.value = d[q]; return v && Y.uyar(L('Yılı kontrol et.', 'Check the year.')); } duz(y => { const eski = y.durak[i]; tarihle(y, i, q, v); acik = x.id + y.durak.indexOf(eski); }); } }));
      let n = 0; const sl = btn('trash-2', L('Durağı sil', 'Delete stop'), () => { if (!n) { n = 1; return void (sl.lastChild.textContent = L('Emin misin? Evet, sil', 'Are you sure? Yes, delete')); } acik = ''; duz(y => sil(y, i)); }, 'mini');
      const tasi = (yon, t, a) => D[i + yon] ? Object.assign(el('button', { className: 'mini', textContent: t, ariaLabel: a, onclick: () => { acik = x.id + (i + yon); duz(y => sirala(y, i, yon)); } })) : '';
      ayar.append(x.a && x.z || d.a ? el('div', { className: 'row esit' }, gun('a', L('Varış', 'Arrive')), gun('z', L('Ayrılış', 'Leave'), d.a ? { min: d.a } : {})) : p(L('Gezinin gidiş ve dönüş gününü seçince geceleri duraklara bölerim.', 'Choose the trip dates and I will share the nights between the stops.'), 'dip'),
        el('div', { className: 'dugme duz' }, tasi(-1, L('Öne al', 'Move earlier'), L(`${d.ad}: öne al`, `${d.ad}: move earlier`)), tasi(1, L('Sonraya al', 'Move later'), L(`${d.ad}: sonraya al`, `${d.ad}: move later`)), yerBul(d), btn('bed-double', L('Otelim', 'My hotel'), () => Y.nav('otelim', d.c, otelNo(d)), 'mini'), btn('book-open', L('Ülke rehberi', 'Country guide'), () => Y.nav('rehber', d.c), 'mini'), sl));
      return el('li', { className: d === simdi ? 'burada' : d.z && d.z < b || simdi && d.a < simdi.a ? 'gecildi' : '' }, ac, ayar, D[i + 1] ? aradaki(d, D[i + 1]) : '');
    };
    const H = D.filter(d => d.lat != null), cizgi = () => Y.haritada(D.map((d, i) => ({ n: d.ad, a: d.a ? aralik(d) : Y.ad(d.c), lat: d.lat, lon: d.lon })).filter(q => q.lat != null), 1);
    return [h, el('ol', { className: 'durakhat' }, ...D.map(satir)), uyarilar(x), ara === x.id ? aramaKutu(x) : el('div', { className: H.length > 1 ? 'two' : '' }, btn('plus', L('Durak ekle', 'Add a stop'), acAra), H.length > 1 ? btn('map', L('Haritada gör', 'See on the map'), cizgi) : ''), !(x.a && x.z) ? p(L('Gidiş ve dönüş gününü seçince geceleri duraklara bölerim.', 'Choose your dates and I will share the nights between the stops.'), 'dip') : ''];
  }
  // Gün gün planda durağın başlığı
  const gunBas = (x, d) => el('div', { className: 'gundurak' }, el('h3', {}, d.ad, el('small', { textContent: [Y.ad(d.c), d.a && aralik(d)].filter(q => q && q !== d.ad).join(', ') })), yerBul(d));
  const gunEk = (x, g) => cok(x) && g && x.a ? ', ' + durakta(x, g).ad : '';

  // ==== Bilet ==== nereden nereye: ülke kodları hat üstünde, altında şehirler. Tek duraklı gezide null döner, bilet eskisi gibi kalır
  function rota(x, ev) {
    if (!cok(x)) return null; let H = hat(x); const b = bugun(), s = x.a && x.a <= b && (x.z || x.a) >= b ? durakta(x) : null, ad = [H[0].c !== ev && Y.ad(ev), ...H.map(h => Y.ad(h.c))].filter(Boolean).join(', '), U = [...H[0].c !== ev ? [{ c: ev, D: [], ev: 1 }] : [], ...H], uzun = U.length > 4;
    const G = uzun ? [...U.slice(0, 2), { c: `+${U.length - 3}`, D: U.slice(2, -1).flatMap(h => h.D), ara: 1 }, U.at(-1)] : U, k = el('span', { className: 'hatsira', role: 'img', ariaLabel: ad }, ...G.flatMap((h, i) => [i ? el('i', { className: 'hatyol' }) : '', el('b', { className: (s && h.D.includes(s) ? 'burada' : '') + (h.ara ? ' fazla' : ''), textContent: h.c })]).filter(Boolean));
    const l = liste(x).filter((d, i, a) => !i || a[i - 1].ad !== d.ad), son = l.length > 5 && !s ? [...l.slice(0, 4), { ad: L(`${l.length - 4} durak daha`, `${l.length - 4} more`) }] : l; return el('span', { className: 'rota cokhat' }, k, el('small', {}, ...son.flatMap((d, i) => [i ? ', ' : '', s && d === s ? el('strong', { textContent: d.ad }) : d.ad]).filter(Boolean)));
  }
  const bayraklar = x => ulkeler(x).slice(0, 5).map(c => Y.bayrak({ id: c }));

  // ==== Otel ==== aynı ülkede iki durağın iki oteli olur. İlk durak ülkenin eski kaydını kullanır, sonrakiler 'IT~plan2' gibi ayrı durur
  const otelNo = d => (d.ot || d.c).split('~')[1] || '0', otelKey = (c, k) => k && k !== '0' ? `${c}~${k}` : k === '0' ? c : ulkede(c)?.ot || c, otel = (c, k) => Y.oku('otel', {})[otelKey(c, k)] || {}, otelUlke = k => k.split('~')[0];
  // Otelim ekranının üstü: o ülkede birden çok durak varsa hangisinin oteli
  function otelSec(c, k) { const x = Y.gezisi(c), D = liste(x).filter(d => d.c === c), key = otelKey(c, k); if (D.length < 2) return ''; return el('div', { className: 'kaydir cip', role: 'group', ariaLabel: L('Hangi durağın oteli?', 'Hotel for which stop?') }, ...D.map(d => { const b = el('button', { textContent: d.ad, onclick: () => Y.nav('otelim', c, otelNo(d)) }); b.setAttribute('aria-pressed', (d.ot || d.c) === key); return b; })); }
  const otelSehir = key => { for (const x of Y ? Y.planlar() : []) { const D = liste(x), d = D.find(d => d.ot === key); if (d && D.filter(q => q.c === d.c).length > 1) return d.ad; } return ''; };

  // ==== Yola çıkmadan ==== bir kez yapılan işler bütün ülkelerde birlikte işaretlenir, ötekiler ülkenin kendisine aittir
  const ORTAK = ['sigorta', 'ilac', 'cocuk', 'harc', 'banka', 'kopya', 'edevlet'], hazirUlke = x => ulkeler(x).filter(c => c !== Y.yurt());
  const hazirBas = (H, x) => { const o = {}; if (ulkeler(x).length > 1) for (const c of ulkeler(x)) for (const k of ORTAK) if (H.ok[`${x.id}~${c}`]?.[k]) o[k] = 1; return o; };
  const hazirYay = (H, x, id, v) => { if (x && ORTAK.includes(id) && ulkeler(x).length > 1) for (const c of hazirUlke(x)) (H.ok[`${x.id}~${c}`] ||= hazirBas(H, x))[id] = v; };
  // Ülke seçimi: her ülkenin altında kaç işi bittiği yazar
  function hazirSec(x, c, say) { const l = x ? hazirUlke(x) : []; if (l.length < 2) return ''; const k = el('div', { className: 'ikili hazirsec' + (l.length > 3 ? ' kaydir cip' : ''), role: 'group', ariaLabel: L('Hangi ülke?', 'Which country?') }, ...l.map(q => { const b = el('button', { onclick: () => Y.nav('hazir', q) }, Y.ad(q), el('small', { textContent: say(q).join('/') })); b.setAttribute('aria-pressed', q === c); return b; })); return el('div', {}, k, p(L('Vize, pasaport, priz ve form her ülke için ayrı. Sigorta gibi bir kez yapılan işler hepsinde birlikte işaretlenir.', 'Visa, passport, plug and arrival form are separate for each country. Things you do once, like insurance, are ticked for all of them.'), 'dip')); }

  // ==== Durağa göre sıralama ==== en yakın havalimanı, durağın adını taşıyan şehir öne geçer
  const kod3 = h => UcusVeri.H[/\(([A-Z]{3})\)/.exec(h.a[0])?.[1]];
  function havaSira(c, l) { const d = ulkede(c); if (!d || d.lat == null) return { l, not: '' }; const m = h => { const q = kod3(h); return q ? Y.uzak(q, d) : 1e9; }, s = [...l].sort((a, b) => m(a) - m(b)); return { l: s, not: s.length && m(s[0]) > 12e4 ? L(`${d.ad} için araştırılmış havalimanı yok. En yakını ${Y.metre(m(s[0]))} uzakta, en üstte.`, `We have not researched an airport for ${d.ad}. The nearest one is ${Y.metre(m(s[0]))} away and comes first.`) : '' }; }
  function sehirSira(c, l, f) { const d = ulkede(c); if (!d) return l; const v = (SehirVeri.V.find(q => q[0] === c && q.includes(d.ad)) || ['', d.ad]).slice(1).map(Y.sade), u = q => [].concat(f(q)).some(t => v.some(n => Y.sade(t).includes(n))); return [...l.filter(u), ...l.filter(q => !u(q))]; }
  // Yerleri günlere dağıtırken her yer en yakın durağının günlerinde kalır. f: Kesif.dagit
  function dagit(x, N, bas, f) {
    const D = liste(x).filter(d => d.lat != null && d.a); if (!D.length || !x.a) return f(x.is, N, bas); const o = [], en = i => D.reduce((s, d) => Y.uzak(d, i) < Y.uzak(s, i) ? d : s);
    for (const d of D) { const son = Math.min(N, arasi(x.a, d.z) + (d === D.at(-1) || !gece(d) ? 1 : 0)), ilkG = Math.max(bas, arasi(x.a, d.a) + 1); o.push(...f(x.is.map(i => i.lat == null || !i.g && en(i) !== d ? { ...i, lat: null } : i), son, ilkG)); } return o.sort((a, b) => a[1] - b[1] || a[0] - b[0]);
  }
  return { kur: y => { Y = y; }, liste, durakta, gor, gecis, ulkeler, gecer, cok, parcalar, icin, parca, ilk, sure, schengen, pasaport, nokta, ulkede, geceler, temiz, oku, yaz, kod, coz, ayni, ekle, sil, sirala, tarihle, ucuca, geziTarih, paylastir, otoAd, izle, bolum, gunBas, gunEk, rota, bayraklar, otelNo, otelKey, otel, otelUlke, otelSec, otelSehir, hazirKey, hazirUlke, hazirBas, hazirYay, hazirSec, havaSira, sehirSira, dagit, artir, arasi };
})();
