/* Batallas decisivas RITR con ORÁCULO: puntos de campaña (incl. batalla climática) y mapa comparados con las reglas del libro (pp. 23-27) + Flagship (bonus climático) */
const {chromium}=require('playwright');const N=+process.argv[2]||200;
(async()=>{const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.accept().catch(()=>{}));
await p.goto('http://localhost:8769/index.html');await p.waitForTimeout(1200);await p.evaluate(()=>document.querySelector('#hCamp').click());await p.waitForTimeout(300);
const r=await p.evaluate(async({N})=>{let s=11;const rnd=()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};const ri=n=>Math.floor(rnd()*n),pick=a=>a[ri(a.length)];
 const K=RITRC,R=RITR;const LOCS=R.LOCS;const fails=[],cnt={};
 for(let i=0;i<N;i++){const id=pick(['conquest','demo','evac']),at=ri(2),win=ri(2),climax=rnd()<0.4;
  // el jugador (equipo 0) solo gana sin prompts si es asaltante en conquest; el resto se evalúa con ganador IA (equipo 1) o se omite
  if(win===0&&!(id==='conquest'&&at===0))continue;
  K.C={fleets:[],map:{},cp:[ri(5),ri(5)],actCp:[0,0],tok:[{},{}],act:1,turn:3,ph:'battle',used:{},elim:[],side:'rebel',lvl:'easy',battles:[],bi:0};
  [0,0,1,1].forEach((t,k)=>{const F=K.mkFleet(k,t,t?'empire':'rebel','F'+k);K.C.fleets.push(F);K.autoFleet(F,200)});
  const C=K.C;const def=1-at;
  LOCS.forEach(l=>{if(rnd()<0.3)C.map[l.n]={t:ri(2),k:rnd()<0.35?'base':'pres',def:'base_defense_ion_cannon'}});
  const bases=t=>LOCS.filter(l=>C.map[l.n]&&C.map[l.n].t===t&&C.map[l.n].k==='base');
  let loc=null,area=null;
  if(id!=='demo'){let bl=bases(def);if(!bl.length){const l=pick(LOCS);C.map[l.n]={t:def,k:'base',def:'base_defense_ion_cannon'};bl=[l]}loc=pick(bl).n}
  else area=1+ri(5);
  C.pv={id,at,ch:id==='evac'?def:at,loc,area,climax,diff:3};
  const cp0=C.cp.slice();
  // ---- oráculo ----
  const bonus=n=>LOCS.find(l=>l.n===n).b;let exp=[0,0];const w=win;
  if(id==='conquest'){exp[w]=w===at?2+bonus(loc):1;if(climax)exp[w]+=bonus(loc)}
  else if(id==='demo'){const elig=LOCS.filter(l=>l.ar.includes(area)&&(!C.map[l.n]||(C.map[l.n].t!==at&&C.map[l.n].k==='pres')));const top2=elig.map(l=>l.b).sort((a,b)=>b-a).slice(0,2).reduce((a,b)=>a+b,0);
   exp[w]=w===at?2+top2:1;if(climax)exp[w]+=top2}
  else{ // evac: el defensor (eligió la batalla) es el que está sitiado
   if(w===at)exp[w]=1;else{const free=LOCS.filter(l=>!C.map[l.n]||(C.map[l.n].t===w&&C.map[l.n].k==='pres'));exp[w]=2+Math.max(...free.map(l=>l.b))}
   if(climax)exp[w]+=bonus(loc)}
  const S={winner:win,scores:[100,50],ships:[],sqs:[],camp:{piv:1}};
  C.fleets.forEach(F=>{F.ships.forEach(()=>S.ships.push({owner:F.team,destroyed:false,kills:0}));F.squads.forEach(()=>S.sqs.push({owner:F.team,destroyed:false,kills:0}))});
  RITRPV.settle(S);
  const got=[C.cp[0]-cp0[0],C.cp[1]-cp0[1]];const k=id+(climax?'+climática':'');cnt[k]=(cnt[k]||0)+1;
  if(JSON.stringify(got)!==JSON.stringify(exp))fails.length<6&&fails.push({k,at,win,got,exp,loc,area});
  // mapa: conquest asaltante gana → la base pasa al asaltante; evac asaltante gana → base destruida (presencia del asaltante)
  if(id==='conquest'&&w===at&&!(C.map[loc]&&C.map[loc].t===w&&C.map[loc].k==='base'))fails.push({k:'mapa conquest',loc});
  if(id==='evac'&&w===at&&!(C.map[loc]&&C.map[loc].t===w&&C.map[loc].k==='pres'))fails.push({k:'mapa evac',loc,got:C.map[loc]});
  const ov=document.querySelector('#overlay');if(ov)ov.classList.add('hidden')}
 return {cnt,fails}},{N});
console.log('ESCENARIOS',JSON.stringify(r.cnt));console.log(r.fails.length?'FALLOS '+JSON.stringify(r.fails,null,1):'SIN DIFERENCIAS con el oráculo');console.log('pageerrors',JSON.stringify(errs));await b.close()})()
