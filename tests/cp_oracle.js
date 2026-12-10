/* Campaña RITR: pruebas con ORÁCULO. Cada resultado del motor se compara con una reimplementación independiente de las reglas del libro
   (pp. 14-23, 28) en cientos de escenarios aleatorios con semilla. Cubre: condiciones, objetivos asaltables, iniciativa, efectos de batalla (PC/mapa),
   fichas estratégicas, XP, refit (cicatrices/retiradas), control de áreas, fin de acto y compra de habilidades. */
const {chromium}=require('playwright');
const N=+process.argv[2]||300,SEED=+process.argv[3]||7;
(async()=>{const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.accept().catch(()=>{}));
await p.goto('http://localhost:8769/index.html');await p.waitForTimeout(1200);await p.evaluate(()=>document.querySelector('#hCamp').click());await p.waitForTimeout(300);
const res=await p.evaluate(async({N,SEED})=>{
 let s=SEED;const rnd=()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
 const ri=n=>Math.floor(rnd()*n),pick=a=>a[ri(a.length)];
 const K=RITRC,R=RITR,U=RITRUI;const LOCS=R.LOCS;const L=n=>LOCS.find(l=>l.n===n);
 const fails={},cnt={};const bad=(k,m)=>{fails[k]=fails[k]||[];if(fails[k].length<3)fails[k].push(m)};const ok=k=>cnt[k]=(cnt[k]||0)+1;
 const eq=(k,a,b,ctx)=>{ok(k);if(JSON.stringify(a)!==JSON.stringify(b))bad(k,JSON.stringify({engine:a,libro:b,ctx}))};
 const newC=()=>{K.C={fleets:[],map:{},cp:[0,0],actCp:[0,0],tok:[{},{}],diplo:[null,null],act:1,turn:1,ph:'battle',used:{},elim:[],side:'rebel',lvl:'easy',battles:[],bi:0};
  [0,0,1,1].forEach((t,i)=>{const F=K.mkFleet(i,t,t?'empire':'rebel','F'+i);K.C.fleets.push(F);K.autoFleet(F,200)});return K.C};
 const randMap=(C,density)=>{C.map={};LOCS.forEach(l=>{if(rnd()<density)C.map[l.n]={t:ri(2),k:rnd()<0.4?'base':'pres',def:'base_defense_ion_cannon'}})};
 // ----- ORÁCULO del libro -----
 const bookCond=(C,F,l,role)=>{const t=F.team,st=n=>C.map[n]||null,unocc=!st(l.n);const out=[];
  const baseIn=(tt,a)=>LOCS.some(x=>x.ar.includes(a)&&st(x.n)&&st(x.n).t===tt&&st(x.n).k==='base');
  if(role==='asl'&&unocc&&C.diplo[1-t]&&l.ar.includes(C.diplo[1-t]))out.push('morale');
  if(!l.ar.some(a=>baseIn(t,a))){let ex=false;
   for(const a of l.ar)for(const j of R.ADJ[a]){if(!baseIn(t,j))continue;
     if(LOCS.some(x=>x.ar.includes(a)&&x.ar.includes(j)&&st(x.n)&&st(x.n).t===t))ex=true;
     if(role==='asl'&&F.cmdr.ab.includes('ir'))ex=true}
   if(role==='def'&&F.cmdr.ab.includes('rd'))ex=true;
   if(!ex)out.push('fuel')}
  if(role==='def'&&l.ar.some(a=>LOCS.filter(x=>x.ar.length>1&&x.ar.includes(a)).every(x=>st(x.n)&&st(x.n).t!==t)))out.push('supplies');
  return out.sort()};
 // 1) condiciones
 for(let i=0;i<N*2;i++){const C=newC();randMap(C,rnd()*0.6);C.diplo=[rnd()<0.4?1+ri(5):null,rnd()<0.4?1+ri(5):null];
  const F=pick(C.fleets);F.cmdr.ab=pick([[],['ir'],['rd'],['ir','rd']]);const l=pick(LOCS),role=pick(['asl','def']);
  eq('condiciones',U.cond(F,l,role,!C.map[l.n]).slice().sort(),bookCond(C,F,l,role),{loc:l.n,role,team:F.team,ab:F.cmdr.ab})}
 // 2) objetivos asaltables
 for(let i=0;i<N;i++){const C=newC();randMap(C,rnd()*0.9);const team=ri(2);const F=C.fleets.find(f=>f.team===team);
  const targeted=LOCS.filter(()=>rnd()<0.15).map(l=>l.n);const enemyA=[rnd()<0.5,rnd()<0.5];
  C.st={targeted,enemyA,pairs:[],used:[]};C.diplo=[rnd()<0.3?1+ri(5):null,rnd()<0.3?1+ri(5):null];F.cond=rnd()<0.3?'morale':null;
  const eng=U.targets(team,F).map(l=>l.n).sort();
  const free=LOCS.filter(l=>!C.map[l.n]&&!targeted.includes(l.n)),en=LOCS.filter(l=>C.map[l.n]&&C.map[l.n].t!==team&&!targeted.includes(l.n));
  let exp=free.slice();if(!enemyA[team]||!free.length)exp=exp.concat(en);
  if(F.cond==='morale'&&C.diplo[1-team])exp=exp.filter(l=>!l.ar.includes(C.diplo[1-team]));
  eq('objetivos asaltables',eng,exp.map(l=>l.n).sort(),{team,enemyA,libres:free.length})}
 // 3) iniciativa
 for(let i=0;i<60;i++){const C=newC();C.cp=[ri(8),ri(8)];C.side=pick(['rebel','empire']);C.st=null;U.strategy();
  const exp=C.cp[0]<C.cp[1]?0:C.cp[1]<C.cp[0]?1:(C.side==='rebel'?0:1);eq('iniciativa',C.init,exp,{cp:C.cp,side:C.side});document.querySelector('#overlay')&&0}
 // 4) efectos de batalla: PC y mapa
 for(let i=0;i<N;i++){const C=newC();randMap(C,0.35);
  const bases=t=>LOCS.filter(l=>C.map[l.n]&&C.map[l.n].t===t&&C.map[l.n].k==='base').length;
  for(const t of [0,1])while(bases(t)<3){const l=pick(LOCS);if(!C.map[l.n])C.map[l.n]={t,k:'base',def:'base_defense_ion_cannon'}}
  C.cp=[ri(5),ri(5)];C.actCp=C.cp.slice();C.tok=[{},{}];const used=new Set(),bt=[];
  for(let k=0;k<2;k++){const at=ri(2);const cand=LOCS.filter(l=>!used.has(l.n)&&(!C.map[l.n]||C.map[l.n].t!==at));const l=pick(cand);used.add(l.n);
   const hf=C.fleets.find(f=>f.team===0).id,af=C.fleets.find(f=>f.team===1).id;bt.push({a:at===0?hf:af,d:at===0?af:hf,hf,af,at,loc:l.n,winTeam:ri(2),obj:'x',done:true,tk:[{destiny:0,spynet:0},{destiny:0,spynet:0}]})}
  C.battles=bt;const before=JSON.parse(JSON.stringify({map:C.map,cp:C.cp}));
  // oráculo
  const emap=JSON.parse(JSON.stringify(C.map)),ecp=C.cp.slice();const newPres=[[],[]];
  for(const b of bt){const l=L(b.loc),s=emap[b.loc],w=b.winTeam,as=b.at;
   if(!s){emap[b.loc]={t:w,k:'pres'};ecp[w]+=1;newPres[w].push(b.loc)}
   else if(s.k==='pres'){if(w===as){emap[b.loc]={t:w,k:'pres'};newPres[w].push(b.loc)}ecp[w]+=1}
   else{if(w===as){emap[b.loc]={t:w,k:'pres'};ecp[w]+=1+l.b;newPres[w].push(b.loc)}else ecp[w]+=2}}
  C.mg=1;U.mgmt();
  const strip=m=>{const o={};for(const k in m)o[k]={t:m[k].t,k:m[k].k};return o};
  eq('efectos de batalla: PC',C.cp,ecp,{bt:bt.map(x=>[x.loc,x.at,x.winTeam,before.map[x.loc]||null])});
  eq('efectos de batalla: PC del acto',C.actCp,ecp,{});
  eq('efectos de batalla: mapa',strip(C.map),strip(emap),{});
  // fichas estratégicas (IA: 1 por localización con efecto; humano: las de 1 efecto automáticas)
  const locsOf=t=>LOCS.filter(l=>emap[l.n]&&emap[l.n].t===t&&(emap[l.n].k==='base'||newPres[t].includes(l.n))&&l.ef.length);
  const sum=o=>Object.values(o).reduce((a,x)=>a+x,0);
  eq('fichas estratégicas IA',sum(C.tok[1]),locsOf(1).length,{});
  eq('fichas estratégicas jugador (1 efecto)',sum(C.tok[0]),locsOf(0).filter(l=>l.ef.length===1).length,{});
  document.querySelector('#overlay')&&0}
 // 5) XP, cicatrices y veteranos tras batalla (settle)
 for(let i=0;i<N/2;i++){const C=newC();randMap(C,0.3);const H=C.fleets[0],A=C.fleets[2];
  // flotas con valores controlados
  const win=ri(2),sc=[ri(300),ri(300)];if(win===0&&sc[0]<=sc[1])sc[0]=sc[1]+1+ri(200);if(win===1&&sc[1]<=sc[0])sc[1]=sc[0]+1+ri(200);
  const S={winner:win,scores:sc,ships:[],sqs:[],camp:{bi:0,tk:null}};
  [H,A].forEach((F,pi)=>{F.ships.forEach(r=>S.ships.push({owner:pi,destroyed:rnd()<0.3,kills:0}));F.squads.forEach(q=>S.sqs.push({owner:pi,destroyed:rnd()<0.3,kills:0}))});
  C.battles=[{a:0,d:2,hf:0,af:2,at:0,loc:'Mandalore',obj:'x',tk:[{destiny:0,spynet:0},{destiny:0,spynet:0}]}];C.bi=0;
  const vH=K.fleetVal(H),vA=K.fleetVal(A);const x0=[H.cmdr.xp,A.cmdr.xp];
  const exp=[0,1].map(pl=>{let xp=1;const won=win===pl;if(!won)xp+=1;else xp+=Math.floor((sc[pl]-sc[1-pl])/75);const mine=pl===0?vH:vA,their=pl===0?vA:vH;if(mine<their)xp+=Math.floor((their-mine)/25);return xp});
  // cicatrices esperadas: destruidas (no apartadas/retiradas)
  const expScarShips=[H,A].map((F,pi)=>F.ships.map((r,i)=>S.ships.filter(x=>x.owner===pi)[i].destroyed?1:0));
  U.settle(S);
  eq('XP del comandante',[H.cmdr.xp-x0[0],A.cmdr.xp-x0[1]],exp,{win,sc,vH,vA});
  eq('cicatrices de naves',[H.ships.map(r=>r.scar|0),A.ships.map(r=>r.scar|0)],expScarShips,{})}
 // 6) refit: cicatrices y retiradas por base, Low Supplies, Repair Expert
 for(let i=0;i<N/2;i++){const C=newC();randMap(C,0.4);C.tok=[{repair:0},{}];const F=C.fleets[0];F.cond=pick([null,null,'supplies','fuel']);F.cmdr.ab=pick([['mg1'],['re'],['re','mg1']]);
  const nb=LOCS.filter(l=>C.map[l.n]&&C.map[l.n].t===0&&C.map[l.n].k==='base').length;
  C.fleets.filter(f=>f.team===1).forEach(f=>{f.dead=false});
  U.refitAll();const st=F.rf;
  if(!st){bad('refit',{err:'sin F.rf'});continue}
  eq('refit: cicatrices que se pueden quitar',st.scar,Math.max(0,nb-(F.cond==='supplies'?1:0))+(F.cmdr.ab.includes('re')?1:0),{nb,cond:F.cond,ab:F.cmdr.ab});
  eq('refit: tipos que se pueden retirar',st.rm,nb,{nb});
  document.querySelector('#overlay')&&0}
 // 7) control de áreas
 for(let i=0;i<N/2;i++){const C=newC();randMap(C,rnd()*0.7);C.cp=[ri(9),ri(9)];
  const ctl=t=>{let n=0;for(let a=1;a<=5;a++){const c=[0,0];LOCS.forEach(l=>{if(l.ar.includes(a)&&C.map[l.n])c[C.map[l.n].t]++});if(c[t]>c[1-t]||(c[t]===c[1-t]&&c[t]>0&&C.cp[t]>C.cp[1-t]))n++}return n};
  eq('control de áreas',[K.controls(0),K.controls(1)],[ctl(0),ctl(1)],{})}
 // 8) fin de acto: 4 PC en el acto con cuatro flotas
 for(let i=0;i<60;i++){const C=newC();C.actCp=[ri(7),ri(7)];C.ph='mgmt';C.mgPiv=false;U.actCheck();
  const end=C.actCp[0]>=4||C.actCp[1]>=4;eq('fin de acto (4 PC con 4 flotas)',C.ph==='pivot',end,{act:C.actCp})}
 // 9) compra de habilidades de comandante
 const TIER={me1:1,me2:2,me3:3,re:1,inf1:1,inf2:2,inf3:3,con1:1,con2:2,con3:3,mg1:1,mg2:2,mg3:3,ag1:1,ag2:2,ion:2,oe:2,rd:1,ir:1,as:2,cs:2,cb:2,mn1:1,mn2:2,mn3:3,rh1:1,rh2:2,mc1:1,mc2:2,mc3:3,rdep:1,fgl:2};
 const COST={me1:3,me2:3,me3:4,re:2,inf1:2,inf2:3,inf3:4,con1:2,con2:3,con3:3,mg1:3,mg2:3,mg3:4,ag1:3,ag2:3,ion:3,oe:3,rd:2,ir:2,as:3,cs:3,cb:4,mn1:3,mn2:4,mn3:4,rh1:2,rh2:3,mc1:3,mc2:3,mc3:4,rdep:2,fgl:4};
 const line=id=>id.replace(/\d$/,''),prev=id=>/\d$/.test(id)&&+id.slice(-1)>1?line(id)+(+id.slice(-1)-1):null;
 const ids=Object.keys(TIER);
 for(let i=0;i<N;i++){const C=newC();const F=C.fleets[0];let own=[],tier=0;const tries=ri(4);
  for(let k=0;k<tries;k++){const a=pick(ids);if(own.includes(a)||tier+TIER[a]>4||(prev(a)&&!own.includes(prev(a))))continue;own.push(a);tier+=TIER[a]}
  F.cmdr.ab=own.slice();F.cmdr.xp=ri(6);
  const eng=U.abOpts(F).map(o=>o.a.id+(o.rep?'>'+o.rep:'')).sort();
  const exp=[];for(const a of ids){if(own.includes(a)||COST[a]>F.cmdr.xp)continue;
   if(own.some(x=>line(x)===line(a)&&TIER[x]>TIER[a]))continue; // no rango inferior de una línea que ya tienes en superior
   if(prev(a)){if(!own.includes(prev(a)))continue;if(tier-TIER[prev(a)]+TIER[a]<=4)exp.push(a+'>'+prev(a))}
   else{if(tier+TIER[a]<=4)exp.push(a);for(const x of own)if(x!==a&&line(x)!==line(a)&&tier-TIER[x]+TIER[a]<=4)exp.push(a+'>'+x)}}
  // el motor admite sustituir una habilidad por otra distinta (también de otra línea); comparamos tras normalizar
  const norm=a=>[...new Set(a)].sort();eq('habilidades comprables',norm(eng.filter(x=>!x.includes('>')||true)),norm(exp),{own,xp:F.cmdr.xp})}
 return {cnt,fails}},{N,SEED});
console.log('COMPROBACIONES:',JSON.stringify(res.cnt));
const nf=Object.keys(res.fails).length;console.log(nf?'FALLOS:':'SIN DIFERENCIAS con el oráculo');if(nf)console.log(JSON.stringify(res.fails,null,1).slice(0,5000));
console.log('pageerrors',JSON.stringify(errs));await b.close()})()
