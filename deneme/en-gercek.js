// Gerçek harita: sokak (OpenFreeMap) ve uydu (Sentinel-2 cloudless). Fotoğraflar yuvarlak baloncuk, yerler numaralı iğne olur.
// Harita motoru (MapLibre) yalnız ilk açılışta yüklenir.
const Gercek = (() => {
  let A, M = null, tur = '', kutu, isaret = new Map(), igne = [], ben = null, yerler = [], bekleyen = null, zaman = 0, yukleniyor = null, imza = '', parmak = false;
  const $ = id => document.getElementById(id), el = (...a) => A.el(...a);
  const yukle = () => yukleniyor ||= new Promise((ok, no) => { document.head.append(Object.assign(document.createElement('link'), { rel: 'stylesheet', href: 'harita-motoru.css' })); document.head.append(Object.assign(document.createElement('script'), { src: 'harita-motoru.js', onload: ok, onerror: () => { yukleniyor = null; no(Error('motor')); } })); });
  const indi = () => { try { return JSON.parse(localStorage.getItem('sy-harita') || '[]').length; } catch { return 0; } };
  const duyur = t => { const w = $('wait'); w.textContent = t; w.hidden = !t; };

  function kur() {
    kutu = el('div', { id: 'gercek' }); $('cv').after(kutu);
    M = new maplibregl.Map({ container: kutu, style: 'https://tiles.openfreemap.org/styles/liberty', center: [30, 30], zoom: 1, attributionControl: false, dragRotate: false, pitchWithRotate: false, maxPitch: 0, fadeDuration: 150,
      transformConstrain: (c, z) => ({ center: new maplibregl.LngLat(c.lng, Math.max(-80, Math.min(82, c.lat))), zoom: Math.max(0, Math.min(20, z)) }) }); // uzun ekranda dünya, sayfanın üstünde kalan yere ortalanabilsin
    M.touchZoomRotate.disableRotation(); M.addControl(new maplibregl.AttributionControl({ compact: false }), 'bottom-left');
    M.on('style.load', () => {
      const L = M.getStyle().layers, ilk = L.find(l => l.type === 'symbol')?.id;
      adli = L.filter(l => l.type === 'symbol' && /name/.test(JSON.stringify(l.layout?.['text-field'] || ''))).map(l => l.id); for (const id of adli) M.setLayoutProperty(id, 'text-field', AD);
      for (const l of L) if (/^(boundary|label_state)/.test(l.id)) M.setLayoutProperty(l.id, 'visibility', 'none'); // sınırlar bizim bölünmemizden gelir
      M.addSource('uydu', { type: 'raster', tiles: ['https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless-2024_3857/default/g/{z}/{y}/{x}.jpg'], tileSize: 256, maxzoom: 14, attribution: '<a href="https://cloudless.eox.at" target="_blank">EOxCloudless</a> by <a href="https://eox.at" target="_blank">EOX IT Services GmbH</a> (Contains modified Copernicus Sentinel data 2024)' });
      M.addLayer({ id: 'uydu', type: 'raster', source: 'uydu', layout: { visibility: 'none' } }, ilk); bolgeKur(ilk); katman(); bolgeCiz(); hatCiz();
    });
    M.once('idle', () => duyur(''));
    let hata = 0; M.on('error', e => { console.warn('harita', e.error?.message); if (!hata++ && !M.isStyleLoaded()) duyur("The map could not be downloaded. You need an internet connection."); }); M.on('data', e => { if (e.dataType === 'style' && hata) { hata = 0; duyur(''); } });
    M.on('move', () => { if (!zaman) zaman = setTimeout(() => { zaman = 0; ciz(); }, 120); }); M.on('moveend', ciz); M.on('click', dokun); M.on('movestart', e => { if (e.originalEvent) A.elle(); });
  }

  // ---- Bölünme: ülke, il, ilçe. Dokundukça bir alt katmana inilir ----
  const AD = ['coalesce', ['get', 'name:tr'], ['get', 'name:latin'], ['get', 'name']], BOS = { type: 'FeatureCollection', features: [] }, SON = 12; let adli = []; // SON: bu yakınlıktan sonra haritanın kendi adları yeter
  function bolgeKur(ilk) {
    M.addSource('bolge', { type: 'geojson', data: BOS, tolerance: .2 }); M.addSource('bolge-ad', { type: 'geojson', data: BOS });
    M.addLayer({ id: 'bolge-dolgu', type: 'fill', source: 'bolge', filter: ['==', ['get', 't'], 1], paint: { 'fill-color': ['get', 'h'] } }, ilk);
    M.addLayer({ id: 'bolge-cizgi', type: 'line', source: 'bolge', layout: { 'line-join': 'round' }, paint: { 'line-width': ['case', ['==', ['get', 't'], 1], 1.2, .7] } }, ilk);
    M.addLayer({ id: 'bolge-secili', type: 'line', source: 'bolge', filter: ['==', ['get', 's'], 1], layout: { 'line-join': 'round' }, paint: { 'line-width': 3.5 } }, ilk);
    M.addLayer({ id: 'bolge-ad', type: 'symbol', source: 'bolge-ad', maxzoom: SON, layout: { 'text-field': ['get', 'n'], 'text-font': ['Noto Sans Bold'], 'text-size': 13, 'text-max-width': 8, 'text-padding': 4, 'symbol-sort-key': ['get', 'o'] }, paint: { 'text-color': '#14183a', 'text-halo-color': '#fffffff2', 'text-halo-width': 1.6 } });
    imza = '';
  }
  // Çok duraklı gezide durakları sırayla bağlayan hat; altında beyaz pervaz, uydu görüntüsünde de okunsun
  let hatli = false;
  function hatCiz() {
    if (!M?.getStyle()) return; const l = Array.isArray(hatli) ? hatli : hatli ? yerler.map(o => [o.lon, o.lat]) : [], data = { type: 'FeatureCollection', features: l.length > 1 ? [{ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: l } }] : [] }, s = M.getSource('hat'); if (s) return s.setData(data); if (!l.length) return;
    M.addSource('hat', { type: 'geojson', data }); for (const [id, renk, en] of [['hat-pervaz', '#fff', 8], ['hat', '#0f5b6e', 4]]) M.addLayer({ id, type: 'line', source: 'hat', layout: { 'line-join': 'round', 'line-cap': 'round' }, paint: { 'line-color': renk, 'line-width': en } });
  }
  const kapali = r => { const a = r[0], b = r[r.length - 1]; return a[0] === b[0] && a[1] === b[1] ? r : [...r, a]; };
  const sekil = (f, properties) => ({ type: 'Feature', properties, geometry: { type: 'MultiPolygon', coordinates: f.polys.map(q => q.map(kapali)) } });
  function bolgeCiz() {
    if (!M?.getSource('bolge')) return; const b = A.bolge(); if (!b || b.imza === imza) return; imza = b.imza;
    M.getSource('bolge').setData({ type: 'FeatureCollection', features: [...b.cevre().map(f => sekil(f, { t: 0 })), ...b.L.map(f => sekil(f, { t: 1, h: b.renk(f), g: b.n[f.id] ? 1 : 0, s: f.id === b.sec ? 1 : 0 }))] });
    M.getSource('bolge-ad').setData({ type: 'FeatureCollection', features: b.L.map(f => ({ type: 'Feature', properties: { n: f.n, o: -f.area }, geometry: { type: 'Point', coordinates: f.c } })) });
    // Aynı ad iki kez yazılmasın: bizim yazdıklarımız haritanın kendi yazılarından çıkar
    const ad = ['step', ['zoom'], ['case', ['in', AD, ['literal', [...new Set(b.L.map(f => f.n)), b.ulke || '']]], '', AD], SON, AD];
    for (const id of adli) if (/^label_/.test(id)) { M.setLayoutProperty(id, 'text-field', ad); if (/^label_country/.test(id)) M.setLayoutProperty(id, 'visibility', b.ulke ? 'visible' : 'none'); }
  }
  function dokun(e) {
    if ($('kart')) return kart(); if (yerler.length) return; // listedeki yerler açıkken harita olduğu gibi kalır
    const { lng, lat } = e.lngLat.wrap(); parmak = A.dokun(lng, lat, q => { const p = M.project(q); return Math.hypot(p.x - e.point.x, p.y - e.point.y); }) !== 0;
  }
  // b sınırına gitmek görüntüyü uzaklaştırır mı
  const uzaklasir = b => M.cameraForBounds(b, { padding: pay(0), maxZoom: 16 })?.zoom < M.getZoom() - .3;

  // ---- Fotoğraf baloncukları ----
  const boy = (b, d, n) => { const c = A.cap(d, n); b.style.setProperty('--b', c + 'px'); b.classList.toggle('ufak', c < A.SAYI); };
  function ciz() {
    if (!M || !tur) return; bolgeCiz(); const g = [], W = kutu.clientWidth, H = kutu.clientHeight, d = 512 * 2 ** M.getZoom() / 360, ara = A.cap(d) + 5;
    for (const p of A.fotolar()) { const q = A.konum(p); if (!q) continue; const { x, y } = M.project(q); if (x < -60 || y < -60 || x > W + 60 || y > H + 60) continue; const o = g.find(o => Math.hypot(o.x - x, o.y - y) < ara); o ? o.ps.push(p) : g.push({ x, y, q, ps: [p] }); }
    const yeni = new Map(); for (const o of g) yeni.set(o.ps[0].id + '|' + o.ps.length, o);
    for (const [k, m] of isaret) if (!yeni.has(k)) { m.remove(); isaret.delete(k); }
    for (const [k, o] of yeni) {
      if (isaret.has(k)) { boy(isaret.get(k).getElement(), d, o.ps.length); continue; } const p = o.ps[0], b = el('button', { className: 'balon', ariaLabel: `${A.nerede(p)}, ${Cog(o.ps.length, "photo", "photos")}` }, el('img', { src: Store.url(p, 'thumb'), alt: '' })); if (o.ps.length > 1) b.append(el('span', { textContent: o.ps.length }));
      boy(b, d, o.ps.length); b.onclick = e => { e.stopPropagation(); ac2(o.ps); }; isaret.set(k, new maplibregl.Marker({ element: b }).setLngLat(o.q).addTo(M));
    }
  }
  // Uyduda çizilmiş binalar ve alanlar görüntüyü örtmesin; yalnız yollar ve yazılar kalsın
  function katman() { if (!M.getLayer('uydu')) return; const u = tur === 'uydu', L = M.getStyle().layers, i = L.findIndex(l => l.id === 'uydu'); L.forEach((l, j) => { if (/^bolge/.test(l.id)) return; if (l.id === 'uydu') M.setLayoutProperty(l.id, 'visibility', u ? 'visible' : 'none'); else if (j > i && /^fill/.test(l.type)) M.setLayoutProperty(l.id, 'visibility', u ? 'none' : 'visible'); });
    const acik = (az, cok) => ['case', ['==', ['get', 's'], 1], 0, ['==', ['get', 'g'], 1], cok, az]; M.setPaintProperty('bolge-dolgu', 'fill-opacity', ['interpolate', ['linear'], ['zoom'], 10.5, u ? acik(.14, .42) : acik(.4, .6), 13.5, 0]);
    for (const id of ['bolge-cizgi', 'bolge-secili']) M.setPaintProperty(id, 'line-color', u ? '#ffffff' : '#14183a'); M.setPaintProperty('bolge-cizgi', 'line-opacity', ['case', ['==', ['get', 't'], 1], u ? .8 : .38, u ? .4 : .18]); kutu.classList.toggle('uydu', u); }
  const pay = n => ({ top: 70 + n, bottom: Sayfa.alt + 104 + n, left: (Sayfa.genis ? 416 : 0) + 24 + n, right: (Sayfa.genis ? 60 : 0) + 24 + n });
  const sinir = q => q.reduce((b, c) => b.extend(c), new maplibregl.LngLatBounds(q[0], q[0]));
  function ac2(ps) { // tek bir yerin kümesi o yere iner, yayılmış küme yakınlaşır, aynı noktadakiler açılır
    const f = !yerler.length && A.kume(ps); if (f && !uzaklasir([[f.b[0], f.b[1]], [f.b[2], f.b[3]]])) return A.gir(f);
    const b = sinir(ps.map(A.konum)), a = M.project(b.getNorthEast()), c = M.project(b.getSouthWest());
    if (ps.length > 1 && M.getZoom() < 17 && Math.hypot(a.x - c.x, a.y - c.y) > 3) return M.fitBounds(b, { padding: pay(40), maxZoom: 17.5, duration: 600 }); A.goster(ps[0], ps);
  }

  // ---- Yerler ----
  function kart(o) {
    $('kart')?.remove(); if (!o) return;
    $('map').append(el('div', { id: 'kart' }, el('div', {}, el('b', { textContent: o.n }), el('i', { textContent: o.a || '' })), el('a', { className: 'mini', textContent: "Directions", target: '_blank', rel: 'noopener', href: `https://www.google.com/maps/dir/?api=1&destination=${o.lat},${o.lon}` }), el('a', { className: 'mini', textContent: "Google satellite", target: '_blank', rel: 'noopener', href: `https://www.google.com/maps/@?api=1&map_action=map&center=${o.lat},${o.lon}&zoom=18&basemap=satellite` })));
  }
  function igneler() {
    for (const i of igne) i.remove(); igne = yerler.map((o, i) => { const b = el('button', { className: 'igne', textContent: i + 1, ariaLabel: o.n }); b.onclick = e => { e.stopPropagation(); kart(o); M.easeTo({ center: [o.lon, o.lat], offset: [0, -Sayfa.alt / 2 - 30], duration: 400 }); }; return new maplibregl.Marker({ element: b, anchor: 'bottom' }).setLngLat([o.lon, o.lat]).addTo(M); });
  }
  let gitT = 0; // ekran boyu değişirken başlayan hareketi harita motoru yarıda keser; boy oturunca git
  function git(b, hemen, ek) { if (!b) return; if (!M) { bekleyen = b; return; } clearTimeout(gitT); gitT = setTimeout(() => { M.resize(); M.fitBounds(b, { padding: ek ? { ...pay(24), top: Array.isArray(hatli) ? 190 : 116, bottom: pay(0).bottom + 130 } : pay(0), maxZoom: 16, animate: !hemen, duration: 800 }); }, 150); }

  const G = {
    kur(a) { A = a; for (const b of $('tur').children) b.onclick = () => { try { localStorage.setItem('harita-tur', b.dataset.t); } catch {} G.sec(b.dataset.t); }; $('ben').onclick = G.bul; },
    // Son seçilen harita açılışta geri gelir; internet yoksa renkli harita açılır
    hatirla() { let t; try { t = localStorage.getItem('harita-tur'); } catch {} if (/^(sokak|uydu)$/.test(t) && (navigator.onLine || indi())) G.sec(t); },
    get acik() { return !!tur; },
    async sec(t, b) {
      tur = t; for (const x of $('tur').children) x.setAttribute('aria-pressed', x.dataset.t === t); document.body.classList.toggle('gercek', !!t); $('cv').setAttribute('aria-hidden', !!t);
      if (!t) { kart(); if (kutu) kutu.hidden = true; duyur(''); return; }
      if (!M) { duyur("Loading map…"); try { await yukle(); } catch { duyur("The map could not be opened. Check your connection."); return; } if (!tur) return; if (!M) { try { kur(); } catch (e) { console.warn(e); kutu?.remove(); M = null; await G.sec(''); duyur("This phone cannot show the street map."); return; } git(b || bekleyen || A.sinir(), true); igneler(); } }
      else { kutu.hidden = false; M.resize(); if (b) git(b, true); }
      katman(); ciz();
    },
    kart,
    // Katman değişti. Parmakla inerken kullanıcı zaten daha yakındaysa görüntü geri çekilmez
    in(b) { const p = parmak; parmak = false; if (p && M && uzaklasir(b)) return A.elle(); G.git(b); },
    yakinlas(n) { A.elle(); n > 0 ? M?.zoomIn() : M?.zoomOut(); },
    git, ciz,
    yenile() { for (const m of isaret.values()) m.remove(); isaret.clear(); ciz(); },
    // Seyahat listelerini haritada göster
    async yerler(l, cizgi) { yerler = l; hatli = Array.isArray(cizgi) ? cizgi : !!cizgi; kart(); if (M?.getSource('bolge')) hatCiz(); if (!l.length) { if (M) igneler(); return; } const yol = Array.isArray(hatli) ? hatli : [], lo = [...l.map(o => o.lon), ...yol.map(q => q[0])], la = [...l.map(o => o.lat), ...yol.map(q => q[1])], b = [[Math.min(...lo), Math.min(...la)], [Math.max(...lo), Math.max(...la)]]; if (M) igneler(); Sayfa.git('alt', { sessiz: true }); await G.sec(tur || 'sokak', b); git(b, false, true); },
    // Yol takibinde konum noktası; harita elle oynatılmadıysa noktayı izler
    konum(k) { if (!M || !tur) return; if (!ben) ben = new maplibregl.Marker({ element: el('div', { className: 'ben' }) }).setLngLat([k.lon, k.lat]).addTo(M); else ben.setLngLat([k.lon, k.lat]); if (!M.getBounds().contains([k.lon, k.lat])) M.easeTo({ center: [k.lon, k.lat], duration: 500 }); },
    async bul() {
      const b = $('ben'); b.disabled = true; try { const k = await A.konumum(); if (!tur) await G.sec('sokak'); if (!M) return; ben?.remove(); ben = new maplibregl.Marker({ element: el('div', { className: 'ben' }) }).setLngLat([k.lon, k.lat]).addTo(M); if (Sayfa.yer === 'tam') Sayfa.git('yari', { sessiz: true }); const y = pay(0); M.flyTo({ center: [k.lon, k.lat], zoom: 15, duration: 1200, offset: [(y.left - y.right) / 2, (y.top - y.bottom) / 2] }); } catch { duyur("Could not get your location. Allow location access in settings."); setTimeout(() => duyur(''), 4000); } b.disabled = false;
    }
  };
  return G;
})();
