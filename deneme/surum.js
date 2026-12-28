// Yeni sürüm: saklanan kopya eski kalmasın. sw.js yenilenince sayfaya henüz dokunulmadıysa kendiliğinden yenilenir, dokunulduysa üstte bir düğme çıkar.
const Surum = (() => {
  const L = (a, b) => DIL === 'en' ? b : a, S = window.Cihaz ? null : navigator.serviceWorker; let dokundu = false, hazir = false, son = Date.now();
  for (const e of ['pointerdown', 'keydown', 'input']) addEventListener(e, () => { dokundu = true; }, { capture: true, passive: true });
  function goster() {
    if (document.getElementById('yenisurum')) return; const b = document.createElement('button');
    b.id = 'yenisurum'; b.className = 'main'; b.textContent = L('Yeni sürüm hazır. Yenile', 'New version ready. Refresh'); b.onclick = () => location.reload(); document.body.append(b);
  }
  const yeni = () => { if (hazir) return; hazir = true; if (dokundu) goster(); else location.reload(); };
  // İki dönüş: 'guncel', 'yeni' (iniyor ya da hazır), 'yok' (internet ya da destek yok)
  async function bak() {
    if (hazir) return 'yeni'; const r = await S?.getRegistration().catch(() => null); if (!r) return 'yok'; son = Date.now();
    try { await r.update(); } catch { return 'yok'; } return r.installing || r.waiting ? 'yeni' : 'guncel';
  }
  if (S) {
    const eski = !!S.controller; let ilk = !eski; // ilk kurulumda da controllerchange gelir, o yeni sürüm sayılmaz
    S.addEventListener('controllerchange', () => { if (ilk) ilk = false; else yeni(); });
    S.addEventListener('message', e => { if (e.data === 'surum') e.ports[0]?.postMessage('tamam'); }); S.startMessages?.();
    // Telefonda sekme günlerce açık kalır: geri dönülünce en çok yarım saatte bir bakılır
    document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - son > 18e5) bak(); });
  }
  function ayar() {
    if (!S) return []; const h = document.createElement('h2'), d = document.createElement('p'), b = document.createElement('button'); h.textContent = L('Uygulamanın sürümü', 'App version'); d.setAttribute('role', 'status'); b.className = 'soft'; b.textContent = L('Yeni sürüm var mı, bak', 'Check for a new version');
    b.onclick = async () => { d.textContent = L('Bakılıyor…', 'Checking…'); const s = await bak(); d.textContent = s === 'guncel' ? L('En yeni sürüm sende.', 'You have the latest version.') : s === 'yeni' ? L('Yeni sürüm iniyor. İnince üstte bir düğme çıkacak.', 'The new version is downloading. A button will appear at the top when it is ready.') : L('Bakılamadı. İnternetini kontrol edip yeniden dene.', 'Could not check. Check your connection and try again.'); };
    return [h, b, d];
  }
  return { bak, ayar };
})();
