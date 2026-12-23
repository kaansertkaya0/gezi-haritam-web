// Uygulama çevrimdışı da açılsın; ülke haritaları ilk açılışta saklanır
const V='gezi-fc0f95727c',CORE=["app.js", "countries.json", "exifr.js", "figtree-latin-ext.woff2", "figtree-latin.woff2", "geo.js", "icon-180.png", "icon-192.png", "icon-512.png", "index.html", "manifest.webmanifest", "store.js", "world.json"];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(['./',...CORE].map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('gezi-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request).then(n=>{if(n.ok){const c=n.clone();caches.open(V).then(q=>q.put(e.request,c))}return n})))});
