// Seyahat bölümü: ülke rehberi, yakındaki yerler, gezilecek yerler, para, konuşma, plan ve yedek.
// app.js Seyahat.kur({...}) ile kendi işlevlerini verir; burası yalnız yan paneli doldurur.
const Seyahat = (() => {
  let A, B = null; // A: app.js'ten gelenler, B: bilgi.json
  const el = (...a) => A.el(...a), nav = (...a) => A.nav(...a), ad = c => Geo.by[c]?.n || c;
  // Kullanıcının ülkesi: para birimi, saat, priz ve vize bilgisi buna göre gösterilir. Türkçede Türkiye, İngilizcede telefonun bölgesi; ayardan değişir
  const yurt = () => { const y = oku('yurt', null); return B?.[y]?.p?.length ? y : DIL === 'tr' ? 'TR' : B?.[BOLGE]?.p?.length ? BOLGE : 'GB'; }, birim = () => B?.[yurt()]?.p[0] || 'TRY', kisa = b => b === 'TRY' && DIL === 'tr' ? 'TL' : b;
  const cev = (m, a, b, r) => a === b ? m : r?.[a] && r[b] ? m / r[a] * r[b] : null; // kurlar 1 TRY karşılığıdır
  const p = (t, c) => el('p', { textContent: t, className: c || '' }), h2 = t => el('h2', { textContent: t });
  const btn = (t, f, c = 'soft') => el('button', { className: c, onclick: f }, ...Ikon.metin(t));
  const dis = (t, url, c = 'soft dis') => el('a', { href: url, target: '_blank', rel: 'noopener noreferrer', className: c }, ...Ikon.metin(t));
  const enc = encodeURIComponent, en = c => Geo.by[c]?.e || ad(c);

  // ---- Küçük depo: örnek haritada yalnız bellekte ----
  const mem = {};
  const oku = (k, d) => { try { return JSON.parse(Store.demo ? mem[k] ?? 'null' : localStorage.getItem('sy-' + k)) ?? d; } catch { return d; } };
  const yaz = (k, v) => { const s = JSON.stringify(v); if (Store.demo) { mem[k] = s; return true; } try { localStorage.setItem('sy-' + k, s); return true; } catch { return false; } };
  // İnternetten gelen her şey saklanır ki yurt dışında bağlantı yokken de açılsın
  // Her tür kendi içinde sınırlanır: çok yer listesi açmak kuru ve havayı silmesin. Telefonda yer biterse önce en eski yer listeleri gider, kur en son
  const tur1 = x => x.k.split('-')[0];
  const sakla = (k, v) => {
    const n = {}; let l = Bugunum.tut([{ k, z: Date.now(), v }, ...oku('ara', []).filter(x => x.k !== k)], 1e9).filter(x => (n[tur1(x)] = (n[tur1(x)] || 0) + 1) <= (tur1(x) === 'gez' ? 40 : 80));
    while (!yaz('ara', l) && l.length > 1) { const at = f => { const a = l.map((x, i) => i && f(x) ? i : 0).filter(Boolean), s = new Set(a.slice(a.length - Math.ceil(a.length / 3))); if (s.size) l = l.filter((_, i) => !s.has(i)); return s.size; }; if (!at(x => tur1(x) === 'gez') && !at(x => x.k !== 'kur')) l.length = 1; }
  };
  const sakli = k => oku('ara', []).find(x => x.k === k);
  async function getir(url, opt = {}, ms = 25000) {
    const c = new AbortController(), t = setTimeout(() => c.abort(), ms);
    try { const r = await fetch(url, { ...opt, signal: c.signal, referrerPolicy: 'strict-origin-when-cross-origin' }); if (!r.ok) throw Error('HTTP ' + r.status); return await r.json(); } finally { clearTimeout(t); }
  }
  // Önce tazesi; olmazsa eskisi, tarihiyle
  async function al(k, saat, f) { const o = sakli(k); if (o && Date.now() - o.z < saat * 36e5) return { v: o.v, z: o.z }; try { const v = await f(); sakla(k, v); return { v, z: Date.now() }; } catch (e) { console.warn(k, e); if (o) return { v: o.v, z: o.z, eski: 1 }; throw e; } }
  const tarih = z => new Date(z).toLocaleDateString(YEREL, { day: 'numeric', month: 'long' });
  const nesne = (t, v) => { try { const s = new Intl.DisplayNames(DIL, { type: t }).of(v); return s === v && t === 'language' ? '' : s; } catch { return t === 'language' ? '' : v; } };

  // ---- Konum ----
  let bekle = null; // yerli uygulamalarda yanıt window.konumGeldi ile gelir
  window.konumGeldi = (lat, lon) => { const b = bekle; bekle = null; if (b) lat == null ? b.no(Error('konum')) : b.ok({ lat, lon }); };
  const konum = () => new Promise((ok, no) => {
    if (window.Cihaz?.konum) { bekle = { ok, no }; setTimeout(() => { if (bekle?.ok === ok) { bekle = null; no(Error('konum')); } }, 40000); return Cihaz.konum(); }
    if (!navigator.geolocation) return no(Error('konum'));
    navigator.geolocation.getCurrentPosition(q => ok({ lat: q.coords.latitude, lon: q.coords.longitude }), no, { enableHighAccuracy: true, timeout: 20000, maximumAge: 60000 });
  });
  const uzak = (a, b) => { const r = Math.PI / 180, x = Math.sin((b.lat - a.lat) * r / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin((b.lon - a.lon) * r / 2) ** 2; return 12742000 * Math.asin(Math.sqrt(x)); };
  const metre = m => m < 950 ? Math.max(10, Math.round(m / 10) * 10) + ' m' : (m / 1000).toLocaleString(YEREL, { maximumFractionDigits: m < 9500 ? 1 : 0 }) + ' km';
  const yol = (o, mod) => `https://www.google.com/maps/dir/?api=1&destination=${o.lat},${o.lon}${mod ? '&travelmode=' + mod : ''}`;
  const harita = (q, o) => o ? `https://www.google.com/maps/search/${enc(q)}/@${o.lat},${o.lon},15z` : `https://www.google.com/maps/search/?api=1&query=${enc(q)}`;

  // ---- OpenStreetMap sorgusu ----
  const OSM = 'https://overpass.private.coffee/api/interpreter';
  // Photon: sınanan bütün şehirlerde yanıt verdi. Overpass daha ayrıntılı ama sık sık meşgul, o yüzden yalnız gerektiğinde ve en çok üç kez denenir.
  const photon = (tag, o) => getir(`https://photon.komoot.io/reverse?lat=${o.lat.toFixed(3)}&lon=${o.lon.toFixed(3)}&radius=6&limit=50&${tag.map(t => 'osm_tag=' + t).join('&')}`, {}, 15000).then(r => (r.features || []).map(f => { const q = f.properties, [lon, lat] = f.geometry.coordinates; return { id: q.osm_type?.toLowerCase() + q.osm_id, lat, lon, t: { name: q.name, adres: [q.street, q.housenumber].filter(Boolean).join(' ') } }; }));
  const osmDene = async q => { for (let i = 0; ; i++) try { return await osm(q); } catch (e) { if (i > 1 || !/50[0-9]/.test(e.message)) throw e; await new Promise(o => setTimeout(o, 1200 * (i + 1))); } };
  // Sunucuya aynı anda tek istek gider, sıradaki öncekinin bitmesini bekler
  let osmSon = Promise.resolve(); const osm = (q, ms = 40000) => { const s = osmSon.then(() => osmIste(q, ms)); osmSon = s.catch(() => {}); return s; };
  const cevresi = (T, r, la, lo, ek = '') => `(${[].concat(T[3]).map(f => `nwr${f}${ek}(around:${r},${la},${lo});`).join('')});`;
  const osmIste = (q, ms) => getir(OSM, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'data=' + enc(q) }, ms).then(r => { if (r.remark && !r.elements?.length) throw Error(r.remark); return r.elements.map(e => ({ id: e.type[0] + e.id, lat: e.lat ?? e.center?.lat, lon: e.lon ?? e.center?.lon, t: e.tags || {} })).filter(e => e.lat != null); });
  const isim = t => t['name:tr'] || t['name:en'] || t['name:latin'] || t.name || t.brand || t.operator || '';

  const TUR = [
    ['yemek', '🍽️', "Restaurant", '["amenity"~"^(restaurant|fast_food)$"]', "restaurant", ['amenity:restaurant', 'amenity:fast_food']],
    ['kafe', '☕', "Café", '["amenity"="cafe"]', 'kafe', ['amenity:cafe']],
    ["halal", '🥙', "Halal food", '["diet:halal"~"^(yes|only)$"]', "halal restaurant", null],
    ['market', '🛒', "Supermarket", '["shop"~"^(supermarket|convenience)$"]', 'market', ['shop:supermarket', 'shop:convenience']],
    ['eczane', '💊', "Pharmacy", '["amenity"="pharmacy"]', 'eczane', ['amenity:pharmacy']],
    ['hastane', '🏥', "Hospital", '["amenity"~"^(hospital|clinic)$"]', 'hastane', ['amenity:hospital', 'amenity:clinic']],
    ['atm', '🏧', "ATM", '["amenity"~"^(atm|bank)$"]', "ATM", ['amenity:atm', 'amenity:bank']],
    ['doviz', '💱', "Currency exchange", '["amenity"="bureau_de_change"]', "currency exchange", ['amenity:bureau_de_change']],
    ['durak', '🚇', "Metro and train", '["railway"~"^(station|halt|tram_stop|subway_entrance)$"]', "metro station", ['railway:station', 'railway:halt', 'railway:tram_stop', 'railway:subway_entrance']],
    ['otobus', '🚌', "Bus", '["highway"="bus_stop"]', "bus stop", ['highway:bus_stop']],
    ['taksi', '🚕', "Taxi", '["amenity"="taxi"]', "taxi rank", ['amenity:taxi']],
    ['otel', '🛏️', "Places to stay", '["tourism"~"^(hotel|hostel|guest_house|apartment)$"]', 'otel', ['tourism:hotel', 'tourism:hostel', 'tourism:guest_house', 'tourism:apartment']],
    ['tuvalet', '🚻', "Toilet", '["amenity"="toilets"]', "public toilet", ['amenity:toilets']],
    ['cesme', '🚰', "Drinking water", '["amenity"="drinking_water"]', "drinking water", ['amenity:drinking_water']],
    ['emanet', '🔐', "Luggage storage", '["amenity"~"^(luggage_locker|locker)$"]', "luggage storage", ['amenity:luggage_locker', 'amenity:locker']],
    ['camasir', '🧺', "Laundry", '["shop"="laundry"]', "laundry", ['shop:laundry']],
    ['park', '🛝', "Playground", '["leisure"="playground"]', "playground", ['leisure:playground']],
    ['polis', '👮', "Police", '["amenity"="police"]', "police station", ['amenity:police']],
    ['benzin', '⛽', "Petrol station", '["amenity"="fuel"]', "petrol station", ['amenity:fuel']],
    ['cami', '🕌', "Mosque", '["amenity"="place_of_worship"]["religion"="muslim"]', 'cami', ['amenity:place_of_worship']],
    ['danisma', 'ℹ️', "Tourist information", '["tourism"="information"]["information"~"^(office|visitor_centre)$"]', "tourist information", null],
    ...Yeni.TUR, ...Yakin2.TUR
  ];
  const CAMI = /cami|mescid|mosque|masjid|mosqu[ée]e|moschee|moschea|mezquita|mesquita|mečet|мечеть|džamija|xhami|مسجد|جامع|清真寺|모스크|モスク/i;
  let yer = null, yakin = {}; // son konum ve sonuçlar
  function yakinimda(tur, c) {
    const T = TUR.find(x => x[0] === tur), kutu = el('div', { id: 'sonuc' }), out = [];
    if (T) out.push(kutu, h2("Looking for something else?"));
    out.push(...Yeni.yakinGrup(TUR, x => { const b = el('button', { className: x === T ? 'on' : '', onclick: () => nav('yakin', x[0], c) }, Ikon(x[1]), x[2]); b.setAttribute('aria-pressed', x === T); return b; }));
    // Gizlilik: aramadan önce görünsün, ama ekranın başını kaplamasın
    const gizli = p("Searching sends your approximate location to the map service, never your name or photos. The places found stay on this phone.", 'dip'); T ? out.push(gizli) : out.unshift(gizli, Yakin2.saklaDugme());
    if (T) ara(T, kutu);
    return [T ? "Nearby: " + T[2].toLocaleLowerCase(DIL).replace('atm', "ATM") : "Near me", out];
  }
  // Etiketi eksik olanlar numarasıyla sorulur; gelen etiket kayda ve internetsiz kopyaya eklenir
  async function zengin(T, l) {
    const e = l.filter(x => !x.zn); if (!e.length) return; const G = { n: 'node', w: 'way', r: 'relation' }, q = Object.entries(G).map(([k, a]) => { const i = e.filter(x => x.id[0] === k).map(x => x.id.slice(1)); return i.length ? `${a}(id:${i.join(',')});` : ''; }).join('');
    const M = new Map((await osmDene(`[out:json][timeout:20];(${q});out tags center;`)).map(x => [x.id, x.t])); for (const x of e) { x.zn = 1; const t = M.get(x.id); if (t) x.t = { ...t, adres: x.t.adres, ...x.t.name && { name: x.t.name } }; } if (!yer?.ad) Yeni.yakinSakla(T[0], l);
  }
  // Yakın listede girişi uygun yer azsa aynı tür 6 km içinde yalnız uygun olanlar için bir kez daha aranır
  async function uzakta(T, l) {
    const v = new Set(l.map(e => e.id)), o = { ...yer }; return (await osmDene(`[out:json][timeout:20];${cevresi(T, 6000, o.lat.toFixed(3), o.lon.toFixed(3), '["wheelchair"~"^(yes|limited)$"]')}out tags center 120;`)).filter(e => !v.has(e.id)).map(e => ({ ...e, zn: 1, m: uzak(o, e) })).sort((a, b) => a.m - b.m).slice(0, 15);
  }
  let yerUlke = [];
  async function ara(T, kutu, yeni) {
    await null; // kutu ekrana bu çağrıdan sonra eklenir; saklı sonuç varken beklenmezse liste hiç yazılmaz
    // not: saklı sonuç gösterilirken tarih yazısı. Yerin ülkesi "Plana ekle" için bulunur
    const liste = async (l, not) => {
      if (!kutu.firstChild) kutu.replaceChildren(p(`Searching: ${T[2]}…`)); // saklı liste de ülke bulunana kadar boş görünmesin
      const yk = l[0] && `${l[0].lat.toFixed(1)},${l[0].lon.toFixed(1)}`; if (yk && yerUlke[0] !== yk) { const c = (await Geo.locate(l[0].lon, l[0].lat).catch(() => null))?.c; if (c) yerUlke = [yk, c]; } const ulk = yk && yerUlke[0] === yk ? yerUlke[1] : null; if (!kutu.isConnected) return;
      const satir = (e, durum) => el('li', {}, el('div', {}, el('b', { textContent: isim(e.t) || T[2] }), ...durum, el('i', { textContent: [e.m != null && metre(e.m), e.t.adres, e.t.cuisine?.replace(/[;_]/g, ' '), e.t['diet:halal'] && "halal", ...Yeni.etiket(e.t), !(durum.length && /^\s*24\/7\s*$/.test(e.t.opening_hours)) && Yeni.saatler(e.t.opening_hours)].filter(Boolean).join(' · ') })), el('div', { className: 'yandugme' }, Object.assign(dis("Directions", yol(e, !yer?.ad && e.m != null && e.m < 2500 ? 'walking' : ''), 'mini'), { ariaLabel: `${isim(e.t) || T[2]}, yol tarifi` }), isim(e.t) && ulk ? plusBtn(ulk, isim(e.t), e) : '')),
        L2 = l.length ? Yakin2.liste(l, { tur: T[0], ulk, satir, ...not ? {} : { zengin: () => zengin(T, l), uzakta: () => uzakta(T, l) } }) : null;
      kutu.replaceChildren(not ? p(not, 'uyar') : '', yer?.ad ? p(`Around the centre of ${yer.ad}. Distances are measured from the city centre.`, 'dip') : '', ...(l.length ? [L2.dugum] : [p("Nothing on record within 6 km.")]), ...Yeni.yakinNot(T[0]), l.length ? btn("🗺️ Show all on the map", () => A.haritada((L2.gorunen().length ? L2.gorunen() : l).map(e => ({ n: isim(e.t) || T[2], a: e.m != null ? metre(e.m) : '', lat: e.lat, lon: e.lon })))) : '', git(yer), yer?.ad ? btn("Search where I am", () => ara(T, kutu, 1)) : btn("Refresh my location", () => ara(T, kutu, 1)), yer?.ad ? '' : durakta, p("Places: © OpenStreetMap contributors. Some may be closed or missing.", 'dip'));
    };
    const git = o => dis(`Open Google Maps for: ${T[2]}`, harita(T[4], o));
    // Bugünkü durağın merkezi: konum yoksa ya da evden bakılıyorsa çevresi aranır, uzaklık merkezden ölçülür
    const dk = Durak.durakta(gezisi()), durakta = dk.lat != null ? btn(`📍 Search around ${dk.ad}`, () => { yer = { lat: dk.lat, lon: dk.lon, z: Date.now(), ad: dk.ad }; yakin = {}; ara(T, kutu); }) : '';
    try {
      if (!yer || yeni || Date.now() - yer.z > 18e4) { kutu.replaceChildren(p("Finding your location…")); yer = { ...await konum(), z: Date.now() }; yakin = {}; }
    } catch { const s = await Yakin2.sehirden(T[0], null) || Yeni.yakinEski(T[0], null); if (s) return liste(s.l, s.not); return kutu.replaceChildren(p("Could not get your location. Allow location access in your phone settings, or search on the map."), durakta, git(), btn("Try again", () => ara(T, kutu, 1))); }
    if (!yakin[T[0]]) {
      kutu.replaceChildren(p(`Searching: ${T[2]}…`)); const la = yer.lat.toFixed(3), lo = yer.lon.toFixed(3);
      try {
        let l = [], h; if (T[5]) try { l = await photon(T[5], yer); if (T[0] === 'cami') l = l.filter(e => CAMI.test(e.t.name || '')); } catch (e) { h = e; }
        if (l.length < 3) try { const v = new Set(l.map(e => e.id)); for (const r of [1500, 6000]) { const y = (await osmDene(`[out:json][timeout:20];${cevresi(T, r, la, lo)}out tags center 120;`)).filter(e => !v.has(e.id)).map(e => ({ ...e, zn: 1 })); if (y.length > 2 || r === 6000) { l = [...l, ...y]; break; } } } catch (e) { if (!l.length && (h || !T[5] || T[0] === 'cami')) throw e; }
        yakin[T[0]] = l.map(e => ({ ...e, m: uzak(yer, e) })).sort((a, b) => a.m - b.m).slice(0, 40); if (!yer.ad) Yeni.yakinSakla(T[0], yakin[T[0]]);
      } catch (e) { console.warn(e); const s = await Yakin2.sehirden(T[0], yer) || Yeni.yakinEski(T[0], yer); if (s && kutu.isConnected) return liste(s.l, s.not); return kutu.isConnected && kutu.replaceChildren(p("The search server is not responding or you are offline. You can search in Google Maps."), git(yer), btn("Try again", () => ara(T, kutu))); }
    }
    if (kutu.isConnected) liste(yakin[T[0]]);
  }

  // ---- Gezilecek yerler: Vikipedi'de konumu bu bölgede olan maddeler, en çok bağlantı alan üstte ----
  const TURLER = [["Museum", /museum|gallery|müze|galeri/i], ["Mosque", /mosque|cami\b|camii|mescid/i], ["Churches and monasteries", /church|cathedral|basilica|abbey|monastery|chapel|kilise|katedral|bazilika|manastır/i], ["Castles and walls", /castle|fort(ress|ification)?\b|citadel|city wall|city gate|kale(si)?\b|hisar|surlar/i], ["Palace", /palace|château|saray|köşk|kasrı/i], ["Temple", /temple|shrine|pagoda|synagogue|stupa|tapına|sinagog/i], ["Ancient site", /archaeolog|ancient|ruins|roman (theat|amphi|bath)|pyramid|necropolis|tomb|mausoleum|antik|ören|arkeoloj|piramit|türbe|anıt ?mezar/i], ["Beach", /beach|plaj/i], ["Parks and nature", /national park|nature reserve|botanical|waterfall|cave\b|canyon|volcano|public garden|\bpark in\b|urban park|public park|gardens? in|zoo\b|aquarium|milli park|şelale|mağara|kanyon|botanik|hayvanat|akvaryum|korusu|parkı/i], ["Monuments, towers and bridges", /monument|memorial|tower|bridge|obelisk|statue|fountain|landmark|triumphal|observation|anıt|kule|köprü|dikilitaş|heykel|çeşme|sarnıc|cistern/i], ["Squares and markets", /\bsquare\b|market(place)?\b|bazaar|promenade|historic (district|cent)|old town|meydan|çarşı|pazarı|bedesten/i], ["Theatre and opera", /opera house|theat(re|er) (in|building)|concert hall|opera binası/i], ["Theme park", /amusement park|theme park|eğlence parkı/i], ["Sight", /tourist attraction|world heritage|dünya mirası|turistik/i]];
  const DEGIL = /station|line\b|university|school|college|hospital|airport|football|company|battle|siege|\bevent\b|parade|palette|artifact|attack|bombing|disaster|crash|newspaper|television|organi[sz]ation|person|born|film|constituency|istasyon|üniversite|lise(si)?\b|okul|hastane|havaliman|futbol|kulüb|şirket|savaş|muharebe|kuşatma|saldırı|patlama|\bkaza|ilçe(si)?\b|mahalle|belediye|semt|\bköy/i;
  const turu = t => DEGIL.test(t) ? '' : TURLER.find(x => x[1].test(t))?.[0] || '';
  // Adında müze, cami ya da kilise geçiyorsa türü addan alınır; açıklamalar bazen yalnız "anıt" der
  const adTuru = w => TURLER.slice(0, 3).some(x => x[0] === turu(w)) ? turu(w) : '';
  const viki = (d, q) => `https://${d}.wikipedia.org/w/api.php?action=query&format=json&formatversion=2&origin=*&${q}`;
  async function vikiAra(d, f) {
    const [w, s, e, n] = f.b, [lon, lat] = f.c, km = Math.min(80, Math.max(3, Math.ceil(uzak({ lat: s, lon: w }, { lat: n, lon: e }) / 2000))), o = new Map(); let ek = '';
    for (let i = 0; i < 6; i++) { // yanıt parça parça gelir
      const r = await getir(viki(d, `generator=search&gsrsearch=${enc(`nearcoord:${km}km,${lat.toFixed(4)},${lon.toFixed(4)}`)}&gsrsort=incoming_links_desc&gsrlimit=300&gsrnamespace=0&prop=coordinates|description|pageprops&ppprop=wikibase_item&colimit=max${ek}`));
      if (r.error) throw Error(r.error.info); for (const x of r.query?.pages || []) o.set(x.pageid, { ...o.get(x.pageid), ...x }); if (!r.continue) break; ek = Object.entries(r.continue).map(([k, v]) => `&${k}=${enc(v)}`).join('');
    }
    return [...o.values()].filter(x => x.coordinates?.[0] && (f.yar ? uzak({ lat: f.c[1], lon: f.c[0] }, x.coordinates[0]) <= f.yar : Geo.has(f, x.coordinates[0].lon, x.coordinates[0].lat))).sort((a, b) => a.index - b.index).map((x, i) => ({ q: x.pageprops?.wikibase_item || d + x.pageid, d, w: x.title, i, a: x.description || '', lat: +x.coordinates[0].lat.toFixed(5), lon: +x.coordinates[0].lon.toFixed(5) }));
  }
  async function gezListe(f) {
    const [en, tr] = await Promise.all(['en', 'tr'].map(d => vikiAra(d, f))), T = new Map(tr.map(x => [x.q, x])), E = new Set(en.map(x => x.q));
    // İki dilde de olan yerler öne geçer; yalnız birbirine bağlantı veren az bilinen maddeler geride kalır
    const hep = [...en.map(x => { const y = T.get(x.q); return y ? { ...x, ...DIL === 'en' ? {} : { d: 'tr', w: y.w }, a2: y.a, i: (x.i + y.i) / 2 } : { ...x, i: x.i + 150 }; }), ...tr.filter(x => !E.has(x.q)).map(x => ({ ...x, i: x.i + 150 }))];
    const l = hep.map(x => ({ ...x, n: x.w.replace(/ \([^)]*\)$/, ''), t: adTuru(x.w) || turu(x.a) || (x.a ? '' : turu(x.w)) || (x.a2 ? turu(x.a2) : '') })).filter(x => x.t && !DEGIL.test(x.w)).sort((a, b) => a.i - b.i).slice(0, 60);
    await Promise.all(['tr', 'en'].map(async d => { const g = l.filter(x => x.d === d); for (let i = 0; i < g.length; i += 20) { const k = g.slice(i, i + 20), r = await getir(viki(d, `prop=pageimages${d === DIL ? '|extracts&exintro=1&explaintext=1&exlimit=20' : ''}&piprop=thumbnail&pithumbsize=240&pilimit=20&titles=${enc(k.map(x => x.w).join('|'))}`)).catch(() => null); for (const x of k) { const y = r?.query?.pages?.find(z => z.title === x.w); x.r = y?.thumbnail?.source; const m = (y?.extract || '').replace(/\s+/g, ' '); x.m = m.length > 180 ? m.slice(0, 180).replace(/\s\S*$/, '') + '…' : m; } } }));
    return l.map(({ n, t, w, d, r, m, lat, lon }) => ({ n, t, w, d, r, m, lat, lon }));
  }
  // Bir noktanın çevresindeki yerler; tür numarası TURLER sırasıdır
  const cevrem = (o, yar) => { const y = yar / 111320, x = y / Math.cos(o.lat * Math.PI / 180), id = `${o.lat.toFixed(2)},${o.lon.toFixed(2)}`; return al('gez-cevre-' + id, 24 * 14, () => gezListe({ id, yar, c: [o.lon, o.lat], b: [o.lon - x, o.lat - y, o.lon + x, o.lat + y] })).then(({ v }) => v.map(q => ({ ...q, no: TURLER.findIndex(z => z[0] === q.t), m: uzak(o, q) }))); };
  function listele(kutu, c, f, git) {
    let tur = '', son = 20;
    const yap = async () => {
      kutu.replaceChildren(p("Searching for sights…"));
      try {
        const { v, z, eski } = await al("gez-en-" + c + '-' + f.id, 24 * 14, () => gezListe(f)); if (!kutu.isConnected) return;
        const say = {}; for (const x of v) say[x.t] = (say[x.t] || 0) + 1;
        const ciz = () => {
          const l = v.filter(x => !tur || x.t === tur), sec = v.length > 8 ? el('select', { className: 'field', ariaLabel: "Type", onchange: e => { tur = e.target.value; son = 20; ciz(); } }, el('option', { value: '', textContent: `All (${v.length})` }), ...Object.entries(say).sort((a, b) => b[1] - a[1]).map(([k, n]) => el('option', { value: k, textContent: `${k} (${n})` }))) : ''; if (sec) sec.value = tur;
          kutu.replaceChildren(...[...v.length ? [p("Best known first." + (eski ? ` You are offline. List from ${tarih(z)}.` : '')), btn("🗺️ Show all on the map", () => A.haritada(l.slice(0, 60).map(x => ({ n: x.n, a: x.t, lat: x.lat, lon: x.lon })))), sec, el('ul', { className: 'gezi yerler' }, ...l.slice(0, son).map(x => el('li', {}, x.r ? el('img', { src: x.r, alt: '', loading: 'lazy' }) : el('span', { className: 'bos' }, Ikon('map-pin')), el('div', {}, el('b', { textContent: x.n }), el('i', { textContent: x.t }), x.m ? el('i', { textContent: x.m }) : '', el('div', { className: 'mini2' }, Object.assign(dis("Directions", yol(x), 'mini'), { ariaLabel: `${x.n}, yol tarifi` }), plusBtn(c, x.n, x), Kesif.yerDugme(c, x)))))), l.length > son ? btn(`Show more (${l.length - son})`, () => { son += 40; ciz(); }) : ''] : [p("Nothing found on Wikipedia for this place. You can search on the map.")], git, p("Lists you open are kept on the phone and work offline later. Source: Wikipedia (CC BY-SA). Check opening hours before you go.", 'dip')].filter(Boolean));
        }; ciz();
      } catch (e) { console.warn('gez', e.message); if (kutu.isConnected) kutu.replaceChildren(p("Could not load the list. Check your connection."), btn("Try again", yap), git); }
    }; yap();
  }
  // Bir noktanın ili ya da bölgesi: çevrimdışı hazırlık o yerin listesini önceden indirir
  const gezBolge = async (c, o) => { const M = await Geo.load(c), L = M.flat && M.r[0] && M.kids[M.r[0].id] || M.r; return L.find(f => Geo.has(f, o.lon, o.lat)) || null; };
  function gez(c, r, d) {
    const M = A.harita(), f = M?.by[d] || M?.by[r], out = [];
    const gz = gezisi(c); if (gz) out.push(btn("🗓️ Back to plan", () => nav('plan', gz.id)));
    if (!f) { const L = M ? (M.flat && M.r[0] && M.kids[M.r[0].id] ? M.kids[M.r[0].id] : M.r) : [], S = secici(L, x => nav('gez', c, x.p || x.id, x.p ? x.id : null), 1); out.push(p("First choose where you are going. You can also tap the map."), ...Ek.yerBul(c, (r, d) => nav('gez', c, r, d), S), S.kutu); return [`${ad(c)}: sights`, out]; }
    const kutu = el('div'); out.push(kutu); const ks = !d && M.kids[r] || []; if (ks.length) out.push(h2("Choose a smaller area"), secici(ks, x => nav('gez', c, r, x.id)));
    listele(kutu, c, f, dis("Search in Google Maps", harita("tourist attractions " + f.n + ' ' + ad(c))));
    return [`${f.n}: sights`, out];
  }
  // disari: arama kutusu dışarıda; { kutu, ara, ilk } döner. ilk: yazıyla aynı ya da onunla başlayan tek yeri açar
  function secici(L, f, disari) { const ul = el('ul', { className: 'list' }), uyan = q => L.filter(x => !q || A.sade([x.n, x.e || '', ...x.a || []].join(' ')).includes(A.sade(q))), doldur = q => ul.replaceChildren(...uyan(q).sort((a, b) => a.n.localeCompare(b.n, DIL)).slice(0, 300).map(x => el('li', {}, el('button', { onclick: () => f(x) }, A.bayrak(x), el('span', { textContent: x.n }))))); doldur(''); if (disari) return { kutu: ul, ara: doldur, ilk: q => { const s = A.sade(q), l = L.filter(x => [x.n, x.e || '', ...x.a || []].some(n => A.sade(n) === s)), u = l.length ? l : uyan(q); if (u.length > 1) { ul.firstChild?.querySelector('button').focus(); return true; } if (u[0]) f(u[0]); return !!u[0]; } }; return el('div', {}, L.length > 12 ? el('input', { className: 'field', type: 'search', id: 'q', placeholder: "Search", ariaLabel: "Search places", oninput: e => doldur(e.target.value.trim()) }) : '', ul); }

  // ---- Hava ----
  const HAVA = [[0, '☀️', "Clear"], [2, '⛅', "Partly cloudy"], [3, '☁️', "Overcast"], [48, '🌫️', "Foggy"], [57, '🌦️', "Drizzle"], [67, '🌧️', "Rain"], [77, '🌨️', "Snow"], [82, '🌧️', "Showers"], [86, '🌨️', "Snow showers"], [99, '⛈️', "Thunderstorms"]], hava = k => HAVA.find(x => k <= x[0]) || HAVA[2];
  // Sıcaklık: ABD'de yaşayan için Fahrenhayt
  const isi = c => yurt() === 'US' ? Math.round(c * 9 / 5 + 32) + '°F' : Math.round(c) + '°';
  const havaAl = o => al(`hava-${o.lat.toFixed(1)},${o.lon.toFixed(1)}`, 3, async () => { const r = await getir(`https://api.open-meteo.com/v1/forecast?latitude=${o.lat.toFixed(2)}&longitude=${o.lon.toFixed(2)}&current=temperature_2m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto&forecast_days=7`); return { s: r.current.temperature_2m, k: r.current.weather_code, g: r.daily.time.map((t, i) => [t, r.daily.weather_code[i], r.daily.temperature_2m_max[i], r.daily.temperature_2m_min[i], r.daily.precipitation_probability_max[i]]) }; });
  const giy = g => { const u = g[2]; return (u >= 28 ? "Dress lightly today; take a hat and water." : u >= 20 ? "A T-shirt is enough today; bring a light layer for the evening." : u >= 12 ? "Take a jacket today." : u >= 4 ? "Wear a warm coat today." : "Wear a heavy coat, hat and gloves today.") + (g[4] >= 50 ? "Do not forget your umbrella." : ''); };
  function havaKutu(o, ad) {
    const k = el('div', { className: 'hava' }, p("Loading weather…"));
    havaAl(o)
      .then(({ v, z, eski }) => k.replaceChildren(el('b', {}, Ikon(hava(v.k)[1]), `${ad}: ${isi(v.s)}, ${hava(v.k)[2].toLocaleLowerCase(DIL)}`), el('div', { className: 'gunler' }, ...v.g.map(g => { const e = el('div', { title: hava(g[1])[2] }, el('small', { textContent: new Date(g[0] + 'T12:00').toLocaleDateString(YEREL, { weekday: 'short' }) }), Ikon(hava(g[1])[1]), el('b', { textContent: isi(g[2]).replace('F', '') }), el('small', { textContent: isi(g[3]).replace('F', '') }), el('small', { textContent: g[4] == null ? '' : yuz(g[4]) })); return e; })), p(giy(v.g[0]), 'uyar'), el('p', { className: 'dip' }, eski ? `You are offline. Forecast from ${tarih(z)}. ` : "The percentage is the chance of rain. ", el('a', { href: 'https://open-meteo.com/', target: '_blank', rel: 'noopener', textContent: "Weather: Open-Meteo.com" }))), () => k.replaceChildren(p("Could not load the weather. You need to be online.")));
    return k;
  }

  // ---- Para ----
  const kurlar = () => al('kur', 12, async () => { const r = await getir('https://open.er-api.com/v6/latest/TRY'); if (r.result !== 'success') throw Error('kur'); return { t: r.time_last_update_unix * 1000, r: r.rates }; });
  // Para kuruşluysa iki hane yazılır (23,50 TL), tam sayıysa kuruş yazılmaz
  const say = (n, k) => { const h = Math.abs(n) >= 100 ? 0 : 2; return n.toLocaleString(YEREL, { maximumFractionDigits: h, minimumFractionDigits: h && /^(TL|[A-Z]{3})$/.test(k) && Math.round(n * 100) % 100 ? 2 : 0 }) + ' ' + k; }, sayi = s => { s = String(s).trim().replace(/\s/g, ''); if (/,\d{1,2}$/.test(s) || /^\d{1,3}(\.\d{3})+(,\d+)?$/.test(s)) s = s.replace(/\./g, '').replace(',', '.'); else s = s.replace(/,/g, ''); const n = parseFloat(s); return isFinite(n) ? n : 0; };
  // Cep tablosu: 5, 10, 20 … 1.000 katları. Paranın küçüklüğüne göre 10'un katıyla büyür (yen 500 ile, dinar 0,5 ile başlar)
  const cepSatir = (r, k) => { const u = r[k] / (r.EUR || r[k]), c = u >= .5 && u <= 12 ? 0 : Math.floor(Math.log10(u / 1.5)); return [5, 10, 20, 50, 100, 200, 500, 1000].map(x => c < 0 ? x / 10 ** -c : x * 10 ** c); };
  function cevirici(kod, kisaca) {
    const k = el('div', { className: 'para' }, p("Loading rates…"));
    kurlar().then(({ v, z }) => {
      const hep = Object.keys(v.r), gp = gezilerim().flatMap(x => [x.c, ...Durak.ulkeler(x)]).map(c => B[c]?.p[0]).find(x => x && x !== birim()), sp = oku('para', []), kd = [kod, gp, sp[1] && sp[0], B[hedef(c => B[c].p[0] !== birim())]?.p[0], 'EUR'].find(x => x && v.r[x]), sec = d => { const s = el('select', { className: 'field', ariaLabel: "Currency" }, ...hep.map(x => el('option', { value: x, textContent: x + ' · ' + nesne('currency', x) }))); s.value = d; return s; };
      const a = sec(v.r[kd] ? kd : 'EUR'), b = sec(kd === birim() ? (birim() === 'USD' ? 'EUR' : 'USD') : v.r[birim()] ? birim() : 'USD'), m = el('input', { className: 'field', inputMode: 'decimal', value: '100', ariaLabel: "Amount" }), s = el('output', {}), t = el('div', { className: 'hizli' }), eski = Math.floor((Date.now() - (v.t || z)) / 864e5);
      const hes = () => { const o = v.r[b.value] / v.r[a.value], n = sayi(m.value); s.textContent = say(n * o, kisa(b.value)); t.replaceChildren(...cepSatir(v.r, a.value).map(x => { return el('div', {}, el('span', { textContent: say(x, kisa(a.value)) }), el('b', { textContent: say(x * o, kisa(b.value)) })); })); }, sec1 = () => { hes(); if (!kod) yaz('para', [a.value, 1]); };
      m.oninput = b.onchange = hes; a.onchange = sec1; hes();
      k.replaceChildren(el('div', { className: 'row' }, m, a), el('div', { className: 'row' }, s, b), btn("⇅ Swap", () => { const x = a.value; a.value = b.value; b.value = x; hes(); }), kisaca ? el('details', { className: 'acilir' }, el('summary', { textContent: "What is this in my money?" }), t) : el('div', {}, h2("What is this in my money?"), t), eski > 7 ? p(`This rate is ${Cog(eski, "day", "days")} old. It updates when you go online.`, 'uyar') : '', el('p', { className: 'dip' }, `Rate of ${tarih(v.t || z)}. Cards and exchange offices use slightly different rates. `, el('a', { href: 'https://www.exchangerate-api.com', target: '_blank', rel: 'noopener', textContent: 'Rates By Exchange Rate API' })));
    }, () => k.replaceChildren(p("Could not load the rates. Once you have been online, the last rate is kept on the phone."), btn("Try again", () => k.replaceWith(cevirici(kod, kisaca)))));
    return k;
  }

  // ---- İnternet: turist eSIM fiyatları (bilgi.json n: [ortanca, en ucuz, en pahalı, satıcı sayısı], 5 GB / 30 gün, dolar) ----
  function internet(c) {
    const n = B[c]?.n, evim = c === yurt(), out = [], kutu = el('div', { className: 'hava toplam' }), kars = el('p', { className: 'uyar' }); let kur = sakli('kur')?.v.r; kars.setAttribute('role', 'status');
    const dolar = x => '$' + x.toLocaleString(YEREL, { minimumFractionDigits: x % 1 ? 2 : 0, maximumFractionDigits: 2 }), pb = birim(), TL = kisa(pb), tl = x => cev(x, 'USD', pb, kur);
    if (n) {
      out.push(kutu);
      const gunluk = el('input', { className: 'field', inputMode: 'decimal', placeholder: pb === 'TRY' ? "For example 500" : "For example 10" }), gun = el('input', { className: 'field', type: 'number', inputMode: 'numeric', min: 1, max: 30, value: 7 });
      const ciz = () => {
        kutu.replaceChildren(el('small', { textContent: "5 GB eSIM for 30 days, typical price" }), el('b', { className: 'buyuk', textContent: tl(n[0]) && pb !== 'USD' ? "About " + say(tl(n[0]) > 100 ? Math.round(tl(n[0]) / 5) * 5 : tl(n[0]), TL) : dolar(n[0]) }), p(`${tl(n[0]) && pb !== 'USD' ? dolar(n[0]) + '. ' : ''}Of ${n[3]} sellers, the cheapest is ${dolar(n[1])} and the most expensive ${dolar(n[2])}.`), p(n[2] > n[1] * 3 ? "Prices for the same plan vary a lot. Compare a few sellers before you buy." : "If you see a price above this range, try another seller.", 'uyar'));
        const g = sayi(gunluk.value), t = Math.min(30, Math.max(1, Math.round(+gun.value) || 1)), a = g * t, e = tl(n[0]);
        kars.textContent = !g ? '' : !e ? "Go online to load the exchange rate for the comparison." : `For ${Cog(t, "day", "days")} your own operator costs ${say(a, TL)}, an eSIM about ${say(e, TL)}. ` + (Math.abs(a - e) < e * .1 ? "Almost the same." : a > e ? `The eSIM is ${say(a - e, TL)} cheaper.` : `Your operator's plan is ${say(e - a, TL)} cheaper.`);
      };
      gunluk.oninput = gun.oninput = ciz; ciz(); kurlar().then(({ v }) => { kur = v.r; ciz(); }, () => {});
      out.push(h2("Compare with your own operator"), el('div', { className: 'row esit' }, el('label', { textContent: `Roaming cost per day (${TL})` }, gunluk), el('label', { textContent: "How many days?" }, gun)), kars, p("Check the daily roaming price, and whether it works in that country, in your operator's app.", 'dip'));
    } else out.push(p(`No compared eSIM price found for ${ad(c)}. Ask your operator about roaming before you go.`));
    out.push(h2("Which one suits me?"), el('ul', { className: 'soru' }, ...[['eSIM', "Bought online and installed with a QR code. Install it before you leave and turn it on when you arrive. Your phone must support eSIM and must not be locked to an operator. Most give data only, no calls."], ["Local SIM card", "Bought in a shop when you arrive. Many countries ask for your passport. Prices vary by country and are not compared here."], ["Your own SIM", "The easiest, and you keep your number. Turn on a roaming plan before you leave; using data without one can be expensive."]].map(([a, b]) => el('li', {}, el('div', {}, el('b', { textContent: a })), p(b)))));
    out.push(h2("Before you go"), p("Dial *#06# on your phone: if you see an EID, it most likely supports eSIM. Turn off data roaming on your own SIM to avoid surprise charges."), btn("🗺️ Download the map at home too", () => nav('cevrimdisi')));
    if (n) out.push(el('p', { className: 'dip' }, "Prices were collected between 25 October and 24 November 2026; taxes and discount codes may change them. Source: ", el('a', { href: 'https://cellesim.com/en/tourist-esim-price-index-2026', target: '_blank', rel: 'noopener', textContent: 'Cellesim Research, CC BY 4.0' }), ". Only the figures are used; we do not recommend any seller."));
    return [`${ad(c)}: internet`, out];
  }

  // ---- Havalimanından şehre (havalimani.js) ----
  function varis(c) {
    const { l: L, not: uzakNot } = Durak.havaSira(c, Havalimani.l[c] || []), dk = Durak.ulkede(c), ev = birim(), iki = x => { const [a, b] = Array.isArray(x) ? x : x.split('|'); return DIL === 'en' ? b || a : a; }, out = [], ucret = []; let kur = sakli('kur')?.v.r; if (uzakNot) out.push(p(uzakNot, 'uyar'));
    const aralik = ([a, b], k) => a === b ? say(a, k) : say(a, '').trim() + '-' + say(b, k);
    for (const h of L) {
      const f = y => y[6] && bugun() >= y[6][0] ? [y[6][1], y[6][1]] : Array.isArray(y[3]) ? y[3] : null, ucuz = h.y.some(y => y[3] === 0 || h.n && !f(y) && y[0] !== '🚕') ? -1 : Math.min(...h.y.filter(f).map(y => f(y)[0]));
      out.push(h2(iki(h.a)), el('ul', { className: 'soru varis' }, ...h.y.map(y => {
        const u = f(y), t = y[4], e = el('i', {}); if (u && h.p !== ev) ucret.push(() => { const a = cev(u[0], h.p, ev, kur), b = cev(u[1], h.p, ev, kur); e.textContent = a ? ' ≈ ' + aralik(a === b ? [a, a] : [a, b], kisa(ev)) : ''; });
        return el('li', {}, el('div', {}, el('b', {}, Ikon(y[0]), iki(y[1])), u && u[0] === ucuz && h.y.length > 1 ? el('em', { className: 'rozet var', textContent: "Cheapest" }) : ''), el('p', { className: 'fiyat' }, el('b', { textContent: u ? aralik(u, kisa(h.p)) : y[3] === 0 ? "Free" : y[3] === 's' ? "Fixed fare" : y[0] === '🚕' && !h.n ? "Metered" : "Price unknown" }), e), p([iki(y[2]), t && (t[0] === t[1] ? `about ${Cog(t[0], "minute", "minutes")}` : `${t[0]}-${Cog(t[1], "minute", "minutes")}`)].filter(Boolean).join(' · ')), y[5] ? p(iki(y[5])) : '', y[6] && bugun() < y[6][0] ? p(`From ${tarih(y[6][0] + 'T12:00')}: ${say(y[6][1], h.p)}.`, 'uyar') : '');
      })), el('p', { className: 'dip' }, "Source: ", ...h.k.flatMap(([n, u, o], i) => [i ? ', ' : '', el('a', { href: u, target: '_blank', rel: 'noopener', textContent: n }), o ? " (official)" : ''])));
    }
    if (L.length) { const ciz = () => ucret.forEach(x => x()); ciz(); kurlar().then(({ v }) => { kur = v.r; ciz(); }, () => {}); out.push(p(`Prices checked on ${tarih(Havalimani.bakildi + 'T12:00')} ${Havalimani.bakildi.slice(0, 4)}, per person, one way; taxis per car. Check again before you travel.`, 'dip')); }
    else out.push(p(`No airport researched yet for ${ad(c)}. The button below opens public transport routes on the map.`));
    out.push(dis("Show the route on the map", `https://www.google.com/maps/dir/?api=1&origin=${enc((L.length ? '' : 'airport ' ) + (L[0]?.a[1] || en(c)))}&destination=${enc(Durak.otel(c).adres || (dk?.lat != null ? dk.lat + ',' + dk.lon : B[c]?.b || en(c)))}&travelmode=transit`));
    out.push(h2("Avoid being overcharged"), el('ul', { className: 'soru' }, ...[["Use the taxi rank", "Do not go with someone who approaches you offering a taxi. Walk to the signed official rank."], ["Settle the price first", "If there is a fixed fare, have the driver confirm it. If not, see that the meter is on."], ["Have the address ready", "Show the driver the My hotel screen instead of trying to pronounce it."]].map(([a, b]) => el('li', {}, el('div', {}, el('b', { textContent: a })), p(b)))), btn("🛏️ Open My hotel", () => nav('otelim', c)), Yeni.EK.varis(c));
    return [`${ad(c)}: airport to city`, out];
  }

  // ---- Başım dertte (dert.js) ----
  const elci = c => c === yurt() ? null : Temsil.varMi(c) ? btn("Find my embassy", () => nav('temsil', c), 'mini') : dis(`Find the ${ad(yurt())} embassy`, harita(`embassy consulate of ${en(yurt())} in ${en(c)}`), 'mini');
  // Yurt dışından aranan 7/24 konsolosluk hatları. GB: gov.uk/guidance/in-hospital-abroad, bakıldı 27.12.2026
  const KONS = { TR: ['+90 312 292 29 29', "Turkish consular call centre, 24/7"], GB: ['+44 20 7008 5000', "UK Foreign Office (FCDO), 24/7"] };
  function dert(c, k) {
    const iki = x => { const [a, b] = Array.isArray(x) ? x : x.split('|'); return DIL === 'en' ? b || a : a; }, K = Dert.KONU.find(x => x.id === k), ev = yurt(), out = [];
    if (K) {
      if (K.ara) {
        const N = new Map(); for (const i of K.ara) for (const n of (B[c]?.a?.[i] || '').split('/').filter(Boolean)) N.set(n, N.has(n) ? "Call police or ambulance" : i ? "Call an ambulance" : "Call the police");
        const kons = K.a.some(x => x.elci) && ev !== c && (KONS[ev] || Evrak.hat(ev)?.slice(0, 2)); if (N.size || kons) out.push(...[[...N].map(([n, t]) => tel(n, t)), kons ? [tel(...kons)] : []].filter(x => x.length).map(x => el('div', { className: 'teller' }, ...x)));
        if (!N.size) out.push(p("No emergency number found for this area. Ask your hotel when you arrive.", 'uyar')); else if (B[c].f) out.push(p("Sources disagree for this country. Ask your hotel for the right numbers when you arrive.", 'uyar'));
      }
      if (K.hesap) out.push(...tazminat(c));
      out.push(el('ol', { className: 'adim' }, ...K.a.map(x => { const l = [...(x.l || []).map(y => y.git ? btn(iki(y.t), () => nav(...y.git, c), 'mini') : dis(iki(y[0]), y[1], 'mini')), ...(x.tel || []).map(([n, t]) => el('a', { href: 'tel:' + n.replace(/[^\d+]/g, ''), className: 'mini', textContent: `${t}: ${n}` })), x.elci && elci(c)].filter(Boolean); return el('li', {}, el('b', { textContent: iki(x.t) }), p(iki(typeof x.n === 'function' ? x.n(c, ev) : x.n)), l.length ? el('div', { className: 'dugme' }, ...l) : ''); })));
      out.push(el('p', { className: 'dip' }, "Source: ", ...K.k.flatMap(([n, u], i) => [i ? ', ' : '', el('a', { href: u, target: '_blank', rel: 'noopener', textContent: iki(n) })]), `. Checked on ${tarih(Dert.bakildi + 'T12:00')} ${Dert.bakildi.slice(0, 4)}.`));
      return [iki(K.t), out];
    }
    out.push(...acil(c)); if (Temsil.varMi(c)) out.push(btn("Find my embassy", () => nav('temsil', c), 'soft')); out.push(Saglam.EK.dert(c));
    const dil = dilOf(c).find(x => Kalip.d[x]) || 'en', yer = el('p', { className: 'uyar' }), yd = el('div', { className: 'dugme duz' }); yer.setAttribute('role', 'status');
    if (dil !== DIL) out.push(h2("Ask for help"), p("Tap and the phone says it out loud."), el('ul', { className: 'kalip' }, ...[9, 10, 11].map(i => { const [y, o] = Kalip.oku(dil, i); return el('li', {}, el('button', { onclick: () => ses(y, dil) }, el('small', { textContent: Kalip.tr[i] }), el('b', { textContent: y, lang: dil, dir: 'auto' }), o ? el('i', { textContent: o }) : '')); })));
    out.push(h2("Where am I?"), btn("📍 Show my location", async () => { yer.textContent = "Finding your location…"; yd.replaceChildren(); try { const q = await konum(), s = `${q.lat.toFixed(5)}, ${q.lon.toFixed(5)}`, u = `https://maps.google.com/?q=${q.lat.toFixed(5)},${q.lon.toFixed(5)}`; yer.textContent = s; yd.replaceChildren(el('a', { className: 'mini', href: 'sms:?&body=' + enc(`I need help. My location: ${u}`), textContent: "Text it to someone" }), dis("Open on the map", u, 'mini'), p("If you cannot give an address on the phone, read out these two numbers.", 'dip')); } catch { yer.textContent = "Could not get your location. Allow location access and try again."; } }), yer, yd);
    out.push(h2("What happened?"), el('div', { className: 'kare' }, ...Dert.KONU.map(x => el('button', { onclick: () => nav('dert', c, x.id) }, Ikon(x.i), iki(x.t)))));
    const Y = oku('yardim', {}), al = (k, t, y, ek = {}) => el('label', { textContent: t }, el('input', { className: 'field', value: Y[k] || '', placeholder: y, maxLength: 160, dir: 'auto', ...ek, onchange: e => { const h = oku('yardim', {}); h[k] = e.target.value.trim(); if (!yaz('yardim', h)) A.say("Could not save. Your phone may be out of storage."); A.side(); } }));
    out.push(h2("My help card"), p("Fill it in now so you do not have to search later. It opens offline."), Y.sig || Y.yak ? el('div', { className: 'teller' }, ...[[Y.sig, "My insurer"], [Y.yak, "My contact"]].filter(x => x[0]).map(([n, t]) => tel(n, t))) : '', el('div', { className: 'form' }, al('sig', "Insurer's phone", '+', { type: 'tel' }), al('pol', "Policy number", ''), al('yak', "Person to call", '+', { type: 'tel' }), al('sag', "Blood type, allergies, medicines", '')), p("It stays on this phone only. It goes into a backup only if you tick it.", 'dip'), Yeni.EK.dert(c));
    return [`${ad(c)}: I need help`, out];
  }
  function tazminat(c) {
    const sec = (l, o, v) => { const s = el('select', { className: 'field', onchange: hes }, el('option', { value: '', textContent: "Choose" }), ...o.map(([k, t]) => el('option', { value: k, textContent: t }))); s.value = v || ''; return [s, el('label', { textContent: l }, s)]; }, Y = [['AB', "EU country"], ['TR', "Türkiye"], ['GB', "United Kingdom"], ['X', "Another country"]], s = el('div', { className: 'hava toplam' }); s.setAttribute('role', 'status');
    function hes() {
      if ([K, V, M, O, S].some(x => !x[0].value)) return s.replaceChildren(p("Answer all the questions to see how much you may be owed."));
      const r = Dert.ucus(K[0].value, V[0].value, S[0].value, +M[0].value, O[0].value), kural = { AB: "EU rule", TR: "Turkish rule", GB: "UK rule" };
      s.replaceChildren(...r ? [el('small', { textContent: kural[r.kural] }), el('b', { className: 'buyuk', textContent: `${say(r.tutar, r.para)} per person` }), p(O[0].value === 'i' ? "If you were told less than 14 days ahead. It may be halved or not due if they offered another flight at a similar time." : r.kural === 'TR' ? "If the delay was technical or operational. It is paid in Turkish lira." : r.yarim ? "Unless the cause was extraordinary. It may be halved for a delay of 3-4 hours." : "Unless the cause was extraordinary.")] : [el('b', { className: 'buyuk', textContent: "Not covered by these three rules" }), p("That country may have its own rule. Check with the airline and your ticket terms.")]);
      if (r) s.append(Aile.dilekceDugme({ k: K[0].value, v: V[0].value, m: M[0].value, o: O[0].value, s: S[0].value }, c));
    }
    const K = sec("Where did it leave from?", Y, !Geo.by[c] ? '' : c === 'TR' || c === 'GB' ? c : Kural.ab(c) ? 'AB' : 'X'), V = sec("Where was it going?", Y), M = sec("How long is the flight?", [['0', "Up to 1,500 km (Istanbul-Vienna)"], ['1', "1,500-3,500 km (Istanbul-London)"], ['2', "Over 3,500 km (Istanbul-Tokyo)"]]), O = sec("What happened?", [['3', "Arrived 3-4 hours late"], ['4', "Arrived over 4 hours late"], ['i', "Flight was cancelled"]]), S = sec("Where is the airline from?", [['2', "Turkish (such as Turkish Airlines)"], ['1', "EU or UK (such as Lufthansa)"], ['0', "Other (such as Emirates)"]]); hes();
    return [h2("How much can I claim?"), Aile.tazminatBilet({ k: K[0], v: V[0], m: M[0], s: S[0] }, hes), el('div', { className: 'row esit' }, K[1], V[1]), el('div', { className: 'form' }, M[1], O[1], S[1]), s, p("There is no compensation below 3 hours. This is a guide only; the airline or a court decides.", 'dip'), h2("What should I do?")];
  }

  // ---- Yola çıkmadan (hazirlik.js): tarihler ve işaretler yalnız telefonda durur ----
  const vizeYolu = c => yurt() === 'TR' ? ["Visa rules for Turkish citizens (Turkish Foreign Ministry)", 'https://www.mfa.gov.tr/turk-vatandaslarinin-tabi-oldugu-vize-uygulamalari.tr.mfa'] : c === 'TR' ? ["Entry and visa rules for Türkiye (official)", 'https://mfa.gov.tr/visa-information-for-foreigners.en.mfa'] : ["Search entry and visa rules", `https://www.google.com/search?q=${enc(`${en(c)} entry visa requirements for ${en(yurt())} citizens official government`)}`];
  let hazAc = {}; // açık kutular, ekran tazelenince kapanmasın
  const SIRA = 'vize harc net otel form vjw ilac sigorta banka kopya yol priz'.split(' '); // yarın gidiyorsan önem sırası
  function hazir(c) {
    const ev = yurt(); if (c === ev) return [`${ad(c)}: before you go`, [p("This is set as your home country. The list is for trips abroad."), btn("Language and country settings", () => nav('ayar'))]];
    const iki = x => x[DIL === 'en' ? 1 : 0], ac = x => typeof x === 'function' ? x(c, ev) : x, { H, x: gz, ok } = hazirOku(c), yen = f => { f(H); if (!yaz('hazir', H)) A.say("Could not save. Your phone may be out of storage."); A.side(); }, gun = s => new Date(s + 'T12:00').toLocaleDateString(YEREL, { day: 'numeric', month: 'long', year: 'numeric' });
    const eski = H.t[c]?.[0] >= bugun() || H.t[c]?.[1] >= bugun() ? H.t[c] : null, cokU = gz && Durak.ulkeler(gz).length > 1, [a, z] = cokU ? Durak.sure(gz, c) : gz?.a ? [gz.a, gz.z || ''] : eski || ['', ''], out = [], isler = hazirIs(c), kal = a ? gunFark(bugun(), a) : 99, yazT = (a, z) => { const h = tarihHata(a) || tarihHata(z, a); if (h) return A.say(h); if (gz) degis(gz.id, y => Durak.geziTarih(y, a, z)); H.t[c] = [a, z]; }, n = isler.filter(x => ok[x.id]).length;
    const tar = (l, v, f, min) => el('label', { textContent: l }, el('input', { className: 'field', type: 'date', value: v, min: min || '', onchange: e => yen(() => f(e.target.value)) })), kutu = (k, t, l) => el('details', { className: 'acilir', open: !!hazAc[k + c], ontoggle: e => { hazAc[k + c] = e.target.open; } }, el('summary', { textContent: t }), ...l), link = (t, u) => dis(t, u, 'mini');
    if (cokU) out.push(Durak.hazirSec(gz, c, hazirSay));
    out.push(p(n === isler.length ? "All done, have a good trip!" : `${n} of ${isler.length} done.`), el('progress', { max: isler.length, value: n, ariaLabel: "Preparation" }));
    const pk = [], sk = []; pk.push(cokU ? el('div', {}, p(a ? `Days counted for this country: ${gun(a)} to ${gun(z || a)}.` : "Choose the dates in the plan."), btn("Change the dates in the plan", () => nav('plan', gz.id), 'mini')) : el('div', { className: 'row esit' }, tar("Departure", a, v => yazT(v, z && z < v ? v : z)), tar("Return", z, v => yazT(a, v), a)), el('div', { className: 'row esit' }, tar("Passport expiry date", H.pas, v => H.pas = v)));
    const q = Hazirlik.pasaport(c, ev, H.pas, a, z), k = Hazirlik.pas(c, ev);
    if (a && z && z < a) pk.push(p("The return date is before the departure date.", 'uyar')); else if (q) pk.push(p({ bitik: "Your passport expires before the trip ends. You need to renew it first.", kisa: `Not enough. Your passport must be valid until at least ${gun(q.en)}, so renew it.`, sinir: "Less than 6 months remain after your return. Many countries want 6 months, so check the official site for this one.", iyi: k ? "Good, it meets the validity rule." : "It looks valid long enough." }[q.d], 'uyar' + (q.d === 'iyi' ? ' iyi' : '')));
    if (k) pk.push(el('p', {}, iki(k.n) + ' ', el('a', { href: k.u, target: '_blank', rel: 'noopener', textContent: "Source" })));
    const ai = Aile.pasaportlar(c, a, z, q); pk.push(...ai.l); // aile
    pk.push(p("The dates stay on this phone only.", 'dip'));
    out.push(kutu('p', ai.bas || `Is your passport valid long enough? ${!q || z < a ? "Add the dates." : { bitik: "Renew it.", kisa: "Not enough.", sinir: "Check it.", iyi: "Yes." }[q.d]}`, pk));
    if (Hazirlik.sch(c, ev)) {
      sk.push(p("You can stay at most 90 days in the Schengen countries in any 180 days. If your visa shows fewer days, that counts."));
      const SG = cokU ? Durak.schengen(gz) : [], G = a && z && z >= a && (SG.length ? Hazirlik.gunler([...H.kal, ...SG.slice(0, -1)], ...SG.at(-1)) : Hazirlik.gunler(H.kal, a, z)); if (cokU && Durak.ulkeler(gz).filter(q => Hazirlik.sch(q)).length > 1) sk.push(p(`Countries counted together on this trip: ${Durak.ulkeler(gz).filter(q => Hazirlik.sch(q)).map(ad).join(', ')}.`));
      sk.push(p(!G ? "Enter your departure and return dates above to calculate." : G.asan ? `Over the limit: ${gun(G.asan)} would be your 91st day.` : `On your return day you will have ${Cog(G.son, "day", "days")} in the last 180. That leaves ${Cog(90 - G.en, "day", "days")}.`, 'uyar' + (G && !G.asan ? ' iyi' : '')));
      H.kal.forEach(([x, y], i) => sk.push(el('div', { className: 'is kisa' }, el('span', { textContent: `${gun(x)} - ${gun(y)}` }), sil(() => yen(() => H.kal.splice(i, 1))))));
      const g1 = el('input', { className: 'field', type: 'date', required: true }), g2 = el('input', { className: 'field', type: 'date', required: true }); g1.onchange = () => g2.min = g1.value;
      sk.push(p("Add any other Schengen stays in the last 180 days:"), el('form', { onsubmit: e => { e.preventDefault(); if (g1.value && g2.value >= g1.value) yen(() => H.kal.push([g1.value, g2.value])); } }, el('div', { className: 'row esit' }, el('label', { textContent: "Entry" }, g1), el('label', { textContent: "Exit" }, g2)), el('button', { className: 'soft', textContent: "Add stay" })), el('p', { className: 'dip' }, "Check the result in the ", el('a', { href: 'https://home-affairs.ec.europa.eu/policies/schengen/schengen-visas/short-stay-calculator_en', target: '_blank', rel: 'noopener', textContent: "official calculator" }), " too before you go."));
      out.push(kutu('s', `90-day limit in Europe (Schengen). ${!G ? "Work it out." : G.asan ? "You are over." : "Fine."}`, sk));
    }
    // Az gün kaldıysa süresi gelen işler tek başlıkta öne geçer
    const G3 = ["At least a month before", "A week before", "The last three days"].map((b, g) => [b, isler.filter(x => x.g === g)]), gel = kal <= 3 ? 3 : 2, no = x => (SIRA.indexOf(x.id) + 1 || 99);
    const gr = kal <= 1 ? [["Do today", [...isler].sort((x, y) => no(x) - no(y))]] : kal <= 7 ? [["Do now", G3.slice(0, gel).flatMap(x => x[1]).sort((x, y) => no(x) - no(y))], ...G3.slice(gel)] : G3;
    gr.forEach(([b, l0]) => out.push(h2(b), el('ul', { className: 'soru yap' }, ...l0.map(x => {
      const t = x.priz ? (B[c]?.e && B[ev]?.e ? `${ad(c)}: type ${B[c].e[0].split('').join(', ')}, ${B[c].e[1]} V. ${fis(B[c].e, B[ev].e)}.` : "The plug type here is unknown.") : iki(ac(x.n)), l = [], u = x.u?.(c, ev), iz = x.id === 'vize' && Hazirlik.IZIN(c);
      if (x.id === 'vize') l.push(link(...vizeYolu(c)), Evrak.vizeDugme(c)); if (iz?.[1]) l.push(link(iki(iz[1][0]), iz[1][1])); if (u) l.push(link(iki(u[0]), u[1])); l.push(...Yeni.EK.hazir(x.id, c)); if (x.git) l.push(btn(iki(x.git[1]), () => nav(x.git[0], c), 'mini'));
      return el('li', { className: ok[x.id] ? 'ok' : '' }, el('label', {}, el('input', { type: 'checkbox', checked: !!ok[x.id], onchange: () => { const v = ok[x.id] ? 0 : 1; hazirYaz(c, x.id, v); ortak('h', x.id, v, c); A.side(); } }), el('b', { textContent: iki(x.t) })), p(t), iz ? p(iki(iz[0])) : '', l.length ? el('div', { className: 'dugme' }, ...l) : '');
    }))));
    const Y = Hazirlik.YASAK(c, ev); if (Y.length) out.push(h2("Do not take with you"), el('ul', { className: 'soru' }, ...Y.map(([b, t, u]) => el('li', {}, el('div', {}, el('b', { textContent: iki(b) })), el('p', {}, iki(t) + ' ', el('a', { href: u, target: '_blank', rel: 'noopener', textContent: "Source" }))))));
    out.push(p(`Rules checked on ${tarih(Hazirlik.bakildi + 'T12:00')} ${Hazirlik.bakildi.slice(0, 4)}. GOV.UK pages are written for British passports; yours may differ.`, 'dip'));
    return [`${ad(c)}: before you go`, out];
  }

  // ---- Kandırılma: bahşiş, kart, su, sık oyunlar (dikkat.js) ----
  function dikkat(c) {
    const d = Dikkat.l[c], out = [], iki = x => { const [a, b] = Array.isArray(x) ? x : x.split('|'); return DIL === 'en' ? b || a : a; }, kutu = (a, b, n) => el('div', { className: 'sat' }, el('small', { textContent: a }), el('b', { textContent: b }), n ? el('i', { textContent: n }) : '');
    const para = kisa(B[c]?.p[0] || 'EUR'), y = d && Array.isArray(d.b) ? d.b : null, yuzde = y && (y[0] === y[1] ? `${say(y[0], '').trim()}%` : `${say(y[0], '').trim()}-${say(y[1], '').trim()}%`);
    if (d) {
      out.push(el('div', { className: 'sats tek' }, kutu("Restaurant tip", yuzde || (d.b === 0 ? "Not expected" : d.b === null ? "Included in the bill" : "No information found"), d.bn && iki(d.bn)), kutu("Card or cash?", ['', "Carry cash", "Card, plus some cash", "Card is enough"][d.k] || "No information found", d.kn && iki(d.kn)), kutu("Tap water", ["Do not drink it, buy bottled", "Drinkable", "Depends on the place"][d.s] || "No information found", d.sn && iki(d.sn))));
      if (y) {
        const h = el('input', { className: 'field', inputMode: 'decimal', placeholder: '0' }), ki = el('input', { className: 'field', type: 'number', inputMode: 'numeric', min: 1, max: 30, value: 1 }), s = el('p', { className: 'uyar' }); s.setAttribute('role', 'status');
        const hes = () => { const t = sayi(h.value), n = Math.min(30, Math.max(1, Math.round(+ki.value) || 1)); s.replaceChildren(...!t ? [] : [...new Set(y)].map(q => el('span', { className: 'blok', textContent: `${say(q, '').trim()}%: tip ${say(t * q / 100, para)}, total ${say(t * (1 + q / 100), para)}` + (n > 1 ? `, ${say(t * (1 + q / 100) / n, para)} each` : '') }))); }; h.oninput = ki.oninput = hes;
        out.push(h2("Work out the tip"), el('div', { className: 'row esit' }, el('label', { textContent: `Bill (${para})` }, h), el('label', { textContent: "How many people?" }, ki)), s);
      }
      out.push(h2("Common tricks here"), el('ul', { className: 'soru' }, ...d.o.map(([a, b]) => el('li', {}, el('div', {}, el('b', { textContent: iki(a) })), p(iki(b))))));
    } else out.push(p(`Nothing researched yet for ${ad(c)}. The rules below work everywhere.`));
    out.push(h2("Works everywhere"), el('ul', { className: 'soru' }, ...[["See the price first", "No price shown, no deal. Type the price you were told on your phone and show it to the seller."], ["Read the bill line by line", "If there is something you did not order, have it removed before you pay."], ["Never hand over your wallet", "Not even to the police. If in doubt, offer to go to the police station together."], ["Keep your card in sight", "Have the card machine brought to you, and read the amount and currency on the screen."]].map(([a, b]) => el('li', {}, el('div', {}, el('b', { textContent: a })), p(b)))), btn("🏧 Cash and ATM rules", () => nav('nakit', c)));
    if (d) { const k = [...d.g ? [['GOV.UK', 'https://www.gov.uk/foreign-travel-advice/' + d.g]] : [], ...d.ek || [], ...d.gn ? d.gn.map(i => Dikkat.genel[i]) : Dikkat.genel]; out.push(el('p', { className: 'dip' }, "Source: ", ...k.flatMap(([n, u], i) => [i ? ', ' : '', el('a', { href: u, target: '_blank', rel: 'noopener', textContent: iki(n) })]), `. Checked on ${tarih(Dikkat.bakildi + 'T12:00')} ${Dikkat.bakildi.slice(0, 4)}.`)); }
    return [`${ad(c)}: tips and rip-offs`, out];
  }

  // ---- Otelim: şoföre gösterilecek kart ----
  function otelim(c, k) {
    const key = Durak.otelKey(c, k), sehir = Durak.otelSehir(key), o = oku('otel', {})[key] || {}, out = [], dil = dilOf(c).find(x => Kalip.d[x]) || 'en', [cumle, okunus] = Kalip.oku(dil, 17), kaydet = f => { const h = oku('otel', {}); f(h[key] ||= {}); if (!yaz('otel', h)) A.say("Could not save. Your phone may be out of storage."); };
    // Yazarken ekran yeniden çizilmez, yalnız kart tazelenir; kart üstte belirince yazılan kutu yerinden kaymasın
    const kart = el('div'), iptal = el('div'), sil2 = btn("Delete the hotel", () => { if (!sil2.dataset.e) { sil2.dataset.e = 1; sil2.textContent = "Are you sure? Yes, delete"; return; } const h = oku('otel', {}); delete h[key]; yaz('otel', h); A.side(); }), sec = Durak.otelSec(c, k);
    const ciz = () => {
      const o = oku('otel', {})[key] || {}, once = kart.offsetHeight; sil2.hidden = !(o.ad || o.adres); iptal.replaceChildren(TurEk.iptal(o, o.ad || "Hotel", 'otelim-' + key));
      kart.replaceChildren(...o.adres || o.ad ? [el('div', { className: 'otelkart' }, el('small', { textContent: "Show the driver" }), el('p', { textContent: cumle, lang: dil, dir: 'auto' }), o.ad ? el('b', { textContent: o.ad, dir: 'auto' }) : '', o.adres ? el('strong', { textContent: o.adres, dir: 'auto' }) : '', o.tel ? el('span', { textContent: o.tel }) : ''), okunus ? p(`Say: ${okunus}`, 'dip') : '',
        btn("Read the sentence aloud", () => ses(cumle, dil), 'main'), el('div', { className: 'two' }, dis("📍 Directions", o.lat != null ? yol(o) : harita([o.ad, o.adres].filter(Boolean).join(' '))), o.tel ? el('a', { className: 'soft dis', href: 'tel:' + o.tel.replace(/[^\d+]/g, ''), textContent: "Call the hotel" }) : ''), Yeni.EK.otelim(key)] : [p("Enter your hotel address once. Show this screen to the taxi driver; it works offline.")]);
      const P = document.getElementById('panel'), f = kart.offsetHeight - once; if (once && f) { P.style.overflowAnchor = 'none'; P.scrollTop += f; P.style.overflowAnchor = ''; }
    }; ciz(); if (sec) out.push(sec); out.push(kart);
    const al = (k, t, y, ek = {}) => el('label', { textContent: t }, el(k === 'adres' ? 'textarea' : 'input', { className: 'field', value: o[k] || '', placeholder: y, dir: 'auto', ...ek, oninput: e => { const v = e.target.value.trim(); kaydet(h => { if (!/^(tel|ip)$/.test(k) && v !== (h[k] || '')) { delete h.lat; delete h.lon; durum.textContent = ''; } h[k] = v; }); }, onchange: ciz }));
    const durum = el('p', { className: 'dip', textContent: o.lat != null ? "Its place on the map is saved." : '' }); durum.setAttribute('role', 'status');
    out.push(h2(sehir ? `Your hotel: ${sehir}` : "Your hotel"), al('ad', "Hotel name", "As on your booking", { maxLength: 120 }), al('adres', "Address, in the local script", "Copy it from your booking or a map", { rows: 3, maxLength: 300 }), al('tel', "Phone", '+', { type: 'tel', maxLength: 40 }), al('ip', "Last day for free cancellation", '', { type: 'date' }), iptal);
    out.push(p("In places such as Japan, China or Arab countries the driver may not read an address in Latin letters. Paste the address in local script from your booking messages or a map.", 'dip'));
    out.push(btn("📍 I am at the hotel now, save its place", async () => { durum.textContent = "Finding your location…"; try { const q = await konum(); kaydet(h => { h.lat = q.lat; h.lon = q.lon; }); A.side(); } catch { durum.textContent = "Could not get your location. Allow location access and try again."; } }), durum, p("What you write stays on this phone. The sentence has not been checked by a native speaker.", 'dip'));
    out.push(Gunluk.otelDugme(c, k), sil2);
    return [`${ad(c)}: my hotel`, out];
  }

  // ---- Nakit ve ATM: "kendi paranla öde" teklifinin gerçek bedeli ----
  function nakit(c) {
    const yerel = B[c]?.p[0] || 'EUR', ev = birim(), out = [], sonuc = el('p', { className: 'uyar' }); let kur = sakli('kur')?.v.r; sonuc.setAttribute('role', 'status');
    if (yerel !== ev) {
      out.push(el('div', { className: 'hava toplam' }, el('small', { textContent: "One rule" }), el('b', { className: 'buyuk', textContent: `Always choose ${yerel}` }), p(`If an ATM or card machine offers to charge you in ${ev}, say no. Let your own bank do the conversion.`)));
      const a = el('input', { className: 'field', inputMode: 'decimal', placeholder: '0' }), b = el('input', { className: 'field', inputMode: 'decimal', placeholder: '0' });
      const hes = () => { const x = sayi(a.value), y = sayi(b.value), g = cev(x, yerel, ev, kur); if (!x || !y) return sonuc.textContent = ''; if (!g) return sonuc.textContent = "Go online to load the exchange rate for the comparison."; const f = (y / g - 1) * 100; sonuc.textContent = `At the market rate it would be ${say(g, ev)}. ` + (f > 1 ? `This offer is ${Math.round(f)}% more expensive, so you would pay ${say(y - g, ev)} extra.` : f < -1 ? "The offer looks cheaper than the market rate. Check the amounts again." : "The offer is close to the market rate."); };
      a.oninput = b.oninput = hes; kurlar().then(({ v }) => { kur = v.r; hes(); }, () => {});
      out.push(h2("How expensive is the offer on the screen?"), el('div', { className: 'row esit' }, el('label', { textContent: `Amount to withdraw (${yerel})` }, a), el('label', { textContent: `On the screen (${ev})` }, b)), sonuc);
    } else out.push(p("Your own currency is used here, so there is no exchange cost."));
    out.push(btn("🏧 Show ATMs near me", () => nav('yakin', 'atm'), 'main'), h2("Protect your money"), el('ul', { className: 'soru' }, ...[["Before you go", "Tell your bank you are travelling. Ask whether your card works abroad and what an ATM withdrawal costs."], ["Choosing an ATM", "Use a machine inside or on the wall of a bank branch. If the screen shows a usage fee, cancel and try another bank."], ["Not in small amounts", "If there is a fixed fee per withdrawal, take out enough once instead of a little several times, and leave the rest at the hotel."], ["At an exchange office", "Ask first exactly how much you will get in hand. A \"no commission\" sign does not mean the rate is good."], ["A spare", "Carry a second card and some cash separately from your wallet."]].map(([a, b]) => el('li', {}, el('div', {}, el('b', { textContent: a })), p(b)))));
    out.push(el('p', { className: 'dip' }, "The choice is yours: under Visa rules, ATMs and shops must not choose the conversion for you. ", el('a', { href: 'https://www.visa.com/en-gb/personal/travel/dynamic-currency-conversion.html', target: '_blank', rel: 'noopener', textContent: "Source: Visa" }), ". Your bank's own foreign fee is not included here."));
    return [`${ad(c)}: cash and ATMs`, out];
  }

  // ---- Dil ve ülke ayarı ----
  // Yaşanan ülke ve dil seçicileri; Ayarlar'da ve ilk açılıştaki kartta kullanılır
  function evDil() {
    const s = el('select', { className: 'field', ariaLabel: "Which country do you live in?", onchange: e => { yaz('yurt', e.target.value); A.side(); } }, ...Geo.countries.filter(x => B[x.c]?.p?.length).sort((a, b) => a.n.localeCompare(b.n, DIL)).map(x => el('option', { value: x.c, textContent: x.n }))); s.value = yurt();
    const L = el('div', { className: 'ikili' }); L.setAttribute('role', 'group'); L.setAttribute('aria-label', 'Dil / Language');
    for (const [d, t] of [['tr', 'T\u00fcrk' + '\u00e7e'], ['en', 'English']]) { const b = el('button', { textContent: t, lang: d, onclick: () => { if (d === DIL) return; try { localStorage.setItem('dil', d); } catch {} location.reload(); } }); b.setAttribute('aria-pressed', d === DIL); L.append(b); }
    return [s, L];
  }
  // İlk açılış: önünü kesmeyen küçük bir kart. Tamam'a basınca bir daha çıkmaz
  function merhaba() {
    if (oku('merhaba', 0) || planlar().length) return '';
    const [s, L] = evDil();
    return el('div', { className: 'durak merhaba' }, h2("Welcome"), p("Choose where you live to see prices in your own currency."), s, L, p("What should the home screen look like?"), ...Kesif.kolaySec(), btn("Done", () => { yaz('yurt', s.value); yaz('merhaba', 1); A.side(); document.getElementById('panel').scrollTop = 0; }, 'main'));
  }
  function ayar() {
    const [s, L] = evDil();
    return ["Settings", [h2('Dil / Language'), L, h2("Which country do you live in?"), s, p(`Prices are shown in ${nesne('currency', birim())}. Time difference, sockets and visa information also follow this country.`), h2("Home screen"), ...Kesif.kolaySec(), ...Ek.gorunum(), ...Ani.ayar(), ...Surum.ayar()]];
  }

  // ---- Konuşma ----
  const dilOf = c => [...new Set((B[c]?.l || []).map(l => Kalip.k3[l]).filter(Boolean))];
  const ses = (t, d) => {
    if (window.Cihaz?.oku) return Cihaz.oku(t, d); const yok = () => A.say(`This phone has no ${nesne('language', d)} voice. Show the screen instead.`); if (!window.speechSynthesis) return yok();
    speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t), l = speechSynthesis.getVoices(), v = l.find(v => v.lang.toLowerCase().startsWith(d)); u.lang = d; if (v) u.voice = v; u.rate = .85; if (l.length && !v) return yok();
    const z = setTimeout(yok, 3500); u.onstart = u.onend = () => clearTimeout(z); u.onerror = e => { clearTimeout(z); if (!/interrupted|canceled/.test(e.error)) yok(); }; speechSynthesis.speak(u);
  };
  const dilleri = c => dilOf(c).filter(x => x !== DIL && Kalip.d[x]);
  function konus(c, d) {
    if (!c || c === '0') c = hedef(x => dilleri(x).length) || (c && Kalip.d[d] ? c : ''); // ülkesiz açılınca geziden ya da son bakılan ülkeden
    const own2 = c && B[c] ? dilleri(c) : [], own = c && B[c] ? dilOf(c) : [], cur = Kalip.d[d] && d !== DIL ? d : own2[0] || (c && c !== '0' && !own.length && DIL !== 'en' ? 'en' : ''), out = [];
    const hep = Object.keys(Kalip.d).filter(x => x !== DIL).map(x => [x, nesne('language', x)]).sort((a, b) => own.includes(b[0]) - own.includes(a[0]) || a[1].localeCompare(b[1], DIL)), s = el('select', { className: 'field', ariaLabel: "Language", onchange: e => e.target.value && nav('konus', c || '0', e.target.value) }, cur ? '' : el('option', { value: '', textContent: "Choose a language" }), ...hep.map(([x, n]) => el('option', { value: x, textContent: n }))); s.value = cur;
    if (!cur) { // kendi dilinden kendi diline çeviri gösterme
      if (own.includes(DIL)) out.push(p(`${ad(c)}: your own language is spoken here. Choose another language if you like.`)); else if (c) out.push(p(`There are no ready phrases for ${ad(c)}. Choose another language if you like.`));
      out.push(h2("Which language?"), s, el('ul', { className: 'list' }, ...hep.map(([x, n]) => el('li', {}, el('button', { onclick: () => nav('konus', c || '0', x) }, el('span', { textContent: n }))))));
      return [c ? `${ad(c)}: phrases` : "Phrases", out];
    }
    if (c && c !== '0' && !own.length) out.push(p(`No ready phrases for ${ad(c)}, showing English. Use the translation below for other sentences.`));
    out.push(own2.some(x => Kalip.d[x]) ? el('div', { className: 'two konusust' }, s, btn("🎓 Language practice", () => nav('alistir', c))) : s, p("Tap a phrase to hear it."), Yeni.EK.konus(c), ...Gunluk.konusUst(c, cur));
    const kon = (t, y, o) => el('li', {}, el('button', { className: 'soyle', onclick: () => ses(y, cur) }, Ikon('volume-2'), el('small', { textContent: t }), el('b', { textContent: y, lang: cur, dir: 'auto' }), o ? el('i', { textContent: o }) : ''), el('button', { className: 'buyut', ariaLabel: `${t}: show large`, onclick: () => Ek.goster(y, t, cur) }, Ikon('maximize-2')));
    if (Kalip2.d[cur]) out.push(el('div', { className: 'kaydir cip' }, ...[['Temel', 'Basics'], ...Kalip2.grup].map(([t, e], n) => el('button', { textContent: DIL === 'en' ? e : t, onclick: () => document.getElementById('kg' + n)?.scrollIntoView({ block: 'start', behavior: 'smooth' }) }))));
    out.push(el('ul', { className: 'kalip', id: 'kg0' }, ...Kalip.tr.map((t, i) => { const [y, o] = Kalip.oku(cur, i); return kon(t, y, o); })));
    if (Kalip2.d[cur]) for (const [n0, [t, e, i, j]] of Kalip2.grup.entries()) out.push(Object.assign(h2(DIL === 'en' ? e : t), { id: 'kg' + (n0 + 1) }), el('ul', { className: 'kalip' }, ...Kalip2.d[cur].slice(i, j).map((y, n) => kon(Kalip2.d[DIL][i + n], y))));
    const m = el('input', { className: 'field', placeholder: "Type another sentence", ariaLabel: "Sentence to translate" }), a = dis("Open in Google Translate", '#');
    const g = () => a.href = `https://translate.google.com/?sl=${DIL}&tl=${{ zh: 'zh-CN', he: 'iw' }[cur] || cur}&text=${enc(m.value)}&op=translate`; m.oninput = g; g();
    out.push(h2("To say something else"), m, a, h2("To read a menu or sign"), p("Take a photo and Google Translate will translate the text on it. Needs a connection."), dis("Translate from a photo", `https://translate.google.com/?sl=auto&tl=${DIL}&op=images`), p("The phrases have not been checked by a native speaker.", 'dip'));
    return [c && c !== '0' ? `${ad(c)}: phrases` : "Phrases", out];
  }

  // ---- Ülke rehberi ----
  const fark = z => { const n = new Date(), g = t => Date.parse(n.toLocaleString('en-US', { timeZone: t })) / 6e4; return Math.round(g(z) - g(B[yurt()].z || 'Europe/Istanbul')); };
  const saat = m => { const a = Math.abs(m), t = [a >= 60 && Math.floor(a / 60) + " h", a % 60 && a % 60 + " min"].filter(Boolean).join(' '); return m ? `${t} ${m > 0 ? "ahead of" : "behind"} ${ad(yurt())}` : `Same as ${ad(yurt())}`; };
  const satir = (a, b, c) => el('div', { className: 'sat' }, el('small', { textContent: a }), el('b', { textContent: b }), c ? el('i', { textContent: c }) : '');
  const tel = (n, t) => el('a', { href: 'tel:' + n.replace(/[^\d+]/g, ''), className: 'tel' }, el('small', { textContent: t }), el('b', { textContent: n }));
  // Hangi fiş hangi prize girer; d: gidilen ülke, e: ev. Voltaj farkı ayrıca söylenir
  const FIS = { C: 'CEF', E: 'CEF', F: 'CEF', A: 'AB', B: 'B' };
  function fis(d, e) { if (!d || !e) return ''; const g = new Set(e[0].split('').flatMap(x => (FIS[x] || x).split(''))), l = d[0].split(''), n = l.filter(x => g.has(x)).length, v = +d[1].split('/')[0], w = +e[1].split('/')[0]; return (n === l.length ? "Your plug usually fits" : n ? "Your plug fits some sockets, bring an adapter" : "You need an adapter") + (v < 200 && w >= 200 ? ". Lower voltage: your device must support 110 V" : v >= 200 && w < 200 ? ". Higher voltage: your device must support 220 V" : ''); }
  // Acil numaralar: rehberde ve Başım dertte ekranında aynı
  function acil(c) {
    const q = B[c], out = [];
    if (q?.a) {
      const [a, b, i] = q.a, ay = a && a === b && b === i, l = ay ? a.split('/').map(n => [n, "Police, ambulance, fire"]) : [[a, "Police"], [b, "Ambulance"], [i, "Fire"]].filter(x => x[0]).flatMap(([n, t]) => n.split('/').map(x => [x, t]));
      out.push(h2("Emergency"), el('div', { className: 'teller' }, ...l.map(([n, t]) => tel(n, t)))); if (q.f) out.push(p("Sources disagree for this country. Ask your hotel for the right numbers when you arrive.", 'uyar'));
      out.push(p("Numbers are from Wikipedia and may change. Check them before you leave.", 'dip'));
    } else out.push(h2("Emergency"), p("No emergency number found for this area. Ask your hotel when you arrive.", 'uyar'));
    return out;
  }
  // Ülke ekibinin 195 ülkesi (ulkeler.json, ulkeler.py üretir): açılışı bekletmeden gelir, gelince açık ülke ekranı yenilenir
  const yuz = s => DIL === 'en' ? s + '%' : '%' + s;
  // 325 KB (sıkışmış) olduğu için harita gelene dek bekler; o ülke bilgisini isteyen ekran açıldıysa hemen iner
  const ULKEEKRAN = /^#(rehber|varis|dikkat|kural|kars|nakit|hazir|nereye)\b/;
  const ulkeAl = () => new Promise(ok => { const t = setInterval(() => { if (Geo.world.length || ULKEEKRAN.test(location.hash)) { clearInterval(t); ok(); } }, 150); }).then(() => fetch('ulkeler.json')).then(r => { if (!r.ok) throw Error('HTTP ' + r.status); return r.json(); }).then(u => {
    for (const c in u.d) Dikkat.l[c] ||= u.d[c]; for (const c in u.k) Kural.K[c] ||= u.k[c]; for (const c in u.h) Havalimani.l[c] ||= u.h[c];
    for (const c in u.e) { const k = Kural.K[c]; if (k) { k.w = u.e[c].w; k.y.push(...u.e[c].ek || []); } }
    document.documentElement.dataset.ulke = 1; if (ULKEEKRAN.test(location.hash) && !/^#hazir/.test(location.hash) && !/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName)) A.side();
  }).catch(e => console.warn('ulkeler', e.message));
  // Sıradaki gezi: ana ekranın en üstünde, gezinin hangi gününde olduğuna göre
  const onumde = () => gezilerim().map((x, i) => siradaki(x, i > 0));
  // Biten gezi planları, en yenisi önce. v(plan) doğruysa gösterilir
  const bitenler = v => planlar().filter(x => x.a && x.z && x.z < bugun() && v(x)).sort((a, b) => b.a.localeCompare(a.a)).map(x => siradaki(x, 1));
  // kisa: birden çok gezide ikinci ve sonrakiler; fotoğrafsız, yalnız bilet yüzü
  function siradaki(x, kisa) {
    const k = x.a ? gunFark(bugun(), x.a) : null, g = k != null && k <= 0 ? 1 - k : 0, durum = k == null ? "Choose the dates" : x.z && x.z < bugun() ? "Over" : k > 0 ? `${Cog(k, "day", "days")} to go` : `Day ${g} of your trip`;
    if (kisa) return el('div', { className: 'siradaki bilet kisa' }, el('button', { className: 'ustu', onclick: () => nav('plan', x.id) }, biletYuz(x, durum, 1)));
    const kart = el('div', { className: 'siradaki bilet' }, el('button', { className: 'ustu', onclick: () => nav('plan', x.id) }, el('span', { className: 'poster' }, el('b', { textContent: x.ad })), biletYuz(x, durum)), el('div', { className: 'kocan' }, ...[g ? ['🗓️', "Day plan", () => nav('gun', x.id, g)] : ['🧳', "Before you go", () => nav('hazir', Durak.hazirUlke(x)[0] || x.c)], ['📖', "Country guide", () => nav('rehber', x.c)], g ? ['🧾', "Add an expense", () => { nav('plan', x.id); setTimeout(() => { const h = document.querySelector('.harca'); h?.scrollIntoView({ block: 'center' }); h?.querySelector('[inputmode=decimal]')?.focus({ preventScroll: true }); }, 350); }] : ['👕', "Packing list", () => nav('bavul', x.c)]].map(([e, t, f]) => el('button', { onclick: f }, Ikon(e), t))));
    resimle(kart, x.c, kart.querySelector('.poster')); return kart;
  }
  // Biletin yüzü: nereden nereye, tarih ve kalan gün
  const biletYuz = (x, durum, adli) => el('span', { className: 'yuz' }, el('span', { className: 'yol' }, adli ? el('b', { className: 'kisaad', textContent: x.ad }) : Durak.rota(x, yurt()) || Nesne.rota(yurt(), x.c, ad), x.a ? el('i', { textContent: tarihAralik(x) }) : ''), el('span', { className: 'kalan' }, ...Nesne.sayac(durum)));
  const tarihAralik = x => x.z ? `${Nesne.aralik(x.a, x.z)}, ${Cog(gunFark(x.a, x.z) + 1, "day", "days")}` : tarih(x.a + 'T12:00');
  // Başım dertte: Seyahat ana ekranında ve ülke sayfasında hep aynı satır, numarası üstünde. adli: hangi ülke olduğu da yazılır
  const dertSatir = (c, adli) => el('div', { className: 'kare dertsatir' }, el('button', { className: 'imdat', onclick: () => nav('dert', ...(c ? [c] : [])) }, Ikon('🆘'), el('span', {}, el('b', { textContent: "I need help" }), el('small', { textContent: c ? (adli ? ad(c) + ': ' : '') + Canli.acil(c) : "Choose your country to see police and ambulance numbers" }))));
  // Kapak başlığı: en uzun sözcük bir satıra, tamamı iki satıra sığacak kadar büyür (tasarim.css .dev). Tabela yazısı inince bir kez daha ölçülür
  const kalem = document.createElement('canvas').getContext('2d'), harf = t => { kalem.font = '800 100px Tabela,"Arial Narrow",sans-serif'; const w = x => kalem.measureText(x).width / 100; return Math.max(1.3, w(t) / 1.8, ...t.split(/\s+/).map(w)).toFixed(2); };
  const dev = t => el('b', { className: 'dev', textContent: t, style: `--harf:${harf(t)}` + (/\s/.test(t) ? ';--tavan:var(--iki)' : '') });
  document.fonts?.load?.('800 100px Tabela').then(() => { for (const e of document.querySelectorAll('.dev')) e.style.setProperty('--harf', harf(e.textContent)); }, () => {});
  // Fotoğrafı (ve kapaksa altındaki hakkı) yerine koyar; fotoğraf yoksa zemin düz petrol kalır
  const resimle = (k, c, yer = k) => kapaklar([c]).then(o => { const [u, n] = o[c] || []; if (!u) return; const h = yer === k ? hak(n) : '', im = el('img', { alt: '', onload: () => k.classList.add('foto'), onerror: () => { im.remove(); if (h) h.remove(); } }); im.src = u; yer.prepend(im); if (h) yer.append(h); });
  const hak = n => el('a', { className: 'hak', href: 'https://en.wikipedia.org/wiki/File:' + enc(n), target: '_blank', rel: 'noopener', textContent: "Photo: Wikipedia" });
  // Kapak fotoğrafı: başkentin Vikipedi maddesindeki özgür lisanslı resim. Bir ay saklanır; bulunamayan ülke bayrağıyla kalır
  // Başkentin maddesi resimsiz, adı başka yerle karışan ya da resmi uygunsuz ülkeler: sırayla denenen maddeler (;)
  const KAPAK = Object.fromEntries("SG:Marina Bay, Singapore|MC:Monte Carlo|VA:St. Peter's Basilica|HK:Victoria Peak;Tsim Sha Tsui;Central, Hong Kong|MO:Ruins of Saint Paul's|AG:St. John's, Antigua and Barbuda;English Harbour;Nelson's Dockyard|AI:The Valley, Anguilla;Shoal Bay, Anguilla;Sandy Ground, Anguilla|AQ:Lemaire Channel;Port Lockroy;Paradise Harbor;Antarctic Peninsula|AX:Kastelholm Castle|BM:Hamilton, Bermuda;St. George's, Bermuda|BS:Nassau, Bahamas;Atlantis Paradise Island|CC:Home Island;Direction Island (Cocos (Keeling) Islands)|CR:San José, Costa Rica;Arenal Volcano|DJ:Lake Assal (Djibouti);Lac Assal (Djibouti);Arta, Djibouti|FK:Stanley, Falkland Islands|GD:St. George's, Grenada|GI:Gibraltar Nature Reserve;Moorish Castle;Europa Point|GY:Georgetown, Guyana;Kaieteur Falls|HT:Citadelle Laferrière;Sans-Souci Palace|IM:Douglas, Isle of Man;Peel Castle|JM:Kingston, Jamaica;Port Royal|KM:Moroni, Comoros;Mount Karthala|KY:George Town, Cayman Islands;Seven Mile Beach, Grand Cayman|LU:Luxembourg City;Vianden Castle|LY:Leptis Magna;Tripoli, Libya|MF:Marigot, Saint Martin;Grand Case|MS:Plymouth, Montserrat;Soufrière Hills|NF:Kingston, Norfolk Island|PA:Casco Viejo, Panama;Panama Canal|PM:Saint-Pierre, Saint Pierre and Miquelon|PR:Old San Juan;San Juan, Puerto Rico|PS:Church of the Nativity|RE:Piton de la Fournaise;Saint-Denis, Réunion|SC:Anse Source d'Argent;Victoria, Seychelles|SX:Philipsburg, Sint Maarten|VI:Charlotte Amalie, U.S. Virgin Islands;Charlotte Amalie".split('|').map(x => [x.slice(0, 2), x.slice(3).split(';')])), kent = c => KAPAK[c] || (B[c]?.b ? [B[c].b] : null);
  async function kapaklar(cs) {
    const o = oku('kapak5', {}), t = Date.now(), x = cs.filter(c => kent(c) && !(o[c]?.[2] > t - (o[c]?.[0] ? 30 : 1) * 864e5));
    if (x.length && navigator.onLine !== false) try {
      const q = x.slice(0, 40).reduce((l, c) => l.t + kent(c).length > 50 ? l : (l.t += kent(c).length, l.c.push(c), l), { t: 0, c: [] }).c; // tek istekte en çok 50 madde
      const r = (await getir(viki('en', `redirects=1&prop=pageimages&piprop=thumbnail|name&pithumbsize=960&pilimit=50&titles=${enc(q.flatMap(kent).join('|'))}`))).query || {}, son = n => { for (const l of [r.normalized, r.redirects]) n = l?.find(k => k.from === n)?.to || n; return n; };
      const iyi = y => { const s = y?.thumbnail?.source; return s && /^https:\/\/\w+\.wikimedia\.org\//.test(s) && !/\.svg|flag|coat_of|vaakuna|(^|[_-])maps?([_.-]|$)/i.test(y.pageimage || s) ? s : 0; };
      for (const c of q) { const l = kent(c).map(n => r.pages?.find(k => k.title === son(n))), y = l.find(iyi) || l.find(Boolean); o[c] = [iyi(y), y?.pageimage || '', t]; } yaz('kapak5', o);
    } catch (e) { console.warn('kapak', e.message); }
    return o;
  }
  function kapak(c) {
    const f = el('figure', { className: 'kapak' }), v = oku('kapak5', {})[c]; if (v && !v[0] && v[2] > Date.now() - 864e5 || !v && navigator.onLine === false || !kent(c)) return '';
    kapaklar([c]).then(o => { const [s, n] = o[c] || []; if (!s) return f.remove(); const i = el('img', { alt: kent(c)[0], onerror: () => f.remove(), onload: () => i.classList.add('geldi') }); i.src = s; f.append(i, hak(n)); });
    return f;
  }
  // Bahşiş, kart ve su: sayfayı aramadan görülsün
  function ozetle(c) {
    const d = Dikkat.l[c]; if (!d) return ''; const y = Array.isArray(d.b) ? yuz([...new Set(d.b)].map(x => say(x, '').trim()).join('-')) : d.b === 0 ? "None" : d.b === null ? "Included" : '', l = [["Tips", y], ["Payment", ['', "Cash", "Card and cash", "Card"][d.k]], ["Tap water", ["Not safe", "Drinkable", "It varies"][d.s]]].filter(x => x[1]); if (!l.length) return '';
    return el('button', { className: 'ozetle', onclick: () => nav('dikkat', c) }, ...l.map(([a, b]) => el('span', {}, el('small', { textContent: a }), el('b', { textContent: b }))));
  }
  // Ülke sayfasının tepesi: saat, hava, kur ve acil numara tek bakışta
  function bakis(c, q) {
    const kp = (b, v, i) => Nesne.kapakcik(b, v, i), inis = k => () => document.getElementById(k)?.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }), s = (a, b, k) => el(k ? 'button' : 'div', k ? { onclick: inis(k) } : {}, el('small', { textContent: a }), b), h = el('b', { textContent: '…' }), k = el('b', { textContent: '…' }), dk = Durak.ulkede(c), o = dk?.lat != null ? dk : q.bk ? { lat: q.bk[0], lon: q.bk[1] } : Geo.by[c].f?.c && { lat: Geo.by[c].f.c[1], lon: Geo.by[c].f.c[0] }, pb = q.p[0], hu = s("Weather", h, 'bolhava'), ku = pb && pb !== birim() ? s(`1 ${kisa(pb)}`, k, 'bolpara') : '';
    if (o) havaAl(o).then(({ v }) => kp(h, isi(v.s), Ikon(hava(v.k)[1])), () => hu.remove()); if (ku) kurlar().then(({ v }) => { const n = cev(1, pb, birim(), v.r); if (n == null) return ku.remove(); const kat = [1, 100, 1000, 10000, 100000].find(x => x * n >= .5) || 100000; ku.firstChild.textContent = say(kat, kisa(pb)); kp(k, say(n * kat, kisa(birim()))); }, () => ku.remove());
    return el('div', { className: 'tabela' }, q.z ? s("Time", kp(el('b'), new Date().toLocaleTimeString(YEREL, { timeZone: q.z, hour: '2-digit', minute: '2-digit' }))) : '', o ? hu : '', ku);
  }
  function rehber(c) {
    const q = B[c], out = [], M = A.harita(); if (!q) return [ad(c), [p("No information for this area yet."), btn("Open on the map", () => nav(c))]];
    const mine = A.fotolar().filter(x => x.c === c).length, tr = c === yurt();
    if (Geo.by[c]) yaz('son', [c, ...oku('son', []).filter(x => x !== c)].slice(0, 6)); out.push(el('section', { className: 'tepe ulke' }, kapak(c), el('div', { className: 'ustu' }, el('small', { className: 'kunye' }, A.bayrak({ id: c }), el('i', { textContent: "Country guide" })), dev(ad(c)))), bakis(c, q), dertSatir(c), Bugunum.resmi(c), ozetle(c));
    // Gezinin hangi aşamasındaysa o bölüm en üstte durur
    const pl = Durak.ilk(planlar(), c), asama = !pl || pl.a > bugun() ? "Before the trip" : pl.a === bugun() ? "When you arrive" : pl.z === bugun() ? "Going home" : "While you are there", bol = [];
    // Her bölümün en çok iki baş yazısı vardır (beşinci değer 1): geniş satır, altında canlı bilgi. Kalanlar iki sütun satır
    const kare = (b, l) => bol.push([b, el('div', { className: 'kare' }, ...l.filter(Boolean).map(([e, t, k, f, bas]) => { const x = el('button', { onclick: f || (() => nav(k, c)) }, ...bas ? [el('span', {}, el('b', { textContent: t }), Canli.bilgi(k, c)), Ikon(e)] : [Ikon(e), t]); if (bas) { x.className = 'bas'; x.dataset.k = k; } return x; }))]);
    kare("While you are there", [['🏛️', "Sights", 'gez', 0, 1], LezzetVeri[c] && ['🥘', "What to eat", 'lezzet', 0, 1], MetroVeri[c] && ['🚇', "Metro and bus", 'metro'], ['💬', "Phrases", 'konus'], c !== yurt() && ['tag', "What is it called?", 'adi'], ['📍', "Near me", '', () => nav('yakin', '0', c)], ['🛡️', "Tips and rip-offs", 'dikkat'], ['⚖️', "Rules", 'kural'], ['🍽️', "Food card", 'yemek'], AlacakVeri.some(x => x.c.includes(c)) && ['🎁', "What to buy", 'alacak'], ['👪', "Kids, seniors, access", 'kimle']]);
    kare("When you arrive", [['✈️', "Airport to city", 'varis', 0, 1], ['📶', "Internet", 'internet', 0, 1], ['🏧', "Cash and ATMs", 'nakit'], ['🛏️', "My hotel", 'otelim'], ['hand-heart', "I arrived safely", 'vardim'], c === 'TR' && yurt() !== 'TR' && ['🛃', "Customs allowances", 'donus']]);
    kare("Before the trip", [!tr && ['🧳', "Before you go", 'hazir', 0, 1], Secim.onbiletVar(c) && ['🎫', "Book ahead", 'onbilet', 0, 1], ['🌤️', "When to go", 'iklim', 0, tr || !Secim.onbiletVar(c)], c !== yurt() && ['💰', "What will it cost?", 'tutar'], ['💉', "Health and vaccines", 'saglik'], KartVeri.some(x => x.c === c) && ['💳', "City card", 'kart'], Secim.bedavaVar(c) && ['🎟️', "Free museum days", 'bedava'], ['🔀', "Compare", 'kars'], ['👕', "Packing list", 'bavul'], ['📆', "Holidays and Sundays", 'tatil'], SenlikVeri.some(e => e.c === c && e.z >= bugun()) && ['🎉', "Festivals", 'senlik'], ['🚗', "Driving", 'surus']]);
    kare("Going home", [['🛍️', "Tax refund", 'vergi', 0, 1], yurt() === 'TR' ? ['🛃', c === 'TR' ? "Customs allowances" : "Back to Türkiye", 'donus'] : c !== yurt() && ['🛃', "Customs on the way home", '', () => nav('donus', c, 'ev')], ['📷', mine ? mine + " photos" : "My photos", '', () => nav(c)]]);
    // Hat: gezinin dört durağı zaman sırasıyla. Şimdiki durağın bölümü en üstte, ötekiler yine zaman sırasında
    const HAT = ["Before the trip", "When you arrive", "While you are there", "Going home"], hatAd = DIL === 'en' ? ['Before', 'Arrival', 'There', 'Return'] : HAT, yeri = x => HAT.indexOf(x[0]); bol.sort((x, y) => (y[0] === asama) - (x[0] === asama) || yeri(x) - yeri(y));
    const varP = planlar().find(x => Durak.gecer(x, c) && (!x.z || x.z >= bugun())); out.push(varP ? btn("🗓️ Open my plan", () => nav('plan', varP.id), 'main') : el('div', { className: 'planlaiki' }, btn("🗓️ Plan a trip", () => yeniPlan(c), 'main'), Kesif.istekDugme(c)));
    out.push(el('div', { className: 'atla hat' }, ...bol.map((b, i) => [b, 'bol' + i]).sort((x, y) => yeri(x[0]) - yeri(y[0])).map(([b, i]) => { const x = el('button', { textContent: hatAd[yeri(b)], value: i, ariaLabel: b[0], className: b[0] === asama ? 'burada' : '', onclick: () => document.getElementById(i)?.scrollIntoView({ block: 'start', behavior: 'smooth' }) }); if (b[0] === asama) x.setAttribute('aria-current', 'step'); return x; })));
    bol.forEach(([b, k], i) => out.push(Object.assign(h2(b), { id: 'bol' + i, className: 'durakbas' }), k));
    // Baş yazının küçük fotoğrafı, satır ekrana yaklaşınca gelir; kapaktaki fotoğraf ikinci kez gösterilmez
    const goz = new IntersectionObserver(l => l.forEach(({ isIntersecting, target: b }) => { if (!isIntersecting) return; goz.unobserve(b); (b.dataset.k === 'lezzet' ? Secim.lezzetResim(c) : Promise.resolve(oku('ara', []).find(x => x.k.startsWith(`gez-${c}-`))?.v?.find(x => x.r)?.r)).then(u => { if (u) b.lastChild.replaceChildren(el('img', { alt: '', src: u, onerror: e => e.target.replaceWith(Ikon('chevron-right')) })); }, () => {}); }), { rootMargin: '300px' });
    for (const b of bol.flatMap(([, k]) => [...k.children])) if (/^(gez|lezzet)$/.test(b.dataset.k)) goz.observe(b);
    out.push(el('div', { id: 'bolacil' }), ...acil(c));
    if (!tr && yurt() !== 'TR') out.push(...KONS[yurt()] || Evrak.hat(yurt()) ? [tel(...KONS[yurt()] || Evrak.hat(yurt()).slice(0, 2))] : [], dis(`Find the embassy or consulate of ${ad(yurt())}`, harita(`embassy consulate of ${en(yurt())} in ${en(c)}`)), c === 'TR' ? dis("Entry and visa rules for Türkiye (official)", 'https://mfa.gov.tr/visa-information-for-foreigners.en.mfa') : dis("Search entry and visa rules", `https://www.google.com/search?q=${enc(`${en(c)} entry visa requirements for ${en(yurt())} citizens official government`)}`), p("Entry rules depend on your passport and change often. Trust official sites only.", 'dip'));
    if (!tr && yurt() === 'TR') out.push(tel('+90 312 292 29 29', "Turkish consular call centre, 24/7"), dis("Visa rules for Turkish citizens (Turkish Foreign Ministry)", 'https://www.mfa.gov.tr/turk-vatandaslarinin-tabi-oldugu-vize-uygulamalari.tr.mfa'));
    out.push(h2("Good to know")); const g = el('div', { className: 'sats' });
    if (q.z) g.append(satir("Time" + (q.zc ? " (capital)" : ''), new Date().toLocaleTimeString(YEREL, { timeZone: q.z, hour: '2-digit', minute: '2-digit' }), tr ? '' : saat(fark(q.z)) + (q.zc ? ", the country has more than one time zone" : '')));
    if (q.p.length) g.append(satir("Currency", q.p.map(x => nesne('currency', x)).join(', '), q.p.join(', ')));
    const dl = [...new Set(q.l.map(l => nesne('language', l)).filter(Boolean))]; if (dl.length) g.append(satir("Language", dl.slice(0, 4).join(', ') + (dl.length > 4 ? ` and ${dl.length - 4} more` : '')));
    if (q.e) g.append(satir("Sockets", q.e[0].split('').join(', ') + " type, " + q.e[1] + ' V', tr ? '' : fis(q.e, B[yurt()].e)));
    g.append(satir("Traffic", q.s ? "Drives on the left" : "Drives on the right", q.s ? "Look right first when crossing" : '')); if (q.k) g.append(satir("Dialling code", q.k)); out.push(g);
    if (q.p.some(x => x !== birim())) out.push(Object.assign(h2("Convert money"), { id: 'bolpara' }), cevirici(q.p[0], 1));
    const dk = Durak.ulkede(c), o = dk?.lat != null ? dk : q.bk ? { lat: q.bk[0], lon: q.bk[1] } : Geo.by[c].f?.c && { lat: Geo.by[c].f.c[1], lon: Geo.by[c].f.c[0] }; if (o) out.push(Object.assign(h2("Weather"), { id: 'bolhava' }), havaKutu(o, o === dk ? dk.ad : q.bk ? "Capital" : ad(c)));
    out.push(h2("Transport and places to stay"), el('div', { className: 'two' }, dis("✈️ Search flights", 'https://www.google.com/travel/flights?hl=' + DIL + '&q=' + enc(ad(c) + " flights")), dis("🛏️ Search hotels", 'https://www.google.com/travel/search?hl=' + DIL + '&q=' + enc(ad(c) + " hotels")), btn("🚆 City to city", () => nav('sehirden', c)), dis('🚇 ' + (MetroVeri[c] ? "See stops on a map" : "Public transport"), harita("public transport " + ad(c))), dis("🚗 Car rental", harita("car rental " + ad(c))), dis("🎫 Find tours and tickets", 'https://www.google.com/search?q=' + enc(ad(c) + ' tur bilet'))), p("All except City to city open outside the app. Booking and payment happen on those sites.", 'dip'));
    out.push(p("Sockets: Wikipedia (CC BY-SA). Currency, language and dialling code: world-countries (ODbL). Capital location: GeoNames (CC BY 4.0).", 'dip'));
    return [ad(c) + " guide", out];
  }

  // ---- Plan, bütçe, liste ----
  // tas: "Gezi planla"ya basınca açılan, henüz hiçbir şey yazılmamış plan. Listelerde görünmez, ilk değişiklikte gerçek plan olur
  // Eski yedekten eksik alanla ya da dönüşü gidişten önce gelen plan burada düzelir
  const hamPlan = () => oku('plan', []).map(x => ({ is: [], h: [], li: [], ...x, ...x.a && x.z && x.z < x.a ? { z: '' } : {} })).map(Durak.oku), planlar = () => hamPlan().filter(x => !x.tas), kaydet = l => { if (!yaz('plan', l.map(Durak.yaz))) A.say("Could not save. Your phone may be out of storage."); }, degis = (id, f) => { const l = hamPlan(), x = l.find(y => y.id === id); if (x) { if (x.tas) A.unut('seyahat'); delete x.tas; f(x); kaydet(l); } }; // yeni gezide ana ekran baştan, biletten açılır
  // Süren ve gelecek geziler, sırayla; ülkenin sıradaki gezisi; kişinin şu an ilgilendiği ülke (süren gezi, yaklaşan gezi, son bakılan)
  const gezilerim = () => planlar().filter(x => !(x.z || x.a) || (x.z || x.a) >= bugun()).sort((a, b) => (a.a || '9').localeCompare(b.a || '9')), gezisi = c => gezilerim().find(x => !c || Durak.gecer(x, c));
  const hedef = (uy = () => true) => [...gezilerim().flatMap(x => [x.c, ...Durak.ulkeler(x)]), ...oku('son', []).filter(c => c !== yurt())].find(c => B[c] && uy(c)) || '';
  // Üç listedeki ortak maddeler: h yola çıkmadan işi, b bavul eşyası. Birinde işaretlenen ötekilerde de işaretlenir. "Vize" ortak değil: pasaportu çantaya koymak vizeyi bitirmez
  const ORTAK = { pasaport: { b: [0] }, sigorta: { h: 'sigorta' }, nakit: { b: [1] }, priz: { h: 'priz', b: [5] }, ilac: { h: 'ilac', b: [4] }, net: { h: 'net' } }, LK = ['pasaport', '', 'sigorta', 'nakit', 'priz', 'ilac', 'net'], liK = i => i.k ?? LK[LISTE.indexOf(i.t)] ?? '';
  function ortak(nere, id, v, c) {
    const k = nere === 'l' ? id : Object.keys(ORTAK).find(k => nere === 'h' ? ORTAK[k].h === id : ORTAK[k].b?.includes(id)), o = ORTAK[k], x = gezisi(c); if (!o) return;
    if (nere !== 'l' && x) degis(x.id, y => y.li.forEach(i => { if (liK(i) === k) i.ok = v; }));
    if (nere !== 'h' && o.h && (c || x)) { hazirYaz(c || x.c, o.h, v); }
    if (nere !== 'b' && o.b) Arac.bavulIsaret(c, k === 'priz' && v && nere === 'l' ? [2, 5] : o.b, v);
  }
  // İşaretler gezi başına saklanır, gezi yoksa ülkeye göre; ülkeye göre duran eski işaretler ilk geziye geçer
  function hazirOku(c) { const H = { pas: '', kal: [], ok: {}, t: {}, ...oku('hazir', {}) }, x = gezisi(c), k = x ? Durak.hazirKey(x, c) : c; if (x && H.ok[c]) { H.ok[k] = { ...H.ok[c], ...H.ok[k] }; delete H.ok[c]; } return { H, x, ok: H.ok[k] ||= x ? Durak.hazirBas(H, x) : {} }; }
  function hazirYaz(c, id, v) { const { H, x, ok } = hazirOku(c); ok[id] = v; Durak.hazirYay(H, x, id, v); return yaz('hazir', H); }
  const hazirIs = c => Hazirlik.ISLER.filter(x => !x.eger || x.eger(c, yurt())), hazirSay = c => { const { ok } = hazirOku(c), l = hazirIs(c); return [l.filter(x => ok[x.id]).length, l.length]; };
  const LISTE = ["Passport and visa", "Flight tickets and hotel confirmation", "Travel health insurance", "Bank card and some cash", "Phone charger and plug adapter", "Medicines and prescriptions", "Mobile data abroad"];
  const gunFark = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5), bugun = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const geziAdi = c => ad(c) + " trip";
  // Aramada şehre dokunan kişi ülke sayfasından plan açınca o şehir ilk durak olur
  let aranan = null; const sehirSec = (c, s) => { aranan = { c, s }; nav('rehber', c); };
  async function sehirNokta(id, c, s) { try { const j = await getir(`https://photon.komoot.io/api/?q=${enc(s)}&limit=10&layer=city&layer=district&layer=county`), g = j.features.find(f => f.properties.countrycode === c)?.geometry.coordinates, l = hamPlan(), d = g && l.find(x => x.id === id)?.durak?.find(d => d.ad === s && d.lat == null); if (d) { d.lat = +g[1].toFixed(5); d.lon = +g[0].toFixed(5); kaydet(l); } } catch (e) { console.warn('sehir', e.message); } }
  function yeniPlan(c, ek) { const l = planlar(), id = Date.now().toString(36), x = { id, c, ad: geziAdi(c), a: '', z: '', is: ek ? [ek] : [], li: LISTE.map((t, i) => ({ t, ok: 0, k: LK[i] })).filter((_, i) => c !== yurt() || ![0, 2, 6].includes(i)), ...ek ? {} : { tas: 1 }, h: [], b: 0, pb: B[c]?.p[0] || 'EUR' }; l.unshift(x); const s = !ek && aranan?.c === c && aranan.s, bk = s && B[c].bk && SehirVeri.baskent(c, B[c].b) === s && B[c].bk; if (s) { Durak.ekle(x, { c, ad: s, ...bk ? { lat: bk[0], lon: bk[1] } : {} }); aranan = null; } kaydet(l); if (s && !bk) sehirNokta(id, c, s); if (!ek) nav('plan', id); return x; }
  // Başkasından gelen plan (ek.js planal): kendi bütçesi ve hazırlık listesiyle açılır
  function planEkle(g) { const x = yeniPlan(g.c, {}); degis(x.id, y => Object.assign(y, { ad: g.ad, a: g.a, z: g.z, is: g.is, kk: g.kk, ...g.durak?.length ? { durak: g.durak } : {} })); return x.id; }
  function plusBtn(c, t, o) { const v = () => planlar().find(x => Durak.gecer(x, c) && (!x.z || x.z >= bugun())), has = () => v()?.is.some(i => i.t === t), b = el('button', { className: 'mini', textContent: has() ? "✓ In the plan" : "+ Add to plan" }); b.onclick = () => { if (has()) return nav('plan', v().id); const x = v(), i = { t, g: 0, ok: 0, lat: o.lat, lon: o.lon, ...Planek.turden(TURLER.findIndex(z => z[0] === o.t)) }; x ? degis(x.id, y => y.is.push(i)) : yeniPlan(c, i); b.textContent = "✓ In the plan"; }; return b; }
  let acikIs = ''; const secGun = {}; // planda seçili gün, yalnız ekran açıkken
  // Yazılan tarih kaydedilebilir mi? Değilse nedeni
  const tarihHata = (v, en) => !v ? '' : v < '2000' || v >= '2100' ? "Check the year." : en && v < en ? "The return date cannot be before the start date." : '';
  function plan(id) {
    const x = hamPlan().find(y => y.id === id); if (!x) { setTimeout(() => nav('seyahat')); return ["Plan", []]; }
    const gt = (...a) => { degis(id, () => {}); nav(...a); }; // plandan işe geçen kişi planı kullanıyor demektir
    const yen = f => { degis(id, f); A.side(); }, out = [], gun = x.a && x.z && x.z >= x.a ? Math.min(60, gunFark(x.a, x.z) + 1) : 0;
    const kal = x.a && gunFark(bugun(), x.a), tarihli = !!(x.a && x.z), bitti = x.z && bugun() > x.z, durum = x.a ? kal > 0 ? `${Cog(kal, "day", "days")} to go` : bitti ? "This trip is over" : `Day ${1 - kal} of your trip` : "Choose the dates";
    // Tepe: gezinin kapağı. Fotoğraf yoksa düz renk kalır; biten gezide sağ üstte damga
    const git = k => document.getElementById(k)?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    const tepe = el('section', { className: 'tepe plantepe' }, el('div', { className: 'ustu' }, el('small', { className: 'kunye' }, ...Durak.bayraklar(x), el('i', { textContent: x.a ? tarihAralik(x) : ad(x.c) })), dev(x.ad), el('span', { className: 'kalan', textContent: durum })), bitti ? Nesne.damga(x.c, x.z) : ''); resimle(tepe, x.c);
    const inp = (k, l, t = 'text') => el('label', { textContent: l }, el('input', { className: 'field', type: t, maxLength: 80, value: x[k] || '', ...k === 'z' && x.a ? { min: x.a } : {}, onchange: e => {
      const v = e.target.value.trim(), h = k === 'ad' ? !v && "Give the trip a name." : tarihHata(v, k === 'z' && x.a); if (h) { e.target.value = x[k] || ''; return A.say(h); }
      yen(y => { if (Durak.liste(y).length && k !== 'ad') return Durak.geziTarih(y, k === 'a' ? v : y.a, k === 'z' ? v : y.z); y[k] = v; if (k === 'a' && y.z && y.z < y.a) y.z = y.a; });
    } }));
    const say1 = l => `${l.filter(i => i.ok).length}/${l.length}`, kare = (e, t, f) => el('button', { onclick: f }, Ikon(e), t);
    out.push(tepe, Kesif.istekPlan(x), tarihli ? '' : el('div', { className: 'row' }, inp('a', "Departure", 'date'), inp('z', "Return", 'date')), bitti ? '' : Canli.sirada(x), el('div', { className: 'ikisut' }, Canli.butce(x, () => git('planb')), Canli.yanina(x, () => git('planli'))), el('div', { className: 'kare plankare' }, kare('🏛️', "Find places", () => gt('gez', x.c)), kare('🕘', "Day plan", () => gt('gun', id, secGun[id] || (x.a && x.a <= bugun() ? Math.min(gun || 1, gunFark(x.a, bugun()) + 1) : 1))), kare('📖', "Country guide", () => nav('rehber', x.c)), kare('🏁', "Trip summary", () => gt('ozet', id))), ...bitti ? [Planek.donunceDugme(x), ...Ani.bitenPlan(x)] : []);
    out.push(...Durak.bolum(x)); const PR = Durak.parcalar(x), denk = PR.flatMap(Secim.senlikDenk); if (denk.length && !(x.z < bugun())) out.push(btn('🎉 ' + (DIL === 'en' ? 'During your trip: ' : 'Gezine denk geliyor: ') + denk.slice(0, 2).map(e => e.ad[DIL === 'en' ? 1 : 0]).join(', ') + (denk.length > 2 ? ` +${denk.length - 2}` : ''), () => nav('senlik', denk[0].c)));
    const bdv = tarihli && !bitti && PR.find(s => s.z >= bugun() && BedavaVeri.some(e => e.c.includes(s.c) && Secim.bedavaGun(e, s.a > bugun() ? s.a : bugun(), s.z).length)); if (bdv) out.push(btn('🎟️ ' + "Free museum days during your trip", () => nav('bedava', bdv.c)));
    out.push(h2("Day by day"), Kesif.dagitGeri(x), Planek.yagmurSatir(x), TurEk.yuksekSatir(x));
    const gunAd = g => g ? (x.a ? new Date(Date.parse(x.a + 'T12:00') + (g - 1) * 864e5).toLocaleDateString(YEREL, { day: 'numeric', month: 'long', weekday: 'long' }) : `Day ${g}`) : "No day chosen";
    const N = Math.max(gun, ...x.is.map(i => i.g || 0)), sira = x.is.map((i, n) => ({ i, n })).sort((a, b) => (a.i.g || 99) - (b.i.g || 99) || (a.i.s || '99').localeCompare(b.i.s || '99'));
    // Gün şeridi: seçilen gün süzülür, yazılan iş o güne eklenir
    if (secGun[id] > N) secGun[id] = 0; const sg = secGun[id] || 0, kisaGun = g => x.a ? new Date(Date.parse(x.a + 'T12:00') + (g - 1) * 864e5).toLocaleDateString(YEREL, { day: 'numeric', weekday: 'short' }) : `Day ${g}`;
    if (N > 1) { const yap = t => { const m = /\d+/.exec(t); return m ? [el('small', { textContent: t.replace(/\d+\.?/, '').trim() }), ' ', el('b', { textContent: m[0] })] : [t]; }, cip = (g, t) => el('button', { className: g ? 'yaprak' : 'hepsi', ariaPressed: String(g === sg), onclick: () => { secGun[id] = g; A.side(); } }, ...yap(t), g && x.is.some(i => i.g === g) ? el('i', { className: 'nokta', ariaLabel: "has plans" }) : ''), k = el('div', { className: 'kaydir cip gunserit' }, cip(0, "All"), ...Array.from({ length: N }, (_, i) => cip(i + 1, kisaGun(i + 1)))); out.push(k); setTimeout(() => { const b = k.querySelector('[aria-pressed=true]'); if (b) k.scrollLeft = b.offsetLeft - 18; }); }
    // Günlük başlığı: gün sayısı büyük, ay ve gün adı yanında
    const gunBas = g => { if (!g || !x.a) return el('h3', { className: 'gunbas', textContent: gunAd(g) }); const d = new Date(Date.parse(x.a + 'T12:00') + (g - 1) * 864e5), f = o => d.toLocaleDateString(YEREL, o); return el('h3', { className: 'gunbas' }, el('b', { textContent: f({ day: 'numeric' }) }), ' ' + f({ month: 'long' }) + (DIL === 'en' ? ', ' : ' ') + f({ weekday: 'long' }), Planek.gunHava(x, g)); };
    let son = -1, kol; const gor = sira.filter(({ i }) => !sg || i.g === sg); if (!x.is.length) out.push(p("Nothing here yet. Type below or add from the list with \"Find places\".")); else if (!gor.length) out.push(sg && Durak.cok(x) ? Durak.gunBas(x, Durak.durakta(x, sg)) : '', gunBas(sg), p("Nothing on this day yet."), Bugunum.gunAlt(x, sg));
    // Çok duraklı gezide günler durağa göre öbeklenir; işi olmayan durağın da başlığı görünür
    const DB = Durak.cok(x) && x.a ? [...Durak.liste(x)] : [], DV = DB.length; let sonD = null; const durakBas = d => { if (!DV || d && d === sonD) return; while (!sg && DB.length && (!d || DB.includes(d)) && DB[0] !== d) out.push(Durak.gunBas(x, DB.shift()), p("Nothing planned at this stop yet.", 'dip')); if (d) { if (DB[0] === d) DB.shift(); out.push(Durak.gunBas(x, d)); sonD = d; } };
    for (const { i, n } of gor) { if ((i.g || 0) !== son) { son = i.g || 0; if (son || !sg) durakBas(son ? Durak.durakta(x, son) : null); out.push(gunBas(son), son || sg ? '' : Kesif.dagitDugme(x), Bugunum.gunAlt(x, son), kol = el('div', { className: 'zaman' })); }
      const s = el('select', { className: 'field', ariaLabel: "Day", onchange: e => yen(y => y.is[n].g = +e.target.value) }, ...Array.from({ length: Math.max(N, 1) + 1 }, (_, g) => el('option', { value: g, textContent: g ? `Day ${g}` + Durak.gunEk(x, g) : "Choose day" }))); s.value = i.g || 0;
      // Günü seçilen iş tek satıra iner; ayarları üç noktayla açılır
      const ay = el('div', { className: 'isayar', hidden: !!i.g && acikIs !== id + n }), ac = i.g ? el('button', { className: 'sil', textContent: '⋯', ariaLabel: `${i.t}: day, time, route`, onclick: () => { ay.hidden = !ay.hidden; acikIs = ay.hidden ? '' : id + n; ac.setAttribute('aria-expanded', !ay.hidden); } }) : ''; if (ac) ac.setAttribute('aria-expanded', !ay.hidden);
      kol.append(el('div', { className: 'is plan' + (i.ok ? ' ok' : '') }, el('label', {}, el('input', { type: 'checkbox', checked: !!i.ok, onchange: () => yen(y => y.is[n].ok = i.ok ? 0 : 1) }), el('span', { textContent: i.t }), i.s ? el('em', { textContent: i.s }) : ''), ac, ay)); ay.append(...[s, el('input', { type: 'time', className: 'field', value: i.s || '', ariaLabel: "Time", onchange: e => yen(y => y.is[n].s = e.target.value) }), dis("Directions", i.lat != null ? yol(i) : harita(i.t + ' ' + ad(Durak.durakta(x, i.g || 0).c)), 'mini'), sil(() => { acikIs = ''; yen(y => y.is.splice(n, 1)); })]); }
    if (!sg && x.is.length) durakBas(null); if (!sg) out.push(Bugunum.bosGunler(x));
    out.push(ekle("Add something to do", t => { const i = Planek.planaYaz(id, t, sg); if (i !== 1) yen(y => y.is.push(i || { t: t.slice(0, 200), g: sg, ok: 0 })); }, 'main', 6000), Planek.noktaDugme(x));
    const yr = sira.filter(x => x.i.lat != null).map(({ i }) => ({ n: i.t, a: i.g ? gunAd(i.g) : '', lat: i.lat, lon: i.lon })); if (yr.length) out.push(btn("🗺️ Show the plan on the map", () => A.haritada(yr)));
    if (x.is.length || x.a) out.push(Ek.planDugme(x), Bugunum.planDugme(x), Planek.evdenDugme(x));
    const bb = h2("Budget"), bl = h2(`Packing list (${say1(x.li)})`); bb.id = 'planb'; bl.id = 'planli'; out.push(bb, butce(x, yen));
    if (!bitti && (x.tas || gezisi(x.c)?.id === id)) { // üç listenin toplamı; aynı ülkeye ikinci gezi varsa yalnız sıradakinde
      const hu = Durak.hazirUlke(x), hz = hu.map(hazirSay), bv = Arac.bavulSay(x.c), T = [[x.li.filter(i => i.ok).length, x.li.length], ...hz, bv].reduce((a, b) => [a[0] + b[0], a[1] + b[1]]);
      out.push(h2("Preparation"), p(T[0] === T[1] ? "All done, have a good trip!" : `${T[0]} of ${T[1]} done.`), el('progress', { max: T[1], value: T[0], ariaLabel: "Preparation" }), el('div', { className: 'two' }, ...hu.map((c, i) => btn(hu.length > 1 ? `🧳 ${ad(c)}: before you go (${hz[i].join('/')})` : `🧳 Before you go (${hz[i].join('/')})`, () => gt('hazir', c))), btn(`👕 Bavul listesi (${bv.join('/')})`, () => gt('bavul', x.c))));
    } out.push(bl);
    x.li.forEach((i, n) => out.push(el('div', { className: 'is kisa' + (i.ok ? ' ok' : '') }, el('label', {}, el('input', { type: 'checkbox', checked: !!i.ok, onchange: () => { const v = i.ok ? 0 : 1; degis(id, y => y.li[n].ok = v); if (liK(i) && gezisi(x.c)?.id === id) ortak('l', liK(i), v, x.c); A.side(); } }), el('span', { textContent: i.t })), sil(() => yen(y => y.li.splice(n, 1))))));
    out.push(ekle("Add to the list", t => yen(y => y.li.push({ t, ok: 0 }))));
    if (tarihli) out.push(el('details', { className: 'acilir' }, el('summary', { textContent: "Name and dates" }), el('div', { className: 'row' }, inp('ad', "Trip name")), el('div', { className: 'row' }, inp('a', "Departure", 'date'), inp('z', "Return", 'date'))));
    else out.push(el('div', { className: 'row' }, inp('ad', "Trip name")));
    const s = btn("Delete this plan", () => { if (s.dataset.e) { x.h.forEach(Gunluk.fisSil); kaydet(planlar().filter(y => y.id !== id)); return nav('seyahat'); } s.dataset.e = 1; s.textContent = "Are you sure? Yes, delete it"; }); out.push(bitti ? '' : Ani.kopyaDugme(x), s);
    return [x.ad, out];
  }
  const sil = f => el('button', { className: 'sil', textContent: '×', ariaLabel: "Delete", onclick: f });
  const ekle = (yer, f, c = 'soft', n = 200) => { const i = el('input', { className: 'field', placeholder: yer, ariaLabel: yer, maxLength: n }); return el('form', { className: 'ekle', onsubmit: e => { e.preventDefault(); if (i.value.trim()) f(i.value.trim()); else i.focus(); } }, i, el('button', { className: c, textContent: "Add" })); };
  function butce(x, yen) {
    const pb = x.b || x.h.length ? x.bk || 'TRY' : birim(), TL = kisa(pb), k = el('div'), kur = sakli('kur')?.v.r, ps = [...new Set([Durak.liste(x).length && B[x.c]?.p[0] || x.pb || pb, ...Durak.ulkeler(x).length > 1 ? Durak.ulkeler(x).map(c => B[c]?.p[0]).filter(Boolean) : [], ...x.h.map(h => h.p), pb, 'EUR', 'USD'])], tl = h => cev(h.m, h.p, pb, kur);
    const top = x.h.reduce((s, h) => s + (tl(h) || 0), 0), eks = x.h.filter(h => tl(h) == null).length;
    k.append(el('label', { textContent: `My total budget (${TL})` }, el('input', { className: 'field', inputMode: 'decimal', value: x.b || '', placeholder: pb === 'TRY' ? "For example 50000" : "For example 1000", onchange: e => yen(y => { y.b = Math.max(0, sayi(e.target.value)); y.bk = pb; }) })));
    if (x.h.length || x.b) k.append(p(`Spent: ${say(top, TL)}` + (x.b ? top > x.b ? `, you are ${say(top - x.b, TL)} over budget.` : `, left: ${say(x.b - top, TL)}` : '') + (eks ? ` (${Cog(eks, "expense has", "expenses have")} no known rate and are not counted)` : ''))); if (x.b) k.append(el('progress', { max: x.b, value: Math.min(top, x.b) })); k.append(...Ek.butceOzet(x, top, tl, TL));
    x.h.forEach((h, n) => k.append(el('div', { className: 'is kisa' }, el('span', { textContent: `${h.t || "Expense"}: ${say(h.m, h.p)}` + (h.p !== pb && tl(h) ? ` (${say(tl(h), TL)})` : '') + Aile.odedi(h) }, Gunluk.fisDugme(h)), sil(() => { Planek.iz(null, h.u, 1); yen(y => Gunluk.fisSil(y.h.splice(n, 1)[0])); }))));
    const t = el('input', { className: 'field', placeholder: "What for?", ariaLabel: "Expense description" }), m = el('input', { className: 'field', inputMode: 'decimal', placeholder: "Amount", ariaLabel: "Amount" }), s = el('select', { className: 'field', ariaLabel: "Currency" }, ...ps.map(v => el('option', { value: v, textContent: v }))), tr = Ek.turSec();
    const od = Aile.odeyen(), fa = Gunluk.fisAlan(); let isliyor = 0;
    k.append(el('form', { className: 'ekle harca', onsubmit: async e => { e.preventDefault(); const v = sayi(m.value); if (!(v > 0)) { A.say("Enter the amount."); return m.focus(); } if (isliyor) return; isliyor = 1; const oa = { ...od.al(), ...await fa.al() }; yen(y => { y.h.push({ t: t.value.trim(), m: v, p: s.value, d: bugun(), k: tr.value, ...oa }); y.pb = s.value; y.bk = pb; }); } }, t, m, s, tr, ...od.l, fa.e, el('button', { className: 'soft', textContent: "Add" })), od.alt, Gunluk.masrafDugme(x)); if (x.h.length) k.append(Ek.tabloIndir(x, tl, pb)); if (!kur) kurlar().then(() => k.isConnected && !k.contains(document.activeElement) && sakli('kur') && A.side(), () => {});
    return k;
  }

  // ---- Yedek ----
  // Yedek alma, geri yükleme ve ekranı yeni.js içinde; buradaki anahtar, yeni telefonda galeri fotoğrafını yedekteki notuna bağlar
  const anahtar = q => [q.t || '', q.lat, q.lon].join('|');

  // ---- Ana sayfa ----
  function ana() {
    aranan = null;
    const out = [], l = planlar().sort((a, b) => (a.z && a.z < bugun()) - (b.z && b.z < bugun()) || (a.a || '9').localeCompare(b.a || '9'));
    const sira = gezisi(); if (Kesif.kolay()) return ["Travel", Kesif.kolayAna(sira ? siradaki(sira) : '', sira?.c || hedef(), merhaba())];
    const ulk = Geo.countries.filter(x => B[x.c]), son = oku('son', []), one = [...new Set([...son, ...l.flatMap(Durak.ulkeler), ...Object.keys(Dikkat.l)])].filter(c => c !== yurt() && B[c] && Geo.by[c]).slice(0, 16);
    const L = secici(ulk.map(x => ({ id: x.c, n: x.n, e: x.e, a: x.a })), x => nav('rehber', x.id)), ul = L.querySelector('.list'), q = L.querySelector('#q'), hepsi = btn(`All countries (${ulk.length})`, () => { goster(1); if (sira) q.scrollIntoView({ block: 'start' }); }), kay = el('div', { className: 'kaydir etiketler' }, ...one.map(c => Nesne.boya(el('button', { className: 'etk', onclick: () => nav('rehber', c) }, el('span', { className: 'kod', ariaHidden: 'true', textContent: c }), A.bayrak({ id: c }), el('b', { textContent: ad(c) })), c)));
    const gc = sira && Durak.gecis(sira)?.c, dert = gc && gc !== sira.c ? el('div', {}, dertSatir(sira.c, 1), dertSatir(gc, 1)) : dertSatir(sira?.c, 1), goster = h => { const a = !!(h || q.value.trim()); ul.hidden = !a; kay.hidden = hepsi.hidden = a; if (!sira) dert.hidden = a; }; q.placeholder = "Search country, city or topic"; const oz = el('ul', { className: 'list', id: 'konular' }); ul.before(oz); q.addEventListener('input', () => { goster(0); oz.replaceChildren(...Ek.sonuc(q.value, hedef())); if (q.value.trim() && !oz.children.length && !ul.children.length) oz.append(el('li', {}, el('p', { role: 'status', textContent: "Nothing found. Try the name of a country or city." }))); }); goster(0);
    kapaklar(one).then(o => [...kay.children].forEach((b, i) => { const s = o[one[i]]?.[0]; if (!s) return; const im = el('img', { alt: '', onload: () => b.classList.add('foto'), onerror: () => im.remove() }); im.src = s.replace('/960px-', '/330px-'); b.prepend(im); }));
    // Üstteki biletten başka geziler: gelecek olanlar hemen altında, bitenler en sonda
    const planList = l => el('ul', { className: 'list' }, ...l.map(x => el('li', {}, el('button', { onclick: () => nav('plan', x.id) }, el('span', { textContent: x.ad }), el('em', { textContent: x.a ? tarih(x.a + 'T12:00') : "no date" }))))), biten = l.filter(x => x.z && x.z < bugun()), obur = l.filter(x => !biten.includes(x) && x.id !== sira?.id), gelecek = obur.length ? [h2("My other trips"), planList(obur)] : [];
    const lazim = [h2("Anytime"), el('div', { className: 'kare' }, ...[['📍', "Near me", 'yakin'], ...sira ? [['🛏️', "My hotel", 'otelim', sira.c]] : [], ['💱', "Convert money", 'para'], ['💬', "Phrases", 'konus', sira?.c], ...sira && sira.c !== yurt() ? [['🍽️', "Food card", 'yemek', sira.c]] : [], ['📷', "Pose guide", 'poz']].map(([e, t, k, c]) => el('button', { onclick: () => nav(k, ...c ? [c] : []) }, Ikon(e), el('span', {}, el('b', { textContent: t }), Canli.bilgi(k, sira?.c)))))];
    // Gezisi olan önce biletini görür. Olmayana kapak soruyu sorar; yazmaya başlayınca sonuçlar hemen altında çıkar
    if (sira) out.push(siradaki(sira), dert, Planek.onde(), Bugunum.kart(), Turum.onde(), ...TurEk.onde(), Yeni.hatirla(), ...gelecek, ...lazim, h2("What are you looking for?"), L, ...Kesif.istekAna());
    else { const kap = el('section', { className: 'tepe nereye' }, el('div', { className: 'ustu' }, dev("Where are you going?"), q)); resimle(kap, one[0]); q.addEventListener('focus', () => setTimeout(() => q.scrollIntoView({ block: 'start' }), 250)); out.push(kap, L, dert, merhaba(), Planek.onde(), Turum.onde(), ...TurEk.onde(), Bugunum.kart(), Yeni.hatirla(), ...Kesif.istekAna(), kay, hepsi, btn("🌍 Where could I go?", () => nav('nereye')), ...lazim); }
    out.splice(sira ? 1 : 2, 0, Kesif.kolayDon());
    // Araçlar işine göre öbeklenir, her öbekte en çok altı satır. Üstteki düğmeler öbeğe indirir. Gezideyken yolda lazım olanlar öne geçer
    const hep = Object.fromEntries([...Secim.KARE(), ...Ek.KARE(), ...Arac.KARE(), ...Bugunum.KARE(), ...Yeni.KARE(), ...Kesif.KARE(), ...Aile.KARE(), ...Yakin2.KARE(), ...Saglam.KARE(), ...Planek.KARE(), ...Ani.KARE(), ...TurEk.KARE(), ['🎫', "My tours", 'turlar']].map(x => [x[2], x]));
    const alti = Object.fromEntries([...Kesif.OBEK(), ...Yeni.OBEK.once, ...Yeni.OBEK.yolda, ...Aile.OBEK.once, ...Aile.OBEK.sonra, ...Yakin2.OBEK, ...Saglam.OBEK, ...Planek.OBEK, ...Ani.OBEK(), ...TurEk.OBEK, ['senlik', "2027 carnivals and big matches"], ['kars', "See two countries side by side"], ['karne', "Count the countries you have visited"], ['bavul', "Built from the weather and trip length"], ['bagaj', "Bag sizes, power banks, liquids"], ['belge', "Add one, or paste a confirmation email"], ['cevrimhazir', "Download the map and what is missing"], ['turlar', "Date, time and meeting point of your tour"], ['bugunne', "Five nearby picks for the weather"], ['sehirden', "Train, bus or plane?"], ['deniz', "Sea temperature, waves and sunburn risk"], ['bolus', "Who owes whom?"], ['yerim', "Save your spot, find your way back"], ['gunes', "When is the light best?"], ['namaz', "Times and Qibla direction"], ['saat', "Check the time before you call"], ['cevir', "Miles, shoes, degrees"]]);
    const evrak = [["Documents", 'belge', 'kisiler', 'cocuk', 'girisformu', 'kagit', 'dilekce'], ["Bags and shopping", 'bavul', 'bagaj', 'kimlik', 'sepet', 'evden']], yolda = [["Getting around", 'pusula', 'gece', 'sehirden', 'yerim', 'kiralik', 'cevrimhazir'], ["While you are there", 'bugunne', 'deniz', 'gunes', 'namaz', 'turlar', 'gemi'], ["Translate and calculate", 'adi', 'dinle', 'doktor', 'cevir', 'bolus'], ["People at home", 'vardim', 'evdekiler', 'saat', 'ilacsaat']];
    const G = [...sira?.a && sira.a <= bugun() ? [...yolda, ...evrak] : [...evrak, ...yolda], ["Countries", ...sira ? ['nereye'] : [], 'istek', 'kars', 'senlik', 'karne']], in_ = i => () => document.getElementById('obek' + i)?.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
    out.push(h2("All tools"), el('div', { className: 'kaydir cip' }, ...G.map(([t], i) => el('button', { textContent: t, onclick: in_(i) }))));
    for (const [i, [t, ...l]] of G.entries()) out.push(Object.assign(h2(t), { id: 'obek' + i }), ...sira && i === G.length - 1 ? [kay, hepsi] : [], el('ul', { className: 'obek' }, ...l.map(k => el('li', {}, el('button', { onclick: () => nav(k) }, Ikon(hep[k][0]), el('span', {}, el('b', { textContent: hep[k][1] }), el('small', { textContent: Canli.ana(k, alti[k]) })))))));
    if (biten.length) out.push(h2("My past trips"), planList(biten));
    out.push(h2("Settings"), el('ul', { className: 'list' }, ...[['💾', "Backup", 'yedek'], ['🌐', DIL === 'tr' ? "Language, text size" : "Language, text size · Türk" + '\u00e7e', 'ayar']].map(([e, t, k]) => el('li', {}, el('button', { onclick: () => nav(k) }, Ikon(e), el('span', { textContent: t }))))));
    return ["Travel", out];
  }
  // Ülke isteyen ekran ülkesiz açılırsa tahmin edilmez, sorulur. Acil numarada yalnız süren gezinin ülkesi kendiliğinden kullanılır
  const SOR = new Set('vize otelmesaj temsil dert hazir internet varis nakit dikkat kural saglik iklim tutar kimle vergi otelim lezzet yemek tatil surus gez rehber alistir kart gece cocuk doktor polis'.split(' '));
  function ulkeSor(k, alt) {
    const d = p('', 'uyar'), l = [...new Set([...gezilerim().flatMap(x => [x.c, ...Durak.ulkeler(x)]), ...oku('son', []), yurt()])].filter(c => B[c] && Geo.by[c]).slice(0, 5), sec = c => { yaz('son', [c, ...oku('son', []).filter(x => x !== c)].slice(0, 6)); nav(k, c, alt); }, sat = c => el('li', {}, el('button', { onclick: () => sec(c) }, A.bayrak({ id: c }), el('span', { textContent: ad(c) }))); d.setAttribute('role', 'status');
    if (k === 'rehber') { // gezi planlayan kişi (kolay ekran): sık gidilen ülkeler ve şehir de bulan arama
      const S = secici(Geo.countries.filter(x => B[x.c]).map(x => ({ id: x.c, n: x.n, e: x.e, a: x.a })), x => sec(x.id)), q = S.querySelector('#q'), oz = el('ul', { className: 'list' }), sik = el('div', {}, h2("Popular countries"), el('ul', { className: 'list' }, ...[...new Set([...l, ...Object.keys(Dikkat.l)])].filter(c => c !== yurt() && B[c] && Geo.by[c]).slice(0, 8).map(sat)), h2("All countries"));
      q.placeholder = "Search country, city or topic"; S.querySelector('.list').before(oz, sik); q.addEventListener('input', () => { sik.hidden = !!q.value.trim(); oz.replaceChildren(...sik.hidden ? Ek.sonuc(q.value, '') : []); }); return ["Where are you going?", [S]];
    }
    return ["Which country?", [p(k === 'dert' ? "Choose the country you are in to see the right emergency numbers." : "The information depends on the country. Choose the one you want."), btn("📍 The country I am in now", async () => { d.textContent = "Finding your location…"; try { const q = await konum(), h = await Geo.locate(q.lon, q.lat); if (h?.c) return sec(h.c); } catch {} d.textContent = "Could not get your location. Choose the country below."; }, 'main'), d, el('ul', { className: 'list' }, ...l.map(sat)), h2("All countries"), secici(Geo.countries.filter(x => B[x.c]).map(x => ({ id: x.c, n: x.n, e: x.e, a: x.a })), x => sec(x.id))]];
  }
  const kim = e => [e.tagName, e.type, e.getAttribute('aria-label') || e.labels?.[0]?.firstChild?.data || e.labels?.[0]?.textContent || e.textContent, e.placeholder].join('|'), DUGME = 'a,button,input,select,textarea,summary';
  // Yarım kalan yazı: ekran tazelenince yeni kutuya taşınır, kutudan çıkınca kaydedilir
  addEventListener('focusin', e => { if (e.target.matches?.('input,textarea')) e.target._ilk = e.target.value; });
  let cizilen = null; const EKRAN = { seyahat: ana, yakin: yakinimda, gez, konus, internet, varis, dikkat, hazir, dert, otelim, nakit, ayar, rehber, plan, para: () => ["Convert money", [cevirici()]], ...Turum.ekran, ...Arac.ekran, ...Ek.ekran, ...Secim.ekran, ...Bugunum.ekran, ...Yeni.ekran, ...Kesif.ekran, ...Poz.ekran, ...Aile.ekran, ...Yakin2.ekran, ...Saglam.ekran, ...Ani.ekran, ...Temsil.ekran, ...Evrak.ekran, ...Planek.ekran, ...Gunluk.ekran, ...TurEk.ekran };
  return {
    konum,
    varMi: k => Object.hasOwn(EKRAN, k), onumde, bitenler, ulkeler: () => Geo.countries.filter(x => B?.[x.c]),
    ulke: (k, a, b) => Yeni.ulke(k, a) || TurEk.ulke(k, a) || Yakin2.ulke(k, a) || Saglam.ulke(k, a) || Planek.ulke(k, a) || Temsil.ulke(k, a) || Evrak.ulke(k, a) || Gunluk.ulke(k, a) || Kesif.ulke(k, a) || ({ yakin: b, rehber: a, lezzet: a, alacak: a, bedava: a, alistir: a, onbilet: a, metro: a, senlik: a, kart: a, saglik: a, surus: a, iklim: a, sehirden: a, tutar: a, kars: a, internet: a, varis: a, dikkat: a, hazir: a, dert: a, otelim: a, nakit: a, bavul: a, tatil: a, yemek: a, kural: a, vergi: a, donus: a, kimle: a, gez: a, konus: a, plan: hamPlan().find(x => x.id === a)?.c, gun: (x => x && Durak.durakta(x, +b || 1).c)(planlar().find(x => x.id === a)), cevrimhazir: planlar().find(x => x.id === a)?.c || a, donusgunu: planlar().find(x => x.id === a)?.c, ozet: planlar().find(x => x.id === a)?.c, tur: Turum.ulke(a) })[k],
    async kur(a) { A = a; const Y = { osm, en, vizeYolu, yok: (t, d = "Go to Travel", ...k) => [p(t), btn(d, () => nav(...k.length ? k : ['seyahat']), 'main')], hepsi: () => A.hepsi(), evYaz: v => A.ev(v), fark, fis, cev, birim, kisa, el, nav, p, h2, btn, dis, oku, yaz, sakli, kurlar, say, sayi, tarih, bugun, konum, yol, harita, ad, planlar, gezisi, geziAdi, hazirOku, hazirYaz, hedef, ortak, isi, planEkle, planDegis: degis, side: () => A.side(), bilgi: c => B[c], ulkeler: () => Geo.countries.filter(x => B[x.c]).sort((a, b) => a.n.localeCompare(b.n, DIL)), hava: havaAl, havaAdi: k => hava(k), gezBolge, gezAl: (c, f) => al("gez-en-" + c + '-' + f.id, 24 * 14, () => gezListe(f)), cevrem, plusBtn, diller: c => dilOf(c), ses, nesne, al, getir, yurt, kapaklar, resimle, dev, yeniPlan, sehirSec, fotolar: () => A.fotolar(), sade: A.sade, bayrak: A.bayrak, geziler: () => A.geziler(), goster: (...a) => A.goster(...a), renkler: () => A.renkler(), haritada: (...a) => A.haritada(...a), en, fotoEkle: (...a) => A.fotoEkle(...a), orta: c => { const f = Geo.by[c]?.f?.c; return f && { lat: f[1], lon: f[0] }; }, uyar: t => A.say(t), metre, uzak }; Durak.kur(Y); Canli.kur(Y); Bugunum.kur(Y); Yeni.kur(Y); Kesif.kur(Y); Aile.kur(Y); Ani.kur(Y); Temsil.kur(Y); Evrak.kur(Y); Gunluk.kur(Y); Yakin2.kur(Y); Saglam.kur(Y); Planek.kur(Y); Turum.kur(Y); TurEk.kur(Y); Arac.kur(Y); Ek.kur(Y); Secim.kur(Y); Poz.kur(Y); B = await fetch('bilgi.json').then(r => r.json()); ulkeAl(); },
    ciz(k, ...a) {
      if (!B) return; // ülke bilgisi inmeden dokunuldu: açılış bitince app.js adresteki ekranı kendisi çizer
      const bilinmez = () => SOR.has(k) && !(Geo.by[a[0]] && B[a[0]]); if (bilinmez()) { const s = /^(dert|gece|cocuk|doktor|polis)$/.test(k) && gezilerim().find(x => x.a && (x.a <= bugun() || k === 'cocuk')); if (s) a = [k !== 'dert' && Durak.durakta(s).c || s.c, ...a.slice(1)]; }
      const [t, out] = bilinmez() ? ulkeSor(k, a[1]) : EKRAN[k](...a), c = this.ulke(k, ...a), M = c && Geo.by[c], g = document.getElementById('body'), P = document.getElementById('panel'), ayni = cizilen === location.hash, y = P.scrollTop;
      const od = ayni && document.activeElement !== g && g.contains(document.activeElement) ? document.activeElement : null, adi = od && kim(od), no = od ? [...g.querySelectorAll(DUGME)].filter(e => kim(e) === adi).indexOf(od) : -1; cizilen = location.hash;
      Sayfa.baslik(t);
      A.yol([["World", []], Ani.gezide(k) ? ["Trips", ['geziler']] : ["Travel", ['seyahat']], M && k !== 'tur' && [M.n, ['rehber', c]], k === 'gez' && M && a[1] && ["Places", ['gez', c]], k === 'poz' && a[0] && ["Pose guide", ['poz']], /^(tur|turyeni|defter|gezilen|kartal)$/.test(k) && ["My tours", ['turlar']]].filter(Boolean));
      g.replaceChildren(...out); Sayfa.kaydi();
      if (ayni) { P.scrollTop = y; const e = od && [...g.querySelectorAll(DUGME)].filter(e => kim(e) === adi)[no]; if (e) { e.focus({ preventScroll: true }); if ('_ilk' in od && od.value !== od._ilk && !/^(checkbox|radio|file)$/.test(od.type)) { e.value = od.value; e.addEventListener('blur', () => e.dispatchEvent(new Event('change', { bubbles: true })), { once: true }); } } } // aynı ekran tazelenince yer ve imleç korunur
    },
    geri(k, a) { const c = this.ulke(k, ...a); return Yeni.geri(k, a) || TurEk.geri(k, a) || Kesif.geri(k, a) || Yakin2.geri(k, a) || Saglam.geri(k, a) || Planek.geri(k, a) || Aile.geri(k, a) || Ani.geri(k, a) || Temsil.geri(k, a) || Evrak.geri(k, a) || Gunluk.geri(k, a) || (k === 'seyahat' ? [] : k === 'yakin' && c ? (a[0] !== '0' ? ['yakin', '0', c] : ['rehber', c]) : k === 'gez' && a[1] ? ['gez', c, a[2] ? a[1] : null] : k === 'dert' && a[1] ? ['dert', c] : /^(gez|konus|internet|varis|dikkat|hazir|dert|otelim|nakit|bavul|tatil|yemek|kural|vergi|donus|kimle|iklim|sehirden|tutar|kars|saglik|surus|kart|senlik|lezzet|alacak|bedava|alistir|onbilet|metro)$/.test(k) && Geo.by[c] ? ['rehber', c] : /^(gun|donusgunu|cevrimhazir)$/.test(k) && planlar().some(x => x.id === a[0]) ? ['plan', a[0]] : k === 'ozet' ? (planlar().some(x => x.id === a[0]) ? ['plan', a[0]] : ['gezi', a.join('-')]) : (k === 'yakin' || k === 'belge') && a[0] ? [k] : k === 'tur' || k === 'turyeni' ? ['turlar'] : k === 'poz' && a[0] ? ['poz', a[1] ? a[0] : null] : ['seyahat']); },
    // Yeni telefonda galeri taranırken yedekteki not ve yer bilgisini fotoğrafa bağla
    bekleyen(l) { const b = oku('bekle', null); if (!b || !Object.keys(b).length) return l; let n = 0; const o = l.map(q => { const k = anahtar(q), e = b[k]; if (!e) return q; delete b[k]; n++; return { ...q, ...e }; }); if (n) yaz('bekle', b); return o; }
  };
})();
