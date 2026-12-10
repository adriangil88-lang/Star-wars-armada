/* Batallas decisivas RITR: Conquest/Demo/Evac, ganador humano o IA, asaltante humano o IA. Estado simulado + clics reales en la UI. */
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.accept().catch(()=>{}));
await p.goto('http://localhost:8769/index.html');await p.waitForTimeout(1200);
await p.evaluate(()=>{document.querySelector('#hCamp').click()});await p.waitForTimeout(300);
const out=[];
for(const [id,win,at] of [['conquest',0,0],['conquest',0,1],['conquest',1,0],['demo',0,0],['demo',1,0],['demo',0,1],['evac',0,1],['evac',1,1]]){
 const r=await p.evaluate(async({id,win,at})=>{
  const K=RITRC,R=RITR;const mk=(i,t)=>{const F=K.mkFleet(i,t,t?'empire':'rebel','F'+i);K.C=K.C||{};return F};
  K.C={fleets:[],map:{},cp:[3,5],actCp:[1,1],tok:[{},{}],act:1,turn:3,ph:'battle',used:{},elim:[],side:'rebel',lvl:'easy',battles:[],bi:0};
  [0,0,1,1].forEach((t,i)=>{const F=mk(i,t);K.C.fleets.push(F);K.autoFleet(F,200)});
  K.C.fleets.forEach(F=>{F.vet=0});
  // mapa: base propia y enemiga; presencia enemiga
  K.C.map['Ord Mantell']={t:0,k:'base',def:'base_defense_ion_cannon'};K.C.map['Sullust']={t:1,k:'base',def:'base_defense_ion_cannon'};K.C.map['Yavin']={t:1,k:'pres'};K.C.map['Atollon']={t:0,k:'pres'};
  const p0={id,at,ch:at===0?0:1,diff:2,climax:false};
  if(id==='conquest')p0.loc=at===0?'Sullust':'Ord Mantell';
  if(id==='evac'){p0.loc=at===1?'Ord Mantell':'Sullust'}
  if(id==='demo')p0.area=2;
  K.C.pv=p0;K.C.pv.at=at;
  const S={winner:win,scores:[100,40],ships:[],sqs:[],camp:{piv:1}};
  K.C.fleets.forEach(F=>{F.ships.forEach(r=>S.ships.push({owner:F.team,destroyed:false,kills:0}));F.squads.forEach(q=>S.sqs.push({owner:F.team,destroyed:false,kills:0}))});
  const before=JSON.stringify({cp:K.C.cp,tok:K.C.tok});
  RITRPV.settle(S);
  const log=[];
  for(let n=0;n<25;n++){await new Promise(r=>setTimeout(r,40));const o=document.querySelector('#overlay');if(!o||o.classList.contains('hidden'))break;
   const t=o.innerText.slice(0,50).replace(/\n/g,' ');
   const cb=[...o.querySelectorAll('input[type=checkbox]')];if(cb.length){cb.slice(0,2).forEach(c=>c.checked=true)}
   const bs=[...o.querySelectorAll('button')].filter(b=>!b.disabled&&b.offsetParent);
   const sel=o.querySelector('select');if(sel&&sel.options.length>1){sel.selectedIndex=1}
   const pri=bs.find(b=>/Colocar|Terminar|Añadir|Continuar|Ninguno|No elegir/.test(b.innerText))||bs[0];
   if(!pri)break;log.push(t+' → '+pri.innerText.slice(0,25));pri.click()}
  return {cp:K.C.cp,tok:K.C.tok,map:JSON.stringify(K.C.map),act:K.C.act,ph:K.C.ph,log}},{id,win,at});
 out.push(id+' win='+win+' at='+at+' → '+JSON.stringify(r).slice(0,700))}
console.log(out.join('\n'));console.log('pageerrors',JSON.stringify(errs));await b.close()})()
