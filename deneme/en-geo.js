// Harita verisi: TopoJSON çözme, "bu nokta nerede" sorgusu
const Geo = (() => {
  const files = new Map(); let BOLGE_AD = {}; // İngilizce il ve ilçe adları
  const getJSON = async u => { const r = await fetch(u); if (!r.ok) throw Error(u + ' ' + r.status); return r.json(); };

  // Küçük ülkeler ortak dosyada durur; son birkaç dosya bellekte tutulur
  const shards = new Map(), shard = s => { if (!shards.has(s)) { if (shards.size > 5) shards.delete(shards.keys().next().value); shards.set(s, getJSON('../data/' + s + '.json').catch(e => { shards.delete(s); throw e; })); } return shards.get(s); };

  function decode(topo) {
    const { scale: s, translate: t } = topo.transform || { scale: [1, 1], translate: [0, 0] }, quant = !!topo.transform;
    const arcs = topo.arcs.map(a => { let x = 0, y = 0; return a.map(p => quant ? [(x += p[0]) * s[0] + t[0], (y += p[1]) * s[1] + t[1]] : p); });
    const ring = ids => { const o = []; for (const i of ids) { const a = i < 0 ? arcs[~i].slice().reverse() : arcs[i]; for (let k = o.length ? 1 : 0; k < a.length; k++) o.push(a[k]); } return o; };
    const out = {};
    for (const key in topo.objects) out[key] = tint(topo.objects[key].geometries.filter(g => g.arcs),  topo.objects[key].geometries.filter(g => g.arcs).map(g => {
      const polys = (g.type === 'Polygon' ? [g.arcs] : g.arcs).map(p => p.map(ring));
      const p = g.properties, f = { id: p.i || p.c, n: p.n, p: p.p, polys, area: 0 };
      let best = -1; f.b = [180, 90, -180, -90];
      for (const q of polys) {
        let a = 0, cx = 0, cy = 0, b = [999, 999, -999, -999]; const r = q[0];
        for (let i = 0; i < r.length; i++) { const [x, y] = r[i], [u, v] = r[(i + 1) % r.length], w = (x - r[0][0]) * (v - r[0][1]) - (u - r[0][0]) * (y - r[0][1]); a += w; cx += w * (x + u + r[0][0]); cy += w * (y + v + r[0][1]); b = [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x), Math.max(b[3], y)]; }
        q.b = b; q.a = Math.abs(a / 2) * Math.cos((b[1] + b[3]) / 2 * Math.PI / 180); f.area += q.a;
        f.b = [Math.min(f.b[0], b[0]), Math.min(f.b[1], b[1]), Math.max(f.b[2], b[2]), Math.max(f.b[3], b[3])];
        if (q.a > best) { best = q.a; f.c = a ? [cx / (3 * a), cy / (3 * a)] : r[0]; if (!inPoly(q, ...f.c)) f.c = inside(q, f.c[1]); }
      }
      return f;
    }));
    return out;
  }
  // Komşular farklı renk alsın: ortak sınır çizgisi olanlar komşudur
  function tint(gs, fs) {
    const own = new Map(), nb = fs.map(() => new Set());
    gs.forEach((g, i) => { for (const a of g.arcs.flat(3)) { const k = a < 0 ? ~a : a; for (const j of own.get(k) || []) if (j !== i) { nb[i].add(j); nb[j].add(i); } own.set(k, [...(own.get(k) || []), i]); } });
    fs.forEach((f, i) => { const used = [0, 0, 0, 0, 0, 0]; for (const j of nb[i]) if (fs[j].hue != null) used[fs[j].hue]++; const s = i * 7 % 6; let b = s; for (let k = 0; k < 6; k++) if (used[(s + k) % 6] < used[b]) b = (s + k) % 6; f.hue = b; });
    return fs;
  }
  // Ağırlık merkezi dışarıda kalırsa aynı enlemdeki en geniş parçanın ortası
  function inside(q, y) {
    const xs = []; for (const r of q) for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > y) !== (r[j][1] > y)) xs.push(r[i][0] + (y - r[i][1]) * (r[j][0] - r[i][0]) / (r[j][1] - r[i][1]));
    xs.sort((a, b) => a - b); let w = -1, c = q[0][0]; for (let i = 0; i + 1 < xs.length; i += 2) if (xs[i + 1] - xs[i] > w) { w = xs[i + 1] - xs[i]; c = [(xs[i] + xs[i + 1]) / 2, y]; } return c;
  }
  function inPoly(q, x, y) {
    let c = false; for (const r of q) for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const a = r[i], b = r[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c;
  }
  const inB = (b, x, y, m = 0) => x >= b[0] - m && x <= b[2] + m && y >= b[1] - m && y <= b[3] + m;
  const has = (f, x, y) => inB(f.b, x, y) && f.polys.some(q => inB(q.b, x, y) && inPoly(q, x, y));
  function dist(f, x, y) { // derece cinsinden kabaca kıyı uzaklığı
    const k = Math.cos(y * Math.PI / 180); let d = 1e9;
    for (const q of f.polys) for (let i = 1; i < q[0].length; i++) { const [ax, ay] = q[0][i - 1], [bx, by] = q[0][i], ux = (bx - ax) * k, uy = by - ay, px = (x - ax) * k, py = y - ay, t = Math.max(0, Math.min(1, (px * ux + py * uy) / (ux * ux + uy * uy || 1))); d = Math.min(d, Math.hypot(px - t * ux, py - t * uy)); }
    return d;
  }
  const near = (fs, x, y, m) => { let b = null, bd = m; for (const f of fs) if (inB(f.b, x, y, m * 3)) { const d = dist(f, x, y); if (d < bd) { bd = d; b = f; } } return b && { f: b, d: bd }; };

  const G = {
    countries: [], by: Object.create(null), world: [], has,
    async init() {
      const [c, w, b] = await Promise.all([getJSON('countries.json'), getJSON('world.json'), DIL === 'en' ? getJSON('bolge-en.json').catch(() => ({})) : {}]); BOLGE_AD = b;
      G.countries = c; for (const x of c) { if (DIL === 'en' && x.e) { x.a = [x.n, ...x.a || []]; x.n = x.c === 'TR' ? x.e = "Türkiye" : x.e; } G.by[x.c] = x; }
      G.world = decode(w).c.filter(f => G.by[f.id]); for (const f of G.world) { f.n = G.by[f.id].n; G.by[f.id].f = f; }
    },
    load(c) {
      if (!files.has(c)) files.set(c, shard(G.by[c].s || c).then(all => {
        const t = all[c] || all;
        const o = decode(t), r = o.r, d = o.d || [], kids = {}, by = {}; for (const f of [...r, ...d]) if (BOLGE_AD[f.id]) { f.a = [f.n]; f.n = BOLGE_AD[f.id]; }
        for (const f of r) by[f.id] = f; for (const f of d) { by[f.id] = f; (kids[f.p] ||= []).push(f); }
        const s = (a, b) => a.n.localeCompare(b.n, DIL); r.sort(s); for (const k in kids) kids[k].sort(s);
        return { r, kids, by, flat: !G.by[c].r }; // flat: ülkenin il düzeyi yok
      }).catch(e => { files.delete(c); throw e; }));
      return files.get(c);
    },
    async locate(lon, lat) {
      const hit = G.world.filter(f => has(f, lon, lat)).sort((a, b) => a.area - b.area);
      const rest = G.world.filter(f => !hit.includes(f) && inB(G.by[f.id].b, lon, lat, .08)).sort((a, b) => a.area - b.area).slice(0, 8);
      let best = null;
      // Dünya çizimi minik ülkelerde (Vatikan gibi) kabadır: önce onların ayrıntılı sınırına bak
      for (const w of rest) if (w.area < .02 && inB(G.by[w.id].b, lon, lat) && (await G.load(w.id)).r.some(f => has(f, lon, lat))) { hit.unshift(w); rest.splice(rest.indexOf(w), 1); break; }
      for (const w of [...hit, ...rest]) {
        const m = await G.load(w.id), k = Object.values(m.kids).flat().filter(f => has(f, lon, lat)).sort((a, b) => a.area - b.area)[0];
        if (k) return { c: w.id, r: k.p, d: k.id };
        let r = m.r.find(f => has(f, lon, lat));
        if (!r) { const n = near(m.r, lon, lat, .1); if (n && (!best || n.d < best.d)) best = { c: w.id, m, r: n.f, d: n.d }; continue; }
        best = { c: w.id, m, r }; break;
      }
      if (!best) return null;
      const ks = best.m.kids[best.r.id] || [], d = ks.find(f => has(f, lon, lat)) || near(ks, lon, lat, .05)?.f;
      return { c: best.c, r: best.r.id, d: d?.id || null };
    }
  };
  return G;
})();
