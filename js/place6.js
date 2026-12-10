/* v188: colocación de obstáculos, estaciones y fichas de objetivo exactamente como indica cada carta de objetivo.
   El jugador que le toca coloca haciendo clic en el mapa (validación con las restricciones de la carta); la IA coloca al azar en una posición legal. */
(function(G){
const A=G.Armada,MM=G.MM,OBJ=G.OBJ;if(!A||!MM||!OBJ)return;const defs=OBJ.defs,H=A.promptH||(A.promptH={});
const Dn=n=>MM.DIST[n-1];
const SZ={asteroid:46,debris:42,station:34,dust:44,purrgil:30,rift:38};
const NM={asteroid:'campo de asteroides',debris:'campo de escombros',station:'estación',dust:'campo de polvo',purrgil:'purrgil',rift:'grieta gravitatoria'};
const rep=(t,n)=>Array(n).fill(t),STD=[...rep('asteroid',3),...rep('debris',2)],ST6=[...STD,'station'];
const ST_ED={edge:5,sepObs:1}; // estación: más allá de distancia 5 de ambos bordes y de distancia 1 de todos los obstáculos
/* ---------- tabla de objetivos (texto de la carta) ----------
   obs: grupos de obstáculos {types, by:'alt'|'alt1'|'second'|'first', c:{restricciones}, cT:{tipo:{restricciones}}, fixed:'center'}
   toks: grupos de fichas {n, by:'second'|'first'|'alt2'|'alt1', c, move:true, label}; tokAfter: igual pero tras el despliegue
   Restricciones c: area ('setup' por defecto | 'play'), edge (más allá de distancia N de los bordes del jugador; obstáculos: 3 por defecto),
   edge1 (más allá de N del borde del primer jugador), near1 (a distancia ≤N del borde del primer jugador), sepObs, sepTok, nearObs, nearStation, stDist:[a,b], tokWithin, setupEdge, xmin/xmax (distancia N de un borde de 3') */
const SPEC={
 blockade_run:{obs:[{types:ST6,by:'second',c:{edgeMM:609.6,sepObs:1,area:'play'}}]}, /* RRG Short Player Edges: el segundo jugador coloca todos los obstáculos más allá de 2 reglas de rango de ambos bordes */
 hyperlane_raid:{obs:[{types:ST6,by:'second',c:{edgeMM:609.6,sepObs:1,area:'play'}}]},
 intel_sweep:{toks:[{n:5,by:'alt2',c:{area:'play',edge:5,sepTok:3}}]},
 sensor_net:{toks:[{n:4,by:'alt1',c:{area:'setup',edge:5,sepTok:3}}]},
 targeting_beacons:{toks:[{n:4,by:'alt2',c:{area:'setup'}}]},
 fire_lanes:{toks:[{n:3,by:'second',c:{area:'setup',edge:4}},{n:3,by:'first',move:true,c:{moveMax:2}}]},
 planetary_ion_cannon:{toks:[{n:3,by:'second',c:{area:'play',edge:5}}]},
 hyperspace_assault:{toks:[{n:3,by:'second',c:{area:'play',edge:3}}]},
 capture_the_vip:{toks:[{n:1,by:'second',c:{area:'setup',nearObs:1,edge:5,setupEdge:5}}]},
 navigational_hazards:{obs:[{types:STD,by:'alt'},{types:['station'],by:'second',c:ST_ED}]},
 volatile_cargo:{obs:[{types:STD,by:'alt'}]},
 recruit_allies:{obs:[{types:STD,by:'alt'}]},
 double_agent:{obs:[{types:STD,by:'alt'}]},
 hyperspace_migration:{obs:[{types:STD,by:'alt'}],toks:[{n:1,by:'second',c:{area:'play',xmax:1}},{n:1,by:'second',c:{area:'play',xmin:1}}]},
 infested_fields:{obs:[{types:STD,by:'alt'}],post:S=>{for(const o of S.obstacles)o.tok=1}},
 jamming_barrier:{obs:[{types:[...rep('asteroid',3),...rep('dust',2)],by:'alt'}],replaceAfter:1,tokAfter:[{n:1,by:'second',c:{area:'setup'}},{n:1,by:'second',c:{area:'setup',tokWithin:5}}]},
 salvage_run:{obs:[{types:['station'],by:'second',fixed:'center'},{types:[...STD,...rep('dust',2)],by:'alt',c:{stDist:[1,5]}}],toks:[{n:4,by:'second',c:{area:'setup',nearStation:1,sepTok:1}}]},
 minefields:{obs:[{types:ST6,by:'second',c:{edge:0,sepObs:5}}],toks:[{n:6,by:'second',c:{area:'setup',nearObs:1,sepTok:1}}]},
 steal_supplies:{obs:[{types:STD,by:'second'},{types:['station'],by:'second',c:{edge:3,sepObs:1}}]},
 holonet_override:{obs:[{types:ST6,by:'second',cT:{station:ST_ED}}]},
 independent_station:{obs:[{types:[...rep('asteroid',3),...rep('dust',2)],by:'alt'},{types:['station'],by:'second',c:ST_ED}]},
 base_defense_armed_station:{obs:[{types:STD,by:'alt'},{types:['station'],by:'second',c:{edge1:5,sepObs:1,edge:0}}]},
 station_assault:{obs:[{types:STD,by:'alt'},{types:['station','station'],by:'second',c:{edge:3,sepObs:1}}]},
 show_of_force:{obs:[{types:STD,by:'alt'},{types:['station','station'],by:'second',c:{edge:3,sepObs:1}}]},
 contested_outpost:{obs:[{types:STD,by:'alt'},{types:['station'],by:'second',c:ST_ED}]},
 doomed_station:{obs:[{types:['rift'],by:'second',fixed:'center'},{types:STD,by:'alt1'},{types:['station'],by:'second',c:ST_ED}]},
 dangerous_territory:{obs:[{types:ST6,by:'alt',c:{edge:5}}],post:S=>{for(const o of S.obstacles)o.tok=1}},
 rift_ambush:{obs:[{types:[...STD,'rift',...rep('dust',2)],by:'second',cT:{rift:{edge:5}}}]},
 rift_assault:{obs:[{types:[...STD,'rift'],by:'alt'}]},
 ion_storm:{obs:[{types:STD,by:'second',c:{edge:5}}]},
 asteroid_tactics:{obs:[{types:STD,by:'second'}]},
 hired_scum:{obs:[{types:STD,by:'second'}]},
 marked_for_destruction:{obs:[{types:[...rep('debris',2),...rep('dust',2)],by:'alt'},{types:rep('purrgil',2),by:'second',c:ST_ED}]},
 abandoned_mining_facility:{obs:[{types:['station'],by:'second',fixed:'center'},{types:[...rep('debris',2),...rep('purrgil',2),...rep('dust',2)],by:'alt',c:{stDist:[2,5]}}]},
 asteroids:{obs:[{types:[...rep('asteroid',6),...rep('debris',2)],by:'alt'}]},
 nebula_outskirts:{obs:[{types:[...rep('debris',2),'station',...rep('dust',2)],by:'alt'}]},
 close_range_intel_scan:{obs:[{types:[...ST6,...rep('dust',2)],by:'alt'}]},
 volatile_deposits:{obs:[{types:[...STD,...rep('dust',2)],by:'alt'}]},
 surprise_attack:{obs:[{types:['station'],by:'second',c:{near1:5}},{types:STD,by:'alt'}]}
};
A.PLSPEC=SPEC;
/* ---------- geometría y validación ---------- */
const fy=(S,y)=>S.first===0?MM.H-y:y; // distancia en y al borde del primer jugador
function valid(S,t,x,y){
 if(t.kind==='omove'){const o=S.obstacles.find(z=>z.pid===t.pid);if(!o)return 'sin obstáculo';const d=Math.hypot(x-o.x,y-o.y);if(d>Dn(t.max||2)+0.5)return `como máximo a distancia ${t.max||2} de su posición actual`;
  const np=o.poly.map(q=>[q[0]+x-o.x,q[1]+y-o.y]);
  for(const sh of S.ships)if(!sh.destroyed&&sh.x>-1000&&G.satOverlap(np,A.basePoly(sh)))return 'no puede solaparse con una nave';
  for(const q of S.sqs)if(!q.destroyed&&q.x>-1000&&G.polyDist(np,G.circlePoly(q.x,q.y,MM.SQ_R))<=0)return 'no puede solaparse con un escuadrón';
  for(const z of S.obstacles)if(z!==o&&G.satOverlap(np,z.poly))return 'no puede solaparse con otro obstáculo';
  for(const k of (S.obj&&S.obj.tokens)||[])if(Math.hypot(k.x-x,k.y-y)<o.r)return 'no puede solaparse con una ficha';return null}
 if(t.kind==='opl'){const k=S.obj.tokens[t.tok],r=SZ[t.type]||30;if(!k)return 'sin ficha';if(!(x+r<=0||x-r>=MM.W))return 'debe quedar fuera del área de juego';
  const poly=[];for(let i=0;i<7;i++){const an=i/7*6.283;poly.push([x+r*Math.cos(an),y+r*Math.sin(an)])}
  if(G.polyDist(poly,G.circlePoly(k.x,k.y,0.5))>Dn(1))return 'debe estar a distancia 1 de la ficha de objetivo';return null}
 const c=Object.assign({},t.c||{},((t.cT||{})[t.type])||{}),isO=t.kind==='obs',r=isO?SZ[t.type]:0,sx=MM.setupX();
 if(c.moveMax){const k=S.obj.tokens[t.idx];if(Math.hypot(k.x-x,k.y-y)>Dn(c.moveMax))return `debe quedar a distancia ${c.moveMax} o menos de su posición actual`;if(x<4||y<4||x>MM.W-4||y>MM.H-4)return 'fuera del área de juego';return null}
 const ar=c.area==='play'?[0,MM.W]:sx;
 if(x-r<ar[0]||x+r>ar[1])return c.area==='play'?'fuera del área de juego':'debe estar dentro del área de preparación';
 const e=c.edge==null?(isO?3:0):c.edge,m=c.edgeMM!=null?c.edgeMM:(e?Dn(e):0);
 if(y-r<m||y+r>MM.H-m)return e?`debe estar más allá de distancia ${e} de los bordes de los jugadores`:'fuera del área de juego';
 if(c.edge1&&fy(S,y)-r<=Dn(c.edge1))return `debe estar más allá de distancia ${c.edge1} del borde del primer jugador`;
 if(c.near1&&fy(S,y)-r>Dn(c.near1))return `debe estar a distancia 1–${c.near1} del borde del primer jugador`;
 if(c.setupEdge){const k=Dn(c.setupEdge);if(x<sx[0]+k||x>sx[1]-k||y<k||y>MM.H-k)return `debe estar más allá de distancia ${c.setupEdge} de los bordes del área de preparación`}
 if(c.xmax&&x>Dn(c.xmax))return `debe estar a distancia ${c.xmax} del borde de 3' izquierdo`;if(c.xmin&&x<MM.W-Dn(c.xmin))return `debe estar a distancia ${c.xmin} del borde de 3' derecho`;
 const sep=c.sepObs==null?(isO?1:0):c.sepObs;
 for(const o of S.obstacles){if(isO){if(sep&&Math.hypot(o.x-x,o.y-y)<o.r+r+Dn(sep)*0.9)return `debe estar a más de distancia ${sep} de otro obstáculo`;if(!sep&&Math.hypot(o.x-x,o.y-y)<o.r+r)return 'se solapa con otro obstáculo'}
  else if(sep&&G.polyDist(G.circlePoly(x,y,0.5),o.poly)<=Dn(sep))return `debe estar a más de distancia ${sep} de los obstáculos`}
 if(c.nearObs&&!S.obstacles.some(o=>G.polyDist(G.circlePoly(x,y,0.5),o.poly)<=Dn(c.nearObs)))return `debe estar a distancia ${c.nearObs} de un obstáculo`;
 const st=S.obstacles.find(o=>o.type==='station');
 if(c.nearStation&&(!st||G.polyDist(G.circlePoly(x,y,0.5),st.poly)>Dn(c.nearStation)))return `debe estar a distancia ${c.nearStation} de la estación`;
 if(c.stDist&&isO){if(!st)return 'falta la estación';const dd=Math.hypot(st.x-x,st.y-y)-st.r-r,[a,b]=c.stDist;if(dd>Dn(b)||(a>1&&dd<=Dn(a-1)))return `debe estar a distancia ${a}–${b} de la estación`}
 if(!isO&&S.obj){const T=S.obj.tokens||[];if(c.sepTok&&T.some((k,i)=>i!==t.idx&&Math.hypot(k.x-x,k.y-y)<=Dn(c.sepTok)))return `debe estar a más de distancia ${c.sepTok} de las demás fichas de objetivo`;
  if(c.tokWithin&&T.length){const k=T[T.length-1];if(Math.hypot(k.x-x,k.y-y)>Dn(c.tokWithin))return `debe estar a distancia 1–${c.tokWithin} de la otra ficha de objetivo`}}
 return null}
function snap(S,t,x,y){ // 'hacia': el movimiento se mide en línea recta hacia el objetivo, entre la distancia mínima y la máxima
 if(t.kind!=='omove'||!t.toward)return {x,y};const o=S.obstacles.find(z=>z.pid===t.pid);if(!o)return {x,y};const tg=t.toward;let dx=tg.x-o.x,dy=tg.y-o.y;const L=Math.hypot(dx,dy)||1;dx/=L;dy/=L;
 let d=(x-o.x)*dx+(y-o.y)*dy;const mn=t.min?Dn(t.min):0,mx=Dn(t.max||2);d=Math.max(mn,Math.min(mx,d));d=Math.min(d,Math.max(0,L-o.r+4)); return {x:o.x+dx*d,y:o.y+dy*d}}
A.PLAFTER=A.PLAFTER||{};A.PLGOAL=A.PLGOAL||{};
function auto(S,t){if(t.kind==='omove'){const o=S.obstacles.find(z=>z.pid===t.pid);if(!o)return {x:0,y:0};let g=t.toward?{x:t.toward.x,y:t.toward.y}:(t.goal&&A.PLGOAL[t.goal]?A.PLGOAL[t.goal](S,t,o):null);
   if(!g)return {x:o.x,y:o.y};let dx=g.x-o.x,dy=g.y-o.y;const L=Math.hypot(dx,dy)||1;dx/=L;dy/=L;const mx=Dn(t.max||2),mn=t.min?Dn(t.min):0;
   for(let d=Math.min(mx,Math.max(0,L-o.r*0.5));d>=mn-0.01;d-=8){const x=o.x+dx*d,y=o.y+dy*d;if(!valid(S,t,x,y))return {x,y}}
   return {x:o.x,y:o.y}}
 if(t.kind==='opl'){const k=S.obj.tokens[t.tok],r=SZ[t.type]||30,left=k.x<MM.W/2;return {x:left?-r-6:MM.W+r+6,y:k.y}}
 const c=Object.assign({},t.c||{},((t.cT||{})[t.type])||{}),sx=MM.setupX(),r=t.kind==='obs'?SZ[t.type]:0;
 if(t.fixed==='center')return {x:(sx[0]+sx[1])/2,y:MM.H/2};
 if(t.kind==='move'){const k=S.obj.tokens[t.idx],own=S.ships.filter(s=>!s.destroyed&&s.owner===t.p&&s.x>-1000);let cx=k.x,cy=k.y;
  if(t.away){const sh=A.byId(S,t.away);if(sh){const d=Math.hypot(k.x-sh.x,k.y-sh.y)||1,l=Dn(c.moveMax)*0.95;return {x:Math.min(MM.W-10,Math.max(10,k.x+(k.x-sh.x)/d*l)),y:Math.min(MM.H-10,Math.max(10,k.y+(k.y-sh.y)/d*l))}}}
  if(own.length){cx=own.reduce((a,s)=>a+s.x,0)/own.length;cy=own.reduce((a,s)=>a+s.y,0)/own.length}
  const d=Math.hypot(cx-k.x,cy-k.y)||1,l=Math.min(d,Dn(c.moveMax)*0.95);return {x:k.x+(cx-k.x)/d*l,y:k.y+(cy-k.y)/d*l}}
 const ar=c.area==='play'?[0,MM.W]:sx;
 for(let relax=0;relax<=6;relax++){const tt=relax?Object.assign({},t,{c:Object.assign({},t.c,{sepObs:Math.max(0,(c.sepObs==null?(t.kind==='obs'?1:0):c.sepObs)-relax),sepTok:c.sepTok?Math.max(0,c.sepTok-relax):0,nearObs:c.nearObs?c.nearObs+relax:0})}):t;
  for(let k=0;k<1500;k++){const x=ar[0]+r+S.rn()*(ar[1]-ar[0]-2*r),y=r+S.rn()*(MM.H-2*r);if(!valid(S,tt,x,y))return {x,y}}}
 return {x:(ar[0]+ar[1])/2,y:MM.H/2}}
/* ---------- ejecución ---------- */
let GID=0;
function commit(S,t,pt){const {x,y}=pt;
 if(t.kind==='omove'){const o=S.obstacles.find(z=>z.pid===t.pid);if(!o)return;const dx=x-o.x,dy=y-o.y;if(Math.hypot(dx,dy)>0.5){o.x=x;o.y=y;o.poly=o.poly.map(q=>[q[0]+dx,q[1]+dy]);A.ev(S,'obj',`${S.players[t.p].name} mueve un purrgil`,{who:t.p});if(t.after&&A.PLAFTER[t.after])A.PLAFTER[t.after](S,t,o)}return}
 if(t.kind==='opl'){const r=SZ[t.type]||30,poly=[];for(let i=0;i<7;i++){const an=i/7*6.283,q=r*(0.85+0.3*S.rn());poly.push([x+q*Math.cos(an),y+q*Math.sin(an)])}
  S.obstacles.push({type:t.type,x,y,r,poly,pid:(S.pidN=(S.pidN||0)+1)});A.ev(S,'obj',`${S.players[t.p].name} coloca un ${NM[t.type]} fuera del área de juego`,{who:t.p});return}
 if(t.kind==='obs'){const r=SZ[t.type],a=S.rn()*6.28,n=t.type==='station'?6:7,poly=[];for(let k=0;k<n;k++){const ang=a+k/n*6.283,rr=r*(0.8+0.35*S.rn());poly.push([x+rr*Math.cos(ang),y+rr*Math.sin(ang)])}
  S.obstacles.push({type:t.type,x,y,r,poly});A.ev(S,'info',`${S.players[t.p].name} coloca ${t.type==='station'||t.type==='rift'?'la':'un'} ${NM[t.type]}`,{who:t.p})}
 else if(t.kind==='tok'){S.obj.tokens.push({x,y});A.ev(S,'obj',`${S.players[t.p].name} coloca una ficha de objetivo`,{who:t.p})}
 else if(t.kind==='move'){const k=S.obj.tokens[t.idx];if(k&&(k.x!==x||k.y!==y)){k.x=x;k.y=y;A.ev(S,'obj',`${S.players[t.p].name} mueve la ficha de objetivo ${t.idx+1}`,{who:t.p})}}}
function drain(S){const P=S.pl;if(!P)return false;
 while(P.i<P.q.length){const t=P.q[P.i],human=A.isHuman(S,t.p);
  if(t.kind==='omove'&&t.pid==null){const pool=P.pools[t.gid]||[];if(!pool.length){P.i++;continue}
   if(pool.length===1||!human){t.pid=+pool.splice(0,1)[0]}
   else{A.decide(S,{p:t.p,kind:'plcT',noSkip:true,title:'Elige el purrgil que mueves (cada jugador mueve uno distinto)',data:{},opts:pool.map(k=>({id:k,label:'Purrgil '+k}))});return true}}
  if(t.kind==='obs'&&!t.type){const pool=P.pools[t.gid],kinds=[...new Set(pool)];let ty=kinds.length===1?kinds[0]:null;
   if(!ty&&!human)ty=kinds[Math.floor(S.rn()*kinds.length)];
   if(!ty){A.decide(S,{p:t.p,kind:'plcT',noSkip:true,title:`Colocación de obstáculos: elige cuál colocas ahora (quedan ${pool.length})`,data:{},opts:kinds.map(k=>({id:k,label:NM[k]+' ×'+pool.filter(z=>z===k).length}))});return true}
   t.type=ty;pool.splice(pool.indexOf(ty),1)}
  if(t.fixed||!human){commit(S,t,auto(S,t));P.i++;continue}
  const what=t.kind==='omove'?'el purrgil (máx. distancia '+(t.max||2)+(t.min?', mín. '+t.min:'')+')':t.kind==='opl'?'el purrgil fuera del área, a distancia 1 de la ficha':t.kind==='obs'?NM[t.type]:t.kind==='move'?`la ficha de objetivo ${t.idx+1}`:'una ficha de objetivo';
  const opts=[{id:'auto',label:t.kind==='move'?'Mover automáticamente':'Colocar automáticamente'}];if((t.kind==='move'||t.kind==='omove')&&!t.min)opts.unshift({id:'keep',label:'No mover'});
  A.decide(S,{p:t.p,kind:'plc',noSkip:true,map:1,title:`${S.players[t.p].name}: ${t.kind==='move'||t.kind==='omove'?'mueve':'coloca'} ${what} — toca el mapa`,sub:t.note||'',data:{},opts});return true}
 S.pl=null;return false}
function resume(S){if(drain(S))return;if(S.plResume){S.plResume=false;A.beginSetup(S)}}
H.plcT={apply(S,q,sel){const P=S.pl;if(!P)return;const t=P.q[P.i],pool=P.pools[t.gid];if(sel[0]&&pool.includes(sel[0])){if(t.kind==='omove')t.pid=+sel[0];else t.type=sel[0];pool.splice(pool.indexOf(sel[0]),1)}resume(S)},
 ai(S,q){return [q.opts[0].id]}};
H.plc={apply(S,q,sel){const P=S.pl;if(!P)return;const t=P.q[P.i];const v=sel[0];
  if(v==='keep'){P.i++;return resume(S)}
  const pt=v&&typeof v==='object'?v:auto(S,t);commit(S,t,pt);P.i++;resume(S)},ai(S,q){return ['auto']}};
A.answerMap=function(S,x,y){const q=S.ask;if(!q||q.kind!=='plc'||!S.pl)return {err:'no hay colocación pendiente'};const t=S.pl.q[S.pl.i];const pt=snap(S,t,x,y);const e=valid(S,t,pt.x,pt.y);if(e)return {err:e};
 S.ask=null;H.plc.apply(S,q,[pt]);if(!S.ask)A.nextAsk(S);return {ok:1}};
A.plValid=valid;
function queue(S,tasks,resumeSetup){if(!tasks.length)return;S.pl={q:tasks,i:0,pools:{}};for(const t of tasks)if(t.pool){S.pl.pools[t.gid]=t.pool.slice();t.pool=1}S.plResume=!!resumeSetup}
function buildObs(S,sp){const f=S.first,s2=1-f,T=[];
 for(const g of sp.obs){const gid=++GID,pool=g.types.slice();
  g.types.forEach((ty,i)=>{const p=g.by==='second'?s2:g.by==='first'?f:g.by==='alt1'?(i%2===0?f:s2):(i%2===0?s2:f);
   const fixed=g.fixed&&ty===g.types[0]?g.fixed:null;
   T.push({kind:'obs',gid,p,c:g.c,cT:g.cT,type:g.fixed||g.types.length===1||(g.types.every(z=>z===g.types[0]))?ty:null,fixed,pool:(g.fixed||g.types.every(z=>z===g.types[0]))?0:pool})})}
 return T}
function buildToks(S,groups){const f=S.first,s2=1-f,T=[];let base=(S.obj.tokens||[]).length;
 for(const g of groups){for(let i=0;i<g.n;i++){const p=g.by==='second'?s2:g.by==='first'?f:g.by==='alt1'?(i%2===0?f:s2):(i%2===0?s2:f);
   T.push({kind:g.move?'move':'tok',p,c:g.c,idx:g.move?i:undefined})}}return T}
/* pool: tipos iguales no necesitan elegir; para el resto se guarda el conjunto restante del grupo */
A.PL={hasObs:S=>!!(S.obj&&SPEC[S.obj.id]&&SPEC[S.obj.id].obs),
 setupRun(S,D,placeObstacles){const sp=S.obj&&SPEC[S.obj.id];
  if(!S.pl0){S.pl0=1;
   if(sp&&sp.obs){S.obstacles=[];const T=buildObs(S,sp);
    // el pool del grupo debe existir aunque las tareas de un mismo tipo no lo necesiten
    queue(S,T,true)}
   else{if(D&&D.placeObs)D.placeObs(S);else if(!S.obstacles.length)placeObstacles(S)}}
  if(S.pl&&drain(S))return true;
  if(!S.pl1){S.pl1=1;if(sp&&sp.post)sp.post(S);if(D&&D.setup)D.setup(S);
   if(sp&&sp.toks){S.obj.tokens=[];queue(S,buildToks(S,sp.toks),true)}}
  if(S.pl&&drain(S))return true;
  return false},
 queue,drain,
 pgRound(S,o){o=o||{};const pur=S.obstacles.filter(z=>z.type==='purrgil');pur.forEach(z=>{if(z.pid==null)z.pid=(S.pidN=(S.pidN||0)+1)});if(!pur.length)return;const gid=++GID;
  const T=[1-S.first,S.first].map(p=>({kind:'omove',p,gid,max:2,min:o.min||0,toward:o.toward||null,goal:o.goal||null,after:o.after||null}));
  queue(S,T,false);S.pl.pools[gid]=pur.map(z=>String(z.pid));drain(S)},
 tokAfter(S,sp){S.obj.tokens=[];queue(S,buildToks(S,sp.tokAfter),false);drain(S)}};
/* Sensor Net: el propietario de la nave elige la ficha; el jugador contrario la mueve (distancia 1–2 si es el primer jugador, 1–4 si es el segundo) */
{const D=defs.sensor_net,lg=D&&D.reveal;if(lg)D.reveal=function(S,s){const T=S.obj.tokens,pos=T.map(t=>[t.x,t.y]);
  const near=T.map((t,i)=>i).filter(i=>G.polyDist(A.basePoly(s),G.circlePoly(pos[i][0],pos[i][1],0.5))<=Dn(1));if(!near.length)return;
  const opp=1-s.owner;if(!A.isHuman(S,opp)&&!(A.isHuman(S,s.owner)&&near.length>1))return lg.apply(this,arguments);
  lg.apply(this,arguments);T.forEach((t,i)=>{t.x=pos[i][0];t.y=pos[i][1]});
  const go=i=>{queue(S,[{kind:'move',p:opp,idx:i,away:s.id,c:{moveMax:opp===S.first?2:4},note:'La ficha debe moverse a distancia 1–'+(opp===S.first?2:4)+' de su posición actual (Sensor Net)'}],false);drain(S)};
  if(near.length>1&&A.isHuman(S,s.owner)){A.decide(S,{p:s.owner,kind:'snTok',noSkip:true,title:'Sensor Net: elige 1 de las fichas de objetivo a distancia 1 de tu nave (el rival la mueve)',data:{},opts:near.map(i=>({id:String(i),label:`Ficha ${i+1}`}))})}
  else go(near[0])};
H.snTok={apply(S,q,sel){const i=+sel[0],opp=1-q.p;queue(S,[{kind:'move',p:opp,idx:i,c:{moveMax:opp===S.first?2:4},note:'La ficha debe moverse a distancia 1–'+(opp===S.first?2:4)+' de su posición actual (Sensor Net)'}],false);drain(S)},ai(S,q){return [q.opts[0].id]}}}
/* Hyperspace Assault: el segundo jugador aparta ANTES del despliegue (no despliega esas piezas); las fichas las coloca con place6 */
{const d=defs.hyperspace_assault,aOld=d.afterDeploy;
 d.setup=function(S){const o=S.obj,p=1-S.first;o.tokens=[];o.hSqs=[];o.hShip=null;o.haPick=3;if(!A.isHuman(S,p))return;
  const sh=S.ships.filter(s=>s.owner===p&&['small','medium'].includes(A.def(s).size));
  if(!sh.length)return A._haSq(S,p);
  A.decide(S,{p,kind:'haShip',title:'Hyperspace Assault: elige 1 nave pequeña o mediana para apartar (no se despliega)',data:{},opts:sh.map(s=>({id:String(s.id),label:A.def(s).name})).concat([{id:'none',label:'Ninguna'}]),noSkip:true})};
 d.afterDeploy=function(S){if(A.isHuman(S,1-S.first))return;return aOld.apply(this,arguments)}}
/* Hyperlane Raid: el segundo jugador asigna 4 fichas a sus naves o escuadrones (naves primero si puede; máx. 1 por pieza); el primero gana 1 ficha de victoria por cada una sin asignar */
{const d=defs.hyperlane_raid,old=d&&d.afterDeploy;if(old){
 const fin=(S,ids,sqIds)=>{const o=S.obj;o.otk={};o.sqk={};ids.forEach(i=>o.otk[i]=1);sqIds.forEach(i=>o.sqk[i]=1);const n=ids.length+sqIds.length;if(n<4){o.vt[S.first]+=4-n;A.ev(S,'obj',`${S.players[S.first].name} gana ${4-n} ficha(s) de victoria (fichas sin asignar)`,{who:S.first})}
  A.ev(S,'obj',`Hyperlane Raid: ${S.players[1-S.first].name} asigna ${n} ficha(s) de objetivo`,{who:1-S.first})};
 d.afterDeploy=function(S){const p=1-S.first;if(!A.isHuman(S,p))return old.apply(this,arguments);
  const sh=S.ships.filter(s=>s.owner===p&&!s.destroyed),sq=S.sqs.filter(q=>q.owner===p&&!q.destroyed);
  if(sh.length+sq.length<=4||(sh.length<4&&sq.length+sh.length<=4)){return fin(S,sh.map(s=>s.id),sq.slice(0,4-sh.length).map(q=>q.id))}
  const pool=sh.length>=4?sh.map(s=>({id:'s:'+s.id,label:A.def(s).name+' #'+s.id})):sq.map(q=>({id:'q:'+q.id,label:A.sdef(q).name+' #'+q.id}));
  const need=sh.length>=4?4:4-sh.length;
  A.decide(S,{p,kind:'hlAssign',noSkip:true,multi:{min:need,max:need},title:`Hyperlane Raid: asigna ${need} ficha(s) de objetivo ${sh.length>=4?'a tus naves':'a escuadrones (las naves ya la llevan)'} (1 por pieza)`,data:{ships:sh.length>=4?[]:sh.map(s=>s.id)},opts:pool})};
 H.hlAssign={apply(S,q,sel){const ids=(q.data.ships||[]).slice(),sqs=[];for(const x of sel){const [t,i]=x.split(':');if(t==='s')ids.push(+i);else sqs.push(+i)}fin(S,ids,sqs)},
  ai(S,q){return q.opts.slice(0,q.multi.max).map(o=>o.id)}}}}
/* Recruit Allies: el segundo jugador coloca 1 ficha en el área de juego más allá de distancia 5 de ambos bordes */
A._raTok=function(S){S.obj.tokens=[];queue(S,[{kind:'tok',p:1-S.first,c:{area:'play',edge:5}}],false);drain(S)};
/* tokens "después de desplegar": envuelve afterDeploy */
for(const id of Object.keys(SPEC)){const sp=SPEC[id],D=defs[id];if(!D)continue;
 if(sp.obs&&!D.placeObs)D.placeObs=function(){};
 if(sp.tokAfter){const ad=D.afterDeploy;D.afterDeploy=function(S){if(ad&&!sp.replaceAfter)ad.apply(this,arguments);A.PL.tokAfter(S,sp)}}}
})(typeof globalThis!=='undefined'?globalThis:window);
