// Nereye gidebilirim, gitmek istediklerim, kolay ana ekran, sesli rehber, planı günlere dağıtma.
// Metinler L('Türkçe', 'English') ile yazılır; dosya iki dilde ortaktır. rehber.js Kesif.kur({...}) ile yardımcılarını verir. Hepsi telefonda kalır.
const Kesif = (() => {
  let Y; const L = (a, b) => DIL === 'en' ? b : a, el = (...a) => Y.el(...a), p = (...a) => Y.p(...a), h2 = t => Y.h2(t), enc = encodeURIComponent;
  const btn = (i, t, f, c = 'soft') => el('button', { className: c, onclick: f }, i ? Ikon(i) : '', t), git = (...a) => () => Y.nav(...a);
  const alan = (t, e) => el('label', { textContent: t }, e), secim = (l, v, f) => { const s = el('select', { className: 'field', onchange: e => f(e.target.value) }, ...l.map(([k, t]) => el('option', { value: k, textContent: t }))); s.value = v; return s; };
  const kaydet = (k, v) => { const s = Y.yaz(k, v); if (!s) Y.uyar(L('Kaydedilemedi, telefonda yer kalmamış olabilir.', 'Could not save. The phone may be full.')); return s; };
  const durumlu = (t, c = '') => { const x = p(t, c); x.setAttribute('role', 'status'); return x; }, dis = (t, u) => el('a', { href: u, target: '_blank', rel: 'noopener', textContent: t });

  // ==== Nereye gidebilirim? ====
  // Fiyat düzeyi ve turist sayısı dosyadan (nereye-veri.js). Ayın havası açılınca Open-Meteo arşivinden, yalnız sıradaki 16 ülkenin başkenti için alınır ve saklanır
  const ay = (i, b = 'long') => new Date(2025, i, 15).toLocaleDateString(YEREL, { month: b }), ADIM = 16;
  const ISI = { kis: [-60, 8], serin: [10, 18], ilik: [18, 26], sicak: [26, 34] }, UZAK = { 4: 2500, 8: 5500 };
  const yer = c => { const q = Y.bilgi(c); return q?.bk ? { lat: q.bk[0], lon: q.bk[1] } : Y.orta(c); };
  const fiyat = c => { const a = NereyeVeri.f[c]?.[0], b = NereyeVeri.f[Y.yurt()]?.[0]; return a && b ? a / b : null; };
  // GOV.UK'nin ülkenin tamamına ya da kalanına da gitmeyi önermediği ülkeler: Kural.K uyarı metinleri tek tek okunarak seçildi (27.12.2026). En sona gider; bölge uyarısı yalnız işaretlenir
  const AGIR = 'AF BF BY CF CU ER HT IQ IR KP LY ML NE RU SA SD SO SS SY TD UA VE YE'.split(' '), agir = c => AGIR.includes(c) || (Y.sakli('gov-' + c)?.v?.d || []).some(x => /whole_country/.test(x));
  const disi = (t, b) => !b ? 0 : t < b[0] ? b[0] - t : t > b[1] ? t - b[1] : 0;
  // Enlemden kaba sıcaklık: ekrana yazılmaz, yalnız önce hangi ülkelerin havasına bakılacağını seçer
  const kaba = (lat, m) => 32 - .48 * Math.max(0, Math.abs(lat) - 15) + Math.min(12, .27 * Math.abs(lat)) * Math.cos((m - 6.5) * Math.PI / 6) * (lat < 0 ? -1 : 1);
  function adaylar(S) {
    const ev = yer(Y.yurt()), b = ISI[S.isi]; return Y.ulkeler().map(x => x.c).filter(c => c !== Y.yurt() && (NereyeVeri.f[c] || NereyeVeri.t[c]) && yer(c)).map(c => { const o = yer(c); return { c, km: ev ? Y.uzak(ev, o) / 1000 : null, f: fiyat(c), w: !!Kural.K[c]?.w || agir(c), agir: agir(c), on: Math.round(disi(kaba(o.lat, S.ay), b) / 5) }; })
      .filter(x => (!UZAK[S.uzak] || x.km != null && x.km <= UZAK[S.uzak]) && (!+S.para || x.f != null && x.f <= +S.para)).sort((x, y) => x.agir - y.agir || x.on - y.on || (NereyeVeri.t[y.c] || 0) - (NereyeVeri.t[x.c] || 0));
  }
  // Puan küçükse iyi: istenen sıcaklıktan sapma, 8 günü aşan yağış, evdekinden pahalılık, uzaklık
  const puan = (x, S) => (x.agir ? 1e3 : 0) + (x.i ? disi(x.i[0], ISI[S.isi]) * 2 + Math.max(0, x.i[2] - 8) * .4 : 0) + (x.f == null ? 1 : Math.max(0, x.f - .8) * 1.5) + (x.km || 0) / 3000;
  const iklimOku = () => { const s = Y.oku('iklimay', {}), y = new Date().getFullYear(); return s.y === y ? s : { y, v: {} }; };
  const ucan = new Map(), iklimGetir = (cs, m) => { const k = m + cs.join(); if (!ucan.has(k)) ucan.set(k, iklimCek(cs, m).finally(() => ucan.delete(k))); return ucan.get(k); };
  async function iklimCek(cs, m) {
    const s = iklimOku(), l = cs.filter(c => !s.v[c]?.[m]), T = l.map(() => [0, 0, 0, 0]); if (!l.length) return;
    const O = l.map(yer), sn = n => String(n).padStart(2, '0'), son = y => new Date(y, m + 1, 0).getDate(), url = y => `https://archive-api.open-meteo.com/v1/archive?latitude=${O.map(o => o.lat.toFixed(2)).join(',')}&longitude=${O.map(o => o.lon.toFixed(2)).join(',')}&start_date=${y}-${sn(m + 1)}-01&end_date=${y}-${sn(m + 1)}-${sn(son(y))}&daily=temperature_2m_max,temperature_2m_min,precipitation_sum`;
    await Promise.all([3, 2, 1].map(async n => { const r = [await Y.getir(url(s.y - n) + '&timezone=auto', {}, 25000)].flat(); if (r.length !== l.length) throw Error('iklim sayısı'); r.forEach(({ daily: d }, i) => d.time.forEach((_, j) => { const u = d.temperature_2m_max[j], a = d.temperature_2m_min[j], t = T[i]; if (u == null || a == null) return; t[0] += u; t[1] += a; t[2] += d.precipitation_sum[j] >= 1; t[3]++; })); }));
    const y = iklimOku(); l.forEach((c, i) => { const t = T[i]; if (t[3] > 55) (y.v[c] ||= {})[m] = [+(t[0] / t[3]).toFixed(1), +(t[1] / t[3]).toFixed(1), Math.round(t[2] / t[3] * son(s.y - 1))]; }); Y.yaz('iklimay', y);
  }
  const yon = f => { const y = Math.round(Math.abs(f - 1) * 20) * 5; return y < 5 ? L('Fiyatlar evdekine yakın', 'Prices close to home') : f >= 1.95 ? L(`Fiyatlar evdekinin ${Y.sayi1(f)} katı`, `Prices ${Y.sayi1(f)} times those at home`) : L(`Evdekinden %${y} ${f < 1 ? 'ucuz' : 'pahalı'}`, `${y}% ${f < 1 ? 'cheaper' : 'more expensive'} than at home`); };
  const sure = km => { const s = Math.max(1, Math.round(km / 800 + .75)); return L(`uçakla yaklaşık ${s} saat`, `about ${s} hour${s > 1 ? 's' : ''} by plane`); }, kmYaz = km => (km < 100 ? Math.round(km) : Math.round(km / 50) * 50).toLocaleString(YEREL) + ' km';
  // Neden bu ülke: her satır bir ölçüyü söyler, bilinmeyen yazılmaz
  function neden(x, S) {
    const b = ISI[S.isi], fark = x.i && Math.round(disi(x.i[0], b)); return [
      x.i && L(`Gündüz ${Y.isi(x.i[0])}, gece ${Y.isi(x.i[1])}, ${x.i[2]} yağışlı gün`, `${Y.isi(x.i[0])} by day, ${Y.isi(x.i[1])} at night, ${x.i[2]} wet day${x.i[2] === 1 ? '' : 's'}`) + (fark > 1 ? L(x.i[0] < b[0] ? ', istediğinden serin' : ', istediğinden sıcak', x.i[0] < b[0] ? ', cooler than you asked for' : ', warmer than you asked for') : ''),
      x.f != null && yon(x.f), x.km != null && kmYaz(x.km) + ', ' + sure(x.km)].filter(Boolean);
  }
  // Fotoğraflı ülke satırı; ilk: baştaki büyük fotoğraf. Fotoğraf gelmezse yeri de çizilmez
  function ulkeSatir(c, satirlar, dugmeler, ilk) {
    return el('li', { className: ilk ? 'ilk' : '' }, el('button', { className: 'resim', onclick: git('rehber', c), ariaLabel: L(`${Y.ad(c)} rehberi`, `${Y.ad(c)} guide`) }), el('div', {}, el('b', {}, Y.bayrak({ id: c }), Y.ad(c)), ...satirlar, el('div', { className: 'mini2' }, ...dugmeler)));
  }
  const resimler = (ul, cs) => Y.kapaklar(cs).then(o => cs.forEach((c, i) => { const u = o[c]?.[0], k = ul.children[i]?.querySelector('.resim'); if (!u || !k || k.firstChild) return; const im = el('img', { alt: '', onload: () => k.classList.add('foto'), onerror: () => im.remove() }); im.src = ul.children[i].classList.contains('ilk') ? u : u.replace('/960px-', '/330px-'); k.append(im); }));
  function nereye() {
    const S = { ay: (new Date().getMonth() + 1) % 12, isi: 'ilik', para: '', uzak: '', ...Y.oku('nereye', {}) }, kutu = el('div'), der = (a, b) => `${Math.round(parseFloat(Y.isi(a)))}-${Y.isi(b)}`; let bakilan = ADIM, no = 0;
    const deg = k => v => { S[k] = k === 'ay' ? +v : v; kaydet('nereye', S); bakilan = ADIM; ciz(); };
    async function ciz() {
      const ben = ++no, A = adaylar(S), al = A.slice(0, bakilan), ayni = () => ben === no && (kutu.isConnected || ben === 1); if (!A.length) return kutu.replaceChildren(durumlu(L('Bu seçimlere uyan ülke yok. Bütçeyi ya da uçuş süresini genişlet.', 'No country matches. Try a wider budget or a longer flight.'), 'uyar'));
      kutu.replaceChildren(durumlu(L(`${al.length} ülkenin ${ay(S.ay)} havasına bakılıyor…`, `Checking ${ay(S.ay)} weather in ${al.length} countries…`))); let hata = 0;
      try { await iklimGetir(al.map(x => x.c), S.ay); } catch (e) { console.warn('nereye', e.message); hata = 1; } if (!ayni()) return;
      const v = iklimOku().v; for (const x of al) x.i = v[x.c]?.[S.ay]; const b = ISI[S.isi], l = al.filter(x => !x.i ? hata || !b : disi(x.i[0], b) <= 1.5).sort((x, y) => puan(x, S) - puan(y, S)), yakin = l.length < 3 ? al.filter(x => x.i && !l.includes(x) && disi(x.i[0], b) <= 8).sort((x, y) => puan(x, S) - puan(y, S)).slice(0, 5) : [], hep = [...l, ...yakin], ul = el('ul', { className: 'nereliste' });
      ul.append(...hep.map((x, i) => ulkeSatir(x.c, [...neden(x, S).map(t => el('i', { textContent: t })), x.w ? el('button', { className: 'nereuyari', onclick: git('kural', x.c) }, Ikon('triangle-alert'), x.agir ? L('Resmî uyarı: ülkenin çoğuna gidilmemesi isteniyor', 'Official warning: avoid most of the country') : L('Bazı bölgeler için resmî uyarı var, oku', 'Official warning for some areas, read it')) : ''], [istekDugme(x.c, 'mini')], !i)));
      const kalan = A.length - al.length; kutu.replaceChildren(durumlu([hata ? L('Hava bilgisi alınamadı. Şimdilik yalnız fiyata ve uzaklığa göre dizildi.', 'Could not load the weather. Sorted only by price and distance for now.') : !hep.length ? L('Bakılan ülkelerde bu sıcaklık yok.', 'None of the countries checked are this warm or cold.') : l.length ? L(`${ay(S.ay)} için ${l.length} ülke uyuyor. En uygun olan başta.`, l.length === 1 ? `1 country fits ${ay(S.ay)}.` : `${l.length} countries fit ${ay(S.ay)}. Best match first.`) : L('Tam uyan yok, en yakın olanlar bunlar.', 'No exact match. These come closest.')].join(' '), 'neresay'), hata ? btn('', L('Havayı yeniden dene', 'Try the weather again'), ciz) : '', ul,
        kalan ? btn('plus', L(`${Math.min(ADIM, kalan)} ülkeye daha bak`, `Check ${Math.min(ADIM, kalan)} more countries`), () => { bakilan += ADIM; ciz(); }) : '', kalan ? p(L(`Şimdiye kadar ${A.length} ülkeden ${al.length} tanesine bakıldı. Çok gezilen ülkeler önce gelir.`, `${al.length} of ${A.length} countries checked so far. Popular countries come first.`), 'dip') : '');
      if (hep.length) resimler(ul, hep.map(x => x.c));
    }
    const yillar = [...new Set(Object.values(NereyeVeri.f).map(x => x[1]))].sort(), Y0 = new Date().getFullYear(); ciz();
    return [L('Nereye gidebilirim?', 'Where could I go?'), [el('div', { className: 'row nereform' }, alan(L('Hangi ay?', 'Which month?'), secim(Array.from({ length: 12 }, (_, i) => [i, ay(i)]), S.ay, deg('ay'))), alan(L('Hava nasıl olsun?', 'What weather?'), secim([['ilik', L('Ilık, ', 'Mild, ') + der(18, 26)], ['sicak', L('Sıcak, ', 'Hot, ') + der(26, 34)], ['serin', L('Serin, ', 'Cool, ') + der(10, 18)], ['kis', L(`Kış, ${Y.isi(8)} altı`, `Winter, below ${Y.isi(8)}`)], ['', L('Fark etmez', 'Any')]], S.isi, deg('isi'))),
      alan(L('Bütçe', 'Budget'), secim([['', L('Fark etmez', 'Any')], ['0.95', L('Evdekinden ucuz', 'Cheaper than home')], ['1.5', L('Biraz pahalı olabilir', 'A bit more is fine')]], S.para, deg('para'))), alan(L('Uçuş', 'Flight'), secim([['', L('Fark etmez', 'Any')], ['4', L('En çok 4 saat', 'Up to 4 hours')], ['8', L('En çok 8 saat', 'Up to 8 hours')]], S.uzak, deg('uzak')))), kutu,
    h2(L('Bilmen gerekenler', 'Good to know')), p(L('Hava başkentin havasıdır. Aynı ülkenin dağı, kıyısı ya da öbür ucu çok farklı olabilir. Şehrin havasına ülke sayfasındaki "Ne zaman gidilir?" ekranından bak.', 'The weather is for the capital. Mountains, coasts and far regions can be very different. Check your city under "When to go" on the country page.')), p(L('Vize burada yazmaz, çünkü pasaportuna göre değişir. Karar vermeden önce vizeyi resmî siteden sor.', 'Visa rules are not shown because they depend on your passport. Ask the official site before you decide.')), Y.dis(...vize()),
    el('p', { className: 'dip' }, L(`Hava: ${Y0 - 3}-${Y0 - 1} arasında o ayın günlük kayıtları, `, `Weather: daily records for that month, ${Y0 - 3}-${Y0 - 1}, `), dis('Open-Meteo, CC BY 4.0', 'https://open-meteo.com/en/docs/historical-weather-api'), L(`. Fiyat: ülke ortalaması, ${yillar[0]}-${yillar.at(-1)}, `, `. Prices: national averages, ${yillar[0]}-${yillar.at(-1)}, `), dis(L('Dünya Bankası, CC BY 4.0', 'World Bank, CC BY 4.0'), 'https://data.worldbank.org/indicator/PA.NUS.PRVT.PLI'), L('. Turistik yerler daha pahalı olur. Uçuş süresi iki başkentin arasındaki uzaklıktan hesaplanır, aktarma dahil değildir. Uyarılar: GOV.UK. Fotoğraflar: Vikipedi.', '. Tourist areas cost more. Flight time is worked out from the distance between capitals, without changes. Warnings: GOV.UK. Photos: Wikipedia.'))]];
  }
  const vize = () => Y.yurt() === 'TR' ? [L('Vizeyi Dışişleri sitesinden sor', 'Ask the Turkish foreign ministry about visas'), 'https://www.mfa.gov.tr/turk-vatandaslarinin-tabi-oldugu-vize-uygulamalari.tr.mfa'] : Y.yurt() === 'GB' ? ['Check visas on GOV.UK', 'https://www.gov.uk/foreign-travel-advice'] : [L('Resmî vize sitesini ara', 'Find the official visa site'), `https://www.google.com/search?q=${enc(`visa requirements for ${Geo.by[Y.yurt()]?.e || Y.ad(Y.yurt())} citizens ministry of foreign affairs official`)}`];

  // ==== Gitmek istiyorum ==== kayıt: ülke kodları, son eklenen başta
  const istekler = () => Y.oku('istek', []).filter(c => Geo.by[c] && Y.bilgi(c)), istekVar = c => istekler().includes(c);
  function istekDegis(c) { const l = istekler(), v = !l.includes(c); if (kaydet('istek', v ? [c, ...l] : l.filter(x => x !== c))) Y.uyar(v ? L(`${Y.ad(c)} gitmek istediklerine eklendi.`, `${Y.ad(c)} added to your wish list.`) : L(`${Y.ad(c)} listeden çıktı.`, `${Y.ad(c)} removed from the list.`)); return istekVar(c); }
  function istekDugme(c, sinif = 'soft') {
    if (c === Y.yurt()) return ''; const b = el('button', { className: sinif + ' istek' }), ciz = () => { const v = istekVar(c); b.setAttribute('aria-pressed', v); b.replaceChildren(Ikon(v ? 'check' : 'heart'), v ? L('Gitmek istediklerimde', 'On my wish list') : L('Gitmek istiyorum', 'I want to go')); }; b.onclick = () => { istekDegis(c); ciz(); }; ciz(); return b;
  }
  // Ülke satırı, küçük: fotoğraf, ad, plana giden düğme
  const planDugmesi = c => { const x = Y.planlar().find(x => Durak.gecer(x, c) && (!x.z || x.z >= Y.bugun())); return btn('calendar-days', x ? L('Planımı aç', 'Open my plan') : L('Gezi planla', 'Plan a trip'), () => x ? Y.nav('plan', x.id) : Y.yeniPlan(c), 'mini'); };
  // Ana ekrandaki kısa liste: en çok üç ülke, altında hepsi. Boşsa hiç görünmez
  function istekAna() {
    const l = istekler(); if (!l.length) return []; const ul = el('ul', { className: 'nereliste kucuk' }, ...l.slice(0, 3).map(c => ulkeSatir(c, [], [planDugmesi(c)]))); resimler(ul, l.slice(0, 3));
    return [h2(L('Gitmek istiyorum', 'I want to go')), ul, btn('heart', L(`Listemi aç (${l.length})`, `Open my list (${l.length})`), git('istek'))];
  }
  function istek() {
    const l = istekler(), ul = el('ul', { className: 'nereliste' }, ...l.map((c, i) => ulkeSatir(c, Kural.K[c]?.w ? [el('button', { className: 'nereuyari', onclick: git('kural', c) }, Ikon('triangle-alert'), L('Resmî uyarı var, oku', 'Official warning, read it'))] : [], [planDugmesi(c), el('button', { className: 'mini', textContent: L('Listeden çıkar', 'Remove'), ariaLabel: L(`${Y.ad(c)}: listeden çıkar`, `${Y.ad(c)}: remove from the list`), onclick: () => { istekDegis(c); Y.side(); } })], !i))); resimler(ul, l);
    return [L('Gitmek istiyorum', 'I want to go'), [l.length ? ul : p(L('Listen boş. Aklındaki ülkeyi aşağıdan seç ya da ülke sayfasındaki "Gitmek istiyorum" düğmesine bas. Plan yaparken burada bulursun.', 'Your list is empty. Choose a country below, or tap "I want to go" on a country page. You will find it here when you plan.')), l.length ? h2(L('Başka bir ülke ekle', 'Add another country')) : '', secim([['', L('Ülke seç', 'Choose a country')], ...Y.ulkeler().filter(x => x.c !== Y.yurt() && !l.includes(x.c)).map(x => [x.c, x.n])], '', v => { if (v) { istekDegis(v); Y.side(); } }), btn('earth', L('Nereye gidebilirim?', 'Where could I go?'), git('nereye'), l.length ? 'soft' : 'main'), l.length ? p(L('Liste yalnız bu telefonda durur, yedeğe girer. Fotoğraflar: Vikipedi.', 'The list stays on this phone and is part of your backup. Photos: Wikipedia.'), 'dip') : '']];
  }
  // Yeni açılmış boş planda: listedeki öbür ülkeler. Dokununca plan o ülkeye geçer
  function istekPlan(x) { const l = x.tas ? istekler().filter(c => c !== x.c) : []; return l.length ? el('div', { className: 'istekplan' }, p(L('Gitmek istediklerinden birini mi planlıyorsun?', 'Planning one from your wish list?')), el('div', { className: 'kaydir cip' }, ...l.map(c => el('button', { onclick: () => Y.yeniPlan(c) }, Y.bayrak({ id: c }), ' ' + Y.ad(c))))) : ''; }

  // ==== Kolay ekran: ayarla açılan sade ana ekran ==== kayıt: localStorage 'kolay' = 1. Depo kapalıysa bu oturumda geçerli
  let kolayAn = null, tamAc = false; const kolayMi = () => { if (kolayAn != null) return kolayAn; try { return localStorage.getItem('kolay') === '1'; } catch { return false; } };
  const kolay = () => kolayMi() && !tamAc;
  function kolayYaz(v) { kolayAn = null; tamAc = false; try { v ? localStorage.setItem('kolay', '1') : localStorage.removeItem('kolay'); } catch { kolayAn = !!v; } if (kolayMi() !== !!v) kolayAn = !!v; }
  // Seçim: Ayarlar'da ve ilk açılıştaki kartta aynı
  function kolaySec() {
    const ad = L('Ana ekran', 'Home screen'), g = el('div', { className: 'ikili' }), not = p('', 'dip'), ciz = () => { const v = kolayMi(); [...g.children].forEach((b, i) => b.setAttribute('aria-pressed', !!i === v)); not.textContent = v ? L('Altı büyük düğme görünür. Öbür özellikler "Her şeyi göster" düğmesinin arkasında durur, silinmez.', 'Shows six large buttons. Everything else stays behind "Show everything".') : L('Bütün araçlar ana ekranda görünür.', 'All tools are shown on the home screen.'); };
    g.setAttribute('role', 'group'); g.setAttribute('aria-label', ad); for (const [v, t] of [[0, L('Bütün özellikler', 'All features')], [1, L('Kolay', 'Simple')]]) g.append(el('button', { textContent: t, onclick: () => { kolayYaz(v); ciz(); } })); ciz(); return [g, not];
  }
  // bilet: rehber.js'ten gelen sıradaki gezi kartı; c: süren ya da sıradaki gezinin, yoksa son bakılan ülke
  function kolayAna(bilet, c, selam) {
    const ot = c && Durak.otel(c), D = [['ticket', L('Biletlerim', 'My tickets'), 'belge', null, L('Uçak, otel, müze', 'Flight, hotel, museum')], ['life-buoy', L('Başım dertte', 'I need help'), 'dert', bilet ? c : null, bilet ? null : L('Polis, ambulans', 'Police, ambulance')], ['bed-double', L('Otelim', 'My hotel'), 'otelim', c, ot?.ad || ot?.adres || L('Adresi şoföre göster', 'Show the driver')], ['map-pin', L('Yakınımda', 'Near me'), 'yakin'], ['message-circle', L('Konuşma', 'Phrases'), 'konus', c, L('Sesli okunur', 'Read aloud')], ['coins', L('Para çevir', 'Convert money'), 'para']];
    return [bilet, el('div', { className: 'kolay' }, ...D.map(([i, t, k, u, a]) => el('button', { className: k === 'dert' ? 'imdat' : '', onclick: git(k, ...u ? [u] : []) }, Ikon(i), el('span', {}, el('b', { textContent: t }), a ? el('small', { textContent: a }) : Canli.bilgi(k, c))))), selam, Bugunum.kart(), btn('layout-grid', L('Her şeyi göster', 'Show everything'), () => { tamAc = true; Y.side(); document.getElementById('panel').scrollTop = 0; }), p(L('Bu sade ekranı Ayarlar\'dan kapatabilirsin.', 'You can turn this simple screen off in Settings.'), 'dip'), btn('', L('Ayarlar', 'Settings'), git('ayar'))].filter(Boolean);
  }
  const kolayDon = () => kolayMi() ? btn('layout-grid', L('Kolay ekrana dön', 'Back to the simple screen'), () => { tamAc = false; Y.side(); document.getElementById('panel').scrollTop = 0; }) : '';

  // ==== Yer ayrıntısı ve sesli rehber ==== #yer-FR-tr-Eyfel%20Kulesi. Özet Vikipedi'den gelir, cihazın kendi sesiyle okunur
  const vikiAl = (d, w) => Y.al(`yer2-${DIL}-${d}-${w}`, 24 * 30, async () => {
    const al = async (d, w) => (await Y.getir(`https://${d}.wikipedia.org/w/api.php?action=query&format=json&formatversion=2&origin=*&redirects=1&prop=extracts|pageimages|coordinates|langlinks&exintro=1&explaintext=1&piprop=thumbnail|name&pithumbsize=960&lllang=${DIL}&titles=${enc(w)}`)).query?.pages?.[0];
    let q = await al(d, w); if (!q || q.missing) throw Error('madde yok'); const k = d !== DIL && q.langlinks?.[0]?.title, r = q.thumbnail?.source, o = q.coordinates?.[0]; if (k) { const y = await al(DIL, k).catch(() => null); if (y?.extract) { d = DIL; q = y; } }
    // Bazı müzelerin baş resmi amblemdir (Louvre): amblem yerine maddenin ilk fotoğrafı
    let foto = q.thumbnail?.source || r || ''; if (/\.(svg|gif)/i.test(foto)) { const l = await Y.getir(`https://${d}.wikipedia.org/api/rest_v1/page/media-list/${enc(q.title.replace(/ /g, '_'))}`).catch(() => null), s = l?.items?.find(x => x.type === 'image' && /\.jpe?g$/i.test(x.title) && x.srcset?.length)?.srcset.at(-1).src; foto = s ? (s.startsWith('//') ? 'https:' + s : s) : ''; if (foto && !/^https:\/\/[\w.]+\.wikimedia\.org\//.test(foto)) foto = ''; }
    return { d, w: q.title, m: (q.extract || '').replace(/\(\s*[;,:]*\s*\)/g, '').replace(/ +([.,;])/g, '$1').replace(/[^\S\n]+/g, ' ').trim(), r: foto, ...o ? { lat: o.lat, lon: o.lon } : {} };
  });
  // Maddenin devamı: bölüm bölüm düz yazı. Kaynakça gibi bölümler atlanır, çok uzun madde 30.000 harfte kesilir. Telefonda saklanmaz
  const TAM = new Map(), ATLA = /^(kaynakça|kaynaklar|dış bağlantılar|ayrıca bakınız|notlar|dipnotlar|konuyla ilgili yayınlar|galeri|references|external links|see also|notes|further reading|bibliography|footnotes|citations|sources|gallery)$/i;
  async function tamAl(d, w) {
    const k = d + ' ' + w; if (TAM.has(k)) return TAM.get(k); const q = (await Y.getir(`https://${d}.wikipedia.org/w/api.php?action=query&format=json&formatversion=2&origin=*&redirects=1&prop=extracts&explaintext=1&exsectionformat=wiki&titles=${enc(w)}`, {}, 20000)).query?.pages?.[0]; if (!q?.extract) throw Error('yok');
    const B = []; let b = null, atla = false, n = 0, kesik = false; for (const s of q.extract.split(/\n+/)) { const m = /^(={2,})\s*(.+?)\s*=+$/.exec(s.trim()); if (m) { if (m[1].length === 2) atla = ATLA.test(m[2]); if (!atla) B.push(b = { t: m[2], a: m[1].length > 2, p: [] }); } else if (!atla && b && s.trim()) { if (n > 30000) kesik = true; else { b.p.push(s.trim()); n += s.length; } } }
    const v = { b: B.filter((x, i, l) => x.p.length || !x.a && l[i + 1]?.a && l[i + 1].p.length), kesik }; TAM.set(k, v); return v;
  }
  function tamDugme(d, w) {
    const k = el('div', { className: 'anlat tam', lang: d }), s = durumlu(''), ac = async () => { s.textContent = L('Getiriliyor…', 'Loading…'); try { const v = await tamAl(d, w); s.textContent = ''; k.replaceChildren(...v.b.length ? v.b.flatMap(x => [el(x.a ? 'h3' : 'h2', { textContent: x.t }), ...x.p.map(t => el('p', { textContent: t }))]) : [p(L('Bu maddede özetten başka yazı yok.', 'This article has nothing beyond the summary.'))], v.kesik ? p(L('Madde çok uzun, burada kesildi.', 'The article is very long and stops here.'), 'dip') : ''); } catch { s.textContent = L('Devamı alınamadı, internet gerekiyor.', 'Could not get the rest. You need a connection.'); } };
    k.append(btn('scroll-text', L('Devamını burada oku', 'Read the rest here'), ac)); return [k, s];
  }
  // Uzun metin tek seferde okununca bazı telefonlar yarıda kesiyor; cümle cümle okunur. Duraklat da böyle güvenilir: aynı cümlenin başından sürer
  const cumleler = t => { const o = []; for (const [n, x] of t.split(/\n+/).entries()) for (const c of x.split(/(?<=[.!?…]["”']?)\s+(?=["“']?[A-ZÇĞİÖŞÜÂ0-9])/)) { const s = o.at(-1); if (s && s.n === n && (s.t.length < 40 || /(\s|^)(\S{1,2}|yy|St|Dr|Mr|Hz)\.$/.test(s.t))) s.t += ' ' + c; else if (c.trim()) o.push({ n, t: c.trim() }); } return o; };
  const O = { k: '', l: [], i: 0, durum: 'dur', d: 'tr', ciz: () => {}, not: '', no: 0, uyku: null }, yerli = () => !!window.Cihaz?.oku;
  const sesler = async () => { let v = speechSynthesis.getVoices(); for (let i = 0; !v.length && i < 8; i++) { await new Promise(o => setTimeout(o, 200)); v = speechSynthesis.getVoices(); } return v; };
  const sesYok = () => { O.durum = 'dur'; O.not = L(`Bu telefonda ${Y.nesne('language', O.d)} ses yok, okuyamıyorum. Telefonunun ayarlarında "Metin okuma" bölümünden indirebilirsin. Yazı aşağıda.`, `This phone has no ${Y.nesne('language', O.d)} voice, so I cannot read it aloud. You can add one under "Text-to-speech" in your phone settings. The text is below.`); O.ciz(); };
  const uyanik = async v => { try { if (v) O.uyku ||= await navigator.wakeLock?.request('screen'); else { const u = O.uyku; O.uyku = null; await u?.release(); } } catch { /* izin yok */ } };
  async function oku() {
    const ben = ++O.no; O.not = ''; O.durum = 'oku'; O.ciz();
    if (yerli()) return window.Cihaz.oku(O.l.slice(O.i).map(x => x.t).join(' ').slice(0, 3900), O.d); if (!window.speechSynthesis) return sesYok();
    speechSynthesis.cancel(); const l = await sesler(); if (ben !== O.no) return; const v = l.find(x => x.lang.toLowerCase().replace('_', '-').startsWith(O.d) && x.localService) || l.find(x => x.lang.toLowerCase().startsWith(O.d)); if (l.length && !v) return sesYok(); uyanik(1);
    const sonraki = () => {
      if (ben !== O.no) return; const c = O.l[O.i]; if (!c) return dur(); const u = O.soz = new SpeechSynthesisUtterance(c.t); u.lang = v?.lang || O.d; if (v) u.voice = v; u.rate = .95; let basladi = 0; const z = setTimeout(() => { if (ben === O.no && !basladi) { ++O.no; speechSynthesis.cancel(); sesYok(); } }, 5000);
      u.onstart = () => { basladi = 1; clearTimeout(z); O.ciz(); }; u.onend = () => { clearTimeout(z); if (ben === O.no) { O.i++; sonraki(); } }; u.onerror = e => { clearTimeout(z); if (ben === O.no && !/interrupted|canceled/.test(e.error)) { ++O.no; sesYok(); } }; speechSynthesis.speak(u);
    }; sonraki();
  }
  const sus = () => { ++O.no; uyanik(0); if (yerli()) window.Cihaz.oku(' ', O.d); else window.speechSynthesis?.cancel(); }, duraklat = () => { sus(); O.durum = 'bekle'; O.ciz(); }, dur = () => { sus(); O.durum = 'dur'; O.i = 0; O.ciz(); };
  // Başka ekrana geçince ses kesilir
  addEventListener('hashchange', () => { if (O.durum !== 'dur' && location.hash.slice(1) !== O.k) dur(); }); addEventListener('pagehide', () => { if (O.durum !== 'dur') dur(); });
  let geldi = []; // listeden gelindiyse geri tuşu aynı listeye döner
  const yerDugme = (c, x) => Object.assign(btn('headphones', L('Bilgi ve ses', 'Info and audio'), () => { geldi = location.hash.slice(1).split('-'); Y.nav('yer', c, x.d, enc(x.w)); }, 'mini'), { ariaLabel: L(`${x.n}: bilgi ve sesli anlatım`, `${x.n}: info and audio`) });
  function yerAc(c, d, ...r) {
    const w = (() => { try { return decodeURIComponent(r.join('-')); } catch { return r.join('-'); } })(), ad = w.replace(/ \([^)]*\)$/, ''), kutu = el('div', {}, p(L('Yazı getiriliyor…', 'Getting the text…'))), ku = location.hash.slice(1); if (!/^(tr|en)$/.test(d) || !w) return [L('Gezilecek yer', 'Place'), [p(L('Bu yer bulunamadı.', 'This place was not found.'))]];
    (async () => {
      let v, eski, z; try { ({ v, eski, z } = await vikiAl(d, w)); } catch (e) { console.warn('yer', e.message); return kutu.replaceChildren(p(L('Yazı alınamadı. İnternetini kontrol et.', 'Could not get the text. Check your connection.'), 'uyar'), btn('', L('Yeniden dene', 'Try again'), () => Y.side()), Y.dis(L('Vikipedi\'de aç', 'Open on Wikipedia'), `https://${d}.wikipedia.org/wiki/${enc(w)}`)); }
      if (O.k !== ku) { if (O.durum !== 'dur') sus(); Object.assign(O, { k: ku, l: cumleler(v.m), i: 0, durum: 'dur', d: v.d, not: '' }); }
      const kay = Y.oku('ara', []).filter(x => x.k.startsWith('gez-')).flatMap(x => Array.isArray(x.v) ? x.v : []).find(x => x.w === w && x.d === d), o = kay?.lat != null ? kay : v.lat != null ? v : null, cal = el('div', { className: 'calar' }), not = durumlu('', 'uyar'), yazi = el('div', { className: 'anlat' }), par = [], sp = O.l.map((x, i) => { const s = el('span', { textContent: x.t + ' ' }); (par[x.n] ||= el('p')).append(s); return s; }); yazi.lang = v.d; yazi.append(...par.filter(Boolean));
      let son = -1; const ciz = () => {
        const D = O.durum; cal.replaceChildren(...!O.l.length ? [] : D === 'dur' ? [btn('headphones', L('Dinle', 'Listen'), oku, 'main')] : [D === 'oku' ? yerli() ? '' : btn('pause', L('Duraklat', 'Pause'), duraklat, 'main') : btn('play', L('Devam et', 'Resume'), oku, 'main'), btn('square', L('Durdur', 'Stop'), dur)].filter(Boolean)); not.textContent = O.not;
        sp.forEach((s, i) => s.classList.toggle('okunan', D !== 'dur' && !yerli() && i === O.i)); if (D === 'oku' && !yerli() && O.i !== son) { son = O.i; const s = sp[O.i], P = document.getElementById('panel').getBoundingClientRect(), q = s?.getBoundingClientRect(); if (q && (q.bottom > P.bottom - 110 || q.top < P.top + 30)) s.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); }
      }, odak = () => { const f = cal.contains(document.activeElement); ciz(); if (f) cal.querySelector('button')?.focus({ preventScroll: true }); }; O.ciz = odak;
      kutu.replaceChildren(...[v.r ? el('img', { className: 'yerfoto', src: v.r, alt: ad, onerror: e => e.target.remove() }) : '', kay?.t ? p(kay.t, 'yertur') : '', cal, not, v.d !== DIL && O.l.length ? p(L('Bu yerin Türkçe maddesi yok. İngilizcesi gösteriliyor ve okunuyor.', 'There is no English article for this place, so the Turkish one is shown and read.'), 'uyar') : '', O.l.length ? yazi : p(L('Vikipedi\'de bu yer için özet yok.', 'Wikipedia has no summary for this place.')), eski ? p(L(`İnternet yok, ${Y.tarih(z)} tarihli yazı.`, `No connection. Text saved on ${Y.tarih(z)}.`), 'dip') : '', ...O.l.length ? tamDugme(v.d, v.w) : [],
        el('div', { className: 'mini2' }, o ? Y.dis(L('Yol tarifi', 'Directions'), Y.yol({ ...o, n: kay?.n || ad }), 'mini') : '', o && Y.bilgi(c) ? Y.plusBtn(c, kay?.n || ad, o) : ''),
        el('p', { className: 'dip' }, L('Yazı ve fotoğraf: ', 'Text and photo: '), el('a', { href: `https://${v.d}.wikipedia.org/wiki/${enc(v.w)}`, target: '_blank', rel: 'noopener', textContent: L('Vikipedi', 'Wikipedia') }), L(' (CC BY-SA). Ses telefonunun kendi sesidir. Ekran kapanırsa ses kesilebilir.', ' (CC BY-SA). The voice is your phone\'s own. It may stop if the screen turns off.'))].filter(Boolean)); ciz();
    })(); return [ad, [kutu]];
  }

  // ==== Yerlerimi günlere dağıt ==== saf işlev; is: planın işleri, N: gün sayısı, bas: dağıtılacak ilk gün (gezi sürüyorsa bugün)
  // Dönen: [[iş sırası, gün]]. Günü seçilmiş işe dokunmaz. Yeri bilinmeyen iş dağıtılmaz
  function dagit(is, N, bas = 1) {
    const bos = is.map((i, n) => ({ n, lat: i.lat, lon: i.lon, g: i.g || 0, ok: i.ok })).filter(i => !i.g && i.lat != null && !i.ok), dolu = is.filter(i => i.g >= bas && i.g <= N), G = Array.from({ length: Math.max(0, N - bas + 1) }, (_, i) => bas + i); if (!bos.length || !G.length) return [];
    const orta = l => ({ lat: l.reduce((a, x) => a + x.lat, 0) / l.length, lon: l.reduce((a, x) => a + x.lon, 0) / l.length }), D = new Map(G.map(g => { const l = dolu.filter(i => i.g === g), y = l.filter(i => i.lat != null); return [g, { g, say: l.length, y, m: y.length ? orta(y) : null, al: [] }]; }));
    // Bir güne en çok üç iş; gün yetmiyorsa eşit bölünür. Varış ve dönüş günü en son dolar
    const sinir = Math.max(3, Math.ceil((bos.length + dolu.length) / G.length)), acik = [...D.values()].filter(d => d.m && d.say < sinir), sira = G.filter(g => !D.get(g).say).sort((a, b) => (N > 2 && (a === 1 || a === N)) - (N > 2 && (b === 1 || b === N)) || a - b).map(g => D.get(g)), U = (a, b) => Y.uzak(a, b);
    const yerVar = () => acik.reduce((t, d) => t + sinir - d.say, 0), uzagi = () => bos.map(i => [i, Math.min(...acik.map(d => U(i, d.m)), Infinity)]).sort((a, b) => b[1] - a[1])[0];
    // Yeni güne, açık günlere en uzak yerden başlanır: yer kalmadığında ya da o yer 5 km'den uzaktaysa
    while (sira.length && bos.length) { const [i, m] = acik.length ? uzagi() : [bos.map(i => [i, U(i, orta(bos))]).sort((a, b) => b[1] - a[1])[0][0], Infinity]; if (yerVar() >= bos.length && m < 5000) break; const d = sira.shift(); d.m = { lat: i.lat, lon: i.lon }; acik.push(d); }
    if (yerVar() < bos.length) for (const g of G) { const d = D.get(g); if (!acik.includes(d) && d.say < sinir) { d.m = orta(bos); acik.push(d); } }
    for (let t = 0; t < 12; t++) {
      for (const d of acik) d.al = []; const kal = new Set(bos), P = bos.flatMap(i => acik.map(d => [U(i, d.m), i, d])).sort((a, b) => a[0] - b[0]); for (const [, i, d] of P) if (kal.has(i) && d.say + d.al.length < sinir) { d.al.push(i); kal.delete(i); }
      let ayni = 1; for (const d of acik) { const l = [...d.y, ...d.al]; if (!l.length) continue; const m = orta(l); if (U(m, d.m) > 1) ayni = 0; d.m = m; } if (ayni) break;
    }
    // Günündeki öbür yerlere 5 km'den uzak kalan: 2 km yakınındaki güne (en çok beş iş), yoksa boş bir güne geçer
    for (const d of [...acik]) for (const i of [...d.al]) {
      const ote = (q, i) => Math.min(...[...q.y, ...q.al].filter(y => y !== i).map(y => U(i, y)), Infinity), m = ote(d, i); if (m === Infinity || m < 5000) continue;
      let h = acik.filter(q => q !== d && q.say + q.al.length < Math.max(5, sinir) && ote(q, i) < 2000).sort((a, b) => ote(a, i) - ote(b, i))[0]; if (!h && sira.length) acik.push(h = sira.shift()); if (h) { d.al.splice(d.al.indexOf(i), 1); h.al.push(i); }
    }
    return acik.flatMap(d => d.al.map(i => [i.n, d.g])).sort((a, b) => a[1] - b[1] || a[0] - b[0]);
  }
  const gunSay = x => x.a && x.z && x.z >= x.a ? Math.min(60, Math.round((Date.parse(x.z) - Date.parse(x.a)) / 864e5) + 1) : 0, ilkGun = x => x.a && x.a < Y.bugun() ? Math.round((Date.parse(Y.bugun()) - Date.parse(x.a)) / 864e5) + 1 : 1, gunAd = (x, g) => new Date(Date.parse(x.a + 'T12:00') + (g - 1) * 864e5).toLocaleDateString(YEREL, { day: 'numeric', month: 'long', weekday: 'long' });
  const yersiz = x => x.is.filter(i => !i.g && !i.ok), geriler = new Map(); // geri al: 10 dakika ve uygulama açıkken
  function dagitDugme(x) { const l = yersiz(x); return l.filter(i => i.lat != null).length > 1 && !(x.z && x.z < Y.bugun()) ? btn('calendar-range', L('Yerlerimi günlere dağıt', 'Spread my places over the days'), git('dagit', x.id)) : ''; }
  function dagitGeri(x) {
    const g = geriler.get(x.id); if (!g || Date.now() - g.z > 6e5) return ''; const k = el('div', { className: 'dagitgeri' }, durumlu(L(`${g.l.length} yer günlere dağıtıldı.`, `${Cog(g.l.length, 'place')} spread over the days.`)), btn('undo-2', L('Geri al', 'Undo'), () => { geriler.delete(x.id); Y.planDegis(x.id, y => { for (const [t, gn] of g.l) { const i = y.is.find(i => i.t === t && i.g === gn); if (i) i.g = 0; } }); Y.side(); Y.uyar(L('Geri alındı.', 'Undone.')); }, 'mini')); return k;
  }
  function dagitEkran(id) {
    const T = L('Yerlerimi günlere dağıt', 'Spread my places over the days'), x = id ? Y.planlar().find(y => y.id === id) : Y.gezisi(); if (!x) return [T, [p(L('Önce bir plan aç ve gezilecek yerleri ekle.', 'Open a plan first and add places to see.')), btn('heart', L('Ülke seç', 'Choose a country'), git('istek'), 'main')]]; id = x.id; const N = gunSay(x), don = git('plan', id);
    if (!N) return [T, [p(L('Önce planda gidiş ve dönüş gününü seç. Kaç gün olduğunu bilince yerleri bölebilirim.', 'First choose your dates in the plan, so I know how many days there are.')), btn('', L('Planı aç', 'Open the plan'), don, 'main')]];
    const D = Durak.dagit(x, N, ilkGun(x), dagit), kalan = yersiz(x).filter(i => i.lat == null); if (!D.length) return [T, [p(L('Dağıtılacak yer yok. Gezilecek yerler listesinden "Plana ekle" ile eklediğin yerleri bölebilirim.', 'Nothing to spread. I can sort places you added with "Add to plan" from the lists.')), btn('landmark', L('Gezilecek yerler', 'Sights'), git('gez', x.c), 'main'), btn('', L('Plana dön', 'Back to the plan'), don)]];
    const G = [...new Set(D.map(q => q[1]))], out = [p(L('Birbirine yakın yerleri aynı güne koydum. Beğenmezsen hiçbir şey değişmez.', 'Places near each other share a day. Nothing changes unless you accept.'))];
    for (const g of G) { const v = x.is.filter(i => i.g === g), y = D.filter(q => q[1] === g).map(q => x.is[q[0]]), hep = [...v, ...y].filter(i => i.lat != null), en = Math.max(0, ...hep.flatMap((a, i) => hep.slice(i + 1).map(b => Y.uzak(a, b)))); out.push(el('h3', { className: 'gunbas', textContent: gunAd(x, g) + Durak.gunEk(x, g) }), el('ul', { className: 'dagitim' }, ...v.map(i => el('li', { className: 'var' }, el('span', { textContent: (i.s ? i.s + ' ' : '') + i.t }), el('small', { textContent: L('Sen koymuştun, yerinde kalıyor', 'You set this, it stays') }))), ...y.map(i => el('li', {}, Ikon('map-pin'), el('span', { textContent: i.t })))), hep.length > 1 ? p(L(`Aralarındaki en uzun mesafe ${Y.metre(en)}, kuş uçuşu`, `At most ${Y.metre(en)} apart, in a straight line`), 'dip') : ''); }
    if (kalan.length) out.push(p(L(`Yerini bilmediğim için dağıtamadıklarım: ${kalan.map(i => i.t).join(', ')}. Günlerini planda sen seç.`, `I do not know where these are, so they stay without a day: ${kalan.map(i => i.t).join(', ')}. Set their day in the plan.`), 'uyar'));
    const cok = Math.max(...G.map(g => x.is.filter(i => i.g === g).length + D.filter(q => q[1] === g).length)); if (cok > 4) out.push(p(L(`Bir güne ${cok} yer düşüyor, yetişmeyebilir.`, `One day has ${cok} places. That may be too many.`), 'uyar'));
    out.push(btn('check', L('Planıma böyle koy', 'Put them in my plan'), () => { const l = D.map(([n, g]) => [x.is[n].t, g]); Y.planDegis(id, y => { for (const [t, g] of l) { const i = y.is.find(i => i.t === t && !i.g); if (i) i.g = g; } }); geriler.set(id, { z: Date.now(), l }); don(); }, 'main'), btn('', L('Vazgeç', 'Cancel'), don), p(L('Açılış günlerine bakılmadı. Müzenin kapalı olduğu günü kendi sitesinden kontrol et.', 'Opening days were not checked. Look up closing days on each museum\'s site.'), 'dip')); return [T, out];
  }

  const KARE = () => [['earth', L('Nereye gidebilirim?', 'Where could I go?'), 'nereye'], ['heart', L('Gitmek istiyorum', 'I want to go'), 'istek']];
  const ARAMA = [['earth', L('Nereye gidebilirim?', 'Where could I go?'), 'öneri nereye gitsem nereye gidelim ülke seç tatil ucuz sıcak bütçe where could i go suggest country cheap warm holiday ideas budget', 'nereye'], ['heart', L('Gitmek istiyorum listem', 'My wish list'), 'gitmek istiyorum dilek istek hayal liste wish list bucket list dream want to go', 'istek'], ['layout-grid', L('Kolay ana ekran', 'Simple home screen'), 'kolay sade basit büyük düğme yaşlı anne ana ekran simple easy large buttons senior', 'ayar'], ['headphones', L('Gezilecek yerler ve sesli rehber', 'Sights and audio guide'), 'sesli rehber dinle oku ses anlatım müze audio guide listen read aloud museum', 'gez', 1], ['calendar-range', L('Yerlerimi günlere dağıt', 'Spread my places over the days'), 'plan gün dağıt böl düzenle sırala günlere organise days plan spread itinerary', 'dagit']];
  return { kur: y => { Y = { ...y, sayi1: n => n.toLocaleString(YEREL, { maximumFractionDigits: 1 }) }; Ek.EKRANLAR.push(...ARAMA); }, istekDugme, istekAna, istekPlan, kolay, kolaySec, kolayAna, kolayDon, yerDugme, cumleler, dagit, dagitDugme, dagitGeri, ulke: (k, a) => k === 'yer' ? a : k === 'dagit' ? Y.planlar().find(x => x.id === a)?.c : null, geri: (k, a) => k === 'dagit' ? a[0] ? ['plan', a[0]] : null : k === 'yer' ? geldi.length > 1 ? geldi : ['gez', a[0]] : null, KARE, adaylar, neden, OBEK: () => [['nereye', L('Aya, havaya ve bütçeye göre ülke bul', 'Find a country by month, weather and budget')], ['istek', istekler().length ? istekler().slice(0, 3).map(Y.ad).join(', ') : L('Hayalindeki ülkeleri biriktir', 'Keep the countries you dream of')]], ekran: { nereye, istek, yer: yerAc, dagit: dagitEkran } };
})();
