/* Auditoría RRG (2.ª pasada): reglas transversales que se aplican por encima de las cartas */
(function(G){
const A=G.Armada;const prev=A.atkAction;
A.atkAction=function(S,act){
  const a=S.atk;
  if(a&&a.isSalvo){ // RRG Salvo: no se pueden añadir dados a un ataque de salvo
    if(act&&act.t==='conDial')return {err:'no se pueden añadir dados a un ataque de salvo'};
    const n=a.dice.length,r=prev(S,act);
    if(S.atk===a&&a.dice.length>n){a.dice.length=n;return {err:'no se pueden añadir dados a un ataque de salvo'}}
    return r}
  return prev(S,act)};
})(typeof globalThis!=='undefined'?globalThis:window);

/* Most Wanted (errata RRG): el segundo jugador elige 1 nave propia y 1 del primer jugador como naves objetivo */
(function(G){
const A=G.Armada,D=G.OBJ&&G.OBJ.defs&&G.OBJ.defs.most_wanted;if(!A||!D||!A.promptH||D._mw2)return;D._mw2=1;const prev=D.setup;
const prevAD=D.afterDeploy;D.afterDeploy=function(S){if(prevAD)prevAD.call(this,S);const sec=1-S.first;if(!(A.isHuman&&A.isHuman(S,sec)))return; /* RRG/carta: DESPUÉS de desplegar las flotas */
  const own=S.ships.filter(s=>s.owner===sec&&!s.destroyed);if(own.length<2&&S.ships.filter(s=>s.owner!==sec&&!s.destroyed).length<2)return;
  S.obj.objShips=[];A.decide(S,{p:sec,kind:'mwOwn',title:'Most Wanted: elige 1 de tus naves como nave objetivo',opts:own.map(s=>({id:String(s.id),label:A.def(s).name})),noSkip:true})};
A.promptH.mwOwn={apply(S,q,sel){const id=+sel[0];if(!isNaN(id))S.obj.objShips.push(id);const sec=q.p;
    const foe=S.ships.filter(s=>s.owner!==sec&&!s.destroyed);A.decide(S,{p:sec,kind:'mwEnemy',title:'Most Wanted: elige 1 nave del primer jugador como nave objetivo',opts:foe.map(s=>({id:String(s.id),label:A.def(s).name})),noSkip:true})},
  ai(S,q){return [q.opts[0].id]}};
A.promptH.mwEnemy={apply(S,q,sel){const id=+sel[0];if(!isNaN(id))S.obj.objShips.push(id);
    for(const i of S.obj.objShips)A.ev(S,'obj',`${A.def(A.byId(S,i)).name} es nave objetivo`,{who:A.byId(S,i).owner})},
  ai(S,q){return [q.opts[0].id]}};
})(typeof globalThis!=='undefined'?globalThis:window);

/* Elecciones humanas en objetivos: Advanced Gunnery, Double Agent, Hyperlane Raid (el jugador elige, no el motor) */
(function(G){
const A=G.Armada,D=G.OBJ&&G.OBJ.defs;if(!A||!D||!A.promptH||A._objch)return;A._objch=1;
const hum=(S,p)=>A.isHuman&&A.isHuman(S,p);
const sopts=(S,p)=>S.ships.filter(s=>s.owner===p&&!s.destroyed).map(s=>({id:String(s.id),label:A.def(s).name}));
// Advanced Gunnery: cada jugador elige su nave objetivo (primero el primer jugador)
{const d=D.advanced_gunnery,prev=d.afterDeploy;
 d.afterDeploy=function(S){prev.call(this,S);const f=S.first;S.obj.agPend=[f,1-f].filter(p=>hum(S,p)&&sopts(S,p).length>1);
  const next=()=>{const p=S.obj.agPend.shift();if(p===undefined)return;S.obj.objShips=(S.obj.objShips||[]).filter(i=>A.byId(S,i).owner!==p);
   A.decide(S,{p,kind:'agPick',title:'Advanced Gunnery: elige tu nave objetivo',opts:sopts(S,p),noSkip:true})};A._agNext=next;next()}}
A.promptH.agPick={apply(S,q,sel){const id=+sel[0];if(!isNaN(id)){S.obj.objShips.push(id);A.ev(S,'obj',`${A.def(A.byId(S,id)).name} es nave objetivo (Advanced Gunnery)`,{who:q.p})}if(A._agNext)A._agNext()},ai(S,q){return [q.opts[0].id]}};
// Double Agent: el segundo jugador elige la nave objetivo
{const d=D.double_agent,prev=d.afterDeploy;
 d.afterDeploy=function(S){prev.call(this,S);const p=1-S.first;if(!hum(S,p)||sopts(S,p).length<2)return;
  A.decide(S,{p,kind:'daPick',title:'Double Agent: elige tu nave objetivo',opts:sopts(S,p),noSkip:true})}}
A.promptH.daPick={apply(S,q,sel){const id=+sel[0];if(!isNaN(id)){S.obj.ag=id;A.ev(S,'obj',`${A.def(A.byId(S,id)).name} es la nave objetivo (agente doble)`,{who:q.p})}},ai(S,q){return [q.opts[0].id]}};
// Hyperlane Raid: el segundo jugador asigna 4 fichas a sus naves/escuadrones (1 por unidad)
{const d=D.hyperlane_raid,prev=d.afterDeploy;
 d.afterDeploy=function(S){prev.call(this,S);const p=1-S.first;if(!hum(S,p))return;const o=S.obj;
  const units=[...S.ships.filter(s=>s.owner===p&&!s.destroyed).map(s=>({id:'s'+s.id,label:A.def(s).name})),
               ...S.sqs.filter(q=>q.owner===p&&!q.destroyed).map(q=>({id:'q'+q.id,label:A.sdef(q).name+' #'+q.id}))];
  if(units.length<=4)return;o.otk={};o.sqk={};o.hlLeft=4;o.hlUnits=units;A._hlAsk(S,p)}
 A._hlAsk=function(S,p){const o=S.obj;if(o.hlLeft<=0)return;const left=o.hlUnits.filter(u=>!o.hlUnits._used||!o.hlUnits._used.includes(u.id));
  A.decide(S,{p,kind:'hlPick',title:`Hyperlane Raid: asigna una ficha de objetivo (${o.hlLeft} restantes)`,opts:left,noSkip:true})}}
A.promptH.hlPick={apply(S,q,sel){const o=S.obj,id=sel[0];if(!id)return;(o.hlUnits._used=o.hlUnits._used||[]).push(id);
  if(id[0]==='s')o.otk[+id.slice(1)]=1;else o.sqk[+id.slice(1)]=1;o.hlLeft--;A.ev(S,'obj','Hyperlane Raid: ficha asignada',{who:q.p});if(o.hlLeft>0)A._hlAsk(S,q.p)},
 ai(S,q){return [q.opts[0].id]}};
})(typeof globalThis!=='undefined'?globalThis:window);

/* Jamming Barrier: el segundo jugador (humano) elige la disposición de las 2 fichas (distancia 1–5 entre sí, en el área de preparación) */
(function(G){
const A=G.Armada,D=G.OBJ&&G.OBJ.defs&&G.OBJ.defs.jamming_barrier;if(!A||!D||D._jb2)return;D._jb2=1;const prev=D.afterDeploy;
const LAY=[['Horizontal, centro',0,0,0],['Horizontal, hacia mi lado',0,-1,0],['Horizontal, hacia el rival',0,1,0],['Diagonal ↗',0,0,0.45],['Diagonal ↘',0,0,-0.45],['Vertical corta (ancha en el eje largo)',0,0,1.5]];
D.afterDeploy=function(S){prev.call(this,S);const p=1-S.first;if(!(A.isHuman&&A.isHuman(S,p)))return;
  A.decide(S,{p,kind:'jbPick',title:'Jamming Barrier: coloca las 2 fichas de objetivo',opts:LAY.map((l,i)=>({id:String(i),label:l[0]})),noSkip:true})};
A.promptH.jbPick={apply(S,q,sel){const i=+sel[0],l=LAY[isNaN(i)?0:i],M=G.MM,T=S.obj.tokens;T.length=0;
  const side=q.p===0?1:-1;const x=M.W/2,y=M.H/2+l[2]*side*M.DIST[2]/2*(l[2]?0:1);const L=M.DIST[4]*0.48;
  const an=l[3];const cy=M.H/2+l[2]*side*M.DIST[1];
  T.push({x:x-Math.cos(an)*L,y:cy-Math.sin(an)*L},{x:x+Math.cos(an)*L,y:cy+Math.sin(an)*L});
  A.ev(S,'obj','El segundo jugador coloca las fichas de Jamming Barrier',{who:q.p})},ai(S,q){return ['0']}};
})(typeof globalThis!=='undefined'?globalThis:window);

/* Hyperspace Migration: el segundo jugador (humano) coloca las 2 fichas (altura sobre cada borde de 3') y elige la ficha junto a la que aparecen los purrgil */
(function(G){
const A=G.Armada,D=G.OBJ&&G.OBJ.defs&&G.OBJ.defs.hyperspace_migration;if(!A||!D||D._hm2)return;D._hm2=1;const prev=D.setup;
const POS=[['Zona alta',-0.35],['Zona central',0],['Zona baja',0.35]];
D.setup=function(S){prev.call(this,S);const p=1-S.first;if(!(A.isHuman&&A.isHuman(S,p)))return;S.obj.hmPos=[];
  A.decide(S,{p,kind:'hmPos',title:'Hyperspace Migration: coloca la 1.ª ficha (borde izquierdo)',opts:POS.map((l,i)=>({id:String(i),label:l[0]})),noSkip:true})};
A.promptH.hmPos={apply(S,q,sel){const M=G.MM,o=S.obj;o.hmPos.push(POS[+sel[0]||0][1]);const n=o.hmPos.length;
  o.tokens[n-1].y=M.H/2+o.hmPos[n-1]*M.DIST[4];
  if(n<2)A.decide(S,{p:q.p,kind:'hmPos',title:'Hyperspace Migration: coloca la 2.ª ficha (borde derecho)',opts:POS.map((l,i)=>({id:String(i),label:l[0]})),noSkip:true});
  else A.decide(S,{p:q.p,kind:'hmPur',title:'Hyperspace Migration: elige la ficha junto a la que aparecen los purrgil',opts:[{id:'0',label:'Ficha del borde izquierdo'},{id:'1',label:'Ficha del borde derecho'}],noSkip:true})},ai(S,q){return ['1']}};
A.promptH.hmPur={apply(S,q,sel){S.obj.purTok=+sel[0]||0;A.ev(S,'obj','Hyperspace Migration: fichas colocadas',{who:q.p})},ai(S,q){return ['0']}};
})(typeof globalThis!=='undefined'?globalThis:window);

/* Recruit Allies / Hired Scum / Hyperspace Assault: las elecciones del jugador (fuerzas aliadas/mercenarias, obstáculos, naves apartadas, fichas) las hace el jugador */
(function(G){
const A=G.Armada,D=G.OBJ&&G.OBJ.defs;if(!A||!D||!A.o2||A._obj2h)return;A._obj2h=1;const O=A.o2,M=()=>G.MM;
const hum=(S,p)=>A.isHuman&&A.isHuman(S,p);
const sec=S=>1-S.first;
const dropSq=(S,ids)=>{S.sqs=S.sqs.filter(q=>!ids.includes(q.id))};
// rejilla 3x3 de posiciones posibles para fichas (entre y0 e y1), sin solapar obstáculos ni otras fichas a distancia 1
const SPN=['izquierda','centro','derecha'],SPR=['cerca del borde del primer jugador','centro','cerca del borde del segundo jugador'];
const spots=(S,y0,y1,toks)=>{const m=M(),out=[];for(let r=0;r<3;r++)for(let c=0;c<3;c++){const x=m.W*(0.2+0.3*c),y=y0+(y1-y0)*r/2;
  if(S.obstacles.some(o=>Math.hypot(o.x-x,o.y-y)<o.r+20))continue;if((toks||[]).some(k=>Math.hypot(k.x-x,k.y-y)<m.DIST[1]))continue;
  out.push({id:`${x|0}_${y|0}`,label:`${SPR[r]}, ${SPN[c]}`,x,y})}return out};
// selección de escuadrones por puntos
const ent=k=>k.slice(0,2)==='s:'?G.SHIPS[k.slice(2)]:G.SQUADS[k];
A.ptsPick=function(S,p,st){const pool=st.pool.filter(k=>st.pts+ent(k).pts<=st.hi);const opts=pool.map(k=>({id:k,label:`${ent(k).name}${k.slice(0,2)==='s:'?' [nave sin mejoras]':''} (${ent(k).pts})`}));
  const can=st.pts>=st.lo;if(can)opts.unshift({id:'done',label:'Terminar la selección'});
  if(!opts.length||st.pts>=st.hi){return A.ptsDone(S,p,st)}
  S.ptsSt=st;A.decide(S,{p,kind:'ptsPick',title:`${st.title} — elegidos ${st.pts}/${st.lo===st.hi?st.hi:st.lo+'–'+st.hi} pts`,data:{},opts,noSkip:true})};
A.promptH.ptsPick={apply(S,q,sel){const st=S.ptsSt,k=sel[0];if(!st)return;if(k==='done'){return A.ptsDone(S,q.p,st)}if(ent(k)){st.out.push(k);st.pts+=ent(k).pts}A.ptsPick(S,q.p,st)},
  ai(S,q){return [q.opts[0].id]}};
A.ptsDone=function(S,p,st){S.ptsSt=null;const cb=A._ptsCb[st.cb];if(cb)cb(S,p,st)};
A._ptsCb={};
// ---- Recruit Allies ----
{const d=D.recruit_allies,prev=d.setup;
 d.setup=function(S){prev.call(this,S);const f=S.first,o=S.obj;if(!hum(S,f)&&!hum(S,sec(S)))return;
  if(hum(S,f)){dropSq(S,o.allies||[]);o.allies=[];let pool=O.irrSq(0,50).concat(Object.keys(G.SHIPS).filter(k=>G.SHIPS[k].pts<=50&&!/aside/.test(k)).map(k=>'s:'+k));
   A.ptsPick(S,f,{title:'Recruit Allies: elige tus fuerzas aliadas (30–50 pts, escuadrones no únicos irregulares)',lo:30,hi:50,pts:0,out:[],pool,cb:'ra'})}
  else A._raTok(S)};
 A._ptsCb.ra=(S,p,st)=>{const o=S.obj;o.allies=st.out.filter(k=>k.slice(0,2)!=='s:').map(k=>O.addSq(S,S.first,k).id);o.allyShips=st.out.filter(k=>k.slice(0,2)==='s:').map(k=>A.addAllyShip(S,S.first,k.slice(2)).id);o.allyPts=st.pts;A.ev(S,'obj',`Recruit Allies: ${S.players[S.first].name} aparta ${st.out.length} escuadrón(es) aliados (${st.pts} pts)`);if(hum(S,sec(S)))A._raTok(S)};
 A._raTok=function(S){const m=M(),y0=m.DIST[4]+14,y1=m.H-m.DIST[4]-14,sp=spots(S,y0,y1,[]);if(!sp.length)return;S.spCache=sp;
  A.decide(S,{p:sec(S),kind:'raTok',title:'Recruit Allies: coloca la ficha de objetivo (a más de distancia 5 de ambos bordes)',data:{},opts:sp.map(x=>({id:x.id,label:x.label})),noSkip:true})};
 A.promptH.raTok={apply(S,q,sel){const t=(S.spCache||[]).find(x=>x.id===sel[0]);if(t){S.obj.tokens.length=0;S.obj.tokens.push({x:t.x,y:t.y});A.ev(S,'obj','Recruit Allies: ficha de objetivo colocada',{who:q.p})}},ai(S,q){return [q.opts[0].id]}}}
// ---- Hired Scum ----
{const d=D.hired_scum,prev=d.setup;
 d.setup=function(S){prev.call(this,S);const p=sec(S);if(!hum(S,p))return;const o=S.obj;dropSq(S,o.scum||[]);o.scum=[];o.tokens=[];o.hsLeft=3;o.hsObs=[];A._hsObs(S,p)};
 A._hsObs=function(S,p){const o=S.obj;const left=S.obstacles.map((x,i)=>({x,i})).filter(z=>!o.hsObs.includes(z.i));
  if(o.hsLeft<=0||!left.length){const pool=O.irrSq(0,40);return A.ptsPick(S,p,{title:'Hired Scum: contrata hasta 40 pts de escuadrones no únicos irregulares',lo:0,hi:40,pts:0,out:[],pool,cb:'hs'})}
  A.decide(S,{p,kind:'hsObs',title:`Hired Scum: elige un obstáculo para colocar una ficha (${o.hsLeft} restantes)`,data:{},opts:left.map(z=>({id:String(z.i),label:`${({asteroid:'Asteroides',debris:'Escombros',station:'Estación',dust:'Polvo'})[z.x.type]||z.x.type} (${Math.round(z.x.x)}, ${Math.round(z.x.y)})`})),noSkip:true})};
 A.promptH.hsObs={apply(S,q,sel){const o=S.obj,i=+sel[0],ob=S.obstacles[i];if(ob){o.hsObs.push(i);o.tokens.push({x:ob.x,y:ob.y,obs:i})}o.hsLeft--;A._hsObs(S,q.p)},ai(S,q){return [q.opts[0].id]}};
 A._ptsCb.hs=(S,p,st)=>{const o=S.obj;o.scum=st.out.map(k=>O.addSq(S,p,k).id);A.ev(S,'obj',`Hired Scum: ${S.players[p].name} contrata ${st.out.length} escuadrón(es) mercenario(s) (${st.pts} pts) y marca ${o.tokens.length} obstáculo(s)`)}}
// ---- Hyperspace Assault ----
{const d=D.hyperspace_assault,ps=d.setup,pa=d.afterDeploy;
 d.setup=function(S){ps.call(this,S);const p=sec(S);if(!hum(S,p))return;const m=M(),o=S.obj,y0=m.DIST[2]+10,y1=m.H-m.DIST[2]-10;o.tokens.length=0;A._haTok(S,p,y0,y1)};
 A._haTok=function(S,p,y0,y1){const o=S.obj;if(o.tokens.length>=3)return;const sp=spots(S,y0,y1,o.tokens);if(!sp.length){const m=M();while(o.tokens.length<3)o.tokens.push({x:m.W*(o.tokens.length+1)/4,y:m.H/2});return}
  S.spCache=sp;S.spY=[y0,y1];A.decide(S,{p,kind:'haTok',title:`Hyperspace Assault: coloca una ficha de objetivo (${3-o.tokens.length} restantes, a más de distancia 3 de los bordes)`,data:{},opts:sp.map(x=>({id:x.id,label:x.label})),noSkip:true})};
 A.promptH.haTok={apply(S,q,sel){const t=(S.spCache||[]).find(x=>x.id===sel[0]);if(t)S.obj.tokens.push({x:t.x,y:t.y});else{const m=M();S.obj.tokens.push({x:m.W/2,y:m.H/2})}A._haTok(S,q.p,S.spY[0],S.spY[1])},ai(S,q){return [q.opts[0].id]}};
 d.afterDeploy=function(S){const p=sec(S);if(!hum(S,p))return pa.call(this,S);const o=S.obj;
  const sh=S.ships.filter(s=>s.owner===p&&['small','medium'].includes(A.def(s).size));
  o.hSqs=[];o.hShip=null;o.haPick=3;
  if(!sh.length)return A._haSq(S,p);
  A.decide(S,{p,kind:'haShip',title:'Hyperspace Assault: elige 1 nave pequeña o mediana para apartar',data:{},opts:sh.map(s=>({id:String(s.id),label:A.def(s).name})).concat([{id:'none',label:'Ninguna'}]),noSkip:true})};
 A.promptH.haShip={apply(S,q,sel){const o=S.obj,s=A.byId(S,+sel[0]);if(s){o.hShip=s.id;s.destroyed=true;s.aside=true;s.haSide=1}A._haSq(S,q.p)},ai(S,q){return [q.opts[0].id]}};
 A._haSq=function(S,p){const o=S.obj;const sq=S.sqs.filter(q=>q.owner===p&&!q.destroyed&&!o.hSqs.includes(q.id));
  if(o.haPick<=0||!sq.length)return A._haEnd(S,p);
  A.decide(S,{p,kind:'haSq',title:`Hyperspace Assault: elige un escuadrón para apartar (${o.haPick} restantes)`,data:{},opts:sq.map(q=>({id:String(q.id),label:`${A.sdef(q).name} #${q.id}`})).concat([{id:'done',label:'No apartar más'}]),noSkip:true})};
 A.promptH.haSq={apply(S,q,sel){const o=S.obj;if(sel[0]==='done'){o.haPick=0}else{const s=A.byId(S,+sel[0]);if(s){s.destroyed=true;s.reserve=true;s.haSide=1;s.x=-9999;s.y=-9999;o.hSqs.push(s.id)}o.haPick--}A._haSq(S,q.p)},ai(S,q){return ['done']}};
 A._haEnd=function(S,p){const o=S.obj;A.ev(S,'obj',`Hyperspace Assault: ${S.players[p].name} aparta ${o.hShip!=null?A.def(A.byId(S,o.hShip)).name:'ninguna nave'} y ${o.hSqs.length} escuadrón(es) para saltar al combate`)}}
})(typeof globalThis!=='undefined'?globalThis:window);

/* Recruit Allies con naves aliadas: se apartan como la nave de Hyperspace Assault y se despliegan a distancia 1 de la ficha */
(function(G){
const A=G.Armada,D=G.OBJ&&G.OBJ.defs;if(!A||!D||!A.o2||A._raShips)return;A._raShips=1;const M=()=>G.MM;
A.addAllyShip=function(S,owner,k){const d=G.SHIPS[k];const s={id:S.nextId++,owner,key:k,x:-9999,y:-9999,a:0,speed:1,shields:Object.fromEntries(G.zn(d).map(z=>[z,d.zones[z].sh])),dmg:[],toks:{nav:0,sq:0,rep:0,con:0},dials:[],rev:null,activated:false,destroyed:true,aside:true,ally:true,hmax:d.hull,up:[],def:d.def.map(t=>({t,st:'ready'})),conUsed:false,shipAtks:0,zonesUsed:[]};S.ships.push(s);return s};
const d=D.recruit_allies,pe=d.endRound,ps=d.score;
d.endRound=function(S){const o=S.obj,had=o.allyOwner,t=o.tokens[0]&&{x:o.tokens[0].x,y:o.tokens[0].y};pe.call(this,S);
  if(had!=null||o.allyOwner==null||!t||!(o.allyShips||[]).length)return;const m=M(),w=o.allyOwner;
  for(const id of o.allyShips){const s=A.byId(S,id);if(!s)continue;s.owner=w;const dm=G.shipDims(A.def(s));let ok=false;
    for(let k=0;k<1500&&!ok;k++){const an=S.rn()*6.283,r=S.rn()*(m.DIST[0]+dm.l/2);s.x=t.x+Math.cos(an)*r;s.y=t.y+Math.sin(an)*r;s.a=S.rn()*6.283;const poly=A.basePoly(s);
      if(!poly.every(pt=>pt[0]>=0&&pt[1]>=0&&pt[0]<=m.W&&pt[1]<=m.H))continue;if(G.polyDist(poly,G.circlePoly(t.x,t.y,0.5))>m.DIST[0])continue;
      if(S.ships.some(x=>x!==s&&!x.destroyed&&G.satOverlap(poly,A.basePoly(x))))continue;if(S.obstacles.some(x=>G.satOverlap(poly,x.poly)))continue;ok=true}
    if(ok){s.destroyed=false;s.aside=false;s.activated=false;A.ev(S,'obj',`Recruit Allies: ${A.def(s).name} se une a ${S.players[w].name}`,{who:w,id:s.id});
      for(const x of S.sqs)if(!x.destroyed&&G.polyDist(A.basePoly(s),G.circlePoly(x.x,x.y,m.SQ_R))<=0){A.o2&&A.o2.clearSq&&A.o2.clearSq(S,x);A.nudgeSq&&A.nudgeSq(S,x)}}}};
d.score=function(S,sc){ps.call(this,S,sc);const o=S.obj;if(o.allyOwner==null)return;for(const id of o.allyShips||[]){const s=A.byId(S,id);if(s&&!s.destroyed&&!s.aside)sc[o.allyOwner]+=A.def(s).pts}};
})(typeof globalThis!=='undefined'?globalThis:window);

/* Hyperspace Assault: si el segundo jugador no despliega, mueve cada ficha de objetivo hasta distancia 1 (decisión suya, no aleatoria) */
(function(G){
const A=G.Armada;if(!A||!A.promptH||!A.promptH.hyperDeploy||A._haMove)return;A._haMove=1;const H=A.promptH,prev=H.hyperDeploy.apply;
const DN=['Arriba','Arriba-der.','Derecha','Abajo-der.','Abajo','Abajo-izq.','Izquierda','Arriba-izq.'],DV=[[0,-1],[.7,-.7],[1,0],[.7,.7],[0,1],[-.7,.7],[-1,0],[-.7,-.7]];
H.hyperDeploy.apply=function(S,q,sel){if((!sel.length||sel[0]==='none')&&A.isHuman&&A.isHuman(S,q.p)&&S.obj.tokens.length){S.haMv=S.obj.tokens.map((t,i)=>i);A.ev(S,'obj','Hyperspace Assault: no se despliega; el jugador mueve las fichas de objetivo',{who:q.p});return A.haMoveNext(S,q.p)}return prev.call(this,S,q,sel)};
A.haMoveNext=function(S,p){if(!S.haMv||!S.haMv.length){S.haMv=null;return}const i=S.haMv.shift(),t=S.obj.tokens[i],m=G.MM;if(!t)return A.haMoveNext(S,p);
  const opts=[{id:'stay',label:'No mover'}];for(let d=0;d<8;d++){const x=t.x+DV[d][0]*m.DIST[0],y=t.y+DV[d][1]*m.DIST[0];if(x>=10&&y>=10&&x<=m.W-10&&y<=m.H-10)opts.push({id:'m'+d,label:`${DN[d]}, distancia 1`})}
  A.decide(S,{p,kind:'haMove',title:`Hyperspace Assault: mueve la ficha ${i+1} (hasta distancia 1)`,data:{i},opts,noSkip:true})};
H.haMove={apply(S,q,sel){const t=S.obj.tokens[q.data.i],m=G.MM,k=String(sel[0]);if(t&&k[0]==='m'){const d=+k.slice(1);t.x+=DV[d][0]*m.DIST[0];t.y+=DV[d][1]*m.DIST[0]}A.haMoveNext(S,q.p)},ai(S,q){return ['stay']}};
})(typeof globalThis!=='undefined'?globalThis:window);

/* Double Agent: la colocación de la ficha a distancia 1 de la nave objetivo la elige el jugador que la coloca */
(function(G){
const A=G.Armada;if(!A||!A.promptH||!A.promptH.agRemove||A._dag)return;A._dag=1;const H=A.promptH,m=()=>G.MM;
const DN=['Arriba','Arriba-der.','Derecha','Abajo-der.','Abajo','Abajo-izq.','Izquierda','Arriba-izq.'],DV=[[0,-1],[.7,-.7],[1,0],[.7,.7],[0,1],[-.7,.7],[-1,0],[-.7,-.7]];
const ask=(S,p,cx,cy,r)=>{const M=m(),opts=[];for(let d=0;d<8;d++){const x=cx+DV[d][0]*r,y=cy+DV[d][1]*r;if(x>=10&&y>=10&&x<=M.W-10&&y<=M.H-10)opts.push({id:`${d}`,label:`${DN[d]} de la nave`})}
  S.agC=[cx,cy,r];A.decide(S,{p,kind:'agPlace',title:'Double Agent: coloca la ficha de objetivo a distancia 1 de la nave',data:{},opts,noSkip:true})};
H.agPlace={apply(S,q,sel){const c=S.agC,d=+sel[0];if(!c||isNaN(d))return;S.obj.tokens.push({x:c[0]+DV[d][0]*c[2],y:c[1]+DV[d][1]*c[2]});A.ev(S,'obj','Double Agent: ficha de objetivo colocada',{who:q.p})},ai(S,q){return [q.opts[0].id]}};
const pr=H.agRemove.apply;
H.agRemove.apply=function(S,q,sel){const o=S.obj;if(sel[0]==='yes'&&o.ag!=null&&A.isHuman&&A.isHuman(S,q.p)){const s=A.byId(S,o.ag);if(s&&!s.destroyed){const d=G.shipDims(A.def(s));o.ag=null;
  A.ev(S,'obj','Double Agent: el primer jugador aparta la ficha de la nave objetivo',{who:q.p});return ask(S,q.p,s.x,s.y,Math.max(d.w,d.l)/2+m().DIST[0]*0.7)}}return pr.call(this,S,q,sel)};
const ds=A.destroyShip;A.destroyShip=function(S,s){const w=!s.destroyed&&S.obj&&S.obj.id==='double_agent'&&S.obj.ag===s.id;const n=w?S.obj.tokens.length:0;const r=ds.call(this,S,s);
  if(w&&S.obj.tokens.length>n&&A.isHuman&&A.isHuman(S,1-s.owner)){S.obj.tokens.pop();const d=G.shipDims(A.def(s));ask(S,1-s.owner,s.x,s.y,Math.max(d.w,d.l)/2+m().DIST[0]*0.7)}return r};
})(typeof globalThis!=='undefined'?globalThis:window);

/* Palabra clave STRATEGIC (RRG): al acabar tu movimiento a distancia 1 de fichas de objetivo, puedes mover 1 de ellas a distancia 1 de ti. El jugador elige ficha y lado. */
(function(G){
const A=G.Armada,MM=G.MM;
const ST=['sensor_net','salvage_run','intel_sweep','fire_lanes','targeting_beacons','prototype_recovery'];
const DN=['E','SE','S','SO','O','NO','N','NE'];
const cands=(S,q)=>{if(!S.obj||!ST.includes(S.obj.id))return [];const o=[];(S.obj.tokens||[]).forEach((t,i)=>{if(t.ship!=null)return;if(G.polyDist(G.circlePoly(q.x,q.y,MM.SQ_R),G.circlePoly(t.x,t.y,0.5))<=MM.DIST[0]+1e-6)o.push(i)});return o};
const spots=q=>{const r=MM.SQ_R+MM.DIST[0]*0.5,o=[];for(let k=0;k<8;k++){const an=k*Math.PI/4,x=q.x+Math.cos(an)*r,y=q.y+Math.sin(an)*r;if(x<2||y<2||x>MM.W-2||y>MM.H-2)continue;o.push({k,x,y})}return o};
const ownC=(S,p)=>{const L=S.ships.filter(s=>!s.destroyed&&s.owner===p);if(!L.length)return [MM.W/2,MM.H/2];return [L.reduce((a,s)=>a+s.x,0)/L.length,L.reduce((a,s)=>a+s.y,0)/L.length]};
A.stratCheck=function(S,q){if(!q||q.destroyed||!A.hasKw(S,q,'strategic'))return;const c=cands(S,q);if(!c.length)return;
  const opts=c.map(i=>({id:String(i),label:`Ficha de objetivo ${i+1}`}));
  A.decide(S,{p:q.owner,kind:'strat1',title:`${A.sdef(q).name}: STRATEGIC — mueve 1 ficha de objetivo a distancia 1 de este escuadrón (opcional)`,data:{qid:q.id},opts})};
A.promptH.strat1={apply(S,q,sel){if(!sel.length)return;const sq=A.byId(S,q.data.qid);if(!sq||sq.destroyed)return;const i=+sel[0];if(!(S.obj.tokens||[])[i])return;
  const sp=spots(sq);if(!sp.length)return;A.decide(S,{p:q.p,kind:'strat2',title:`STRATEGIC: ¿en qué lado del escuadrón colocas la ficha ${i+1}?`,data:{qid:q.data.qid,i},opts:sp.map(s=>({id:String(s.k),label:DN[s.k]})),noSkip:true})},
  ai(S,q){const c=q.opts.map(o=>o.id);if(!c.length)return [];return [c[0]]}};
A.promptH.strat2={apply(S,q,sel){const sq=A.byId(S,q.data.qid),t=(S.obj.tokens||[])[q.data.i];if(!sq||!t||!sel.length)return;const s=spots(sq).find(z=>String(z.k)===sel[0]);if(!s)return;
  t.x=s.x;t.y=s.y;A.ev(S,q.p,`${A.sdef(sq).name}: STRATEGIC mueve la ficha de objetivo ${q.data.i+1} (${DN[s.k]})`)},
  ai(S,q){const sq=A.byId(S,q.data.qid);if(!sq)return [q.opts[0].id];const [cx,cy]=ownC(S,q.p);const sp=spots(sq);let b=sp[0],bd=1e9;for(const z of sp){const d=Math.hypot(z.x-cx,z.y-cy);if(d<bd){bd=d;b=z}}return [String(b.k)]}};
const pm=A.aceMoved;A.aceMoved=function(S,q){if(pm)pm.apply(this,arguments);A.stratCheck(S,q)};
for(const k of ['vcx','lambda'])if(G.SQUADS[k])G.SQUADS[k].kw.strategic=1;
})(typeof globalThis!=='undefined'?globalThis:window);

/* Hyperwave Signal Boost (carta): el jugador decide si la usa y qué escuadrones elige (hasta su valor de escuadrón, alcance cercano–largo);
   los escuadrones elegidos con AI atacan como si se hubieran activado por orden de escuadrón. */
(function(G){
const R=G.Armada,M=G.MM;
const rdyH=s=>s.up&&s.up.find(u=>u.id==='hyperwavesignalboost'&&!u.ex);
const inR=(s,z)=>G.polyDist(R.basePoly(s),G.circlePoly(z.x,z.y,M.SQ_R))<=M.RANGE[2];
const prev=R.sqActivate;
R.sqActivate=function(S,id){const q=R.byId(S,id);
  if(q&&S.phase==='squadron'&&!S.sqAct&&q.owner===S.turn&&!q.activated&&!q.destroyed&&!S.hsb&&!(S.sqCount>0)&&R.isHuman&&R.isHuman(S,q.owner)){
    const s=S.ships.find(x=>!x.destroyed&&x.owner===q.owner&&rdyH(x)&&inR(x,q));
    if(s){const n=R.sqValue?R.sqValue(s):(R.def(s).sq||0);
      const L=S.sqs.filter(z=>z!==q&&!z.destroyed&&!z.reserve&&z.owner===q.owner&&!z.activated&&inR(s,z));
      if(n>=2&&L.length){S.hsb={p:q.owner,ids:[id],pend:1}; // evita el modo automático mientras se decide
        const r=prev.call(this,S,id);
        if(r&&r.ok){R.decide(S,{p:q.owner,kind:'hsbPick',title:`${R.def(s).name}: Hyperwave Signal Boost — elige hasta ${n-1} escuadrón(es) más para activar este turno (sin elegir = no usar la carta)`,data:{ship:s.id,first:id,max:n-1},opts:L.map(z=>({id:String(z.id),label:R.sdef(z).name})),multi:{min:0,max:Math.min(n-1,L.length)}})}
        else S.hsb=null;
        return r}}}
  return prev.call(this,S,id)};
R.promptH.hsbPick={apply(S,q,sel){const s=R.byId(S,q.data.ship);const u=s&&rdyH(s);S.hsb=null;if(!s||!u||!sel||!sel.length)return;
    const ids=[q.data.first,...sel.map(Number).filter(i=>i!==q.data.first)].slice(0,q.data.max+1);u.ex=1;S.hsb={p:q.p,ids};S.sqCount=2-ids.length;
    R.ev(S,q.p,`${R.def(s).name}: Hyperwave Signal Boost activa ${ids.length} escuadrones este turno`)},
  ai(S,q){return q.opts.slice(0,q.data.max).map(o=>o.id)}};
const psa=R.startAttack;
R.startAttack=function(S,att,zone,t,viaCmd){
  if(!viaCmd&&att&&!R.isShip(att)&&S.hsb&&S.hsb.ids&&S.hsb.ids.includes(att.id)&&S.sqAct&&S.sqAct.id===att.id){const kw=R.sdef(att).kw;if(kw.aias||kw.aibat)viaCmd=true}
  return psa.call(this,S,att,zone,t,viaCmd)};
})(typeof globalThis!=='undefined'?globalThis:window);

/* Implacable (carta): el jugador decide cuántos escudos frontales gasta (0–2) antes de que un aliado cercano sufra daño de un ataque. */
(function(G){
const R=G.Armada,M=G.MM;
const rdyI=f=>f.up&&f.up.find(u=>u.id==='implacable'&&!u.ex);
const near=(f,t)=>(R.isShip(t)?G.polyDist(R.basePoly(f),R.basePoly(t)):G.polyDist(R.basePoly(f),G.circlePoly(t.x,t.y,M.SQ_R)))<=M.DIST[1];
const fd=R.finishDamage;
function askNext(S){const a=S.atk;if(!a)return false;const tgt=R.byId(S,a.tgt);if(!tgt)return false;a.implQ=a.implQ||[];
  const f=S.ships.find(x=>!x.destroyed&&x!==tgt&&x.owner===tgt.owner&&!a.implQ.includes(x.id)&&R.isHuman(S,x.owner)&&rdyI(x)&&x.shields.front>0&&near(x,tgt));
  if(!f)return false;a.implQ.push(f.id);const mx=Math.min(2,f.shields.front);
  R.decide(S,{p:f.owner,kind:'implacable',title:`${R.def(f).name}: Implacable — ¿cuántos escudos frontales gastas para reducir el daño a ${R.isShip(tgt)?R.def(tgt).name:R.sdef(tgt).name}? (se limita al daño recibido)`,data:{ship:f.id},opts:Array.from({length:mx+1},(_,i)=>({id:String(i),label:i?`Gastar ${i} escudo(s) frontal(es)`:'No usar Implacable'})),noSkip:true});return true}
R.finishDamage=function(S){const a=S.atk;
  if(a&&a.dice&&a.dice.some(d=>d.f==='H'||d.f==='C'||d.f==='HC')&&askNext(S))return {ok:1,pending:1};
  return fd.call(this,S)};
R.promptH.implacable={apply(S,q,sel){const a=S.atk;if(!a)return;a.implChoice=a.implChoice||{};a.implChoice[q.data.ship]=+(sel[0]||0);if(!askNext(S))R.finishDamage(S)},ai(S,q){return [q.opts[q.opts.length-1].id]}};
})(typeof globalThis!=='undefined'?globalThis:window);

/* Lira Wessex: el jugador decide si gasta la ficha de Reparar (antes de que el ataque reparta cartas boca arriba). */
(function(G){
const R=G.Armada;const fd2=R.finishDamage;
R.finishDamage=function(S){const a=S.atk;const tgt=a&&R.byId(S,a.tgt);
  if(a&&!a.liraAsked&&tgt&&R.isShip(tgt)&&R.isHuman&&R.isHuman(S,tgt.owner)&&(tgt.up||[]).some(u=>u.id==='lirawessex')&&tgt.toks&&tgt.toks.rep>0&&a.dice&&a.dice.some(d=>d.f==='C'||d.f==='HC')){
    a.liraAsked=true;R.decide(S,{p:tgt.owner,kind:'lira',title:`${R.def(tgt).name}: Lira Wessex — ¿gastas 1 ficha de Reparar para dar la vuelta boca abajo a la primera carta de daño boca arriba de este ataque (sin resolver su efecto)?`,data:{},opts:[{id:'y',label:'Sí, gastar la ficha de Reparar'},{id:'n',label:'No'}],noSkip:true});return {ok:1,pending:1}}
  return fd2.call(this,S)};
R.promptH.lira={apply(S,q,sel){const a=S.atk;if(!a)return;a.liraNo=sel[0]!=='y';R.finishDamage(S)},ai(S,q){return ['y']}};
})(typeof globalThis!=='undefined'?globalThis:window);

/* RRG (Winning and Losing / FAQ): al terminar la partida, las naves y escuadrones que siguen apartados por un efecto de carta cuentan como destruidos. */
(function(G){const A=G.Armada;
A.setAsideScore=function(S,sc){
  const viaCard=new Set([...(S.obj&&S.obj.hShip!=null?[S.obj.hShip]:[]),...(S.raddusShip||[]).filter(x=>x!=null),...Object.values((S.prof&&S.prof.aside)||{}).filter(x=>x!=null)]);
  for(const s of S.ships)if(s.destroyed&&s.aside&&viaCard.has(s.id)){const p=A.def(s).pts+(A.upPts?A.upPts(s):0);sc[1-s.owner]+=p;A.ev(S,'sys',`${A.def(s).name} seguía apartada: cuenta como destruida (+${p} para ${S.players[1-s.owner].name})`)}
  for(const q of S.sqs)if(q.destroyed&&q.reserve&&(q.rlb!=null||q.ih!=null||(S.obj&&(S.obj.hSqs||[]).includes(q.id)))){sc[1-q.owner]+=A.sdef(q).pts;A.ev(S,'sys',`${A.sdef(q).name} seguía apartado: cuenta como destruido`)}};
})(typeof globalThis!=='undefined'?globalThis:window);
