/* RITR: el icono de recompensa limita el tipo de mejora comprable (listado por localización de RitR 4 + Flagship) */
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8769/index.html');await p.waitForTimeout(1200);await p.evaluate(()=>document.querySelector('#hCamp').click());await p.waitForTimeout(300);
const out=[];
for(const [loc,idx,exp] of [['Mandalore',0,['officer']],['Mandalore',1,['ord']],['Ord Mantell',1,['defret']],['Mustafar',0,['fsup']],['Endor',0,['wteam','wtor']],['Dantooine',0,['steam']]]){
 const r=await p.evaluate(async({loc,idx})=>{const K=RITRC,U=RITRUI;
  K.C={fleets:[],map:{},cp:[0,0],actCp:[0,0],tok:[{},{}],act:1,turn:1,ph:'mgmt',used:{},elim:[],side:'rebel',battles:[],bi:0};
  const F=K.mkFleet(0,0,'rebel','F0');K.C.fleets.push(F);K.autoFleet(F,150);F.bench=[];F.squads=[];F.ships=F.ships.slice(0,1);
  const G=K.mkFleet(1,1,'empire','F1');K.C.fleets.push(G);K.autoFleet(G,150);
  K.C.battles=[{hf:0,af:1,loc,winTeam:0,obj:'x',at:0}];K.C.mg='tokdone';K.C.baseRew=[false,false];U.mgmt();
  await new Promise(r=>setTimeout(r,80));const o=document.querySelector('#overlay');
  const bt=[...o.querySelectorAll('[data-i]')];bt[idx].click();await new Promise(r=>setTimeout(r,80));
  const sel=document.querySelector('#overlay select');if(!sel)return {err:'sin lista',t:document.querySelector('#overlay').innerText.slice(0,80)};
  const types=[...new Set([...sel.options].map(o=>(o.text.match(/\[(\w+)\]/)||[])[1]))];const bad=[...sel.options].filter(o=>{const u=UPG[o.value];return u&&u.fac&&u.fac.length&&!u.fac.includes('rebel')}).length;return {types,otraFaccion:bad}},{loc,idx});
 const ok=r.types&&r.types.every(t=>exp.includes(t))&&r.otraFaccion===0;out.push((ok?'PASS ':'FAIL ')+loc+'#'+idx+' '+JSON.stringify(r)+' esperado '+exp)}
console.log(out.join('\n'));console.log('pageerrors',JSON.stringify(errs));await b.close()})()
