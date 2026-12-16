// страница открывается без связи: копия в телефоне, свежая подтягивается в фоне. Данные (Google) не трогаем — их хранит сама страница
const C='t-v5';
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.add('./index.html')).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('t-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin||e.request.mode!=='navigate')return;
  e.respondWith(caches.open(C).then(async c=>{
    const hit=await c.match('./index.html'),net=fetch('./index.html',{cache:'no-cache'}).then(r=>{if(r.ok)c.put('./index.html',r.clone());return r});
    if(hit){e.waitUntil(net.catch(()=>{}));return hit}return net}));
});
