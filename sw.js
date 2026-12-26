const CACHE='myn-rocl-buildlab-v26';
const ASSETS=[
 './','./index.html','./index.html?v=2.1.3',
 './manifest.webmanifest','./manifest.webmanifest?v=2.1.3','./icons/icon.svg',
 './myn-updates.js?v=2.1.3','./myn-ragnarok-character-ui.js?v=2.1.3','./myn-enhancements.js?v=2.1.3',
 './myn-skill-planner.js?v=2.1.3','./myn-build-catalog.js?v=2.1.3','./myn-equipment-picker.js?v=2.1.3',
 './myn-attribute-planner.js?v=2.1.3','./myn-backup-enhancements.js?v=2.1.3','./myn-ocr-character-fix.js?v=2.1.3',
 './myn-home-character-builds.js?v=2.1.3','./myn-class-search.js?v=2.1.3','./myn-portuguese-ui.js?v=2.1.3',
 './myn-class-evolution.js?v=2.1.3','./myn-build-experience.js?v=2.1.3','./myn-guided-build.js?v=2.1.3',
 './myn-wiki-experience.js?v=2.1.3','./myn-eden-rewards.json?v=2.1.3',
 './manifesto.json?v=2.1.3','./classes.json?v=2.1.3','./itens.json?v=2.1.3',
 './monstros.json?v=2.1.3','./mapas.json?v=2.1.3','./skills.json?v=2.1.3',
 './builds.json?v=2.1.3','./montagens.json?v=2.1.3','./tabelas.json?v=2.1.3'
];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;e.respondWith(caches.match(e.request).then(cached=>{if(cached)return cached;return fetch(e.request).then(response=>{if(response.ok){const copy=response.clone();caches.open(CACHE).then(cache=>cache.put(e.request,copy));}return response;}).catch(()=>e.request.mode==='navigate'?caches.match('./index.html'):new Response('Offline',{status:503,statusText:'Offline'}));}));});
