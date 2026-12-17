// страница открывается без связи: копия в телефоне, свежая подтягивается в фоне. Данные (Google) не трогаем — их хранит сама страница
const C='t-v12';
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.add('./index.html')).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('t-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin||e.request.mode!=='navigate')return;
  e.respondWith(caches.open(C).then(async c=>{
    const hit=await c.match('./index.html'),net=fetch('./index.html',{cache:'no-cache'}).then(r=>{if(r.ok)c.put('./index.html',r.clone());return r});
    if(hit){e.waitUntil(net.catch(()=>{}));return hit}return net}));
});
// уведомление: показать всегда; нажала — открыть нужное место (адрес места кладём в память телефона, страница его заберёт)
self.addEventListener('push',e=>{let d={};try{d=e.data.json()}catch(_){}e.waitUntil(self.registration.showNotification(d.t||'Мой день',{body:d.b||'',tag:d.id||'t',data:d.go||{}}))});
const put=v=>new Promise(ok=>{const r=indexedDB.open('t',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onerror=()=>ok();r.onsuccess=()=>{const t=r.result.transaction('kv','readwrite');t.objectStore('kv').put(v,'open');t.oncomplete=t.onerror=t.onabort=()=>{r.result.close();ok()}}});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil((async()=>{await put({...e.notification.data,at:Date.now()});const w=(await self.clients.matchAll({type:'window',includeUncontrolled:true}))[0];if(w){w.postMessage('open');try{await w.focus()}catch(_){}}else await self.clients.openWindow('./index.html')})())});
