const C='zikr-game-v1',F=['./','index.html','style.css','script.js','manifest.json','assets/icons/icon.svg','assets/icons/icon-192.png','assets/icons/icon-512.png','assets/sounds/tap.wav','assets/sounds/finish.wav','assets/sounds/calm.wav'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)))});
