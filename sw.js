// Keeps the app and the Quran text available offline. Audio always comes from the network.
const V='wird-1';
const FILES=['./','index.html','style.css','app.js','tajweed.js','adhan.js','manifest.webmanifest','data/quran.json','data/adhkar.json','fonts/hafs.ttf','fonts/readex-ar-400.woff2','fonts/readex-ar-600.woff2','fonts/readex-la-400.woff2','fonts/readex-la-600.woff2','icons/180.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin)return;
  const big=/\/(fonts|data)\//.test(u.pathname);
  const net=()=>fetch(e.request).then(r=>{if(r.ok){const c=r.clone();caches.open(V).then(x=>x.put(e.request,c))}return r});
  // fonts and data: saved copy first; pages and code: newest first, saved copy when offline
  e.respondWith(big?caches.match(e.request).then(r=>r||net()):net().catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('index.html'))));
});
