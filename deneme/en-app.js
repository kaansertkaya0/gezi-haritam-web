{
const $ = id => document.getElementById(id), cv = $('cv'), g = cv.getContext('2d');
const el = (t, a = {}, ...k) => { const e = Object.assign(document.createElement(t), a); e.append(...k); return e; };
let trip = null, every = [], photos = [], loaded = false, at = { c: null, r: null, d: null }, m = null, busy = '', note = '', seq = 0;

// ---- Yer adları ----
const NOUN = { TR: ["provinces", "districts"], US: ["states", "districts"], DE: ["states", "districts"], AT: ["states", "districts"], AU: ["states", "local councils"], BR: ["states", "municipalities"], IN: ["states", "districts"], MX: ["states", "municipalities"], NG: ["states", "districts"], MY: ["states", "districts"], CA: ["states", "regions"], CH: ["cantons", "districts"], JP: ["provinces", "municipalities"], FR: ["regions", "provinces"], IT: ["regions", "provinces"], ES: ["regions", "provinces"] };
const noun = c => NOUN[c] || ["regions", "districts"];
const where = p => [p.dn, p.rn, p.c && Geo.by[p.c]?.n].filter(Boolean).join(', ') || "No place chosen";
const inAt = (p, a = at) => (!a.c || p.c === a.c) && (!a.r || p.r === a.r) && (!a.d || p.d === a.d);
const pool = () => trip ? trip.ps : photos; // gezi açıkken haritada yalnız o gezi
const byDate = (a, b) => (b.t || b.at || '').localeCompare(a.t || a.at || '');
const tally = k => { const o = {}; for (const p of pool()) if (p[k] && inAt(p)) o[p[k]] = (o[p[k]] || 0) + 1; return o; };

// ---- Projeksiyon ve görünüm ----
const R = 180 / Math.PI, merc = l => -R * Math.log(Math.tan(Math.PI / 4 + Math.max(-85, Math.min(85, l)) / R / 2)), imerc = y => 2 * R * Math.atan(Math.exp(-y / R)) - 90;
const mill = l => -1.25 * R * Math.log(Math.tan(Math.PI / 4 + .4 * l / R)), imill = y => 2.5 * R * (Math.atan(Math.exp(-.8 * y / R)) - Math.PI / 4);
let W = 0, H = 0, v = { k: 1, x: 0, y: 0 }, home = v, mid = 0, anim = 0, evde = true; // evde: harita henüz elle oynatılmadı
const flat = () => !at.c, fy = l => flat() ? mill(l) : merc(l), fx = l => l < mid - 180 ? l + 360 : l > mid + 180 ? l - 360 : l;
const scr = (lon, lat) => [fx(lon) * v.k + v.x, fy(lat) * v.k + v.y];
const inv = (x, y) => { let l = (x - v.x) / v.k; l = l > 180 ? l - 360 : l < -180 ? l + 360 : l; const b = (y - v.y) / v.k; return [l, flat() ? imill(b) : imerc(b)]; };
const paths = new WeakMap();
function path(f) {
  const key = flat() ? 'w' : mid; let c = paths.get(f); if (c?.key === key) return c.p;
  const p = new Path2D();
  for (const q of f.polys) { const s = fx((q.b[0] + q.b[2]) / 2) - (q.b[0] + q.b[2]) / 2; for (const r of q) { r.forEach(([x, y], i) => i ? p.lineTo(x + s, fy(y)) : p.moveTo(x + s, fy(y))); p.closePath(); } }
  paths.set(f, { key, p }); return p;
}
function center(fs) { let lo = 180, hi = -180; for (const f of fs) { lo = Math.min(lo, f.b[0]); hi = Math.max(hi, f.b[2]); } if (hi - lo < 180) return (lo + hi) / 2; // 180. meridyeni aşan ülkeler
  let best = 0, a = -1; for (const f of fs) for (const q of f.polys) if (q.a > a) { a = q.a; best = (q.b[0] + q.b[2]) / 2; } return best; }
function fit(fs, pay = .85) { // pay: görünmesi gereken alan payı
  let q = fs.flatMap(f => f.polys).map(p => { const c = (p.b[0] + p.b[2]) / 2, s = fx(c) - c; return { a: p.a, b: [p.b[0] + s, p.b[1], p.b[2] + s, p.b[3]] }; }).sort((a, b) => b.a - a.a), b;
  if (flat()) b = [-168, -56, 180, 78];
  else { // ana kütle: çok uzaktaki küçük adalar ilk görünümü küçültmesin; alanın %85'i sığana kadar genişlet
    const all = q.reduce((s, p) => s + p.a, 0);
    for (let r = .5; ; r *= 2) {
      b = q[0].b.slice(); let sum = q[0].a; const left = new Set(q.slice(1));
      for (let go = 1; go;) { go = 0; const w = Math.max(b[2] - b[0], b[3] - b[1]) * r; for (const p of left) { if (p.b[0] > b[2] + w || p.b[2] < b[0] - w || p.b[1] > b[3] + w || p.b[3] < b[1] - w) continue; left.delete(p); go = 1; sum += p.a; b = [Math.min(b[0], p.b[0]), Math.min(b[1], p.b[1]), Math.max(b[2], p.b[2]), Math.max(b[3], p.b[3])]; } }
      if (sum >= pay * all || !left.size) break;
    }
  }
  return fitBox(b);
}
// Haritanın görünen parçası: altta sayfa, geniş ekranda solda kart var
const ic = () => { const l = (Sayfa.genis ? 416 : 0) + 18, r = W - (Sayfa.genis ? 76 : 18), t = 66, b = H - Sayfa.alt - 70; return { l, t, w: Math.max(60, r - l), h: Math.max(60, b - t) }; };
const orta = () => { const q = ic(); return [q.l + q.w / 2, q.t + q.h / 2]; };
function fitBox(b, enaz = 0, encok = 1e9) {
  const q = ic(), [cx, cy] = orta(), y0 = fy(b[3]), y1 = fy(b[1]), k = Math.max(enaz, Math.min(encok, q.w / Math.max(.002, b[2] - b[0]), q.h / Math.max(.002, y1 - y0)));
  return { k, x: cx - k * (b[0] + b[2]) / 2, y: cy - k * (y0 + y1) / 2 };
}
// Açılış: dünya telefona küçücük sığmasın; fotoğraf olan yerlere, yoksa Türkiye'nin çevresine yaklaş
function dunya() {
  const a = fit(Geo.world), q = photos.map(p => pos(p)).filter(Boolean); if (Sayfa.genis) return a; if (!q.length) return fitBox([-20, 0, 80, 62], a.k, a.k * 2.4);
  const x = q.map(p => p[0]), y = q.map(p => p[1]), lo = l => l.reduce((a, b) => Math.min(a, b)), hi = l => l.reduce((a, b) => Math.max(a, b)); return fitBox([lo(x) - 9, Math.max(-60, lo(y) - 9), hi(x) + 9, Math.min(80, hi(y) + 9)], a.k, a.k * 2.4);
}
function go(to, quick) {
  cancelAnimationFrame(anim); evde = to === home; if (quick || matchMedia('(prefers-reduced-motion:reduce)').matches) { v = to; return draw(); }
  const a = v, t0 = performance.now(), [cx, cy] = orta(), u = [(cx - a.x) / a.k, (cy - a.y) / a.k], w = [(cx - to.x) / to.k, (cy - to.y) / to.k];
  const f = n => { const t = Math.min(1, (n - t0) / 420), e = 1 - (1 - t) ** 3, k = a.k * (to.k / a.k) ** e, z = Math.abs(to.k - a.k) < 1e-9 ? e : (k - a.k) / (to.k - a.k) * to.k / k, px = u[0] + (w[0] - u[0]) * z, py = u[1] + (w[1] - u[1]) * z; v = { k, x: cx - px * k, y: cy - py * k }; draw(); if (t < 1) anim = requestAnimationFrame(f); };
  anim = requestAnimationFrame(f);
}
function zoom(f, x = orta()[0], y = orta()[1]) { const k = Math.max(home.k * .4, Math.min(home.k * 400, v.k * f)); f = k / v.k; return { k, x: x - (x - v.x) * f, y: y - (y - v.y) * f }; }

const pos = p => p.lat != null ? [p.lon, p.lat] : (m && p.c === at.c && (m.by[p.d] || m.by[p.r]) || Geo.by[p.c]?.f)?.c;

// Fotoğraf baloncuğunun çapı: dünya görünümünde küçük bir nokta kadar, yaklaştıkça büyür. n: kümedeki fotoğraf sayısı, d: bir dereceye düşen piksel
const cap = (d, n = 1) => { const z = Math.log2(d / 1.42), b = Math.max(22, Math.min(56, 22 + (z - 1.2) * 6)); return Math.round(b + Math.min(6, Math.log10(n) * 2.5)); };
const SAYI = 34; // bundan küçük baloncukta sayı yazılmaz, yalnız biraz daha büyük durur

// ---- Çizim ----
// Yumuşak altı renk; gezilen yer aynı rengin canlısını alır
const HUES = { light: [['#f8d8bf', '#e0683a'], ['#cfe8cf', '#2f9e6b'], ['#ded6f1', '#7d5bc7'], ['#f9e9ae', '#e5a912'], ['#f6d2dc', '#d3477f'], ['#cfe2f4', '#2f7ac9']], dark: [['#5a3f33', '#f0845a'], ['#29503f', '#3fbd86'], ['#413963', '#a58cf0'], ['#584c26', '#f5c23c'], ['#573246', '#ef6a9d'], ['#29486a', '#5aa2ec']] };
let hues = HUES.light, col = {}, marks = [], queued = 0; const imgs = {};
const colors = () => { const s = getComputedStyle(document.documentElement); for (const k of ['sea', 'land', 'far', 'edge', 'hit', 'hitink', 'ink', 'bg', 'halo']) col[k] = s.getPropertyValue('--' + k).trim(); hues = HUES[s.colorScheme.trim() === 'dark' ? 'dark' : 'light']; };
const draw = () => { if (Gercek.acik) return Gercek.ciz(); if (!queued) queued = requestAnimationFrame(() => { queued = 0; paint(); }); };
const seen = f => { if (f.b[2] - f.b[0] > 180) return true; const [x0, y1] = scr(f.b[0], f.b[1]), [x1, y0] = scr(f.b[2], f.b[3]); return x1 < x0 || !(x1 < 0 || x0 > W || y1 < 0 || y0 > H); };
const layer = () => !at.c ? Geo.world : !m ? [] : at.r && m.kids[at.r] ? m.kids[at.r] : m.r;
const key = () => !at.c ? 'c' : at.r && m?.kids[at.r] ? 'd' : 'r';
function paint() {
  const D = devicePixelRatio || 1; g.setTransform(D, 0, 0, D, 0, 0); g.fillStyle = col.sea; g.fillRect(0, 0, W, H);
  const fill = (fs, c, s, w) => { g.setTransform(D * v.k, 0, 0, D * v.k, D * v.x, D * v.y); g.lineWidth = w / v.k; g.lineJoin = 'round'; g.strokeStyle = s; for (const f of fs) if (seen(f)) { g.fillStyle = typeof c === 'function' ? c(f) : c; const p = path(f); g.fill(p, 'evenodd'); g.stroke(p); } };
  const L = layer(), K = key(), n = tally(K), sel = at.d || (K === 'r' && at.r);
  if (at.c) fill([Geo.by[at.c].f], col.far, col.far, 1), fill(Geo.world.filter(f => f.id !== at.c), col.far, col.edge + '55', .7);
  if (at.c && !m) fill([Geo.by[at.c].f], hues[0][0], col.edge, .8);
  if (K === 'd') fill(m.r.filter(f => f.id !== at.r), col.far, col.edge + '88', .8), fill([m.by[at.r]], col.land, col.edge, 1);
  // Küçük adalar denizde kaybolmasın: çevrelerine kalın bir kıyı çizilir, yakın adalar tek parça görünür
  // Çevresi kara olan küçük ilçeler ada sayılmaz; canlı renk onlarda yalnız "gidildi" demektir
  const sea = f => f.sea ??= (() => { const [a, b, c, d] = f.b, e = Math.max(c - a, d - b) * .2 + .001, x = (a + c) / 2, y = (b + d) / 2, near = [...[...L, ...at.r ? m.r : [], ...Geo.world.filter(o => o.id !== at.c)].filter(o => o !== f && o.b[0] < c + e && o.b[2] > a - e && o.b[1] < d + e && o.b[3] > b - e)];
    return [[a - e, y], [c + e, y], [x, b - e], [x, d + e], [a - e, b - e], [c + e, d + e], [a - e, d + e], [c + e, b - e]].filter(([x, y]) => near.some(o => Geo.has(o, x, y))).length < 4; })();
  const px = f => (f.big ??= Math.max(...f.polys.map(q => Math.max(q.b[2] - q.b[0], q.b[3] - q.b[1])))) * v.k, isle = f => f.b[2] - f.b[0] < 180 && seen(f) && px(f) < 34 && sea(f), isles = L.filter(isle);
  if (at.c) for (const [w, c] of [[19, () => col.edge], [17, f => hues[f.hue || 0][0]]]) { g.setTransform(D * v.k, 0, 0, D * v.k, D * v.x, D * v.y); g.lineJoin = g.lineCap = 'round'; for (const f of isles) { g.lineWidth = w / v.k; g.strokeStyle = c(f); g.stroke(path(f)); } g.lineCap = 'butt'; }
  const lit = at.c ? new Set(isles) : new Set();
  fill(L, f => hues[f.hue || 0][n[f.id] || lit.has(f) ? 1 : 0], col.edge, .8);
  if (sel && m.by[sel]) { g.setTransform(D * v.k, 0, 0, D * v.k, D * v.x, D * v.y); g.lineWidth = 3.5 / v.k; g.strokeStyle = col.ink; g.stroke(path(m.by[sel])); }
  g.setTransform(D, 0, 0, D, 0, 0);
  // parmakla seçilemeyecek kadar küçük adalar için nokta
  const lone = f => !L.some(o => o !== f && !(px(o) < 9) && o.b[0] - 1 < f.b[2] && o.b[2] + 1 > f.b[0] && o.b[1] - 1 < f.b[3] && o.b[3] + 1 > f.b[1]); // dünya haritasında kıtadaki küçük ülkeler kalabalık etmesin
  const tiny = L.filter(f => f.b[2] - f.b[0] < 180 && px(f) < 9 && seen(f) && (at.c || (f.lone ??= lone(f))));
  for (const f of tiny.slice(0, 200)) { const [x, y] = scr(...f.c); g.beginPath(); g.arc(x, y, at.c ? 6 : n[f.id] ? 5 : 3.2, 0, 7); g.fillStyle = hues[f.hue || 0][1]; g.fill(); g.lineWidth = at.c ? 2 : 1; g.strokeStyle = col.bg; g.stroke(); }
  const dots = new Set(tiny);
  if (trip) { // gezinin yolu, çekim sırasıyla
    g.beginPath(); let o; for (const p of trip.ps) { const q = pos(p); if (!q) continue; const [x, y] = scr(...q); if (!o) g.moveTo(x, y); else if (Math.hypot(x - o[0], y - o[1]) < 3) continue; else g.lineTo(x, y); o = [x, y]; }
    g.lineWidth = 2.5; g.lineJoin = 'round'; g.setLineDash([2, 7]); g.lineCap = 'round'; g.strokeStyle = col.ink; g.stroke(); g.setLineDash([]); g.lineCap = 'butt';
  }
  // fotoğraflar: gerçek konumunda, yakın olanlar kümelenir
  const cl = [], ara = cap(v.k) + 5;
  for (const p of pool()) {
    if (!p.c || (at.c && !inAt(p, { c: at.c, r: at.r }))) continue;
    const q = pos(p); if (!q) continue;
    const [x, y] = scr(...q); if (x < -40 || y < -40 || x > W + 40 || y > H + 40) continue;
    const o = cl.find(o => Math.hypot(o.x - x, o.y - y) < ara); o ? o.ps.push(p) : cl.push({ x, y, ps: [p] });
  }
  for (const o of cl) o.c = cap(v.k, o.ps.length) / 2;
  marks = cl; const boxes = cl.map(o => [o.x - o.c - 3, o.y - o.c - 3, o.x + o.c + 3, o.y + o.c + 3]);
  // adlar
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '600 13px Figtree,system-ui,sans-serif';
  for (const f of L.filter(seen).sort((a, b) => b.area - a.area).slice(0, 400)) {
    const w = g.measureText(f.n).width, dot = dots.has(f) || lit.has(f), [x, y0] = scr(...f.c), y = dot ? y0 - (dots.has(f) ? at.c ? 16 : 12 : px(f) / 2 + 17) : y0, bw = (f.b[2] - f.b[0]) * v.k; if (bw < w * .9 && f.id !== sel && !dot) continue;
    const b = [x - w / 2 - 2, y - 9, x + w / 2 + 2, y + 9]; if (b[0] < 0 || b[2] > W || boxes.some(o => b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1])) continue;
    boxes.push(b); g.fillStyle = col.ink; if (n[f.id] || bw < w * 1.15) { g.lineWidth = 3.5; g.lineJoin = 'round'; g.strokeStyle = col.halo; g.strokeText(f.n, x, y); } g.fillText(f.n, x, y);
  }
  for (const o of cl) {
    const p = o.ps[0]; let i = imgs[p.id]; if (!i) { i = imgs[p.id] = new Image(); i.onload = draw; i.src = Store.url(p, 'thumb'); }
    const c = o.c, ic = c - (c < 17 ? 2 : 3); g.save(); g.shadowColor = '#0a0f2a59'; g.shadowBlur = c / 2 * D; g.shadowOffsetY = c / 7 * D; g.beginPath(); g.arc(o.x, o.y, c, 0, 7); g.fillStyle = '#fff'; g.fill(); g.restore(); g.save(); g.beginPath(); g.arc(o.x, o.y, ic, 0, 7); g.clip();
    if (i.complete && i.naturalWidth) { const s = Math.min(i.naturalWidth, i.naturalHeight); g.drawImage(i, (i.naturalWidth - s) / 2, (i.naturalHeight - s) / 2, s, s, o.x - ic, o.y - ic, ic * 2, ic * 2); } g.restore();
    if (o.ps.length > 1 && c * 2 >= SAYI) { const h = Math.round(9 + c * .5), f = Math.round(h * .56); g.font = `800 ${f}px Figtree,system-ui,sans-serif`; const t = String(o.ps.length), w = Math.max(h, g.measureText(t).width + h * .6), bx = o.x + c * .36, by = o.y - c - h * .25; g.fillStyle = col.hit; g.beginPath(); g.roundRect(bx, by, w, h, h / 2); g.fill(); g.fillStyle = col.hitink; g.fillText(t, bx + w / 2, by + h / 2 + .5); }
  }
}

// ---- Dokunma ----
const pts = new Map(); let moved = 0, t0 = 0;
const xy = e => { const b = cv.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
cv.onpointerdown = e => { cancelAnimationFrame(anim); try { cv.setPointerCapture(e.pointerId); } catch {} if (!pts.size) moved = 0; else moved = 99; pts.set(e.pointerId, xy(e)); };
cv.onpointermove = e => {
  if (!pts.has(e.pointerId)) return; const a = [...pts.values()], o = pts.get(e.pointerId), n = xy(e); pts.set(e.pointerId, n); const b = [...pts.values()];
  if (a.length === 1) { moved += Math.hypot(n[0] - o[0], n[1] - o[1]); if (moved > 6) evde = false, v = { ...v, x: v.x + n[0] - o[0], y: v.y + n[1] - o[1] }; }
  else { const d = q => Math.hypot(q[0][0] - q[1][0], q[0][1] - q[1][1]), c = q => [(q[0][0] + q[1][0]) / 2, (q[0][1] + q[1][1]) / 2], [cx, cy] = c(a), [nx, ny] = c(b); evde = false; v = zoom(d(b) / (d(a) || 1), cx, cy); v = { ...v, x: v.x + nx - cx, y: v.y + ny - cy }; }
  draw();
};
cv.onpointerup = cv.onpointercancel = e => { const had = pts.delete(e.pointerId); if (had && !pts.size && moved <= 6 && e.type === 'pointerup') tap(...xy(e)); };
cv.onwheel = e => { e.preventDefault(); cancelAnimationFrame(anim); evde = false; v = zoom(Math.exp(-e.deltaY * (e.ctrlKey ? .01 : .0015)), ...xy(e)); draw(); };
$('zi').onclick = () => Gercek.acik ? Gercek.yakinlas(1) : go(zoom(2)); $('zo').onclick = () => Gercek.acik ? Gercek.yakinlas(-1) : go(zoom(.5));
// Görünümün enlem ve boylam sınırı; gerçek harita aynı yere bakar
const sinir = () => { const q = ic(), a = home, x0 = (q.l - a.x) / a.k, x1 = (q.l + q.w - a.x) / a.k, y0 = (q.t - a.y) / a.k, y1 = (q.t + q.h - a.y) / a.k, lat = flat() ? imill : imerc; return [[Math.max(at.c ? -999 : -170, x0), Math.max(-80, lat(y1))], [Math.min(at.c ? 999 : 180, x1), Math.min(84, lat(y0))]]; };
function tap(x, y) {
  const o = marks.map(o => [o, Math.hypot(o.x - x, o.y - y)]).filter(q => q[1] < Math.max(18, q[0].c + 3)).sort((a, b) => a[1] - b[1])[0]?.[0], K = key();
  if (o) {
    const ids = new Set(o.ps.map(p => p[K]));
    if (o.ps.length > 1 && ids.size > 1) return go(zoom(3, x, y));
    const id = [...ids][0]; if (id && id !== at[K] && !(o.ps.length === 1 && K !== 'c')) return enter(K, id);
    return show(o.ps[0], o.ps);
  }
  dokun(...inv(x, y), q => { const [a, b] = scr(...q); return Math.hypot(a - x, b - y); });
}
// Dokunulan noktadaki yere in: ülke, il, ilçe. uzak: bir noktanın parmağa ekran uzaklığı. Gidilecek yer yoksa 0 döner
function dokun(lon, lat, uzak) {
  const K = key(), hit = fs => fs.filter(f => Geo.has(f, lon, lat)).sort((a, b) => a.area - b.area)[0];
  let f = hit(layer()); if (f) return enter(K, f.id);
  if (K === 'd' && (f = hit(m.r))) return git(at.c, f.id);
  if (!at.c || m) { // küçük ülkeler ve adalar için en yakın etiket noktası
    f = layer().map(f => [f, uzak(f.c)]).filter(q => q[1] < 22).sort((a, b) => a[1] - b[1])[0]?.[0]; if (f) return enter(K, f.id);
  }
  if (at.c && (f = hit(Geo.world)) && f.id !== at.c) return git(f.id);
  return 0;
}
// Seyahat bölümündeyken haritaya dokunmak fotoğraflara değil, o yerin rehberine götürür
const git = (...a) => !at.tool ? nav(...a) : a[1] ? nav('gez', ...a) : nav('rehber', a[0]);
const enter = (K, id) => K === 'c' ? git(id) : K === 'r' ? (m.flat && !m.kids[id] ? 0 : git(at.c, id)) : git(at.c, at.r, id);

// ---- Gezinti (#TR-il-ilçe, #geziler, #gezi-kimlik) ----
const nav = (...a) => { const h = a.filter(Boolean).join('-'); if (location.hash.slice(1) === h) return route(); if (h) location.hash = h; else { history.pushState(null, '', location.pathname + location.search); route(); } };
// Her adresin kaydırma yeri saklanır; geri dönünce ya da üst yoldan çıkınca aynı yere gelinir
const yerler = new Map(), ustune = (...a) => { donus = true; nav(...a); }; let gorunen = null, donus = false, birakKoy = () => {};
function koy(n) {
  const P = $('panel'), f = () => { P.scrollTop = n; if (Math.abs(P.scrollTop - n) < 2) birakKoy(); }; birakKoy(); if (!n) return P.scrollTop = 0;
  const ro = new ResizeObserver(f), t = setTimeout(() => birakKoy(), 2500), el_ = ['touchstart', 'pointerdown', 'wheel']; birakKoy = () => { ro.disconnect(); clearTimeout(t); for (const e of el_) removeEventListener(e, birakKoy, true); birakKoy = () => {}; }; for (const e of el_) addEventListener(e, birakKoy, true); // içerik gelene kadar bekler, kişi dokununca bırakır
  ro.observe($('body')); f();
}
async function route(quick) {
  const ad = location.hash.slice(1), once = gorunen, P = $('panel'), eski = (donus || history.state?.no) && once !== null && once !== ad ? yerler.get(ad) : null;
  if (once !== null && once !== ad) yerler.set(once, { n: P.scrollTop, y: Sayfa.yer }); gorunen = ad; donus = false; if (!history.state?.no) history.replaceState({ ...history.state, no: 1 }, '');
  const s = ++seq, h = ad.split('-'), tool = Seyahat.varMi(h[0]) ? h : null, [c, r, d] = tool ? [Seyahat.ulke(...h), ...h[0] === 'gez' ? h.slice(2) : []] : h, prev = at.c, was = trip; note = '';
  trip = c === 'gezi' && trips().find(t => t.id === r) || null; const list = !trip && /^gezi/.test(c);
  at = { c: trip ? trip.cs.length === 1 ? trip.cs[0] : null : Geo.by[c] ? c : null, r: null, d: null, list, tool };
  bolum(); Sayfa.git(eski?.n > 0 ? eski.y : tool && h[0] !== 'gez' || list && !trips().length ? 'tam' : Sayfa.yer === 'tam' ? 'yari' : Sayfa.yer, { sessiz: true }); // yazı ağırlıklı ekranlarda sayfa tam açılır
  if (at.c !== prev) m = null;
  if (at.c) {
    if (!m) { $('wait').textContent = Geo.by[at.c].n + ": loading map…"; $('wait').hidden = false; mid = center([Geo.by[at.c].f]); if (!prev) { v = home = fit([Geo.by[at.c].f]); } side(); koy(eski?.n || 0); draw(); }
    try { const x = await Geo.load(at.c); if (s !== seq) return; m = x; } catch { if (s === seq) $('wait').textContent = "The map could not be downloaded. Check your connection and tap again."; return; }
    at.r = trip ? null : m.by[r] && !m.by[r].p ? r : m.flat && m.r[0] && m.kids[m.r[0].id] ? m.r[0].id : null; at.d = at.r && m.by[d]?.p === at.r ? d : null; mid = center(m.r);
  } else mid = 0;
  $('wait').hidden = true; home = view();
  go(home, quick || (prev !== at.c && !(was && trip)) || (!prev && !trip && !was)); side(); koy(eski?.n || 0); belir(); if (once !== null && once !== ad && !document.querySelector('dialog[open]')) $('title').focus({ preventScroll: true }); if (!tool) Gercek.yerler([]); if (Gercek.acik && (!tool || at.c)) { Gercek.in(sinir()); Gercek.yenile(); }
}
const view = () => trip ? tripFit() : !at.c ? dunya() : at.r ? fit([m.by[at.d || at.r]], .75) : fit(m ? m.r : [Geo.by[at.c].f]);
addEventListener('hashchange', () => route()); addEventListener('popstate', () => { if (!location.hash && gorunen !== '') route(); });

// ---- Alt menü, harita türü, geçiş ----
const BOLUM = [["Places", 'compass', ''], ["Trips", 'images', 'geziler'], ["Travel", 'plane', 'seyahat']];
$('menu').append(...BOLUM.map(([t, i, h]) => { const b = el('button', { onclick: () => (at.tool && h === (Ani.gezide(at.tool[0]) ? 'geziler' : 'seyahat') || trip && h === 'geziler') && gorunen !== h ? ustune(h) : nav(h) }, Ikon(i), el('span', { textContent: t })); b.setAttribute('aria-label', t); return b; }));
const bolum = () => { const n = at.tool ? Ani.gezide(at.tool[0]) ? 1 : 2 : at.list || trip ? 1 : 0; $('menu').style.setProperty('--sira', n); [...$('menu').children].forEach((b, i) => b.setAttribute('aria-pressed', i === n)); };
for (const [k, i] of [['ben', 'locate-fixed'], ['zi', 'plus'], ['zo', 'minus'], ['pv', 'chevron-left'], ['nx', 'chevron-right'], ['x', 'x']]) $(k).append(Ikon(i));
// Sekme adı ve odak yeni ekranı söyler
const SITE = document.title; $('title').tabIndex = -1; new MutationObserver(() => { const t = $('title').textContent; document.title = !gorunen ? SITE : `${t} · ${SITE}`; }).observe($('title'), { childList: true, characterData: true, subtree: true });
const yol = l => { $('crumbs').replaceChildren(...l.map(([t, a], i) => { const b = el('button', { textContent: t, onclick: () => ustune(...a) }); if (a[0] === 'rehber') b.prepend(bayrak({ id: a[1] })); if (i === l.length - 1) b.setAttribute('aria-current', 'page'); return b; })); };
// Yeni ekranın içeriği yumuşakça gelir; aynı ekran tazelenince kıpırdamaz
const belir = () => { const h = location.hash; if (belir.h !== undefined && belir.h !== h) for (const e of [$('title'), $('body')]) e.animate(matchMedia('(prefers-reduced-motion:reduce)').matches ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 220, easing: 'cubic-bezier(.23,1,.32,1)' }); belir.h = h; };
Sayfa.dinle(() => { if (!Geo.world.length) return; const e = evde; home = view(); if (e) go(home); if (Gercek.acik && e) Gercek.git(sinir()); });
const bayrak = x => /^[A-Z]{2}$/.test(x.id) && Geo.by[x.id] ? el('i', { className: 'bayrak', textContent: String.fromCodePoint(...[...x.id].map(c => 127397 + c.charCodeAt())) }) : '';

// Kutuya yazıp başka yere dokununca 'change' gelir. Ekran o an baştan çizilirse dokunulan kutu ya da düğme kaybolur; çizim dokunuş bitince yapılır
let basili = false, bekleyen = 0; addEventListener('pointerdown', () => { basili = true; }, true); for (const e of ['pointerup', 'pointercancel']) addEventListener(e, () => { basili = false; }, true);
// Hızlı çift dokunma: ilk dokunuş ekranı baştan çizince ikincisi parmağın altına gelen başka düğmeye düşer ("Ekle"den sonra "Sil" gibi).
// Az önce dokunulan öğe ekrandan gittiyse, aynı noktadaki yeni ve farklı öğe o an tıklanmaz. Aynı düğme (artı, eksi) çalışır
let sonDok = null; addEventListener('click', e => {
  if (!e.detail) return; const o = e.target.closest?.('button,a,label,summary') || e.target, s = sonDok, ad = o.tagName + (o.ariaLabel || o.textContent), z = performance.now();
  if (s && z - s.z < 400 && !s.o.isConnected && ad !== s.ad && Math.hypot(e.clientX - s.x, e.clientY - s.y) < 24) { e.preventDefault(); e.stopImmediatePropagation(); return; }
  sonDok = { o, ad, z, x: e.clientX, y: e.clientY };
}, true);
function tazeleSeyahat() {
  const e = window.event; clearTimeout(bekleyen); if (!(e?.type === 'change' && e.target.matches?.('textarea,input:not([type=checkbox],[type=radio],[type=file])'))) return side();
  const h = location.hash, f = () => { if (location.hash !== h) return; if (basili) return bekleyen = setTimeout(f, 40); side(); }; bekleyen = setTimeout(f, 40);
}

// ---- Yan panel ----
let term = '', shown = 0, kita = '', hepsiAc = false;
const gittim = () => { try { return JSON.parse(localStorage.getItem('sy-gittim')) || []; } catch { return []; } };
// Boş ekran: ne işe yaradığını söyler, yapılacak ilk işi önüne koyar
const bosluk = (i, t, a, ...d) => el('div', { className: 'bosluk' }, typeof i === 'string' ? Ikon(i) : i, el('b', { textContent: t }), el('p', { textContent: a }), ...d);
// Damga sırası: her ülke bir kez, ilk fotoğrafın tarihiyle; sığmayanlar sayıyla
const damgalik = (cs, n) => el('span', { className: 'damgalik' }, ...cs.slice(0, n).map(c => Nesne.damga(c, photos.filter(p => p.c === c && p.t).map(p => p.t).sort()[0])), cs.length > n ? el('i', { textContent: '+' + (cs.length - n) }) : '');
const thumb = (p, set) => { const i = el('img', { loading: 'lazy', alt: where(p), src: Store.url(p, 'thumb') }); return el('button', { onclick: () => show(p, set) }, i); };
const grid = (ps, max = 60) => { const b = el('div', { className: 'grid' }, ...ps.slice(0, max).map(p => thumb(p, ps))); if (ps.length > max) b.append(el('button', { textContent: '+' + (ps.length - max), onclick: () => b.replaceWith(grid(ps, max + 120)) })); return b; };
// Aramada büyük/küçük harf, şapka ve aksan fark etmesin (Cancún = cancun, Şili = sili)
const sade = s => s.toLocaleLowerCase('tr').replace(/ı/g, 'i').replace(/ø/g, 'o').replace(/ł/g, 'l').replace(/[đð]/g, 'd').replace(/ß/g, 'ss').replace(/æ/g, 'ae').replace(/ə/g, 'e').replace(/[’‘ʻʼ`]/g, "'").normalize('NFD').replace(/[\u0300-\u036f]/g, '');
function rows(fs, n, K) {
  const ul = el('ul', { className: 'list' }), f = sade(term.trim());
  const l = fs.filter(x => !f || [x.n, x.e || '', ...x.a || []].some(s => sade(s).includes(f))).sort((a, b) => !!n[b.id] - !!n[a.id] || a.n.localeCompare(b.n, DIL));
  for (const x of l) ul.append(el('li', {}, el('button', { className: n[x.id] ? 'on' : '', onclick: () => { term = ''; enter(K, x.id); } }, K === 'c' ? bayrak(x) : '', el('span', { textContent: x.n }), el('em', { textContent: n[x.id] || '', title: n[x.id] ? n[x.id] + " photos" : '' }))));
  if (!l.length) ul.append(el('p', { textContent: "No place with that name." })); return ul;
}
function side() {
  if (trip) { // fotoğraf silinince ya da taşınınca aynı gezide kal
    const old = trip, ids = new Set(old.ps.map(p => p.id)); trip = trips().find(t => t.id === old.id) || trips().find(t => t.ps.some(p => ids.has(p.id))) || null;
    if (!trip) return nav('geziler'); if (trip.id !== old.id || trip.cs.join() !== old.cs.join()) return nav('gezi', trip.id);
  }
  if (trip || at.list) return tripSide();
  if (at.tool) return Seyahat.ciz(...at.tool);
  const K = key(), n = tally(K), mine = photos.filter(p => inAt(p)).sort(byDate), C = at.c && Geo.by[at.c], b = $('body'), [n1, n2] = noun(at.c), focus = document.activeElement?.id === 'q';
  const name = at.d ? m.by[at.d].n : at.r && !m.flat ? m.by[at.r].n : C ? C.n : "My travel map";
  Sayfa.baslik(name);
  yol([["World", []], C && [C.n, [at.c]], at.r && !m.flat && [m.by[at.r].n, [at.c, at.r]], at.d && [m.by[at.d].n, [at.c, at.r, at.d]]].filter(Boolean));
  const kids = at.d ? 0 : at.r && m?.kids[at.r]?.length, out = [];
  if (!C) {
    const u = k => new Set(photos.map(p => p[k]).filter(Boolean)).size;
    const say = Seyahat.ulkeler().map(x => x.c), gz = new Set([...gittim(), ...photos.map(p => p.c)].filter(c => say.includes(c))).size; // fotoğraftan ya da elle işaretlenen
    if (gz) out.push(el('button', { className: 'karnem', onclick: () => nav('karne') }, el('span', {}, el('em', { textContent: `${gz} / ${say.length}` }), el('b', { textContent: "countries and regions" })), damgalik([...new Set([...photos.map(p => p.c), ...gittim()])].filter(c => say.includes(c)), gz > 9 && innerWidth < 480 ? 1 : 2), el('progress', { max: say.length, value: gz, ariaLabel: "My world map" })));
    if (photos.length) out.push(el('div', { className: 'stats' }, ...[[u('r'), "regions"], [photos.length, "photos"]].map(([x, t]) => el('span', {}, el('b', { textContent: x }), ' ' + t))));
  } else if (m) out.push(el('p', { textContent: at.d || (at.r && !kids) ? [at.d && !m.flat && m.by[at.r].n, C.n].filter(Boolean).join(', ') + ' · ' + mine.length + " photos" : [at.r ? kids + ' ' + n2 : C.r ? C.r + ' ' + n1 : "One area", !at.r && C.r && C.d ? C.d + ' ' + n2 : '', mine.length + " photos"].filter(Boolean).join(' · ') }));
  if (C && m) out.push(el('div', { className: 'two ust' }, el('button', { className: 'soft', onclick: () => nav('rehber', at.c) }, Ikon('book-open'), "Guide"), el('button', { className: 'soft', onclick: () => nav('gez', at.c, !m.flat || at.d ? at.r : null, at.d) }, Ikon('landmark'), "Sights")));
  const gb = galBox(); if (gb && !C) out.push(gb);
  const add = el('button', { className: gb && !C ? 'soft' : 'main', id: 'add', disabled: !!busy || !Store.canAdd, onclick: () => $('file').click() }, ...busy ? [busy] : [Ikon('image-plus'), C ? "Add photos here" : "Add photos"]);
  if (Store.demo) { add.onclick = () => location.href = location.pathname; add.replaceChildren("Go to my own map"); add.disabled = false; } // örnekte eklenen fotoğraf kaydedilmez
  out.push(add, el('div', { id: 'note', textContent: note || Store.msg || (!loaded ? "Opening your album…" : photos.length ? '' : "Photos with a location tag go to where they were taken by themselves. You can choose several at once.") }));
  if (!C && loaded && !photos.length && !Store.demo) out.push(el('button', { className: 'soft', onclick: () => nav('seyahat') }, Ikon('plane'), "Plan a new trip")); // ilk açılışta öbür iş de görünsün
  const lost = photos.filter(p => !p.c);
  if (!C && lost.length) out.push(el('h2', { textContent: "Without a place" }), el('p', { textContent: "Tap a photo and choose its country." }), grid(lost));
  if (mine.length && (C || mine.length > lost.length)) out.push(el('h2', { textContent: C ? "Photos" : "Recent photos" }), grid(C ? mine : mine.filter(p => p.c).slice(0, 12)));
  const L = !C ? Geo.countries.map(x => ({ id: x.c, n: x.n, e: x.e, a: x.a })) : at.d || (at.r && !kids) ? [] : m && !(m.flat && !m.kids[m.r[0].id]) ? layer() : [];
  if (L.length) {
    out.push(el('h2', { textContent: !C ? "Countries and regions" : (K === 'd' ? n2 : n1)[0].toLocaleUpperCase(DIL) + (K === 'd' ? n2 : n1).slice(1) + "" }));
    const kt = C ? [] : Ek.kitalar(), gt = new Set([...gittim(), ...Object.keys(n)]), kisa = () => !C && !kita && !hepsiAc && !term.trim(), sec = () => kisa() ? L.filter(x => gt.has(x.id)) : C || !kita ? L : kita === '*' ? L.filter(x => gt.has(x.id)) : L.filter(x => kt.find(k => k[0] === kita)?.[1].includes(x.id)), h = el('div'), dol = () => h.replaceChildren(kisa() && !gt.size ? '' : rows(term.trim() ? L : sec(), n, K), kisa() ? el('button', { className: 'soft', textContent: `All countries (${L.length})`, onclick: () => { hepsiAc = true; dol(); } }) : ''); dol();
    if (L.length > 12) out.push(el('input', { id: 'q', className: 'field', type: 'search', placeholder: !C ? "Search countries" : "Search", value: term, ariaLabel: "Search places", oninput: e => { term = e.target.value; dol(); } })); else term = '';
    if (!C) { if (kita === '*' && !gt.size) kita = ''; const ch = el('div', { className: 'kaydir cip', role: 'group', ariaLabel: "Choose a continent" }, ...[['', "All"], gt.size && ['*', "Visited"], ...kt.map(k => [k[0], k[0]])].filter(Boolean).map(([k, t]) => el('button', { textContent: t, ariaPressed: kita === k && (!!k || hepsiAc), onclick: e => { kita = k; term = ''; if ($('q')) $('q').value = ''; [...ch.children].forEach(b => b.ariaPressed = b === e.currentTarget); hepsiAc = !k; dol(); } }))); out.push(ch); }
    out.push(h);
  }
  if (!C) out.push(el('p', {}, "Borders: © OpenStreetMap contributors (ODbL), Overture Maps Foundation. Disputed areas are shown separately, as in the data."));
  b.replaceChildren(...out); if (focus) $('q')?.focus();
}

// ---- Geziler: tarihe göre zaman çizelgesi ----
const DAY = 864e5, dayNo = p => Date.parse(p.t.slice(0, 10)) / DAY, evKey = p => p.c + '|' + (p.r || '');
let demoEv = '';
const ev = { get: () => { if (Store.demo) return demoEv; try { return localStorage.getItem('ev') || ''; } catch { return ''; } }, set: v => { memo = null; if (Store.demo) { demoEv = v; return; } try { localStorage.setItem('ev', v); } catch {} } };
const top = (l, n) => { const o = new Map(); for (const x of l) if (x) o.set(x, (o.get(x) || 0) + 1); const k = new Set([...o].sort((a, b) => b[1] - a[1]).slice(0, n).map(x => x[0])); return [...o.keys()].filter(x => k.has(x)); }; // en sık n tanesi, ilk görülme sırasıyla
let memo = null;
/* Ev: iki aydan uzun bir süreye yayılmış, en çok farklı günde fotoğraf çekilen il. Evdeki fotoğraflar gezi sayılmaz.
   Gezi: ev dışında, arası dört günü geçmeyen fotoğraflar. Yalnız evde fotoğraf çekilen bir gün geziyi bitirir. */
function plan() {
  if (memo?.src === photos) return memo;
  const ps = photos.filter(p => p.t && p.c && !isNaN(dayNo(p))).sort((a, b) => a.t.localeCompare(b.t)), at = {};
  for (const p of ps) { const o = at[evKey(p)] ||= { k: evKey(p), c: p.c, n: p.rn || Geo.by[p.c]?.n || '', days: new Set() }; o.days.add(dayNo(p)); }
  const homes = Object.values(at).sort((a, b) => b.days.size - a.days.size), h = homes[0], d = h && [...h.days];
  const auto = h && h.days.size >= 6 && d[d.length - 1] - d[0] >= 60 ? h : null, pick = ev.get(), home = pick === 'yok' ? null : at[pick] || auto, list = [];
  let cur = null, last = 0; const out = new Set(ps.filter(p => !home || evKey(p) !== home.k).map(dayNo));
  for (const p of ps) {
    const n = dayNo(p); if (home && evKey(p) === home.k) { if (!out.has(n)) cur = null; continue; }
    if (!cur || n - last > 4) list.push(cur = { ps: [] }); cur.ps.push(p); last = n;
  }
  const seen = new Set();
  for (const t of list) {
    const a = t.ps[0], z = t.ps[t.ps.length - 1]; let id = a.t.replace(/\D/g, ''); while (seen.has(id)) id += '0'; seen.add(id);
    const cs = top(t.ps.map(p => p.c), 99), own = home && cs.length === 1 && cs[0] === home.c, name = c => Geo.by[c]?.n || c, more = (l, n) => top(l, n).join(', ') + (new Set(l.filter(Boolean)).size > n ? " and others" : '');
    const rs = t.ps.map(p => p.rn).filter(Boolean), ds = t.ps.map(p => p.dn).filter(Boolean), nd = new Set(ds).size, inC = own && rs.length;
    Object.assign(t, { id, cs, a: a.t, z: z.t, days: dayNo(z) - dayNo(a) + 1, n: more(inC ? rs : t.ps.map(p => name(p.c)), 3), sub: more(inC || !rs.length ? ds : nd && nd <= 3 ? ds : rs, 4) });
  }
  return memo = { src: photos, list: list.reverse(), home, auto, homes, atHome: home ? ps.filter(p => evKey(p) === home.k).length : 0, none: photos.filter(p => p.c && !p.t).length };
}
const trips = () => plan().list;
const fmt = (t, o) => new Date(t.slice(0, 10) + 'T12:00').toLocaleDateString(YEREL, o);
function span(a, b) {
  const f = { day: 'numeric', month: 'long', year: 'numeric' }; if (a.slice(0, 10) === b.slice(0, 10)) return fmt(a, f);
  return (a.slice(0, 7) === b.slice(0, 7) ? fmt(a, { day: 'numeric' }) : fmt(a, a.slice(0, 4) === b.slice(0, 4) ? { day: 'numeric', month: 'long' } : f)) + ' - ' + fmt(b, f);
}
function tripFit() {
  const q = trip.ps.map(pos).filter(Boolean); if (!q.length) return fit(m ? m.r : Geo.world);
  const x = q.map(p => fx(p[0])), y = q.map(p => p[1]), lo = l => l.reduce((a, b) => Math.min(a, b)), hi = l => l.reduce((a, b) => Math.max(a, b)), b = [lo(x), lo(y), hi(x), hi(y)];
  const w = Math.max((b[2] - b[0]) * .3, (b[3] - b[1]) * .3, at.c ? .12 : 2); return fitBox([b[0] - w, Math.max(-80, b[1] - w), b[2] + w, Math.min(82, b[3] + w)]);
}
const count = t => `${Cog(t.days, "day", "days")} · ${Cog(t.ps.length, "photo", "photos")}`;
function tripSide() {
  const P = plan(), out = [], b = $('body');
  yol([["World", []], ["Trips", ['geziler']], trip && [trip.n, ['gezi', trip.id]]].filter(Boolean));
  if (trip) {
    Sayfa.baslik(trip.n); out.push(el('p', { textContent: span(trip.a, trip.z) + ' · ' + count(trip) }), ...Ani.geziUst(trip));
    const days = new Map(); for (const p of trip.ps) { const k = p.t.slice(0, 10); days.has(k) ? days.get(k).push(p) : days.set(k, [p]); }
    for (const [k, ps] of days) out.push(el('h2', { className: 'gunbas' }, el('b', { textContent: fmt(k, { day: 'numeric' }) }), ' ' + fmt(k, { month: 'long' }) + (DIL === 'en' ? ', ' : ' ') + fmt(k, { weekday: 'long' })), el('p', { textContent: top(ps.map(p => p.dn || p.rn || Geo.by[p.c]?.n), 4).join(', ') }), grid(ps));
    const i = P.list.findIndex(t => t.id === trip.id), go = (t, l) => t && el('button', { className: 'soft', onclick: () => nav('gezi', t.id) }, el('small', { textContent: l }), t.n);
    out.push(el('div', { className: 'two' }, ...[go(P.list[i + 1], "Previous trip"), go(P.list[i - 1], "Next trip")].filter(Boolean)));
  } else {
    Sayfa.baslik("Trips");
    if (!loaded) out.push(el('p', { textContent: "Opening your album…" }));
    if (loaded) out.push(Ani.bugunSatir());
    const on = Store.demo ? [] : Seyahat.onumde(); if (on.length) out.push(el('h2', { textContent: "Upcoming trips" }), ...on);
    const bt = Store.demo ? [] : Seyahat.bitenler(x => !P.list.some(t => t.a.slice(0, 10) <= x.z && t.z.slice(0, 10) >= x.a)); if (bt.length) out.push(el('h2', { textContent: "My past plans" }), ...bt);
    if (loaded && !P.list.length) out.push(bosluk(Nesne.bosDamga(), "Your trips collect here", P.home ? "No photos taken away from home." : P.none ? "You have photos, but their dates are missing. Add the dates and the app will group them into trips." : "Add your photos and the app sorts them into trips by date and place.", P.none ? el('button', { className: 'main', onclick: tarihYaz }, Ikon('🗓️'), "Add the date") : '', el('button', { className: P.none ? 'soft' : 'main', disabled: !!busy || !Store.canAdd, onclick: () => $('file').click() }, Ikon('image-plus'), "Add photos"), el('button', { className: 'soft', onclick: () => nav('seyahat') }, Ikon('plane'), "Plan a new trip")));
    let y = '';
    for (const t of P.list) {
      if (t.a.slice(0, 4) !== y) { y = t.a.slice(0, 4); out.push(Ani.yilBas(y), el('ol', { className: 'gezi' })); }
      out[out.length - 1].append(el('li', {}, el('button', { onclick: () => nav('gezi', t.id) }, el('img', { loading: 'lazy', alt: '', src: Store.url(t.ps[t.ps.length >> 1], 'full') }), Nesne.damga(t.cs[0], t.a), el('span', {}, el('b', { textContent: t.n }), el('i', { textContent: span(t.a, t.z) }), el('i', { textContent: count(t) + (t.sub && t.sub !== t.n ? ' · ' + t.sub : '') })))));
    }
    if (P.homes.length > 1 || P.home) {
      const s = el('select', { className: 'field', onchange: e => { ev.set(e.target.value); side(); } }, el('option', { value: '', textContent: "Find it for me" + (P.auto ? ` (${P.auto.n})` : '') }), ...P.homes.slice(0, 20).map(h => el('option', { value: h.k, textContent: h.n + (h.c !== P.homes[0].c ? ', ' + Geo.by[h.c]?.n : '') })), el('option', { value: 'yok', textContent: "No home, count everything as a trip" })); s.value = ev.get(); if (s.selectedIndex < 0) s.value = '';
      out.push(el('h2', { textContent: "Where you live" }), el('p', { textContent: P.home ? `${P.home.n} counts as home, so its ${Cog(P.atHome, "photo is", "photos are")} not in your trips.` : "Choose where you live and photos from there will not count as trips." }), s);
    }
    if (P.none && (P.list.length || P.home)) out.push(el('p', { textContent: `${Cog(P.none, "photo has no date, so it is", "photos have no date, so they are")} not shown in trips.` }), el('button', { className: 'soft', textContent: "Add the date", onclick: tarihYaz }));
  }
  b.replaceChildren(...out);
}
const say = t => { const n = $('note'); if (n) { note = t; n.textContent = t; } else Bildir(t); };

// ---- Fotoğraf ekleme ----
async function shrink(src, size, q) {
  const s = Math.min(1, size / Math.max(src.width, src.height)), c = el('canvas', { width: Math.round(src.width * s), height: Math.round(src.height * s) }), x = c.getContext('2d');
  x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.imageSmoothingQuality = 'high'; x.drawImage(src.src, 0, 0, c.width, c.height);
  return new Promise((ok, no) => c.toBlob(b => b ? ok(b) : no(Error('blob')), 'image/jpeg', q));
}
// Önce <img>: iPhone'un HEIC ve çok büyük fotoğraflarını da açar, bellekte küçülterek çizer. Olmazsa createImageBitmap.
async function resim(f) {
  const u = URL.createObjectURL(f), i = new Image();
  try { await new Promise((ok, no) => { i.onload = ok; i.onerror = () => no(Error('resim')); i.src = u; }); if (!i.naturalWidth) throw Error('resim'); return { src: i, width: i.naturalWidth, height: i.naturalHeight, close: () => URL.revokeObjectURL(u) }; }
  catch { URL.revokeObjectURL(u); const b = await createImageBitmap(f, { imageOrientation: 'from-image' }); return { src: b, width: b.width, height: b.height, close: () => b.close() }; }
}
const pad = n => String(n).padStart(2, '0'), stamp = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
async function names(c, r, d) { const o = c ? await Geo.load(c) : null; return { c: c || null, r: r || null, d: d || null, rn: o?.flat ? '' : o?.by[r]?.n || '', dn: o?.by[d]?.n || '' }; }
$('file').onchange = async e => {
  const fs = [...e.target.files], into = { ...at }; e.target.value = ''; if (!fs.length) return;
  let ok = 0, tagged = 0, dup = 0, yersiz = null; const bad = [], places = new Set();
  for (const [i, f] of fs.entries()) {
    busy = `Adding ${i + 1} / ${fs.length}`; if ($('add')) { $('add').replaceChildren(busy); $('add').disabled = true; }
    try {
      const src = f.name + '|' + f.size; if (photos.some(p => p.src === src)) { dup++; continue; }
      const x = await exifr.parse(f, { tiff: true, exif: true, gps: true }).catch(() => null) || {};
      let bmp; try { bmp = await resim(f); } catch { bad.push(f.name + (/\.hei[cf]$/i.test(f.name) ? " (your browser cannot open HEIC, save it as JPEG)" : " (could not be opened as a photo)")); continue; }
      const gps = Number.isFinite(x.latitude) && Number.isFinite(x.longitude) && (x.latitude || x.longitude) && Math.abs(x.latitude) <= 90 && Math.abs(x.longitude) <= 180;
      const hit = gps ? await Geo.locate(x.longitude, x.latitude) : null, pl = await names(...(hit ? [hit.c, hit.r, hit.d] : [into.c, into.r, into.d]));
      const t = x.DateTimeOriginal instanceof Date && !isNaN(x.DateTimeOriginal) ? stamp(x.DateTimeOriginal) : '';
      const p = { id: crypto.randomUUID(), ...pl, lat: gps ? +x.latitude.toFixed(6) : null, lon: gps ? +x.longitude.toFixed(6) : null, t, at: new Date().toISOString(), cap: '', src };
      const full = await shrink(bmp, 2048, .86), th = await shrink(bmp, 360, .8); bmp.close();
      const doc = await Store.put(p, full, th); if (!photos.some(q => q.id === p.id)) photos = [...photos, doc];
      ok++; if (!pl.c) yersiz ||= doc; if (hit) { tagged++; places.add(pl.dn || pl.rn || Geo.by[pl.c].n); } draw();
    } catch (err) { console.error(err); bad.push(f.name + (/quota/.test(err?.code) ? " (storage is full)" : " (could not be saved)")); }
  }
  busy = ''; const s = [];
  if (tagged) s.push(`${Cog(tagged, "photo", "photos")} placed by their location tag: ${[...places].slice(0, 6).join(', ')}${places.size > 6 ? " and others" : ''}.`);
  if (ok - tagged) s.push(`${Cog(ok - tagged, "photo has", "photos have")} no location tag, ${into.c ? "added to the open place" : "you can choose their place below"}.`);
  if (dup) s.push(`${Cog(dup, "photo was", "photos were")} already in the album.`); if (bad.length) s.push("Not added: " + bad.join(', ') + '.');
  note = s.join(' '); side(); draw(); $('panel').scrollTop = 0; $('note')?.classList.add('yeni');
  if (yersiz) { await show(photos.find(p => p.id === yersiz.id) || yersiz, photos.filter(p => !p.c)); $('meta').append(el('span', { className: 'uyar', textContent: "This photo has no location. Choose its country below to put it on the map." })); } // yoksa fotoğraf hiçbir yerde görünmüyor sanılıyor
};

// Poz kamerasının çektiği fotoğraf: konum varsa haritadaki yerine koyar, yerin adını döndürür
async function fotoEkle(b, k, not = '') {
  const bmp = await resim(b), h = k ? await Geo.locate(k.lon, k.lat) : null, pl = await names(...(h ? [h.c, h.r, h.d] : []));
  const p = { id: crypto.randomUUID(), ...pl, lat: k ? +k.lat.toFixed(6) : null, lon: k ? +k.lon.toFixed(6) : null, t: stamp(new Date()), at: new Date().toISOString(), cap: not, src: 'poz|' + Date.now() };
  const full = await shrink(bmp, 2048, .9), th = await shrink(bmp, 360, .8); bmp.close(); const doc = await Store.put(p, full, th); if (!photos.some(q => q.id === p.id)) photos = [...photos, doc]; draw();
  return pl.dn || pl.rn || (pl.c ? Geo.by[pl.c].n : '');
}

// ---- Telefonun galerisi ----
// Android uygulaması (ileride iOS da) window.Cihaz köprüsünü verir: izin(), izinIste(), tara(sonra), kimlikler(), ayarlar()
const gal = window.Cihaz && !/[?&]ornek/.test(location.search) ? { izin: Cihaz.izin(), n: 0, top: 0, yeni: 0, run: 0, q: Promise.resolve(), asked: 0 } : null;
const past = { get: () => localStorage.getItem('galeri-son') || '0', set: v => localStorage.setItem('galeri-son', v) };
function galBox() {
  if (!gal) return null;
  const b = el('div', { id: 'gal' });
  if (gal.run) b.append(el('b', { textContent: `Scanning your gallery: ${gal.n} / ${gal.top || '…'}` }), el('progress', { max: gal.top || 1, value: gal.n }), el('p', { textContent: `${Cog(gal.yeni, "photo", "photos")} placed on the map.` }));
  else if (gal.izin === 'yok') b.append(el('b', { textContent: "Let me place your photos on the map" }), el('p', { textContent: "If you allow it, all gallery photos with a location go to where they were taken. Your photos never leave your phone." }), el('button', { className: 'main', textContent: "Allow gallery access", onclick: () => { if (gal.asked++) Cihaz.ayarlar(); else Cihaz.izinIste(); } }));
  else b.append(el('p', { textContent: (gal.msg || "New photos are added when you open the app.") + (gal.izin === 'kismi' ? " At the moment I can only see the photos you selected." : '') }), el('button', { className: 'soft', textContent: gal.izin === 'kismi' ? "Allow all" : "Scan again", onclick: () => gal.izin === 'kismi' ? Cihaz.ayarlar() : scan(true) }));
  return b;
}
const galDraw = () => { const o = $('gal'); if (o) o.replaceWith(galBox()); };
// Harita verisi yenilenince eski fotoğrafları bir kez yeni ilçelere bağla
const HARITA = '2';
async function yenile() {
  let old; try { old = localStorage.harita; } catch { return; } if (old === HARITA || Store.demo) return;
  const upd = [], by = {}; for (const p of every) if (p.lat != null && p.c && Geo.by[p.c]) (by[p.c] ||= []).push(p);
  for (const c in by) {
    const g = await Geo.load(c);
    for (const p of by[c]) {
      const d = g.by[p.d]; if (d && Geo.has(d, p.lon, p.lat)) continue;
      const h = await Geo.locate(p.lon, p.lat); if (!h || h.c !== c || h.r !== p.r && g.by[p.r]) continue;
      if (h.d && Geo.has(g.by[h.d], p.lon, p.lat) || p.d && !d) upd.push({ ...p, r: h.r, d: h.d });
    }
  }
  if (Store.many) await Store.many(upd.filter(p => p.g)); for (const p of upd) if (!p.g || !Store.many) await Store.update(p, { r: p.r, d: p.d });
  localStorage.harita = HARITA;
}
async function scan(all) {
  if (!gal || gal.run || gal.izin === 'yok' || !loaded) return;
  Object.assign(gal, { run: 1, n: 0, top: 0, yeni: 0, eski: !all && /yerleşti|placed on/.test(gal.msg) ? gal.msg : '', msg: '' }); galDraw();
  const ids = Cihaz.kimlikler(); // galeriden silinenler haritadan da kalksın; kısmi izinde dokunma
  if (gal.izin === 'tam' && ids !== 'hata') { const s = new Set(ids.split(',')); await Store.drop(every.filter(p => p.g && !s.has(p.g)).map(p => p.id)); }
  Cihaz.tara(all || gal.izin === 'kismi' ? '0' : past.get());
}
window.galeriParti = (ps, n, top, son) => { gal.q = gal.q.then(async () => {
  const have = new Set(every.map(p => p.g).filter(Boolean)), out = [];
  for (const x of ps) if (!have.has(x.g)) {
    const h = await Geo.locate(x.lon, x.lat), pl = await names(...(h ? [h.c, h.r, h.d] : [])), e = /^(\d{4}):(\d\d):(\d\d) (\d\d):(\d\d)/.exec(x.t || '');
    out.push({ id: 'g' + x.g, g: x.g, ...pl, lat: +x.lat.toFixed(6), lon: +x.lon.toFixed(6), t: e ? `${e[1]}-${e[2]}-${e[3]}T${e[4]}:${e[5]}` : x.ms > 0 ? stamp(new Date(x.ms)) : '', at: new Date().toISOString(), cap: '', src: x.ad + '|' + x.boy });
  }
  await Store.many(Seyahat.bekleyen(out)); gal.n = n; gal.top = top; gal.yeni += out.length; if (gal.izin === 'tam') past.set(son); galDraw();
}).catch(e => { console.error(e); gal.err = 1; }); };
window.galeriBitti = err => { gal.q = gal.q.then(() => { gal.run = 0; gal.msg = err || gal.err ? "The scan stopped. Try again." : gal.yeni ? `${Cog(gal.yeni, "photo", "photos")} placed on the map.` : gal.top && !photos.some(p => p.g) ? "No locations found in your gallery photos. Turn on location tags in your camera settings." : gal.eski || ''; gal.err = 0; tazele(); draw(); }); };
const tazele = () => { if (!at.tool) side(); }; // Seyahat'te yazılanı silmesin
window.izinGeldi = i => { gal.izin = i; tazele(); scan(); };
window.cihazDondu = () => { if (!gal) return; const i = Cihaz.izin(), old = gal.izin; gal.izin = i; if (i !== old) tazele(); scan(i !== old); };
window.geri = () => { if (Pencere.kapat()) return true; donus = true; setTimeout(() => { donus = false; }, 300); if ($('kart')) { Gercek.kart(); return true; } if (trip) { nav('geziler'); return true; } if (at.list) { nav(); return true; } if (at.tool) { nav(...Seyahat.geri(at.tool[0], at.tool.slice(1))); return true; } if (!at.c) return false; at.d ? nav(at.c, at.r) : at.r && !m?.flat ? nav(at.c) : nav(); return true; };

// ---- Fotoğraf görüntüleyici ----
const tarihKutu = el('input', { type: 'date', className: 'field', max: stamp(new Date()).slice(0, 10) }), tardeg = el('details', { id: 'tardeg' }, el('summary', { textContent: "Add the date" }), el('label', { textContent: "Date taken" }, tarihKutu)); $('yerdeg').after(tardeg); $('meta').setAttribute('role', 'status');
const kaydedildi = () => $('meta').append(el('span', { className: 'uyar', textContent: "Saved." }));
tarihKutu.onchange = async () => { const v = tarihKutu.value; if (!cur || !/^(19|20)\d\d-/.test(v) || v > tarihKutu.max) return; const q = await change({ t: v + (cur.t ? cur.t.slice(10) : 'T12:00') }); if (q && cur === q) { await show(q, set); if (cur === q) kaydedildi(); } draw(); };
const tarihsiz = () => photos.filter(p => p.c && !p.t), tarihYaz = () => { const l = tarihsiz(); if (l[0]) { show(l[0], l); tardeg.open = true; } };
let cur = null, set = [], capT = 0;
const sel = (s, l, val, none) => s.replaceChildren(...(none ? [el('option', { value: '', textContent: none })] : []), ...l.map(x => el('option', { value: x.id, textContent: x.n, selected: x.id === val })));
async function show(p, ps) {
  flush(); cur = p; set = ps; const i = ps.findIndex(q => q.id === p.id); $('pv').hidden = i <= 0; $('nx').hidden = i >= ps.length - 1;
  TurEk.ses(p); $('big').src = Store.url(p, 'full'); $('big').alt = where(p); $('cap').value = p.cap || ''; $('del').className = ''; $('del').textContent = p.g ? "Remove from the map" : "Delete photo";
  const w = el('b', { textContent: where(p) }), t = p.t ? new Date(p.t).toLocaleDateString(YEREL, { day: 'numeric', month: 'long', year: 'numeric' }) : '';
  $('meta').replaceChildren(w, [t, p.lat != null && "with location tag"].filter(Boolean).join(' · '));
  $('yerdeg').firstElementChild.textContent = p.c ? "Change place" : "Choose place"; tardeg.firstElementChild.textContent = p.t ? "Change date" : "Add the date"; tarihKutu.value = (p.t || '').slice(0, 10);
  if (!$('dlg').open) { $('yerdeg').open = !p.c; tardeg.open = false; $('big').style.transform = ''; Pencere.ac($('dlg')); $('dlg').focus(); }
  sel($('sc'), Geo.countries.map(c => ({ id: c.c, n: c.n })), p.c, "Choose"); const o = p.c && await Geo.load(p.c).catch(() => null); if (cur !== p) return;
  sel($('sr'), o && !o.flat ? o.r : [], p.r, '—'); sel($('sd'), o?.kids[p.r || (o.flat && o.r[0]?.id)] || [], p.d, '—'); $('sr').disabled = !o || o.flat; $('sd').disabled = $('sd').options.length < 2;
}
async function change(ch) { const p = cur, q = { ...p, ...ch }; try { await Store.update(p, ch); } catch (e) { console.error(e); $('meta').textContent = "Could not save. Try again."; return; } photos = photos.map(x => x.id === p.id ? q : x); set = set.map(x => x.id === p.id ? q : x); if (cur === p) cur = q; return q; }
async function place(c, r, d) { const o = c && await Geo.load(c); if (o?.flat && !r) r = o.r[0].id; const q = await change(await names(c, r, d)); if (q && !photos.some(p => !p.c)) note = ''; if (q && cur === q) { await show(q, set); if (cur === q) kaydedildi(); } side(); draw(); }
$('sc').onchange = e => place(e.target.value); $('sr').onchange = e => place(cur.c, e.target.value); $('sd').onchange = e => place(cur.c, cur.r, e.target.value);
function flush() { clearTimeout(capT); capT = 0; if (cur && $('cap').value !== (cur.cap || '')) change({ cap: $('cap').value }); }
$('cap').oninput = () => { clearTimeout(capT); capT = setTimeout(flush, 900); };
// Fotoğrafta sağa sola kaydırmak sıradakini açar, aşağı çekmek kapatır; resim parmağı izler
function kaydir() {
  const S = $('shot'), I = $('big'), az = matchMedia('(prefers-reduced-motion:reduce)'); let s = null, an = null;
  const koy = (x, y) => { I.style.transform = y ? `translateY(${y}px) scale(${1 - Math.min(.2, y / 1600)})` : `translateX(${x}px)`; };
  const oyna = (a, b, ms) => { an?.cancel(); I.style.transform = b; an = az.matches ? null : I.animate([{ transform: a }, { transform: b || 'none' }], { duration: ms, easing: 'cubic-bezier(.23,1,.32,1)' }); };
  S.addEventListener('touchmove', e => e.cancelable && s?.yon && e.preventDefault(), { passive: false });
  S.onpointerdown = e => { if (e.target.closest('button') || s) return; an?.cancel(); s = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now(), iz: [], yon: '' }; S.setPointerCapture(e.pointerId); };
  S.onpointermove = e => {
    if (s?.id !== e.pointerId) return; let dx = e.clientX - s.x, dy = e.clientY - s.y; if (!s.yon) { if (Math.hypot(dx, dy) < 8) return; s.yon = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y'; }
    s.iz.push([performance.now(), e.clientX, e.clientY]); if (s.iz.length > 6) s.iz.shift(); const uc = dx > 0 ? $('pv').hidden : $('nx').hidden; s.yon === 'x' ? koy(uc ? dx * .28 : dx, 0) : koy(0, Math.max(dy, dy * .2));
  };
  S.onpointerup = S.onpointercancel = e => {
    if (s?.id !== e.pointerId) return; const { yon, iz, x, y } = s; s = null; if (!yon) return; const a = iz[0], b = iz[iz.length - 1], dt = Math.max(1, b[0] - a[0]), vx = (b[1] - a[1]) / dt, vy = (b[2] - a[2]) / dt, dx = b[1] - x, dy = b[2] - y, on = I.style.transform;
    if (yon === 'y') { if (e.type === 'pointerup' && (dy > 110 || vy > .5) && dy > 20) return $('dlg').close(); return oyna(on, '', 260); }
    const n = dx < 0 ? 1 : -1, var_ = !(n > 0 ? $('nx') : $('pv')).hidden; if (e.type !== 'pointerup' || !var_ || !(Math.abs(dx) > S.clientWidth * .3 || Math.abs(vx) > .35 && Math.sign(vx) === -n)) return oyna(on, '', 260);
    step(n); oyna(`translateX(${n * S.clientWidth * .5}px)`, '', 280); I.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 160 });
  };
}
const step = n => { const q = set[set.findIndex(p => p.id === cur.id) + n]; if (q) show(q, set); };
$('pv').onclick = () => step(-1); $('nx').onclick = () => step(1); $('x').onclick = () => $('dlg').close(); $('dlg').onclose = () => { flush(); TurEk.ses(null); cur = null; setTimeout(() => { if (!cur) $('big').removeAttribute('src'); }, 260); side(); };
kaydir();
$('alt').prepend(Ani.fotoDugme(() => cur)); $('cap').after(TurEk.kutu);
$('dlg').onkeydown = e => { if (/TEXTAREA|SELECT/.test(e.target.tagName)) return; if (e.key === 'ArrowLeft') step(-1); if (e.key === 'ArrowRight') step(1); };
$('del').onclick = async () => {
  if (!$('del').className) { $('del').className = 'sure'; $('del').textContent = cur.g ? "Remove from the map, keep in the gallery" : "Delete permanently? Yes, delete"; return; }
  const p = cur; try { p.g ? await Store.update(p, { hid: 1 }) : (await Store.del(p), TurEk.sesSil(p)); } catch (e) { console.error(e); $('del').textContent = "Could not delete. Try again"; return; } photos = photos.filter(q => q.id !== p.id); delete imgs[p.id]; $('cap').value = p.cap || ''; $('dlg').close(); draw();
};

// ---- Başlangıç ----
const size = new ResizeObserver(() => { const b = $('map').getBoundingClientRect(), D = devicePixelRatio || 1; if (b.width === W && b.height === H) return; W = b.width; H = b.height; cv.width = W * D; cv.height = H * D; if (Geo.world.length) { cancelAnimationFrame(anim); home = view(); if (evde) v = home; draw(); } });
const tint = () => { colors(); draw(); };
new MutationObserver(tint).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); matchMedia('(prefers-color-scheme:dark)').addEventListener('change', tint);
colors(); size.observe($('map')); document.fonts?.load('600 13px Figtree').then(draw, () => {});
// Gerçek haritaya çizilecek bölünme: renkli haritayla aynı katman (ülke, il, ilçe), aynı renkler
function bolge() {
  if (at.c && !m) return null; const K = key(), n = tally(K), sec = at.d || (K === 'r' && at.r) || '';
  return { imza: [at.c, at.r, at.d, trip?.id, JSON.stringify(n)].join('|'), L: layer(), n, sec, ulke: at.c && Geo.by[at.c].n, cevre: () => K === 'c' ? [] : K === 'r' ? Geo.world.filter(f => f.id !== at.c) : m.r.filter(f => f.id !== at.r), renk: f => HUES.light[f.hue || 0][n[f.id] ? 1 : 0] };
}
// Kümedeki fotoğrafların hepsi henüz girilmemiş tek bir yerdeyse o yer
const kume = ps => { const K = key(), ids = new Set(ps.map(p => p[K])), id = [...ids][0]; return ids.size === 1 && id && id !== at[K] && !(ps.length === 1 && K !== 'c') ? layer().find(f => f.id === id) : null; };
Gercek.kur({ el, bolge, dokun, kume, gir: f => enter(key(), f.id), elle: () => { evde = false; }, cap, SAYI, sinir, fotolar: () => pool().filter(p => p.c), konum: p => p.lat != null ? [p.lon, p.lat] : (p.c === at.c && m && (m.by[p.d] || m.by[p.r]) || Geo.by[p.c]?.f)?.c, nerede: where, goster: (p, ps) => show(p, ps), konumum: () => Seyahat.konum() });
for (const b of $('tur').children) b.addEventListener('click', () => { if (!b.dataset.t) draw(); });
Seyahat.kur({ el, unut: k => yerler.delete(k), fotoEkle, haritada: (...a) => Gercek.yerler(...a), nav, ustune, yol, side: tazeleSeyahat, sade, bayrak, say, harita: () => m, fotolar: () => photos, geziler: () => trips(), hepsi: () => every, goster: (p, ps) => show(p, ps), renkler: () => ({ ...col, hues }), ev: v => ev.set(v) }).then(() => Geo.init()).then(() => { route(true); Gercek.hatirla(); return Store.start(l => { if (l) { every = l; photos = l.filter(p => !p.hid); const first = !loaded; loaded = true; if (first) { if (!at.c && !trip && evde) { home = view(); go(home, true); if (Gercek.acik) Gercek.git(sinir()); } setTimeout(() => yenile().catch(console.error).then(() => scan())); if (/^#gezi-/.test(location.hash)) route(true); } } if (!busy && !(gal?.run && Date.now() - (gal.at || 0) < 1500)) { if (gal) gal.at = Date.now(); if (!$('dlg').open && document.activeElement?.id !== 'q') tazele(); } draw(); }); }).catch(e => { console.error(e); $('wait').textContent = "The map could not be downloaded. Reload the page."; });
}
