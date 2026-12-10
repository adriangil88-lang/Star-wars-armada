/* RITR: (1) no se compra rango inferior de una habilidad que ya se tiene en rango superior; (2) bonificación por flota menor: +5 pts o elección adicional (p.21) */
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8769/index.html');await p.waitForTimeout(1200);await p.evaluate(()=>document.querySelector('#hCamp').click());await p.waitForTimeout(300);
const r=await p.evaluate(async()=>{const K=RITRC,R=RITR,U=RITRUI;const res={};
 K.C={fleets:[],map:{},cp:[0,0],actCp:[0,0],tok:[{},{}],act:1,turn:1,ph:'mgmt',used:{},elim:[],side:'rebel',battles:[],bi:0};
 const F=K.mkFleet(0,0,'rebel','F0');K.C.fleets.push(F);K.autoFleet(F,200);F.cmdr.ab=['mg2','con1'];F.cmdr.xp=20;
 const ids=U.abOpts(F).map(o=>o.a.id);res.hasMg1=ids.includes('mg1');res.hasMg3=ids.includes('mg3');res.hasCon2=ids.includes('con2');
 // bonificación: Mandalore 10/5 mejoras; diferencia 60 -> 2 extra
 F.bench=[];const G2=K.mkFleet(1,1,'empire','F1');K.C.fleets.push(G2);K.autoFleet(G2,200);
 K.C.battles=[{hf:0,af:1,loc:'Mandalore',winTeam:1,obj:'recruit_allies',at:0}];
 // forzar valores: flota humana 100 pts menos
 F.ships=F.ships.slice(0,1);F.squads=[];F.bench=[];G2.ships=G2.ships.slice();
 const diff=K.fleetVal(G2)-K.fleetVal(F);res.diff=diff;
 K.C.mg='tokdone';K.C.baseRew=[false,false];U.mgmt();
 await new Promise(r=>setTimeout(r,100));
 const o=document.querySelector('#overlay');res.t1=o.innerText.slice(0,60);
 [...o.querySelectorAll('[data-i]')][0].click();await new Promise(r=>setTimeout(r,100));
 const o2=document.querySelector('#overlay');res.t2=o2.innerText.slice(0,120);
 const a=o2.querySelector('#bA');res.hasBonusBox=!!a;if(a)a.click();await new Promise(r=>setTimeout(r,100));
 res.t3=document.querySelector('#overlay').innerText.slice(0,120);
 return res});
console.log(JSON.stringify(r));console.log('pageerrors',JSON.stringify(errs));await b.close()})()
