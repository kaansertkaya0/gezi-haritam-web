// Bugünüm: gezinin gününe ve saatine göre sıradaki iş (#simdi), planda gün uyarıları, çevrimdışı hazırlık (#cevrimhazir-PLAN),
// dönüş günü (#donusgunu-PLAN) ve GOV.UK'nin canlı ülke uyarısı. Hepsi telefonda hesaplanır.
const Bugunum = (() => {
  let Y; // rehber.js'ten gelenler
  const L = (a, b) => DIL === 'en' ? b : a, iki = x => (Array.isArray(x) ? x : String(x).split('|'))[DIL === 'en' ? 1 : 0] || (Array.isArray(x) ? x : String(x).split('|'))[0];
  const el = (...a) => Y.el(...a), p = (...a) => Y.p(...a), h2 = t => Y.h2(t), btn = (...a) => Y.btn(...a);
  const kaydet = (k, v) => { if (!Y.yaz(k, v)) Y.uyar(L('Kaydedilemedi, telefonda yer kalmamış olabilir.', 'Could not save. The phone may be full.')); };

  // ---- Tarih: hepsi 'YYYY-AA-GG' ve 'YYYY-AA-GGTSS:DD' yazısı olarak, yerel saatle ----
  const iki0 = n => String(n).padStart(2, '0'), yerel = d => `${d.getFullYear()}-${iki0(d.getMonth() + 1)}-${iki0(d.getDate())}T${iki0(d.getHours())}:${iki0(d.getMinutes())}`;
  const orada = (d, z) => { try { return new Intl.DateTimeFormat('sv-SE', { timeZone: z, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(d).replace(' ', 'T'); } catch { return yerel(d); } };
  const artir = (g, n) => new Date(Date.parse(g + 'T12:00Z') + n * 864e5).toISOString().slice(0, 10), arasi = (a, b) => Math.round((Date.parse(b.slice(0, 10)) - Date.parse(a.slice(0, 10))) / 864e5), dk = t => Date.parse(t + 'Z') / 6e4;
  const gunYaz = (g, o = { day: 'numeric', month: 'long', weekday: 'long' }) => new Date(g + 'T12:00').toLocaleDateString(YEREL, o), saatYaz = t => new Date('2026-01-01T' + t.slice(-5)).toLocaleTimeString(YEREL, { hour: '2-digit', minute: '2-digit' });
  const sureYaz = n => { const s = Math.floor(n / 60), d = Math.round(n % 60); return [s && L(`${s} saat`, Cog(s, 'hour')), (d || !s) && L(`${d} dakika`, Cog(d, 'minute'))].filter(Boolean).join(' '); };

  // ---- Evre: hangi gezinin hangi anındayız? Saf işlev; test buradan sınar ----
  // yok, tarihsiz, uzak (30 günden çok), ay (30-8), hafta (7-2), yarin, yol, varis, sabah, ogle, aksam, donus, sonra (7 gün)
  const YOLCU = b => b.t === 'ucak' || b.t === 'tren';
  function evre({ planlar = [], belgeler = [], simdi = new Date(), yurt, saatDilimi = () => null, vardi = () => false }) {
    const tel = yerel(simdi), bugun = tel.slice(0, 10), son = x => x.z && x.z >= x.a ? x.z : x.a, l = planlar.filter(x => x.a);
    const suren = l.filter(x => x.a <= bugun && son(x) >= bugun).sort((a, b) => b.a.localeCompare(a.a))[0];
    const gelen = l.filter(x => x.a > bugun).sort((a, b) => a.a.localeCompare(b.a))[0], biten = l.filter(x => son(x) < bugun && arasi(son(x), bugun) <= 7).sort((a, b) => son(b).localeCompare(son(a)))[0];
    const sonuc = (ad, x, ek = {}) => ({ ad, x, t: tel, bugun, ...ek });
    if (!suren) {
      if (gelen && arasi(bugun, gelen.a) <= 7 || gelen && !biten) { const k = arasi(bugun, gelen.a); return sonuc(k > 30 ? 'uzak' : k > 7 ? 'ay' : k > 1 ? 'hafta' : 'yarin', gelen, { k }); }
      if (biten) return sonuc('sonra', biten); const x = planlar.find(x => !x.a); return x ? sonuc('tarihsiz', x) : sonuc('yok', null);
    }
    const x = suren, B = belgeler.filter(b => YOLCU(b) && b.z), z = saatDilimi(x.c), ev = yurt && saatDilimi(yurt), of = d => z && orada(simdi, z) === tel && !(ev && orada(simdi, ev) === tel), ayni = son(x) === x.a;
    const kalkan = B.filter(b => b.z.slice(0, 10) >= artir(x.a, -1) && b.z.slice(0, 10) <= x.a && b.z < tel).sort((a, b) => b.z.localeCompare(a.z))[0], bekleyen = B.some(b => b.z.slice(0, 10) === x.a && b.z >= tel);
    const gitti = vardi(x) || of() || !!kalkan && (!bekleyen || ayni);
    if (bugun === x.a && !gitti) return sonuc('yol', x, { g: 1, bilet: bekleyen });
    // Yola çıkıldıysa oranın saati geçerli; telefon kendini ayarlamamış olabilir
    let t = z ? orada(simdi, z) : tel; if (t.slice(0, 10) < x.a) t = x.a + 'T00:00'; if (t.slice(0, 10) > son(x)) t = tel;
    const g = arasi(x.a, t) + 1, s = +t.slice(11, 13), ek = { g, t, bugun: t.slice(0, 10) };
    if (ek.bugun === son(x) && B.some(b => b.z.slice(0, 10) === son(x) && b.z < t && (!ayni || b !== kalkan && b.z > kalkan?.z))) return sonuc('sonra', x, ek);
    if (ek.bugun === son(x)) return sonuc('donus', x, ek);
    if (g === 1 || bugun === x.a || kalkan && dk(tel) - dk(kalkan.z) < 960) return sonuc('varis', x, ek);
    return sonuc(s >= 5 && s < 11 ? 'sabah' : s >= 11 && s < 17 ? 'ogle' : 'aksam', x, ek);
  }

  // ---- Öneriler: [anahtar, simge, başlık, neden, düğme yazısı, gidilecek ekran ya da işlev] sırası önem sırasıdır ----
  const saatDilimi = c => { const q = Y.bilgi(c); return q?.z && !q.zc ? q.z : null; };
  const ilkCumle = t => { const c = t.split(/(?<=[.!?])\s+(?=[A-ZÇĞİÖŞÜ])/); let s = c[0]; if (s.length < 60 && c[1] && (s + c[1]).length < 130) s += ' ' + c[1]; return s; };
  const satislar = (x, g = x.a) => x.a ? OnBiletVeri.filter(e => e.c === x.c).map(e => [Secim.satisGun(e, g), e]).filter(q => q[0]) : [];
  const yerAdi = e => iki(e.ad).replace(/\s*\(.*\)|,.*$/g, '');
  function oneri(e, D) {
    const { x, t, bugun } = e, o = [], c = x?.c, ev = D.yurt, dis = x && c !== ev, H = D.hazir, ok = H.ok?.[c] || {}, ek = (...a) => o.push({ k: a[0], simge: a[1], baslik: a[2], neden: a[3], dugme: a[4], git: a[5] });
    // 48 saat içindeki bilet her evrede en üstte
    const ilk = D.belgeler.filter(b => b.z && b.z >= t && dk(b.z) - dk(t) < 2880 && !['pasaport', 'sigorta', 'diger'].includes(b.t)).sort((a, b) => a.z.localeCompare(b.z))[0];
    if (ilk) {
      const d = arasi(bugun, ilk.z), gun = d ? d === 1 ? L('Yarın', 'Tomorrow') : gunYaz(ilk.z.slice(0, 10), { weekday: 'long' }) : L('Bugün', 'Today'), var_ = Ek.once(ilk.z, ilk.ic ? 120 : 180), kala = dk(ilk.z) - dk(t);
      ek(`bilet-${ilk.id}-${d}`, { ucak: 'plane', tren: 'train-front', otel: 'bed-double' }[ilk.t] || 'ticket', ilk.ad, `${gun} ${saatYaz(ilk.z)}. ` + (ilk.t !== 'ucak' ? L('Biletin burada, internetsiz de açılır.', 'Your ticket is here and opens offline.') : var_ > t ? L(`${saatYaz(var_)} gibi havalimanında ol. Süre Türk Hava Yolları'nın genel süresidir, biletine de bak.`, `Be at the airport by about ${saatYaz(var_)}. That is Turkish Airlines' general time, so check your ticket too.`) : L(`Kalkışa ${sureYaz(kala)} var. Kapını havalimanı ekranından izle.`, `${sureYaz(kala)} until departure. Watch the airport screen for your gate.`)), L('Biletimi aç', 'Open my ticket'), ['belge', ilk.id]);
    }
    // Yola çıkmadan listesinden bir iş; "Bunu yaptım" o listeyi de işaretler
    const is = (...ids) => dis && Hazirlik.ISLER.filter(q => (ids.includes(q.id) || ids.includes(q.g)) && (!q.eger || q.eger(c, ev)) && !ok[q.id] && !(q.id === 'otel' && D.otel) && !o.some(y => y.k === 'hz-' + q.id)).sort((a, b) => (ids.indexOf(a.id) + 99) % 99 - (ids.indexOf(b.id) + 99) % 99).forEach(q => {
      const n = typeof q.n === 'function' ? q.n(c, ev) : q.n; ek('hz-' + q.id, { vize: 'id-card', sigorta: 'shield-check', ilac: 'pill', asi: 'syringe', cocuk: 'users', guven: 'triangle-alert', banka: 'credit-card', net: 'wifi', otel: 'bed-double', yol: 'map-pin', kopya: 'copy', edevlet: 'smartphone' }[q.id] || 'file-text', iki(q.t), q.priz ? L('Ülkenin prizi seninkinden farklı olabilir, listede yazıyor.', 'Sockets there may differ from yours. The list tells you.') : ilkCumle(iki(n)), q.git ? iki(q.git[1]) : L('Nasıl yapılır?', 'How do I do it?'), q.git ? [q.git[0], c] : ['hazir', c]); });
    const pas = dis && ['uzak', 'ay', 'hafta', 'yarin'].includes(e.ad) && Hazirlik.pasaport(c, ev, H.pas, x.a, x.z || x.a);
    if (pas && /bitik|kisa/.test(pas.d)) ek('pas', 'id-card', L('Pasaportunu yenile', 'Renew your passport'), pas.d === 'bitik' ? L('Gezi bitmeden süresi doluyor.', 'It expires before the trip ends.') : L(`En az ${gunYaz(pas.en, { day: 'numeric', month: 'long', year: 'numeric' })} tarihine kadar geçerli olmalı.`, `It must be valid until at least ${gunYaz(pas.en, { day: 'numeric', month: 'long', year: 'numeric' })}.`), L('Süreyi gör', 'See the dates'), ['hazir', c]);
    if (dis && ['uzak', 'ay', 'hafta', 'yarin'].includes(e.ad)) Aile.pasUyar(D.kisiler || [], x, ek);
    const biletYok = () => { if (!D.belgeler.some(b => YOLCU(b) && b.z && b.z.slice(0, 10) >= artir(x.a, -1) && b.z.slice(0, 10) <= artir(x.z || x.a, 1))) ek('biletekle', 'ticket', L('Biletini uygulamaya ekle', 'Add your ticket to the app'), L('Yola çıkış saatini burada hatırlatırım. İnternetsiz de açılır.', 'I will remind you when to leave. It also opens offline.'), L('Bilet ekle', 'Add a ticket'), ['belge', 'yeni']); };
    const satis = () => { const l = satislar(x).filter(q => arasi(bugun, q[0]) <= 14).sort((a, b) => b[0].localeCompare(a[0])), [s, q] = l[0] || []; if (s && s > bugun) ek('satis-' + s, 'ticket', L(`${yerAdi(q)} bileti yakında satışta`, `${yerAdi(q)} tickets go on sale soon`), L(`${gunYaz(s)} açılıyor, çabuk biter.`, `They open on ${gunYaz(s)} and sell out early.`), L('Satış gününü gör', 'See the sale date'), ['onbilet', c]); else if (s) ek('onbilet', 'ticket', L('Ünlü yerlerin biletini şimdi al', 'Book the famous places now'), L(`${yerAdi(q)} için satış açık olmalı, biletler erken biter.`, `Sales for ${yerAdi(q)} should be open, and tickets go early.`), L('Hangileri?', 'Which ones?'), ['onbilet', c]); };
    const cev = () => ek('cev', 'download', L('İnternetsiz kalmaya hazırlan', 'Get ready to be offline'), L('Harita, kur, hava ve biletin telefonda mı, tek tek bakarım.', 'I check whether your map, rates, weather and ticket are on the phone.'), L('Hazır mıyım?', 'Am I ready?'), ['cevrimhazir', x.id]);
    const bavul = () => ek('bavul', 'luggage', L('Bavulunu hazırla', 'Pack your bag'), L('Liste oranın havasına ve gün sayına göre çıkar.', 'The list fits the weather there and the length of your trip.'), L('Listeyi aç', 'Open the list'), ['bavul', c]);
    const otelim = () => D.otel ? ek('otel-' + (e.g || 0), 'bed-double', L('Otelinin adresini şoföre göster', 'Show your hotel address to the driver'), L('Adres kocaman yazar, internet gerekmez.', 'The address is in large letters and needs no internet.'), L('Otelim', 'My hotel'), ['otelim', c]) : ek('otelyaz', 'bed-double', L('Otelinin adresini yaz', 'Save your hotel address'), L('Taksiye binince ekranı gösterirsin, internet gerekmez.', 'Show the screen in a taxi. It needs no internet.'), L('Adresi yaz', 'Add the address'), ['otelim', c]);
    const yemek = (k, ad) => ek(k, 'utensils', ad, LezzetVeri[c] ? L('Buranın bilinen yemekleri resimleriyle.', 'Well-known local dishes, with photos.') : L('Çevrendeki lokantaları yakından uzağa dizerim.', 'I list restaurants around you, nearest first.'), LezzetVeri[c] ? L('Ne yenir?', 'What to eat') : L('Lokanta bul', 'Find a restaurant'), LezzetVeri[c] ? ['lezzet', c] : ['yakin', 'yemek']);
    const harcama = () => x.b && ek('harca-' + e.g, 'wallet', L('Bugünkü harcamanı yaz', 'Write down what you spent today'), L('Bütçenden ne kaldığını görürsün.', 'You will see what is left of your budget.'), L('Harcama ekle', 'Add an expense'), () => harcaAc(x.id));
    const isler = g => x.is.filter(i => i.g === g && !i.ok).sort((a, b) => (a.s || '99').localeCompare(b.s || '99')), hv = g => D.hava?.g.find(q => q[0] === g);
    const varis = () => { if (!dis) return otelim(); ek('varis', 'map-pin', L('Havalimanından şehre git', 'Get from the airport to the city'), L('Tren, otobüs ve taksiyi fiyatıyla yan yana koydum.', 'Train, bus and taxi side by side, with prices.'), L('Yolları gör', 'See the options'), ['varis', c]); ek('net', 'wifi', L('İnternetini aç', 'Get online'), L('eSIM\'ini aç ya da hattının paketini başlat.', 'Turn on your eSIM or start your roaming plan.'), L('İnternet', 'Internet'), ['internet', c]); ek('nakit', 'credit-card', L('Biraz nakit al', 'Get some cash'), L('ATM kendi paranla ödemeyi önerirse hayır de.', 'If the ATM offers to charge in your own currency, say no.'), L('Nakit ve ATM', 'Cash and ATMs'), ['nakit', c]); otelim(); };
    const gunduz = () => {
      const s = +t.slice(11, 13), l = isler(e.g), u = l.find(i => i.s && i.s >= t.slice(11)) || l.find(i => !i.s), w = hv(bugun), T = D.uyari.find(q => /tatil|pazar/.test(q.tur));
      if (u) ek(`is-${e.g}-${u.t}`, 'clock', u.s ? L(`${saatYaz(u.s)} ${u.t}`, `${saatYaz(u.s)} ${u.t}`) : u.t, u.s ? L(`Sıradaki işin. ${sureYaz(dk(bugun + 'T' + u.s) - dk(t))} var.`, `Next in your plan, in ${sureYaz(dk(bugun + 'T' + u.s) - dk(t))}.`) : L('Bugünün planında, saati yok.', 'In today\'s plan, with no set time.'), L('Günün planı', 'Day plan'), ['gun', x.id, e.g]);
      if (T) ek('uyari-' + bugun, T.simge, T.kisa, T.neden, L('Ayrıntıyı gör', 'See details'), T.git);
      const bugunne = () => ek('oner-' + e.g, 'sparkles', L('Bugün gidecek bir yer seç', 'Pick somewhere to go today'), w?.[4] >= 60 ? L(`Yağmur olasılığı %${w[4]}, önce kapalı yerleri gösteririm.`, `${w[4]}% chance of rain, so I start with indoor places.`) : L('Havaya bakıp çevrenden beş yer öneririm.', 'I look at the weather and suggest five places nearby.'), L('Bugün ne yapsam?', 'What to do today'), ['bugunne']);
      if (!u) bugunne(); if (s >= 11 && s < 15) yemek('ogle-' + e.g, L('Öğle yemeği vakti', 'Time for lunch')); if (u) bugunne();
      ek('yakin-' + e.g, 'map-pin', L('Yakınında ne var?', 'What is near you?'), L('Tuvalet, eczane, market ve ATM\'yi uzaklığıyla gösteririm.', 'Toilets, pharmacies, shops and ATMs, with distances.'), L('Yakınımda', 'Near me'), ['yakin']); harcama();
    };
    const aksam = () => {
      const s = +t.slice(11, 13), yg = s < 5 ? e.g : e.g + 1, gt = artir(x.a, yg - 1), l = isler(yg), w = hv(gt), hw = w ? L(` Hava ${Math.round(w[2])} derece${w[4] >= 60 ? `, yağmur olasılığı %${w[4]}` : ''}.`, ` ${Math.round(w[2])} degrees${w[4] >= 60 ? `, ${w[4]}% chance of rain` : ''}.`) : '';
      if (s >= 17 && s < 21) yemek('aksam-' + e.g, L('Akşam yemeği vakti', 'Time for dinner'));
      const y = gt === x.z ? ['yarin-' + yg, 'plane', L('Yarın dönüş günün', 'You go home tomorrow'), L('Otelden kaçta çıkacağını şimdi hesaplayalım.', 'Let us work out when to leave the hotel.'), L('Dönüş günü', 'Going-home day'), ['donusgunu', x.id]] : l.length ? ['yarin-' + yg, 'calendar-days', s < 5 ? L('Bugünün planına bak', 'Check today\'s plan') : L('Yarının planına bak', 'Check tomorrow\'s plan'), L(`${l.length} iş var, ilki ${l[0].s ? saatYaz(l[0].s) + ' ' : ''}${l[0].t}.`, `${l.length} ${l.length === 1 ? 'thing' : 'things'} to do, starting with ${l[0].t}${l[0].s ? ' at ' + saatYaz(l[0].s) : ''}.`) + hw, L('Planı aç', 'Open the plan'), ['gun', x.id, yg]] : ['yarin-' + yg, 'calendar-days', L('Yarın için bir yer seç', 'Choose something for tomorrow'), L('Planında yarın boş.', 'Tomorrow is empty in your plan.') + hw, L('Gezilecek yerler', 'Places to see'), ['gez', c]];
      ek(...y); if (s < 17 || s >= 20) o.splice(ilk ? 1 : 0, 0, o.pop());
      otelim(); harcama(); ek('gunluk-' + e.g, 'book-open', L('Bugünü iki cümleyle yaz', 'Write two lines about today'), L('Günlüğün gezi kitabına girer.', 'Your diary goes into the trip book.'), L('Günlüğü aç', 'Open the diary'), ['gun', x.id, e.g]);
    };
    ({
      yok() { ek('planla', 'calendar-days', L('Bir gezi planla', 'Plan a trip'), L('Her gün ne yapacağını burada gösteririm.', 'I will show you what to do each day here.'), L('Ülke seç', 'Choose a country'), ulkeSec); },
      tarihsiz() { ek('tarih', 'calendar-days', L('Gidiş gününü seç', 'Choose your dates'), L(`"${x.ad}" planında tarih yok. Tarih olunca işleri sıraya koyarım.`, `"${x.ad}" has no dates yet. Once it does, I can put things in order.`), L('Tarih seç', 'Choose dates'), ['plan', x.id]); ek('iklim', 'cloud-sun', L('Ne zaman gidilir, bak', 'See when to go'), L('Ay ay hava ve yağış.', 'Weather and rain month by month.'), L('Aylara bak', 'See the months'), ['iklim', c]); if (dis) ek('tutar', 'wallet', L('Ne kadar tutar, hesapla', 'Work out the cost'), L('Fiyatları evindekiyle karşılaştırırım.', 'I compare prices with home.'), L('Hesapla', 'Work it out'), ['tutar', c]); },
      uzak() { is('vize'); satis(); if (dis && !H.pas) ek('pastarih', 'id-card', L('Pasaportunun süresine bak', 'Check your passport expiry'), L('Bitiş tarihini yaz, yetip yetmediğini söyleyeyim.', 'Enter the date and I will tell you if it is long enough.'), L('Tarihi yaz', 'Enter the date'), ['hazir', c]); is('sigorta'); biletYok(); is(0); },
      ay() { is('vize', 'sigorta'); satis(); if (dis && !H.pas) ek('pastarih', 'id-card', L('Pasaportunun süresine bak', 'Check your passport expiry'), L('Bitiş tarihini yaz, yetip yetmediğini söyleyeyim.', 'Enter the date and I will tell you if it is long enough.'), L('Tarihi yaz', 'Enter the date'), ['hazir', c]); biletYok(); is(0); },
      hafta() { is('vize', 'sigorta'); if (e.k <= 3) is('form'); cev(); bavul(); biletYok(); is('harc', 1, 0); if (e.k <= 3) is(2); if (!dis) otelim(); },
      yarin() { is('form', 'vize', 'harc'); cev(); bavul(); biletYok(); is('sigorta', 'otel', 'banka', 'net', 'yol'); if (!dis) otelim(); },
      yol() { is('form', 'harc'); if (!e.bilet) ek('vardim', 'map-pin', L('Varınca bana haber ver', 'Tell me when you arrive'), L('Dokununca ilk saatte yapacaklarını sıralarım.', 'Then I list what to do in your first hour.'), L('Vardım', 'I have arrived'), () => gec(x, 'vardim', L('Vardım', 'Arrived'))); ek('bagaj', 'luggage', L('El çantana son kez bak', 'Check your hand luggage'), L('Sıvı, power bank ve ilaç kuralları tek ekranda.', 'Rules for liquids, power banks and medicine on one screen.'), L('Kurallara bak', 'See the rules'), ['bagaj']); if (dis) ek('yolvaris', 'map-pin', L('Varınca şehre nasıl gideceğini seç', 'Decide how to reach the city'), L('Uçakta internet yokken karar vermiş olursun.', 'Then it is settled before you lose internet on the plane.'), L('Yolları gör', 'See the options'), ['varis', c]); otelim(); },
      varis() { varis(); +t.slice(11, 13) >= 17 || +t.slice(11, 13) < 5 ? aksam() : gunduz(); o.sort((a, b) => sira(a.k) - sira(b.k)); },
      sabah: gunduz, ogle: gunduz, aksam,
      donus() { ek('donusgunu', 'clock', L('Otelden kaçta çıkacaksın?', 'When should you leave the hotel?'), L('Uçak saatinden geriye sayarım.', 'I count back from your departure time.'), L('Dönüş gününü aç', 'Open going-home day'), ['donusgunu', x.id]); if (dis && Kural.V[c] && Kural.uygun(c, ev)) ek('vergi', 'shopping-bag', L('Vergi iadeni almayı unutma', 'Remember your tax refund'), L('Bavulu vermeden önce yapılır, fişlerini yanına al.', 'It is done before you check your bag. Keep your receipts handy.'), L('Nasıl alırım?', 'How do I get it?'), ['vergi', c]); if (dis && ev === 'TR') ek('gumruk', 'package-check', L('Türkiye\'ye ne getirebilirsin, bak', 'Check what you can bring into Türkiye'), L('Sigara, içki ve hediye sınırları.', 'Limits for cigarettes, alcohol and gifts.'), L('Sınırları gör', 'See the limits'), ['donus', c]); otelim(); },
      sonra() { ek('ozet', 'flag', L('Gezinin özetine bak', 'See your trip summary'), L('Paylaşacağın tek resim de orada.', 'It includes one picture to share.'), L('Özeti aç', 'Open the summary'), ['ozet', x.id]); if (D.bolus) ek('bolus', 'receipt', L('Arkadaşlarınla hesabı kapat', 'Settle up with your friends'), L('Kim kime ne kadar verecek, hazır.', 'Who owes whom is already worked out.'), L('Hesabı aç', 'Open the bill'), ['bolus']); ek('yedek', 'hard-drive-download', L('Fotoğraflarını yedekle', 'Back up your photos'), L('Telefon bozulursa gezin kaybolmasın.', 'So the trip is safe if your phone breaks.'), L('Yedek al', 'Back up'), ['yedek']); }
    })[e.ad]();
    return o;
  }
  const SIRA = ['bilet', 'varis', 'net', 'nakit', 'otel'], sira = k => { const i = SIRA.findIndex(s => k === s || k.startsWith(s + '-') || s === 'otel' && k === 'otelyaz'); return i < 0 ? 9 : i; };
  const ulkeSec = () => { if (Y.oku('istek', []).length || Kesif.kolay()) return Y.nav('istek'); Y.nav('seyahat'); setTimeout(() => { const q = document.querySelector('#body #q'); q?.scrollIntoView({ block: 'center' }); q?.focus({ preventScroll: true }); }, 300); };
  const harcaAc = id => { Y.nav('plan', id); setTimeout(() => { const h = document.querySelector('.harca'); h?.scrollIntoView({ block: 'center' }); h?.querySelector('[inputmode=decimal]')?.focus({ preventScroll: true }); }, 350); };

  // ---- "Bunu yaptım": gezi başına saklanır; Yola çıkmadan işleri o listede de işaretlenir ----
  const gecenler = x => Y.oku('bugunum', {})[x?.id || '0'] || {};
  const hazirYaz = (x, k, v) => { if (!k.startsWith('hz-') || !x) return; const h = { pas: '', kal: [], ok: {}, t: {}, ...Y.oku('hazir', {}) }; (h.ok[x.c] ||= {})[k.slice(3)] = v; kaydet('hazir', h); };
  function gec(x, k, baslik) { const h = Y.oku('bugunum', {}), id = x?.id || '0', v = new Set(['0', ...Y.planlar().map(y => y.id)]); for (const i in h) if (!v.has(i)) delete h[i]; (h[id] ||= {})[k] = baslik; kaydet('bugunum', h); hazirYaz(x, k, 1); yenile(); }
  function geriAl(x, k) { const h = Y.oku('bugunum', {}); delete h[x?.id || '0']?.[k]; kaydet('bugunum', h); hazirYaz(x, k, 0); yenile(); }

  // ---- Durumu topla ve çiz ----
  const ucan = new Map(), birlik = (k, f) => { if (!ucan.has(k)) ucan.set(k, f().finally(() => ucan.delete(k))); return ucan.get(k); }; // aynı istek aynı anda iki kez gitmez
  const bk = c => { const q = Y.bilgi(c); return q?.bk ? { lat: q.bk[0], lon: q.bk[1] } : Y.orta(c); }, havaAd = o => `hava-${o.lat.toFixed(1)},${o.lon.toFixed(1)}`, havaAl = o => birlik(havaAd(o), () => Y.hava(o)).then(r => r.v);
  const belgeAl = () => Ek.belgeler().catch(() => []);
  async function topla(ag) {
    const belgeler = await belgeAl(), e = evre({ planlar: Y.planlar(), belgeler, yurt: Y.yurt(), saatDilimi, vardi: x => !!gecenler(x).vardim }), x = e.x, gezide = ['varis', 'sabah', 'ogle', 'aksam'].includes(e.ad), T = gezide ? await Arac.tatilAl().catch(() => null) : null;
    let hava = null; if (gezide) { const l = x.is.filter(i => i.lat != null), o = l.find(i => i.g === e.g) || l[0] || bk(x.c); if (o) hava = ag ? await havaAl(o).catch(() => null) : Y.sakli(havaAd(o))?.v; }
    const ot = x && Y.oku('otel', {})[x.c], D = { belgeler, hava, yurt: Y.yurt(), hazir: Y.oku('hazir', {}), otel: !!(ot?.ad || ot?.adres), bolus: !!Y.oku('bolus', {}).h?.length || Aile.acikVar(), kisiler: Aile.liste(), uyari: gezide ? gunUyari(x, e.bugun, { T, hava, belgeler }) : [] };
    const G = gecenler(x); return { e, l: oneri(e, D).filter((q, i, a) => !G[q.k] && a.findIndex(y => y.k === q.k) === i).slice(0, 3), G };
  }
  function evreYaz(e) {
    const g = e.g && L(`Gezinin ${e.g}. günü`, `Day ${e.g} of your trip`);
    return { yok: '', tarihsiz: e.x?.ad, uzak: L(`${e.k} gün kaldı`, `${Cog(e.k, 'day')} to go`), ay: L(`${e.k} gün kaldı`, `${Cog(e.k, 'day')} to go`), hafta: L(`${e.k} gün kaldı`, `${Cog(e.k, 'day')} to go`), yarin: L('Yarın yola çıkıyorsun', 'You leave tomorrow'), yol: L('Bugün yola çıkıyorsun', 'You leave today'), varis: L('Hoş geldin, ilk saatlerin', 'Welcome, these are your first hours'), sabah: g + L(', sabah', ', morning'), ogle: g + L(', gündüz', ', daytime'), aksam: g + L(', akşam', ', evening'), donus: L('Bugün dönüyorsun', 'You go home today'), sonra: L('Gezin bitti', 'Your trip is over') }[e.ad];
  }
  const ac = q => typeof q.git === 'function' ? q.git() : Y.nav(...q.git);
  function parca({ e, l }, tam) {
    // Ana ekranda yalnız ilk iş açık durur, sonrakiler tek satır; hepsi #simdi ekranında açık
    return l.length ? el('ol', { className: 'bugunler' }, ...l.map((q, i) => i && !tam ? el('li', {}, el('button', { className: 'bugunkisa', onclick: () => ac(q) }, Ikon(q.simge), el('span', { textContent: q.baslik }), Ikon('chevron-right'))) : el('li', { className: 'bugunis' + (i ? '' : ' bas') }, Ikon(q.simge), el('div', {}, el('b', { textContent: q.baslik }), p(q.neden), el('div', { className: 'bugundugme' }, el('button', { className: i ? 'mini' : 'main', textContent: q.dugme, onclick: () => ac(q) }), q.k === 'vardim' || q.k === 'planla' ? '' : el('button', { className: 'gecti', ariaLabel: L(`${q.baslik}: bunu yaptım`, `${q.baslik}: done`), onclick: () => gec(e.x, q.k, q.baslik) }, Ikon('check'), L('Bunu yaptım', 'I did this'))))))) : p(L('Şimdilik hepsi tamam. Zamanı gelince yeni işi burada görürsün.', 'All done for now. The next thing will show up here when it is time.'), 'bugunbos');
  }
  let imza = '', acikKart = null; // ekrandaki kart; saat ilerleyince ya da iş geçilince yerinde yenilenir
  function kart(tam) {
    const k = el('section', { className: 'bugunum' + (tam ? ' tam' : ''), ariaLabel: L('Şimdi ne yapmalıyım?', 'What should I do now?') }); acikKart = { k, tam }; imza = '';
    const ciz = ag => topla(ag).then(s => {
      if (acikKart?.k !== k) return; const im = JSON.stringify([s.e.ad, s.e.g, s.e.k, s.l.map(q => [q.k, q.neden]), s.G]); if (im === imza) return; imza = im;
      if (!tam && s.e.ad === 'yok' && document.querySelector('#body .merhaba') && s.l[0]?.k === 'planla') return k.replaceChildren(); // ilk açılışta önce hoş geldin kartı
      const y = !tam && /^(uzak|ay|hafta|sabah|ogle|aksam)$/.test(s.e.ad) && document.querySelector('#body .siradaki') ? '' : evreYaz(s.e), ad = s.e.x && s.e.ad !== 'tarihsiz' ? s.e.x.ad : '', G = Object.entries(s.G);
      k.replaceChildren(...[tam ? '' : h2(L('Şimdi ne yapmalıyım?', 'What should I do now?')), y ? el('p', { className: 'bugunevre' }, el('b', { textContent: y }), ad ? ` · ${ad}` : '') : '', parca(s, tam),
        G.length ? tam ? el('div', { className: 'bugungecen' }, h2(L('Yaptıkların', 'Done')), ...G.reverse().map(([a, b]) => el('div', { className: 'is kisa ok' }, el('span', { textContent: b }), el('button', { className: 'mini', textContent: L('Geri al', 'Undo'), ariaLabel: L(`${b}: geri al`, `${b}: undo`), onclick: () => geriAl(s.e.x, a) })))) : el('button', { className: 'bugunson', textContent: L(`Yaptıkların: ${G.length}`, `Done: ${G.length}`), onclick: () => Y.nav('simdi') }) : ''].filter(Boolean));
    });
    ciz(0).then(() => ciz(1)).catch(e => console.warn('bugunum', e)); acikKart.ciz = ciz; return k;
  }
  const yenile = () => { if (acikKart?.k.isConnected) acikKart.ciz(0).catch(() => {}); };
  document.addEventListener('visibilitychange', () => { if (!document.hidden) yenile(); }); setInterval(() => { if (!document.hidden) yenile(); }, 6e4);
  function simdi() { const x = evre({ planlar: Y.planlar() }).x; return [L('Şimdi ne yapmalıyım?', 'What should I do now?'), [kart(1), btn('🆘 ' + L('Başım dertte', 'I need help'), () => Y.nav('dert', x?.c || Y.oku('son', [])[0] || Y.yurt()))]]; }

  // ---- Planda gün uyarıları. Saf işlev: tatil, kapalı pazar, bilet satışı, hava, şenlik ----
  function gunUyari(x, g, { T, hava, belgeler = [] }) {
    const o = [], c = x.c, d = new Date(g + 'T12:00Z').getUTCDay(), t = Date.parse(g), n = arasi(x.a, g) + 1, ek = (tur, simge, kisa, neden, git) => o.push({ tur, simge, kisa, neden, git });
    const tt = T && Arac.tatilListe(T, c).find(q => q.d <= t && q.s >= t); if (tt) ek('tatil', 'calendar-heart', L(`Resmî tatil: ${tt.ad}`, `Public holiday: ${tt.ad}`), L('Müze ve dükkânlar kapalı olabilir.', 'Museums and shops may be closed.') + (tt.ay ? L(' Bayram bir gün kayabilir.', ' The date may shift by a day.') : ''), ['tatil', c]);
    if (Arac.PAZAR[c]?.[0] && !d) ek('pazar', 'shopping-cart', L('Pazar', 'Sunday'), c === 'GB' || c === 'NL' ? L('Dükkânlar kısa saat açık olabilir.', 'Shops may open for shorter hours.') : L('Dükkânların çoğu kapalı olabilir, alışverişi önceden yap.', 'Most shops may be closed, so buy what you need before.'), ['tatil', c]);
    if (c === 'IL' && (d === 5 || d === 6)) ek('pazar', 'shopping-cart', L('Şabat', 'Shabbat'), d === 5 ? L('Dükkânlar öğleden sonra kapanmaya başlar.', 'Shops start closing in the afternoon.') : L('Gün batımına kadar çoğu dükkân kapalıdır.', 'Most shops stay closed until sunset.'), ['tatil', c]);
    if (c === 'QA' && d === 5) ek('pazar', 'shopping-cart', L('Cuma namazı', 'Friday prayers'), L('Dükkânların çoğu 90 dakika kapanır.', 'Most shops close for 90 minutes.'), ['tatil', c]);
    for (const e of OnBiletVeri.filter(e => e.c === c)) {
      const i = x.is.find(i => i.g === n && !i.ok && benzer(i.t, e.ad)); if (!i || belgeler.some(b => b.t === 'giris' && b.z?.slice(0, 10) === g)) continue; const s = Secim.satisGun(e, g), b = Y.bugun(), ad = yerAdi(e);
      ek('satis', 'ticket', s > b ? L(`${ad} bileti ${gunYaz(s, { day: 'numeric', month: 'long' })} günü satışa çıkıyor`, `${ad} tickets go on sale on ${gunYaz(s, { day: 'numeric', month: 'long' })}`) : L(`${ad} biletini önceden al`, `Book ${ad} ahead`), s > b ? L('Çabuk biter, o gün al.', 'They sell out early, so buy that day.') : L('Biletler erken biter.', 'Tickets sell out early.'), ['onbilet', c]);
    }
    const w = hava?.g.find(q => q[0] === g); if (w) {
      if (w[1] >= 95) ek('hava', 'cloud-lightning', L('Fırtına bekleniyor', 'Storms expected'), L('Açık havadaki işini başka güne al.', 'Move outdoor plans to another day.'), ['rehber', c]);
      else if (w[1] >= 71 && w[1] <= 77 || w[1] === 85 || w[1] === 86) ek('hava', 'cloud-snow', L('Kar bekleniyor', 'Snow expected'), L('Yollar aksayabilir, saatini geniş tut.', 'Transport may be slow, so leave extra time.'), ['rehber', c]);
      else if (w[4] >= 60) ek('hava', 'cloud-rain', L(`Yağmur olasılığı %${w[4]}`, `${w[4]}% chance of rain`), L('Şemsiye al, kapalı yerleri öne koy.', 'Take an umbrella and do indoor places first.'), ['rehber', c]);
      else if (w[2] >= 34) ek('hava', 'sun', L(`En yüksek ${Math.round(w[2])} derece`, `Up to ${Math.round(w[2])} degrees`), L('Öğle saatini gölgede geçir.', 'Stay in the shade around noon.'), ['rehber', c]);
    }
    // Uzun süren etkinlik her günü doldurmasın: yalnız gezide başladığı ilk gün
    for (const e of Secim.senlikDenk({ ...x, z: x.z || x.a })) if (e.a <= g && e.z >= g && (arasi(e.a, e.z) < 4 || g === (e.a > x.a ? e.a : x.a))) ek('senlik', 'party-popper', L(...e.ad), L(`${e.yer[0]}. Kalabalık olur, yerini önceden ayır.`, `${e.yer[1]}. It gets busy, so book ahead.`), ['senlik', c]);
    return o;
  }
  const benzer = (t, ad) => { const s = Y.sade(t); return String(ad).split('|').some(a => { const q = Y.sade(a.replace(/\s*\(.*\)|,.*$/g, '')); return q.length > 4 && (s.includes(q) || s.length > 4 && q.includes(s)); }); };
  const uyariSatir = (u, bas = '') => el('button', { className: 'gunuyari u-' + u.tur, onclick: () => Y.nav(...u.git) }, Ikon(u.simge), el('span', {}, el('b', { textContent: bas + u.kisa + '. ' }), u.neden));
  const havaGun = (x, g) => { const l = x.is.filter(i => i.lat != null), k = arasi(Y.bugun(), g), o = l.find(i => i.g === arasi(x.a, g) + 1) || l[0] || bk(x.c); return k < 0 || k > 6 || !o ? Promise.resolve(null) : havaAl(o).catch(() => null); };
  const biletSatir = (b, bas = '') => el('button', { className: 'gunbilet', onclick: () => Y.nav('belge', b.id) }, el('em', { textContent: bas + saatYaz(b.z) }), Ikon({ ucak: 'plane', tren: 'train-front', otel: 'bed-double' }[b.t] || 'ticket'), el('span', { textContent: b.ad }));
  // Gün başlığının altı: uyarılar burada, o günün biletleri saat sırasıyla hemen alttaki iş listesinde
  function gunAlt(x, n) {
    const k = el('div', { className: 'gunalt' }), g = x.a && n ? artir(x.a, n - 1) : ''; if (!g) return k;
    (async () => {
      const [T, belgeler] = await Promise.all([Arac.tatilAl().catch(() => null), belgeAl()]), yaz = hava => k.replaceChildren(...(g < Y.bugun() ? [] : gunUyari(x, g, { T, hava, belgeler })).slice(0, 3).map(u => uyariSatir(u)));
      yaz(null); const L_ = belgeler.filter(b => b.z?.slice(0, 10) === g).sort((a, b) => a.z.localeCompare(b.z)), kol = k.nextElementSibling;
      for (const b of L_) { const s = biletSatir(b), sonra = kol?.classList.contains('zaman') && [...kol.children].find(q => { const e = q.querySelector('em')?.textContent; return e && !q.matches('.gunbilet') && e > b.z.slice(11) || !e; }); if (kol?.classList.contains('zaman')) sonra ? sonra.before(s) : kol.append(s); else k.after(s); }
      yaz(await havaGun(x, g));
    })().catch(e => console.warn('uyari', e)); return k;
  }
  // Planda işi olmayan günler başlık almaz; o günlerin tatili, pazarı, şenliği ve bileti burada toplanır
  function bosGunler(x) {
    const k = el('div', { className: 'bosgunler' }); if (!x.a || !x.z || x.z < x.a) return k;
    (async () => {
      const [T, belgeler] = await Promise.all([Arac.tatilAl().catch(() => null), belgeAl()]), b = Y.bugun(), o = [], N = Math.min(60, arasi(x.a, x.z) + 1), kisa = g => gunYaz(g, { day: 'numeric', month: 'long', weekday: 'short' }) + ': ';
      for (let n = 1; n <= N; n++) { const g = artir(x.a, n - 1); if (g < b || x.is.some(i => i.g === n)) continue; for (const q of belgeler.filter(q => q.z?.slice(0, 10) === g)) o.push(biletSatir(q, kisa(g))); for (const u of gunUyari(x, g, { T })) o.push(uyariSatir(u, kisa(g))); }
      const s = satislar(x).filter(q => q[0] > b && !x.is.some(i => benzer(i.t, q[1].ad))).slice(0, 2).map(([g, e]) => uyariSatir({ tur: 'satis', simge: 'ticket', kisa: L(`${yerAdi(e)} bileti ${gunYaz(g, { day: 'numeric', month: 'long' })} günü satışa çıkıyor`, `${yerAdi(e)} tickets go on sale on ${gunYaz(g, { day: 'numeric', month: 'long' })}`), neden: L('Gezinin ilk günü için hesapladım.', 'Worked out for the first day of your trip.'), git: ['onbilet', x.c] }));
      const hep = [...o, ...s]; if (!hep.length) return; const az = hep.slice(0, 5), kalan = hep.slice(5); k.replaceChildren(el('h3', { textContent: L('Bunları da bil', 'Good to know') }), ...az, kalan.length ? btn(L(`${kalan.length} uyarı daha göster`, `Show ${kalan.length} more`), e => e.currentTarget.replaceWith(...kalan)) : '');
    })().catch(e => console.warn('uyari', e)); return k;
  }

  // ---- Çevrimdışı hazır mı? ----
  // İşlerin ve otelin çevresi: 10 km içindekiler tek harita sayılır, en çok üç yer
  function yerler(x) { const l = [...x.is, ...[Y.oku('otel', {})[x.c]].filter(Boolean).map(o => ({ ...o, t: o.ad || L('Otelim', 'My hotel') }))].filter(i => i.lat != null), o = []; for (const i of l) if (!o.some(q => Y.uzak(q, i) < 1e4)) o.push({ ad: i.t, lat: +(+i.lat).toFixed(4), lon: +(+i.lon).toFixed(4) }); if (!o.length && bk(x.c)) o.push({ ad: Y.ad(x.c), lat: +bk(x.c).lat.toFixed(4), lon: +bk(x.c).lon.toFixed(4), bas: 1 }); return o.slice(0, 3); }
  // 40 kayıtlık sıra dolunca geziye ait kayıtlar silinmesin (rehber.js sakla çağırır)
  function tut(l, n) { const G = Y ? Y.oku('gezisakla', {}) : {}, b = Y ? Y.bugun() : '', t = l.filter((q, i) => i && G[q.k] >= b); return [...l.slice(0, 1), ...t, ...l.slice(1).filter(q => !t.includes(q))].slice(0, Math.max(n, t.length + 1)); }
  const isaretle = (x, ...k) => { const G = Y.oku('gezisakla', {}), b = Y.bugun(); for (const i in G) if (G[i] < b) delete G[i]; for (const i of k) G[i] = x.z || x.a || artir(b, 30); kaydet('gezisakla', G); };
  const onbellek = async son => { if (!window.caches) return null; for (const a of await caches.keys()) { const c = await caches.open(a), k = (await c.keys()).find(q => new URL(q.url).pathname.endsWith(son)); if (k) return k.url; } return null; };
  const sesVar = async d => { if (!window.speechSynthesis) return false; let v = speechSynthesis.getVoices(); if (!v.length) v = await new Promise(ok => { const t = setTimeout(() => ok([]), 900); speechSynthesis.addEventListener('voiceschanged', () => { clearTimeout(t); ok(speechSynthesis.getVoices()); }, { once: true }); }); return v.some(q => q.localService && q.lang.toLowerCase().startsWith(d)); };
  // Her satır: ad, bak() → [durum, yazı], varsa hazirla() ya da git. durum: hazir, eksik, sen, sonra, yok
  function satirlar(x) {
    const c = x.c, S = [], yerli = !!window.Cihaz, sw = yerli || !!navigator.serviceWorker?.controller, Yl = yerler(x), eski = z => Math.floor((Date.now() - z) / 36e5), ek = (id, simge, ad, bak, o = {}) => S.push({ id, simge, ad, bak, ...o }), dosya = `/data/${Geo.by[c]?.s || c}.json`;
    ek('uyg', 'smartphone', L('Uygulama, acil numaralar, cümleler', 'App, emergency numbers, phrases'), async () => sw ? ['hazir', L('İnternetsiz açılır.', 'Opens offline.')] : ['eksik', L('Bu ekranı bir kez yenile, sonra internetsiz açılır.', 'Reload this screen once, then it opens offline.')]);
    ek('ulke', 'map', L('Ülke haritası', 'Country map'), async () => yerli || sw && await onbellek(dosya) ? ['hazir', L('Telefonda.', 'On your phone.')] : ['eksik', L('Henüz inmedi.', 'Not downloaded yet.')], yerli || !sw ? {} : { hazirla: async () => { await Geo.load(c); if (await onbellek(dosya)) return; const u = performance.getEntriesByType('resource').find(q => new URL(q.name).pathname.endsWith(dosya))?.name; if (u) await fetch(u); } });
    ek('kur', 'coins', L('Para kuru', 'Exchange rates'), async () => { const s = Y.sakli('kur'); return !s ? ['eksik', L('Kur henüz inmedi.', 'No rates yet.')] : eski(s.z) < 24 ? ['hazir', L('Bugünkü kur telefonda.', 'Today\'s rates are saved.')] : ['eksik', L(`Kur ${Y.tarih(s.z)} tarihli.`, `Rates are from ${Y.tarih(s.z)}.`)]; }, { hazirla: async () => { await Y.kurlar(); isaretle(x, 'kur'); } });
    const yakin = !x.a || arasi(Y.bugun(), x.a) <= 6;
    ek('hava', 'cloud-sun', L('Hava durumu', 'Weather'), async () => { if (!yakin) return ['sonra', L('Tahmin yedi günlük. Yola bir hafta kala yeniden bak.', 'Forecasts cover seven days. Check again a week before you go.')]; const s = Yl.map(o => Y.sakli(havaAd(o))); return s.length && s.every(q => q && eski(q.z) < 24) ? ['hazir', L('Yedi günlük tahmin telefonda.', 'The seven-day forecast is saved.')] : ['eksik', L('Tahmin inmedi ya da eskidi.', 'Not saved, or out of date.')]; }, yakin ? { hazirla: async () => { for (const o of Yl) { await havaAl(o); isaretle(x, havaAd(o)); } } } : {});
    ek('gez', 'landmark', L('Gezilecek yerler', 'Places to see'), async () => { const k = await Promise.all(Yl.map(o => Y.gezBolge(c, o).catch(() => null))), a = k.filter(Boolean); return a.length && a.every(f => Y.sakli(`gez-${c}-${f.id}`)) ? ['hazir', L(`${[...new Set(a.map(f => f.n))].join(', ')} listesi telefonda.`, `The list for ${[...new Set(a.map(f => f.n))].join(', ')} is saved.`)] : ['eksik', L('Liste henüz inmedi.', 'The list is not saved yet.')]; }, { hazirla: async () => { let n = 0; for (const o of Yl) { const f = await Y.gezBolge(c, o); if (!f) continue; await birlik('gez' + f.id, () => Y.gezAl(c, f)); isaretle(x, `gez-${c}-${f.id}`); n++; } if (!n) throw Error('bölge'); } });
    const indi = o => Y.oku('harita', []).some(h => Y.uzak(h, o) < h.r * 1000), swVar = !yerli && window.caches && navigator.serviceWorker;
    ek('sokak', 'map', L('Sokak haritası', 'Street map'), async () => { if (!swVar) return ['yok', L('Bu telefonda harita indirme henüz çalışmıyor.', 'Map downloads do not work on this phone yet.')]; const e = Yl.filter(o => !indi(o)); return !e.length && await caches.has('harita-indir') ? ['hazir', L('Gideceğin yerlerin haritası telefonda.', 'The map of where you are going is saved.')] : ['eksik', L(`${e.map(o => o.bas ? L('Başkent', 'Capital') : o.ad).join(', ')} çevresi inmedi. Harita başına en çok 50 MB, kablosuz ağda indir.`, `Not saved around ${e.map(o => o.bas ? 'the capital' : o.ad).join(', ')}. Up to 50 MB per map, so use Wi-Fi.`)]; }, swVar ? { harita: async say => { const l = Yl.filter(o => !indi(o)); for (const [i, o] of l.entries()) { const y = { ad: o.bas ? L(`${Y.ad(c)}, başkent`, `${Y.ad(c)}, capital`) : o.ad, lat: o.lat, lon: o.lon, r: 10 }, s = await Arac.haritaIndir(y, (a, b) => say((i + a) / l.length, b)); kaydet('harita', [...Y.oku('harita', []).filter(q => q.ad !== y.ad || q.r !== y.r), { ...y, ...s, z: Date.now() }]); } } } : {});
    ek('otel', 'bed-double', L('Otelinin adresi', 'Your hotel address'), async () => { const o = Y.oku('otel', {})[c]; return o?.adres || o?.ad ? ['hazir', o.ad || o.adres] : ['sen', L('Adresi yaz, şoföre gösterirsin.', 'Add it so you can show it to a driver.')]; }, { git: ['otelim', c], dugme: L('Adresi yaz', 'Add address') });
    ek('bilet', 'ticket', L('Biletin', 'Your ticket'), async () => { const l = (await belgeAl()).filter(b => !['pasaport', 'sigorta'].includes(b.t) && (!x.a || b.z && b.z.slice(0, 10) >= artir(x.a, -1) && b.z.slice(0, 10) <= artir(x.z || x.a, 1))); return !l.length ? ['sen', L('Bu gezinin tarihlerinde bilet yok.', 'There is no ticket for these dates.')] : l.some(b => b.f) ? ['hazir', l.map(b => b.ad).join(', ')] : ['sen', L('Biletin yazılı ama fotoğrafı ya da PDF\'i ekli değil.', 'Your ticket is listed, but no photo or PDF is attached.')]; }, { git: ['belge'], dugme: L('Belgelere git', 'Go to documents') });
    ek('sigorta', 'shield-check', L('Sigortanın telefonu', 'Your insurer\'s number'), async () => Y.oku('yardim', {}).sig ? ['hazir', Y.oku('yardim', {}).sig] : ['sen', L('Yardım kartına yaz, o an aramazsın.', 'Put it on your help card so you need not search for it.')], { git: ['dert', c], dugme: L('Karta yaz', 'Add to card') });
    const dil = Y.diller(c).find(d => Kalip.d[d] && d !== DIL); if (dil) ek('ses', 'message-circle', L(`${Y.nesne('language', dil)} sesi`, `${Y.nesne('language', dil)} voice`), async () => yerli ? ['sen', L('Uçak kipinde bir cümleye dokunup dene.', 'Turn on flight mode and tap a phrase to test it.')] : await sesVar(dil) ? ['hazir', L('Cümleler internetsiz de okunur.', 'Phrases are read aloud offline too.')] : ['sen', L('Telefonunda internetsiz ses bulamadım. Cümleyi ekranda büyük gösterebilirsin.', 'I found no offline voice. You can still show phrases in large text.')], { git: ['konus', c], dugme: L('Cümleleri aç', 'Open phrases') });
    return S;
  }
  const DURUM = { hazir: ['check', L_('Hazır', 'Ready')], eksik: ['download', L_('Eksik', 'Missing')], sen: ['flag', L_('Senin işin', 'Your turn')], sonra: ['clock', L_('Zamanı var', 'Later')], yok: ['info', L_('Burada yok', 'Not here')] };
  function L_(a, b) { return () => L(a, b); }
  function cevrimhazir(id) {
    const bas = L('İnternetsiz hazır mıyım?', 'Ready to go offline?'), pl = Y.planlar(), x = pl.find(y => y.id === id) || Geo.by[id] && { id: '', c: id, ad: Y.ad(id), a: '', z: '', is: [] } || !id && evre({ planlar: pl }).x;
    if (!x) return [bas, [p(L('Hangi ülkeye gidiyorsun?', 'Which country are you going to?')), el('select', { className: 'field', ariaLabel: L('Ülke', 'Country'), onchange: e => e.target.value && Y.nav('cevrimhazir', e.target.value) }, el('option', { value: '', textContent: L('Ülke seç', 'Choose a country') }), ...Y.ulkeler().map(q => el('option', { value: q.c, textContent: q.n })))]];
    const S = satirlar(x), ozet = el('div', { className: 'hava toplam hazirozet' }), durum = p('', 'uyar'), ul = el('ul', { className: 'hazirlar' }), sonuc = {}; ozet.setAttribute('role', 'status'); durum.setAttribute('role', 'status'); let is = 0;
    const hep = btn(L('Hepsini hazırla', 'Get everything ready'), async () => {
      if (is) return; is = 1; hep.disabled = true; let kotu = 0; const l = S.filter(s => s.hazirla && sonuc[s.id]?.[0] === 'eksik');
      for (const [i, s] of l.entries()) { durum.textContent = L(`${s.ad} hazırlanıyor (${i + 1} / ${l.length})`, `Getting ${s.ad} ready (${i + 1} of ${l.length})`); s.hata = ''; try { await s.hazirla(); } catch (e) { console.warn('hazirla', s.id, e); kotu++; s.hata = L('Şimdi alınamadı, biraz sonra yeniden dene.', 'Could not get this now. Try again in a little while.'); } await bak(s); }
      is = 0; durum.textContent = kotu ? L(`${kotu} şey alınamadı, ötekiler hazır.`, `${kotu} could not be saved. The rest is ready.`) : ''; ozetle();
    }, 'main');
    const satir = s => {
      const [d, t] = sonuc[s.id] || ['', L('Bakılıyor…', 'Checking…')], D = DURUM[d], k = el('div', { className: 'bugundugme' });
      if (d === 'sen' && s.git) k.append(el('button', { className: 'mini', textContent: s.dugme, onclick: () => Y.nav(...s.git) }));
      if (d === 'eksik' && s.harita) { const b = el('button', { className: 'mini', textContent: L('Haritayı indir', 'Download the map'), disabled: !navigator.onLine, onclick: async () => { if (is) return; is = 1; b.disabled = hep.disabled = true; s.hata = ''; try { navigator.storage?.persist?.(); await s.harita((o, by) => { b.textContent = L(`İniyor: %${Math.floor(o * 100)}, ${Math.round(by / 1e6)} MB`, `Downloading: ${Math.floor(o * 100)}%, ${Math.round(by / 1e6)} MB`); }); } catch (e) { s.hata = e.message === 'buyuk' ? L('Alan 50 MB sınırını aştı. "İnternetsiz harita" ekranından daha küçük seç.', 'The area is over 50 MB. Choose a smaller one on the Offline map screen.') : L('İnemedi. Yeniden dene, inenler kaybolmaz.', 'Download failed. Try again; what was saved is kept.'); } is = 0; await bak(s); ozetle(); } }); k.append(b); }
      s.el.className = d; s.el.replaceChildren(Ikon(s.simge), el('div', {}, el('b', { textContent: s.ad }), p(s.hata && d !== 'hazir' ? s.hata : t), k.children.length ? k : ''), D ? el('em', {}, Ikon(D[0]), D[1]()) : '');
    };
    const bak = async s => { try { sonuc[s.id] = await s.bak(); } catch (e) { console.warn(s.id, e); sonuc[s.id] = ['sen', L('Denetleyemedim.', 'Could not check this.')]; } satir(s); };
    const ozetle = () => {
      const n = d => S.filter(s => sonuc[s.id]?.[0] === d).length, e = n('eksik'), y = n('sen'), al = S.filter(s => s.hazirla && sonuc[s.id]?.[0] === 'eksik').length;
      ozet.replaceChildren(el('small', { textContent: x.ad }), el('b', { className: 'buyuk', textContent: !e && !y ? L('Hazırsın', 'You are ready') : e ? L(`${e} eksik var`, `${e} missing`) : L(`Sana ${y} iş kaldı`, `${y} left for you`) }), p(!e && !y ? L('İnternet olmadan da çalışır.', 'This works without internet.') : L(`${n('hazir')} şey hazır.`, `${n('hazir')} ready.`) + (e && y ? L(` ${y} iş de senin elinde.`, ` ${y} more only you can do.`) : '')));
      hep.hidden = !al; hep.disabled = !navigator.onLine; if (!navigator.onLine && e) durum.textContent = L('Şu an internet yok. Bağlanınca bu ekranı yeniden aç.', 'You are offline now. Open this screen again when you are connected.');
      if (!e && x.id && !gecenler(x).cev) { const h = Y.oku('bugunum', {}); (h[x.id] ||= {}).cev = L('İnternetsiz kalmaya hazırlan', 'Get ready to be offline'); Y.yaz('bugunum', h); }
    };
    for (const s of S) { s.el = el('li'); satir(s); ul.append(s.el); } hep.hidden = true; Promise.all(S.map(bak)).then(ozetle);
    return [bas, [ozet, hep, durum, ul, p(L('Yol tarifi, arama ve çeviri internet ister. iPhone\'da uygulamayı ana ekrana ekle, yoksa Safari uzun süre açılmayan sitenin verisini siler.', 'Directions, search and translation need a connection. On iPhone add the app to your Home Screen, or Safari may delete its data if you do not open it for a while.'), 'dip')]];
  }

  // ---- Dönüş günü: uçaktan geriye sayım ----
  function donusgunu(id) {
    const bas = L('Dönüş günü', 'Going-home day'), x = Y.planlar().find(y => y.id === id); if (!x) return [bas, Y.yok(L('Bu plan silinmiş.', 'This plan was deleted.'))];
    if (!x.z) return [bas, [p(L('Önce dönüş tarihini seç.', 'Choose your return date first.')), btn(L('Planı aç', 'Open the plan'), () => Y.nav('plan', id), 'main')]];
    const kutu = el('div', {}, p(L('Açılıyor…', 'Opening…'))), c = x.c, dis = c !== Y.yurt(), sec = (l, v, f) => { const s = el('select', { className: 'field', onchange: e => f(e.target.value) }, ...l.map(([k, t]) => el('option', { value: k, textContent: t }))); s.value = v; return s; }, al = (t, e) => el('label', { textContent: t }, e), S = { yol: 60, vergi: 0, ...x.don };
    const yen = f => { f(S); Y.planDegis(id, y => { y.don = S; }); ciz(); }; let B = [];
    const vergiVar = dis && Kural.V[c] && Kural.uygun(c, Y.yurt());
    function ciz() {
      const b = B.filter(q => YOLCU(q) && q.z?.slice(0, 10) === x.z).sort((a, q) => q.z.localeCompare(a.z)).at(-1), z = b?.z || S.s && `${x.z}T${S.s}`, out = [], ucak = !b || b.t === 'ucak', pay = ucak ? b?.ic || !dis ? 120 : 180 : 30;
      if (b) out.push(el('button', { className: 'yaklasan', onclick: () => Y.nav('belge', b.id) }, Ikon(b.t === 'ucak' ? 'plane' : 'train-front'), el('span', {}, el('b', { textContent: b.ad }), el('i', { textContent: `${gunYaz(x.z)}, ${saatYaz(b.z)}` })))); else out.push(p(L(`${gunYaz(x.z)}. Dönüş biletin kayıtlı değil, kalkış saatini yaz.`, `${gunYaz(x.z)}. Your return ticket is not saved, so enter the departure time.`)), al(L('Uçağın kaçta kalkıyor?', 'When does your flight leave?'), el('input', { type: 'time', className: 'field', value: S.s || '', onchange: e => yen(s => { s.s = e.target.value; }) })));
      if (z) {
        const orda = Ek.once(z, pay + +S.vergi), cik = Ek.once(orda, +S.yol), dl = saatDilimi(c), t = dl ? orada(new Date(), dl) : yerel(new Date()), kala = dk(cik) - dk(t), sat = (a, s) => el('div', { className: 'sat' }, el('small', { textContent: a }), el('b', { textContent: (s.slice(0, 10) !== x.z ? gunYaz(s.slice(0, 10), { weekday: 'long' }) + ' ' : '') + saatYaz(s) }));
        out.push(el('div', { className: 'hava toplam', role: 'status' }, el('small', { textContent: L('Otelden çıkış', 'Leave the hotel') }), el('b', { className: 'buyuk', textContent: saatYaz(cik) }), p(kala > 1440 ? L(`${gunYaz(cik.slice(0, 10))} günü.`, `On ${gunYaz(cik.slice(0, 10))}.`) : kala > 0 ? L(`${sureYaz(kala)} var.`, `In ${sureYaz(kala)}.`) : dk(z) > dk(t) ? L('Bu saat geçti, hemen yola çık.', 'That time has passed. Leave now.') : L('Kalkış saati geçti.', 'The departure time has passed.'))),
          el('div', { className: 'row esit' }, al(L('Yol ne kadar sürer?', 'How long is the ride?'), sec([[20, L('20 dakika', '20 minutes')], [30, L('30 dakika', '30 minutes')], [45, L('45 dakika', '45 minutes')], [60, L('1 saat', '1 hour')], [90, L('1,5 saat', '1.5 hours')], [120, L('2 saat', '2 hours')], [180, L('3 saat', '3 hours')]], S.yol, v => yen(s => { s.yol = +v; }))), vergiVar ? al(L('Vergi iadesine zaman', 'Time for the tax refund'), sec([[0, L('Yapmayacağım', 'Not doing it')], [30, L('30 dakika', '30 minutes')], [60, L('1 saat', '1 hour')]], S.vergi, v => yen(s => { s.vergi = +v; }))) : ''),
          el('div', { className: 'sats donussaat' }, sat(ucak ? L('Havalimanında ol', 'Be at the airport') : L('İstasyonda ol', 'Be at the station'), orda), sat(L('Kalkış', 'Departure'), z)),
          p(ucak ? L('Havalimanı süresi Türk Hava Yolları\'nın genel süresidir, biletine bak. Yol süresini sen seçtin, trafiği hesaba kat.', 'The airport time is Turkish Airlines\' general time, so check your ticket. You chose the travel time, so allow for traffic.') : L('İstasyon için 30 dakika saydım. Yol süresini sen seçtin.', 'I allowed 30 minutes at the station. You chose the travel time.'), 'dip'));
      }
      const ok = S.ok || {}, is = [['oda', L('Odayı boşalt, çıkış saatini otele sor', 'Check out; ask the hotel by when')], ['kasa', L('Kasaya, prize ve banyoya bak', 'Check the safe, the sockets and the bathroom')], ['pas', L('Pasaport ve bilet elinde olsun', 'Keep your passport and ticket at hand')], vergiVar && ['vergi', L('Vergi iadesini bavulu vermeden yap', 'Do the tax refund before you check your bag'), ['vergi', c]], dis && Y.bilgi(c)?.p[0] !== Y.birim() && ['para', L('Kalan nakdi ve bozuk parayı harca', 'Spend your leftover cash and coins')], dis && Y.yurt() === 'TR' && ['gumruk', L('Türkiye\'ye getirme sınırına bak', 'Check the limits for bringing goods into Türkiye'), ['donus', c]], !b && ['bilet', L('Dönüş biletini kaydet', 'Save your return ticket'), ['belge', 'yeni']]].filter(Boolean);
      out.push(h2(L('Çıkmadan önce', 'Before you leave')), ...is.map(([k, t, g]) => el('div', { className: 'is kisa' + (ok[k] ? ' ok' : '') }, el('label', {}, el('input', { type: 'checkbox', checked: !!ok[k], onchange: () => yen(s => { s.ok = { ...ok, [k]: ok[k] ? 0 : 1 }; }) }), el('span', { textContent: t })), g ? el('button', { className: 'mini', textContent: L('Aç', 'Open'), ariaLabel: `${t}: ${L('aç', 'open')}`, onclick: () => Y.nav(...g) }) : '')));
      if (dis) out.push(btn('🛏️ ' + L('Otelimi göster', 'Show my hotel'), () => Y.nav('otelim', c))); kutu.replaceChildren(...out);
    }
    belgeAl().then(l => { B = l; ciz(); }); return [bas, [kutu]];
  }

  // Plan ekranının altı
  const planDugme = x => x.a && x.z && x.z >= Y.bugun() ? el('div', { className: 'two planhazir' }, btn('📥 ' + L('İnternetsiz hazır mıyım?', 'Ready to go offline?'), () => Y.nav('cevrimhazir', x.id)), btn('🕘 ' + L('Dönüş günü', 'Going-home day'), () => Y.nav('donusgunu', x.id))) : '';

  // ---- Resmî uyarı, canlı: GOV.UK içerik API'si. Yalnız dört alan saklanır; metin çevrilmez ----
  const DUZEY = { avoid_all_travel_to_whole_country: L_('Ülkenin tamamına hiç gidilmemesini istiyor.', 'Advises against all travel to the whole country.'), avoid_all_but_essential_travel_to_whole_country: L_('Zorunlu değilse ülkenin hiçbir yerine gidilmemesini istiyor.', 'Advises against all but essential travel to the whole country.'), avoid_all_travel_to_parts: L_('Bazı bölgelere hiç gidilmemesini istiyor.', 'Advises against all travel to parts of the country.'), avoid_all_but_essential_travel_to_parts: L_('Zorunlu değilse bazı bölgelere gidilmemesini istiyor.', 'Advises against all but essential travel to parts of the country.') };
  const resmiAl = (c, g) => birlik('gov-' + c, () => Y.al('gov-' + c, 12, async () => { const r = await Y.getir('https://www.gov.uk/api/content/foreign-travel-advice/' + g, {}, 20000), d = r.details || {}; if (!r.public_updated_at) throw Error('biçim'); return { d: Array.isArray(d.alert_status) ? d.alert_status.map(String) : [], n: String(d.change_description || '').trim().slice(0, 600), t: r.public_updated_at, b: d.reviewed_at || '' }; }));
  function resmi(c, tam) {
    const g = SaglikVeri.l[c]?.g || Kural.K[c]?.g, w = Kural.K[c]?.w, k = el('div', { className: 'resmi' }), dGov = t => Y.dis(t, 'https://www.gov.uk/foreign-travel-advice/' + g, 'mini'); if (!g || c === 'GB') return '';
    // Ülkede elle okunmuş bir uyarı varsa tek satır olur: başlıkta o yazar, açılınca canlı sayfanın tarihi ve son değişikliği gelir
    const satir = (i, b, s, ic) => el('details', { className: 'acilir', open: !!k.querySelector('details[open]') }, el('summary', {}, Ikon(i), el('span', {}, el('b', { textContent: b }), el('small', { textContent: s }))), ...ic), OKU = L('Gitmeden önce oku', 'Read before you go'), kurallar = el('button', { className: 'mini', textContent: L('Ülkenin kuralları', 'Rules in this country'), onclick: () => Y.nav('kural', c) });
    if (w) { k.classList.add('var'); k.append(tam ? dGov(L('Uyarının güncel hâli (GOV.UK)', 'Latest version of this warning (GOV.UK)')) : satir('triangle-alert', OKU, L(...w), [el('div', { className: 'bugundugme' }, dGov(L('Uyarının güncel hâli (GOV.UK)', 'Latest version of this warning (GOV.UK)')), kurallar)])); }
    const uzun = z => new Date(z).toLocaleDateString(YEREL, { day: 'numeric', month: 'long', year: 'numeric' });
    resmiAl(c, g).then(({ v, z, eski }) => {
      const duzey = v.d.length ? [...new Set(v.d.map(q => DUZEY[q]?.() || L('Bu ülke için bir uyarı var, sayfasını oku.', 'There is a warning for this country. Read the page.')))] : [L('Gidilmemesini istediği bir bölge yazmıyor. Bu, risk yok demek değildir.', 'It does not advise against travel to any area. That does not mean there is no risk.')];
      const ic = [...duzey.map(q => p(q, v.d.length ? 'uyar' : '')), v.n ? el('p', { className: 'resmison' }, L('Son değişiklik, özgün metniyle:', 'Latest change:')) : '', v.n ? el('blockquote', { lang: 'en', textContent: v.n }) : '', p(L('Bu sayfa İngiltere vatandaşları için, İngilizce yazılır. Vize ve giriş kuralları sana uymayabilir.', 'This page is written for British citizens. Visa and entry rules may differ for you.')), el('div', { className: 'bugundugme' }, dGov(w ? L('Uyarının güncel hâli (GOV.UK)', 'Latest version of this warning (GOV.UK)') : L('Özgün sayfa (GOV.UK)', 'Full page (GOV.UK)')), w && !tam ? kurallar : '', Y.yurt() === 'TR' && c !== 'TR' ? Y.dis(L('Dışişleri seyahat duyuruları', 'Turkish Foreign Ministry notices'), 'https://www.mfa.gov.tr/sub.tr.mfa?b3026181-6b8f-4fc6-9327-a5113446ce95=', 'mini') : ''), p((eski ? L(`İnternet yok, ${Y.tarih(z)} günü alınan bilgi. `, `Offline. Saved on ${Y.tarih(z)}. `) : '') + L('Kaynak: GOV.UK, Open Government Licence v3.0.', 'Source: GOV.UK, Open Government Licence v3.0.'), 'dip')], ad = L('İngiltere Dışişleri uyarısı', 'UK Foreign Office advice'), gun = L(`${uzun(v.t)} günü güncellendi`, `Updated on ${uzun(v.t)}`);
      k.classList.toggle('var', !!w || !!v.d.length); k.replaceChildren(...tam ? [w ? '' : h2(ad), p(w ? L(`İngiltere Dışişleri sayfası, ${gun}`, `UK Foreign Office page, ${gun[0].toLowerCase() + gun.slice(1)}`) : gun, 'resmigun'), ...ic] : [w ? satir('triangle-alert', OKU, L(...w), [p(L(`İngiltere Dışişleri sayfası, ${gun}`, `UK Foreign Office page, ${gun[0].toLowerCase() + gun.slice(1)}`), 'resmigun'), ...ic]) : satir(v.d.length ? 'triangle-alert' : 'info', ad, gun, ic)]);
    }, () => { if (tam && !w) k.replaceChildren(p(L('GOV.UK\'nin güncel uyarısına şu an ulaşılamadı.', 'Could not reach the latest GOV.UK advice right now.'), 'dip')); }); return k;
  }

  return { kur: y => { Y = y; }, evre, oneri, gunUyari, kart, gunAlt, bosGunler, tut, resmi, planDugme, KARE: () => [['📥', L('İnternetsiz hazır mıyım?', 'Ready to go offline?'), 'cevrimhazir']], ekran: { simdi, cevrimhazir, donusgunu } };
})();
