// Prueba de modo sin conexión: instala SW, descarga el paquete, apaga el servidor y comprueba que el juego arranca, carga cartas y abre un PDF.
const {chromium}=require('playwright');const {execSync,spawn}=require('child_process');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'allow'});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8769/index.html');await p.waitForTimeout(2500);
const sw=await p.evaluate(async()=>{const r=await navigator.serviceWorker.ready;return !!r.active});
const st0=await p.evaluate(async()=>{const s=await OFF.cached();return {coreOk:s.coreOk,have:s.have,total:s.total}});
await p.evaluate(()=>OFF.download());const st1=await p.evaluate(async()=>{const s=await OFF.cached();return {have:s.have,total:s.total,fails:OFF.fails,missing:s.missing.length}});
// apagar el servidor
try{execSync("pkill -f 'http.server 8769'")}catch(e){}await p.waitForTimeout(500);
await ctx.setOffline(true);
await p.reload();await p.waitForTimeout(2500);
const boot=await p.evaluate(()=>({ui:!!window.UI,armada:!!window.Armada,pill:document.querySelector('#offPill').classList.contains('on')}));
const game=await p.evaluate(async()=>{const F0=Object.values(FLEETS).find(f=>f.faction==='rebel'),F1=Object.values(FLEETS).find(f=>f.faction==='empire');FLEETS.a0=F0;FLEETS.a1=F1;UIdebug.newGame({f0:'a0',f1:'a1',n0:'A',n1:'B',ai:'easy',seed:5,manual:false,objOn:false,table:'wide',initPick:0});await new Promise(r=>setTimeout(r,1500));return {phase:UI.S.phase}});
const img=await p.evaluate(async()=>{const r=await fetch('assets/cards/'+(await (async()=>{const m=await OFF.manifest();return m.pack.find(x=>/assets\/cards\/.*jpg$/.test(x[0]))[0].replace('assets/cards/','')})()));return {ok:r.ok,type:r.headers.get('content-type')}});
const bin=await p.evaluate(async()=>{const m=await OFF.manifest();const u=m.pack.find(x=>/\.bin$/.test(x[0]))[0];const r=await fetch(u);const n=(await r.arrayBuffer()).byteLength;return {ok:r.ok,n}});
const pdf=await p.evaluate(async()=>{const r=await fetch('docs/rrg_1_5_0.pdf',{headers:{Range:'bytes=0-1023'}});return {ok:r.ok,status:r.status,n:(await r.arrayBuffer()).byteLength}});
const pv=await p.evaluate(async()=>{PDFV.open(PDFV.DOCS[0].id,1);await new Promise(r=>setTimeout(r,5000));const c=document.querySelector('#pdfv canvas');return {canvas:!!c&&c.width>100,status:(document.querySelector('#pdfv .pstat,#pdfStat')||{}).textContent||''}});
console.log(JSON.stringify({pv,sw,st0,st1,boot,game,img,bin,pdf,errs}));
const ok=sw&&st0.coreOk&&st1.missing===0&&boot.ui&&boot.pill&&game.phase&&img.ok&&bin.ok&&bin.n>0&&pdf.ok&&pv.canvas;console.log(ok?'PASS offline':'FAIL offline');await b.close()})();
