// Vize dosyam (resmî evrak listesi, tarih hesabı, takip) ve Evcil hayvanla. Veri: evrak-veri.js (evrak.py yazar).
// Hangi pasaporta vize gerektiği burada yazılmaz, yalnız resmî bağlantı verilir.
const Evrak = (() => {
  let Y, hy = 'EU'; const L = (a, b) => DIL === 'en' ? b : a, el = (...a) => Y.el(...a), p = (...a) => Y.p(...a), h2 = t => Y.h2(t), iki = x => L(x[0], x[1]);
  const kaydet = (k, v) => { if (!Y.yaz(k, v)) Y.uyar(L('Kaydedilemedi, telefonda yer kalmamış olabilir.', 'Could not save. The phone may be full.')); };
  const gunEkle = (g, n) => new Date(Date.parse(g + 'T12:00Z') + n * 864e5).toISOString().slice(0, 10), gunYaz = g => new Date(g + 'T12:00').toLocaleDateString(YEREL, { day: 'numeric', month: 'long', year: 'numeric' });
  // Ay çıkarırken ayın son günü taşmasın: 31 Ağustos eksi 6 ay = 28 Şubat
  const ayEkle = (g, n) => { const [y, a, d] = g.split('-').map(Number), i = y * 12 + a - 1 + n, Y2 = Math.floor(i / 12), A = i % 12, son = new Date(Date.UTC(Y2, A + 1, 0)).getUTCDate(); return `${Y2}-${String(A + 1).padStart(2, '0')}-${String(Math.min(d, son)).padStart(2, '0')}`; };
  const host = u => new URL(u).hostname.replace(/^www\./, ''), kaynak = u => el('p', { className: 'dip' }, L('Kaynak: ', 'Source: '), el('a', { href: u, target: '_blank', rel: 'noopener', textContent: host(u) }), L(`. ${gunYaz(EvrakVeri.t)} tarihinde bakıldı.`, `. Checked on ${gunYaz(EvrakVeri.t)}.`));
  const tarih = (t, v, f) => el('label', { className: 'aralik' }, t, el('input', { type: 'date', className: 'field', value: v || '', onchange: e => f(e.target.value) }));

  // ==== Vize dosyam ====
  const turu = c => Hazirlik.sch(c, Y.yurt()) ? 'SCHENGEN' : EvrakVeri.vize[c] && c !== Y.yurt() ? c : null;
  const BAS = { evrak: ['Hangi belgeler?', 'Which documents?'], ucret: ['Ücret', 'Fee'], basvuru_zamani: ['Ne zaman başvurulur?', 'When to apply'], sonuc: ['Kaç günde sonuçlanır?', 'How long it takes'], basvuru: ['Nereye başvurulur?', 'Where to apply'] };
  const ADIM = [['form', 'Başvuru formu dolduruldu', 'Application form filled in'], ['evrak', 'Belgeler tamam', 'Documents ready'], ['ucret', 'Ücret ödendi', 'Fee paid'], ['basvuru', 'Başvuru yapıldı', 'Application submitted'], ['sonuc', 'Sonuç geldi', 'Decision received'], ['pasaport', 'Pasaportum geri geldi', 'My passport is back']];
  function vize(c) {
    const T = L(`${Y.ad(c)}: vize dosyam`, `${Y.ad(c)}: my visa file`), V = EvrakVeri.vize[turu(c)], D = Y.oku('vize', {}), x = D[c] || {}, kay = f => { const h = Y.oku('vize', {}); f(h[c] ||= {}); kaydet('vize', h); Y.side(); }, gz = Y.planlar().find(g => Durak.gecer(g, c) && g.a && g.a >= Y.bugun()), gir = gz && (Durak.schengen(gz)[0]?.[0] || gz.a), out = [];
    if (c === Y.yurt()) return [T, [p(L('Burası senin ülken, vize gerekmez.', 'This is your home country, so you need no visa.')), Y.btn(L('Seyahat ekranına dön', 'Back to Travel'), () => Y.nav('seyahat'), 'main')]];
    out.push(p(L('Vize gerekip gerekmediği pasaportuna göre değişir. Önce resmî sayfadan bak.', 'Whether you need a visa depends on your passport. Check the official page first.')), Y.dis(...Y.vizeYolu(c), 'main'));
    if (V) {
      out.push(h2(iki(V.ad)));
      if (gir && (V.er || V.ge)) { const a = V.er && ayEkle(gir, -V.er), z = V.ge && gunEkle(gir, -V.ge), b = Y.bugun(); out.push(el('div', { className: 'vizetarih' }, el('small', { textContent: L(`${gz.ad} için`, `For ${gz.ad}`) }), a && el('p', {}, L('En erken ', 'Earliest '), el('b', { textContent: gunYaz(a) })), z && el('p', {}, L('En geç ', 'Latest '), el('b', { textContent: gunYaz(z) })), z && z < b ? p(L('Son başvuru günü geçmiş. Konsolosluğa hemen sor.', 'The last day to apply has passed. Ask the consulate right away.'), 'uyar') : a && a > b ? p(L('Başvuru daha açılmadı. Randevu tarihlerine şimdiden bak.', 'You cannot apply yet. Look at appointment dates now.')) : p(L('Şimdi başvurabilirsin.', 'You can apply now.')))); }
      out.push(el('dl', { className: 'vizebilgi' }, ...V.l.flatMap(([k, m]) => [el('dt', { textContent: iki(BAS[k]) }), el('dd', { textContent: iki(m) })])));
      if (turu(c) === 'US') out.push(p(L('Bu tutara sonradan ek ücret gelmiş olabilir. Ödemeden önce resmî sayfadaki tutara bak.', 'Extra fees may have been added since. Check the amount on the official page before you pay.'), 'uyar'));
      out.push(Y.dis(L('Resmî başvuru sayfası', 'Official application page'), V.b)); out.push(kaynak(V.k));
    }
    out.push(h2(L('Benim dosyam', 'My file')), el('div', { className: 'yap' }, ...ADIM.map(([k, a, b]) => el('label', { className: x[k] ? 'ok' : '' }, el('input', { type: 'checkbox', checked: !!x[k], onchange: e => kay(h => { if (e.target.checked) h[k] = 1; else delete h[k]; }) }), el('b', { textContent: L(a, b) })))));
    out.push(tarih(L('Randevu günü', 'Appointment date'), x.r, v => kay(h => { h.r = v; })));
    if (x.r && x.r >= Y.bugun()) { const n = Math.round((Date.parse(x.r) - Date.parse(Y.bugun())) / 864e5); out.push(p(n ? L(`Randevuna ${n} gün var.`, `${Cog(n, 'day')} to your appointment.`) : L('Randevun bugün.', 'Your appointment is today.'))); }
    out.push(p(L('Bu işaretler yalnız telefonunda durur.', 'These ticks stay on your phone.'), 'dip'), Y.btn(L('Belgelerimi sakla', 'Store my documents'), () => Y.nav('belge')));
    return [T, out];
  }

  // ==== Evcil hayvanla ====
  const HB = { EU: ['Avrupa Birliği', 'European Union'], GB: ['İngiltere', 'Great Britain'], US: ['ABD (köpek)', 'USA (dogs)'] }, HAD = { cip: ['Çip', 'Microchip'], kuduz: ['Kuduz aşısı', 'Rabies vaccine'], titrasyon: ['Kan testi', 'Blood test'], bekleme: ['Bekleme', 'Waiting time'], belge: ['Sağlık belgesi', 'Health certificate'], sayi: ['Kaç hayvan?', 'How many pets?'], giris_noktasi: ['Nereden girilir?', 'Where to enter'], sahip: ['Kim götürür?', 'Who travels with it'], parazit: ['Tenya ilacı', 'Tapeworm treatment'], cip_kuduz: ['Çip ve kuduz aşısı', 'Microchip and rabies vaccine'], uymazsa: ['Kurala uymazsa', 'If the rules are not met'], liste: ['Türkiye\'den gelen köpek', 'Dogs from Türkiye'], kosul: ['Yaş ve çip', 'Age and microchip'], form: ['Form', 'Form'], tesis: ['Bakım tesisi', 'Animal care facility'] };
  // En erken tarih: AB'de sağlık belgesi kan testinden 90 gün sonra, İngiltere'de yolculuk 3 ay sonra, ABD'de giriş 28 gün sonra
  const enErken = (k, g) => k === 'EU' ? gunEkle(g, 90) : k === 'GB' ? ayEkle(g, 3) : gunEkle(g, 28);
  function hayvan() {
    const V = EvrakVeri.hayvan[hy], D = Y.oku('hayvan', {}), g = D.kan, out = [p(L('Kedi ya da köpeğinle yola çıkmadan aylar önce başla. Kan testi ve bekleme uzun sürer.', 'Start months before you travel with your cat or dog. The blood test and the wait take long.')), h2(L('Nereye gidiyorsunuz?', 'Where are you going?'))];
    const s = el('div', { className: 'ikili uclu', role: 'group', ariaLabel: L('Nereye', 'Where to') }); for (const k in HB) { const b = el('button', { textContent: iki(HB[k]), onclick: () => { hy = k; Y.side(); } }); b.setAttribute('aria-pressed', k === hy); s.append(b); } out.push(s);
    out.push(el('ol', { className: 'adim' }, ...V.l.map(([k, m]) => el('li', {}, el('b', { textContent: iki(HAD[k]) }), p(iki(m))))));
    out.push(h2(L('En erken ne zaman?', 'What is the earliest date?')), tarih(L('Kan testi için kan alınan gün', 'Day the blood sample was taken'), g, v => { kaydet('hayvan', { ...Y.oku('hayvan', {}), kan: v }); Y.side(); }));
    if (g) out.push(el('div', { className: 'vizetarih' }, el('p', {}, hy === 'EU' ? L('Sağlık belgesi en erken ', 'Health certificate from ') : hy === 'GB' ? L('Yola en erken ', 'Travel from ') : L('ABD\'ye giriş en erken ', 'Enter the USA from '), el('b', { textContent: gunYaz(enErken(hy, g)) })), hy === 'EU' ? p(L('AB\'ye giriş, belge tarihinden sonraki 10 gün içinde olmalı.', 'You must enter the EU within 10 days of the certificate date.')) : ''));
    if (Y.yurt() === 'TR') out.push(p(L('Türkiye\'den çıkış ve Türkiye\'ye dönüş kurallarını resmî kaynaktan okuyamadık. Bilet almadan önce Tarım ve Orman Bakanlığına ve havayoluna sor.', 'We could not read the official rules for leaving and re-entering Türkiye. Ask the Turkish Ministry of Agriculture and Forestry and your airline before you book.'), 'uyar'));
    else out.push(p(L('Kendi ülkenin çıkış ve dönüş kurallarına ve havayolunun şartlarına da bak.', 'Also check the rules for leaving and returning to your own country, and your airline.'), 'uyar'));
    out.push(Y.dis(L('Resmî sayfa', 'Official page'), V.k), kaynak(V.k));
    return [L('Evcil hayvanla', 'Travel with a pet'), out];
  }
  // ==== Hamile yolcu ==== Hafta, tahmini doğum gününden geriye sayılır (40 hafta = 280 gün); içinde bulunulan hafta yazılır
  const hafta = (dogum, gun) => Math.floor((280 - Math.round((Date.parse(dogum) - Date.parse(gun)) / 864e5)) / 7) + 1;
  function hamile() {
    const D = Y.oku('hamile', {}), V = EvrakVeri.hamile, kay = o => { kaydet('hamile', { ...Y.oku('hamile', {}), ...o }); Y.side(); }, i = D.c ? 1 : 0, gz = Y.gezisi(), g1 = D.g || gz?.a || '', out = [p(L('Havayolları son haftalarda rapor ister ya da uçurmaz. Dönüş uçuşunun gününe de bak.', 'Airlines ask for a certificate or refuse to fly you in the last weeks. Check the date of your return flight too.'))];
    const s = el('div', { className: 'ikili', role: 'group', ariaLabel: L('Kaç bebek?', 'How many babies?') }); for (const [k, t] of [[0, L('Tek bebek', 'One baby')], [1, L('İkiz ya da daha çok', 'Twins or more')]]) { const b = el('button', { textContent: t, onclick: () => kay({ c: k }) }); b.setAttribute('aria-pressed', k === i); s.append(b); }
    out.push(tarih(L('Tahmini doğum günü', 'Due date'), D.d, v => kay({ d: v })), tarih(L('Uçuş günü', 'Flight date'), g1, v => kay({ g: v })), s);
    const n = D.d && g1 ? hafta(D.d, g1) : null, var_ = n > 0 && n < 43;
    if (n != null) out.push(var_ ? el('div', { className: 'vizetarih' }, el('p', {}, L('O gün ', 'On that day, week '), el('b', { textContent: L(`${n}. haftadasın`, String(n)) }))) : p(L('Bu iki tarih birbirine uymuyor. Doğum gününü ve uçuş gününü yeniden yaz.', 'These two dates do not match. Check the due date and the flight date.'), 'uyar'));
    out.push(h2(L('Havayolunun kuralı', 'Airline rules')), el('ul', { className: 'temsil' }, ...Object.values(V.h).map(x => { const [r, u] = x.s[i], d = !var_ ? null : n >= u ? ['kapali', L('Bu hafta uçurmaz', 'Will not fly you')] : r && n >= r ? ['rapor', x.o ? L('Rapor taşıman önerilir', 'Certificate recommended') : L('Rapor gerekir', 'Certificate needed')] : ['acik', L('Rapor istenmez', 'No certificate needed')];
      return el('li', {}, el('b', { textContent: x.ad }), d ? el('i', { className: 'durum ' + d[0], textContent: d[1] }) : '', p(iki(i ? x.cogul : x.tek)), x.rapor ? p(iki(x.rapor)) : '', el('p', { className: 'dip' }, L('Kaynak: ', 'Source: '), el('a', { href: x.k, target: '_blank', rel: 'noopener', textContent: host(x.k) }))); })));
    out.push(p(L('Bunlar sorunsuz gebelik içindir. Sınırdaysan ya da havayolun burada yoksa uçmadan havayoluna sor.', 'These are for pregnancies without complications. If you are close to a limit, or your airline is not listed, ask the airline first.'), 'uyar'), h2(L('Yolda', 'On the way')), ...V.n.slice(1).map(x => p(iki(x))), p(L('Bu ekran tıbbi tavsiye değildir, yola çıkmadan doktoruna sor. Yazdığın tarihler yalnız bu telefonda durur.', 'This is not medical advice; ask your doctor before you travel. The dates you enter stay on this phone.'), 'dip'), kaynak(V.k));
    return [L('Hamile yolcu', 'Flying while pregnant'), out];
  }
  // Kendi ülkesinin yurt dışı acil hattı: [numara, açıklama, not, kaynak]
  const hat = y => { const h = EvrakVeri.hat[y]; return h && [h.r, L(h.s ? 'Ülkenin dışişleri acil hattı, 24 saat' : 'Ülkenin dışişleri acil hattı', h.s ? 'Your foreign ministry emergency line, 24 hours' : 'Your foreign ministry emergency line'), iki(h.n), h.k]; };
  const ARAMA = [['stamp', L('Vize dosyam', 'My visa file'), 'vize başvuru evrak schengen randevu belge konsolosluk visa application documents appointment', 'vize', 1], ['paw-print', L('Evcil hayvanla', 'Travel with a pet'), 'kedi köpek hayvan evcil kuduz aşı çip karantina cat dog pet rabies microchip quarantine', 'hayvan'], ['baby', L('Hamile yolcu', 'Flying while pregnant'), 'hamile gebe hafta rapor uçuş bebek doğum pregnant pregnancy weeks certificate flight', 'hamile']];
  return { kur(y) { Y = y; Ek.EKRANLAR.push(...ARAMA); }, hat, hafta, ayEkle, enErken, vizeDugme: c => Y.btn(L('Vize dosyamı aç', 'Open my visa file'), () => Y.nav('vize', c), 'mini'), ekran: { vize, hayvan, hamile }, ulke: (k, a) => k === 'vize' ? a : null, geri: (k, a) => k === 'vize' && Geo.by[a[0]] ? ['hazir', a[0]] : null };
})();
