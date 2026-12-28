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
    ['yemek', '🍽️', 'Restoran', '["amenity"~"^(restaurant|fast_food)$"]', 'restoran', ['amenity:restaurant', 'amenity:fast_food']],
    ['kafe', '☕', 'Kafe', '["amenity"="cafe"]', 'kafe', ['amenity:cafe']],
    ['helal', '🥙', 'Helal yemek', '["diet:halal"~"^(yes|only)$"]', 'helal restoran', null],
    ['market', '🛒', 'Market', '["shop"~"^(supermarket|convenience)$"]', 'market', ['shop:supermarket', 'shop:convenience']],
    ['eczane', '💊', 'Eczane', '["amenity"="pharmacy"]', 'eczane', ['amenity:pharmacy']],
    ['hastane', '🏥', 'Hastane', '["amenity"~"^(hospital|clinic)$"]', 'hastane', ['amenity:hospital', 'amenity:clinic']],
    ['atm', '🏧', 'ATM', '["amenity"~"^(atm|bank)$"]', 'ATM', ['amenity:atm', 'amenity:bank']],
    ['doviz', '💱', 'Döviz', '["amenity"="bureau_de_change"]', 'döviz bürosu', ['amenity:bureau_de_change']],
    ['durak', '🚇', 'Metro ve tren', '["railway"~"^(station|halt|tram_stop|subway_entrance)$"]', 'metro istasyonu', ['railway:station', 'railway:halt', 'railway:tram_stop', 'railway:subway_entrance']],
    ['otobus', '🚌', 'Otobüs', '["highway"="bus_stop"]', 'otobüs durağı', ['highway:bus_stop']],
    ['taksi', '🚕', 'Taksi', '["amenity"="taxi"]', 'taksi durağı', ['amenity:taxi']],
    ['otel', '🛏️', 'Konaklama', '["tourism"~"^(hotel|hostel|guest_house|apartment)$"]', 'otel', ['tourism:hotel', 'tourism:hostel', 'tourism:guest_house', 'tourism:apartment']],
    ['tuvalet', '🚻', 'Tuvalet', '["amenity"="toilets"]', 'umumi tuvalet', ['amenity:toilets']],
    ['cesme', '🚰', 'Çeşme', '["amenity"="drinking_water"]', 'içme suyu çeşmesi', ['amenity:drinking_water']],
    ['emanet', '🔐', 'Bavul emaneti', '["amenity"~"^(luggage_locker|locker)$"]', 'bavul emanet', ['amenity:luggage_locker', 'amenity:locker']],
    ['camasir', '🧺', 'Çamaşırhane', '["shop"="laundry"]', 'çamaşırhane', ['shop:laundry']],
    ['park', '🛝', 'Çocuk parkı', '["leisure"="playground"]', 'çocuk parkı', ['leisure:playground']],
    ['polis', '👮', 'Polis', '["amenity"="police"]', 'polis karakolu', ['amenity:police']],
    ['benzin', '⛽', 'Benzinlik', '["amenity"="fuel"]', 'benzin istasyonu', ['amenity:fuel']],
    ['cami', '🕌', 'Cami', '["amenity"="place_of_worship"]["religion"="muslim"]', 'cami', ['amenity:place_of_worship']],
    ['danisma', 'ℹ️', 'Turist danışma', '["tourism"="information"]["information"~"^(office|visitor_centre)$"]', 'turist danışma', null],
    ...Yeni.TUR, ...Yakin2.TUR
  ];
  const CAMI = /cami|mescid|mosque|masjid|mosqu[ée]e|moschee|moschea|mezquita|mesquita|mečet|мечеть|džamija|xhami|مسجد|جامع|清真寺|모스크|モスク/i;
  let yer = null, yakin = {}; // son konum ve sonuçlar
  function yakinimda(tur, c) {
    const T = TUR.find(x => x[0] === tur), kutu = el('div', { id: 'sonuc' }), out = [];
    if (T) out.push(kutu, h2('Başka ne arıyorsun?'));
    out.push(...Yeni.yakinGrup(TUR, x => { const b = el('button', { className: x === T ? 'on' : '', onclick: () => nav('yakin', x[0], c) }, Ikon(x[1]), x[2]); b.setAttribute('aria-pressed', x === T); return b; }));
    // Gizlilik: aramadan önce görünsün, ama ekranın başını kaplamasın
    const gizli = p('Ararken yaklaşık konumun harita servisine gider, adın ve fotoğrafların gitmez. Bulunan yerler bu telefonda kalır.', 'dip'); T ? out.push(gizli) : out.unshift(gizli, Yakin2.saklaDugme());
    if (T) ara(T, kutu);
    return [T ? 'Yakındaki: ' + T[2].toLocaleLowerCase(DIL).replace('atm', 'ATM') : 'Yakınımda', out];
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
      if (!kutu.firstChild) kutu.replaceChildren(p(`${T[2]} aranıyor…`)); // saklı liste de ülke bulunana kadar boş görünmesin
      const yk = l[0] && `${l[0].lat.toFixed(1)},${l[0].lon.toFixed(1)}`; if (yk && yerUlke[0] !== yk) { const c = (await Geo.locate(l[0].lon, l[0].lat).catch(() => null))?.c; if (c) yerUlke = [yk, c]; } const ulk = yk && yerUlke[0] === yk ? yerUlke[1] : null; if (!kutu.isConnected) return;
      const satir = (e, durum) => el('li', {}, el('div', {}, el('b', { textContent: isim(e.t) || T[2] }), ...durum, el('i', { textContent: [e.m != null && metre(e.m), e.t.adres, e.t.cuisine?.replace(/[;_]/g, ' '), e.t['diet:halal'] && 'helal', ...Yeni.etiket(e.t), !(durum.length && /^\s*24\/7\s*$/.test(e.t.opening_hours)) && Yeni.saatler(e.t.opening_hours)].filter(Boolean).join(' · ') })), el('div', { className: 'yandugme' }, Object.assign(dis('Yol tarifi', yol(e, !yer?.ad && e.m != null && e.m < 2500 ? 'walking' : ''), 'mini'), { ariaLabel: `${isim(e.t) || T[2]}, yol tarifi` }), isim(e.t) && ulk ? plusBtn(ulk, isim(e.t), e) : '')),
        L2 = l.length ? Yakin2.liste(l, { tur: T[0], ulk, satir, ...not ? {} : { zengin: () => zengin(T, l), uzakta: () => uzakta(T, l) } }) : null;
      kutu.replaceChildren(not ? p(not, 'uyar') : '', yer?.ad ? p(`${yer.ad} merkezinin çevresi. Uzaklıklar şehrin merkezinden ölçüldü.`, 'dip') : '', ...(l.length ? [L2.dugum] : [p('6 km içinde kayıtlı bir yer bulunamadı.')]), ...Yeni.yakinNot(T[0]), l.length ? btn('🗺️ Hepsini haritada gör', () => A.haritada((L2.gorunen().length ? L2.gorunen() : l).map(e => ({ n: isim(e.t) || T[2], a: e.m != null ? metre(e.m) : '', lat: e.lat, lon: e.lon })))) : '', git(yer), yer?.ad ? btn('Bulunduğum yerde ara', () => ara(T, kutu, 1)) : btn('Konumumu yenile', () => ara(T, kutu, 1)), yer?.ad ? '' : durakta, p('Yerler: © OpenStreetMap katkıda bulunanları. Kapanmış ya da eksik yerler olabilir.', 'dip'));
    };
    const git = o => dis(`${T[2]} için Google Haritalar'ı aç`, harita(T[4], o));
    // Bugünkü durağın merkezi: konum yoksa ya da evden bakılıyorsa çevresi aranır, uzaklık merkezden ölçülür
    const dk = Durak.durakta(gezisi()), durakta = dk.lat != null ? btn(`📍 ${dk.ad} çevresinde ara`, () => { yer = { lat: dk.lat, lon: dk.lon, z: Date.now(), ad: dk.ad }; yakin = {}; ara(T, kutu); }) : '';
    try {
      if (!yer || yeni || Date.now() - yer.z > 18e4) { kutu.replaceChildren(p('Konumun bulunuyor…')); yer = { ...await konum(), z: Date.now() }; yakin = {}; }
    } catch { const s = await Yakin2.sehirden(T[0], null) || Yeni.yakinEski(T[0], null); if (s) return liste(s.l, s.not); return kutu.replaceChildren(p('Konumuna ulaşamadım. Telefonunun ayarlarından konum iznini aç ya da doğrudan haritada ara.'), durakta, git(), btn('Yeniden dene', () => ara(T, kutu, 1))); }
    if (!yakin[T[0]]) {
      kutu.replaceChildren(p(`${T[2]} aranıyor…`)); const la = yer.lat.toFixed(3), lo = yer.lon.toFixed(3);
      try {
        let l = [], h; if (T[5]) try { l = await photon(T[5], yer); if (T[0] === 'cami') l = l.filter(e => CAMI.test(e.t.name || '')); } catch (e) { h = e; }
        if (l.length < 3) try { const v = new Set(l.map(e => e.id)); for (const r of [1500, 6000]) { const y = (await osmDene(`[out:json][timeout:20];${cevresi(T, r, la, lo)}out tags center 120;`)).filter(e => !v.has(e.id)).map(e => ({ ...e, zn: 1 })); if (y.length > 2 || r === 6000) { l = [...l, ...y]; break; } } } catch (e) { if (!l.length && (h || !T[5] || T[0] === 'cami')) throw e; }
        yakin[T[0]] = l.map(e => ({ ...e, m: uzak(yer, e) })).sort((a, b) => a.m - b.m).slice(0, 40); if (!yer.ad) Yeni.yakinSakla(T[0], yakin[T[0]]);
      } catch (e) { console.warn(e); const s = await Yakin2.sehirden(T[0], yer) || Yeni.yakinEski(T[0], yer); if (s && kutu.isConnected) return liste(s.l, s.not); return kutu.isConnected && kutu.replaceChildren(p('Arama sunucusu şu an yanıt vermiyor ya da internet yok. Google Haritalar\'da arayabilirsin.'), git(yer), btn('Yeniden dene', () => ara(T, kutu))); }
    }
    if (kutu.isConnected) liste(yakin[T[0]]);
  }

  // ---- Gezilecek yerler: Vikipedi'de konumu bu bölgede olan maddeler, en çok bağlantı alan üstte ----
  const TURLER = [['Müze', /museum|gallery|müze|galeri/i], ['Cami', /mosque|cami\b|camii|mescid/i], ['Kilise ve manastır', /church|cathedral|basilica|abbey|monastery|chapel|kilise|katedral|bazilika|manastır/i], ['Kale ve sur', /castle|fort(ress|ification)?\b|citadel|city wall|city gate|kale(si)?\b|hisar|surlar/i], ['Saray', /palace|château|saray|köşk|kasrı/i], ['Tapınak', /temple|shrine|pagoda|synagogue|stupa|tapına|sinagog/i], ['Antik yer', /archaeolog|ancient|ruins|roman (theat|amphi|bath)|pyramid|necropolis|tomb|mausoleum|antik|ören|arkeoloj|piramit|türbe|anıt ?mezar/i], ['Plaj', /beach|plaj/i], ['Park ve doğa', /national park|nature reserve|botanical|waterfall|cave\b|canyon|volcano|public garden|\bpark in\b|urban park|public park|gardens? in|zoo\b|aquarium|milli park|şelale|mağara|kanyon|botanik|hayvanat|akvaryum|korusu|parkı/i], ['Anıt, kule ve köprü', /monument|memorial|tower|bridge|obelisk|statue|fountain|landmark|triumphal|observation|anıt|kule|köprü|dikilitaş|heykel|çeşme|sarnıc|cistern/i], ['Meydan ve çarşı', /\bsquare\b|market(place)?\b|bazaar|promenade|historic (district|cent)|old town|meydan|çarşı|pazarı|bedesten/i], ['Tiyatro ve opera', /opera house|theat(re|er) (in|building)|concert hall|opera binası/i], ['Eğlence parkı', /amusement park|theme park|eğlence parkı/i], ['Gezilecek yer', /tourist attraction|world heritage|dünya mirası|turistik/i]];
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
      kutu.replaceChildren(p('Gezilecek yerler aranıyor…'));
      try {
        const { v, z, eski } = await al('gez-' + c + '-' + f.id, 24 * 14, () => gezListe(f)); if (!kutu.isConnected) return;
        const say = {}; for (const x of v) say[x.t] = (say[x.t] || 0) + 1;
        const ciz = () => {
          const l = v.filter(x => !tur || x.t === tur), sec = v.length > 8 ? el('select', { className: 'field', ariaLabel: 'Tür', onchange: e => { tur = e.target.value; son = 20; ciz(); } }, el('option', { value: '', textContent: `Hepsi (${v.length})` }), ...Object.entries(say).sort((a, b) => b[1] - a[1]).map(([k, n]) => el('option', { value: k, textContent: `${k} (${n})` }))) : ''; if (sec) sec.value = tur;
          kutu.replaceChildren(...[...v.length ? [p('En çok bilinenler üstte.' + (eski ? ` İnternet yok, ${tarih(z)} tarihli liste.` : '')), btn('🗺️ Hepsini haritada gör', () => A.haritada(l.slice(0, 60).map(x => ({ n: x.n, a: x.t, lat: x.lat, lon: x.lon })))), sec, el('ul', { className: 'gezi yerler' }, ...l.slice(0, son).map(x => el('li', {}, x.r ? el('img', { src: x.r, alt: '', loading: 'lazy' }) : el('span', { className: 'bos' }, Ikon('map-pin')), el('div', {}, el('b', { textContent: x.n }), el('i', { textContent: x.t }), x.m ? el('i', { textContent: x.m }) : '', el('div', { className: 'mini2' }, Object.assign(dis('Yol tarifi', yol(x), 'mini'), { ariaLabel: `${x.n}, yol tarifi` }), plusBtn(c, x.n, x), Kesif.yerDugme(c, x)))))), l.length > son ? btn(`Daha fazla göster (${l.length - son})`, () => { son += 40; ciz(); }) : ''] : [p('Bu yer için Vikipedi\'de kayıt bulunamadı. Haritada arayabilirsin.')], git, p('Açtığın liste telefonda saklanır, sonra internetsiz de açılır. Kaynak: Vikipedi (CC BY-SA). Açılış saatlerini gitmeden kontrol et.', 'dip')].filter(Boolean));
        }; ciz();
      } catch (e) { console.warn('gez', e.message); if (kutu.isConnected) kutu.replaceChildren(p('Liste alınamadı. İnternetini kontrol et.'), btn('Yeniden dene', yap), git); }
    }; yap();
  }
  // Bir noktanın ili ya da bölgesi: çevrimdışı hazırlık o yerin listesini önceden indirir
  const gezBolge = async (c, o) => { const M = await Geo.load(c), L = M.flat && M.r[0] && M.kids[M.r[0].id] || M.r; return L.find(f => Geo.has(f, o.lon, o.lat)) || null; };
  function gez(c, r, d) {
    const M = A.harita(), f = M?.by[d] || M?.by[r], out = [];
    const gz = gezisi(c); if (gz) out.push(btn('🗓️ Plana dön', () => nav('plan', gz.id)));
    if (!f) { const L = M ? (M.flat && M.r[0] && M.kids[M.r[0].id] ? M.kids[M.r[0].id] : M.r) : [], S = secici(L, x => nav('gez', c, x.p || x.id, x.p ? x.id : null), 1); out.push(p('Önce gideceğin yeri seç. Haritadan da dokunabilirsin.'), ...Ek.yerBul(c, (r, d) => nav('gez', c, r, d), S), S.kutu); return [`${ad(c)}: gezilecek yerler`, out]; }
    const kutu = el('div'); out.push(kutu); const ks = !d && M.kids[r] || []; if (ks.length) out.push(h2('Daha dar bir yer seç'), secici(ks, x => nav('gez', c, r, x.id)));
    listele(kutu, c, f, dis('Google Haritalar\'da ara', harita('gezilecek yerler ' + f.n + ' ' + ad(c))));
    return [`${f.n}: gezilecek yerler`, out];
  }
  // disari: arama kutusu dışarıda; { kutu, ara, ilk } döner. ilk: yazıyla aynı ya da onunla başlayan tek yeri açar
  function secici(L, f, disari) { const ul = el('ul', { className: 'list' }), uyan = q => L.filter(x => !q || A.sade([x.n, x.e || '', ...x.a || []].join(' ')).includes(A.sade(q))), doldur = q => ul.replaceChildren(...uyan(q).sort((a, b) => a.n.localeCompare(b.n, DIL)).slice(0, 300).map(x => el('li', {}, el('button', { onclick: () => f(x) }, A.bayrak(x), el('span', { textContent: x.n }))))); doldur(''); if (disari) return { kutu: ul, ara: doldur, ilk: q => { const s = A.sade(q), l = L.filter(x => [x.n, x.e || '', ...x.a || []].some(n => A.sade(n) === s)), u = l.length ? l : uyan(q); if (u.length > 1) { ul.firstChild?.querySelector('button').focus(); return true; } if (u[0]) f(u[0]); return !!u[0]; } }; return el('div', {}, L.length > 12 ? el('input', { className: 'field', type: 'search', id: 'q', placeholder: 'Ara', ariaLabel: 'Yer ara', oninput: e => doldur(e.target.value.trim()) }) : '', ul); }

  // ---- Hava ----
  const HAVA = [[0, '☀️', 'Açık'], [2, '⛅', 'Parçalı bulutlu'], [3, '☁️', 'Kapalı'], [48, '🌫️', 'Sisli'], [57, '🌦️', 'Çisenti'], [67, '🌧️', 'Yağmurlu'], [77, '🌨️', 'Karlı'], [82, '🌧️', 'Sağanak'], [86, '🌨️', 'Kar sağanağı'], [99, '⛈️', 'Fırtınalı']], hava = k => HAVA.find(x => k <= x[0]) || HAVA[2];
  // Sıcaklık: ABD'de yaşayan için Fahrenhayt
  const isi = c => yurt() === 'US' ? Math.round(c * 9 / 5 + 32) + '°F' : Math.round(c) + '°';
  const havaAl = o => al(`hava-${o.lat.toFixed(1)},${o.lon.toFixed(1)}`, 3, async () => { const r = await getir(`https://api.open-meteo.com/v1/forecast?latitude=${o.lat.toFixed(2)}&longitude=${o.lon.toFixed(2)}&current=temperature_2m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto&forecast_days=7`); return { s: r.current.temperature_2m, k: r.current.weather_code, g: r.daily.time.map((t, i) => [t, r.daily.weather_code[i], r.daily.temperature_2m_max[i], r.daily.temperature_2m_min[i], r.daily.precipitation_probability_max[i]]) }; });
  const giy = g => { const u = g[2]; return (u >= 28 ? 'Bugün ince giyin, şapka ve su al.' : u >= 20 ? 'Bugün tişört yeter, akşama ince bir hırka al.' : u >= 12 ? 'Bugün ceket al.' : u >= 4 ? 'Bugün mont giy.' : 'Bugün kalın mont, bere ve eldiven giy.') + (g[4] >= 50 ? ' Şemsiyeni unutma.' : ''); };
  function havaKutu(o, ad) {
    const k = el('div', { className: 'hava' }, p('Hava durumu yükleniyor…'));
    havaAl(o)
      .then(({ v, z, eski }) => k.replaceChildren(el('b', {}, Ikon(hava(v.k)[1]), `${ad}: ${isi(v.s)}, ${hava(v.k)[2].toLocaleLowerCase(DIL)}`), el('div', { className: 'gunler' }, ...v.g.map(g => { const e = el('div', { title: hava(g[1])[2] }, el('small', { textContent: new Date(g[0] + 'T12:00').toLocaleDateString(YEREL, { weekday: 'short' }) }), Ikon(hava(g[1])[1]), el('b', { textContent: isi(g[2]).replace('F', '') }), el('small', { textContent: isi(g[3]).replace('F', '') }), el('small', { textContent: g[4] == null ? '' : yuz(g[4]) })); return e; })), p(giy(v.g[0]), 'uyar'), el('p', { className: 'dip' }, eski ? `İnternet yok, ${tarih(z)} tarihli tahmin. ` : 'Alttaki yüzde yağış olasılığı. ', el('a', { href: 'https://open-meteo.com/', target: '_blank', rel: 'noopener', textContent: 'Hava: Open-Meteo.com' }))), () => k.replaceChildren(p('Hava durumu alınamadı, internet gerekiyor.')));
    return k;
  }

  // ---- Para ----
  const kurlar = () => al('kur', 12, async () => { const r = await getir('https://open.er-api.com/v6/latest/TRY'); if (r.result !== 'success') throw Error('kur'); return { t: r.time_last_update_unix * 1000, r: r.rates }; });
  // Para kuruşluysa iki hane yazılır (23,50 TL), tam sayıysa kuruş yazılmaz
  const say = (n, k) => { const h = Math.abs(n) >= 100 ? 0 : 2; return n.toLocaleString(YEREL, { maximumFractionDigits: h, minimumFractionDigits: h && /^(TL|[A-Z]{3})$/.test(k) && Math.round(n * 100) % 100 ? 2 : 0 }) + ' ' + k; }, sayi = s => { s = String(s).trim().replace(/\s/g, ''); if (/,\d{1,2}$/.test(s) || /^\d{1,3}(\.\d{3})+(,\d+)?$/.test(s)) s = s.replace(/\./g, '').replace(',', '.'); else s = s.replace(/,/g, ''); const n = parseFloat(s); return isFinite(n) ? n : 0; };
  // Cep tablosu: 5, 10, 20 … 1.000 katları. Paranın küçüklüğüne göre 10'un katıyla büyür (yen 500 ile, dinar 0,5 ile başlar)
  const cepSatir = (r, k) => { const u = r[k] / (r.EUR || r[k]), c = u >= .5 && u <= 12 ? 0 : Math.floor(Math.log10(u / 1.5)); return [5, 10, 20, 50, 100, 200, 500, 1000].map(x => c < 0 ? x / 10 ** -c : x * 10 ** c); };
  function cevirici(kod, kisaca) {
    const k = el('div', { className: 'para' }, p('Kurlar yükleniyor…'));
    kurlar().then(({ v, z }) => {
      const hep = Object.keys(v.r), gp = gezilerim().flatMap(x => [x.c, ...Durak.ulkeler(x)]).map(c => B[c]?.p[0]).find(x => x && x !== birim()), sp = oku('para', []), kd = [kod, gp, sp[1] && sp[0], B[hedef(c => B[c].p[0] !== birim())]?.p[0], 'EUR'].find(x => x && v.r[x]), sec = d => { const s = el('select', { className: 'field', ariaLabel: 'Para birimi' }, ...hep.map(x => el('option', { value: x, textContent: x + ' · ' + nesne('currency', x) }))); s.value = d; return s; };
      const a = sec(v.r[kd] ? kd : 'EUR'), b = sec(kd === birim() ? (birim() === 'USD' ? 'EUR' : 'USD') : v.r[birim()] ? birim() : 'USD'), m = el('input', { className: 'field', inputMode: 'decimal', value: '100', ariaLabel: 'Tutar' }), s = el('output', {}), t = el('div', { className: 'hizli' }), eski = Math.floor((Date.now() - (v.t || z)) / 864e5);
      const hes = () => { const o = v.r[b.value] / v.r[a.value], n = sayi(m.value); s.textContent = say(n * o, kisa(b.value)); t.replaceChildren(...cepSatir(v.r, a.value).map(x => { return el('div', {}, el('span', { textContent: say(x, kisa(a.value)) }), el('b', { textContent: say(x * o, kisa(b.value)) })); })); }, sec1 = () => { hes(); if (!kod) yaz('para', [a.value, 1]); };
      m.oninput = b.onchange = hes; a.onchange = sec1; hes();
      k.replaceChildren(el('div', { className: 'row' }, m, a), el('div', { className: 'row' }, s, b), btn('⇅ Yönü değiştir', () => { const x = a.value; a.value = b.value; b.value = x; hes(); }), kisaca ? el('details', { className: 'acilir' }, el('summary', { textContent: 'Bu fiyat bana ne?' }), t) : el('div', {}, h2('Bu fiyat bana ne?'), t), eski > 7 ? p(`Bu kur ${eski} gün önceki. İnternete bağlanınca yenilenir.`, 'uyar') : '', el('p', { className: 'dip' }, `${tarih(v.t || z)} kuru. Kartta ve döviz bürosunda kur biraz farklı olur. `, el('a', { href: 'https://www.exchangerate-api.com', target: '_blank', rel: 'noopener', textContent: 'Rates By Exchange Rate API' })));
    }, () => k.replaceChildren(p('Kurlar alınamadı. İnternete bir kez bağlanınca son kur telefonda saklanır.'), btn('Yeniden dene', () => k.replaceWith(cevirici(kod, kisaca)))));
    return k;
  }

  // ---- İnternet: turist eSIM fiyatları (bilgi.json n: [ortanca, en ucuz, en pahalı, satıcı sayısı], 5 GB / 30 gün, dolar) ----
  function internet(c) {
    const n = B[c]?.n, evim = c === yurt(), out = [], kutu = el('div', { className: 'hava toplam' }), kars = el('p', { className: 'uyar' }); let kur = sakli('kur')?.v.r; kars.setAttribute('role', 'status');
    const dolar = x => '$' + x.toLocaleString(YEREL, { minimumFractionDigits: x % 1 ? 2 : 0, maximumFractionDigits: 2 }), pb = birim(), TL = kisa(pb), tl = x => cev(x, 'USD', pb, kur);
    if (n) {
      out.push(kutu);
      const gunluk = el('input', { className: 'field', inputMode: 'decimal', placeholder: pb === 'TRY' ? 'Örneğin 500' : 'Örneğin 10' }), gun = el('input', { className: 'field', type: 'number', inputMode: 'numeric', min: 1, max: 30, value: 7 });
      const ciz = () => {
        kutu.replaceChildren(el('small', { textContent: '5 GB, 30 günlük eSIM, orta fiyat' }), el('b', { className: 'buyuk', textContent: tl(n[0]) && pb !== 'USD' ? 'Yaklaşık ' + say(tl(n[0]) > 100 ? Math.round(tl(n[0]) / 5) * 5 : tl(n[0]), TL) : dolar(n[0]) }), p(`${tl(n[0]) && pb !== 'USD' ? dolar(n[0]) + '. ' : ''}${n[3]} satıcının en ucuzu ${dolar(n[1])}, en pahalısı ${dolar(n[2])}.`), p(n[2] > n[1] * 3 ? 'Aynı paket için satıcılar arasında büyük fark var, almadan birkaç yere bak.' : 'Bu aralığın üstünde bir fiyat görürsen başka satıcıya bak.', 'uyar'));
        const g = sayi(gunluk.value), t = Math.min(30, Math.max(1, Math.round(+gun.value) || 1)), a = g * t, e = tl(n[0]);
        kars.textContent = !g ? '' : !e ? 'Karşılaştırma için dolar kuru gerekiyor, internete bağlan.' : `${t} günde operatörün ${say(a, TL)}, eSIM yaklaşık ${say(e, TL)}. ` + (Math.abs(a - e) < e * .1 ? 'Neredeyse aynı.' : a > e ? `eSIM ${say(a - e, TL)} daha ucuz.` : `Operatörünün paketi ${say(e - a, TL)} daha ucuz.`);
      };
      gunluk.oninput = gun.oninput = ciz; ciz(); kurlar().then(({ v }) => { kur = v.r; ciz(); }, () => {});
      out.push(h2('Kendi operatörünle karşılaştır'), el('div', { className: 'row esit' }, el('label', { textContent: `Günlük paket (${TL})` }, gunluk), el('label', { textContent: 'Kaç gün?' }, gun)), kars, p('Günlük paketin fiyatını ve o ülkede geçerli olup olmadığını operatörünün uygulamasından öğren.', 'dip'));
    } else out.push(p(`${ad(c)} için karşılaştırılmış eSIM fiyatı bulunamadı. Gitmeden operatörüne yurt dışı paketini sor.`));
    out.push(h2('Hangisi bana uygun?'), el('ul', { className: 'soru' }, ...[['eSIM', 'İnternetten alınır, telefona karekodla yüklenir. Yola çıkmadan yükle, varınca aç. Telefonun eSIM desteklemeli ve başka bir hatta kilitli olmamalı. Çoğunda arama yoktur, yalnız internet verir.'], ['Yerel SIM kart', 'Varınca mağazadan alınır. Birçok ülkede pasaport istenir. Fiyatı ülkeye göre değişir, burada karşılaştırması yok.'], ['Kendi hattın', 'En kolayı, numaran değişmez. Paketi yola çıkmadan aç; paketsiz kullanım pahalı olabilir.']].map(([a, b]) => el('li', {}, el('div', {}, el('b', { textContent: a })), p(b)))));
    out.push(h2('Yola çıkmadan'), p('Telefonunda *#06# tuşla: listede EID yazıyorsa telefonun büyük olasılıkla eSIM destekler. Kendi hattının "veri dolaşımı" ayarını kapat ki habersiz ücret yazmasın.'), btn('🗺️ Haritayı da evde indir', () => nav('cevrimdisi')));
    if (n) out.push(el('p', { className: 'dip' }, 'Fiyatlar 25 Ekim ile 24 Kasım 2026 arasında toplandı, vergi ve indirim kodu değişebilir. Kaynak: ', el('a', { href: 'https://cellesim.com/en/tourist-esim-price-index-2026', target: '_blank', rel: 'noopener', textContent: 'Cellesim Research, CC BY 4.0' }), '. Yalnız sayılar kullanıldı, bir satıcıyı önermiyoruz.'));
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
        return el('li', {}, el('div', {}, el('b', {}, Ikon(y[0]), iki(y[1])), u && u[0] === ucuz && h.y.length > 1 ? el('em', { className: 'rozet var', textContent: 'En ucuz' }) : ''), el('p', { className: 'fiyat' }, el('b', { textContent: u ? aralik(u, kisa(h.p)) : y[3] === 0 ? 'Ücretsiz' : y[3] === 's' ? 'Sabit fiyat' : y[0] === '🚕' && !h.n ? 'Taksimetre' : 'Fiyat bilinmiyor' }), e), p([iki(y[2]), t && (t[0] === t[1] ? `yaklaşık ${t[0]} dakika` : `${t[0]}-${t[1]} dakika`)].filter(Boolean).join(' · ')), y[5] ? p(iki(y[5])) : '', y[6] && bugun() < y[6][0] ? p(`${tarih(y[6][0] + 'T12:00')} tarihinden sonra ${say(y[6][1], h.p)}.`, 'uyar') : '');
      })), el('p', { className: 'dip' }, 'Kaynak: ', ...h.k.flatMap(([n, u, o], i) => [i ? ', ' : '', el('a', { href: u, target: '_blank', rel: 'noopener', textContent: n }), o ? ' (resmî)' : ''])));
    }
    if (L.length) { const ciz = () => ucret.forEach(x => x()); ciz(); kurlar().then(({ v }) => { kur = v.r; ciz(); }, () => {}); out.push(p(`Fiyatlara ${tarih(Havalimani.bakildi + 'T12:00')} ${Havalimani.bakildi.slice(0, 4)} tarihinde bakıldı, kişi başı ve tek yön; taksi araç başı. Binmeden önce yeniden kontrol et.`, 'dip')); }
    else out.push(p(`${ad(c)} için henüz araştırılmış havalimanı yok. Aşağıdaki düğme toplu taşıma yollarını haritada açar.`));
    out.push(dis('Haritada yolu göster', `https://www.google.com/maps/dir/?api=1&origin=${enc((L.length ? '' : 'airport ' ) + (L[0]?.a[1] || en(c)))}&destination=${enc(Durak.otel(c).adres || (dk?.lat != null ? dk.lat + ',' + dk.lon : B[c]?.b || en(c)))}&travelmode=transit`));
    out.push(h2('Kandırılmamak için'), el('ul', { className: 'soru' }, ...[['Taksiye duraktan bin', 'Çıkışta yanına gelip "taksi" diyen kişiyle gitme, tabelalı resmî durağa yürü.'], ['Fiyatı baştan netleştir', 'Sabit fiyat varsa şoföre söylet, yoksa taksimetrenin açıldığını gör.'], ['Adres elinde olsun', 'Otelim ekranını şoföre göster, telaffuzla uğraşma.']].map(([a, b]) => el('li', {}, el('div', {}, el('b', { textContent: a })), p(b)))), btn('🛏️ Otelim ekranını aç', () => nav('otelim', c)), Yeni.EK.varis(c));
    return [`${ad(c)}: havalimanından şehre`, out];
  }

  // ---- Başım dertte (dert.js) ----
  const elci = c => c === yurt() ? null : Temsil.varMi(c) ? btn('Konsolosluğumu bul', () => nav('temsil', c), 'mini') : dis(`${ad(yurt())} temsilciliğini bul`, harita(`embassy consulate of ${en(yurt())} in ${en(c)}`), 'mini');
  // Yurt dışından aranan 7/24 konsolosluk hatları. GB: gov.uk/guidance/in-hospital-abroad, bakıldı 27.12.2026
  const KONS = { TR: ['+90 312 292 29 29', 'Konsolosluk Çağrı Merkezi, 7/24'], GB: ['+44 20 7008 5000', 'İngiltere Dışişleri (FCDO), 7/24'] };
  function dert(c, k) {
    const iki = x => { const [a, b] = Array.isArray(x) ? x : x.split('|'); return DIL === 'en' ? b || a : a; }, K = Dert.KONU.find(x => x.id === k), ev = yurt(), out = [];
    if (K) {
      if (K.ara) {
        const N = new Map(); for (const i of K.ara) for (const n of (B[c]?.a?.[i] || '').split('/').filter(Boolean)) N.set(n, N.has(n) ? 'Polisi ya da ambulansı ara' : i ? 'Ambulansı ara' : 'Polisi ara');
        const kons = K.a.some(x => x.elci) && ev !== c && (KONS[ev] || Evrak.hat(ev)?.slice(0, 2)); if (N.size || kons) out.push(...[[...N].map(([n, t]) => tel(n, t)), kons ? [tel(...kons)] : []].filter(x => x.length).map(x => el('div', { className: 'teller' }, ...x)));
        if (!N.size) out.push(p('Bu bölge için acil numara bulunamadı, varınca otelinden sor.', 'uyar')); else if (B[c].f) out.push(p('Kaynaklar bu ülkede birbirini tutmuyor. Varınca otelinden doğru numaraları sor.', 'uyar'));
      }
      if (K.hesap) out.push(...tazminat(c));
      out.push(el('ol', { className: 'adim' }, ...K.a.map(x => { const l = [...(x.l || []).map(y => y.git ? btn(iki(y.t), () => nav(...y.git, c), 'mini') : dis(iki(y[0]), y[1], 'mini')), ...(x.tel || []).map(([n, t]) => el('a', { href: 'tel:' + n.replace(/[^\d+]/g, ''), className: 'mini', textContent: `${t}: ${n}` })), x.elci && elci(c)].filter(Boolean); return el('li', {}, el('b', { textContent: iki(x.t) }), p(iki(typeof x.n === 'function' ? x.n(c, ev) : x.n)), l.length ? el('div', { className: 'dugme' }, ...l) : ''); })));
      out.push(el('p', { className: 'dip' }, 'Kaynak: ', ...K.k.flatMap(([n, u], i) => [i ? ', ' : '', el('a', { href: u, target: '_blank', rel: 'noopener', textContent: iki(n) })]), `. ${tarih(Dert.bakildi + 'T12:00')} ${Dert.bakildi.slice(0, 4)} tarihinde bakıldı.`));
      return [iki(K.t), out];
    }
    out.push(...acil(c)); if (Temsil.varMi(c)) out.push(btn('Konsolosluğumu bul', () => nav('temsil', c), 'soft')); out.push(Saglam.EK.dert(c));
    const dil = dilOf(c).find(x => Kalip.d[x]) || 'en', yer = el('p', { className: 'uyar' }), yd = el('div', { className: 'dugme duz' }); yer.setAttribute('role', 'status');
    if (dil !== DIL) out.push(h2('Yardım iste'), p('Dokun, telefon yüksek sesle söylesin.'), el('ul', { className: 'kalip' }, ...[9, 10, 11].map(i => { const [y, o] = Kalip.oku(dil, i); return el('li', {}, el('button', { onclick: () => ses(y, dil) }, el('small', { textContent: Kalip.tr[i] }), el('b', { textContent: y, lang: dil, dir: 'auto' }), o ? el('i', { textContent: o }) : '')); })));
    out.push(h2('Neredeyim?'), btn('📍 Yerimi göster', async () => { yer.textContent = 'Konumun bulunuyor…'; yd.replaceChildren(); try { const q = await konum(), s = `${q.lat.toFixed(5)}, ${q.lon.toFixed(5)}`, u = `https://maps.google.com/?q=${q.lat.toFixed(5)},${q.lon.toFixed(5)}`; yer.textContent = s; yd.replaceChildren(el('a', { className: 'mini', href: 'sms:?&body=' + enc(`Yardıma ihtiyacım var. Yerim: ${u}`), textContent: 'Yakınıma mesajla gönder' }), dis('Haritada aç', u, 'mini'), p('Telefonda adresini söyleyemezsen bu iki sayıyı oku.', 'dip')); } catch { yer.textContent = 'Konumuna ulaşamadım. Konum iznini açıp yeniden dene.'; } }), yer, yd);
    out.push(h2('Ne oldu?'), el('div', { className: 'kare' }, ...Dert.KONU.map(x => el('button', { onclick: () => nav('dert', c, x.id) }, Ikon(x.i), iki(x.t)))));
    const Y = oku('yardim', {}), al = (k, t, y, ek = {}) => el('label', { textContent: t }, el('input', { className: 'field', value: Y[k] || '', placeholder: y, maxLength: 160, dir: 'auto', ...ek, onchange: e => { const h = oku('yardim', {}); h[k] = e.target.value.trim(); if (!yaz('yardim', h)) A.say('Kaydedilemedi, telefonda yer kalmamış olabilir.'); A.side(); } }));
    out.push(h2('Yardım kartım'), p('Şimdi doldur, o an arama. İnternetsiz de açılır.'), Y.sig || Y.yak ? el('div', { className: 'teller' }, ...[[Y.sig, 'Sigortam'], [Y.yak, 'Yakınım']].filter(x => x[0]).map(([n, t]) => tel(n, t))) : '', el('div', { className: 'form' }, al('sig', 'Sigortanın telefonu', '+', { type: 'tel' }), al('pol', 'Poliçe numarası', ''), al('yak', 'Aranacak yakınım', '+', { type: 'tel' }), al('sag', 'Kan grubum, alerjim, ilaçlarım', '')), p('Yalnız bu telefonda durur. Yedeğe yalnız sen işaretlersen girer.', 'dip'), Yeni.EK.dert(c));
    return [`${ad(c)}: başım dertte`, out];
  }
  function tazminat(c) {
    const sec = (l, o, v) => { const s = el('select', { className: 'field', onchange: hes }, el('option', { value: '', textContent: 'Seç' }), ...o.map(([k, t]) => el('option', { value: k, textContent: t }))); s.value = v || ''; return [s, el('label', { textContent: l }, s)]; }, Y = [['AB', 'AB ülkesi'], ['TR', 'Türkiye'], ['GB', 'İngiltere'], ['X', 'Başka ülke']], s = el('div', { className: 'hava toplam' }); s.setAttribute('role', 'status');
    function hes() {
      if ([K, V, M, O, S].some(x => !x[0].value)) return s.replaceChildren(p('Soruların hepsini cevapla, hakkın olan tutar burada çıksın.'));
      const r = Dert.ucus(K[0].value, V[0].value, S[0].value, +M[0].value, O[0].value), kural = { AB: 'AB kuralı', TR: 'Türkiye kuralı', GB: 'İngiltere kuralı' };
      s.replaceChildren(...r ? [el('small', { textContent: kural[r.kural] }), el('b', { className: 'buyuk', textContent: `Kişi başı ${say(r.tutar, r.para)}` }), p(O[0].value === 'i' ? 'İptal sana 14 günden az kala söylendiyse. Yakın saatte başka uçuş verdilerse ödenmeyebilir ya da yarıya iner.' : r.kural === 'TR' ? 'Gecikme teknik ya da işletme kaynaklıysa. Ödeme TL olarak yapılır.' : r.yarim ? 'Olağanüstü neden yoksa. 3-4 saatlik gecikmede yarıya inebilir.' : 'Olağanüstü neden yoksa.')] : [el('b', { className: 'buyuk', textContent: 'Bu üç kural kapsamıyor' }), p('O ülkenin kendi kuralı olabilir. Havayoluna ve bilet koşullarına bak.')]);
      if (r) s.append(Aile.dilekceDugme({ k: K[0].value, v: V[0].value, m: M[0].value, o: O[0].value, s: S[0].value }, c));
    }
    const K = sec('Nereden kalktı?', Y, !Geo.by[c] ? '' : c === 'TR' || c === 'GB' ? c : Kural.ab(c) ? 'AB' : 'X'), V = sec('Nereye gidiyordu?', Y), M = sec('Uçuş ne kadar uzun?', [['0', '1.500 km\'ye kadar (İstanbul-Viyana)'], ['1', '1.500-3.500 km (İstanbul-Londra)'], ['2', '3.500 km\'den uzun (İstanbul-Tokyo)']]), O = sec('Ne oldu?', [['3', 'Varışta 3-4 saat gecikme'], ['4', 'Varışta 4 saatten fazla gecikme'], ['i', 'Uçuş iptal edildi']]), S = sec('Havayolu nereli?', [['2', 'Türk (THY, Pegasus gibi)'], ['1', 'AB ya da İngiliz (Lufthansa gibi)'], ['0', 'Başka (Emirates gibi)']]); hes();
    return [h2('Ne kadar para alabilirim?'), Aile.tazminatBilet({ k: K[0], v: V[0], m: M[0], s: S[0] }, hes), el('div', { className: 'row esit' }, K[1], V[1]), el('div', { className: 'form' }, M[1], O[1], S[1]), s, p('3 saatten az gecikmede bu tazminat yok. Bu bir ön bilgidir, son kararı havayolu ya da mahkeme verir.', 'dip'), h2('Ne yapmalıyım?')];
  }

  // ---- Yola çıkmadan (hazirlik.js): tarihler ve işaretler yalnız telefonda durur ----
  const vizeYolu = c => yurt() === 'TR' ? ['Türk vatandaşları için vize durumu (Dışişleri)', 'https://www.mfa.gov.tr/turk-vatandaslarinin-tabi-oldugu-vize-uygulamalari.tr.mfa'] : c === 'TR' ? ['Türkiye\'ye giriş ve vize kuralları (resmî)', 'https://mfa.gov.tr/visa-information-for-foreigners.en.mfa'] : ['Giriş ve vize kurallarını ara', `https://www.google.com/search?q=${enc(`${en(c)} entry visa requirements for ${en(yurt())} citizens official government`)}`];
  let hazAc = {}; // açık kutular, ekran tazelenince kapanmasın
  const SIRA = 'vize harc net otel form vjw ilac sigorta banka kopya yol priz'.split(' '); // yarın gidiyorsan önem sırası
  function hazir(c) {
    const ev = yurt(); if (c === ev) return [`${ad(c)}: yola çıkmadan`, [p('Burası yaşadığın ülke olarak seçili. Bu liste yurt dışı gezileri için.'), btn('Dil ve ülke ayarı', () => nav('ayar'))]];
    const iki = x => x[DIL === 'en' ? 1 : 0], ac = x => typeof x === 'function' ? x(c, ev) : x, { H, x: gz, ok } = hazirOku(c), yen = f => { f(H); if (!yaz('hazir', H)) A.say('Kaydedilemedi, telefonda yer kalmamış olabilir.'); A.side(); }, gun = s => new Date(s + 'T12:00').toLocaleDateString(YEREL, { day: 'numeric', month: 'long', year: 'numeric' });
    const eski = H.t[c]?.[0] >= bugun() || H.t[c]?.[1] >= bugun() ? H.t[c] : null, cokU = gz && Durak.ulkeler(gz).length > 1, [a, z] = cokU ? Durak.sure(gz, c) : gz?.a ? [gz.a, gz.z || ''] : eski || ['', ''], out = [], isler = hazirIs(c), kal = a ? gunFark(bugun(), a) : 99, yazT = (a, z) => { const h = tarihHata(a) || tarihHata(z, a); if (h) return A.say(h); if (gz) degis(gz.id, y => Durak.geziTarih(y, a, z)); H.t[c] = [a, z]; }, n = isler.filter(x => ok[x.id]).length;
    const tar = (l, v, f, min) => el('label', { textContent: l }, el('input', { className: 'field', type: 'date', value: v, min: min || '', onchange: e => yen(() => f(e.target.value)) })), kutu = (k, t, l) => el('details', { className: 'acilir', open: !!hazAc[k + c], ontoggle: e => { hazAc[k + c] = e.target.open; } }, el('summary', { textContent: t }), ...l), link = (t, u) => dis(t, u, 'mini');
    if (cokU) out.push(Durak.hazirSec(gz, c, hazirSay));
    out.push(p(n === isler.length ? 'Hepsi tamam, iyi yolculuklar!' : `${isler.length} işten ${n} tanesi tamam.`), el('progress', { max: isler.length, value: n, ariaLabel: 'Hazırlık' }));
    const pk = [], sk = []; pk.push(cokU ? el('div', {}, p(a ? `Bu ülke için sayılan günler: ${gun(a)} - ${gun(z || a)}.` : 'Tarihleri planda seç.'), btn('Tarihleri planda değiştir', () => nav('plan', gz.id), 'mini')) : el('div', { className: 'row esit' }, tar('Gidiş', a, v => yazT(v, z && z < v ? v : z)), tar('Dönüş', z, v => yazT(a, v), a)), el('div', { className: 'row esit' }, tar('Pasaportun bitiş tarihi', H.pas, v => H.pas = v)));
    const q = Hazirlik.pasaport(c, ev, H.pas, a, z), k = Hazirlik.pas(c, ev);
    if (a && z && z < a) pk.push(p('Dönüş tarihi gidişten önce görünüyor.', 'uyar')); else if (q) pk.push(p({ bitik: 'Pasaportun gezi bitmeden doluyor. Gitmeden yenilemen gerekir.', kisa: `Yetmez. Pasaportun en az ${gun(q.en)} tarihine kadar geçerli olmalı, yenile.`, sinir: 'Dönüşten sonra 6 aydan az kalıyor. Birçok ülke 6 ay ister, bu ülkenin kuralını resmî siteden doğrula.', iyi: k ? 'Yeter, süre kuralına uyuyor.' : 'Süresi yeterli görünüyor.' }[q.d], 'uyar' + (q.d === 'iyi' ? ' iyi' : '')));
    if (k) pk.push(el('p', {}, iki(k.n) + ' ', el('a', { href: k.u, target: '_blank', rel: 'noopener', textContent: 'Kaynak' })));
    const ai = Aile.pasaportlar(c, a, z, q); pk.push(...ai.l); // aile
    pk.push(p('Tarihler yalnız bu telefonda saklanır.', 'dip'));
    out.push(kutu('p', ai.bas || `Pasaportun yeter mi? ${!q || z < a ? 'Tarihini yaz.' : { bitik: 'Yenile.', kisa: 'Yetmez.', sinir: 'Kontrol et.', iyi: 'Yeter.' }[q.d]}`, pk));
    if (Hazirlik.sch(c, ev)) {
      sk.push(p('Herhangi 180 gün içinde Schengen ülkelerinde toplam en çok 90 gün kalabilirsin. Vizende daha az gün yazıyorsa o geçerlidir.'));
      const SG = cokU ? Durak.schengen(gz) : [], G = a && z && z >= a && (SG.length ? Hazirlik.gunler([...H.kal, ...SG.slice(0, -1)], ...SG.at(-1)) : Hazirlik.gunler(H.kal, a, z)); if (cokU && Durak.ulkeler(gz).filter(q => Hazirlik.sch(q)).length > 1) sk.push(p(`Bu gezide birlikte sayılan ülkeler: ${Durak.ulkeler(gz).filter(q => Hazirlik.sch(q)).map(ad).join(', ')}.`));
      sk.push(p(!G ? 'Hesap için yukarıya gidiş ve dönüş tarihini yaz.' : G.asan ? `Sınırı aşıyorsun: ${gun(G.asan)} günü 91. güne giriyorsun.` : `Dönüş günün itibarıyla son 180 günde ${G.son} gün olur. Sınıra ${90 - G.en} gün kalır.`, 'uyar' + (G && !G.asan ? ' iyi' : '')));
      H.kal.forEach(([x, y], i) => sk.push(el('div', { className: 'is kisa' }, el('span', { textContent: `${gun(x)} - ${gun(y)}` }), sil(() => yen(() => H.kal.splice(i, 1))))));
      const g1 = el('input', { className: 'field', type: 'date', required: true }), g2 = el('input', { className: 'field', type: 'date', required: true }); g1.onchange = () => g2.min = g1.value;
      sk.push(p('Son 180 günde Schengen\'de başka kaldıysan ekle:'), el('form', { onsubmit: e => { e.preventDefault(); if (g1.value && g2.value >= g1.value) yen(() => H.kal.push([g1.value, g2.value])); } }, el('div', { className: 'row esit' }, el('label', { textContent: 'Giriş' }, g1), el('label', { textContent: 'Çıkış' }, g2)), el('button', { className: 'soft', textContent: 'Kalışı ekle' })), el('p', { className: 'dip' }, 'Sonucu gitmeden ', el('a', { href: 'https://home-affairs.ec.europa.eu/policies/schengen/schengen-visas/short-stay-calculator_en', target: '_blank', rel: 'noopener', textContent: 'resmî hesaplayıcıda' }), ' da doğrula.'));
      out.push(kutu('s', `Avrupa'da 90 gün sınırı (Schengen). ${!G ? 'Hesapla.' : G.asan ? 'Aşıyorsun.' : 'Uygun.'}`, sk));
    }
    // Az gün kaldıysa süresi gelen işler tek başlıkta öne geçer
    const G3 = ['En geç bir ay önce', 'Bir hafta önce', 'Son üç gün'].map((b, g) => [b, isler.filter(x => x.g === g)]), gel = kal <= 3 ? 3 : 2, no = x => (SIRA.indexOf(x.id) + 1 || 99);
    const gr = kal <= 1 ? [['Bugün yap', [...isler].sort((x, y) => no(x) - no(y))]] : kal <= 7 ? [['Şimdi yap', G3.slice(0, gel).flatMap(x => x[1]).sort((x, y) => no(x) - no(y))], ...G3.slice(gel)] : G3;
    gr.forEach(([b, l0]) => out.push(h2(b), el('ul', { className: 'soru yap' }, ...l0.map(x => {
      const t = x.priz ? (B[c]?.e && B[ev]?.e ? `${ad(c)}: ${B[c].e[0].split('').join(', ')} tipi, ${B[c].e[1]} V. ${fis(B[c].e, B[ev].e)}.` : 'Bu ülkenin priz tipi bilinmiyor.') : iki(ac(x.n)), l = [], u = x.u?.(c, ev), iz = x.id === 'vize' && Hazirlik.IZIN(c);
      if (x.id === 'vize') l.push(link(...vizeYolu(c)), Evrak.vizeDugme(c)); if (iz?.[1]) l.push(link(iki(iz[1][0]), iz[1][1])); if (u) l.push(link(iki(u[0]), u[1])); l.push(...Yeni.EK.hazir(x.id, c)); if (x.git) l.push(btn(iki(x.git[1]), () => nav(x.git[0], c), 'mini'));
      return el('li', { className: ok[x.id] ? 'ok' : '' }, el('label', {}, el('input', { type: 'checkbox', checked: !!ok[x.id], onchange: () => { const v = ok[x.id] ? 0 : 1; hazirYaz(c, x.id, v); ortak('h', x.id, v, c); A.side(); } }), el('b', { textContent: iki(x.t) })), p(t), iz ? p(iki(iz[0])) : '', l.length ? el('div', { className: 'dugme' }, ...l) : '');
    }))));
    const Y = Hazirlik.YASAK(c, ev); if (Y.length) out.push(h2('Yanında götürme'), el('ul', { className: 'soru' }, ...Y.map(([b, t, u]) => el('li', {}, el('div', {}, el('b', { textContent: iki(b) })), el('p', {}, iki(t) + ' ', el('a', { href: u, target: '_blank', rel: 'noopener', textContent: 'Kaynak' }))))));
    out.push(p(`Kurallara ${tarih(Hazirlik.bakildi + 'T12:00')} ${Hazirlik.bakildi.slice(0, 4)} tarihinde bakıldı. GOV.UK sayfaları İngiliz pasaportu içindir, seninkinde fark olabilir.`, 'dip'));
    return [`${ad(c)}: yola çıkmadan`, out];
  }

  // ---- Kandırılma: bahşiş, kart, su, sık oyunlar (dikkat.js) ----
  function dikkat(c) {
    const d = Dikkat.l[c], out = [], iki = x => { const [a, b] = Array.isArray(x) ? x : x.split('|'); return DIL === 'en' ? b || a : a; }, kutu = (a, b, n) => el('div', { className: 'sat' }, el('small', { textContent: a }), el('b', { textContent: b }), n ? el('i', { textContent: n }) : '');
    const para = kisa(B[c]?.p[0] || 'EUR'), y = d && Array.isArray(d.b) ? d.b : null, yuzde = y && (y[0] === y[1] ? `%${say(y[0], '').trim()}` : `%${say(y[0], '').trim()}-${say(y[1], '').trim()}`);
    if (d) {
      out.push(el('div', { className: 'sats tek' }, kutu('Lokantada bahşiş', yuzde || (d.b === 0 ? 'Beklenmez' : d.b === null ? 'Hesaba dahil' : 'Bilgi bulunamadı'), d.bn && iki(d.bn)), kutu('Kart mı nakit mi?', ['', 'Yanında nakit olsun', 'Kart, yanında biraz nakit', 'Kart yeter'][d.k] || 'Bilgi bulunamadı', d.kn && iki(d.kn)), kutu('Musluk suyu', ['İçme, şişe su al', 'İçilir', 'Yere göre değişir'][d.s] || 'Bilgi bulunamadı', d.sn && iki(d.sn))));
      if (y) {
        const h = el('input', { className: 'field', inputMode: 'decimal', placeholder: '0' }), ki = el('input', { className: 'field', type: 'number', inputMode: 'numeric', min: 1, max: 30, value: 1 }), s = el('p', { className: 'uyar' }); s.setAttribute('role', 'status');
        const hes = () => { const t = sayi(h.value), n = Math.min(30, Math.max(1, Math.round(+ki.value) || 1)); s.replaceChildren(...!t ? [] : [...new Set(y)].map(q => el('span', { className: 'blok', textContent: `%${say(q, '').trim()}: ${say(t * q / 100, para)} bahşiş, toplam ${say(t * (1 + q / 100), para)}` + (n > 1 ? `, kişi başı ${say(t * (1 + q / 100) / n, para)}` : '') }))); }; h.oninput = ki.oninput = hes;
        out.push(h2('Bahşişi hesapla'), el('div', { className: 'row esit' }, el('label', { textContent: `Hesap (${para})` }, h), el('label', { textContent: 'Kaç kişi?' }, ki)), s);
      }
      out.push(h2('Burada sık yapılanlar'), el('ul', { className: 'soru' }, ...d.o.map(([a, b]) => el('li', {}, el('div', {}, el('b', { textContent: iki(a) })), p(iki(b))))));
    } else out.push(p(`${ad(c)} için henüz araştırılmış bilgi yok. Aşağıdaki kurallar her yerde işe yarar.`));
    out.push(h2('Her yerde geçerli'), el('ul', { className: 'soru' }, ...[['Fiyatı önce gör', 'Fiyat yazmıyorsa oturma, binme, alma. Sorduğun fiyatı telefonuna yazıp karşındakine göster.'], ['Hesabı kalem kalem oku', 'Sipariş etmediğin bir şey varsa ödemeden çıkarttır.'], ['Cüzdanını kimseye verme', 'Polis bile olsa. Şüphelenirsen karakola birlikte gitmeyi öner.'], ['Kartını gözünden ayırma', 'Ödeme cihazı masana gelsin, ekrandaki tutarı ve para birimini oku.']].map(([a, b]) => el('li', {}, el('div', {}, el('b', { textContent: a })), p(b)))), btn('🏧 Nakit ve ATM kuralları', () => nav('nakit', c)));
    if (d) { const k = [...d.g ? [['GOV.UK', 'https://www.gov.uk/foreign-travel-advice/' + d.g]] : [], ...d.ek || [], ...d.gn ? d.gn.map(i => Dikkat.genel[i]) : Dikkat.genel]; out.push(el('p', { className: 'dip' }, 'Kaynak: ', ...k.flatMap(([n, u], i) => [i ? ', ' : '', el('a', { href: u, target: '_blank', rel: 'noopener', textContent: iki(n) })]), `. ${tarih(Dikkat.bakildi + 'T12:00')} ${Dikkat.bakildi.slice(0, 4)} tarihinde bakıldı.`)); }
    return [`${ad(c)}: bahşiş ve kandırılma`, out];
  }

  // ---- Otelim: şoföre gösterilecek kart ----
  function otelim(c, k) {
    const key = Durak.otelKey(c, k), sehir = Durak.otelSehir(key), o = oku('otel', {})[key] || {}, out = [], dil = dilOf(c).find(x => Kalip.d[x]) || 'en', [cumle, okunus] = Kalip.oku(dil, 17), kaydet = f => { const h = oku('otel', {}); f(h[key] ||= {}); if (!yaz('otel', h)) A.say('Kaydedilemedi, telefonda yer kalmamış olabilir.'); };
    // Yazarken ekran yeniden çizilmez, yalnız kart tazelenir; kart üstte belirince yazılan kutu yerinden kaymasın
    const kart = el('div'), iptal = el('div'), sil2 = btn('Oteli sil', () => { if (!sil2.dataset.e) { sil2.dataset.e = 1; sil2.textContent = 'Emin misin? Evet, sil'; return; } const h = oku('otel', {}); delete h[key]; yaz('otel', h); A.side(); }), sec = Durak.otelSec(c, k);
    const ciz = () => {
      const o = oku('otel', {})[key] || {}, once = kart.offsetHeight; sil2.hidden = !(o.ad || o.adres); iptal.replaceChildren(TurEk.iptal(o, o.ad || 'Otel', 'otelim-' + key));
      kart.replaceChildren(...o.adres || o.ad ? [el('div', { className: 'otelkart' }, el('small', { textContent: 'Şoföre göster' }), el('p', { textContent: cumle, lang: dil, dir: 'auto' }), o.ad ? el('b', { textContent: o.ad, dir: 'auto' }) : '', o.adres ? el('strong', { textContent: o.adres, dir: 'auto' }) : '', o.tel ? el('span', { textContent: o.tel }) : ''), okunus ? p(`Okunuşu: ${okunus}`, 'dip') : '',
        btn('Cümleyi sesli oku', () => ses(cumle, dil), 'main'), el('div', { className: 'two' }, dis('📍 Yol tarifi', o.lat != null ? yol(o) : harita([o.ad, o.adres].filter(Boolean).join(' '))), o.tel ? el('a', { className: 'soft dis', href: 'tel:' + o.tel.replace(/[^\d+]/g, ''), textContent: 'Oteli ara' }) : ''), Yeni.EK.otelim(key)] : [p('Otelinin adresini bir kez yaz. Taksiye binince bu ekranı şoföre gösterirsin, internet gerekmez.')]);
      const P = document.getElementById('panel'), f = kart.offsetHeight - once; if (once && f) { P.style.overflowAnchor = 'none'; P.scrollTop += f; P.style.overflowAnchor = ''; }
    }; ciz(); if (sec) out.push(sec); out.push(kart);
    const al = (k, t, y, ek = {}) => el('label', { textContent: t }, el(k === 'adres' ? 'textarea' : 'input', { className: 'field', value: o[k] || '', placeholder: y, dir: 'auto', ...ek, oninput: e => { const v = e.target.value.trim(); kaydet(h => { if (!/^(tel|ip)$/.test(k) && v !== (h[k] || '')) { delete h.lat; delete h.lon; durum.textContent = ''; } h[k] = v; }); }, onchange: ciz }));
    const durum = el('p', { className: 'dip', textContent: o.lat != null ? 'Haritadaki yeri kayıtlı.' : '' }); durum.setAttribute('role', 'status');
    out.push(h2(sehir ? `Otelin: ${sehir}` : 'Otelin'), al('ad', 'Otelin adı', 'Rezervasyondaki gibi', { maxLength: 120 }), al('adres', 'Adresi, oranın yazısıyla', 'Rezervasyondan ya da haritadan kopyala', { rows: 3, maxLength: 300 }), al('tel', 'Telefonu', '+', { type: 'tel', maxLength: 40 }), al('ip', 'Ücretsiz iptal için son gün', '', { type: 'date' }), iptal);
    out.push(p('Japonya, Çin ya da Arap ülkeleri gibi yerlerde Latin harfli adresi şoför okuyamayabilir. Rezervasyon yazışmasında ya da haritada yerel yazıyla geçen adresi buraya yapıştır.', 'dip'));
    out.push(btn('📍 Şu an oteldeyim, yerini kaydet', async () => { durum.textContent = 'Konumun bulunuyor…'; try { const q = await konum(); kaydet(h => { h.lat = q.lat; h.lon = q.lon; }); A.side(); } catch { durum.textContent = 'Konumuna ulaşamadım. Konum iznini açıp yeniden dene.'; } }), durum, p('Yazdıkların yalnız bu telefonda durur. Cümleyi anadili konuşan biri denetlemedi.', 'dip'));
    out.push(Gunluk.otelDugme(c, k), sil2);
    return [`${ad(c)}: otelim`, out];
  }

  // ---- Nakit ve ATM: "kendi paranla öde" teklifinin gerçek bedeli ----
  function nakit(c) {
    const yerel = B[c]?.p[0] || 'EUR', ev = birim(), out = [], sonuc = el('p', { className: 'uyar' }); let kur = sakli('kur')?.v.r; sonuc.setAttribute('role', 'status');
    if (yerel !== ev) {
      out.push(el('div', { className: 'hava toplam' }, el('small', { textContent: 'Tek kural' }), el('b', { className: 'buyuk', textContent: `Her zaman ${yerel} seç` }), p(`ATM ya da kart cihazı "${ev} ile ödemek ister misin?" diye sorarsa hayır de. Çevirmeyi kendi bankan yapsın.`)));
      const a = el('input', { className: 'field', inputMode: 'decimal', placeholder: '0' }), b = el('input', { className: 'field', inputMode: 'decimal', placeholder: '0' });
      const hes = () => { const x = sayi(a.value), y = sayi(b.value), g = cev(x, yerel, ev, kur); if (!x || !y) return sonuc.textContent = ''; if (!g) return sonuc.textContent = 'Karşılaştırma için kur gerekiyor, internete bağlan.'; const f = (y / g - 1) * 100; sonuc.textContent = `Piyasa kuruyla ${say(g, ev)} ederdi. ` + (f > 1 ? `Bu teklif %${Math.round(f)} pahalı, yani ${say(y - g, ev)} fazla ödersin.` : f < -1 ? 'Teklif piyasa kurundan ucuz görünüyor, tutarları yeniden kontrol et.' : 'Teklif piyasa kuruna yakın.'); };
      a.oninput = b.oninput = hes; kurlar().then(({ v }) => { kur = v.r; hes(); }, () => {});
      out.push(h2('Ekrandaki teklif ne kadar pahalı?'), el('div', { className: 'row esit' }, el('label', { textContent: `Çekeceğin tutar (${yerel})` }, a), el('label', { textContent: `Ekranda yazan (${ev})` }, b)), sonuc);
    } else out.push(p('Burada kendi para birimin geçiyor, kur farkı ödemezsin.'));
    out.push(btn('🏧 Yakındaki ATM\'leri göster', () => nav('yakin', 'atm'), 'main'), h2('Paranı koru'), el('ul', { className: 'soru' }, ...[['Yola çıkmadan', 'Bankana yurt dışına çıkacağını söyle, kartının yurt dışında açık olduğunu ve ATM ücretini sor.'], ['ATM seçerken', 'Banka şubesinin içindeki ya da duvarındaki makineyi seç. Ekranda kullanım ücreti çıkarsa iptal edip başka bankayı dene.'], ['Az az değil', 'Her çekişte sabit ücret alınıyorsa birkaç kez az çekmek yerine bir kez yeterince çek, fazlasını otelde bırak.'], ['Döviz bürosunda', 'Vereceğin tutarın karşılığında eline tam ne geçeceğini önceden sor. "Komisyon yok" yazması kurun iyi olduğunu göstermez.'], ['Yedek', 'İkinci kartını ve biraz nakdi cüzdanından ayrı yerde taşı.']].map(([a, b]) => el('li', {}, el('div', {}, el('b', { textContent: a })), p(b)))));
    out.push(el('p', { className: 'dip' }, 'Seçim hakkı senin: Visa kurallarına göre ATM ve iş yeri çevirmeyi senin yerine seçemez. ', el('a', { href: 'https://www.visa.com/en-gb/personal/travel/dynamic-currency-conversion.html', target: '_blank', rel: 'noopener', textContent: 'Kaynak: Visa' }), '. Bankanın kendi yurt dışı ücreti burada hesaba katılmaz.'));
    return [`${ad(c)}: nakit ve ATM`, out];
  }

  // ---- Dil ve ülke ayarı ----
  // Yaşanan ülke ve dil seçicileri; Ayarlar'da ve ilk açılıştaki kartta kullanılır
  function evDil() {
    const s = el('select', { className: 'field', ariaLabel: 'Hangi ülkede yaşıyorsun?', onchange: e => { yaz('yurt', e.target.value); A.side(); } }, ...Geo.countries.filter(x => B[x.c]?.p?.length).sort((a, b) => a.n.localeCompare(b.n, DIL)).map(x => el('option', { value: x.c, textContent: x.n }))); s.value = yurt();
    const L = el('div', { className: 'ikili' }); L.setAttribute('role', 'group'); L.setAttribute('aria-label', 'Dil / Language');
    for (const [d, t] of [['tr', 'T\u00fcrk' + '\u00e7e'], ['en', 'English']]) { const b = el('button', { textContent: t, lang: d, onclick: () => { if (d === DIL) return; try { localStorage.setItem('dil', d); } catch {} location.reload(); } }); b.setAttribute('aria-pressed', d === DIL); L.append(b); }
    return [s, L];
  }
  // İlk açılış: önünü kesmeyen küçük bir kart. Tamam'a basınca bir daha çıkmaz
  function merhaba() {
    if (oku('merhaba', 0) || planlar().length) return '';
    const [s, L] = evDil();
    return el('div', { className: 'durak merhaba' }, h2('Hoş geldin'), p('Fiyatları kendi paranla göstermem için yaşadığın ülkeyi seç.'), s, L, p('Ana ekran nasıl olsun?'), ...Kesif.kolaySec(), btn('Tamam', () => { yaz('yurt', s.value); yaz('merhaba', 1); A.side(); document.getElementById('panel').scrollTop = 0; }, 'main'));
  }
  function ayar() {
    const [s, L] = evDil();
    return ['Ayarlar', [h2('Dil / Language'), L, h2('Hangi ülkede yaşıyorsun?'), s, p(`Fiyatlar ${nesne('currency', birim())} olarak gösterilir. Saat farkı, priz ve vize bilgisi de bu ülkeye göre değişir.`), h2('Ana ekran'), ...Kesif.kolaySec(), ...Ek.gorunum(), ...Ani.ayar(), ...Surum.ayar()]];
  }

  // ---- Konuşma ----
  const dilOf = c => [...new Set((B[c]?.l || []).map(l => Kalip.k3[l]).filter(Boolean))];
  const ses = (t, d) => {
    if (window.Cihaz?.oku) return Cihaz.oku(t, d); const yok = () => A.say(`Bu telefonda ${nesne('language', d)} sesi yok. Ekranı karşındakine göster.`); if (!window.speechSynthesis) return yok();
    speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t), l = speechSynthesis.getVoices(), v = l.find(v => v.lang.toLowerCase().startsWith(d)); u.lang = d; if (v) u.voice = v; u.rate = .85; if (l.length && !v) return yok();
    const z = setTimeout(yok, 3500); u.onstart = u.onend = () => clearTimeout(z); u.onerror = e => { clearTimeout(z); if (!/interrupted|canceled/.test(e.error)) yok(); }; speechSynthesis.speak(u);
  };
  const dilleri = c => dilOf(c).filter(x => x !== DIL && Kalip.d[x]);
  function konus(c, d) {
    if (!c || c === '0') c = hedef(x => dilleri(x).length) || (c && Kalip.d[d] ? c : ''); // ülkesiz açılınca geziden ya da son bakılan ülkeden
    const own2 = c && B[c] ? dilleri(c) : [], own = c && B[c] ? dilOf(c) : [], cur = Kalip.d[d] && d !== DIL ? d : own2[0] || (c && c !== '0' && !own.length && DIL !== 'en' ? 'en' : ''), out = [];
    const hep = Object.keys(Kalip.d).filter(x => x !== DIL).map(x => [x, nesne('language', x)]).sort((a, b) => own.includes(b[0]) - own.includes(a[0]) || a[1].localeCompare(b[1], DIL)), s = el('select', { className: 'field', ariaLabel: 'Dil', onchange: e => e.target.value && nav('konus', c || '0', e.target.value) }, cur ? '' : el('option', { value: '', textContent: 'Dil seç' }), ...hep.map(([x, n]) => el('option', { value: x, textContent: n }))); s.value = cur;
    if (!cur) { // kendi dilinden kendi diline çeviri gösterme
      if (own.includes(DIL)) out.push(p(`${ad(c)}: burada kendi dilin konuşuluyor. Başka bir dil istersen seç.`)); else if (c) out.push(p(`${ad(c)} için hazır kalıp yok. Başka bir dil istersen seç.`));
      out.push(h2('Hangi dil?'), s, el('ul', { className: 'list' }, ...hep.map(([x, n]) => el('li', {}, el('button', { onclick: () => nav('konus', c || '0', x) }, el('span', { textContent: n }))))));
      return [c ? `${ad(c)}: konuşma` : 'Konuşma kalıpları', out];
    }
    if (c && c !== '0' && !own.length) out.push(p(`${ad(c)} için hazır kalıp yok, İngilizcesi gösteriliyor. Başka cümleler için aşağıdaki çeviriyi kullan.`));
    out.push(own2.some(x => Kalip.d[x]) ? el('div', { className: 'two konusust' }, s, btn('🎓 Dil alıştırması', () => nav('alistir', c))) : s, p('Cümleye dokun, sesli okunsun.'), Yeni.EK.konus(c), ...Gunluk.konusUst(c, cur));
    const kon = (t, y, o) => el('li', {}, el('button', { className: 'soyle', onclick: () => ses(y, cur) }, Ikon('volume-2'), el('small', { textContent: t }), el('b', { textContent: y, lang: cur, dir: 'auto' }), o ? el('i', { textContent: o }) : ''), el('button', { className: 'buyut', ariaLabel: `${t}: büyük göster`, onclick: () => Ek.goster(y, t, cur) }, Ikon('maximize-2')));
    if (Kalip2.d[cur]) out.push(el('div', { className: 'kaydir cip' }, ...[['Temel', 'Basics'], ...Kalip2.grup].map(([t, e], n) => el('button', { textContent: DIL === 'en' ? e : t, onclick: () => document.getElementById('kg' + n)?.scrollIntoView({ block: 'start', behavior: 'smooth' }) }))));
    out.push(el('ul', { className: 'kalip', id: 'kg0' }, ...Kalip.tr.map((t, i) => { const [y, o] = Kalip.oku(cur, i); return kon(t, y, o); })));
    if (Kalip2.d[cur]) for (const [n0, [t, e, i, j]] of Kalip2.grup.entries()) out.push(Object.assign(h2(DIL === 'en' ? e : t), { id: 'kg' + (n0 + 1) }), el('ul', { className: 'kalip' }, ...Kalip2.d[cur].slice(i, j).map((y, n) => kon(Kalip2.d[DIL][i + n], y))));
    const m = el('input', { className: 'field', placeholder: 'Başka bir cümle yaz', ariaLabel: 'Çevrilecek cümle' }), a = dis('Google Çeviri\'de aç', '#');
    const g = () => a.href = `https://translate.google.com/?sl=${DIL}&tl=${{ zh: 'zh-CN', he: 'iw' }[cur] || cur}&text=${enc(m.value)}&op=translate`; m.oninput = g; g();
    out.push(h2('Başka bir şey söylemek için'), m, a, h2('Menü ya da tabela okumak için'), p('Fotoğrafını çek, Google Çeviri üstündeki yazıyı çevirsin. İnternet gerekir.'), dis('Fotoğraftan çevir', `https://translate.google.com/?sl=auto&tl=${DIL}&op=images`), p('Kalıpları anadili konuşan biri denetlemedi.', 'dip'));
    return [c && c !== '0' ? `${ad(c)}: konuşma` : 'Konuşma kalıpları', out];
  }

  // ---- Ülke rehberi ----
  const fark = z => { const n = new Date(), g = t => Date.parse(n.toLocaleString('en-US', { timeZone: t })) / 6e4; return Math.round(g(z) - g(B[yurt()].z || 'Europe/Istanbul')); };
  const saat = m => { const a = Math.abs(m), t = [a >= 60 && Math.floor(a / 60) + ' saat', a % 60 && a % 60 + ' dakika'].filter(Boolean).join(' '); return m ? `${ad(yurt())} saatinden ${t} ${m > 0 ? 'ileride' : 'geride'}` : `${ad(yurt())} ile aynı`; };
  const satir = (a, b, c) => el('div', { className: 'sat' }, el('small', { textContent: a }), el('b', { textContent: b }), c ? el('i', { textContent: c }) : '');
  const tel = (n, t) => el('a', { href: 'tel:' + n.replace(/[^\d+]/g, ''), className: 'tel' }, el('small', { textContent: t }), el('b', { textContent: n }));
  // Hangi fiş hangi prize girer; d: gidilen ülke, e: ev. Voltaj farkı ayrıca söylenir
  const FIS = { C: 'CEF', E: 'CEF', F: 'CEF', A: 'AB', B: 'B' };
  function fis(d, e) { if (!d || !e) return ''; const g = new Set(e[0].split('').flatMap(x => (FIS[x] || x).split(''))), l = d[0].split(''), n = l.filter(x => g.has(x)).length, v = +d[1].split('/')[0], w = +e[1].split('/')[0]; return (n === l.length ? 'Kendi fişin çoğunlukla uyar' : n ? 'Kendi fişin bazı prizlere uyar, adaptör al' : 'Adaptör gerekir') + (v < 200 && w >= 200 ? '. Voltaj düşük, cihazın 110 V desteklemeli' : v >= 200 && w < 200 ? '. Voltaj yüksek, cihazın 220 V desteklemeli' : ''); }
  // Acil numaralar: rehberde ve Başım dertte ekranında aynı
  function acil(c) {
    const q = B[c], out = [];
    if (q?.a) {
      const [a, b, i] = q.a, ay = a && a === b && b === i, l = ay ? a.split('/').map(n => [n, 'Polis, ambulans, itfaiye']) : [[a, 'Polis'], [b, 'Ambulans'], [i, 'İtfaiye']].filter(x => x[0]).flatMap(([n, t]) => n.split('/').map(x => [x, t]));
      out.push(h2('Acil durum'), el('div', { className: 'teller' }, ...l.map(([n, t]) => tel(n, t)))); if (q.f) out.push(p('Kaynaklar bu ülkede birbirini tutmuyor. Varınca otelinden doğru numaraları sor.', 'uyar'));
      out.push(p('Numaralar Vikipedi\'den alındı ve değişebilir, yola çıkmadan doğrula.', 'dip'));
    } else out.push(h2('Acil durum'), p('Bu bölge için acil numara bulunamadı, varınca otelinden sor.', 'uyar'));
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
    const k = x.a ? gunFark(bugun(), x.a) : null, g = k != null && k <= 0 ? 1 - k : 0, durum = k == null ? 'Tarihini seç' : x.z && x.z < bugun() ? 'Bitti' : k > 0 ? `${k} gün kaldı` : `Gezinin ${g}. günü`;
    if (kisa) return el('div', { className: 'siradaki bilet kisa' }, el('button', { className: 'ustu', onclick: () => nav('plan', x.id) }, biletYuz(x, durum, 1)));
    const kart = el('div', { className: 'siradaki bilet' }, el('button', { className: 'ustu', onclick: () => nav('plan', x.id) }, el('span', { className: 'poster' }, el('b', { textContent: x.ad })), biletYuz(x, durum)), el('div', { className: 'kocan' }, ...[g ? ['🗓️', 'Günün planı', () => nav('gun', x.id, g)] : ['🧳', 'Yola çıkmadan', () => nav('hazir', Durak.hazirUlke(x)[0] || x.c)], ['📖', 'Ülke rehberi', () => nav('rehber', x.c)], g ? ['🧾', 'Harcama ekle', () => { nav('plan', x.id); setTimeout(() => { const h = document.querySelector('.harca'); h?.scrollIntoView({ block: 'center' }); h?.querySelector('[inputmode=decimal]')?.focus({ preventScroll: true }); }, 350); }] : ['👕', 'Bavul listesi', () => nav('bavul', x.c)]].map(([e, t, f]) => el('button', { onclick: f }, Ikon(e), t))));
    resimle(kart, x.c, kart.querySelector('.poster')); return kart;
  }
  // Biletin yüzü: nereden nereye, tarih ve kalan gün
  const biletYuz = (x, durum, adli) => el('span', { className: 'yuz' }, el('span', { className: 'yol' }, adli ? el('b', { className: 'kisaad', textContent: x.ad }) : Durak.rota(x, yurt()) || Nesne.rota(yurt(), x.c, ad), x.a ? el('i', { textContent: tarihAralik(x) }) : ''), el('span', { className: 'kalan' }, ...Nesne.sayac(durum)));
  const tarihAralik = x => x.z ? `${Nesne.aralik(x.a, x.z)}, ${gunFark(x.a, x.z) + 1} gün` : tarih(x.a + 'T12:00');
  // Başım dertte: Seyahat ana ekranında ve ülke sayfasında hep aynı satır, numarası üstünde. adli: hangi ülke olduğu da yazılır
  const dertSatir = (c, adli) => el('div', { className: 'kare dertsatir' }, el('button', { className: 'imdat', onclick: () => nav('dert', ...(c ? [c] : [])) }, Ikon('🆘'), el('span', {}, el('b', { textContent: 'Başım dertte' }), el('small', { textContent: c ? (adli ? ad(c) + ': ' : '') + Canli.acil(c) : 'Ülkeni seç, polis ve ambulans numarası gelsin' }))));
  // Kapak başlığı: en uzun sözcük bir satıra, tamamı iki satıra sığacak kadar büyür (tasarim.css .dev). Tabela yazısı inince bir kez daha ölçülür
  const kalem = document.createElement('canvas').getContext('2d'), harf = t => { kalem.font = '800 100px Tabela,"Arial Narrow",sans-serif'; const w = x => kalem.measureText(x).width / 100; return Math.max(1.3, w(t) / 1.8, ...t.split(/\s+/).map(w)).toFixed(2); };
  const dev = t => el('b', { className: 'dev', textContent: t, style: `--harf:${harf(t)}` + (/\s/.test(t) ? ';--tavan:var(--iki)' : '') });
  document.fonts?.load?.('800 100px Tabela').then(() => { for (const e of document.querySelectorAll('.dev')) e.style.setProperty('--harf', harf(e.textContent)); }, () => {});
  // Fotoğrafı (ve kapaksa altındaki hakkı) yerine koyar; fotoğraf yoksa zemin düz petrol kalır
  const resimle = (k, c, yer = k) => kapaklar([c]).then(o => { const [u, n] = o[c] || []; if (!u) return; const h = yer === k ? hak(n) : '', im = el('img', { alt: '', onload: () => k.classList.add('foto'), onerror: () => { im.remove(); if (h) h.remove(); } }); im.src = u; yer.prepend(im); if (h) yer.append(h); });
  const hak = n => el('a', { className: 'hak', href: 'https://en.wikipedia.org/wiki/File:' + enc(n), target: '_blank', rel: 'noopener', textContent: 'Fotoğraf: Vikipedi' });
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
    const d = Dikkat.l[c]; if (!d) return ''; const y = Array.isArray(d.b) ? yuz([...new Set(d.b)].map(x => say(x, '').trim()).join('-')) : d.b === 0 ? 'Yok' : d.b === null ? 'Dahil' : '', l = [['Bahşiş', y], ['Ödeme', ['', 'Nakit', 'Kart ve nakit', 'Kart'][d.k]], ['Musluk suyu', ['İçilmez', 'İçilir', 'Yere göre'][d.s]]].filter(x => x[1]); if (!l.length) return '';
    return el('button', { className: 'ozetle', onclick: () => nav('dikkat', c) }, ...l.map(([a, b]) => el('span', {}, el('small', { textContent: a }), el('b', { textContent: b }))));
  }
  // Ülke sayfasının tepesi: saat, hava, kur ve acil numara tek bakışta
  function bakis(c, q) {
    const kp = (b, v, i) => Nesne.kapakcik(b, v, i), inis = k => () => document.getElementById(k)?.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }), s = (a, b, k) => el(k ? 'button' : 'div', k ? { onclick: inis(k) } : {}, el('small', { textContent: a }), b), h = el('b', { textContent: '…' }), k = el('b', { textContent: '…' }), dk = Durak.ulkede(c), o = dk?.lat != null ? dk : q.bk ? { lat: q.bk[0], lon: q.bk[1] } : Geo.by[c].f?.c && { lat: Geo.by[c].f.c[1], lon: Geo.by[c].f.c[0] }, pb = q.p[0], hu = s('Hava', h, 'bolhava'), ku = pb && pb !== birim() ? s(`1 ${kisa(pb)}`, k, 'bolpara') : '';
    if (o) havaAl(o).then(({ v }) => kp(h, isi(v.s), Ikon(hava(v.k)[1])), () => hu.remove()); if (ku) kurlar().then(({ v }) => { const n = cev(1, pb, birim(), v.r); if (n == null) return ku.remove(); const kat = [1, 100, 1000, 10000, 100000].find(x => x * n >= .5) || 100000; ku.firstChild.textContent = say(kat, kisa(pb)); kp(k, say(n * kat, kisa(birim()))); }, () => ku.remove());
    return el('div', { className: 'tabela' }, q.z ? s('Saat', kp(el('b'), new Date().toLocaleTimeString(YEREL, { timeZone: q.z, hour: '2-digit', minute: '2-digit' }))) : '', o ? hu : '', ku);
  }
  function rehber(c) {
    const q = B[c], out = [], M = A.harita(); if (!q) return [ad(c), [p('Bu bölge için hazır bilgi yok.'), btn('Haritada aç', () => nav(c))]];
    const mine = A.fotolar().filter(x => x.c === c).length, tr = c === yurt();
    if (Geo.by[c]) yaz('son', [c, ...oku('son', []).filter(x => x !== c)].slice(0, 6)); out.push(el('section', { className: 'tepe ulke' }, kapak(c), el('div', { className: 'ustu' }, el('small', { className: 'kunye' }, A.bayrak({ id: c }), el('i', { textContent: 'Ülke rehberi' })), dev(ad(c)))), bakis(c, q), dertSatir(c), Bugunum.resmi(c), ozetle(c));
    // Gezinin hangi aşamasındaysa o bölüm en üstte durur
    const pl = Durak.ilk(planlar(), c), asama = !pl || pl.a > bugun() ? 'Gitmeden' : pl.a === bugun() ? 'Varınca' : pl.z === bugun() ? 'Dönerken' : 'Gezerken', bol = [];
    // Her bölümün en çok iki baş yazısı vardır (beşinci değer 1): geniş satır, altında canlı bilgi. Kalanlar iki sütun satır
    const kare = (b, l) => bol.push([b, el('div', { className: 'kare' }, ...l.filter(Boolean).map(([e, t, k, f, bas]) => { const x = el('button', { onclick: f || (() => nav(k, c)) }, ...bas ? [el('span', {}, el('b', { textContent: t }), Canli.bilgi(k, c)), Ikon(e)] : [Ikon(e), t]); if (bas) { x.className = 'bas'; x.dataset.k = k; } return x; }))]);
    kare('Gezerken', [['🏛️', 'Gezilecek yerler', 'gez', 0, 1], LezzetVeri[c] && ['🥘', 'Ne yenir?', 'lezzet', 0, 1], MetroVeri[c] && ['🚇', 'Metro ve otobüs', 'metro'], ['💬', 'Konuşma', 'konus'], c !== yurt() && ['tag', 'Oradaki adı ne?', 'adi'], ['📍', 'Yakınımda', '', () => nav('yakin', '0', c)], ['🛡️', 'Bahşiş ve kandırılma', 'dikkat'], ['⚖️', 'Kurallar', 'kural'], ['🍽️', 'Yemek kartı', 'yemek'], AlacakVeri.some(x => x.c.includes(c)) && ['🎁', 'Ne alınır?', 'alacak'], ['👪', 'Çocuk, yaşlı, engelli', 'kimle']]);
    kare('Varınca', [['✈️', 'Havalimanından şehre', 'varis', 0, 1], ['📶', 'İnternet', 'internet', 0, 1], ['🏧', 'Nakit ve ATM', 'nakit'], ['🛏️', 'Otelim', 'otelim'], ['hand-heart', 'Vardım, iyiyim', 'vardim'], c === 'TR' && yurt() !== 'TR' && ['🛃', 'Getirme sınırı', 'donus']]);
    kare('Gitmeden', [!tr && ['🧳', 'Yola çıkmadan', 'hazir', 0, 1], Secim.onbiletVar(c) && ['🎫', 'Önceden bilet al', 'onbilet', 0, 1], ['🌤️', 'Ne zaman gidilir?', 'iklim', 0, tr || !Secim.onbiletVar(c)], c !== yurt() && ['💰', 'Ne kadar tutar?', 'tutar'], ['💉', 'Sağlık ve aşı', 'saglik'], KartVeri.some(x => x.c === c) && ['💳', 'Şehir kartı', 'kart'], Secim.bedavaVar(c) && ['🎟️', 'Ücretsiz müze günleri', 'bedava'], ['🔀', 'Karşılaştır', 'kars'], ['👕', 'Bavul listesi', 'bavul'], ['📆', 'Tatil ve pazar günleri', 'tatil'], SenlikVeri.some(e => e.c === c && e.z >= bugun()) && ['🎉', 'Şenlikler', 'senlik'], ['🚗', 'Araba kullanmak', 'surus']]);
    kare('Dönerken', [['🛍️', 'Vergi iadesi', 'vergi', 0, 1], yurt() === 'TR' ? ['🛃', c === 'TR' ? 'Getirme sınırı' : 'Türkiye\'ye dönüş', 'donus'] : c !== yurt() && ['🛃', 'Eve dönerken gümrük', '', () => nav('donus', c, 'ev')], ['📷', mine ? mine + ' fotoğrafım' : 'Fotoğraflarım', '', () => nav(c)]]);
    // Hat: gezinin dört durağı zaman sırasıyla. Şimdiki durağın bölümü en üstte, ötekiler yine zaman sırasında
    const HAT = ['Gitmeden', 'Varınca', 'Gezerken', 'Dönerken'], hatAd = DIL === 'en' ? ['Before', 'Arrival', 'There', 'Return'] : HAT, yeri = x => HAT.indexOf(x[0]); bol.sort((x, y) => (y[0] === asama) - (x[0] === asama) || yeri(x) - yeri(y));
    const varP = planlar().find(x => Durak.gecer(x, c) && (!x.z || x.z >= bugun())); out.push(varP ? btn('🗓️ Planımı aç', () => nav('plan', varP.id), 'main') : el('div', { className: 'planlaiki' }, btn('🗓️ Gezi planla', () => yeniPlan(c), 'main'), Kesif.istekDugme(c)));
    out.push(el('div', { className: 'atla hat' }, ...bol.map((b, i) => [b, 'bol' + i]).sort((x, y) => yeri(x[0]) - yeri(y[0])).map(([b, i]) => { const x = el('button', { textContent: hatAd[yeri(b)], value: i, ariaLabel: b[0], className: b[0] === asama ? 'burada' : '', onclick: () => document.getElementById(i)?.scrollIntoView({ block: 'start', behavior: 'smooth' }) }); if (b[0] === asama) x.setAttribute('aria-current', 'step'); return x; })));
    bol.forEach(([b, k], i) => out.push(Object.assign(h2(b), { id: 'bol' + i, className: 'durakbas' }), k));
    // Baş yazının küçük fotoğrafı, satır ekrana yaklaşınca gelir; kapaktaki fotoğraf ikinci kez gösterilmez
    const goz = new IntersectionObserver(l => l.forEach(({ isIntersecting, target: b }) => { if (!isIntersecting) return; goz.unobserve(b); (b.dataset.k === 'lezzet' ? Secim.lezzetResim(c) : Promise.resolve(oku('ara', []).find(x => x.k.startsWith(`gez-${c}-`))?.v?.find(x => x.r)?.r)).then(u => { if (u) b.lastChild.replaceChildren(el('img', { alt: '', src: u, onerror: e => e.target.replaceWith(Ikon('chevron-right')) })); }, () => {}); }), { rootMargin: '300px' });
    for (const b of bol.flatMap(([, k]) => [...k.children])) if (/^(gez|lezzet)$/.test(b.dataset.k)) goz.observe(b);
    out.push(el('div', { id: 'bolacil' }), ...acil(c));
    if (!tr && yurt() !== 'TR') out.push(...KONS[yurt()] || Evrak.hat(yurt()) ? [tel(...KONS[yurt()] || Evrak.hat(yurt()).slice(0, 2))] : [], dis(`${ad(yurt())} temsilciliğini haritada bul`, harita(`embassy consulate of ${en(yurt())} in ${en(c)}`)), c === 'TR' ? dis('Türkiye\'ye giriş ve vize kuralları (resmî)', 'https://mfa.gov.tr/visa-information-for-foreigners.en.mfa') : dis('Giriş ve vize kurallarını ara', `https://www.google.com/search?q=${enc(`${en(c)} entry visa requirements for ${en(yurt())} citizens official government`)}`), p('Giriş kuralları pasaportuna göre değişir ve sık güncellenir. Yalnız resmî siteye güven.', 'dip'));
    if (!tr && yurt() === 'TR') out.push(tel('+90 312 292 29 29', 'Dışişleri Konsolosluk Çağrı Merkezi, 7/24'), dis('Türk vatandaşları için vize durumu (Dışişleri)', 'https://www.mfa.gov.tr/turk-vatandaslarinin-tabi-oldugu-vize-uygulamalari.tr.mfa'));
    out.push(h2('Bilmen gerekenler')); const g = el('div', { className: 'sats' });
    if (q.z) g.append(satir('Saat' + (q.zc ? ' (başkent)' : ''), new Date().toLocaleTimeString(YEREL, { timeZone: q.z, hour: '2-digit', minute: '2-digit' }), tr ? '' : saat(fark(q.z)) + (q.zc ? ', ülkede birden çok saat var' : '')));
    if (q.p.length) g.append(satir('Para', q.p.map(x => nesne('currency', x)).join(', '), q.p.join(', ')));
    const dl = [...new Set(q.l.map(l => nesne('language', l)).filter(Boolean))]; if (dl.length) g.append(satir('Dil', dl.slice(0, 4).join(', ') + (dl.length > 4 ? ` ve ${dl.length - 4} dil daha` : '')));
    if (q.e) g.append(satir('Priz', q.e[0].split('').join(', ') + ' tipi, ' + q.e[1] + ' V', tr ? '' : fis(q.e, B[yurt()].e)));
    g.append(satir('Trafik', q.s ? 'Soldan akar' : 'Sağdan akar', q.s ? 'Karşıya geçerken önce sağına bak' : '')); if (q.k) g.append(satir('Telefon kodu', q.k)); out.push(g);
    if (q.p.some(x => x !== birim())) out.push(Object.assign(h2('Para çevir'), { id: 'bolpara' }), cevirici(q.p[0], 1));
    const dk = Durak.ulkede(c), o = dk?.lat != null ? dk : q.bk ? { lat: q.bk[0], lon: q.bk[1] } : Geo.by[c].f?.c && { lat: Geo.by[c].f.c[1], lon: Geo.by[c].f.c[0] }; if (o) out.push(Object.assign(h2('Hava durumu'), { id: 'bolhava' }), havaKutu(o, o === dk ? dk.ad : q.bk ? 'Başkent' : ad(c)));
    out.push(h2('Ulaşım ve konaklama'), el('div', { className: 'two' }, dis('✈️ Uçak ara', 'https://www.google.com/travel/flights?hl=' + DIL + '&q=' + enc(ad(c) + ' uçak bileti')), dis('🛏️ Otel ara', 'https://www.google.com/travel/search?hl=' + DIL + '&q=' + enc(ad(c) + ' otel')), btn('🚆 Şehirden şehre', () => nav('sehirden', c)), dis('🚇 ' + (MetroVeri[c] ? 'Durakları haritada gör' : 'Toplu taşıma'), harita('toplu taşıma ' + ad(c))), dis('🚗 Araç kiralama', harita('araç kiralama ' + ad(c))), dis('🎫 Tur ve bilet ara', 'https://www.google.com/search?q=' + enc(ad(c) + ' tur bilet'))), p('Şehirden şehre dışındakiler uygulamanın dışında açılır. Rezervasyon ve ödeme o sitelerde yapılır.', 'dip'));
    out.push(p('Priz bilgisi: Vikipedi (CC BY-SA). Para, dil ve telefon kodu: world-countries (ODbL). Başkentin yeri: GeoNames (CC BY 4.0).', 'dip'));
    return [ad(c) + ' rehberi', out];
  }

  // ---- Plan, bütçe, liste ----
  // tas: "Gezi planla"ya basınca açılan, henüz hiçbir şey yazılmamış plan. Listelerde görünmez, ilk değişiklikte gerçek plan olur
  // Eski yedekten eksik alanla ya da dönüşü gidişten önce gelen plan burada düzelir
  const hamPlan = () => oku('plan', []).map(x => ({ is: [], h: [], li: [], ...x, ...x.a && x.z && x.z < x.a ? { z: '' } : {} })).map(Durak.oku), planlar = () => hamPlan().filter(x => !x.tas), kaydet = l => { if (!yaz('plan', l.map(Durak.yaz))) A.say('Kaydedilemedi, telefonda yer kalmamış olabilir.'); }, degis = (id, f) => { const l = hamPlan(), x = l.find(y => y.id === id); if (x) { if (x.tas) A.unut('seyahat'); delete x.tas; f(x); kaydet(l); } }; // yeni gezide ana ekran baştan, biletten açılır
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
  const LISTE = ['Pasaport ve vize', 'Uçak bileti ve otel onayı', 'Seyahat sağlık sigortası', 'Banka kartı ve biraz nakit', 'Telefon şarjı ve priz adaptörü', 'İlaçlar ve reçeteler', 'Yurt dışı internet paketi'];
  const gunFark = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5), bugun = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const geziAdi = c => ad(c) + ' gezisi';
  // Aramada şehre dokunan kişi ülke sayfasından plan açınca o şehir ilk durak olur
  let aranan = null; const sehirSec = (c, s) => { aranan = { c, s }; nav('rehber', c); };
  async function sehirNokta(id, c, s) { try { const j = await getir(`https://photon.komoot.io/api/?q=${enc(s)}&limit=10&layer=city&layer=district&layer=county`), g = j.features.find(f => f.properties.countrycode === c)?.geometry.coordinates, l = hamPlan(), d = g && l.find(x => x.id === id)?.durak?.find(d => d.ad === s && d.lat == null); if (d) { d.lat = +g[1].toFixed(5); d.lon = +g[0].toFixed(5); kaydet(l); } } catch (e) { console.warn('sehir', e.message); } }
  function yeniPlan(c, ek) { const l = planlar(), id = Date.now().toString(36), x = { id, c, ad: geziAdi(c), a: '', z: '', is: ek ? [ek] : [], li: LISTE.map((t, i) => ({ t, ok: 0, k: LK[i] })).filter((_, i) => c !== yurt() || ![0, 2, 6].includes(i)), ...ek ? {} : { tas: 1 }, h: [], b: 0, pb: B[c]?.p[0] || 'EUR' }; l.unshift(x); const s = !ek && aranan?.c === c && aranan.s, bk = s && B[c].bk && SehirVeri.baskent(c, B[c].b) === s && B[c].bk; if (s) { Durak.ekle(x, { c, ad: s, ...bk ? { lat: bk[0], lon: bk[1] } : {} }); aranan = null; } kaydet(l); if (s && !bk) sehirNokta(id, c, s); if (!ek) nav('plan', id); return x; }
  // Başkasından gelen plan (ek.js planal): kendi bütçesi ve hazırlık listesiyle açılır
  function planEkle(g) { const x = yeniPlan(g.c, {}); degis(x.id, y => Object.assign(y, { ad: g.ad, a: g.a, z: g.z, is: g.is, kk: g.kk, ...g.durak?.length ? { durak: g.durak } : {} })); return x.id; }
  function plusBtn(c, t, o) { const v = () => planlar().find(x => Durak.gecer(x, c) && (!x.z || x.z >= bugun())), has = () => v()?.is.some(i => i.t === t), b = el('button', { className: 'mini', textContent: has() ? '✓ Planda' : '+ Plana ekle' }); b.onclick = () => { if (has()) return nav('plan', v().id); const x = v(), i = { t, g: 0, ok: 0, lat: o.lat, lon: o.lon, ...Planek.turden(TURLER.findIndex(z => z[0] === o.t)) }; x ? degis(x.id, y => y.is.push(i)) : yeniPlan(c, i); b.textContent = '✓ Planda'; }; return b; }
  let acikIs = ''; const secGun = {}; // planda seçili gün, yalnız ekran açıkken
  // Yazılan tarih kaydedilebilir mi? Değilse nedeni
  const tarihHata = (v, en) => !v ? '' : v < '2000' || v >= '2100' ? 'Yılı kontrol et.' : en && v < en ? 'Dönüş günü gidişten önce olamaz.' : '';
  function plan(id) {
    const x = hamPlan().find(y => y.id === id); if (!x) { setTimeout(() => nav('seyahat')); return ['Plan', []]; }
    const gt = (...a) => { degis(id, () => {}); nav(...a); }; // plandan işe geçen kişi planı kullanıyor demektir
    const yen = f => { degis(id, f); A.side(); }, out = [], gun = x.a && x.z && x.z >= x.a ? Math.min(60, gunFark(x.a, x.z) + 1) : 0;
    const kal = x.a && gunFark(bugun(), x.a), tarihli = !!(x.a && x.z), bitti = x.z && bugun() > x.z, durum = x.a ? kal > 0 ? `${kal} gün kaldı` : bitti ? 'Bu gezi bitti' : `Gezinin ${1 - kal}. günü` : 'Tarihini seç';
    // Tepe: gezinin kapağı. Fotoğraf yoksa düz renk kalır; biten gezide sağ üstte damga
    const git = k => document.getElementById(k)?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    const tepe = el('section', { className: 'tepe plantepe' }, el('div', { className: 'ustu' }, el('small', { className: 'kunye' }, ...Durak.bayraklar(x), el('i', { textContent: x.a ? tarihAralik(x) : ad(x.c) })), dev(x.ad), el('span', { className: 'kalan', textContent: durum })), bitti ? Nesne.damga(x.c, x.z) : ''); resimle(tepe, x.c);
    const inp = (k, l, t = 'text') => el('label', { textContent: l }, el('input', { className: 'field', type: t, maxLength: 80, value: x[k] || '', ...k === 'z' && x.a ? { min: x.a } : {}, onchange: e => {
      const v = e.target.value.trim(), h = k === 'ad' ? !v && 'Geziye bir ad yaz.' : tarihHata(v, k === 'z' && x.a); if (h) { e.target.value = x[k] || ''; return A.say(h); }
      yen(y => { if (Durak.liste(y).length && k !== 'ad') return Durak.geziTarih(y, k === 'a' ? v : y.a, k === 'z' ? v : y.z); y[k] = v; if (k === 'a' && y.z && y.z < y.a) y.z = y.a; });
    } }));
    const say1 = l => `${l.filter(i => i.ok).length}/${l.length}`, kare = (e, t, f) => el('button', { onclick: f }, Ikon(e), t);
    out.push(tepe, Kesif.istekPlan(x), tarihli ? '' : el('div', { className: 'row' }, inp('a', 'Gidiş', 'date'), inp('z', 'Dönüş', 'date')), bitti ? '' : Canli.sirada(x), el('div', { className: 'ikisut' }, Canli.butce(x, () => git('planb')), Canli.yanina(x, () => git('planli'))), el('div', { className: 'kare plankare' }, kare('🏛️', 'Yer bul', () => gt('gez', x.c)), kare('🕘', 'Günün planı', () => gt('gun', id, secGun[id] || (x.a && x.a <= bugun() ? Math.min(gun || 1, gunFark(x.a, bugun()) + 1) : 1))), kare('📖', 'Ülke rehberi', () => nav('rehber', x.c)), kare('🏁', 'Gezi özeti', () => gt('ozet', id))), ...bitti ? [Planek.donunceDugme(x), ...Ani.bitenPlan(x)] : []);
    out.push(...Durak.bolum(x)); const PR = Durak.parcalar(x), denk = PR.flatMap(Secim.senlikDenk); if (denk.length && !(x.z < bugun())) out.push(btn('🎉 ' + (DIL === 'en' ? 'During your trip: ' : 'Gezine denk geliyor: ') + denk.slice(0, 2).map(e => e.ad[DIL === 'en' ? 1 : 0]).join(', ') + (denk.length > 2 ? ` +${denk.length - 2}` : ''), () => nav('senlik', denk[0].c)));
    const bdv = tarihli && !bitti && PR.find(s => s.z >= bugun() && BedavaVeri.some(e => e.c.includes(s.c) && Secim.bedavaGun(e, s.a > bugun() ? s.a : bugun(), s.z).length)); if (bdv) out.push(btn('🎟️ ' + 'Gezinde ücretsiz müze günleri var', () => nav('bedava', bdv.c)));
    out.push(h2('Gün gün plan'), Kesif.dagitGeri(x), Planek.yagmurSatir(x), TurEk.yuksekSatir(x));
    const gunAd = g => g ? (x.a ? new Date(Date.parse(x.a + 'T12:00') + (g - 1) * 864e5).toLocaleDateString(YEREL, { day: 'numeric', month: 'long', weekday: 'long' }) : `${g}. gün`) : 'Günü seçilmedi';
    const N = Math.max(gun, ...x.is.map(i => i.g || 0)), sira = x.is.map((i, n) => ({ i, n })).sort((a, b) => (a.i.g || 99) - (b.i.g || 99) || (a.i.s || '99').localeCompare(b.i.s || '99'));
    // Gün şeridi: seçilen gün süzülür, yazılan iş o güne eklenir
    if (secGun[id] > N) secGun[id] = 0; const sg = secGun[id] || 0, kisaGun = g => x.a ? new Date(Date.parse(x.a + 'T12:00') + (g - 1) * 864e5).toLocaleDateString(YEREL, { day: 'numeric', weekday: 'short' }) : `${g}. gün`;
    if (N > 1) { const yap = t => { const m = /\d+/.exec(t); return m ? [el('small', { textContent: t.replace(/\d+\.?/, '').trim() }), ' ', el('b', { textContent: m[0] })] : [t]; }, cip = (g, t) => el('button', { className: g ? 'yaprak' : 'hepsi', ariaPressed: String(g === sg), onclick: () => { secGun[id] = g; A.side(); } }, ...yap(t), g && x.is.some(i => i.g === g) ? el('i', { className: 'nokta', ariaLabel: 'dolu' }) : ''), k = el('div', { className: 'kaydir cip gunserit' }, cip(0, 'Hepsi'), ...Array.from({ length: N }, (_, i) => cip(i + 1, kisaGun(i + 1)))); out.push(k); setTimeout(() => { const b = k.querySelector('[aria-pressed=true]'); if (b) k.scrollLeft = b.offsetLeft - 18; }); }
    // Günlük başlığı: gün sayısı büyük, ay ve gün adı yanında
    const gunBas = g => { if (!g || !x.a) return el('h3', { className: 'gunbas', textContent: gunAd(g) }); const d = new Date(Date.parse(x.a + 'T12:00') + (g - 1) * 864e5), f = o => d.toLocaleDateString(YEREL, o); return el('h3', { className: 'gunbas' }, el('b', { textContent: f({ day: 'numeric' }) }), ' ' + f({ month: 'long' }) + (DIL === 'en' ? ', ' : ' ') + f({ weekday: 'long' }), Planek.gunHava(x, g)); };
    let son = -1, kol; const gor = sira.filter(({ i }) => !sg || i.g === sg); if (!x.is.length) out.push(p('Henüz bir şey eklemedin. Aşağıya yaz ya da "Yer bul" ile listeden ekle.')); else if (!gor.length) out.push(sg && Durak.cok(x) ? Durak.gunBas(x, Durak.durakta(x, sg)) : '', gunBas(sg), p('Bu gün boş.'), Bugunum.gunAlt(x, sg));
    // Çok duraklı gezide günler durağa göre öbeklenir; işi olmayan durağın da başlığı görünür
    const DB = Durak.cok(x) && x.a ? [...Durak.liste(x)] : [], DV = DB.length; let sonD = null; const durakBas = d => { if (!DV || d && d === sonD) return; while (!sg && DB.length && (!d || DB.includes(d)) && DB[0] !== d) out.push(Durak.gunBas(x, DB.shift()), p('Bu durakta henüz iş yok.', 'dip')); if (d) { if (DB[0] === d) DB.shift(); out.push(Durak.gunBas(x, d)); sonD = d; } };
    for (const { i, n } of gor) { if ((i.g || 0) !== son) { son = i.g || 0; if (son || !sg) durakBas(son ? Durak.durakta(x, son) : null); out.push(gunBas(son), son || sg ? '' : Kesif.dagitDugme(x), Bugunum.gunAlt(x, son), kol = el('div', { className: 'zaman' })); }
      const s = el('select', { className: 'field', ariaLabel: 'Gün', onchange: e => yen(y => y.is[n].g = +e.target.value) }, ...Array.from({ length: Math.max(N, 1) + 1 }, (_, g) => el('option', { value: g, textContent: g ? `${g}. gün` + Durak.gunEk(x, g) : 'Gün seç' }))); s.value = i.g || 0;
      // Günü seçilen iş tek satıra iner; ayarları üç noktayla açılır
      const ay = el('div', { className: 'isayar', hidden: !!i.g && acikIs !== id + n }), ac = i.g ? el('button', { className: 'sil', textContent: '⋯', ariaLabel: `${i.t}: gün, saat, yol`, onclick: () => { ay.hidden = !ay.hidden; acikIs = ay.hidden ? '' : id + n; ac.setAttribute('aria-expanded', !ay.hidden); } }) : ''; if (ac) ac.setAttribute('aria-expanded', !ay.hidden);
      kol.append(el('div', { className: 'is plan' + (i.ok ? ' ok' : '') }, el('label', {}, el('input', { type: 'checkbox', checked: !!i.ok, onchange: () => yen(y => y.is[n].ok = i.ok ? 0 : 1) }), el('span', { textContent: i.t }), i.s ? el('em', { textContent: i.s }) : ''), ac, ay)); ay.append(...[s, el('input', { type: 'time', className: 'field', value: i.s || '', ariaLabel: 'Saat', onchange: e => yen(y => y.is[n].s = e.target.value) }), dis('Yol', i.lat != null ? yol(i) : harita(i.t + ' ' + ad(Durak.durakta(x, i.g || 0).c)), 'mini'), sil(() => { acikIs = ''; yen(y => y.is.splice(n, 1)); })]); }
    if (!sg && x.is.length) durakBas(null); if (!sg) out.push(Bugunum.bosGunler(x));
    out.push(ekle('Yapılacak ekle', t => { const i = Planek.planaYaz(id, t, sg); if (i !== 1) yen(y => y.is.push(i || { t: t.slice(0, 200), g: sg, ok: 0 })); }, 'main', 6000), Planek.noktaDugme(x));
    const yr = sira.filter(x => x.i.lat != null).map(({ i }) => ({ n: i.t, a: i.g ? gunAd(i.g) : '', lat: i.lat, lon: i.lon })); if (yr.length) out.push(btn('🗺️ Planı haritada gör', () => A.haritada(yr)));
    if (x.is.length || x.a) out.push(Ek.planDugme(x), Bugunum.planDugme(x), Planek.evdenDugme(x));
    const bb = h2('Bütçe'), bl = h2(`Yanına al (${say1(x.li)})`); bb.id = 'planb'; bl.id = 'planli'; out.push(bb, butce(x, yen));
    if (!bitti && (x.tas || gezisi(x.c)?.id === id)) { // üç listenin toplamı; aynı ülkeye ikinci gezi varsa yalnız sıradakinde
      const hu = Durak.hazirUlke(x), hz = hu.map(hazirSay), bv = Arac.bavulSay(x.c), T = [[x.li.filter(i => i.ok).length, x.li.length], ...hz, bv].reduce((a, b) => [a[0] + b[0], a[1] + b[1]]);
      out.push(h2('Hazırlık'), p(T[0] === T[1] ? 'Hepsi tamam, iyi yolculuklar!' : `${T[1]} işten ${T[0]} tanesi tamam.`), el('progress', { max: T[1], value: T[0], ariaLabel: 'Hazırlık' }), el('div', { className: 'two' }, ...hu.map((c, i) => btn(hu.length > 1 ? `🧳 ${ad(c)}: yola çıkmadan (${hz[i].join('/')})` : `🧳 Yola çıkmadan (${hz[i].join('/')})`, () => gt('hazir', c))), btn(`👕 Bavul listesi (${bv.join('/')})`, () => gt('bavul', x.c))));
    } out.push(bl);
    x.li.forEach((i, n) => out.push(el('div', { className: 'is kisa' + (i.ok ? ' ok' : '') }, el('label', {}, el('input', { type: 'checkbox', checked: !!i.ok, onchange: () => { const v = i.ok ? 0 : 1; degis(id, y => y.li[n].ok = v); if (liK(i) && gezisi(x.c)?.id === id) ortak('l', liK(i), v, x.c); A.side(); } }), el('span', { textContent: i.t })), sil(() => yen(y => y.li.splice(n, 1))))));
    out.push(ekle('Listeye ekle', t => yen(y => y.li.push({ t, ok: 0 }))));
    if (tarihli) out.push(el('details', { className: 'acilir' }, el('summary', { textContent: 'Ad ve tarih' }), el('div', { className: 'row' }, inp('ad', 'Gezinin adı')), el('div', { className: 'row' }, inp('a', 'Gidiş', 'date'), inp('z', 'Dönüş', 'date'))));
    else out.push(el('div', { className: 'row' }, inp('ad', 'Gezinin adı')));
    const s = btn('Bu planı sil', () => { if (s.dataset.e) { x.h.forEach(Gunluk.fisSil); kaydet(planlar().filter(y => y.id !== id)); return nav('seyahat'); } s.dataset.e = 1; s.textContent = 'Emin misin? Evet, planı sil'; }); out.push(bitti ? '' : Ani.kopyaDugme(x), s);
    return [x.ad, out];
  }
  const sil = f => el('button', { className: 'sil', textContent: '×', ariaLabel: 'Sil', onclick: f });
  const ekle = (yer, f, c = 'soft', n = 200) => { const i = el('input', { className: 'field', placeholder: yer, ariaLabel: yer, maxLength: n }); return el('form', { className: 'ekle', onsubmit: e => { e.preventDefault(); if (i.value.trim()) f(i.value.trim()); else i.focus(); } }, i, el('button', { className: c, textContent: 'Ekle' })); };
  function butce(x, yen) {
    const pb = x.b || x.h.length ? x.bk || 'TRY' : birim(), TL = kisa(pb), k = el('div'), kur = sakli('kur')?.v.r, ps = [...new Set([Durak.liste(x).length && B[x.c]?.p[0] || x.pb || pb, ...Durak.ulkeler(x).length > 1 ? Durak.ulkeler(x).map(c => B[c]?.p[0]).filter(Boolean) : [], ...x.h.map(h => h.p), pb, 'EUR', 'USD'])], tl = h => cev(h.m, h.p, pb, kur);
    const top = x.h.reduce((s, h) => s + (tl(h) || 0), 0), eks = x.h.filter(h => tl(h) == null).length;
    k.append(el('label', { textContent: `Toplam bütçem (${TL})` }, el('input', { className: 'field', inputMode: 'decimal', value: x.b || '', placeholder: pb === 'TRY' ? 'Örneğin 50000' : 'Örneğin 1000', onchange: e => yen(y => { y.b = Math.max(0, sayi(e.target.value)); y.bk = pb; }) })));
    if (x.h.length || x.b) k.append(p(`Harcanan: ${say(top, TL)}` + (x.b ? top > x.b ? `, bütçeyi ${say(top - x.b, TL)} aştın.` : `, kalan: ${say(x.b - top, TL)}` : '') + (eks ? ` (${eks} harcamanın kuru bilinmiyor, toplama katılmadı)` : ''))); if (x.b) k.append(el('progress', { max: x.b, value: Math.min(top, x.b) })); k.append(...Ek.butceOzet(x, top, tl, TL));
    x.h.forEach((h, n) => k.append(el('div', { className: 'is kisa' }, el('span', { textContent: `${h.t || 'Harcama'}: ${say(h.m, h.p)}` + (h.p !== pb && tl(h) ? ` (${say(tl(h), TL)})` : '') + Aile.odedi(h) }, Gunluk.fisDugme(h)), sil(() => { Planek.iz(null, h.u, 1); yen(y => Gunluk.fisSil(y.h.splice(n, 1)[0])); }))));
    const t = el('input', { className: 'field', placeholder: 'Ne için?', ariaLabel: 'Harcama açıklaması' }), m = el('input', { className: 'field', inputMode: 'decimal', placeholder: 'Tutar', ariaLabel: 'Tutar' }), s = el('select', { className: 'field', ariaLabel: 'Para birimi' }, ...ps.map(v => el('option', { value: v, textContent: v }))), tr = Ek.turSec();
    const od = Aile.odeyen(), fa = Gunluk.fisAlan(); let isliyor = 0;
    k.append(el('form', { className: 'ekle harca', onsubmit: async e => { e.preventDefault(); const v = sayi(m.value); if (!(v > 0)) { A.say('Tutarı yaz.'); return m.focus(); } if (isliyor) return; isliyor = 1; const oa = { ...od.al(), ...await fa.al() }; yen(y => { y.h.push({ t: t.value.trim(), m: v, p: s.value, d: bugun(), k: tr.value, ...oa }); y.pb = s.value; y.bk = pb; }); } }, t, m, s, tr, ...od.l, fa.e, el('button', { className: 'soft', textContent: 'Ekle' })), od.alt, Gunluk.masrafDugme(x)); if (x.h.length) k.append(Ek.tabloIndir(x, tl, pb)); if (!kur) kurlar().then(() => k.isConnected && !k.contains(document.activeElement) && sakli('kur') && A.side(), () => {});
    return k;
  }

  // ---- Yedek ----
  // Yedek alma, geri yükleme ve ekranı yeni.js içinde; buradaki anahtar, yeni telefonda galeri fotoğrafını yedekteki notuna bağlar
  const anahtar = q => [q.t || '', q.lat, q.lon].join('|');

  // ---- Ana sayfa ----
  function ana() {
    aranan = null;
    const out = [], l = planlar().sort((a, b) => (a.z && a.z < bugun()) - (b.z && b.z < bugun()) || (a.a || '9').localeCompare(b.a || '9'));
    const sira = gezisi(); if (Kesif.kolay()) return ['Seyahat', Kesif.kolayAna(sira ? siradaki(sira) : '', sira?.c || hedef(), merhaba())];
    const ulk = Geo.countries.filter(x => B[x.c]), son = oku('son', []), one = [...new Set([...son, ...l.flatMap(Durak.ulkeler), ...Object.keys(Dikkat.l)])].filter(c => c !== yurt() && B[c] && Geo.by[c]).slice(0, 16);
    const L = secici(ulk.map(x => ({ id: x.c, n: x.n, e: x.e, a: x.a })), x => nav('rehber', x.id)), ul = L.querySelector('.list'), q = L.querySelector('#q'), hepsi = btn(`Bütün ülkeler (${ulk.length})`, () => { goster(1); if (sira) q.scrollIntoView({ block: 'start' }); }), kay = el('div', { className: 'kaydir etiketler' }, ...one.map(c => Nesne.boya(el('button', { className: 'etk', onclick: () => nav('rehber', c) }, el('span', { className: 'kod', ariaHidden: 'true', textContent: c }), A.bayrak({ id: c }), el('b', { textContent: ad(c) })), c)));
    const gc = sira && Durak.gecis(sira)?.c, dert = gc && gc !== sira.c ? el('div', {}, dertSatir(sira.c, 1), dertSatir(gc, 1)) : dertSatir(sira?.c, 1), goster = h => { const a = !!(h || q.value.trim()); ul.hidden = !a; kay.hidden = hepsi.hidden = a; if (!sira) dert.hidden = a; }; q.placeholder = 'Ülke, şehir ya da konu ara'; const oz = el('ul', { className: 'list', id: 'konular' }); ul.before(oz); q.addEventListener('input', () => { goster(0); oz.replaceChildren(...Ek.sonuc(q.value, hedef())); if (q.value.trim() && !oz.children.length && !ul.children.length) oz.append(el('li', {}, el('p', { role: 'status', textContent: 'Bulamadım. Bir ülke ya da şehir adı dene.' }))); }); goster(0);
    kapaklar(one).then(o => [...kay.children].forEach((b, i) => { const s = o[one[i]]?.[0]; if (!s) return; const im = el('img', { alt: '', onload: () => b.classList.add('foto'), onerror: () => im.remove() }); im.src = s.replace('/960px-', '/330px-'); b.prepend(im); }));
    // Üstteki biletten başka geziler: gelecek olanlar hemen altında, bitenler en sonda
    const planList = l => el('ul', { className: 'list' }, ...l.map(x => el('li', {}, el('button', { onclick: () => nav('plan', x.id) }, el('span', { textContent: x.ad }), el('em', { textContent: x.a ? tarih(x.a + 'T12:00') : 'tarihsiz' }))))), biten = l.filter(x => x.z && x.z < bugun()), obur = l.filter(x => !biten.includes(x) && x.id !== sira?.id), gelecek = obur.length ? [h2('Öbür gezilerim'), planList(obur)] : [];
    const lazim = [h2('Her an lazım'), el('div', { className: 'kare' }, ...[['📍', 'Yakınımda', 'yakin'], ...sira ? [['🛏️', 'Otelim', 'otelim', sira.c]] : [], ['💱', 'Para çevir', 'para'], ['💬', 'Konuşma', 'konus', sira?.c], ...sira && sira.c !== yurt() ? [['🍽️', 'Yemek kartı', 'yemek', sira.c]] : [], ['📷', 'Poz rehberi', 'poz']].map(([e, t, k, c]) => el('button', { onclick: () => nav(k, ...c ? [c] : []) }, Ikon(e), el('span', {}, el('b', { textContent: t }), Canli.bilgi(k, sira?.c)))))];
    // Gezisi olan önce biletini görür. Olmayana kapak soruyu sorar; yazmaya başlayınca sonuçlar hemen altında çıkar
    if (sira) out.push(siradaki(sira), dert, Planek.onde(), Bugunum.kart(), Turum.onde(), ...TurEk.onde(), Yeni.hatirla(), ...gelecek, ...lazim, h2('Ne arıyorsun?'), L, ...Kesif.istekAna());
    else { const kap = el('section', { className: 'tepe nereye' }, el('div', { className: 'ustu' }, dev('Nereye gidiyorsun?'), q)); resimle(kap, one[0]); q.addEventListener('focus', () => setTimeout(() => q.scrollIntoView({ block: 'start' }), 250)); out.push(kap, L, dert, merhaba(), Planek.onde(), Turum.onde(), ...TurEk.onde(), Bugunum.kart(), Yeni.hatirla(), ...Kesif.istekAna(), kay, hepsi, btn('🌍 Nereye gidebilirim?', () => nav('nereye')), ...lazim); }
    out.splice(sira ? 1 : 2, 0, Kesif.kolayDon());
    // Araçlar işine göre öbeklenir, her öbekte en çok altı satır. Üstteki düğmeler öbeğe indirir. Gezideyken yolda lazım olanlar öne geçer
    const hep = Object.fromEntries([...Secim.KARE(), ...Ek.KARE(), ...Arac.KARE(), ...Bugunum.KARE(), ...Yeni.KARE(), ...Kesif.KARE(), ...Aile.KARE(), ...Yakin2.KARE(), ...Saglam.KARE(), ...Planek.KARE(), ...Ani.KARE(), ...TurEk.KARE(), ['🎫', 'Turlarım', 'turlar']].map(x => [x[2], x]));
    const alti = Object.fromEntries([...Kesif.OBEK(), ...Yeni.OBEK.once, ...Yeni.OBEK.yolda, ...Aile.OBEK.once, ...Aile.OBEK.sonra, ...Yakin2.OBEK, ...Saglam.OBEK, ...Planek.OBEK, ...Ani.OBEK(), ...TurEk.OBEK, ['senlik', '2027 karnavalları, büyük maçlar'], ['kars', 'İki ülkeyi yan yana gör'], ['karne', 'Gezdiğin ülkeleri say'], ['bavul', 'Havaya ve güne göre hazırlanır'], ['bagaj', 'El bagajı, power bank, sıvı'], ['belge', 'Ekle ya da onay e-postasını yapıştır'], ['cevrimhazir', 'Haritayı indir, eksik kalmasın'], ['turlar', 'Aldığın turun günü, saati, buluşma yeri'], ['bugunne', 'Havaya göre çevrenden beş öneri'], ['sehirden', 'Tren mi, otobüs mü, uçak mı?'], ['deniz', 'Su kaç derece, güneş yakar mı?'], ['bolus', 'Kim kime ne kadar borçlu?'], ['yerim', 'Park yerini kaydet, geri dön'], ['gunes', 'Işık ne zaman güzel?'], ['namaz', 'Vakitler ve kıble yönü'], ['saat', 'Aramadan önce saate bak'], ['cevir', 'Mil, ayakkabı, derece']]);
    const evrak = [['Belgeler', 'belge', 'kisiler', 'cocuk', 'girisformu', 'kagit', 'dilekce'], ['Bavul ve alışveriş', 'bavul', 'bagaj', 'kimlik', 'sepet', 'evden']], yolda = [['Yol ve harita', 'pusula', 'gece', 'sehirden', 'yerim', 'kiralik', 'cevrimhazir'], ['Gezerken', 'bugunne', 'deniz', 'gunes', 'namaz', 'turlar', 'gemi'], ['Çeviri ve hesap', 'adi', 'dinle', 'doktor', 'cevir', 'bolus'], ['Evdekiler', 'vardim', 'evdekiler', 'saat', 'ilacsaat']];
    const G = [...sira?.a && sira.a <= bugun() ? [...yolda, ...evrak] : [...evrak, ...yolda], ['Ülkeler', ...sira ? ['nereye'] : [], 'istek', 'kars', 'senlik', 'karne']], in_ = i => () => document.getElementById('obek' + i)?.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
    out.push(h2('Bütün araçlar'), el('div', { className: 'kaydir cip' }, ...G.map(([t], i) => el('button', { textContent: t, onclick: in_(i) }))));
    for (const [i, [t, ...l]] of G.entries()) out.push(Object.assign(h2(t), { id: 'obek' + i }), ...sira && i === G.length - 1 ? [kay, hepsi] : [], el('ul', { className: 'obek' }, ...l.map(k => el('li', {}, el('button', { onclick: () => nav(k) }, Ikon(hep[k][0]), el('span', {}, el('b', { textContent: hep[k][1] }), el('small', { textContent: Canli.ana(k, alti[k]) })))))));
    if (biten.length) out.push(h2('Biten gezilerim'), planList(biten));
    out.push(h2('Ayarlar'), el('ul', { className: 'list' }, ...[['💾', 'Yedekle', 'yedek'], ['🌐', DIL === 'tr' ? 'Dil, yazı boyu · English' : 'Language, text size · T\u00fcrk' + '\u00e7e', 'ayar']].map(([e, t, k]) => el('li', {}, el('button', { onclick: () => nav(k) }, Ikon(e), el('span', { textContent: t }))))));
    return ['Seyahat', out];
  }
  // Ülke isteyen ekran ülkesiz açılırsa tahmin edilmez, sorulur. Acil numarada yalnız süren gezinin ülkesi kendiliğinden kullanılır
  const SOR = new Set('vize otelmesaj temsil dert hazir internet varis nakit dikkat kural saglik iklim tutar kimle vergi otelim lezzet yemek tatil surus gez rehber alistir kart gece cocuk doktor polis'.split(' '));
  function ulkeSor(k, alt) {
    const d = p('', 'uyar'), l = [...new Set([...gezilerim().flatMap(x => [x.c, ...Durak.ulkeler(x)]), ...oku('son', []), yurt()])].filter(c => B[c] && Geo.by[c]).slice(0, 5), sec = c => { yaz('son', [c, ...oku('son', []).filter(x => x !== c)].slice(0, 6)); nav(k, c, alt); }, sat = c => el('li', {}, el('button', { onclick: () => sec(c) }, A.bayrak({ id: c }), el('span', { textContent: ad(c) }))); d.setAttribute('role', 'status');
    if (k === 'rehber') { // gezi planlayan kişi (kolay ekran): sık gidilen ülkeler ve şehir de bulan arama
      const S = secici(Geo.countries.filter(x => B[x.c]).map(x => ({ id: x.c, n: x.n, e: x.e, a: x.a })), x => sec(x.id)), q = S.querySelector('#q'), oz = el('ul', { className: 'list' }), sik = el('div', {}, h2('Sık gidilen ülkeler'), el('ul', { className: 'list' }, ...[...new Set([...l, ...Object.keys(Dikkat.l)])].filter(c => c !== yurt() && B[c] && Geo.by[c]).slice(0, 8).map(sat)), h2('Bütün ülkeler'));
      q.placeholder = 'Ülke, şehir ya da konu ara'; S.querySelector('.list').before(oz, sik); q.addEventListener('input', () => { sik.hidden = !!q.value.trim(); oz.replaceChildren(...sik.hidden ? Ek.sonuc(q.value, '') : []); }); return ['Nereye gidiyorsun?', [S]];
    }
    return ['Hangi ülke?', [p(k === 'dert' ? 'Doğru acil numaraları göstermem için bulunduğun ülkeyi seç.' : 'Bilgiler ülkeye göre değişiyor. Bakmak istediğin ülkeyi seç.'), btn('📍 Şu an bulunduğum ülke', async () => { d.textContent = 'Konumun bulunuyor…'; try { const q = await konum(), h = await Geo.locate(q.lon, q.lat); if (h?.c) return sec(h.c); } catch {} d.textContent = 'Konumuna ulaşamadım. Ülkeyi aşağıdan seç.'; }, 'main'), d, el('ul', { className: 'list' }, ...l.map(sat)), h2('Bütün ülkeler'), secici(Geo.countries.filter(x => B[x.c]).map(x => ({ id: x.c, n: x.n, e: x.e, a: x.a })), x => sec(x.id))]];
  }
  const kim = e => [e.tagName, e.type, e.getAttribute('aria-label') || e.labels?.[0]?.firstChild?.data || e.labels?.[0]?.textContent || e.textContent, e.placeholder].join('|'), DUGME = 'a,button,input,select,textarea,summary';
  // Yarım kalan yazı: ekran tazelenince yeni kutuya taşınır, kutudan çıkınca kaydedilir
  addEventListener('focusin', e => { if (e.target.matches?.('input,textarea')) e.target._ilk = e.target.value; });
  let cizilen = null; const EKRAN = { seyahat: ana, yakin: yakinimda, gez, konus, internet, varis, dikkat, hazir, dert, otelim, nakit, ayar, rehber, plan, para: () => ['Para çevir', [cevirici()]], ...Turum.ekran, ...Arac.ekran, ...Ek.ekran, ...Secim.ekran, ...Bugunum.ekran, ...Yeni.ekran, ...Kesif.ekran, ...Poz.ekran, ...Aile.ekran, ...Yakin2.ekran, ...Saglam.ekran, ...Ani.ekran, ...Temsil.ekran, ...Evrak.ekran, ...Planek.ekran, ...Gunluk.ekran, ...TurEk.ekran };
  return {
    konum,
    varMi: k => Object.hasOwn(EKRAN, k), onumde, bitenler, ulkeler: () => Geo.countries.filter(x => B?.[x.c]),
    ulke: (k, a, b) => Yeni.ulke(k, a) || TurEk.ulke(k, a) || Yakin2.ulke(k, a) || Saglam.ulke(k, a) || Planek.ulke(k, a) || Temsil.ulke(k, a) || Evrak.ulke(k, a) || Gunluk.ulke(k, a) || Kesif.ulke(k, a) || ({ yakin: b, rehber: a, lezzet: a, alacak: a, bedava: a, alistir: a, onbilet: a, metro: a, senlik: a, kart: a, saglik: a, surus: a, iklim: a, sehirden: a, tutar: a, kars: a, internet: a, varis: a, dikkat: a, hazir: a, dert: a, otelim: a, nakit: a, bavul: a, tatil: a, yemek: a, kural: a, vergi: a, donus: a, kimle: a, gez: a, konus: a, plan: hamPlan().find(x => x.id === a)?.c, gun: (x => x && Durak.durakta(x, +b || 1).c)(planlar().find(x => x.id === a)), cevrimhazir: planlar().find(x => x.id === a)?.c || a, donusgunu: planlar().find(x => x.id === a)?.c, ozet: planlar().find(x => x.id === a)?.c, tur: Turum.ulke(a) })[k],
    async kur(a) { A = a; const Y = { osm, en, vizeYolu, yok: (t, d = 'Seyahat ekranına dön', ...k) => [p(t), btn(d, () => nav(...k.length ? k : ['seyahat']), 'main')], hepsi: () => A.hepsi(), evYaz: v => A.ev(v), fark, fis, cev, birim, kisa, el, nav, p, h2, btn, dis, oku, yaz, sakli, kurlar, say, sayi, tarih, bugun, konum, yol, harita, ad, planlar, gezisi, geziAdi, hazirOku, hazirYaz, hedef, ortak, isi, planEkle, planDegis: degis, side: () => A.side(), bilgi: c => B[c], ulkeler: () => Geo.countries.filter(x => B[x.c]).sort((a, b) => a.n.localeCompare(b.n, DIL)), hava: havaAl, havaAdi: k => hava(k), gezBolge, gezAl: (c, f) => al('gez-' + c + '-' + f.id, 24 * 14, () => gezListe(f)), cevrem, plusBtn, diller: c => dilOf(c), ses, nesne, al, getir, yurt, kapaklar, resimle, dev, yeniPlan, sehirSec, fotolar: () => A.fotolar(), sade: A.sade, bayrak: A.bayrak, geziler: () => A.geziler(), goster: (...a) => A.goster(...a), renkler: () => A.renkler(), haritada: (...a) => A.haritada(...a), en, fotoEkle: (...a) => A.fotoEkle(...a), orta: c => { const f = Geo.by[c]?.f?.c; return f && { lat: f[1], lon: f[0] }; }, uyar: t => A.say(t), metre, uzak }; Durak.kur(Y); Canli.kur(Y); Bugunum.kur(Y); Yeni.kur(Y); Kesif.kur(Y); Aile.kur(Y); Ani.kur(Y); Temsil.kur(Y); Evrak.kur(Y); Gunluk.kur(Y); Yakin2.kur(Y); Saglam.kur(Y); Planek.kur(Y); Turum.kur(Y); TurEk.kur(Y); Arac.kur(Y); Ek.kur(Y); Secim.kur(Y); Poz.kur(Y); B = await fetch('bilgi.json').then(r => r.json()); ulkeAl(); },
    ciz(k, ...a) {
      if (!B) return; // ülke bilgisi inmeden dokunuldu: açılış bitince app.js adresteki ekranı kendisi çizer
      const bilinmez = () => SOR.has(k) && !(Geo.by[a[0]] && B[a[0]]); if (bilinmez()) { const s = /^(dert|gece|cocuk|doktor|polis)$/.test(k) && gezilerim().find(x => x.a && (x.a <= bugun() || k === 'cocuk')); if (s) a = [k !== 'dert' && Durak.durakta(s).c || s.c, ...a.slice(1)]; }
      const [t, out] = bilinmez() ? ulkeSor(k, a[1]) : EKRAN[k](...a), c = this.ulke(k, ...a), M = c && Geo.by[c], g = document.getElementById('body'), P = document.getElementById('panel'), ayni = cizilen === location.hash, y = P.scrollTop;
      const od = ayni && document.activeElement !== g && g.contains(document.activeElement) ? document.activeElement : null, adi = od && kim(od), no = od ? [...g.querySelectorAll(DUGME)].filter(e => kim(e) === adi).indexOf(od) : -1; cizilen = location.hash;
      Sayfa.baslik(t);
      A.yol([['Dünya', []], Ani.gezide(k) ? ['Geziler', ['geziler']] : ['Seyahat', ['seyahat']], M && k !== 'tur' && [M.n, ['rehber', c]], k === 'gez' && M && a[1] && ['Yerler', ['gez', c]], k === 'poz' && a[0] && ['Poz rehberi', ['poz']], /^(tur|turyeni|defter|gezilen|kartal)$/.test(k) && ['Turlarım', ['turlar']]].filter(Boolean));
      g.replaceChildren(...out); Sayfa.kaydi();
      if (ayni) { P.scrollTop = y; const e = od && [...g.querySelectorAll(DUGME)].filter(e => kim(e) === adi)[no]; if (e) { e.focus({ preventScroll: true }); if ('_ilk' in od && od.value !== od._ilk && !/^(checkbox|radio|file)$/.test(od.type)) { e.value = od.value; e.addEventListener('blur', () => e.dispatchEvent(new Event('change', { bubbles: true })), { once: true }); } } } // aynı ekran tazelenince yer ve imleç korunur
    },
    geri(k, a) { const c = this.ulke(k, ...a); return Yeni.geri(k, a) || TurEk.geri(k, a) || Kesif.geri(k, a) || Yakin2.geri(k, a) || Saglam.geri(k, a) || Planek.geri(k, a) || Aile.geri(k, a) || Ani.geri(k, a) || Temsil.geri(k, a) || Evrak.geri(k, a) || Gunluk.geri(k, a) || (k === 'seyahat' ? [] : k === 'yakin' && c ? (a[0] !== '0' ? ['yakin', '0', c] : ['rehber', c]) : k === 'gez' && a[1] ? ['gez', c, a[2] ? a[1] : null] : k === 'dert' && a[1] ? ['dert', c] : /^(gez|konus|internet|varis|dikkat|hazir|dert|otelim|nakit|bavul|tatil|yemek|kural|vergi|donus|kimle|iklim|sehirden|tutar|kars|saglik|surus|kart|senlik|lezzet|alacak|bedava|alistir|onbilet|metro)$/.test(k) && Geo.by[c] ? ['rehber', c] : /^(gun|donusgunu|cevrimhazir)$/.test(k) && planlar().some(x => x.id === a[0]) ? ['plan', a[0]] : k === 'ozet' ? (planlar().some(x => x.id === a[0]) ? ['plan', a[0]] : ['gezi', a.join('-')]) : (k === 'yakin' || k === 'belge') && a[0] ? [k] : k === 'tur' || k === 'turyeni' ? ['turlar'] : k === 'poz' && a[0] ? ['poz', a[1] ? a[0] : null] : ['seyahat']); },
    // Yeni telefonda galeri taranırken yedekteki not ve yer bilgisini fotoğrafa bağla
    bekleyen(l) { const b = oku('bekle', null); if (!b || !Object.keys(b).length) return l; let n = 0; const o = l.map(q => { const k = anahtar(q), e = b[k]; if (!e) return q; delete b[k]; n++; return { ...q, ...e }; }); if (n) yaz('bekle', b); return o; }
  };
})();
