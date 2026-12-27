// Fotoğraf deposu. claude.ai içinde hesaba kaydeder; başka yerde barındırılırsa tarayıcının IndexedDB'sine.
const Store = (() => {
  const S = { canAdd: false, msg: '' };
  const cloud = async on => {
    const [db, assets, user] = await Promise.all(['db', 'assets', 'user'].map(n => claude.use(n)));
    const uid = await user?.id();
    if (!db || !uid) { S.msg = "Could not reach your album. Sign in with your claude.ai account and reload the page."; return on([]); }
    if (!assets) S.msg = "You need edit access to this page to add photos.";
    const col = db.collection('data/users/' + uid);
    S.url = (p, k) => '/_blob/' + (k === 'full' ? p.full : p.thumb);
    S.put = async (p, full, thumb) => {
      const a = await assets.upload(full), b = await assets.upload(thumb);
      const doc = { ...p, full: a.id, thumb: b.id };
      try { await col.doc(p.id).set(doc); } catch (e) { for (const i of [a.id, b.id]) assets.delete(i).catch(() => {}); throw e; }
      return doc;
    };
    S.update = (p, ch) => col.doc(p.id).update(ch);
    S.del = async p => { await col.doc(p.id).delete(); await Promise.all([p.full, p.thumb].map(i => assets.delete(i).catch(() => {}))); };
    await new Promise(ok => {
      const t = setTimeout(() => { S.msg = "The album is still loading. Check your connection."; on(null); ok(); }, 10000);
      col.onSnapshot(s => {
        if (!s.metadata.fromCache) { clearTimeout(t); S.canAdd = !!assets; if (assets) S.msg = ''; }
        on(s.docs.map(d => ({ ...d.data(), id: d.id }))); ok();
      }, () => { clearTimeout(t); S.canAdd = false; S.msg = "Lost connection to the album. Reload the page."; on(null); ok(); });
    });
  };
  const local = async on => {
    const db = await new Promise((ok, no) => { const r = indexedDB.open('gezi-haritam', 1); r.onupgradeneeded = () => r.result.createObjectStore('p', { keyPath: 'id' }); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
    const tx = (m, f) => new Promise((ok, no) => { const t = db.transaction('p', m), q = f(t.objectStore('p')); t.oncomplete = () => ok(q.result); t.onerror = t.onabort = () => no(t.error); });
    const urls = {}, rows = {}; for (const p of await tx('readonly', s => s.getAll())) rows[p.id] = p;
    const strip = ({ fb, tb, ...p }) => p, emit = () => on(Object.values(rows).map(strip));
    S.url = (p, k) => p.g ? `galeri/${p.g}/${k}` : urls[p.id + k] ||= URL.createObjectURL(rows[p.id][k === 'full' ? 'fb' : 'tb']);
    S.put = async (p, fb, tb) => { const r = { ...p, fb, tb }; await tx('readwrite', s => s.put(r)); rows[p.id] = r; emit(); return p; };
    S.update = async (p, ch) => { const r = { ...rows[p.id], ...ch }; await tx('readwrite', s => s.put(r)); rows[p.id] = r; emit(); };
    S.del = async p => { await tx('readwrite', s => s.delete(p.id)); delete rows[p.id]; emit(); };
    // Galeriden gelenler: yalnız konumu ve yeri kaydedilir, fotoğraf telefonda kalır
    S.many = async ps => { if (!ps.length) return; await tx('readwrite', s => { for (const p of ps) s.put(p); return s.count(); }); for (const p of ps) rows[p.id] = p; emit(); };
    S.drop = async ids => { if (!ids.length) return; await tx('readwrite', s => { for (const i of ids) s.delete(i); return s.count(); }); for (const i of ids) delete rows[i]; emit(); };
    navigator.storage?.persist?.().catch(() => {});
    S.canAdd = true; S.msg = window.Cihaz ? '' : "Photos are kept on this device only and are never sent to anyone."; emit();
  };
  // ?ornek: yalnız bellekte duran örnek harita
  const demo = async on => {
    let l = await Ornek.load(); const emit = () => on(l.slice());
    S.url = (p, k) => p.no != null ? Ornek.url(p, k) : p[k]; S.demo = true;
    S.put = async (p, fb, tb) => { l.push({ ...p, full: URL.createObjectURL(fb), thumb: URL.createObjectURL(tb) }); emit(); return l[l.length - 1]; };
    S.update = async (p, ch) => { l = l.map(q => q.id === p.id ? { ...q, ...ch } : q); emit(); };
    S.del = async p => { l = l.filter(q => q.id !== p.id); emit(); };
    S.canAdd = true; S.msg = "This is a sample map with drawn pictures. Nothing you do here is saved."; emit();
  };
  S.start = on => (new URLSearchParams(location.search).has('ornek') ? demo : window.claude?.use ? cloud : local)(on).catch(e => { console.error(e); S.canAdd = false; S.msg = "The album could not be opened. Reload the page."; on(null); });
  return S;
})();
