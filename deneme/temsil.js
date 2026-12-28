// Konsolosluğum: Türkiye'nin yurt dışı temsilcilikleri, çağrı merkezi, taksiciye gösterilecek adres. Veri: temsil-veri.js.
const Temsil = (() => {
  let Y; const L = (a, b) => DIL === 'en' ? b : a, el = (...a) => Y.el(...a), p = (...a) => Y.p(...a), h2 = t => Y.h2(t), iki = s => { const [a, b] = s.split('|'); return L(a, b || a); };
  const temiz = n => n.replace(/[^\d+]/g, ''), ara = (n, t, c = 'mini') => el('a', { href: 'tel:' + temiz(n), className: c, textContent: t });
  // +905321234567 gibi bitişik numarayı okunur yap
  const yazi = n => ({ '+903122922929': '+90 312 292 29 29', '+18885667656': '+1 888 566 76 56', '+4930568373099': '+49 30 568 373 099', '+43800007090': '+43 800 007 090', '+442036088090': '+44 20 3608 8090', '+31107660007': '+31 10 766 00 07', '+33180146335': '+33 1 80 14 63 35' })[n] || n;
  const cagri = c => TemsilVeri.cagri.ulkeden[c] || TemsilVeri.cagri.genel;
  const adi = x => { const s = iki(x.s).replace(/ \(.*/, ''); return x.b ? L(`${s} Büyükelçiliği`, `Turkish Embassy, ${s}`) : L(`${s} Başkonsolosluğu`, `Turkish Consulate General, ${s}`); };
  const varMi = c => Y.yurt() === 'TR' && c !== 'TR' && !!(TemsilVeri.u[c] || TemsilVeri.bag[c]);

  function temsil(c) {
    const bas = L(`${Y.ad(c)}: konsolosluğum`, `${Y.ad(c)}: my embassy`), haritaDa = Y.dis(L('Haritada ara', 'Search the map'), Y.harita(`embassy consulate of ${Y.en(Y.yurt())} in ${Y.en(c)}`), 'main');
    if (c === Y.yurt()) return [bas, [p(L('Kendi ülkendesin, burada konsolosluğa ihtiyacın olmaz.', 'This is your home country, so you do not need an embassy here.')), Y.btn(L('Seyahat ekranına dön', 'Back to Travel'), () => Y.nav('seyahat'), 'main')]];
    if (Y.yurt() !== 'TR') { const h = Evrak.hat(Y.yurt()); return [bas, [...h ? [h2(L('Kendi ülkenin acil hattı', 'Your own country')), el('div', { className: 'teller' }, el('a', { href: 'tel:' + h[0], className: 'tel' }, el('small', { textContent: h[1] }), el('b', { textContent: h[0] }))), p(h[2]), el('p', { className: 'dip' }, L('Kaynak: ', 'Source: '), el('a', { href: h[3], target: '_blank', rel: 'noopener', textContent: new URL(h[3]).hostname.replace(/^www\./, '') }))] : [], p(L('Adres listesi şimdilik yalnız Türkiye temsilcilikleri için var. Seninkini haritada arayabilirsin.', 'The address list only covers Turkish missions for now. You can search the map for yours.')), haritaDa]]; }
    const u = TemsilVeri.u[c], bag = TemsilVeri.bag[c], n = cagri(c), out = [];
    out.push(h2(L('Önce burayı ara', 'Call here first')), el('div', { className: 'teller' }, el('a', { href: 'tel:' + n, className: 'tel' }, el('small', { textContent: L('Konsolosluk Çağrı Merkezi, 7 gün 24 saat', 'Consular call centre, 24/7') }), el('b', { textContent: yazi(n) }))));
    if (n !== TemsilVeri.cagri.genel) out.push(p(L(`Açılmazsa Ankara'daki hat: `, 'If there is no answer, the Ankara line: '), 'dip'), ara(TemsilVeri.cagri.genel, yazi(TemsilVeri.cagri.genel)));
    if (u) {
      out.push(h2(u.l.length > 1 ? L(`${u.l.length} temsilcilik`, `${u.l.length} missions`) : L('Temsilcilik', 'Mission')));
      if (u.l.length > 1) out.push(p(L('Pasaport ve kimlik işlerine genelde başkonsolosluk bakar. Gitmeden ara, hangisine gideceğini ve randevu gerekip gerekmediğini sor.', 'Passports and ID are usually handled by a consulate general. Call first and ask which one to go to and whether you need an appointment.')));
      out.push(el('ul', { className: 'temsil' }, ...u.l.map((x, i) => el('li', {}, el('b', { textContent: adi(x) }), x.a ? el('p', { textContent: x.a, translate: false }) : p(L('Kaynak sayfada adres yazmıyor, arayıp sor.', 'The source page gives no address, so call and ask.')),
        x.r ? '' : p(L(`Santral: ${x.t}`, `Switchboard: ${x.t}`)),
        el('div', { className: 'dugme' }, ...[x.r && ara(x.r, L('Santrali ara', 'Call')), x.n && ara(x.n[1], L('Acil hattı ara', 'Emergency line')), x.a && Y.dis(L('Yol tarifi', 'Directions'), `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(x.a)}`, 'mini'), x.a && Y.btn(L('Taksiciye göster', 'Show the driver'), () => Y.nav('temsil', c, String(i)), 'mini')].filter(Boolean))))));
      if (bag) out.push(p(L('Listede olmayan temsilciliklerin sayfası:', 'Pages of missions not on this list:')), el('div', { className: 'dugme' }, ...bag.map(b => Y.dis(new URL(b).hostname, b, 'mini'))));
      if (u.l.some(x => x.n)) out.push(p(L('Acil hat ölüm, kaza, gözaltı gibi gerçekten acil durumlar içindir. Bazıları yalnız mesai dışında açılır.', 'The emergency line is for real emergencies such as death, accident or arrest. Some are only answered outside office hours.'), 'dip'));
    } else {
      out.push(h2(L('Temsilcilik', 'Mission')), p(L('Bu ülkenin adreslerini kendimiz okuyup doğrulayamadık. Bakanlığın sayfası ve harita aşağıda.', 'We could not read and check the addresses for this country. The ministry page and the map are below.')));
      if (bag) out.push(el('div', { className: 'dugme' }, ...bag.map(b => Y.dis(new URL(b).hostname, b, 'mini')))); out.push(haritaDa);
    }
    out.push(Y.btn(L('Pasaportum kayboldu, ne yapayım?', 'I lost my passport, what now?'), () => Y.nav('dert', c, 'pasaport'), 'soft'));
    const g = u?.g || TemsilVeri.t; out.push(el('p', { className: 'dip' }, L('Kaynak: ', 'Source: '), el('a', { href: u?.k || TemsilVeri.cagri.k, target: '_blank', rel: 'noopener', textContent: new URL(u?.k || TemsilVeri.cagri.k).hostname.replace(/^www\./, '') }), L(`. ${Y.tarih(g + 'T12:00')} ${g.slice(0, 4)} tarihli bilgi. Numaralar değişebilir, bu ekran internetsiz de açılır.`, `. As of ${Y.tarih(g + 'T12:00')} ${g.slice(0, 4)}. Numbers can change. This screen also opens offline.`)));
    return [bas, out];
  }
  // Taksiciye: cümle oranın dilinde, adres büyük
  function goster(c, i) {
    const x = TemsilVeri.u[c]?.l[+i]; if (!x?.a) return temsil(c);
    const dil = Y.diller(c).find(d => Kalip.d[d]) || 'en', [cumle, okunus] = Kalip.oku(dil, 17);
    return [adi(x), [el('div', { className: 'otelkart' }, el('small', { textContent: L('Şoföre göster', 'Show the driver') }), el('p', { textContent: cumle, lang: dil, dir: 'auto' }), el('strong', { textContent: x.a, translate: false, dir: 'auto' })), okunus ? p(L(`Okunuşu: ${okunus}`, `Say it: ${okunus}`), 'dip') : '', Y.btn(L('Cümleyi sesli oku', 'Read it aloud'), () => Y.ses(cumle, dil), 'main'), Y.btn(L('Bütün temsilcilikler', 'All missions'), () => Y.nav('temsil', c), 'soft')]];
  }
  return { kur(y) { Y = y; }, varMi, ekran: { temsil: (c, i) => i ? goster(c, i) : temsil(c) }, ulke: (k, a) => k === 'temsil' ? a : null, geri: (k, a) => k !== 'temsil' ? null : a[1] ? ['temsil', a[0]] : ['dert', a[0]] };
})();
