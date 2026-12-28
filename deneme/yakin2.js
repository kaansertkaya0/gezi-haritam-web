// Yakınımda ekleri: şu an açık mı, girişi uygun yerler, şehri internetsiz sakla, çocuğumun kartı, gece dönüşü.
// Metinler L('Türkçe', 'English') ile yazılır; dosya iki dilde ortaktır. rehber.js Yakin2.kur({...}) ile yardımcılarını verir.
const Yakin2 = (() => {
  let Y; const L = (a, b) => DIL === 'en' ? b : a, el = (...a) => Y.el(...a), p = (...a) => Y.p(...a), h2 = t => Y.h2(t);
  const btn = (i, t, f, c = 'soft') => el('button', { className: c, onclick: f }, i ? Ikon(i) : '', t), durumlu = c => { const x = p('', c); x.setAttribute('role', 'status'); return x; };
  const kutucuk = (t, v, f) => el('label', {}, el('input', { type: 'checkbox', checked: !!v, onchange: e => f(e.target.checked) }), t);
  const kaydet = (k, v) => { const s = Y.yaz(k, v); if (!s) Y.uyar(L('Kaydedilemedi, telefonda yer kalmamış olabilir.', 'Could not save. The phone may be full.')); return s; };

  // ==== Şu an açık mı? OpenStreetMap opening_hours çözümü ====
  // Kural: { g: [Pzt..Paz], ph: tatil kuralı mı, ay: [[ay, gün, ay, gün]], ek: öncekine eklenir, tip: 'a' açık | 'k' kapalı | '?' çözülemedi, ara: [[dakika, dakika]] }
  // Seçicisi (gün, ay) çözülemeyen yazının tamamı bırakılır; yalnız saati çözülemeyen kural o günleri "bilinmiyor" yapar.
  const GK = 'mo tu we th fr sa su'.split(' '), AK = 'jan feb mar apr may jun jul aug sep oct nov dec'.split(' '), AYR = '(?:' + AK.join('|') + ')', GUNR = '(?:' + GK.join('|') + '|ph)', HEP = [1, 1, 1, 1, 1, 1, 1];
  function coz(s) {
    let t = String(s || '').trim().toLowerCase().replace(/[–—]/g, '-').replace(/\s+/g, ' '); if (!t || t.length > 500 || t.includes('||')) return null;
    const R = [];
    for (const k0 of t.split(';')) {
      if (!k0.trim()) continue; let ilk = 1;
      // "Mo-Fr 08:00-12:00, Sa 10:00-12:00": saatten sonraki virgülün ardından gün gelirse kural öncekine eklenir
      for (const k of k0.replace(new RegExp(`(\\d\\d|off|closed) ?, ?(?=${GUNR}\\b|${AYR}\\b)`, 'g'), (m, a, i) => new RegExp(`${AYR} ?\\d\\d?(?: ?- ?(?:${AYR} ?)?\\d\\d?)?$`).test(k0.slice(0, i + 2)) ? m : a + '\u0001').split('\u0001')) { const r = kural(k.trim()); if (!r) return null; r.ek = !ilk; ilk = 0; R.push(r); }
    }
    return R.length ? R : null;
  }
  function kural(k) {
    const r = { g: null, ph: 0, ay: null, tip: 'a', ara: [] }, soz = /"/.test(k); let m; k = k.replace(/"[^"]*"/g, '').trim();
    if ((m = /^24 ?\/ ?7\b/.exec(k))) { k = k.slice(m[0].length).trim(); r.hep = 1; }
    if ((m = new RegExp(`^${AYR}(?![a-z])`).exec(k))) {
      const TA = `(${AYR})(?: ?(\\d{1,2})(?![\\d:.]))?`, bas = new RegExp(`^${TA}(?: ?- ?(?:${TA}|(\\d{1,2})(?![\\d:.])))?`); r.ay = [];
      for (;;) { if (!(m = bas.exec(k))) return null; const a = AK.indexOf(m[1]), b = m[3] ? AK.indexOf(m[3]) : a, g1 = +m[2] || 1, g2 = m[5] ? +m[5] : m[4] ? +m[4] : m[3] || !m[2] ? 31 : +m[2]; if (m[5] && !m[2] || g1 > 31 || g2 > 31) return null; r.ay.push([a, g1, b, g2]); k = k.slice(m[0].length).trim(); if (!/^,/.test(k)) break; k = k.slice(1).trim(); }
      k = k.replace(/^:\s*/, '');
    }
    if (new RegExp(`^${GUNR}(?![a-z])`).test(k)) {
      const bas = new RegExp(`^(${GUNR})(?: ?- ?(${GUNR}))?(?![a-z\\[])`);
      for (;;) { if (!(m = bas.exec(k))) return null; if (m[1] === 'ph') { if (m[2]) return null; r.ph = 1; } else { if (m[2] === 'ph') return null; r.g ||= [0, 0, 0, 0, 0, 0, 0]; const a = GK.indexOf(m[1]), b = m[2] ? GK.indexOf(m[2]) : a; for (let i = a; ; i = (i + 1) % 7) { r.g[i] = 1; if (i === b) break; } } k = k.slice(m[0].length).trim(); if (!/^,/.test(k)) break; k = k.slice(1).trim(); }
      k = k.replace(/^:\s*/, '');
    } else r.g = HEP;
    if (/^(off|closed)$/.test(k)) { r.tip = 'k'; return r; }
    if (soz) { r.tip = '?'; return r; } // "randevuyla" gibi bir not varsa saat kesin değildir
    k = k.replace(/ ?\bopen$/, ''); if (r.hep) { if (k) return null; r.ara = [[0, 1440]]; return r; }
    if (!k || /sunrise|sunset|dawn|dusk|unknown|\d ?\+/.test(k)) { if (k && /[^\w\s:.,+()-]/.test(k)) return null; r.tip = '?'; return r; }
    for (const a of k.split(',')) {
      if (!(m = /^ ?(\d{1,2})[:.](\d\d) ?- ?(\d{1,2})[:.](\d\d) ?$/.exec(a))) return null; const x = m[1] * 60 + +m[2]; let y = m[3] * 60 + +m[4];
      if (x >= 1440 || y > 2880 || m[2] > 59 || m[4] > 59) return null; if (y <= x) y += 1440; r.ara.push([x, y]);
    }
    return r;
  }
  const gunEkle = (g, n) => new Date(Date.parse(g + 'T12:00Z') + n * 864e5).toISOString().slice(0, 10);
  const ayda = (r, g) => { if (!r.ay) return true; const v = +g.slice(5, 7) * 100 - 100 + +g.slice(8, 10); return r.ay.some(([a, b, c, d]) => { const x = a * 100 + b, y = c * 100 + d; return x <= y ? v >= x && v <= y : v >= x || v <= y; }); };
  // Bir günün saatleri: { tip, ara, tatil: tatil günü ama tatil kuralı yazılmamış }
  function gunu(R, g, tatil) {
    const h = !!tatil(g), n = (new Date(g + 'T12:00Z').getUTCDay() + 6) % 7, PH = h ? R.filter(r => r.ph && ayda(r, g)) : [];
    const o = { tip: 'k', ara: [], tatil: 0 }, al = PH.length ? PH : R.filter(r => r.g?.[n] && ayda(r, g)); if (!al.length && !R.some(r => r.g)) o.tip = '?'; // yalnız tatil kuralı yazılmış
    for (const r of al) { if (!r.ek || r.tip === 'k') o.ara = []; o.tip = r.ek && o.tip === '?' ? '?' : r.tip; o.ara = [...o.ara, ...r.ara]; }
    if (h && !PH.length && o.tip === 'a' && !o.ara.some(([a, b]) => b - a === 1440)) o.tatil = 1; // 24 saat açık yer tatilde de açık sayılır
    return o;
  }
  // t: yerin kendi saatiyle 'YYYY-AA-GGTSS:DD'. d: acik | kapali | tatil (normalde açık ama bugün resmî tatil) | ? (çözülemedi) | '' (saat yazmıyor)
  function durum(s, t, tatil = () => false) {
    if (!s) return { d: '' }; const R = coz(s); if (!R) return { d: '?' };
    const g0 = t.slice(0, 10), m = t.slice(11, 13) * 60 + +t.slice(14, 16), G = [], A = []; for (let i = -2; i <= 8; i++) { const q = gunu(R, gunEkle(g0, i), tatil); G[i + 2] = q; if (q.tip === 'a') for (const [a, b] of q.ara) A.push([a + i * 1440, b + i * 1440, q.tatil]); }
    A.sort((a, b) => a[0] - b[0]); const B = []; for (const x of A) { const s = B.at(-1); if (s && x[0] <= s[1] && x[2] === s[2]) s[1] = Math.max(s[1], x[1]); else B.push([...x]); }
    const an = n => gunEkle(g0, Math.floor(n / 1440)) + 'T' + new Date((((n % 1440) + 1440) % 1440) * 6e4).toISOString().slice(11, 16), x = B.find(q => q[0] <= m && m < q[1]);
    if (x) { if (x[2]) return { d: x[0] < 0 ? '?' : 'tatil' }; const e = G[Math.floor(x[1] / 1440) + 2]; return x[1] >= 7 * 1440 ? { d: 'acik', hep: 1 } : x[1] % 1440 === 0 && e?.tip === '?' ? { d: 'acik' } : { d: 'acik', k: an(x[1]), kal: x[1] - m }; }
    if (G[2].tip === '?') return { d: '?' };
    const y = B.find(q => q[0] > m), bz = G.findIndex((q, i) => i > 2 && q.tip === '?') - 2; if (!y || bz > 0 && y[0] >= bz * 1440) return { d: 'kapali' }; return y[2] ? { d: 'kapali', yt: Math.floor(y[0] / 1440) } : { d: 'kapali', a: an(y[0]), n: Math.floor(y[0] / 1440) };
  }
  // 18.00'de, 09.00'da, 13.15'te: ek, saatin okunuşundaki son söze uyar
  const EKLER = ['', 'de', 'de', 'te', 'te', 'te', 'da', 'de', 'de', 'da'], ONLUK = { 0: 'da', 10: 'da', 20: 'de', 30: 'da', 40: 'ta', 50: 'de' }, saatYaz = t => DIL === 'en' ? t.slice(-5) : t.slice(-5).replace(':', '.');
  const saatte = t => { const n = +t.slice(-2) || +t.slice(-5, -3); return `${saatYaz(t)}'${n % 10 ? EKLER[n % 10] : ONLUK[n]}`; }, gunAd = g => new Date(g.slice(0, 10) + 'T12:00').toLocaleDateString(YEREL, { weekday: 'long' }).replace(/^./, x => DIL === 'en' ? x : x.toLocaleLowerCase('tr'));
  function durumYaz(q) {
    if (q.d === 'acik') return q.hep ? L('Açık, 24 saat', 'Open 24 hours') : !q.k ? L('Açık', 'Open') : q.kal > 1440 ? L(`Açık, ${gunAd(q.k)} ${saatte(q.k)} kapanır`, `Open, closes ${gunAd(q.k)} at ${saatYaz(q.k)}`) : L(`Açık, ${saatte(q.k)} kapanır`, `Open, closes at ${saatYaz(q.k)}`) + (q.kal <= 30 ? L(` (${q.kal} dakika kaldı)`, ` (${q.kal} min left)`) : '');
    if (q.d === 'kapali') return !q.a ? q.yt === 1 ? L('Kapalı, yarın resmî tatil', 'Closed, tomorrow is a public holiday') : L('Kapalı', 'Closed') : q.n < 1 ? L(`Kapalı, ${saatte(q.a)} açılır`, `Closed, opens at ${saatYaz(q.a)}`) : q.n === 1 ? L(`Kapalı, yarın ${saatte(q.a)} açılır`, `Closed, opens tomorrow at ${saatYaz(q.a)}`) : L(`Kapalı, ${gunAd(q.a)} ${saatte(q.a)} açılır`, `Closed, opens ${gunAd(q.a)} at ${saatYaz(q.a)}`);
    return q.d === 'tatil' ? L('Bugün resmî tatil, açık olmayabilir', 'Public holiday today, may be closed') : q.d === '?' ? L('Şu an açık mı, bilinmiyor', 'Not known if it is open now') : '';
  }

  // ---- Yerin kendi saati ---- Telefonun saat dilimi hiç kullanılmaz: uçaktan inince ya da evden bakınca yanlış olabilir.
  // Tek saatli ülkede bilgi.json yeter. Birden çok saati olan ülkede konumun dilimi Open-Meteo'dan bir kez sorulur ve saklanır.
  async function dilim(c, o) {
    const b = Y.bilgi(c); if (!b?.z) return null; if (!b.zc) return b.z; if (c === 'ES') return o.lat < 30 ? 'Atlantic/Canary' : b.z; if (c === 'PT') return o.lon < -20 ? 'Atlantic/Azores' : b.z; if (c === 'EC') return o.lon < -85 ? 'Pacific/Galapagos' : b.z;
    const la = o.lat.toFixed(1), lo = o.lon.toFixed(1); try { return (await Y.al(`dilim-${la},${lo}`, 24 * 180, async () => { const r = await Y.getir(`https://api.open-meteo.com/v1/forecast?latitude=${la}&longitude=${lo}&current=temperature_2m&timezone=auto`, {}, 12000); if (!r.timezone) throw Error('dilim'); return r.timezone; })).v; } catch { return sehirler().find(x => x.zd && Y.uzak(x, o) < 5e4)?.zd || null; }
  }
  const orada = z => { try { return new Intl.DateTimeFormat('sv-SE', { timeZone: z, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date()).replace(' ', 'T'); } catch { return null; } };
  // Yerin saati ve o ülkenin tatilleri; bulunamazsa z boş kalır ve "açık" denmez
  async function ortam(c, o) {
    const [z, T] = await Promise.all([c && o ? dilim(c, o) : null, c ? Arac.tatilAl().catch(() => null) : null]), G = new Map(); if (T) for (const x of Arac.tatilListe(T, c)) for (let d = x.d; d <= x.s; d += 864e5) { const g = new Date(d).toISOString().slice(0, 10); if (!G.has(g)) G.set(g, x); }
    return { z, tatil: g => G.get(g) };
  }

  // ==== Yakınımda sonuç listesi: durum satırı ve süzgeçler ====
  const SAATSIZ = /^(durak|otobus|taksi|cesme|park|plaj|kamp|otel)$/, BEBEKLI = /^(tuvalet|yemek|kafe|uygunwc)$/, S = { acik: 0, bebek: 0 }; // S yalnız bu oturumda; "Girişi uygun" seçimi saklanır, çünkü kişinin değişmeyen ihtiyacıdır
  const giris = () => !!Y.oku('yakinsuz', {}).g, erisim = t => t.wheelchair === 'yes' || t.wheelchair === 'limited' || t['toilets:wheelchair'] === 'yes' ? 1 : t.wheelchair === 'no' ? 0 : null, bebekli = t => /^(yes|limited)$/.test(t.changing_table || '') ? 1 : t.changing_table === 'no' ? 0 : null;
  const bebekYeri = t => ({ female_toilet: L('kadın tuvaletinde', 'in the women\'s toilet'), male_toilet: L('erkek tuvaletinde', 'in the men\'s toilet'), wheelchair_toilet: L('engelli tuvaletinde', 'in the accessible toilet'), dedicated_room: L('ayrı odada', 'in its own room'), unisex_toilet: L('ortak tuvalette', 'in the unisex toilet') })[t['changing_table:location']];
  const etiket = t => [t['toilets:wheelchair'] === 'yes' && L('uygun tuvaleti var', 'accessible toilet'), bebekli(t) && L('bebek bakım yeri var', 'baby changing') + (bebekYeri(t) ? ', ' + bebekYeri(t) : '')];
  // o: { tur, ad, ulk, yer, satir(e, durum), zengin(): etiketleri tamamlar, uzakta(): girişi uygun olanları daha geniş alanda arar, hata }
  function liste(l, o) {
    const k = el('div'), M = { z: null, tatil: () => null }, saatli = !SAATSIZ.test(o.tur), bebek = BEBEKLI.test(o.tur), F = () => ({ acik: saatli && S.acik, giris: giris(), bebek: bebek && S.bebek }); let gor = l, onceki = '', bekle = 0, hata = 0, uz = 0, uzHata = 0;
    const d = e => M.z && e.t.opening_hours ? durum(e.t.opening_hours, orada(M.z), M.tatil) : { d: '' };
    const yaz = (e, f) => { const q = saatli ? d(e) : { d: '' }, n = []; let t = durumYaz(q); if (!t && f?.acik) t = L('Çalışma saati bilgisi yok', 'No opening hours listed'); if (t) n.push(el('i', { className: 'durum ' + ({ acik: 'acik', kapali: 'kapali' }[q.d] || ''), textContent: t })); if (f?.giris && erisim(e.t) == null) n.push(el('i', { className: 'durum', textContent: L('Girişi hakkında bilgi yok', 'No information on access') })); if (f?.bebek && bebekli(e.t) == null) n.push(el('i', { className: 'durum', textContent: L('Bebek bakım yeri hakkında bilgi yok', 'No information on baby changing') })); return o.satir(e, n); };
    const imza = () => l.map(e => Object.values(d(e)).join()).join('|') + orada(M.z || 'UTC')?.slice(0, 10);
    function ciz() {
      const f = F(), acik = f.acik || f.giris || f.bebek, not = [], bak = e => { const v = [f.acik ? { acik: 1, kapali: 0 }[d(e).d] ?? null : 1, f.giris ? erisim(e.t) : 1, f.bebek ? bebekli(e.t) : 1]; return v.some(x => x === 0) ? 0 : v.some(x => x === null) ? null : 1; };
      const V = acik ? l.map(e => [e, bak(e)]) : l.map(e => [e, 1]), uy = V.filter(x => x[1] === 1).map(x => x[0]), bz = V.filter(x => x[1] === null).map(x => x[0]), kal = l.length - uy.length - bz.length, bg = saatli && M.z && M.tatil(orada(M.z)?.slice(0, 10)); gor = acik ? uy : l; onceki = imza();
      const suz = el('div', { className: 'secenek suzgec', role: 'group', ariaLabel: L('Süzgeç', 'Filter') }, saatli ? kutucuk(L('Yalnız açık olanlar', 'Open now'), S.acik, v => { S.acik = v; ciz(); }) : '', kutucuk(L('Girişi uygun', 'Wheelchair access'), giris(), v => { kaydet('yakinsuz', { ...Y.oku('yakinsuz', {}), g: v ? 1 : 0 }); ciz(); if (v) genis(); }), bebek ? kutucuk(L('Bebek bakım yeri', 'Baby changing'), S.bebek, v => { S.bebek = v; ciz(); }) : '');
      if (bg) not.push(p(bg.ay ? L(`Burada bugün resmî tatil olabilir (${bg.ad}). Yazan saatler geçerli olmayabilir.`, `Today may be a public holiday here (${bg.ad}). Listed hours may not apply.`) : L(`Burada bugün resmî tatil (${bg.ad}). Yazan saatler geçerli olmayabilir.`, `Today is a public holiday here (${bg.ad}). Listed hours may not apply.`), 'uyar'));
      if (bekle || uz) not.push(p(L('Çalışma saati ve giriş bilgisi alınıyor…', 'Getting opening hours and access details…'), 'dip')); else if (hata) not.push(el('p', { className: 'dip' }, L('Çalışma saati ve giriş bilgisi şu an alınamadı. ', 'Opening hours and access details are not available right now. '), el('button', { className: 'mini', textContent: L('Yeniden dene', 'Try again'), onclick: () => zengin() })));
      const ul = v => el('ul', { className: 'yerler' }, ...v.map(e => yaz(e, f))), eksik = f.acik && !f.giris && !f.bebek ? L('Çalışma saati bilinmeyenler', 'Opening hours not known') : f.giris && !f.acik && !f.bebek ? L('Girişi bilinmeyenler', 'Access not known') : L('Bilgisi eksik olanlar', 'Details missing');
      k.replaceChildren(suz, ...not, ...acik ? [uy.length ? ul(uy) : bekle || uz ? '' : p(f.acik && !f.giris && !f.bebek ? L('Bu listede şu an açık olduğu bilinen yer yok.', 'No place in this list is known to be open now.') : L('Bu listede seçtiğine uyduğu bilinen yer yok.', 'No place in this list is known to match.')), bz.length ? el('details', { className: 'acilir', open: !uy.length && !bekle && !uz && bz.length < 41 }, el('summary', { textContent: `${eksik} (${bz.length})` }), ul(bz)) : '', kal ? p(L(`${kal} yer uymuyor, gösterilmedi.`, `${kal} ${kal === 1 ? 'place does' : 'places do'} not match and ${kal === 1 ? 'is' : 'are'} hidden.`), 'dip') : ''] : [ul(l)],
        f.giris ? p(L('Giriş bilgisini gönüllüler yazar, çoğu yerde yazmaz. Gitmeden arayıp sor.', 'Volunteers add access details and most places have none. Call before you go.'), 'dip') : '', saatli && l.some(e => e.t.opening_hours) ? p(L('Saatler yerin kendi saatine göre. Yalnız ülkenin resmî tatilleri bilinir, bölge tatilleri bilinmez.', 'Times are local to the place. Only national holidays are known, not regional ones.'), 'dip') : '');
    }
    // Photon yalnız ad ve adres verir; saat, giriş ve bebek bakım yeri etiketleri OpenStreetMap'ten numarayla sorulur
    async function zengin() { if (!o.zengin || bekle) return; bekle = 1; hata = 0; ciz(); try { await o.zengin(); } catch (e) { console.warn('etiket', e.message); hata = 1; } bekle = 0; if (k.isConnected) ciz(); }
    async function genis() { if (!o.uzakta || uz || uzHata || l.filter(e => erisim(e.t)).length > 2) return; uz = 1; ciz(); try { const y = await o.uzakta(); if (y.length) l.splice(0, l.length, ...[...l, ...y].sort((a, b) => a.m - b.m)); } catch (e) { console.warn('uygun', e.message); } uz = 0; uzHata = 1; if (k.isConnected) ciz(); }
    ciz(); (async () => { Object.assign(M, await ortam(o.ulk, l[0])); if (k.isConnected) ciz(); await zengin(); if (giris()) genis(); })().catch(e => console.warn('durum', e));
    const sa = setInterval(() => { if (!k.isConnected) return clearInterval(sa); if (imza() !== onceki) ciz(); }, 30000);
    return { dugum: k, gorunen: () => gor };
  }

  // ==== Şehri internetsiz sakla ==== Liste IndexedDB'de (gezi-yakin), özeti sy-yakinsehir kaydında durur; yedeğe girmez, yeniden iner.
  // Overpass kuralı: şehir başına tek istek, aynı anda tek istek (rehber.js osm), dar yarıçap, tür başına sınır, 7 günden yeni liste yeniden istenmez.
  const YARI = 4000, DAR = 2000, EN_COK = 300, EN_SEHIR = 8, TAZE = 7, ESKI = 60, gunGecti = z => Math.floor((Date.now() - z) / 864e5);
  const SK = [['eczane', '["amenity"="pharmacy"]', YARI, t => t.amenity === 'pharmacy'], ['tuvalet', '["amenity"="toilets"]', YARI, t => t.amenity === 'toilets'], ['atm', '["amenity"~"^(atm|bank)$"]', YARI, t => /^(atm|bank)$/.test(t.amenity)], ['durak', '["railway"~"^(station|halt|tram_stop|subway_entrance)$"]', YARI, t => /^(station|halt|tram_stop|subway_entrance)$/.test(t.railway)], ['otobus', '["highway"="bus_stop"]', DAR, t => t.highway === 'bus_stop'], ['market', '["shop"~"^(supermarket|convenience)$"]', YARI, t => /^(supermarket|convenience)$/.test(t.shop)], ['hastane', '["amenity"~"^(hospital|clinic)$"]', YARI, t => /^(hospital|clinic)$/.test(t.amenity)]];
  const SKAD = { eczane: ['eczane', 'pharmacies'], tuvalet: ['tuvalet', 'toilets'], atm: ['ATM', 'ATMs'], durak: ['metro ve tren durağı', 'metro and train stops'], otobus: ['otobüs durağı', 'bus stops'], market: ['market', 'shops'], hastane: ['hastane', 'hospitals'] };
  const db = () => new Promise((ok, no) => { const r = indexedDB.open('gezi-yakin', 1); r.onupgradeneeded = () => r.result.createObjectStore('s', { keyPath: 'id' }); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
  const depo = async (kip, f) => { const d = await db(); try { return await new Promise((ok, no) => { const t = d.transaction('s', kip), q = f(t.objectStore('s')); t.oncomplete = () => ok(q?.result); t.onerror = t.onabort = () => no(t.error); }); } finally { d.close(); } };
  const sehirler = () => Y.oku('yakinsehir', []), sehirVar = o => sehirler().find(x => Y.uzak(x, o) < x.r / 2);
  async function sehirIndir(o, bilgi = () => {}) {
    const la = o.lat.toFixed(3), lo = o.lon.toFixed(3), S = sehirler(), eski = S.find(x => Y.uzak(x, o) < 1000); if (eski && gunGecti(eski.z) < TAZE) return eski; if (!eski && S.length >= EN_SEHIR) throw Error('dolu');
    const q = `[out:json][timeout:60][maxsize:67108864];${SK.map(([, f, r]) => `nwr${f}(around:${r},${la},${lo});out tags center 1500;`).join('')}`; let l;
    try { l = await Y.osm(q, 90000); } catch (e) { if (!/ (429|50\d)/.test(e.message)) throw e; bilgi(L('Sunucu meşgul, biraz bekleyip bir kez daha deniyorum…', 'The server is busy. Waiting, then trying once more…')); await new Promise(k => setTimeout(k, 12000)); l = await Y.osm(q, 90000); }
    const m = { lat: +la, lon: +lo }, D = {}, n = {}, c = o.c || (await Geo.locate(m.lon, m.lat).catch(() => null))?.c || ''; if (!l.length) throw Error('bos');
    for (const [k, , , uy] of SK) { D[k] = l.filter(e => uy(e.t)).map(e => ({ id: e.id, lat: +e.lat.toFixed(5), lon: +e.lon.toFixed(5), m: Y.uzak(m, e), t: Object.fromEntries([...Yeni.YT.filter(x => e.t[x]).map(x => [x, e.t[x]]), ...e.t['addr:street'] ? [['adres', [e.t['addr:street'], e.t['addr:housenumber']].filter(Boolean).join(' ')]] : []]) })).sort((a, b) => a.m - b.m).slice(0, EN_COK).map(({ m, ...e }) => e); n[k] = D[k].length; }
    const id = eski?.id || `${la},${lo}`, x = { id, ad: o.ad, c, ...m, r: YARI, z: Date.now(), n, zd: await dilim(c, m), kb: Math.round(JSON.stringify(D).length / 1000) }; await depo('readwrite', s => s.put({ id, D })); if (!kaydet('yakinsehir', [x, ...sehirler().filter(y => y.id !== id)])) throw Error('yer'); navigator.storage?.persist?.(); return x;
  }
  const sehirSil = async id => { kaydet('yakinsehir', sehirler().filter(x => x.id !== id)); await depo('readwrite', s => s.delete(id)).catch(() => {}); };
  // İnternet yokken: konumun içinde olduğu şehrin listesi. Konum da yoksa bugünkü durağın ya da tek kayıtlı şehrin listesi, merkeze göre sıralı
  async function sehirden(tur, yer) {
    const S = sehirler(); if (!S.length || !SK.some(x => x[0] === tur)) return null; const g = Y.gezisi(), d = !yer && g && Durak.durakta(g), x = yer ? S.map(s => [s, Y.uzak(s, yer)]).filter(([s, m]) => m < s.r + 3000).sort((a, b) => a[1] - b[1])[0]?.[0] : (d?.lat != null && S.find(s => Y.uzak(s, d) < s.r)) || (S.length === 1 ? S[0] : null); if (!x) return null;
    const v = (await depo('readonly', s => s.get(x.id)).catch(() => null))?.D?.[tur]; if (!v?.length) return null; const o = yer || x, l = v.map(e => ({ ...e, t: { ...e.t }, m: Y.uzak(o, e) })).sort((a, b) => a.m - b.m).slice(0, 40), gun = Y.tarih(x.z);
    return { l, not: yer ? L(`İnternet ya da arama sunucusu yok. ${x.ad} için ${gun} günü telefona indirdiğin liste, sana en yakından başlar.`, `No connection, or the search is not responding. This is the ${x.ad} list you saved on ${gun}, nearest first.`) : L(`Konumuna ulaşamadım. ${x.ad} için ${gun} günü indirdiğin liste, uzaklıklar şehrin merkezinden.`, `Could not get your location. This is the ${x.ad} list you saved on ${gun}, measured from the city centre.`) };
  }
  const sayiYaz = x => SK.filter(([k]) => x.n[k]).map(([k]) => `${x.n[k]} ${L(...SKAD[k])}`).join(', ');
  let iniyor = '';
  function sehirsakla() {
    const T = L('Şehri internetsiz sakla', 'Save a city for offline'), S = sehirler(), d = durumlu('uyar'), sec = el('div'), out = [p(L('Eczane, tuvalet, ATM, durak, market ve hastane listesi telefonuna iner. İnternet yokken Yakınımda bunları sana en yakından başlayarak gösterir.', 'Saves the pharmacies, toilets, ATMs, stops, shops and hospitals to your phone. Without internet, Near me shows them nearest first.'))];
    if (!window.indexedDB) return [T, [p(L('Bu tarayıcı liste saklamayı desteklemiyor.', 'This browser cannot save lists.'))]]; if (iniyor) d.textContent = iniyor;
    const yaz = t => { iniyor = t; const k = document.getElementById('sehirdurum'); if (k) k.textContent = t; }; d.id = 'sehirdurum';
    const basla = async o => { if (iniyor) return; sec.replaceChildren(); yaz(L(`${o.ad} listesi iniyor, bir dakika sürebilir…`, `Saving ${o.ad}. This can take a minute…`)); let s = ''; try { const x = await sehirIndir(o, yaz); s = L(`${x.ad} hazır.`, `${x.ad} is ready.`); } catch (e) { console.warn('sehir', e.message); s = e.message === 'dolu' ? L(`En çok ${EN_SEHIR} şehir saklanır. Önce birini sil.`, `You can keep up to ${EN_SEHIR} cities. Delete one first.`) : e.message === 'bos' ? L('Bu yerin çevresinde kayıtlı yer bulunamadı.', 'No places are listed around here.') : L('Liste alınamadı. İnternetini kontrol et ya da biraz sonra yeniden dene.', 'Could not get the list. Check your connection or try again in a little while.'); } iniyor = ''; if (location.hash.startsWith('#sehirsakla')) { Y.side(); yaz(s); } else Y.uyar(s); iniyor = ''; };
    if (S.length) out.push(h2(L('Telefonundaki şehirler', 'Cities on your phone')), el('ul', { className: 'yerler' }, ...S.map(x => { const g = gunGecti(x.z), sil = el('button', { className: 'mini', textContent: L('Sil', 'Delete'), ariaLabel: L(`${x.ad} listesini sil`, `Delete the ${x.ad} list`), onclick: async () => { await sehirSil(x.id); Y.side(); } }); return el('li', {}, el('div', {}, el('b', { textContent: x.ad }), el('i', { textContent: `${sayiYaz(x)}. ${L(`${Y.tarih(x.z)} günü indi, ${x.kb} KB.`, `Saved on ${Y.tarih(x.z)}, ${x.kb} KB.`)}` }), g >= ESKI ? el('i', { className: 'durum kapali', textContent: L('Liste eskidi, yenile.', 'Out of date, please refresh.') }) : ''), el('div', { className: 'yandugme' }, g >= TAZE ? el('button', { className: 'mini', textContent: L('Yenile', 'Refresh'), ariaLabel: L(`${x.ad} listesini yenile`, `Refresh the ${x.ad} list`), onclick: () => basla(x) }) : '', sil)); })));
    // Gezinin durakları bir dokunuşla; konumu belli olmayan durak aranır
    const g = Y.gezisi(), dur = g ? [...Durak.liste(g).filter(q => q.lat != null), ...(g.is || []).filter(q => q.lat != null).map(q => ({ ad: q.t, lat: q.lat, lon: q.lon, c: g.c }))].filter((q, i, a) => !sehirVar(q) && a.findIndex(w => Y.uzak(w, q) < YARI) === i).slice(0, 6) : [];
    if (dur.length) out.push(h2(L('Gezindeki yerler', 'Places on your trip')), ...dur.map((q, i) => btn('download', L(`${q.ad} çevresini sakla`, `Save around ${q.ad}`), () => basla({ ad: q.ad, c: q.c, lat: +q.lat, lon: +q.lon }), i ? 'soft' : 'main')));
    const i = el('input', { className: 'field', type: 'search', placeholder: L('Örneğin Roma', 'For example Rome'), ariaLabel: L('Şehir adı', 'City name'), maxLength: 80 });
    const f = el('form', { className: 'ekle', onsubmit: async e => { e.preventDefault(); const q = i.value.trim(); if (!q) return i.focus(); sec.replaceChildren(p(L('Aranıyor…', 'Searching…'))); try { const j = await Y.getir(`https://photon.komoot.io/api/?q=${encodeURIComponent(q)}&limit=5&layer=city&layer=district&layer=county`), b = j.features.map(x => ({ ad: x.properties.name, c: x.properties.countrycode, a: [x.properties.state, x.properties.country].filter(Boolean).join(', '), lat: x.geometry.coordinates[1], lon: x.geometry.coordinates[0] })).filter(x => x.ad); sec.replaceChildren(...b.length ? b.map(x => btn('download', `${x.ad}, ${x.a}`, () => basla(x))) : [p(L('Şehir bulunamadı, İngilizce adını dene.', 'City not found. Try its English name.'))]); } catch { sec.replaceChildren(p(L('Aranamadı, internet gerekiyor.', 'Could not search. You need a connection.'), 'uyar')); } } }, i, el('button', { className: dur.length ? 'soft' : 'main', textContent: L('Ara', 'Search') }));
    out.push(d, h2(L('Şehir ekle', 'Add a city')), f, sec, btn('map-pin', L('Bulunduğum yeri sakla', 'Save where I am'), async () => { if (iniyor) return; d.textContent = L('Konumun bulunuyor…', 'Finding your location…'); try { const o = await Y.konum(), h = await Geo.locate(o.lon, o.lat).catch(() => null); basla({ ad: h && (await Y.gezBolge(h.c, o).catch(() => null))?.n || L('Bulunduğum yer', 'My location'), c: h?.c, ...o }); } catch { d.textContent = L('Konumuna ulaşamadım. Konum iznini aç ya da şehri ara.', 'Could not get your location. Allow location access or search for the city.'); } }),
      btn('map', L('Sokak haritasını da indir', 'Download the street map too'), () => Y.nav('cevrimdisi')), p(L(`Merkezin 4 km çevresi iner, otobüs durakları 2 km. Her türden en yakın ${EN_COK} yer saklanır. Yerler kapanmış ya da taşınmış olabilir, iki ayda bir yenile. Kaynak: © OpenStreetMap katkıda bulunanları.`, `Covers 4 km around the centre, or 2 km for bus stops, with up to ${EN_COK} places of each kind. Places may have closed or moved, so refresh every two months. Source: © OpenStreetMap contributors.`), 'dip'));
    return [T, out];
  }
  // "İnternetsiz hazır mıyım?" ekranının satırı: gezideki yerler (bugunum.js yerler) için
  const hazirBak = l => { const e = l.filter(o => { const x = sehirVar(o); return !x || gunGecti(x.z) >= ESKI; }), ad = o => o.bas ? L('Başkent', 'the capital') : o.ad; return e.length ? ['eksik', L(`${e.map(ad).join(', ')} çevresinin listesi inmedi.`, `The list around ${e.map(ad).join(', ')} is not saved yet.`)] : ['hazir', L('İnternetsiz de en yakını gösterir.', 'Shows the nearest ones offline too.')]; };
  const hazirIndir = async l => { for (const o of l) { const x = sehirVar(o); if (x && gunGecti(x.z) < ESKI) continue; await sehirIndir(o.bas ? { ...o, ad: Y.bilgi(o.c)?.b || o.ad } : o); await new Promise(k => setTimeout(k, 1500)); } };

  // ==== Çocuğumun kartı ==== Çeviriler yemek.js ve kalip.js gibi: Claude yazdı, anadili konuşan biri denetlemedi (ekranda da yazar).
  // Sıra: cümle | ailemin telefonu | otelimiz. Çocuk kız da oğlan da olabilir, cinsiyete göre değişen sözün ikisi de yazılır.
  const COCUK = Object.fromEntries(Object.entries({
    tr: 'Kayboldum. Lütfen ailemi bu numaradan arayın.|Ailemin telefonu|Otelimiz', en: 'I am lost. Please call my family on this number.|My family\'s phone|Our hotel',
    de: 'Ich habe mich verlaufen. Bitte rufen Sie meine Familie unter dieser Nummer an.|Telefon meiner Familie|Unser Hotel', fr: 'Je suis perdu(e). Appelez ma famille à ce numéro, s\'il vous plaît.|Téléphone de ma famille|Notre hôtel',
    es: 'Me he perdido. Por favor, llame a mi familia a este número.|Teléfono de mi familia|Nuestro hotel', it: 'Mi sono perso/a. Per favore, chiami la mia famiglia a questo numero.|Telefono della mia famiglia|Il nostro hotel',
    pt: 'Estou perdido/a. Por favor, ligue para a minha família neste número.|Telefone da minha família|O nosso hotel', nl: 'Ik ben verdwaald. Bel alstublieft mijn familie op dit nummer.|Telefoon van mijn familie|Ons hotel',
    sv: 'Jag har gått vilse. Ring min familj på det här numret, tack.|Min familjs telefon|Vårt hotell', pl: 'Zgubiłem się / Zgubiłam się. Proszę zadzwonić do mojej rodziny pod ten numer.|Telefon mojej rodziny|Nasz hotel',
    cs: 'Ztratil(a) jsem se. Zavolejte prosím mé rodině na toto číslo.|Telefon na mou rodinu|Náš hotel', hu: 'Eltévedtem. Kérem, hívja fel a családomat ezen a számon.|A családom telefonszáma|A szállodánk',
    ro: 'M-am pierdut. Vă rog, sunați familia mea la acest număr.|Telefonul familiei mele|Hotelul nostru', hr: 'Izgubio/la sam se. Molim vas, nazovite moju obitelj na ovaj broj.|Telefon moje obitelji|Naš hotel',
    sr: 'Izgubio/la sam se. Molim vas, pozovite moju porodicu na ovaj broj.|Telefon moje porodice|Naš hotel', sq: 'Kam humbur. Ju lutem, telefononi familjen time në këtë numër.|Telefoni i familjes sime|Hoteli ynë',
    id: 'Saya tersesat. Tolong telepon keluarga saya di nomor ini.|Telepon keluarga saya|Hotel kami', vi: 'Cháu bị lạc. Xin hãy gọi cho gia đình cháu theo số này.|Số điện thoại gia đình cháu|Khách sạn của gia đình cháu',
    el: 'Χάθηκα. Παρακαλώ τηλεφωνήστε στην οικογένειά μου σε αυτόν τον αριθμό.|Τηλέφωνο της οικογένειάς μου|Το ξενοδοχείο μας', ru: 'Я потерялся (потерялась). Пожалуйста, позвоните моей семье по этому номеру.|Телефон моей семьи|Наша гостиница',
    uk: 'Я загубився (загубилася). Будь ласка, зателефонуйте моїй родині за цим номером.|Телефон моєї родини|Наш готель', bg: 'Изгубих се. Моля, обадете се на семейството ми на този номер.|Телефон на семейството ми|Нашият хотел',
    ar: 'لقد ضعتُ. من فضلك اتصل بعائلتي على هذا الرقم.|هاتف عائلتي|فندقنا', fa: 'من گم شده‌ام. لطفاً با این شماره به خانواده‌ام زنگ بزنید.|تلفن خانواده‌ام|هتل ما', he: 'הלכתי לאיבוד. בבקשה התקשרו למשפחה שלי במספר הזה.|הטלפון של המשפחה שלי|המלון שלנו',
    ja: '迷子になりました。この番号に電話して、家族を呼んでください。|家族の電話番号|泊まっているホテル', zh: '我迷路了。请拨打这个号码联系我的家人。|家人的电话|我们住的酒店', ko: '길을 잃었어요. 이 번호로 저희 가족에게 전화해 주세요.|가족 전화번호|우리 호텔',
    th: 'หนูหลงทาง กรุณาโทรหาครอบครัวของหนูที่เบอร์นี้|เบอร์โทรครอบครัว|โรงแรมของเรา', hi: 'मैं खो गया / खो गई हूँ। कृपया इस नंबर पर मेरे परिवार को फ़ोन करें।|मेरे परिवार का फ़ोन|हमारा होटल', ka: 'დავიკარგე. გთხოვთ, დაურეკოთ ჩემს ოჯახს ამ ნომერზე.|ჩემი ოჯახის ტელეფონი|ჩვენი სასტუმრო'
  }).map(([k, v]) => [k, v.split('|')]));
  const telTemiz = s => s.replace(/[^\d+]/g, ''), telKod = s => /^(\+|00)\d{7,}/.test(telTemiz(s));
  function cocuk(c, dl) {
    const T = L('Çocuğumun kartı', 'My child\'s card'), DL = [...new Set([...Y.diller(c).filter(x => COCUK[x]), 'en'])], dil = DL.includes(dl) ? dl : DL[0], [cumle, telAd, otelAd] = COCUK[dil], K = { tel: '', tel2: '', otel: 1, ...Y.oku('cocukkart', {}) }, O = Durak.otel(c), otelVar = !!(O.ad || O.adres), kart = el('div'), d = durumlu('dip'), dugme = el('div');
    const satirlar = () => [{ t: telAd, v: [K.tel, K.tel2].filter(Boolean).join('\n'), tel: 1 }, ...K.otel && otelVar ? [{ t: otelAd, v: [O.ad, O.adres].filter(Boolean).join('\n') }] : []].filter(x => x.v);
    const kartYap = () => el('div', { className: 'kagit cocukkagit' + (/^(ar|fa|he)$/.test(dil) ? ' sag' : '') }, el('strong', { textContent: cumle, lang: dil, dir: 'auto' }), ...satirlar().map(x => el('div', {}, el('small', { textContent: x.t, lang: dil, dir: 'auto' }), el('b', { className: x.tel ? 'no' : '', textContent: x.v, dir: x.tel ? 'ltr' : 'auto' }))), dil !== 'en' ? el('small', { textContent: COCUK.en[0], lang: 'en' }) : '');
    const bas = () => { document.getElementById('kitap')?.remove(); const k = el('div', { id: 'kitap', className: 'kagitbas' }, kartYap(), kartYap(), kartYap(), kartYap()); document.body.append(k); addEventListener('afterprint', () => setTimeout(() => k.remove(), 500), { once: true }); window.print(); };
    const resim = async () => { try { await Ek.paylas('', new File([await Yeni.kagitResim([...satirlar(), ...dil !== 'en' ? [{ t: '', v: COCUK.en[0] }] : []], c, cumle)], L('cocuk-karti.png', 'child-card.png'), { type: 'image/png' })); d.textContent = L('Resim hazır. Bastırabilir ya da çocuğun telefonuna kilit ekranı yapabilirsin.', 'The picture is ready. Print it, or set it as the lock screen on your child\'s phone.'); } catch { d.textContent = L('Resim yapılamadı. Bu ekranın görüntüsünü al.', 'Could not make the picture. Take a screenshot instead.'); } };
    const ciz = () => {
      kart.replaceChildren(...K.tel ? [kartYap(), dil !== DIL ? p(L(`Kartta yazan: "${COCUK.tr[0]}"`, `The card says: "${COCUK.en[0]}"`), 'dip') : ''] : [p(L('Önce yanındayken açık olacak telefon numaranı yaz, kart burada çıksın.', 'First enter a phone number that works during the trip. The card then appears here.'))]);
      dugme.replaceChildren(...!K.tel ? [] : window.Cihaz ? navigator.canShare ? [btn('image', L('Resim olarak al', 'Get it as a picture'), resim, 'main')] : [p(L('Bu kartın ekran görüntüsünü al, sonra bastır ya da elinle bir kâğıda yaz.', 'Take a screenshot of this card, then have it printed or copy it by hand.'), 'uyar')] : [btn('printer', L('Yazdır, dört kopya', 'Print four copies'), bas, 'main'), btn('image', L('Resim olarak al', 'Get it as a picture'), resim)]);
      uy.textContent = [K.tel, K.tel2].some(x => x && !telKod(x)) ? L('Numarayı ülke koduyla yaz, örneğin +90 ile başlasın. Yoksa yabancı bir telefondan aranamaz.', 'Write the number with its country code, starting with +. Otherwise it cannot be called from a foreign phone.') : '';
    };
    const uy = durumlu('uyar kotu'), tel = (k, t) => el('label', { textContent: t }, el('input', { className: 'field', type: 'tel', value: K[k], placeholder: '+' + (Y.bilgi(Y.yurt())?.k || '').replace(/\D/g, '').slice(0, 3) + ' ', maxLength: 24, autocomplete: 'off', oninput: e => { K[k] = e.target.value.replace(/[^\d+() -]/g, '').trim(); ciz(); }, onchange: () => kaydet('cocukkart', K) })), out = [];
    if (DL.length > 1) out.push(el('div', { className: 'kaydir cip', role: 'group', ariaLabel: L('Kartın dili', 'Language of the card') }, ...DL.map(x => { const b = el('button', { textContent: Y.nesne('language', x), onclick: () => Y.nav('cocuk', c, x) }); b.setAttribute('aria-pressed', x === dil); return b; })));
    if (!Y.diller(c).some(x => COCUK[x])) out.push(p(L(`${Y.ad(c)} dilinde hazır cümle yok, kart İngilizce.`, `There is no ready sentence in the language of ${Y.ad(c)}, so the card is in English.`)));
    ciz(); out.push(kart, el('p', { className: 'gitme' }, Ikon('triangle-alert'), el('span', {}, el('b', { textContent: L('Çocuğunun adını yazma', 'Do not write your child\'s name') }), el('i', { textContent: L('Adını bilen yabancıya çocuk güvenebilir. Kartı dışarıdan görünmeyecek yere, cebine ya da ayakkabısının içine koy.', 'Children may trust a stranger who knows their name. Keep the card out of sight, in a pocket or inside a shoe.') }))), dugme, d,
      el('div', { className: 'form' }, tel('tel', L('Gezide açık olacak telefonun', 'Your phone during the trip')), tel('tel2', L('İkinci telefon (istersen)', 'Second phone (optional)'))), uy, otelVar ? el('div', { className: 'secenek' }, kutucuk(L('Otelin adı ve adresi de yazsın', 'Include the hotel name and address'), K.otel, v => { K.otel = v ? 1 : 0; kaydet('cocukkart', K); ciz(); })) : btn('bed-double', L('Otelini ekle, karta da yazılsın', 'Add your hotel so it is on the card'), () => Y.nav('otelim', c)),
      p(L('Numaralar yalnız bu telefonda durur. Çocuğa, kaybolunca olduğu yerde kalıp kartı bir görevliye ya da çocuklu bir aileye göstermesini öğret. Cümleyi anadili konuşan biri denetlemedi.', 'The numbers stay on this phone. Teach your child to stay put if lost and show the card to staff or a family with children. The sentence was not checked by a native speaker.'), 'dip'));
    return [T, out];
  }

  // ==== Gece dönüşü ==== Otele ok, taksi cümlesi, acil numara ve konum tek ekranda. Yol hakkında söz verilmez.
  function gece(c) {
    const T = L('Gece dönüşü', 'Getting back at night'), key = Durak.otelKey(c), O = Durak.otel(c), otelVar = !!(O.ad || O.adres), dil = Y.diller(c).find(x => Kalip.d[x]) || 'en', [cumle] = Kalip.oku(dil, 17), out = [], enc = encodeURIComponent, yak = Y.oku('yardim', {}).yak || '';
    if (O.lat != null) { const N = Yeni.pusulaKutu({ ...O, ad: O.ad || L('Otelim', 'My hotel') }); out.push(el('div', { className: 'gecust' }, N[1], N[0]), N[3], N[4]); }
    else out.push(p(otelVar ? L('Otelinin haritadaki yeri kayıtlı değil. Kaydedersen burada yönünü ve uzaklığını gösteririm.', 'Your hotel has no saved spot on the map. Save it and I will show its direction and distance here.') : L('Otelini kaydedersen yönünü, uzaklığını ve şoföre gösterilecek adresi burada tek ekranda bulursun.', 'Save your hotel and you will find its direction, distance and address for the driver on this one screen.')), btn(otelVar ? 'map-pin' : 'bed-double', otelVar ? L('Otelimin yerini kaydet', 'Save where my hotel is') : L('Otelimi ekle', 'Add my hotel'), () => otelVar ? Y.nav('pusula', 'otel', key) : Y.nav('otelim', c), 'main'));
    const d = durumlu('dip'), yol = el('div'), gonder = btn('send', L('Konumumu yakınıma gönder', 'Send my location'), async () => {
      d.textContent = L('Konumun bulunuyor…', 'Finding your location…'); yol.replaceChildren(); try { const q = await Y.konum(), u = `https://maps.google.com/?q=${q.lat.toFixed(5)},${q.lon.toFixed(5)}`, m = L(`Otelime dönüyorum. Şu an buradayım: ${u}`, `I am on my way back to my hotel. I am here now: ${u}`) + (otelVar ? L(`\nOtelim: ${[O.ad, O.adres].filter(Boolean).join(', ')}`, `\nMy hotel: ${[O.ad, O.adres].filter(Boolean).join(', ')}`) : '');
        d.textContent = L('Konumun hazır. Nasıl göndereceğini seç, gönderme düğmesine orada basarsın.', 'Your location is ready. Choose how to send it; you press send there.'); yol.replaceChildren(el('div', { className: 'two' }, el('a', { className: 'soft dis', href: `sms:${telTemiz(yak)}?&body=${enc(m)}` }, Ikon('message-circle'), L('Mesaj', 'Text message')), el('a', { className: 'soft dis', href: `https://wa.me/${telKod(yak) ? telTemiz(yak).replace(/^(\+|00)/, '') : ''}?text=${enc(m)}`, target: '_blank', rel: 'noopener noreferrer' }, Ikon('send'), 'WhatsApp')), btn('share', L('Başka yoldan gönder', 'Send another way'), () => Ek.paylas(m))); } catch { d.textContent = L('Konumuna ulaşamadım. Konum iznini açıp yeniden dene.', 'Could not get your location. Allow location access and try again.'); }
    }, O.lat != null ? 'main' : 'soft');
    const A = Y.bilgi(c)?.a, acil = A ? [...new Map([[A[0], L('Polis', 'Police')], [A[1], L('Ambulans', 'Ambulance')]].flatMap(([n, t]) => (n || '').split('/').filter(Boolean).map(x => [x, t])).reduce((o, [n, t]) => o.set(n, o.has(n) && o.get(n) !== t ? L('Polis, ambulans', 'Police, ambulance') : t), new Map()))] : [];
    out.push(gonder, d, yol, acil.length ? el('div', { className: 'teller' }, ...acil.map(([n, t]) => el('a', { href: 'tel:' + n.replace(/[^\d+]/g, ''), className: 'tel' }, el('small', { textContent: t }), el('b', { textContent: n })))) : p(L('Bu bölge için acil numara bulunamadı, otelinden sor.', 'No emergency number found for this area. Ask your hotel.'), 'uyar'));
    if (otelVar) out.push(el('div', { className: 'otelkart' }, el('small', { textContent: L('Taksi şoförüne göster', 'Show the taxi driver') }), el('p', { textContent: cumle, lang: dil, dir: 'auto' }), O.ad ? el('b', { textContent: O.ad, dir: 'auto' }) : '', O.adres ? el('strong', { textContent: O.adres, dir: 'auto' }) : '', O.tel ? el('span', { textContent: O.tel }) : ''), el('div', { className: 'two' }, btn('volume-2', L('Sesli oku', 'Say it'), () => Y.ses(cumle, dil)), O.tel ? el('a', { className: 'soft dis', href: 'tel:' + telTemiz(O.tel), textContent: L('Oteli ara', 'Call the hotel') }) : btn('car-taxi-front', L('Taksi durağı bul', 'Find a taxi rank'), () => Y.nav('yakin', 'taksi'))));
    out.push(Saglam.EK.gece(c), p(L('Ok kuş uçuşu yönü gösterir, yolun güvenli olup olmadığını bilmez. Emin değilsen taksiye bin ya da açık bir dükkâna, otele girip yardım iste.', 'The arrow points in a straight line and knows nothing about how safe the way is. If unsure, take a taxi or step into an open shop or hotel and ask for help.'), 'uyar'), p(L('Acil numaralar Vikipedi\'den, yola çıkmadan doğrula. Cümleyi anadili konuşan biri denetlemedi.', 'Emergency numbers are from Wikipedia; check them before you go. The sentence was not checked by a native speaker.'), 'dip'));
    return [T, out];
  }

  const TUR = [['uygunwc', 'accessibility', L('Uygun tuvalet', 'Accessible toilet'), ['["amenity"="toilets"]["wheelchair"~"^(yes|limited)$"]', '["toilets:wheelchair"="yes"]'], L('engelli tuvaleti', 'accessible toilet'), null]];
  const ARAMA = [['moon', L('Gece dönüşü', 'Getting back at night'), 'gece karanlık yalnız kadın taksi geç saat konum gönder night walk hotel alone late taxi share location', 'gece', 1], ['baby', L('Çocuğumun kartı', 'My child\'s card'), 'çocuk kart kayboldu kaybolursa bebek telefon yazdır bileklik kid child lost card print phone', 'cocuk', 1], ['download', L('Şehri internetsiz sakla', 'Save a city for offline'), 'internetsiz çevrimdışı şehir indir eczane tuvalet atm durak liste offline city download save list', 'sehirsakla'], ['accessibility', L('Yakındaki uygun tuvalet', 'Accessible toilets nearby'), 'engelli tekerlekli sandalye tuvalet wc uygun erişim wheelchair disabled accessible toilet', 'yakin-uygunwc'], ['clock', L('Şu an açık eczane', 'Pharmacies open now'), 'nöbetçi eczane gece açık şimdi open late night pharmacy', 'yakin-eczane']];
  return {
    kur: y => { Y = y; Ek.EKRANLAR.push(...ARAMA); }, coz, durum, durumYaz, saatte, dilim, ortam, liste, etiket, TUR, sehirIndir, sehirden, sehirVar, sehirler, hazirBak, hazirIndir, saklaDugme: () => btn('download', L('Şehri internetsiz sakla', 'Save a city for offline'), () => Y.nav('sehirsakla')), KARE: () => [['moon', L('Gece dönüşü', 'Getting back at night'), 'gece'], ['baby', L('Çocuğumun kartı', 'My child\'s card'), 'cocuk']], OBEK: [['gece', L('Otele ok, taksi, acil numara', 'Arrow to hotel, taxi, emergency')], ['cocuk', L('Kaybolursa seni arasınlar', 'So people can call you')]],
    cocuk: COCUK, ulke: (k, a) => k === 'gece' || k === 'cocuk' ? a : null, geri: (k, a) => (k === 'gece' || k === 'cocuk') && Geo.by[a[0]] ? ['rehber', a[0]] : k === 'sehirsakla' ? ['yakin'] : null, ekran: { sehirsakla, cocuk, gece }
  };
})();
