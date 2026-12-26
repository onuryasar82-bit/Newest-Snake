// İnternetsiz okuma: önce ağ, olmazsa saklanan kopya.
const AD='kitap-kurdu-1',DOSYA=['./','piksel.woff2','piksel-ext.woff2','simge.png','uygulama.webmanifest'];
addEventListener('install',e=>e.waitUntil(caches.open(AD).then(c=>c.addAll(DOSYA)).then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(clients.claim()));
addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  e.respondWith(fetch(e.request).then(r=>{if(r.ok){const k=r.clone();e.waitUntil(caches.open(AD).then(c=>c.put(e.request,k)))}return r})
    .catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('./'))));
});
