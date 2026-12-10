/* v251 — modo sin conexión: descarga del paquete completo (cartas, 3D, PDFs), estado, indicador y borrado. */
(function(G){
'use strict';
const $=s=>document.querySelector(s);
const ls=k=>{try{return localStorage.getItem(k)}catch(e){return null}},lw=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
const O=G.OFF={busy:false,stop:false,done:0,total:0,bytes:0};
const abs=u=>new URL(u,document.baseURI).href;
O.manifest=async()=>{if(O._m)return O._m;const r=await fetch('offline_manifest.json');O._m=await r.json();return O._m};
O.supported=()=>('caches' in G)&&('serviceWorker' in navigator)&&location.protocol.startsWith('http');
O.cached=async()=>{const m=await O.manifest(),c=await caches.open(m.cache),ks=new Set((await c.keys()).map(k=>k.url));
  const need=m.pack.filter(([u])=>!ks.has(abs(u)));const coreOk=m.core.every(u=>ks.has(abs(u==='./'?'./':u))||u==='./');
  return {m,c,missing:need,total:m.pack.length,have:m.pack.length-need.length,coreOk,missBytes:need.reduce((a,[,s])=>a+s,0)}};
O.download=async function(cb){if(O.busy)return;O.busy=true;O.stop=false;
  try{try{if(navigator.storage&&navigator.storage.persist)await navigator.storage.persist()}catch(e){}
    const st=await O.cached();O.total=st.missing.length;O.done=0;O.bytes=0;let fails=0,i=0;const q=st.missing.slice();
    const worker=async()=>{while(!O.stop&&q.length){const [u,sz]=q.shift();let ok=false;
      for(let t=0;t<3&&!ok&&!O.stop;t++){try{const r=await fetch(abs(u),{cache:'reload'});if(r.ok&&r.status===200){await st.c.put(abs(u),r);ok=true}}catch(e){await new Promise(r=>setTimeout(r,400*(t+1)))}}
      if(ok){O.done++;O.bytes+=sz}else fails++;cb&&cb()}};
    await Promise.all(Array.from({length:5},worker));O.fails=fails}
  finally{O.busy=false;cb&&cb()}};
O.clear=async()=>{const m=await O.manifest(),c=await caches.open(m.cache);for(const [u] of m.pack)await c.delete(abs(u))};
const mb=b=>(b/1e6).toFixed(b>1e7?0:1)+' MB';
function modal(html){const old=$('#polModal');if(old)old.remove();const m=document.createElement('div');m.id='polModal';m.innerHTML='<div class="pbox"><button class="wx" aria-label="Cerrar">✕</button>'+html+'</div>';document.body.appendChild(m);
  m.addEventListener('click',e=>{if(e.target===m||e.target.classList.contains('wx'))m.remove()});return m}
O.open=async function(){if(!O.supported()){modal('<h2>📥 Sin conexión</h2><p>Este navegador no admite el modo sin conexión. En iPhone: abre la página en Safari → Compartir → «Añadir a pantalla de inicio».</p>');return}
  const m=modal('<h2>📥 Jugar sin conexión</h2><div id="offBody">Comprobando…</div>');
  const body=m.querySelector('#offBody');
  const draw=async()=>{if(!document.body.contains(m))return;let st;try{st=await O.cached()}catch(e){body.textContent='No se pudo leer la caché: '+e.message;return}
    const pct=st.total?Math.round(100*st.have/st.total):100,full=!st.missing.length;
    const live=O.busy?`<div class="small mut">Descargando… ${O.done}/${O.total} · ${mb(O.bytes)}</div>`:'';
    body.innerHTML=`<div class="small mut">El código del juego ya queda guardado al abrirlo. El paquete completo añade las cartas, los modelos 3D y los PDF (${mb(st.m.packBytes)}).</div>
     <div class="offbar"><i style="width:${pct}%"></i></div>
     <div><b>${full?'✅ Todo guardado: puedes jugar sin conexión':pct+'% guardado'}</b> <span class="small mut">(${st.have}/${st.total} archivos${full?'':' · faltan '+mb(st.missBytes)})</span></div>${live}
     <div class="small mut" style="margin-top:6px">${st.coreOk?'✓ Código listo para arrancar sin red':'⚠ El código aún no está en caché: abre la app una vez con conexión y vuelve aquí'}</div>
     <div class="row" style="margin-top:10px">${full?'':`<button class="b pri" id="offGo">${O.busy?'⏸ Pausar':'⬇ Descargar ('+mb(st.missBytes)+')'}</button>`}<button class="b" id="offClr">🗑 Borrar paquete</button></div>
     <div class="small mut" style="margin-top:8px">${navigator.onLine?'🌐 Con conexión':'📴 Sin conexión ahora mismo'} · Consejo: hazlo con wifi. En iPhone instala la app en la pantalla de inicio para que iOS no borre los datos.</div>`;
    const go=body.querySelector('#offGo');if(go)go.onclick=()=>{if(O.busy){O.stop=true}else{O.download(draw);setTimeout(draw,200)}};
    const cl=body.querySelector('#offClr');if(cl)cl.onclick=async()=>{if(confirm('¿Borrar cartas, 3D y PDF guardados? El código del juego se conserva.')){O.stop=true;await O.clear();draw()}}};
  draw();const iv=setInterval(()=>{if(!document.body.contains(m)){clearInterval(iv);return}if(O.busy)draw()},700)};
/* indicador de conexión */
function pill(){let p=$('#offPill');if(!p){p=document.createElement('div');p.id='offPill';document.body.appendChild(p)}
  const off=!navigator.onLine;p.textContent='📴 Sin conexión · el juego sigue funcionando';p.classList.toggle('on',off)}
G.addEventListener('online',pill);G.addEventListener('offline',pill);
/* botón en el menú */
function inject(){const o=$('#overlay');if(!o||o.classList.contains('hidden'))return;const d=o.querySelector('#hDocs');if(d&&!o.querySelector('#hOff')){const b=document.createElement('button');b.className='hbtn';b.id='hOff';
  b.innerHTML='<b>📥 Jugar sin conexión</b><small>Descarga cartas, 3D y PDF para jugar sin internet</small>';b.onclick=O.open;d.parentNode.insertBefore(b,d.nextSibling)}}
const mo=new MutationObserver(()=>{try{inject()}catch(e){}});
/* aviso de primera vez */
async function offer(){if(!O.supported()||ls('armada_off_ask')||ls('armada_off_done'))return;
  try{await navigator.serviceWorker.ready;const st=await O.cached();if(!st.missing.length){lw('armada_off_done','1');return}
    const b=document.createElement('div');b.id='offAsk';b.innerHTML=`<span>📥 ¿Guardar el juego para jugar sin conexión? (${mb(st.missBytes)})</span><button class="b sm pri" id="offY">Descargar</button><button class="b sm" id="offN">Luego</button>`;document.body.appendChild(b);
    b.querySelector('#offY').onclick=()=>{b.remove();lw('armada_off_ask','1');O.open();setTimeout(()=>O.download(),300)};b.querySelector('#offN').onclick=()=>{b.remove();lw('armada_off_ask','1')}}catch(e){}}
function boot(){const o=$('#overlay');if(o)mo.observe(o,{childList:true,subtree:true,attributes:true,attributeFilter:['class']});inject();pill();setTimeout(offer,6000)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})(window);
