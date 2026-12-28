// Canlı bilgi: bir satıra dokunmadan önce altında okunan cevap. Yalnız uygulamada zaten olan veri gösterilir; veri yoksa satır sade kalır.
// Metinler L('Türkçe', 'English') ile yazılır; dosya iki dilde ortaktır. rehber.js Canli.kur({...}) ile yardımcılarını verir.
const Canli = (() => {
  let Y; const L = (a, b) => DIL === 'en' ? b : a, el = (...a) => Y.el(...a), iki = x => Array.isArray(x) ? L(...x) : (([m, n]) => L(m, n ?? m))(x.split('|'));
  const adlar = (l, n = 3) => l.slice(0, n).join(', '), gunAy = d => new Date(d + 'T12:00').toLocaleDateString(YEREL, { day: 'numeric', month: 'long' }), saatYaz = z => new Date().toLocaleTimeString(YEREL, { timeZone: z, hour: '2-digit', minute: '2-digit' });
  // Acil numara satırı: "Polis 17, ambulans 15". Birden çok numara varsa 112 öne geçer
  function acil(c) {
    const q = Y.bilgi(c)?.a; if (!q) return L('Numarayı otelinden sor', 'Ask your hotel for the number'); const sec = x => !x ? '' : x.split('/').includes('112') ? '112' : x.split('/')[0], [a, b, i] = q.map(sec);
    return a && a === b && b === i ? L(`Polis, ambulans, itfaiye ${a}`, `Police, ambulance, fire ${a}`) : [a && L(`Polis ${a}`, `Police ${a}`), b && L(`ambulans ${b}`, `ambulance ${b}`)].filter(Boolean).join(', ');
  }
  // ---- Araç satırının altındaki bilgi: yazı ya da söz (promise) ----
  const BILGI = {
    gez: c => { const o = Y.oku('ara', []).find(x => x.k.startsWith(`gez-${c}-`)); return o?.v?.length ? adlar(o.v.map(x => x.n)) : L('Müze, kale, park, plaj. En bilinenler üstte.', 'Museums, castles, parks, beaches. Best known first.'); },
    lezzet: c => LezzetVeri[c] && adlar(LezzetVeri[c].map(x => x.ad)), yakin: () => L('Eczane, ATM, tuvalet', 'Pharmacy, ATM, toilets'),
    varis: c => Havalimani.l[c]?.length ? adlar(Havalimani.l[c].map(x => iki(x.a)), 2) : L('Tren, otobüs, taksi', 'Train, bus, taxi'),
    internet: c => { const n = Y.bilgi(c)?.n; if (!n) return L('eSIM, yerel hat, kendi hattın', 'eSIM, local SIM, your own SIM'); const d = '$' + n[0], b = Y.birim(), y = t => L(`5 GB eSIM yaklaşık ${t}`, `5 GB eSIM about ${t}`); return b === 'USD' ? y(d) : Y.kurlar().then(({ v }) => { const t = Y.cev(n[0], 'USD', b, v.r); return y(t ? Y.say(t > 100 ? Math.round(t / 5) * 5 : t, Y.kisa(b)) : d); }, () => y(d)); },
    hazir: () => L('Vize, sigorta, sağlık, ilaç', 'Visa, insurance, health, medicines'), onbilet: c => adlar(OnBiletVeri.filter(x => x.c === c).map(x => iki(x.ad)), 2), iklim: () => L('Ay ay sıcaklık ve yağmur', 'Temperature and rain by month'),
    vergi: c => { const v = Kural.V[c]; return v?.[1] ? L(`Bir mağazada en az ${Y.say(v[1], Y.kisa(v[2]))}`, `At least ${Y.say(v[1], Y.kisa(v[2]))} in one shop`) : L('Alışverişte ödediğin vergiyi geri al', 'Get back the tax you paid'); },
    dert: acil,
    // Seyahat ana ekranı: "Her an lazım". c: gidilen ülke
    para: c => { const b = Y.birim(), p = Y.bilgi(c)?.p?.[0], pb = p && p !== b ? p : b === 'EUR' ? 'USD' : 'EUR'; return Y.kurlar().then(({ v }) => { const n = Y.cev(1, pb, b, v.r), m = n < .02 ? 10000 : n < .2 ? 1000 : n < 2 ? 100 : 20; return n ? `${Y.say(m, Y.kisa(pb))} = ${Y.say(m * n, Y.kisa(b))}` : ''; }); },
    konus: c => { const d = c && (Y.diller(c) || []).find(x => x !== DIL && Kalip.d[x]); if (!d) return L('Hazır cümleler, sesli okunur', 'Ready phrases, read aloud'); const [y, o] = Kalip.oku(d, 0); return `${Kalip.tr[0]}: ${o || y}`; },
    otelim: c => { const o = Durak.otel(c); return o.ad || o.adres || L('Adresi şoföre göster', 'Show the driver'); }, yemek: () => L('Garsona göster', 'Show the waiter'),
    poz: () => L('Bulunduğun yere uygun duruşlar', 'Poses that suit where you are'),
    turlar: () => { const n = Turum.hepsi().filter(x => x.d >= Y.bugun()).length; return n ? L(`${n} tur seni bekliyor`, n === 1 ? '1 tour coming up' : `${n} tours coming up`) : L('Tura sorulacak sorular', 'Questions to ask before you book'); }
  };
  const bilgi = (k, c, e = el('small')) => { let v; try { v = BILGI[k]?.(c); } catch (h) { console.warn('canli', k, h.message); } if (v?.then) v.then(t => { e.textContent = t || ''; }, () => {}); else e.textContent = v || ''; return e; };
  // Ana ekrandaki listelerin canlı hali; bilgi yoksa satır kendi açıklamasıyla kalır
  const ANA = {
    senlik: () => { const e = SenlikVeri.find(e => e.a >= Y.bugun()); return e && L(`Sıradaki: ${iki(e.ad)}, ${gunAy(e.a)}`, `Next: ${iki(e.ad)}, ${gunAy(e.a)}`); },
    saat: () => { const z = Y.bilgi(Y.yurt())?.z; return z && L(`Evde saat ${saatYaz(z)}`, `It is ${saatYaz(z)} at home`); },
    karne: () => { const u = new Set(Y.ulkeler().map(x => x.c)), n = new Set([...Y.oku('gittim', []), ...(k => Y.fotolar().map(f => f.c).filter(c => !k.has(c)))(TurEk.sayma())].filter(c => u.has(c))).size; return n && L(`${n} / ${u.size} ülke ve bölge`, `${n} / ${u.size} countries and regions`); },
    yerim: () => Y.oku('yerim', []).length > 0 && L('Kayıtlı yerin var, geri dön', 'You have a saved spot, go back')
  };
  const ana = (k, a) => { try { return ANA[k]?.() || a; } catch { return a; } };

  // ---- Plan: sıradaki iş, kalan para, çanta ----
  function siradakiIs(x) {
    const b = Y.bugun(), sm = new Date().toTimeString().slice(0, 5), g = i => x.a && i.g ? new Date(Date.parse(x.a + 'T12:00Z') + (i.g - 1) * 864e5).toISOString().slice(0, 10) : '';
    return x.is.map(i => ({ i, d: g(i) })).filter(({ i, d }) => !i.ok && d && (d > b || d === b && (!i.s || i.s >= sm))).sort((p, q) => p.d.localeCompare(q.d) || (p.i.s || '99').localeCompare(q.i.s || '99'))[0];
  }
  function sirada(x) {
    const s = siradakiIs(x); if (!s) return ''; return el('button', { className: 'satir yaprakli', onclick: () => Y.nav('gun', x.id, s.i.g) }, Nesne.yaprak(s.d), el('span', {}, el('small', { textContent: L('Sıradaki iş', 'Next up') }), el('b', { textContent: s.i.t }), s.i.s ? el('small', { textContent: s.i.s }) : ''), Ikon('chevron-right'));
  }
  const sutun = (t, v, a, f, o) => el('button', { onclick: f }, el('small', { textContent: t }), el('b', { textContent: v }), el('small', { textContent: a }), o ? el('progress', { max: o[1], value: Math.min(o[0], o[1]), ariaLabel: t }) : '');
  function butce(x, f) {
    const pb = x.b || x.h.length ? x.bk || 'TRY' : Y.birim(), k = Y.kisa(pb), kur = Y.sakli('kur')?.v.r, top = x.h.reduce((s, h) => s + (Y.cev(h.m, h.p, pb, kur) || 0), 0), kal = x.b - top; if (!x.b) return sutun(L('Bütçe', 'Budget'), x.h.length ? Y.say(top, k) : L('Yaz', 'Set it'), x.h.length ? L('harcadın', 'spent so far') : L('Kalan parayı burada gör', 'See what is left here'), f);
    return sutun(kal < 0 ? L('Bütçeyi aştın', 'Over budget') : L('Kalan para', 'Money left'), Y.say(Math.abs(kal), k), L(`${Y.say(x.b, k)} bütçeden`, `of ${Y.say(x.b, k)}`), f, [top, x.b]);
  }
  function yanina(x, f) { const n = x.li.filter(i => i.ok).length, e = x.li.find(i => !i.ok), N = x.li.length; return !N ? '' : sutun(L('Yanına al', 'To pack'), `${n} / ${N}`, e ? L('Eksik: ', 'Missing: ') + e.t : L('Hepsi hazır', 'All packed'), f, [n, N]); }

  // ---- Gün şeridi: dilim [başlangıç, bitiş] dakika, n şu an ----
  function serit(dilim, n, ad) {
    const s = el('div', { className: 'serit', role: 'img', ariaLabel: ad }), y = x => x / 14.4 + '%'; for (const [a, b] of dilim) for (const [p, q] of a < b ? [[a, b]] : [[a, 1440], [0, b]]) { const e = el('i'); e.style.left = y(p); e.style.width = y(q - p); s.append(e); }
    if (n != null) { const e = el('u'); e.style.left = y(n); s.append(e); } return el('div', {}, s, el('div', { className: 'olcek', ariaHidden: 'true' }, ...['00', '06', '12', '18', '24'].map(t => el('span', { textContent: t }))));
  }
  return { kur: y => { Y = y; }, acil, bilgi, ana, siradakiIs, sirada, butce, yanina, serit };
})();
