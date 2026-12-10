/* v69: exogorths (Infested Fields, Asteroid Tactics) según RRG: ataque antiescuadrón de 3 dados azules, daño 1 a naves que lo solapan. */
(function(G){
const A=()=>G.Armada;const MM=()=>G.MM;
function install(){const Ar=A();if(!Ar||Ar._obj4||!Ar._obj3||!G.OBJ||!G.OBJ.defs)return;Ar._obj4=1;const defs=G.OBJ.defs;
 const ev=(S,k,t,o)=>Ar.ev(S,k,t,o);const second=S=>1-S.first;const R=26;
 const vt=(S,p,n,why)=>{S.obj.vt[p]+=n;ev(S,'obj',`${S.players[p].name} gana ${n} ficha(s) de victoria (${why})`,{who:p})};
 const exos=S=>S.obstacles.filter(o=>o.type==='exogorth');
 const okPos=(S,x,y,self)=>{const M=MM();if(x<R+4||y<R+4||x>M.W-R-4||y>M.H-R-4)return false;
  for(const o of S.obstacles)if(o!==self&&Math.hypot(o.x-x,o.y-y)<o.r+R-2)return false;
  for(const t of (S.obj&&S.obj.tokens)||[])if(Math.hypot(t.x-x,t.y-y)<R+10)return false;
  const C=G.circlePoly(x,y,R);for(const s of S.ships)if(!s.destroyed&&G.polyDist(Ar.basePoly(s),C)<=0)return false;return true};
 const mkPoly=(x,y)=>{const n=6,poly=[];for(let i=0;i<n;i++){const an=i/n*6.283;poly.push([x+R*Math.cos(an),y+R*Math.sin(an)])}return poly};
 /* coloca un exogorth tocando el obstáculo base; devuelve el exogorth o null */
 const placeTouching=(S,base,toward)=>{const M=MM();let best=null,bd=1e9;
  for(let k=0;k<72;k++){const an=k/72*6.283,d=base.r+R+1;const x=base.x+Math.cos(an)*d,y=base.y+Math.sin(an)*d;if(!okPos(S,x,y))continue;
   const sc=toward?Math.hypot(x-toward[0],y-toward[1]):S.rn();if(sc<bd){bd=sc;best={x,y}}}
  if(!best)return null;const e={type:'exogorth',x:best.x,y:best.y,r:R,poly:mkPoly(best.x,best.y),touch:S.obstacles.indexOf(base)};
  S.obstacles.push(e);
  // escuadrones solapados: se recolocan tocando al exogorth
  for(const q of S.sqs){if(q.destroyed||q.x<-9000)continue;if(Math.hypot(q.x-e.x,q.y-e.y)<R+MM().SQ_R){for(let k=0;k<72;k++){const an=k/72*6.283,d=R+MM().SQ_R+1;const x=e.x+Math.cos(an)*d,y=e.y+Math.sin(an)*d;
     if(x<MM().SQ_R||y<MM().SQ_R||x>M.W-MM().SQ_R||y>M.H-MM().SQ_R)continue;if(Ar.sqBlocked(S,q,x,y))continue;q.x=x;q.y=y;break}}}
  return e};
 const enemyCentre=S=>{const en=S.ships.filter(s=>s.owner===S.first&&!s.destroyed);return en.length?[en.reduce((a,s)=>a+s.x,0)/en.length,en.reduce((a,s)=>a+s.y,0)/en.length]:[MM().W/2,MM().H/2]};
 const placeExos=(S,n)=>{const used=new Set(exos(S).map(e=>e.touch));let c=0;for(let i=0;i<n;i++){const cand=S.obstacles.filter((o,ix)=>o.type!=='exogorth'&&!used.has(ix)).sort((a,b)=>Math.hypot(a.x-enemyCentre(S)[0],a.y-enemyCentre(S)[1])-Math.hypot(b.x-enemyCentre(S)[0],b.y-enemyCentre(S)[1]));
   for(const b of cand){const e=placeTouching(S,b,enemyCentre(S));if(e){used.add(e.touch);c++;break}}}
  if(c)ev(S,'obj',`Exogorth: ${c} exogorth(s) se colocan tocando obstáculos`,{who:second(S)})};
 /* ataque de los exogorths al inicio de la fase de escuadrones */
 const exoAttacks=(S,moveAfter)=>{const ex=exos(S);if(!ex.length)return;const R_=Ar,order=[second(S),S.first];const chosen=new Set();
  for(const p of order){const c=ex.filter(e=>!chosen.has(e)).sort((a,b)=>cnt(S,b,p)-cnt(S,a,p))[0];if(c)chosen.add(c)}
  function cnt(S,e,p){return S.sqs.filter(q=>!q.destroyed&&q.owner!==p&&Math.hypot(q.x-e.x,q.y-e.y)-R-MM().SQ_R<=MM().DIST[0]).length}
  for(const e of chosen){for(const q of S.sqs.slice()){if(q.destroyed||q.reserve)continue;if(Math.hypot(q.x-e.x,q.y-e.y)-R-MM().SQ_R>MM().DIST[0])continue;
    const d=[0,1,2].map(()=>R_.rollDie(S,'b'));const ic=R_.icons(d);const n=ic.H+ic.C;
    ev(S,'damage',`Un exogorth ataca a ${R_.sdef(q).name}: ${n} de daño`,{who:q.owner,total:n});
    if(n>0){q.hull-=n;q.activated=true;if(q.hull<=0){q.hull=0;R_.destroySq(S,q)}}}}
  const touched=ex.map(e=>S.obstacles[e.touch]).filter(Boolean);
  for(const e of ex){const i=S.obstacles.indexOf(e);if(i>=0)S.obstacles.splice(i,1)}
  ev(S,'obj','Los exogorths se retiran del área de juego');
  if(moveAfter)for(const b of touched){if(!b||!S.obstacles.includes(b))continue;let best=null,bd=1e9;const c=enemyCentre(S);
   for(let k=0;k<40;k++){const an=S.rn()*6.283,r=S.rn()*MM().DIST[1];const x=b.x+Math.cos(an)*r,y=b.y+Math.sin(an)*r;if(x<b.r+4||y<b.r+4||x>MM().W-b.r-4||y>MM().H-b.r-4)continue;
    if(S.obstacles.some(o=>o!==b&&Math.hypot(o.x-x,o.y-y)<o.r+b.r))continue;const C=G.circlePoly(x,y,b.r);if(S.ships.some(s=>!s.destroyed&&G.polyDist(Ar.basePoly(s),C)<=0))continue;
    if((S.obj.tokens||[]).some(t=>Math.hypot(t.x-x,t.y-y)<b.r+10))continue;const d=Math.hypot(x-c[0],y-c[1]);if(d<bd){bd=d;best={x,y}}}
   if(best){const dx=best.x-b.x,dy=best.y-b.y;b.x=best.x;b.y=best.y;if(b.poly)b.poly=b.poly.map(p=>[p[0]+dx,p[1]+dy])}}};
 const inf=defs.infested_fields;
 Object.assign(defs.infested_fields,{partial:false,
  setup(S){placeExos(S,2)},
  squadStart(S){exoAttacks(S,true)},
  endRound(S){const n=2-exos(S).length;if(n>0)placeExos(S,n)}});
 Object.assign(defs.asteroid_tactics,{partial:false,
  setup(S){placeExos(S,2)},
  squadStart(S){exoAttacks(S,false)},
  endRound(S){placeExos(S,2-exos(S).length)}});
}
install();
})(typeof globalThis!=='undefined'?globalThis:window);
/* ---- v69b: HoloNet Override (gasto de ingeniería) y Double Agent (retirada de la ficha) ---- */
(function(G){
const A=()=>G.Armada;const MM=()=>G.MM;
function install(){const Ar=A();if(!Ar||Ar._obj4b||!Ar._obj4||!G.OBJ)return;Ar._obj4b=1;const defs=G.OBJ.defs,H=Ar.promptH;const second=S=>1-S.first;
 const ev=(S,k,t,o)=>Ar.ev(S,k,t,o);const vt=(S,p,n,why)=>{S.obj.vt[p]+=n;ev(S,'obj',`${S.players[p].name} gana ${n} ficha(s) de victoria (${why})`,{who:p})};
 const stNear=(S,s)=>{const st=S.obstacles.find(x=>x.type==='station');return st&&G.polyDist(Ar.basePoly(s),st.poly)<=MM().DIST[1]};
 Ar.holoCan=(S,s)=>!!(S.obj&&S.obj.id==='holonet_override'&&stNear(S,s)&&(s.owner===S.first||S.obj.pool>0));
 const rs=Ar.repairSpend;Ar.repairSpend=function(S,kind,arg){if(kind!=='holo')return rs.call(this,S,kind,arg);const s=Ar.byId(S,S.act.ship);const r=S.act.rep;if(!r)return {err:'sin reparar'};
  if(!Ar.holoCan(S,s))return {err:'no disponible'};if(r.left<2)return {err:'puntos'};r.left-=2;const o=S.obj;
  if(s.owner===S.first){o.pool++;ev(S,'obj',`${Ar.def(s).name} coloca una ficha de objetivo (HoloNet)`,{who:s.owner})}
  else{o.pool--;vt(S,s.owner,1,'retira una ficha de HoloNet')}return {ok:1}};
 Object.assign(defs.holonet_override,{partial:false,reveal(){}});
 /* Double Agent: a partir de la ronda 3, si nadie tiene fichas de victoria, el primer jugador puede apartar la ficha de la nave objetivo */
 H.agRemove={apply(S,q,sel){const o=S.obj;if(sel[0]!=='yes'||o.ag==null)return;const s=Ar.byId(S,o.ag);if(!s||s.destroyed)return;
   const en=S.ships.filter(x=>x.owner===S.first&&!x.destroyed).sort((a,b)=>Math.hypot(a.x-s.x,a.y-s.y)-Math.hypot(b.x-s.x,b.y-s.y))[0];const an=en?Math.atan2(en.y-s.y,en.x-s.x):0;
   const d=G.shipDims(Ar.def(s));const r=Math.max(d.w,d.l)/2+MM().DIST[0]*0.7;o.tokens.push({x:Math.min(MM().W-10,Math.max(10,s.x+Math.cos(an)*r)),y:Math.min(MM().H-10,Math.max(10,s.y+Math.sin(an)*r))});o.ag=null;
   ev(S,'obj','Double Agent: el primer jugador aparta la ficha de la nave objetivo y la coloca a distancia 1 de ella',{who:q.p})},ai(){return ['yes']}};
 Object.assign(defs.double_agent,{roundStart(S){const o=S.obj;if(S.round<3||o.ag==null||o.tokens.length||o.vt[0]||o.vt[1])return;
   Ar.decide(S,{p:S.first,kind:'agRemove',title:'Double Agent: nadie tiene fichas de victoria. ¿Retiras la ficha de la nave objetivo y la colocas a distancia 1 de ella?',data:{},opts:[{id:'yes',label:'Sí, retirar la ficha'}]})}});
}
install();
})(typeof globalThis!=='undefined'?globalThis:window);
/* ---- v70: ataques a estaciones sin armas (Station Assault / Show of Force) ----
   Las cartas de estación no están disponibles localmente: se asume casco 10, sin escudos ni fichas de defensa.
   El ataque usa la batería de la nave (zona no usada, distancia 1-3 sin comprobar arco) y se resuelve sin modificar dados. */
(function(G){
function install(){const A=G.Armada;if(!A||A._obj4c||!G.OBJ)return;A._obj4c=1;const M=G.MM,defs=G.OBJ.defs;
 const STHULL=10;
 const band=d=>d<=M.DIST[0]?1:d<=M.DIST[1]?2:d<=M.DIST[2]?3:9;
 A.stationTargets=function(S,s){if(!S.obj||!['station_assault','show_of_force'].includes(S.obj.id)||s.owner===S.first&&false)return [];
  if(s.owner!==S.first)return [];const max=A.def(s).size==='huge'?3:2;if(s.shipAtks>=max)return [];
  const zs=G.zn(A.def(s)).filter(z=>!s.zonesUsed.includes(z));if(!zs.length)return [];
  const out=[];S.obstacles.forEach((o,i)=>{if(o.type!=='station')return;const b=band(G.polyDist(A.basePoly(s),o.poly));if(b>3)return;let best=null;
   for(const z of zs){const zz=A.def(s).zones[z],pool=[];for(const c of ['r','b','k'])for(let k=0;k<(zz[c]||0);k++)if(c==='r'||c==='b'&&b<=2||c==='k'&&b<=1)pool.push(c);if(pool.length&&(!best||pool.length>best.pool.length))best={i,b,pool,zone:z}}
   if(best)out.push(best)});return out};
 A.stationAttack=function(S,id,i){const s=A.byId(S,id);const t=A.stationTargets(S,s).find(x=>x.i===i);if(!t)return {err:'sin objetivo'};
  const o=S.obstacles[i];o.hull=o.hull==null?STHULL:o.hull;const dice=t.pool.map(c=>A.rollDie(S,c));let n=0;for(const d of dice){if(d.f==='H'||d.f==='C')n++;else if(d.f==='HC')n+=2}
  s.zonesUsed.push(t.zone);s.shipAtks++;o.hull-=n;
  A.ev(S,'attack',`${A.def(s).name} ataca la estación: ${n} de daño (casco ${Math.max(0,o.hull)}/${STHULL})`,{who:s.owner});
  if(o.hull<=0){S.obj.stDead=(S.obj.stDead||0)+1;S.obstacles.splice(i,1);A.ev(S,'obj','Estación destruida',{who:s.owner})}return {ok:1}};
 defs.station_assault.endGame=function(S){const n=S.obstacles.filter(o=>o.type==='station').length,d=S.obj.stDead||0;
  const vt=(p,k,w)=>{S.obj.vt[p]+=k;A.ev(S,'obj',`${S.players[p].name} gana ${k} ficha(s) de victoria (${w})`,{who:p})};
  if(n)vt(1-S.first,n,'estaciones no destruidas');if(d)vt(S.first,d,'estaciones destruidas')};
 defs.show_of_force.endGame=defs.station_assault.endGame;defs.station_assault.partial=false;defs.show_of_force.partial=false;
}
install();
})(typeof globalThis!=='undefined'?globalThis:window);
/* ---- v71: Admiral Ackbar (elección antes del paso de ataque) ---- */
(function(G){
function install(){const A=G.Armada;if(!A||A._ack||!A.promptH||!A.decide)return;A._ack=1;
 const isAck=(S,s)=>A.cmdIs(S,s.owner,'admiralackbar');
 A.ackAsk=function(S){const s=A.byId(S,S.act&&S.act.ship);if(!s||s.destroyed||!isAck(S,s)||(s.cu&&s.cu.ackAsked))return;s.cu=s.cu||{};s.cu.ackAsked=1;s.cu.ackMode=false;
  A.decide(S,{p:s.owner,kind:'ackMode',title:'Admiral Ackbar: ¿atacar solo desde las zonas izquierda y derecha para añadir 2 dados rojos a cada ataque contra naves?',data:{id:s.id},opts:[{id:'yes',label:'Sí'}]})};
 A.promptH.ackMode={apply(S,q,sel){const s=A.byId(S,q.data.id);if(s&&sel[0]==='yes'){s.cu=s.cu||{};s.cu.ackMode=true;A.ev(S,'cmd','Admiral Ackbar: solo zonas izquierda/derecha, +2 dados rojos contra naves',{who:s.owner})}},
  ai(S,q){const s=A.byId(S,q.data.id),z=A.def(s).zones,t=k=>z[k]?(z[k].r||0)+(z[k].b||0)+(z[k].k||0):0;return t('left')+t('right')+2>=t('front')+t('rear')?['yes']:[]}};
 const lt=A.legalTargets;A.legalTargets=function(S,att,zone,...r){if(att&&att.cu&&att.cu.ackMode&&A.isShip(att)&&zone&&zone!=='left'&&zone!=='right')return [];return lt.call(this,S,att,zone,...r)};
 const sp=A.startAttackPhase;A.startAttackPhase=function(S){const r=sp.call(this,S);A.ackAsk(S);return r};
}
install();
})(typeof globalThis!=='undefined'?globalThis:window);
/* ---- v71: Plo Koon — Grit a escuadrones sin Adept a distancia 1 de un escuadrón amigo con Adept ---- */
(function(G){
function install(){const A=G.Armada;if(!A||A._plo)return;A._plo=1;const M=G.MM;const kd=A.kwDyn;
 A.kwDyn=function(S,q,k){if(k==='grit'&&!A.isShip(q)&&A.cmdIs&&A.cmdIs(S,q.owner,'plokoon')&&!A.sdef(q).kw.adept&&S.sqs.some(o=>o!==q&&!o.destroyed&&o.owner===q.owner&&A.sdef(o).kw.adept&&Math.hypot(o.x-q.x,o.y-q.y)-2*M.SQ_R<=M.DIST[0]))return 1;return kd?kd(S,q,k):0};}
install();
})(typeof globalThis!=='undefined'?globalThis:window);
/* ---- v71: Base Defense: Ion Cannon — el 2º jugador despliega primero y todo; coloca 3 fichas tras desplegar; el cañón no retira fichas ---- */
(function(G){
function install(){const A=G.Armada;if(!A||A._bdic||!G.OBJ)return;A._bdic=1;const M=G.MM,d=G.OBJ.defs.base_defense_ion_cannon;
 d.secondAllFirst=true;d.partial=false;
 d.setup=function(S){S.obj.tokens=[]};
 d.afterDeploy=function(S){const p=1-S.first,T=S.obj.tokens;T.length=0;
  const foes=S.ships.filter(s=>!s.destroyed&&s.owner===S.first).sort((a,b)=>A.def(b).pts-A.def(a).pts);
  for(let i=0;i<3;i++){const f=foes[i%Math.max(1,foes.length)];let x=M.W/2,y=M.H/2;
   if(f){const ang=Math.atan2(M.H/2-f.y,M.W/2-f.x),r=M.DIST[1]+10*i;x=f.x+Math.cos(ang)*r;y=f.y+Math.sin(ang)*r}
   T.push({x:Math.min(M.W-10,Math.max(10,x)),y:Math.min(M.H-10,Math.max(10,y))})}
  A.ev(S,'obj','El segundo jugador coloca 3 fichas de objetivo',{who:p})};
 d.cmdEnd=function(S){const T=S.obj.tokens;if(!T.length)return;let best=null,bs=-1;
  for(const s of S.ships){if(s.destroyed||s.owner===1-S.first)continue;const ok=T.some(k=>G.polyDist(A.basePoly(s),G.circlePoly(k.x,k.y,0.5))<=M.DIST[2]);if(!ok)continue;
   const sc=s.hmax-s.dmg.length+A.def(s).pts/20;if(sc>bs){bs=sc;best=s}}
  if(!best)return;const s=best;const dice=[0,1,2,3].map(()=>A.rollDie(S,'b'));let n=0,crit=false;
  for(const x of dice){if(x.f==='H')n++;else if(x.f==='HC'){n++;crit=true}else if(x.f==='C')crit=true}
  A.ev(S,'obj',`Cañón de iones de la base ataca a ${A.def(s).name}: ${n} de daño`,{who:1-S.first});
  if(crit){const t=(s.def||[]).find(t=>t.st==='ready')||(s.def||[]).find(t=>t.st==='exh');if(t){t.st=t.st==='ready'?'exh':'gone';A.ev(S,'obj','Crítico azul: el defensor agota una ficha de defensa',{who:s.owner})}}
  if(n)A.damageSimple(S,s,n);if(s.dmg.length>=s.hmax)A.destroyShip(S,s)};
}
install();
})(typeof globalThis!=='undefined'?globalThis:window);
/* ---- v73: estaciones con datos reales (cartas imgur en los archivos subidos) ----
   Unarmed Station: casco 10. Armed Station (carta del mod): casco 13; ERRATA RRG: antiescuadrón 1 dado azul, batería 2 rojos + 2 azules. Sin efectos críticos. */
(function(G){
function install(){const A=G.Armada;if(!A||A._st73||!G.OBJ)return;A._st73=1;const M=G.MM,defs=G.OBJ.defs;
 const band=d=>d<=M.DIST[0]?1:d<=M.DIST[1]?2:d<=M.DIST[2]?3:9;
 const second=S=>1-S.first;
 const stn=S=>S.obstacles.find(o=>o.type==='station');
 const cnt=dice=>{let n=0;for(const x of dice){if(x.f==='H'||x.f==='C')n++;else if(x.f==='HC')n+=2}return n};
 /* objetivo del ataque: nave enemiga más cercana a alcance de batería; si no hay, escuadrones a alcance de antiescuadrón */
 A.armedTargets=function(S){const st=stn(S);if(!st)return {ships:[],sqs:[]};
  const ships=S.ships.filter(s=>!s.destroyed&&s.owner===S.first).map(s=>({s,b:band(G.polyDist(A.basePoly(s),st.poly))})).filter(x=>x.b<=3).sort((a,b)=>a.b-b.b);
  const sqs=S.sqs.filter(q=>!q.destroyed&&q.owner===S.first&&band(G.polyDist(G.circlePoly(q.x,q.y,M.SQ_R),st.poly))<=2);
  return {ships,sqs}};
 A.armedAttack=function(S,pick,all){const T=A.armedTargets(S),R=A;
  const shipsIn=T.ships.filter(x=>x.b<=3);
  if(shipsIn.length){const tg=pick!=null&&shipsIn.find(x=>x.s.id===pick)||shipsIn[0];const pl=tg.b<=2?['r','r','b','b']:['r','r'];const n=cnt(pl.map(c=>R.rollDie(S,c)));
   R.ev(S,'attack',`La estación armada ataca a ${R.def(tg.s).name} (batería: ${pl.length===4?'2 rojos + 2 azules':'2 rojos'}): ${n} de daño`,{who:second(S)});if(n)R.damageSimple(S,tg.s,n);if(tg.s.dmg.length>=tg.s.hmax)R.destroyShip(S,tg.s);return {ok:1}}
  if(T.sqs.length){const list=all?T.sqs:[pick!=null&&T.sqs.find(x=>x.id===pick)||T.sqs[0]];
   for(const q of list){if(q.destroyed)continue;const n=cnt([R.rollDie(S,'b')]);
    R.ev(S,'attack',`La estación armada ataca a ${R.sdef(q).name} (antiescuadrón: 1 dado azul): ${n} de daño`,{who:second(S)});
    if(n){q.hull-=n;if(q.hull<=0){q.hull=0;R.destroySq(S,q)}}}return {ok:1}}
  return {err:'sin objetivos a alcance'}};
 defs.independent_station.cmdEnd=function(S){A.armedAttack(S,null,true)};defs.independent_station.partial=false;
 /* Base Defense: Armed Station — una vez por ronda, en lugar de activar una nave */
 defs.base_defense_armed_station.cmdEnd=function(){};defs.base_defense_armed_station.partial=false;
 A.armedStationCan=(S,p)=>!!(S.obj&&S.obj.id==='base_defense_armed_station'&&S.phase==='ship'&&!S.act&&S.turn===p&&p===second(S)&&S.obj.stRound!==S.round&&A.unactivated(S,p).length&&(A.armedTargets(S).ships.length||A.armedTargets(S).sqs.length));
 A.armedStationAct=function(S,p,pick){if(!A.armedStationCan(S,p))return {err:'no disponible'};S.obj.stRound=S.round;const r=A.armedAttack(S,pick);
  if(r.ok){S.turn=1-S.turn;S.lastPass=-1;A.nextTurnIfNone(S)}return r};
 /* la IA usa la estación cuando puede */
}
install();
})(typeof globalThis!=='undefined'?globalThis:window);
