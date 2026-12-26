// Gerçek harita: sokak (OpenFreeMap) ve uydu (Sentinel-2 cloudless). Fotoğraflar yuvarlak baloncuk, yerler numaralı iğne olur.
// Harita motoru (MapLibre) yalnız ilk açılışta yüklenir.
const Gercek = (() => {
  let A, M = null, tur = '', kutu, isaret = new Map(), igne = [], ben = null, yerler = [], bekleyen = null, zaman = 0, yukleniyor = null;
  const $ = id => document.getElementById(id), el = (...a) => A.el(...a);
  const yukle = () => yukleniyor ||= new Promise((ok, no) => { document.head.append(Object.assign(document.createElement('link'), { rel: 'stylesheet', href: 'harita-motoru.css' })); document.head.append(Object.assign(document.createElement('script'), { src: 'harita-motoru.js', onload: ok, onerror: () => { yukleniyor = null; no(Error('motor')); } })); });
  const duyur = t => { const w = $('wait'); w.textContent = t; w.hidden = !t; };

  function kur() {
    kutu = el('div', { id: 'gercek' }); $('cv').after(kutu);
    M = new maplibregl.Map({ container: kutu, style: 'https://tiles.openfreemap.org/styles/liberty', center: [30, 30], zoom: 1, attributionControl: false, dragRotate: false, pitchWithRotate: false, maxPitch: 0, fadeDuration: 150 });
    M.touchZoomRotate.disableRotation(); M.addControl(new maplibregl.AttributionControl({ compact: false }), 'bottom-left');
    M.on('style.load', () => {
      const L = M.getStyle().layers, ilk = L.find(l => l.type === 'symbol')?.id;
      for (const l of L) if (l.type === 'symbol' && /name/.test(JSON.stringify(l.layout?.['text-field'] || ''))) M.setLayoutProperty(l.id, 'text-field', ['coalesce', ['get', 'name:tr'], ['get', 'name:latin'], ['get', 'name']]);
      M.addSource('uydu', { type: 'raster', tiles: ['https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless-2024_3857/default/g/{z}/{y}/{x}.jpg'], tileSize: 256, maxzoom: 14, attribution: '<a href="https://cloudless.eox.at" target="_blank">EOxCloudless</a> by <a href="https://eox.at" target="_blank">EOX IT Services GmbH</a> (Contains modified Copernicus Sentinel data 2024)' });
      M.addLayer({ id: 'uydu', type: 'raster', source: 'uydu', layout: { visibility: 'none' } }, ilk); katman();
    });
    M.once('idle', () => duyur(''));
    let hata = 0; M.on('error', e => { console.warn('harita', e.error?.message); if (!hata++ && !M.isStyleLoaded()) duyur('Harita indirilemedi, internet gerekiyor.'); }); M.on('data', e => { if (e.dataType === 'style' && hata) { hata = 0; duyur(''); } });
    M.on('move', () => { if (!zaman) zaman = setTimeout(() => { zaman = 0; ciz(); }, 120); }); M.on('moveend', ciz); M.on('click', () => kart());
  }

  // ---- Fotoğraf baloncukları ----
  const boy = (b, d, n) => { const c = A.cap(d, n); b.style.setProperty('--b', c + 'px'); b.classList.toggle('ufak', c < A.SAYI); };
  function ciz() {
    if (!M || !tur) return; const g = [], W = kutu.clientWidth, H = kutu.clientHeight, d = 512 * 2 ** M.getZoom() / 360, ara = A.cap(d) + 5;
    for (const p of A.fotolar()) { const q = A.konum(p); if (!q) continue; const { x, y } = M.project(q); if (x < -60 || y < -60 || x > W + 60 || y > H + 60) continue; const o = g.find(o => Math.hypot(o.x - x, o.y - y) < ara); o ? o.ps.push(p) : g.push({ x, y, q, ps: [p] }); }
    const yeni = new Map(); for (const o of g) yeni.set(o.ps[0].id + '|' + o.ps.length, o);
    for (const [k, m] of isaret) if (!yeni.has(k)) { m.remove(); isaret.delete(k); }
    for (const [k, o] of yeni) {
      if (isaret.has(k)) { boy(isaret.get(k).getElement(), d, o.ps.length); continue; } const p = o.ps[0], b = el('button', { className: 'balon', ariaLabel: `${A.nerede(p)}, ${o.ps.length} fotoğraf` }, el('img', { src: Store.url(p, 'thumb'), alt: '' })); if (o.ps.length > 1) b.append(el('span', { textContent: o.ps.length }));
      boy(b, d, o.ps.length); b.onclick = e => { e.stopPropagation(); ac2(o.ps); }; isaret.set(k, new maplibregl.Marker({ element: b }).setLngLat(o.q).addTo(M));
    }
  }
  // Uyduda çizilmiş binalar ve alanlar görüntüyü örtmesin; yalnız yollar ve yazılar kalsın
  function katman() { if (!M.getLayer('uydu')) return; const u = tur === 'uydu', L = M.getStyle().layers, i = L.findIndex(l => l.id === 'uydu'); L.forEach((l, j) => { if (l.id === 'uydu') M.setLayoutProperty(l.id, 'visibility', u ? 'visible' : 'none'); else if (j > i && /^fill/.test(l.type)) M.setLayoutProperty(l.id, 'visibility', u ? 'none' : 'visible'); }); }
  const pay = n => ({ top: 70 + n, bottom: Sayfa.alt + 104 + n, left: (Sayfa.genis ? 416 : 0) + 24 + n, right: (Sayfa.genis ? 60 : 0) + 24 + n });
  const sinir = q => q.reduce((b, c) => b.extend(c), new maplibregl.LngLatBounds(q[0], q[0]));
  function ac2(ps) { // yayılmış küme yakınlaşır, aynı noktadakiler açılır
    const b = sinir(ps.map(A.konum)), a = M.project(b.getNorthEast()), c = M.project(b.getSouthWest());
    if (ps.length > 1 && M.getZoom() < 17 && Math.hypot(a.x - c.x, a.y - c.y) > 3) return M.fitBounds(b, { padding: pay(40), maxZoom: 17.5, duration: 600 }); A.goster(ps[0], ps);
  }

  // ---- Yerler ----
  function kart(o) {
    $('kart')?.remove(); if (!o) return;
    $('map').append(el('div', { id: 'kart' }, el('div', {}, el('b', { textContent: o.n }), el('i', { textContent: o.a || '' })), el('a', { className: 'mini', textContent: 'Yol tarifi', target: '_blank', rel: 'noopener', href: `https://www.google.com/maps/dir/?api=1&destination=${o.lat},${o.lon}` }), el('a', { className: 'mini', textContent: 'Google uydu', target: '_blank', rel: 'noopener', href: `https://www.google.com/maps/@?api=1&map_action=map&center=${o.lat},${o.lon}&zoom=18&basemap=satellite` })));
  }
  function igneler() {
    for (const i of igne) i.remove(); igne = yerler.map((o, i) => { const b = el('button', { className: 'igne', textContent: i + 1, ariaLabel: o.n }); b.onclick = e => { e.stopPropagation(); kart(o); M.easeTo({ center: [o.lon, o.lat], offset: [0, -Sayfa.alt / 2 - 30], duration: 400 }); }; return new maplibregl.Marker({ element: b, anchor: 'bottom' }).setLngLat([o.lon, o.lat]).addTo(M); });
  }
  let gitT = 0; // ekran boyu değişirken başlayan hareketi harita motoru yarıda keser; boy oturunca git
  function git(b, hemen, ek) { if (!b) return; if (!M) { bekleyen = b; return; } clearTimeout(gitT); gitT = setTimeout(() => { M.resize(); M.fitBounds(b, { padding: ek ? { ...pay(24), top: 116, bottom: pay(0).bottom + 130 } : pay(0), maxZoom: 16, animate: !hemen, duration: 800 }); }, 150); }

  const G = {
    kur(a) { A = a; for (const b of $('tur').children) b.onclick = () => { try { localStorage.setItem('harita-tur', b.dataset.t); } catch {} G.sec(b.dataset.t); }; $('ben').onclick = G.bul; },
    // Son seçilen harita açılışta geri gelir; internet yoksa renkli harita açılır
    hatirla() { let t; try { t = localStorage.getItem('harita-tur'); } catch {} if (/^(sokak|uydu)$/.test(t) && navigator.onLine) G.sec(t); },
    get acik() { return !!tur; },
    async sec(t, b) {
      tur = t; for (const x of $('tur').children) x.setAttribute('aria-pressed', x.dataset.t === t); document.body.classList.toggle('gercek', !!t); $('cv').setAttribute('aria-hidden', !!t);
      if (!t) { kart(); if (kutu) kutu.hidden = true; duyur(''); return; }
      if (!M) { duyur('Harita yükleniyor…'); try { await yukle(); } catch { duyur('Harita açılamadı, internetini kontrol et.'); return; } if (!tur) return; if (!M) { try { kur(); } catch (e) { console.warn(e); kutu?.remove(); M = null; await G.sec(''); duyur('Bu telefon gerçek haritayı açamıyor.'); return; } git(b || bekleyen || A.sinir(), true); igneler(); } }
      else { kutu.hidden = false; M.resize(); if (b) git(b, true); }
      katman(); ciz();
    },
    kart,
    yakinlas(n) { n > 0 ? M?.zoomIn() : M?.zoomOut(); },
    git, ciz,
    yenile() { for (const m of isaret.values()) m.remove(); isaret.clear(); ciz(); },
    // Seyahat listelerini haritada göster
    async yerler(l) { yerler = l; kart(); if (!l.length) { if (M) igneler(); return; } const lo = l.map(o => o.lon), la = l.map(o => o.lat), b = [[Math.min(...lo), Math.min(...la)], [Math.max(...lo), Math.max(...la)]]; if (M) igneler(); Sayfa.git('alt', { sessiz: true }); await G.sec(tur || 'sokak', b); git(b, false, true); },
    async bul() {
      const b = $('ben'); b.disabled = true; try { const k = await A.konumum(); if (!tur) await G.sec('sokak'); if (!M) return; ben?.remove(); ben = new maplibregl.Marker({ element: el('div', { className: 'ben' }) }).setLngLat([k.lon, k.lat]).addTo(M); if (Sayfa.yer === 'tam') Sayfa.git('yari', { sessiz: true }); const y = pay(0); M.flyTo({ center: [k.lon, k.lat], zoom: 15, duration: 1200, offset: [(y.left - y.right) / 2, (y.top - y.bottom) / 2] }); } catch { duyur('Konumuna ulaşamadım. Konum iznini ayarlardan aç.'); setTimeout(() => duyur(''), 4000); } b.disabled = false;
    }
  };
  return G;
})();
