const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8769/index.html');await p.waitForTimeout(1500);
await p.evaluate(()=>{localStorage.setItem('armada_lim','400');document.querySelector('#hCustom').click()});await p.waitForTimeout(300);
await p.evaluate(()=>document.querySelector('[data-build]').click());await p.waitForTimeout(300);
const click=s=>p.evaluate(s=>{const e=document.querySelector(s);if(e)e.click();return !!e},s);
const res=[];const rec=(n,ok,x)=>res.push((ok?'PASS ':'FAIL ')+n+' '+JSON.stringify(x));
const sels=()=>p.evaluate(()=>[...document.querySelectorAll('[data-up]')].map(e=>({ik:e.dataset.up,t:e.dataset.t,v:e.value,o:[...e.options].map(o=>o.value).filter(Boolean)})));
const setSel=(ik,t,v)=>p.evaluate(({ik,t,v})=>{const e=[...document.querySelectorAll('[data-up]')].find(x=>x.dataset.up===ik&&x.dataset.t===t);e.value=v;e.dispatchEvent(new Event('change'))},{ik,t,v});
const isMod=ids=>p.evaluate(ids=>ids.map(id=>!!(UPG[id]&&/^(Modificaci|Modification)/i.test(UPG[id].txt||''))),ids);
await click('[data-f="rebel"]');
// buscar una nave con >=2 ranuras que acepten modificaciones
const ships=await p.evaluate(()=>Object.entries(SHIPS).filter(([k,d])=>d.faction==='rebel'&&!d.flot).map(([k])=>k));
let done=false;
for(const k of ships){ await p.evaluate(()=>{});await click('[data-f="rebel"]');await click(`[data-inc="${k}"]`);
  let S=await sels();const withMod=[];for(const s of S){const m=await isMod(s.o);const ids=s.o.filter((id,i)=>m[i]);if(ids.length)withMod.push({s,ids})}
  if(withMod.length>=2){
    const a=withMod[0],bb=withMod[1];await setSel(a.s.ik,a.s.t,a.ids[0]);
    S=await sels();const sb=S.find(x=>x.ik===bb.s.ik&&x.t===bb.s.t);const m2=await isMod(sb.o);
    rec(`${k}: tras equipar una Modificación, la otra ranura no ofrece Modificaciones`,!m2.some(Boolean),{nuevas:sb.o.filter((id,i)=>m2[i]).slice(0,3)});
    done=true;break}
}
if(!done)rec('nave con dos ranuras que acepten Modificación',false,'no encontrada');
// copias duplicadas: buscar nave con dos ranuras del mismo tipo con cartas
let found=null;
for(const k of ships){await click('[data-f="rebel"]');await click(`[data-inc="${k}"]`);const S0=await sels();
  const byType={};for(const s of S0){const ty=s.t.split('.')[0];(byType[ty]=byType[ty]||[]).push(s)}
  const ty=Object.keys(byType).find(t=>byType[t].length>=2&&byType[t][0].o.length>=1);
  if(ty){found={k,a:byType[ty][0],b:byType[ty][1]};break}}
if(found){await setSel(found.a.ik,found.a.t,found.a.o[0]);const S1=await sels();const sb=S1.find(s=>s.ik===found.b.ik&&s.t===found.b.t);
  rec(`${found.k}: una nave no puede equipar dos copias de la misma carta`,!sb.o.includes(found.a.o[0]),{elegida:found.a.o[0],ofrece:sb.o.length});
  await click(`[data-inc="${found.k}"]`);const S2=await sels();const o2=S2.find(s=>s.ik===found.k+'#1'&&s.t===found.a.t);
  rec('la misma carta en otra nave sí se ofrece (si no es única)',!!o2&&(o2.o.includes(found.a.o[0])||!!(UPG[found.a.o[0]]&&UPG[found.a.o[0]].uniq)),{n:o2&&o2.o.length})}
else rec('nave con dos ranuras del mismo tipo',false,'no encontrada');
// un solo título por nave
S=await sels();await click('[data-f="rebel"]');await click('[data-inc="mc80"]');S=await sels();const titleSlots=S.filter(s=>s.ik==='mc80#0'&&/^title/.test(s.t));rec('una nave: una sola ranura de título',titleSlots.length===1,{n:titleSlots.length});
for(const r of res)console.log(r);console.log('pageerrors',errs);await b.close()})();
