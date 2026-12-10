/* Campaña «Rebellion in the Rim» (libro de reglas, 36 págs.). Adaptación a 1 jugador: como permite el libro («Not Enough Players»), cada bando lleva DOS flotas
   (tú, las dos del bando 0; la IA, las dos del bando 1). Reglas (fases Estrategia/Batalla/Gestión, puntos, bases, presencia, efectos estratégicos,
   condiciones, cicatrices, veteranos, comandantes, actos y batallas decisivas) siguen el libro; las FAQ del RRG mandan sobre él. */
(function(G){
'use strict';
const R=G.RITR,KEY='armada_ritr';
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
const rnd=a=>a[Math.floor(Math.random()*a.length)];
const OPP={rebel:'empire',empire:'rebel'};const FN={rebel:'Alianza Rebelde',empire:'Imperio Galáctico'};
const IRREG=['yt1300','yt2400','yv666','firespray','jumpm','scurrg','lambda','decimator','aggr','vcx','lancer'];
let C=null,msg='';
const load=()=>{try{C=JSON.parse(localStorage.getItem(KEY))}catch(e){C=null}return C};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(C))}catch(e){}};
const TEAM=['Tu bando','Bando de la IA'];
/* ---------- valores de flota ---------- */
const upPts=id=>UPG[id]?UPG[id].pts:0;
const shipVal=r=>SHIPS[r.k].pts+(r.up||[]).reduce((a,id)=>a+upPts(id),0);
const sqVal=F=>F.squads.reduce((a,q)=>a+SQUADS[q.k].pts,0);
const fleetVal=F=>F.ships.reduce((a,r)=>a+shipVal(r),0)+sqVal(F)+(F.bench||[]).reduce((a,id)=>a+upPts(id),0);
const sqCap=v=>Math.ceil(v/3); /* FAQ RITR: los escuadrones no superan 1/3 del valor total, redondeado hacia arriba */
const isUniqSq=k=>!!(SQUADS[k].uniq||SQUADS[k].ace);
const isIrreg=k=>!isUniqSq(k)&&IRREG.includes(k);
const uniqU=id=>window.uniqUp&&window.uniqUp(id);
const nonFlot=F=>F.ships.filter(r=>!SHIPS[r.k].flot).length;
const fleets=t=>C.fleets.filter(f=>f.team===t&&!f.dead);
const teamFleets=t=>C.fleets.filter(f=>f.team===t);
const maxBases=()=>2*teamFleets(0).length+1;
/* ---------- mapa ---------- */
const loc=n=>R.LOCS.find(l=>l.n===n);
const stk=n=>C.map[n]||null;
const teamBases=t=>Object.entries(C.map).filter(([n,s])=>s.t===t&&s.k==='base').map(x=>x[0]);
const teamPres=t=>Object.entries(C.map).filter(([n,s])=>s.t===t&&s.k==='pres').map(x=>x[0]);
const areasOf=n=>loc(n).ar;
const areaBorderLocs=a=>R.LOCS.filter(l=>l.ar.length>1&&l.ar.includes(a));
const areaHasBase=(t,a)=>R.LOCS.some(l=>l.ar.includes(a)&&stk(l.n)&&stk(l.n).t===t&&stk(l.n).k==='base');
const areaCtl=a=>{const c=[0,0];R.LOCS.forEach(l=>{if(l.ar.includes(a)&&stk(l.n))c[stk(l.n).t]++});return c};
const controls=t=>{let n=0;for(let a=1;a<=5;a++){const c=areaCtl(a);if(c[t]>c[1-t]||(c[t]===c[1-t]&&c[t]>0&&C.cp[t]>C.cp[1-t]))n++}return n};
/* ---------- creación de flotas ---------- */
const mkFleet=(id,team,faction,name)=>({id,team,faction,name,cmdr:{name:'Comandante',ab:[],xp:0,spent:0},ships:[],squads:[],bench:[],objs:[],cond:null,xpLast:0,dead:false});
function upOptions(k,F,cur,allowUniq){ /* mejoras equipables en la nave k (RITR: 1 sola mejora por nave pequeña/mediana/grande) */
  const flag=F&&F.ships.indexOf(F.ships.find(r=>r.k===k))>=0&&F.flag===k;const sl=SLOT.slots(k,[]).filter(s=>s.type!=='title').map(s=>s.type);
  return Object.values(UPG).filter(u=>sl.includes(u.type)&&SLOT.ok(u.id,k,SHIPS[k].size,flag)&&(allowUniq||!uniqU(u.id))&&u.type!=='commander'&&!(C&&C.elim&&C.elim.includes(u.id)));
}
function autoFleet(F,lim){
  const fac=F.faction;const sh=Object.entries(SHIPS).filter(([k,d])=>d.faction===fac&&!k.startsWith('camp_')&&d.size!=='huge'&&d.pts<=lim*0.75);
  const nf=sh.filter(([k,d])=>!d.flot);let guard=0,v=0;F.ships=[];F.squads=[];
  const cap=sqCap(lim);
  while(guard++<60){const room=lim-v;const sq=F.squads.reduce((a,q)=>a+SQUADS[q.k].pts,0);
    const need=Math.max(0,Math.min(cap,Math.round(lim*0.28))-sq);
    const pool=sh.filter(([k,d])=>d.pts<=room-(F.ships.length?0:0)&&(!d.flot||F.ships.filter(r=>SHIPS[r.k].flot).length<2)&&F.ships.length<5&&room-d.pts>=Math.min(need,room)*0+0);
    if(!pool.length||(F.ships.length&&room<=need+10))break;
    const want=F.ships.length?pool:pool.filter(([k,d])=>!d.flot);const pick=rnd(want.length?want:pool);if(!pick)break;
    if(!F.ships.length&&pick[1].flot)continue;F.ships.push({k:pick[0],up:[],scar:0,vet:0});v+=pick[1].pts;if(v>lim*0.6&&nonFlot(F))break}
  if(!nonFlot(F)){const p=nf.sort((a,b)=>a[1].pts-b[1].pts)[0];if(p){F.ships.push({k:p[0],up:[],scar:0,vet:0})}}
  F.flag=F.ships.filter(r=>!SHIPS[r.k].flot).sort((a,b)=>SHIPS[b.k].pts-SHIPS[a.k].pts)[0].k;
  for(const r of F.ships.slice().sort(()=>Math.random()-0.5)){const room=lim-fleetVal(F)-Math.min(sqCap(lim),Math.round(lim*0.2));const o=upOptions(r.k,F,null,false).filter(u=>u.pts<=room&&u.pts>0);if(o.length&&Math.random()<0.85)r.up=[rnd(o).id]}
  guard=0;const sqs=Object.entries(SQUADS).filter(([k,d])=>d.faction===fac);
  while(guard++<40){const room=lim-fleetVal(F),room2=sqCap(lim)-sqVal(F);const o=sqs.filter(([k,d])=>d.pts<=room&&d.pts<=room2&&(!isUniqSq(k)||(!F.squads.some(q=>q.k===k)&&F.squads.filter(q=>isUniqSq(q.k)).length<2&&!(C.fleets.some(x=>x.team===F.team&&x.squads.some(q=>q.k===k))))));if(!o.length)break;const p=rnd(o);F.squads.push({k:p[0],scar:0,vet:0})}
  const cats={assault:[],defense:[],navigation:[]};G.OBJ.list.forEach(o=>{if(cats[o.cat]&&o.impl&&!R.NOREC.includes(o.id))cats[o.cat].push(o.id)});
  F.objs=['assault','defense','navigation'].map(c=>rnd(cats[c]));
  const t1=R.AB.filter(a=>a.tier===1);F.cmdr.ab=[rnd(t1).id];F.cmdr.name=rnd(['Adm. Varek','Cdte. Orlis','Cap. Thane','Adm. Soren','Cdte. Kaelin','Cap. Rhoss','Adm. Dacren'])}
function legalMsg(F,lim,team){const e=[];const v=fleetVal(F);
  if(v>lim)e.push(`supera ${lim} pts (${v})`);if(!nonFlot(F))e.push('necesita al menos 1 nave que no sea flotilla');
  if(F.ships.filter(r=>SHIPS[r.k].flot).length>2)e.push('máximo 2 flotillas');
  if(sqVal(F)>sqCap(v))e.push(`escuadrones ${sqVal(F)} > 1/3 (${sqCap(v)})`);
  if(F.squads.filter(q=>isUniqSq(q.k)).length>2)e.push('máximo 2 escuadrones únicos');
  const names=[];C.fleets.filter(f=>f.team===F.team&&f!==F).forEach(f=>f.squads.forEach(q=>{if(isUniqSq(q.k))names.push(q.k)}));F.squads.forEach(q=>{if(isUniqSq(q.k)&&names.includes(q.k))e.push('escuadrón único repetido en el bando: '+SQUADS[q.k].name);if(isUniqSq(q.k))names.push(q.k)});
  if(!F.flag||!F.ships.some(r=>r.k===F.flag))e.push('elige una insignia');
  if(F.objs.filter(Boolean).length<3)e.push('elige 3 objetivos');if(!F.cmdr.ab.length)e.push('elige la habilidad inicial del comandante');
  return e}
G.RITRC={get C(){return C},set C(v){C=v},save,load,fleetVal,shipVal,sqVal,sqCap,isUniqSq,isIrreg,uniqU,nonFlot,upOptions,autoFleet,legalMsg,mkFleet,loc,stk,teamBases,teamPres,areaHasBase,areaCtl,controls,maxBases,fleets,teamFleets,areaBorderLocs,esc,rnd,OPP,FN,TEAM,setMsg:m=>{msg=m},getMsg:()=>{const m=msg;msg='';return m}};
})(globalThis);
