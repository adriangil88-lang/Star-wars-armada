const C='armada-v257';
/* Offline (v251): el núcleo (código) se precarga al instalar; el resto (cartas, 3D, PDFs) se guarda al jugar o con el botón «Descargar para jugar sin conexión».
   Estrategia: caché primero + actualización en segundo plano (stale-while-revalidate). Sin red → todo sale de la caché; las navegaciones caen en index.html. */
const MIN=['./','index.html','manifest.webmanifest','css/style.css'];
async function core(){let list=MIN;try{const r=await fetch('offline_manifest.json',{cache:'reload'});if(r.ok){const m=await r.json();if(m.core&&m.core.length)list=m.core}}catch(e){}
  const c=await caches.open(C);let miss=0;
  await Promise.all(list.map(async u=>{try{const r=await fetch(u,{cache:'reload'});if(r.ok)await c.put(u==='./'?'./':u,r);else miss++}catch(e){miss++}}));
  try{const r=await fetch('offline_manifest.json',{cache:'reload'});if(r.ok)await c.put('offline_manifest.json',r)}catch(e){}
  return miss}
self.addEventListener('install',e=>{e.waitUntil(core().then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&x.startsWith('armada-')).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('message',e=>{if(e.data==='skip')self.skipWaiting()});
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET')return;const u=new URL(q.url);if(u.origin!==location.origin)return;
  e.respondWith((async()=>{const c=await caches.open(C);
    let hit=await c.match(q,{ignoreSearch:true,ignoreVary:true});
    if(!hit&&q.mode==='navigate')hit=await c.match('index.html');
    const net=fetch(q).then(r=>{if(r&&r.ok&&r.status===200)c.put(q,r.clone()).catch(()=>{});return r}).catch(()=>null);
    if(hit){if(!/\/(assets|docs)\//.test(u.pathname))e.waitUntil(net);return hit}
    const r=await net;return r||new Response('Sin conexión',{status:503,statusText:'Offline'})})())});
