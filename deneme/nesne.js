// Görsel nesneler: gezi dünyasından gelen ve yalnız işlev taşıdığı yerde çıkan parçalar. Hepsi kodla çizilir, resim dosyası yoktur.
// damga = gezilen ülke, yaprak = tarih, tabela = canlı değer (saat, hava, kur), bilet = plan. Ülke rengi yalnız damgada, etikette ve haritadadır.
const Nesne = (() => {
  const el = (t, a = {}, ...k) => { const e = Object.assign(document.createElement(t), a); e.append(...k); return e; };
  const renk = c => Geo.by[c]?.f?.hue ?? '', boya = (e, c) => { const h = renk(c); if (h !== '') e.dataset.renk = h; else delete e.dataset.renk; return e; };
  const buyuk = s => String(s).toLocaleUpperCase(DIL), kac = s => s.replace(/[&<>"]/g, x => `&#${x.charCodeAt()};`);
  const tohum = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(), 16777619); return () => (h = Math.imul(h ^ h >>> 15, 2246822507) ^ h >>> 13, (h >>> 0) / 4294967296); };
  let no = 0;
  // Pasaport damgası. t: ilk fotoğrafın tarihi (yoksa ülke kodu yazılır). Biçim ve eğim ülkeye göre hep aynıdır
  function damga(c, t) {
    const r = tohum(c + 'damga'), uzun = (Geo.by[c]?.n || c).length > 15, tip = [Math.floor(r() * 4), 1][+uzun], eg = Math.round(r() * 20 - 10), id = 'dm' + ++no, ad = kac(buyuk(Geo.by[c]?.n || c)), n = ad.length, d = t ? new Date(t.slice(0, 10) + 'T12:00') : null;
    const gun = d ? d.toLocaleDateString(YEREL, { day: '2-digit', month: '2-digit' }).replace(/\//g, '.') : c, yil = d ? d.getFullYear() : '', T = (x, y, s, z, k = '') => `<text x="${x}" y="${y}" font-size="${s}" text-anchor="middle" ${k}>${z}</text>`, iki = a => { const k = a.split(' '), o = Math.max(1, Math.round(k.length / 2)), l = [k.slice(0, o).join(' '), k.slice(o).join(' ')], z = sig(92, 12, Math.max(...l.map(x => x.length))); return T(60, 31, z, l[0]) + T(60, 42, z, l[1]); }, sig = (g, b, m = n) => Math.min(b, g / (m * .5)).toFixed(1);
    const ic = [
      `<circle cx="60" cy="60" r="55" stroke-width="3.5"/><circle cx="60" cy="60" r="36" stroke-width="1.6"/><path id="${id}y" d="M19.5 60a40.5 40.5 0 0 1 81 0" stroke="none"/><text font-size="${sig(112, 14)}" text-anchor="middle"><textPath href="#${id}y" startOffset="50%">${ad}</textPath></text><path d="M28 76l6 4M92 76l-6 4M60 103v-4M40 97l3-3.5M80 97l-3-3.5" stroke-width="2.4"/>` + T(60, yil ? 64 : 71, yil ? 25 : 34, gun) + (yil ? T(60, 82, 15, yil) : ''),
      `<rect x="4" y="18" width="112" height="84" rx="9" stroke-width="3.5"/><path d="M4 45h112M4 81h112" stroke-width="1.6"/>` + (uzun ? iki(ad) : T(60, 37.5, sig(100, 17), ad)) + T(60, 74, yil ? 29 : 32, gun) + (yil ? T(60, 96.5, 14, yil) : `<path d="M20 91.5h80" stroke-width="2" stroke-dasharray="3 5"/>`),
      `<ellipse cx="60" cy="60" rx="57" ry="43" stroke-width="3.5"/><ellipse cx="60" cy="60" rx="51" ry="37" stroke-width="1.4"/>` + T(60, 47, sig(78, 15), ad) + `<path d="M17 53h86" stroke-width="1.4"/>` + T(60, 77, yil ? 24 : 28, gun) + (yil ? T(60, 91, 12, yil) : ''),
      `<path d="M31 9h58l28 51-28 51H31L3 60z" stroke-width="3.5"/><path d="M36 18h48l23 42-23 42H36L13 60z" stroke-width="1.4"/>` + T(60, 40, sig(74, 15), ad) + T(60, 70, yil ? 29 : 34, gun) + (yil ? T(60, 90, 16, yil) : '')][tip];
    // Mürekkep eşit basmamış gibi: birkaç ince çizik ve nokta silinir
    let iz = ''; for (let i = 0; i < 5; i++) { const x = r() * 120, y = r() * 120; iz += `<path d="M${x.toFixed(0)} ${y.toFixed(0)}l${(r() * 46 - 10).toFixed(0)} ${(r() * 16 - 8).toFixed(0)}" stroke="#000" stroke-width="${(.7 + r() * 1.1).toFixed(1)}"/>`; } for (let i = 0; i < 9; i++) iz += `<circle cx="${(r() * 120).toFixed(0)}" cy="${(r() * 120).toFixed(0)}" r="${(.6 + r() * 1.5).toFixed(1)}" fill="#000"/>`;
    const s = boya(el('span', { className: 'damga' }), c); s.style.setProperty('--eg', eg + 'deg'); s.setAttribute('role', 'img'); s.setAttribute('aria-label', (Geo.by[c]?.n || c) + (d ? ', ' + d.toLocaleDateString(YEREL) : ''));
    s.innerHTML = `<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" aria-hidden="true"><mask id="${id}"><rect width="120" height="120" fill="#fff" stroke="none"/>${iz}</mask><g mask="url(#${id})">${ic}</g></svg>`; return s;
  }
  // Boş damga yerleri: henüz bir şey yokken neyin birikeceğini gösterir. Tek renk
  const bosDamga = () => { const s = el('span', { className: 'bosdamga' }); s.setAttribute('aria-hidden', 'true'); s.innerHTML = [['-7', '<rect x="6" y="18" width="76" height="52" rx="7"/>'], ['4', '<circle cx="44" cy="44" r="37"/>'], ['8', '<path d="M22 14h44l17 30-17 30H22L5 44z"/>']].map(([d, b]) => `<svg viewBox="0 0 88 88" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-dasharray="1 6.5"><g transform="rotate(${d} 44 44)">${b}</g></svg>`).join(''); return s; };
  // Duvar takvimi yaprağı: gün büyük, üstünde kısa gün adı, altında ay
  function yaprak(t, etiket = 'time') {
    const d = new Date(t.slice(0, 10) + 'T12:00'), f = o => d.toLocaleDateString(YEREL, o), e = el(etiket, { className: 'yaprak' }, el('small', { textContent: f({ weekday: 'short' }) }), el('b', { textContent: d.getDate() }), el('small', { textContent: f({ month: 'short' }) })); if (etiket === 'time') e.dateTime = t.slice(0, 10); return e;
  }
  // Tabela değeri: rakamlar ayrı kapakçıkta döner, birim ve noktalama düz yazılır. Yazının tamamı aria-label ile okunur
  function kapakcik(b, deger, once) {
    const s = String(deger); let n = 0; b.classList.add('kpk'); b.setAttribute('role', 'text'); b.setAttribute('aria-label', s);
    b.replaceChildren(...[once, ...s.match(/\d|[^\d]+/g) || []].filter(Boolean).map(h => { if (typeof h !== 'string') return h; const r = /\d/.test(h), e = el('i', { className: r ? 'kp' : /\p{L}/u.test(h) ? 'ayr birim' : 'ayr', textContent: h }); if (r) e.style.setProperty('--n', n++); return e; })); return b;
  }
  // Nereden nereye: iki ülke kodu, arada hat haritasının bir parçası
  function rota(a, b, ad) {
    const u = (c, k) => el('span', { className: 'uc ' + k }, el('b', { textContent: c }), el('small', { textContent: ad(c) }));
    if (a === b) return el('span', { className: 'rota tek' }, u(b, 'son')); return el('span', { className: 'rota' }, u(a, 'ilk'), el('span', { className: 'hatcik' }, el('i')), u(b, 'son'));
  }
  // "12 gün kaldı" gibi bir yazının sayısını büyütür; yazı tek parça okunur
  const sayac = t => { const m = /^(\D*)(\d+\.?)(\s.*)$/.exec(t); return m ? [m[1], el('b', { textContent: m[2] }), m[3]] : [t]; };
  // Tarih aralığı kısa yazılır: "8-12 Ocak", "28 Ocak - 3 Şubat"
  const aralik = (a, z) => { const d = t => new Date(t + 'T12:00'), o = { day: 'numeric', month: 'long' }; if (!z || a === z) return d(a).toLocaleDateString(YEREL, o); return a.slice(0, 7) === z.slice(0, 7) ? `${d(a).getDate()}-${d(z).toLocaleDateString(YEREL, o)}` : `${d(a).toLocaleDateString(YEREL, o)} - ${d(z).toLocaleDateString(YEREL, o)}`; };
  return { renk, boya, damga, bosDamga, yaprak, kapakcik, rota, sayac, aralik };
})();
