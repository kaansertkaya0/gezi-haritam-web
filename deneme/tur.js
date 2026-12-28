// Turlarım: tur almadan sorulacaklar, turun gerçek fiyatı ve tur günü kartı. Üçü tek kaydı kullanır.
// rehber.js Turum.kur({...}) ile yardımcı işlevlerini verir.
const Turum = (() => {
  let Y; // rehber.js'ten gelenler
  const el = (...a) => Y.el(...a), p = (...a) => Y.p(...a), h2 = t => Y.h2(t), btn = (...a) => Y.btn(...a), nav = (...a) => Y.nav(...a);

  // [kısa ad, Türkçe soru, İngilizce soru]
  const SORU = {
    fiyat: ['Ek ücret', 'Fiyata neler dahil? Tur sırasında ayrıca ödeyeceğim her şeyi (giriş ücreti, yemek, vergi, bahşiş) tutarıyla yazar mısınız?', 'What exactly is included in the price? Please list everything I will have to pay on top (entrance fees, meals, taxes, tips), with amounts.'],
    durak: ['Mağaza durağı', 'Programda alışveriş ya da satış yapılan bir durak var mı? Varsa kaç dakika sürüyor?', 'Does the tour stop at any shops or sales presentations? If so, for how long?'],
    iptal: ['İptal ve iade', 'Ben iptal edersem hangi güne kadar paramın tamamını alırım? Siz iptal ederseniz iade kaç günde yapılır?', 'Until when can I cancel for a full refund? If you cancel, how soon will I be refunded?'],
    hava: ['Kötü hava', 'Hava kötü olursa ne oluyor: tarih mi değişiyor, para iadesi mi yapılıyor? Kararı ne zaman haber veriyorsunuz?', 'What happens in bad weather: a new date or a full refund? When will you let me know?'],
    grup: ['Grup', 'Grupta en çok kaç kişi olacak? Yeterli kişi çıkmazsa tur iptal olur mu?', 'What is the maximum group size? Will the tour be cancelled if too few people book?'],
    dil: ['Rehber dili', 'Rehber hangi dilde anlatıyor? Türkçe anlatım ya da ses kaydı var mı?', 'What language does the guide speak? Is a Turkish guide or audio guide available?'],
    bul: ['Buluşma yeri', 'Buluşma yerinin tam adresini, saatini ve o gün arayabileceğim telefon numarasını yazar mısınız?', 'Please send the exact meeting point, the time, and a phone number I can call on the day.'],
    arac: ['Araç ve koltuk', 'Hangi araçla gidiliyor, klima çalışıyor mu? Koltuk numaram önceden belli olacak mı?', 'What vehicle is used, and is it air-conditioned? Will I have an assigned seat?'],
    prog: ['Duraklar', 'Her durakta kaç dakika kalınıyor? Yolda toplam kaç saat geçiyor?', 'How long do we spend at each stop, and how many hours are spent travelling in total?'],
    mola: ['Molalar', 'Tuvalet molası ne sıklıkla veriliyor? İsteyene namaz molası var mı?', 'How often are there toilet breaks? Is there time to pray for those who wish to?'],
    otel: ['Otel', 'Kalınacak otelin adını ve konumunu yazar mısınız? Değişirse ücretsiz vazgeçebilir miyim?', 'Please tell me the name and location of the hotel. If it changes, can I cancel for free?'],
    yemek: ['Yemek', 'Hangi öğünler dahil? Domuz eti ve alkol içermeyen ya da vejetaryen seçenek var mı?', 'Which meals are included? Are there options without pork and alcohol, or vegetarian options?'],
    yuru: ['Yürüme', 'Toplam ne kadar yürünüyor? Merdiven ya da yokuş var mı, yaşlı biri rahat gezer mi?', 'How much walking is involved? Are there stairs or steep hills, and is it suitable for an older person?'],
    guv: ['Güvenlik', 'Can yeleği, kask gibi güvenlik malzemesi veriliyor mu? Turda sigorta var mı?', 'Is safety equipment such as life jackets or helmets provided? Is insurance included?'],
    kosul: ['Kimler katılamaz', 'Yaş, kilo, sağlık, yüzme ya da ehliyet şartı var mı?', 'Are there any age, weight, health, swimming or driving licence requirements?'],
    esya: ['Ne getireyim', 'Yanımda ne getirmeliyim, ne giymeliyim? Yerinde kiralanan bir şey var mı?', 'What should I bring and wear? Does anything have to be rented on site?'],
    don: ['Dönüş', 'En geç saat kaçta, nereye dönmüş oluruz?', 'What is the latest time we will be back, and where does the tour end?'],
    zor: ['Zorluk', 'Kaç kilometre yürünüyor, ne kadar tırmanış var ve en yüksek nokta kaç metre?', 'How many kilometres is the walk, how much climbing is there, and how high is the highest point?'],
    kapsam: ['Bilet neyi kapsıyor', 'Bu bilet tam olarak nerelere giriş sağlıyor? Ayrıca bilet almam gereken bölüm var mı?', 'What exactly does this ticket give access to? Are there sections that need a separate ticket?'],
    sira: ['Sıra bekleme', 'Bilet sıra beklemeden giriş sağlıyor mu, yoksa yalnız gişe sırasını mı atlatıyor?', 'Does the ticket skip the entrance queue, or only the ticket office queue?'],
    gecer: ['Geçerlilik', 'Bilet hangi gün ve saatte geçerli? Geç kalırsam ne olur?', 'On which day and at what time is the ticket valid? What happens if I am late?']
  };
  const TUR = [
    ['gun', '🚌', 'Günübirlik tur', 'fiyat durak arac prog mola iptal bul'],
    ['cok', '🛏️', 'Otelli tur', 'fiyat otel arac yemek durak iptal grup'],
    ['sehir', '🏛️', 'Şehir gezisi', 'fiyat dil grup yuru durak iptal bul'],
    ['su', '⛵', 'Tekne ve deniz', 'fiyat hava guv kosul esya don bul'],
    ['yeme', '🍽️', 'Yemek turu', 'fiyat yemek dil grup yuru iptal bul'],
    ['adr', '🏍️', 'ATV, safari, rafting', 'fiyat kosul guv hava esya grup bul'],
    ['yuru', '🥾', 'Doğa yürüyüşü', 'fiyat zor esya hava kosul grup bul'],
    ['hava', '🪂', 'Balon ve paraşüt', 'fiyat kosul hava guv iptal don bul'],
    ['bilet', '🎫', 'Müze, gösteri bileti', 'fiyat kapsam sira gecer dil iptal bul']
  ];
  const KALEM = [['giris', 'Giriş ve müze biletleri'], ['yemek', 'Yemek ve içecek'], ['ulasim', 'Otelden alma ve ulaşım'], ['vize', 'Vize, vergi ve harç'], ['ekip', 'Ekipman kirası ve etkinlikler'], ['bahsis', 'Bahşiş'], ['oda', 'Tek kişilik oda farkı'], ['diger', 'Diğer']];
  const kalemler = x => KALEM.filter(k => k[0] !== 'oda' || x.tu === 'cok');
  const tur = x => TUR.find(t => t[0] === x.tu) || TUR[0], sorular = x => tur(x)[3].split(' ').map(k => [k, SORU[k]]);

  // ---- Kayıt ----
  const hepsi = () => Y.oku('tur', []), bul = id => hepsi().find(x => x.id === id);
  const kaydet = l => { const ok = Y.yaz('tur', l); if (!ok) { const n = document.getElementById('tkay'); if (n) n.textContent = 'Kaydedilemedi, telefonda yer kalmamış olabilir.'; } return ok; };
  // Ekranı yeniden çizmez: yazarken imleç başka kutuya geçince yazılan kaybolmasın
  const yaz = (x, f) => { f(x); const l = hepsi(), n = l.findIndex(y => y.id === x.id); if (n >= 0) { l[n] = x; kaydet(l); } };

  // ---- Saat: turun yapıldığı ülkenin saatiyle ----
  const dilim = x => { const b = Y.bilgi(x.c); return b?.z && !b.zc ? b.z : null; };
  const kayma = (ms, z) => { const o = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: z, year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric', hourCycle: 'h23' }).formatToParts(ms).map(q => [q.type, +q.value])); return Date.UTC(o.year, o.month - 1, o.day, o.hour, o.minute, o.second) - Math.floor(ms / 1000) * 1000; };
  const an = (x, g, s) => { if (!g || !s) return null; const z = dilim(x); if (!z) return new Date(g + 'T' + s).getTime(); const u = Date.parse(g + 'T' + s + 'Z'); let t = u - kayma(u, z); return u - kayma(t, z); };
  const ertesi = g => new Date(Date.parse(g + 'T00:00Z') + 864e5).toISOString().slice(0, 10);
  const basla = x => an(x, x.d, x.s), bitis = x => an(x, x.dz && x.dz >= x.d ? x.dz : x.d && x.s && x.don && x.don <= x.s ? ertesi(x.d) : x.d, x.don);
  const bugun = x => { const z = dilim(x); return new Date().toLocaleDateString('sv-SE', z ? { timeZone: z } : {}); };
  const sonGun = x => { const b = bitis(x); return b && x.don && x.s && x.don <= x.s && !(x.dz > x.d) ? ertesi(x.d) : x.dz && x.dz > x.d ? x.dz : x.d; };
  const bitti = x => !!x.d && (sonGun(x) < bugun(x) || (bitis(x) || Infinity) < Date.now() - 36e5);
  const gunAd = g => new Date(g + 'T12:00').toLocaleDateString(YEREL, { day: 'numeric', month: 'long', weekday: 'long' });
  const sure = ms => { const d = Math.max(1, Math.ceil(ms / 6e4)), g = Math.floor(d / 1440), s = Math.floor(d % 1440 / 60), k = d % 60; return [g && `${g} gün`, s && s + ' saat', !g && k && k + ' dakika'].filter(Boolean).join(' '); };

  // ---- 1. Tur almadan sor ----
  const cevapsiz = x => sorular(x).filter(([k]) => !x.so[k]?.trim());
  function mesaj(x, dil) {
    const l = cevapsiz(x), en = dil === 'en', ad = x.ad && x.ad !== tur(x)[2] ? x.ad : '', g = x.d && new Date(x.d + 'T12:00').toLocaleDateString(en ? 'en-GB' : 'tr', { day: 'numeric', month: 'long', year: 'numeric' });
    const bas = en ? `Hello, before I book ${ad ? `the tour "${ad}"` : 'this tour'}${g ? ` for ${g}` : ''}, I have a few questions:` : `Merhaba, ${ad ? `"${ad}" turunu` : 'turunuzu'}${g ? ` ${g} tarihi için` : ''} almadan önce birkaç sorum var:`;
    return [bas, '', ...l.map(([, s], i) => `${i + 1}. ${s[en ? 2 : 1]}`), '', en ? 'Could you please reply in writing? Thank you.' : 'Cevapları yazılı gönderirseniz sevinirim. Teşekkür ederim.'].join('\n');
  }
  async function kopyala(t) {
    try { await navigator.clipboard.writeText(t); return true; } catch { /* eski tarayıcı ya da izin yok */ }
    const a = el('textarea', { value: t, readOnly: true }); a.style.cssText = 'position:fixed;top:0;opacity:0'; document.body.append(a); a.select(); let ok = false; try { ok = document.execCommand('copy'); } catch { } a.remove(); return ok;
  }
  function sor(x) {
    const out = []; let dil = x.dil || (x.c === 'TR' && DIL === 'tr' ? 'tr' : 'en');
    const say = el('p', { className: 'durum' }), kop = el('button', { className: 'main' }), wa = Y.dis('📨 WhatsApp ile gönder', '#'), not = el('p', { className: 'dip' }), oniz = el('div', { className: 'mesaj' }), rozet = {}, L = el('div', { className: 'ikili' });
    not.setAttribute('role', 'status');
    const tazele = () => {
      const n = cevapsiz(x).length, m = mesaj(x, dil), top = sorular(x).length;
      say.textContent = n ? n === top ? `Parayı vermeden önce bu ${top} soruyu sor.` : `${top - n} cevap var, ${n} soru açık.` : 'Hepsinin cevabı var.';
      kop.disabled = !n; kop.replaceChildren(Ikon('copy'), n ? `${n} soruyu kopyala` : 'Sorulacak bir şey kalmadı');
      wa.href = 'https://wa.me/?text=' + encodeURIComponent(m); wa.hidden = !n; oniz.textContent = m; oniz.lang = dil; det.hidden = !n;
      for (const [k] of sorular(x)) { const v = x.so[k]?.trim(); rozet[k].textContent = v ? 'Cevap var' : x.sz ? 'Cevap bekleniyor' : 'Sorulmadı'; rozet[k].className = 'rozet' + (v ? ' var' : ''); }
      for (const b of L.children) b.setAttribute('aria-pressed', b.dataset.d === dil);
    };
    const det = el('details', { className: 'acilir' }, el('summary', { textContent: 'Gidecek mesajı gör' }), oniz);
    for (const [d, t] of [['tr', 'Türkçe'], ['en', 'İngilizce']]) { const b = el('button', { textContent: t, onclick: () => { dil = d; yaz(x, y => y.dil = d); tazele(); } }); b.dataset.d = d; L.append(b); } L.setAttribute('role', 'group'); L.setAttribute('aria-label', 'Mesajın dili');
    const soruldu = () => { if (!x.sz) yaz(x, y => y.sz = Date.now()); };
    kop.onclick = async () => { const ok = await kopyala(mesaj(x, dil)); if (ok) soruldu(); tazele(); if (!ok) det.open = true; not.textContent = ok ? 'Kopyalandı. Acenteye yapıştır; cevap gelince aşağıya yaz.' : 'Kopyalanamadı. Mesajı aşağıdan seçip kendin kopyala.'; };
    wa.onclick = () => { soruldu(); setTimeout(tazele); };
    out.push(say, L, kop, wa, not, det, h2('Gelen cevaplar'));
    const ul = el('ul', { className: 'soru' });
    for (const [k, s] of sorular(x)) {
      rozet[k] = el('em', {}); const a = el('textarea', { className: 'field', rows: 1, maxLength: 600, value: x.so[k] || '', placeholder: 'Gelen cevabı yaz', ariaLabel: s[0] + ' cevabı' });
      const boy = () => { a.style.height = 'auto'; a.style.height = Math.max(48, a.scrollHeight + 2) + 'px'; }; a.oninput = () => { boy(); yaz(x, y => y.so[k] = a.value); tazele(); }; if (x.so[k]) requestAnimationFrame(boy);
      ul.append(el('li', {}, el('div', {}, el('b', { textContent: s[0] }), rozet[k]), el('p', { textContent: s[DIL === 'en' ? 2 : 1] }), a));
    }
    out.push(ul, p('Cevabı telefonda değil, yazılı al. Uygulama bir turun iyi ya da kötü olduğuna karar vermez.', 'dip')); tazele(); return out;
  }

  // ---- 2. Turun gerçek fiyatı ----
  function hesap(x, r) {
    const pb = x.pb || 'TRY', tl = (m, b) => Y.cev(m, b, Y.birim(), r), o = { ana: tl(x.fi || 0, pb), ek: 0, sorulmadi: 0, tutarsiz: 0, kursuz: [] };
    if (o.ana == null) o.kursuz.push(pb);
    for (const [k] of kalemler(x)) { const i = x.k[k] || {}; if (!i.d) o.sorulmadi++; else if (i.d === 'ek') { if (!i.m) o.tutarsiz++; else { const t = tl(i.m, i.p || pb); t == null ? o.kursuz.push(i.p || pb) : o.ek += t; } } }
    return o;
  }
  function fiyat(x) {
    const out = [], ozet = el('div', { className: 'hava toplam' }), pbs = [...new Set([x.pb || 'TRY', Y.bilgi(x.c)?.p?.[0], Y.birim(), 'EUR', 'USD', ...Object.values(x.k).map(i => i.p)].filter(Boolean))];
    let kur = Y.sakli('kur')?.v || null;
    const secp = (v, f, ad) => { const s = el('select', { className: 'field', ariaLabel: ad, onchange: e => f(e.target.value) }, ...pbs.map(b => el('option', { value: b, textContent: b }))); s.value = v; return s; };
    const goster = n => n ? String(n).replace('.', ',') : '';
    const butce = el('div');
    const tazele = () => {
      const o = hesap(x, kur?.r), ki = x.ki || 1, acik = o.sorulmadi + o.tutarsiz, bir = (o.ana || 0) + o.ek, not = [o.sorulmadi && `${o.sorulmadi} kalem sorulmadı`, o.tutarsiz && `${o.tutarsiz} kalemin tutarı belli değil`].filter(Boolean).join(', ');
      const L = [];
      if (o.kursuz.length) L.push(p(`${[...new Set(o.kursuz)].join(', ')} kuru telefonda yok, toplam çıkarılamadı. İnternete bağlanınca hesaplanır.`));
      else if (!x.fi && !o.ek) L.push(p('İlandaki fiyatı yaz, gerisini birlikte toplayalım.'));
      else {
        L.push(el('small', { textContent: (ki > 1 ? `${ki} kişi için ` : '') + (acik ? 'en az' : 'gerçek fiyat') }), el('b', { className: 'buyuk', textContent: Y.say(bir * ki, Y.kisa(Y.birim())) }));
        if (ki > 1) L.push(p(`Kişi başı ${Y.say(bir, Y.kisa(Y.birim()))}`));
        if (o.ek) L.push(p(`Yanında ayrıca ${Y.say(o.ek * ki, Y.kisa(Y.birim()))} olsun.` + (o.ana ? ` İlan fiyatının üstüne %${Math.round(o.ek / o.ana * 100)} ekleniyor.` : ''), 'uyar'));
      }
      if (not) L.push(p(not + '. Gerçek tutar daha yüksek çıkabilir.'));
      ozet.replaceChildren(...L);
      const pl = Y.planlar().filter(q => Durak.gecer(q, x.c) && (!q.z || q.z >= bugun(x))), tam = !o.kursuz.length && bir > 0;
      butce.replaceChildren(...(tam && pl.length ? pl.slice(0, 3).map(q => { const var_ = q.h.find(h => h.tur === x.id), ayni = var_ && Math.abs(var_.m - bir * ki) < 1; return btn(ayni ? `✓ ${q.ad} bütçesinde` : var_ ? `${q.ad} bütçesindeki tutarı güncelle` : `${q.ad} bütçesine ekle`, () => { Y.planDegis(q.id, y => { y.h = y.h.filter(h => h.tur !== x.id); y.h.push({ t: x.ad, m: Math.round(bir * ki), p: Y.birim(), tur: x.id }); }); tazele(); }); }) : []));
    };
    const m = el('input', { className: 'field', inputMode: 'decimal', value: goster(x.fi), placeholder: 'Örneğin 45', oninput: e => { yaz(x, y => y.fi = Y.sayi(e.target.value)); tazele(); } });
    const ki = el('input', { className: 'field', type: 'number', inputMode: 'numeric', min: 1, max: 60, value: x.ki || 1, oninput: e => { yaz(x, y => y.ki = Math.min(60, Math.max(1, Math.round(+e.target.value) || 1))); tazele(); } });
    out.push(ozet, el('div', { className: 'row uclu' }, el('label', { textContent: 'İlandaki fiyat (kişi başı)' }, m), el('label', { textContent: 'Para' }, secp(x.pb || 'TRY', v => { yaz(x, y => { for (const i of Object.values(y.k)) if (i.d === 'ek' && !i.p) i.p = y.pb || 'TRY'; y.pb = v; }); tazele(); }, 'Para birimi')), el('label', { textContent: 'Kişi' }, ki)));
    out.push(h2('Fiyata ne dahil?'), p('Bilmediğini "Sorulmadı" bırak. Tutarları kişi başı yaz.'));
    const ul = el('ul', { className: 'soru' });
    for (const [k, t] of kalemler(x)) {
      const i = () => x.k[k] || {}, sat = el('div', { className: 'ekle tutar', hidden: i().d !== 'ek' }), ucl = el('div', { className: 'ikili' }); ucl.setAttribute('role', 'group'); ucl.setAttribute('aria-label', t);
      const mm = el('input', { className: 'field', inputMode: 'decimal', value: goster(i().m), placeholder: 'Kişi başı tutar', ariaLabel: t + ' tutarı', oninput: e => { yaz(x, y => (y.k[k] ||= {}).m = Y.sayi(e.target.value)); tazele(); } });
      const pp = secp(i().p || x.pb || 'TRY', v => { yaz(x, y => (y.k[k] ||= {}).p = v); tazele(); }, t + ' para birimi'); sat.append(mm, pp);
      const isaret = () => { for (const b of ucl.children) b.setAttribute('aria-pressed', (i().d || '') === b.dataset.d); };
      for (const [d, a] of [['', 'Sorulmadı'], ['dahil', 'Dahil'], ['ek', 'Ayrıca']]) { const b = el('button', { textContent: a, onclick: () => { yaz(x, y => { const z = y.k[k] ||= {}; z.d = d; if (d === 'ek') z.p ||= pp.value = y.pb || 'TRY'; }); sat.hidden = d !== 'ek'; isaret(); tazele(); if (d === 'ek' && !i().m) mm.focus({ preventScroll: true }); } }); b.dataset.d = d; ucl.append(b); }
      isaret(); ul.append(el('li', {}, el('div', {}, el('b', { textContent: t })), ucl, sat));
    }
    const kn = el('p', { className: 'dip' }), kurYaz = () => { kn.textContent = kur ? `${Y.tarih(kur.t)} kuru. Kartta ve döviz bürosunda kur biraz farklı olur. Kur: exchangerate-api.com` : 'Kur için internet gerekiyor.'; };
    out.push(ul, butce, kn); kurYaz(); tazele();
    Y.kurlar().then(({ v }) => { kur = v; kurYaz(); tazele(); }, () => {});
    return out;
  }

  // ---- 3. Bugünün kartı ----
  const telNo = t => String(t || '').replace(/[^\d+]/g, '');
  const kod = s => String(s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
  const utc = ms => new Date(ms).toISOString().replace(/[-:]|\.\d{3}/g, '');
  function katla(s) { const e = new TextEncoder(), o = []; let l = '', n = 0; for (const c of s) { const b = e.encode(c).length; if (n + b > 73) { o.push(l); l = ' '; n = 1; } l += c; n += b; } o.push(l); return o.join('\r\n'); }
  const ayrinti = x => [x.by && 'Buluşma: ' + x.by, x.reh && 'Rehber: ' + x.reh, x.tel && 'Telefon: ' + x.tel, x.pl && 'Araç: ' + x.pl, x.nt].filter(Boolean).join('\n');
  function ics(x) {
    const b = basla(x), s = Math.max(bitis(x) || 0, b + 36e5);
    return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Gezi Haritam//Tur//TR', 'BEGIN:VEVENT', `UID:tur-${x.id}@gezi-haritam`, 'DTSTAMP:' + utc(Date.now()), 'DTSTART:' + utc(b), 'DTEND:' + utc(s), 'SUMMARY:' + kod(x.ad), x.by && 'LOCATION:' + kod(x.by), ayrinti(x) && 'DESCRIPTION:' + kod(ayrinti(x)), ...['PT1H', 'PT12H'].flatMap(t => ['BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + kod(x.ad), 'TRIGGER:-' + t, 'END:VALARM']), 'END:VEVENT', 'END:VCALENDAR'].filter(Boolean).map(katla).join('\r\n') + '\r\n';
  }
  const gTakvim = x => { const b = basla(x), s = Math.max(bitis(x) || 0, b + 36e5); return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(x.ad)}&dates=${utc(b)}/${utc(s)}&location=${encodeURIComponent(x.by || '')}&details=${encodeURIComponent(ayrinti(x))}`; };
  let sayac;
  function geri(x) { // geri sayım
    const n = Date.now(), b = basla(x), s = bitis(x), g = bugun(x); if (!x.d) return ['', 'Tarih ve saati yaz, geri sayım başlasın.'];
    if (bitti(x)) return ['', 'Bu tur bitti.'];
    if (b && n < b) return [sure(b - n), 'sonra buluşma']; if (s && b && n < s) return [sure(s - n), 'sonra dönüş'];
    if (!b && x.d > g) return ['', gunAd(x.d)]; return ['', b && n >= b ? 'Tur başladı, iyi gezmeler.' : 'Tur bugün.'];
  }
  function kart(x) {
    const out = [], ip = el('div'), K = el('div', { className: 'tkart' }), dugme = el('div'), tak = el('div', { className: 'tam' }), harita = () => x.lat != null ? Y.yol(x, 'walking') : Y.harita([x.by, Y.ad(x.c)].filter(Boolean).join(', '));
    const ciz = () => {
      const [a, b] = geri(x), T = telNo(x.tel), sat = (k, v) => v ? el('div', { className: 'sat' }, el('small', { textContent: k }), el('b', { textContent: v })) : '';
      ip.replaceChildren(TurEk.iptal(x, x.ad, 'tur-' + x.id), TurEk.sinir(x)); K.replaceChildren(el('small', { textContent: x.d ? (x.d === bugun(x) ? 'Bugün, ' : '') + gunAd(x.d) : x.ad }), a ? el('p', { className: 'say' }, el('b', { textContent: a }), ' ' + b) : el('p', { className: 'say', textContent: b }),
        el('div', { className: 'saatler' }, x.s ? el('div', {}, el('small', { textContent: 'Buluşma' }), el('b', { textContent: x.s })) : '', x.don ? el('div', {}, el('small', { textContent: 'Dönüş' }), el('b', { textContent: x.don }), sonGun(x) !== x.d && x.d ? el('small', { textContent: gunAd(sonGun(x)) }) : '') : ''),
        sat('Buluşma yeri', x.by), sat('Rehber', x.reh), sat('Araç', x.pl), sat('Not', x.nt));
      dugme.replaceChildren(T.length > 2 ? el('a', { className: 'main ara', href: 'tel:' + T }, Ikon('phone'), x.reh ? 'Ara: ' + x.reh : 'Rehberi ara') : '', x.by || x.lat != null ? Y.dis('📍 Buluşma yerine yol tarifi', harita()) : '');
      const v = basla(x) && !bitti(x); tak.replaceChildren(...(v ? [btn('📅 Takvime ekle', () => { const u = URL.createObjectURL(new Blob([ics(x)], { type: 'text/calendar' })), a = el('a', { href: u, download: 'tur.ics' }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 6e4); }), Y.dis('Google Takvim\'e ekle', gTakvim(x)), p('Takvim 12 saat ve 1 saat önce haber verir. Google Takvim\'de hatırlatma kendi ayarına göre gelir. Uygulama kapalıyken alarm çalamaz.', 'dip')] : [p('Takvime eklemek için tarih ve buluşma saatini yaz.', 'dip')]));
    };
    const alan = (k, l, o = {}) => el('label', { textContent: l }, el('input', { className: 'field', value: x[k] || '', maxLength: 200, ...o, oninput: e => { const v = e.target.value; yaz(x, y => { y[k] = v; if (k === 'by') { delete y.lat; delete y.lon; } if (k === 'd' && y.dz && y.dz < v) y.dz = ''; }); if (k === 'by') yer.textContent = ''; ciz(); } }));
    const yer = el('p', { className: 'dip', textContent: x.lat != null ? 'Haritadaki yeri kayıtlı.' : '' }); yer.setAttribute('role', 'status');
    const isle = btn('📍 Şu an buluşma yerindeyim, kaydet', () => { yer.textContent = 'Konumun bulunuyor…'; Y.konum().then(o => { yaz(x, y => { y.lat = +o.lat.toFixed(5); y.lon = +o.lon.toFixed(5); }); yer.textContent = 'Haritadaki yeri kaydedildi.'; ciz(); }, () => { yer.textContent = 'Konumuna ulaşamadım. Konum iznini açıp yeniden dene.'; }); });
    const bos = !x.d && !x.s && !x.by, d = el('details', { className: 'acilir', open: bos }, el('summary', { textContent: bos ? 'Kartı doldur' : 'Bilgileri değiştir' }),
      el('div', { className: 'row' }, alan('d', 'Tur günü', { type: 'date' }), x.tu === 'cok' ? alan('dz', 'Dönüş günü', { type: 'date' }) : ''), el('div', { className: 'row' }, alan('s', 'Buluşma saati', { type: 'time' }), alan('don', 'Dönüş saati', { type: 'time' })),
      alan('by', 'Buluşma yeri', { placeholder: 'Örneğin otelin ana kapısı, adres' }), isle, yer, alan('tel', 'Rehberin ya da acentenin telefonu', { type: 'tel', placeholder: '+90 5…' }), el('div', { className: 'row' }, alan('reh', 'Rehberin adı'), alan('pl', 'Araç, plaka')), alan('nt', 'Not', { placeholder: 'Örneğin ikinci otobüs, koltuk 14' }), alan('ip', 'Ücretsiz iptal için son gün', { type: 'date' }), TurEk.sinirSor(x, v => { yaz(x, y => { y.si = v; }); ciz(); }));
    out.push(K, dugme, TurEk.bitince(x), ip, Planek.turDugme(x), TurEk.dinleDugme(x), d, bitti(x) ? '' : TurEk.canta(x), ...TurEk.fotolar(x), h2('Kartı paylaş'), ...TurEk.gonder(x), h2('Unutma'), tak, p((dilim(x) ? `Saatler ${Y.ad(x.c)} saatiyle.` : 'Saatler telefonunun saatiyle.') + ' Kart internetsiz de açılır. Yazdıkların yalnız bu telefonda durur.', 'dip')); ciz();
    clearInterval(sayac); sayac = setInterval(() => { if (!K.isConnected) return clearInterval(sayac); ciz(); }, 20000);
    return out;
  }

  // ---- Ekranlar ----
  const SEKME = [['sor', 'Sor', sor], ['fiyat', 'Fiyat', fiyat], ['kart', 'Kart', kart]];
  const yakinMi = x => !!x.d && !bitti(x) && Date.parse(x.d) - Date.parse(bugun(x)) <= 864e5;
  function ac(id, sk) {
    const x = bul(id); if (!x) { setTimeout(() => nav('turlar')); return ['Tur', []]; } x.so ||= {}; x.k ||= {};
    const s = SEKME.find(q => q[0] === sk) || SEKME.find(q => q[0] === (yakinMi(x) ? 'kart' : 'sor')), T = el('div', { className: 'ikili sekme' }, ...SEKME.map(([k, t]) => { const b = el('button', { textContent: t, onclick: () => k !== s[0] && nav('tur', id, k) }); b.setAttribute('aria-pressed', k === s[0]); return b; })); T.setAttribute('role', 'group'); T.setAttribute('aria-label', 'Tur bölümleri');
    const ad = el('input', { className: 'field', value: x.ad, maxLength: 80, oninput: e => { yaz(x, y => y.ad = e.target.value.trim() || tur(y)[2]); document.getElementById('title').textContent = x.ad; }, onchange: () => s[0] === 'sor' && Y.side() });
    const sl = btn('Bu turu sil', () => { if (sl.dataset.e) { kaydet(hepsi().filter(y => y.id !== id)); TurEk.temizle(id); return nav('turlar'); } sl.dataset.e = 1; sl.textContent = 'Emin misin? Evet, turu sil'; });
    const ac = el('input', { className: 'field', value: x.ac || '', maxLength: 80, placeholder: 'Turu satan şirket', oninput: e => yaz(x, y => { y.ac = e.target.value.trim(); }), onchange: () => Y.side() });
    return [x.ad, [T, el('div', { id: 'tkay', className: 'not' }), TurEk.gecmis(x), ...s[2](x), h2('Tur'), el('label', { textContent: 'Turun adı' }, ad), el('label', { textContent: 'Acentenin adı' }, ac), p(`${tur(x)[2]}, ${Y.ad(x.c)}`), sl]];
  }
  function yeni() {
    const pl = Y.planlar().find(q => !q.z || q.z >= new Date().toISOString().slice(0, 10)), s = el('select', { className: 'field' }, ...Y.ulkeler().map(u => el('option', { value: u.c, textContent: u.n }))); s.value = hepsi()[0]?.c || pl?.c || 'TR';
    return ['Yeni tur', [el('label', { textContent: 'Tur hangi ülkede?' }, s), h2('Nasıl bir tur?'), p('Sorular türe göre değişir.'), el('div', { className: 'kare uc' }, ...TUR.map(t => el('button', { onclick: () => {
      const c = s.value, l = hepsi(), x = { id: Date.now().toString(36), tu: t[0], ad: t[2], c, d: '', s: '', don: '', by: '', tel: '', fi: 0, pb: Y.bilgi(c)?.p?.[0] || 'EUR', ki: 1, k: {}, so: {} }; l.unshift(x); if (kaydet(l)) nav('tur', x.id, 'sor'); else document.getElementById('body').prepend(p('Kaydedilemedi, telefonda yer kalmamış olabilir.', 'uyar'));
    } }, Ikon(t[1]), t[2])))]];
  }
  const satir = x => el('li', {}, el('button', { onclick: () => nav('tur', x.id) }, Ikon(tur(x)[1]), el('span', { textContent: x.ad }), el('em', { textContent: x.d ? new Date(x.d + 'T12:00').toLocaleDateString(YEREL, { day: 'numeric', month: 'long' }) : cevapsiz({ ...x, so: x.so || {} }).length + ' soru açık' })));
  function liste() {
    const l = hepsi().sort((a, b) => (a.d || '9').localeCompare(b.d || '9')), a = l.filter(x => !bitti(x)), g = l.filter(bitti).reverse(), out = [];
    if (!l.length) out.push(el('ul', { className: 'adim3' }, ...[['💬', 'Almadan önce', 'Hangi soruları soracağını gör, cevapları yaz.'], ['💳', 'Gerçek fiyat', 'Dahil olmayanları ekle, toplamı öğren.'], ['📍', 'Tur günü', 'Buluşma yeri ve saati tek kartta dursun.']].map(([i, a, b]) => el('li', {}, Ikon(i), el('div', {}, el('b', { textContent: a }), p(b))))));
    out.push(el('button', { className: 'main', onclick: () => nav('turyeni') }, Ikon('plus'), 'Yeni tur ekle'));
    if (a.length) out.push(h2('Önümdeki turlar'), el('ul', { className: 'list' }, ...a.map(satir))); if (g.length) out.push(h2('Biten turlar'), el('ul', { className: 'list' }, ...g.map(satir)));
    return ['Turlarım', out];
  }
  // Seyahat ana sayfasının başındaki kart: bugünkü ya da yarınki tur
  function onde() {
    const x = hepsi().filter(yakinMi).sort((a, b) => (a.d + a.s).localeCompare(b.d + b.s))[0]; if (!x) return '';
    return el('button', { className: 'tkart onde', onclick: () => nav('tur', x.id, 'kart') }, el('small', { textContent: x.d <= bugun(x) ? 'Bugünkü turun' : 'Yarınki turun' }), el('b', { textContent: x.ad }), el('span', { textContent: [x.s && 'Buluşma ' + x.s, x.by].filter(Boolean).join(', ') || 'Kartı aç' }));
  }
  const gecerli = x => x && typeof x.id === 'string' && /^\w+$/.test(x.id) && typeof x.ad === 'string';
  return { kur: y => { Y = y; }, ekran: { turlar: liste, turyeni: yeni, tur: ac }, onde, hepsi, bul, bitti, sonGun, kopyala, TURLER: TUR.map(t => t[0]), degis: (id, f) => { const x = bul(id); if (x) yaz(x, f); }, ekle: x => { const y = { ...x, id: Date.now().toString(36) }; return kaydet([y, ...hepsi()]) && y.id; }, ulke: id => bul(id)?.c, birlestir: l => { const v = hepsi(), s = new Set(v.map(x => x.id)), y = (Array.isArray(l) ? l : []).filter(x => gecerli(x) && !s.has(x.id)); return !y.length || kaydet([...v, ...y]); } };
})();
