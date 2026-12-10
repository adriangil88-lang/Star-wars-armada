const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8769/index.html');await p.waitForTimeout(1500);
const open=async()=>{await p.evaluate(()=>{localStorage.setItem('armada_lim','400')});await p.evaluate(()=>{const h=document.querySelector('#hCustom');if(h)h.click()});await p.waitForTimeout(300);const ok2=await p.evaluate(()=>{const e=document.querySelector('[data-build]');if(e){e.click();return true}return false});await p.waitForTimeout(300);return ok2?'ok':'nobtn'};
const st=async()=>p.evaluate(()=>({dis:document.querySelector('#bOk').disabled,txt:(document.querySelector('.bsticky')||{}).innerText||'',warn:[...document.querySelectorAll('#overlay .small')].map(x=>x.innerText).filter(t=>/único|comandante/i.test(t)).join(' | ')}));
const click=async(sel)=>p.evaluate(s=>{const e=document.querySelector(s);if(e)e.click();return !!e},sel);
const setCmd=async(f)=>p.evaluate(f=>{const s=document.querySelector('#bCmd');const o=[...s.options].find(o=>o.value&&o.text);s.value=o.value;s.dispatchEvent(new Event('change'));return o.text},f);
const setLim=async(v)=>p.evaluate(v=>{const e=document.querySelector('#bLim');e.value=v;e.dispatchEvent(new Event('change'))},v);
const inc=async(k,n)=>{for(let i=0;i<(n||1);i++)await click(`[data-inc="${k}"]`)};
const res=[];const rec=(n,ok,x)=>res.push([ok?'PASS':'FAIL',n,JSON.stringify(x)]);
console.log('open',await open());
await click('[data-f="rebel"]');
let s=await st();rec('sin nave ni comandante: no se puede guardar',s.dis===true,s);
await inc('mc80');s=await st();rec('con nave pero sin comandante: bloqueado',s.dis===true,s.warn);
await setCmd();s=await st();rec('nave + comandante: se puede guardar',s.dis===false,{dis:s.dis});
await setLim(100);s=await st();rec('por encima del límite de puntos: bloqueado',s.dis===true,s.txt.slice(0,60));
await setLim(400);
// escuadrones > 1/3
await inc('xwing',12);s=await st();rec('escuadrones > 1/3 de 400 (134): bloqueado',s.dis===true,s.txt.slice(0,80));
for(let i=0;i<12;i++)await click('[data-dec="xwing"]');
s=await st();rec('quitar escuadrones: vuelve a ser válido',s.dis===false,s.txt.slice(0,60));
// únicos duplicados Han + Lando (Millennium Falcon)
await inc('rebelyt1300han');await inc('rebelyt1300lando');s=await st();rec('Han + Lando (Millennium Falcon): bloqueado',s.dis===true,s.warn);
await click('[data-dec="rebelyt1300lando"]');await click('[data-dec="rebelyt1300han"]');
// únicos con fichas por 100 pts
const keys=await p.evaluate(()=>Object.entries(SQUADS).filter(([k,d])=>d.faction==='rebel'&&d.uniq&&(d.def||[]).length).map(([k])=>k).slice(0,6));
for(const k of keys.slice(0,5))await inc(k);s=await st();rec('5 únicos con fichas con 400 pts (máx 4): bloqueado',s.dis===true,{keys:keys.length});
for(const k of keys.slice(0,5))await click(`[data-dec="${k}"]`);
// 1 sola copia de un único
await inc('rebelxwingluke',2);const nl=await p.evaluate(()=>document.querySelector('[data-dec="rebelxwingluke"]')?.parentElement.querySelector('b').innerText);rec('un único no se puede duplicar',nl==='1',nl);
await click('[data-dec="rebelxwingluke"]');
// solo flotillas
await click('[data-dec="mc80"]');const fl=await p.evaluate(()=>Object.entries(SHIPS).filter(([k,d])=>d.faction==='rebel'&&d.flot).map(([k])=>k));if(fl.length){await inc(fl[0]);s=await st();rec('solo flotillas: bloqueado',s.dis===true,fl[0])}else rec('solo flotillas (no hay)',true,[]);
// facción distinta resetea
await click('[data-f="empire"]');s=await st();rec('cambiar de facción reinicia y bloquea',s.dis===true,s);
for(const r of res)console.log(r.join(' '));console.log('pageerrors',errs);await b.close()})();
