// Alttan çekilen sayfa: parmağı bire bir izler, bırakılınca hızını koruyan bir yayla en yakın durağa gider, yoldayken yakalanabilir.
// Duraklar: alt (yalnız başlık), yari, tam. Geniş ekranda sayfa solda sabit bir karttır.
const Sayfa = (() => {
  const P = document.getElementById('panel'), T = document.getElementById('tut'), az = matchMedia('(prefers-reduced-motion:reduce)'), gen = matchMedia('(min-width:860px)');
  let y = 0, hiz = 0, raf = 0, yer = 'yari', degisti = () => {}, boy = 0, son = '';
  const menu = () => document.getElementById('menu').offsetHeight;
  const nokta = k => k === 'tam' ? 0 : k === 'yari' ? Math.max(0, boy - innerHeight * .5) : Math.max(0, boy - menu() - 104);
  const yaz = () => { P.style.transform = gen.matches ? '' : `translateY(${y}px)`; };
  const alt = () => gen.matches ? 0 : Math.round(boy - nokta(yer === 'tam' ? 'yari' : yer)); // haritanın alttan örtülen payı; tam açıkken harita yarıdaymış gibi durur
  function yay(sekme) {
    cancelAnimationFrame(raf); raf = 0; const h = nokta(yer); if (gen.matches || az.matches || document.hidden) { y = h; hiz = 0; return yaz(); }
    const w = 2 * Math.PI / .36, z = sekme ? .82 : 1; let t0 = performance.now();
    const f = t => { let d = Math.min(.05, (t - t0) / 1000); t0 = t; for (; d > 0; d -= .004) { const s = Math.min(.004, d); hiz += (-w * w * (y - h) - 2 * z * w * hiz) * s; y += hiz * s; } if (Math.abs(y - h) < .4 && Math.abs(hiz) < 8) { y = h; hiz = 0; raf = 0; return yaz(); } yaz(); raf = requestAnimationFrame(f); };
    raf = requestAnimationFrame(f);
  }
  function git(k, { sessiz, sekme } = {}) {
    if (yer === 'tam' && k !== 'tam' && P.scrollTop > 0) P.scrollTo({ top: 0, behavior: az.matches ? 'auto' : 'smooth' }); // küçülünce başlık görünsün
    yer = k; document.body.dataset.sayfa = k; T.setAttribute('aria-expanded', k === 'tam'); const a = alt(), yeni = a + '|' + gen.matches; document.body.style.setProperty('--alt', a + 'px'); yay(sekme); if (yeni !== son) { son = yeni; if (!sessiz) degisti(); }
  }

  // ---- Sürükleme ----
  let s = null, bitti = 0;
  const bas = (x, Y) => { s = { x, Y, y0: y, iz: [[performance.now(), Y]], kip: raf ? 'tut' : '' }; if (raf) { cancelAnimationFrame(raf); raf = 0; } };
  function oynat(Y) {
    const h = s.y0 + Y - s.Y, dip = nokta('alt'), lastik = d => d * 120 * .55 / (120 + .55 * d); y = h < 0 ? -lastik(-h) : h > dip ? dip + lastik(h - dip) : h; yaz();
    const n = performance.now(); s.iz.push([n, Y]); while (s.iz.length > 2 && n - s.iz[0][0] > 90) s.iz.shift();
  }
  function birak() {
    if (!s) return; const { kip, iz } = s; s = null; if (kip !== 'cek') { if (kip === 'tut') { bitti = performance.now(); yay(); } return; } bitti = performance.now();
    const a = iz[0], b = iz[iz.length - 1], dt = performance.now() - b[0] > 80 ? 0 : b[0] - a[0]; hiz = dt ? (b[1] - a[1]) / dt * 1000 : 0;
    const hedef = y + hiz * .16, k = ['tam', 'yari', 'alt'].reduce((m, q) => Math.abs(nokta(q) - hedef) < Math.abs(nokta(m) - hedef) ? q : m); git(k, { sekme: Math.abs(hiz) > 350 });
  }
  P.addEventListener('touchstart', e => { if (gen.matches) return; if (e.touches.length > 1) return; bas(e.touches[0].clientX, e.touches[0].clientY); }, { passive: true });
  P.addEventListener('touchmove', e => {
    if (!s || s.kip === 'birak') return; const t = e.touches[0], dx = t.clientX - s.x, dy = t.clientY - s.Y;
    if (s.kip !== 'cek') {
      const kay = yer === 'tam' && s.kip !== 'tut' && (P.scrollTop > 0 || dy < 0); if (kay) { s.kip = 'birak'; return; } // liste kendi kaysın
      if (Math.hypot(dx, dy) < 6) return; // burada preventDefault çağrılmaz: iPhone o zaman dokunmayı düğmeye iletmez
      if (Math.abs(dx) > Math.abs(dy) && s.kip !== 'tut') { s.kip = 'birak'; return; }
      s.kip = 'cek'; s.Y += Math.sign(dy) * 6; s.iz = [[performance.now(), t.clientY]]; document.activeElement?.closest?.('#panel input,#panel textarea')?.blur();
    }
    if (e.cancelable) e.preventDefault(); oynat(t.clientY);
  }, { passive: false });
  P.addEventListener('touchend', birak); P.addEventListener('touchcancel', birak);
  T.addEventListener('pointerdown', e => { if (e.pointerType === 'touch' || gen.matches) return; T.setPointerCapture(e.pointerId); bas(e.clientX, e.clientY); });
  T.addEventListener('pointermove', e => { if (!s || e.pointerType === 'touch') return; if (s.kip !== 'cek') { if (Math.abs(e.clientY - s.Y) < 4) return; s.kip = 'cek'; } oynat(e.clientY); });
  T.addEventListener('pointerup', e => { if (e.pointerType !== 'touch') birak(); });
  P.addEventListener('click', e => { if (performance.now() - bitti < 80) { e.stopPropagation(); e.preventDefault(); } }, true); // çekerken altta kalan düğmeye basılmasın
  T.addEventListener('click', () => git(yer === 'tam' ? 'yari' : yer === 'yari' ? 'tam' : 'yari'));
  P.addEventListener('wheel', e => { if (yer !== 'tam' && e.deltaY > 0 && !gen.matches) git('tam'); }, { passive: true });
  P.addEventListener('focusin', e => { if (yer !== 'tam' && e.target !== T && (e.target.matches('input:not([type=checkbox]):not([type=file]),textarea') || !s && e.target.matches(':focus-visible'))) git('tam'); });
  // Kapak görünürken tutamak saydamdır, kapak yukarı kayınca kâğıt rengini alır
  const kaydi = () => P.classList.toggle('kaydi', P.scrollTop > (P.querySelector('#body>.tepe:first-child')?.offsetHeight ?? 0) - 24); P.addEventListener('scroll', kaydi, { passive: true });
  // "Fransa: ücretsiz müze günleri" başlığında ülke yol levhasında zaten yazar; ekran okuyucuya kalır, gözden gizlenir
  function baslik(t) {
    const h = document.getElementById('title'), i = t.indexOf(': '); if (i < 1) { h.textContent = t; return; }
    const a = document.createElement('span'), b = document.createElement('span'); a.className = 'gizli'; a.textContent = t.slice(0, i + 2); b.textContent = t.slice(i + 2); h.replaceChildren(a, b);
  }
  const olc = () => { boy = P.offsetHeight; cancelAnimationFrame(raf); raf = 0; y = nokta(yer); hiz = 0; yaz(); git(yer); };
  new ResizeObserver(olc).observe(P); addEventListener('resize', olc);
  boy = P.offsetHeight; y = nokta(yer); yaz(); git(yer, { sessiz: true });
  return { git, baslik, kaydi, get yer() { return yer; }, get alt() { return alt(); }, get genis() { return gen.matches; }, dinle(f) { degisti = f; } };
})();
// Açılan pencereler (fotoğraf, büyük cümle, bütün <dialog>'lar): her biri geçmişe bir adım ekler, geri tuşu yalnız en üsttekini kapatır
const Pencere = (() => {
  const L = [];
  function ac(d) {
    d.showModal(); if (L.includes(d)) return; L.push(d); history.pushState({ ...history.state, pencere: L.length }, '');
    d.addEventListener('close', () => { const i = L.indexOf(d); if (i < 0) return; L.splice(i, 1); if (history.state?.pencere > L.length) history.back(); }, { once: true }); // elle kapandıysa eklenen adım da gider
  }
  addEventListener('popstate', () => {
    const n = history.state?.pencere || 0; if (n < L.length) { for (const d of L.splice(n).reverse()) d.close(); } else if (n > L.length) history.back(); // penceresi çoktan kapanmış eski adım atlanır
  });
  return { ac, kapat: () => { const d = L.at(-1); if (d) d.close(); return !!d; } };
})();
// Kısa bildirim: ekranın notu yoksa menünün üstünde birkaç saniye görünür, ekran okuyucu da okur
const Bildir = (() => {
  const k = document.createElement('div'); let t = 0; k.id = 'bildir'; k.setAttribute('role', 'status'); document.body.append(k);
  return s => { clearTimeout(t); (document.querySelector('dialog[open]') || document.body).append(k); k.textContent = s; t = setTimeout(() => { k.textContent = ''; }, 5000); };
})();
