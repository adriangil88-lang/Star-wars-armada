/* v68: completa objetivos parciales: Rift Ambush, Fleet Ambush, Surprise Attack (despliegue), Abandoned Mining Facility (ingeniería),
   Steal Supplies (escuadrones), Prototype Recovery (daño del prototipo). */
(function(G){
const A=()=>G.Armada;const MM=()=>G.MM;
function install(){const Ar=A();if(!Ar||!Ar.promptH||Ar._obj3||!Ar._final2||!G.OBJ||!G.OBJ.defs)return;Ar._obj3=1;const H=Ar.promptH,defs=G.OBJ.defs;
 const ev=(S,k,t,o)=>Ar.ev(S,k,t,o);const second=S=>1-S.first;const isS=o=>Ar.isShip(o);
 const vt=(S,p,n,why)=>{S.obj.vt[p]+=n;ev(S,'obj',`${S.players[p].name} gana ${n} ficha(s) de victoria (${why})`,{who:p})};
 const flagOf=(S,p)=>S.ships.find(s=>s.owner===p&&s.flag)||S.ships.filter(s=>s.owner===p).sort((a,b)=>Ar.def(b).pts-Ar.def(a).pts)[0];
 const inb=poly=>poly.every(p=>p[0]>=0&&p[1]>=0&&p[0]<=MM().W&&p[1]<=MM().H);
 const clearShip=(S,s,poly)=>!S.ships.some(o=>o!==s&&!o.destroyed&&o.x>-9000&&G.satOverlap(poly,Ar.basePoly(o)))&&!S.sqs.some(q=>!q.destroyed&&q.x>-9000&&G.satOverlap(poly,Ar.sqPoly(q)));
 const noObs=(S,poly)=>!S.obstacles.some(o=>G.satOverlap(poly,o.poly));

 /* ================= Rift Ambush ================= */
 const riftNear=(S,s)=>S.obstacles.some(o=>o.type==='rift'&&G.polyDist(Ar.basePoly(s),o.poly)<=MM().DIST[1]);
 Ar.forcedMove=function(S,s,speed,yaw){const a=S.act;if(!a||a.ship!==s.id)return false;const sp0=s.speed,st0=a.step;a.step='move';s.speed=speed;a.riftBusy=true;
  const r=Ar.maneuver(S,{speed,clicks:speed?[yaw||0]:[]});a.riftBusy=false;if(!s.destroyed)s.speed=sp0;a.step=st0==='done'?'done':'done';return !!(r&&r.ok)};
 H.riftPick={apply(S,q,sel){if(!sel.length)return;const [id,d]=sel[0].split(':');const s=Ar.byId(S,+id);if(!s||s.destroyed)return;const sp0=s.speed;
   // movimiento forzado fuera de activación: se simula con una activación mínima
   const keep=S.act;S.act={ship:s.id,step:'move',dialSpent:false,navDial:false,riftBusy:true};const sp1=s.speed;s.speed=1;
   const r=Ar.maneuver(S,{speed:1,clicks:[0]});S.act=keep;
   if(!s.destroyed){s.speed=Math.max(0,Math.min(Math.max(...Object.keys(Ar.def(s).speed).map(Number)),sp0+(+d)));if(s.speed>0&&!Ar.def(s).speed[s.speed])s.speed=sp0}
   ev(S,'obj',`Rift Ambush: ${Ar.def(s).name} ejecuta una maniobra de velocidad 1 y su velocidad pasa a ${s.speed}`,{who:q.p})},
  ai(S,q){const en=S.ships.filter(s=>s.owner!==q.p&&!s.destroyed).sort((a,b)=>Ar.def(b).pts-Ar.def(a).pts)[0];return en?[en.id+':0']:[]}};
 Object.assign(defs.rift_ambush,{impl:true,partial:false,
  afterDeploy(S){const p=second(S);const opts=[];for(const s of S.ships)if(s.owner!==p&&!s.destroyed)for(const d of [-1,0,1]){if(d<0&&s.speed<1)continue;opts.push({id:s.id+':'+d,label:Ar.def(s).name+' — velocidad '+(d>0?'+1':d<0?'−1':'sin cambio')})}
   if(opts.length)Ar.decide(S,{p,kind:'riftPick',title:'Rift Ambush: elige una nave enemiga; ejecutará una maniobra de velocidad 1 (sin guiñada) y podrás cambiar su velocidad en 1',noSkip:false,data:{},opts})},
  afterMove(S,s){const a=S.act;if(!a||a.riftBusy||a.riftDone||s.destroyed||!riftNear(S,s))return;a.riftDone=true;
   ev(S,'obj',`${Ar.def(s).name} está cerca de la grieta gravitatoria y ejecuta una maniobra de velocidad 1`,{who:s.owner});
   let yaw=0;if(s.owner===second(S)){const y1=(Ar.yawList(s,1,null)||[0])[0]||0;const en=S.ships.filter(o=>o.owner!==s.owner&&!o.destroyed)[0];if(y1&&en){const side=Math.sign((en.x-s.x)*Math.cos(s.a)+(en.y-s.y)*Math.sin(s.a));yaw=side*y1}}
   Ar.forcedMove(S,s,1,yaw)}});

 /* ================= Fleet Ambush ================= */
 const zone=()=>{const d=MM().DIST[4];return {x0:d,x1:MM().W-d,y0:d,y1:MM().H-d}};
 const inZone=poly=>{const z=zone();return poly.every(p=>p[0]>=z.x0&&p[0]<=z.x1&&p[1]>=z.y0&&p[1]<=z.y1)};
 Object.assign(defs.fleet_ambush,{impl:true,partial:false,
  setup(S){const z=zone();S.obj.tokens=[{x:z.x0,y:z.y0},{x:z.x1,y:z.y0},{x:z.x0,y:z.y1},{x:z.x1,y:z.y1}];S.obj.amb=true;ev(S,'obj','Fleet Ambush: zona de emboscada marcada en el centro de la mesa')},
  deployZone(S,s,poly){if(!S.obj.amb||s.owner!==S.first)return;const n=S.ships.filter(o=>o.owner===s.owner&&o!==s&&o.placed!==false&&o.x>-9000).length;
   if(n%2!==0)return;if(!inZone(poly))return 'en tus turnos de despliegue impares debes desplegar dentro de la zona de emboscada';return 'ok'},
  autoShipPos(S,s){if(s.owner!==S.first)return null;const n=S.ships.filter(o=>o.owner===s.owner&&o!==s&&o.placed!==false&&o.x>-9000).length;if(n%2!==0)return null;
   const z=zone(),d=Ar.def(s);for(let k=0;k<600;k++){const x=z.x0+S.rn()*(z.x1-z.x0),y=z.y0+S.rn()*(z.y1-z.y0),a=s.owner===0?0:Math.PI;const dm=G.shipDims(d);
    const poly=G.basePoly({...s,x,y,a},d);if(!inZone(poly)||Ar.canDeployHere(S,s,x,y,a))continue;return {x,y,a}}return null},
  afterDeploy(S){const o=S.obj;if(!o.amb)return;o.amb=false;o.tokens.length=0;
   // despliegue automático: las naves en turnos impares del primer jugador se colocan en la zona de emboscada
   const mine=S.ships.filter(s=>s.owner===S.first);if(mine.some(s=>s.placed!==undefined))return;
   mine.forEach((s,i)=>{if(i%2!==0)return;const z=zone(),d=Ar.def(s);let ok=false;
    for(let k=0;k<700&&!ok;k++){const x=z.x0+S.rn()*(z.x1-z.x0),y=z.y0+S.rn()*(z.y1-z.y0),a=S.first===0?0:Math.PI;const poly=G.basePoly({...s,x,y,a},d);
     if(!inZone(poly)||!noObs(S,poly)||!clearShip(S,s,poly))continue;const old=[s.x,s.y];s.x=x;s.y=y;s.a=a;ok=true;
     for(const q of S.sqs)if(!q.destroyed&&q.owner===s.owner&&Math.hypot(q.x-old[0],q.y-old[1])<MM().DIST[1]+60){q.x+=s.x-old[0];q.y+=s.y-old[1];clampSq(q);Ar.nudgeSqBase(S,q)}}
    if(ok)ev(S,'obj','Fleet Ambush: '+d.name+' se despliega en la zona de emboscada',{who:s.owner})})}});

 /* ================= Surprise Attack ================= */
 const clampSq=q=>{const M=MM(),sx=M.setupX?M.setupX():[0,M.W];const lo=M.WIDE?sx[0]+M.SQ_R:M.SQ_R,hi=M.WIDE?sx[1]-M.SQ_R:M.W-M.SQ_R;q.x=Math.min(hi,Math.max(lo,q.x));q.y=Math.min(M.H-M.SQ_R,Math.max(M.SQ_R,q.y))}; /* RRG Play Area: los escuadrones desplazados con su nave no salen del área */
 const so=defs.surprise_attack;const so0={setup:so.setup,afterDeploy:so.afterDeploy};
 Object.assign(defs.surprise_attack,{impl:true,partial:false,
  placeObs(S){const R=Ar,M=MM();R.placeObstacles(S,{types:['asteroid','asteroid','asteroid','debris','debris']});
   // estación a distancia 1-5 del borde del primer jugador
   const r=34,edgeY=S.first===0?M.H:0;for(let t=0;t<400;t++){const x=60+S.rn()*(M.W-120),dd=r+8+S.rn()*(M.DIST[4]-2*r-16),y=S.first===0?M.H-dd:dd;
    if(S.obstacles.every(o=>Math.hypot(o.x-x,o.y-y)>o.r+r+10)){const poly=[];for(let i=0;i<6;i++){const ang=i/6*6.283,rr=r*(0.9+0.2*S.rn());poly.push([x+rr*Math.cos(ang),y+rr*Math.sin(ang)])}S.obstacles.push({type:'station',x,y,r,poly});break}}},
  deployZone(S,s){if(s.owner!==S.first)return;const f=flagOf(S,S.first);if(!f||s.id!==f.id)return;return 'ok'},
  deployOverlapOk(S,s,o){return s.owner===S.first&&flagOf(S,S.first)===s},
  deploySpeedCap(S,s){if(s.owner!==S.first)return;const m=Math.max(...Object.keys(Ar.def(s).speed).map(Number));return Math.ceil(m/2)},
  deployPick(S,list){const f=flagOf(S,S.first);if(f&&list.includes(f))return f},
  autoShipPos(S,s){const f=flagOf(S,S.first);if(s.owner!==S.first||s!==f)return null;const st=S.obstacles.find(o=>o.type==='station');if(!st)return null;const d=Ar.def(s);
   for(let k=0;k<400;k++){const x=st.x+(S.rn()-0.5)*40,y=st.y+(S.rn()-0.5)*40,a=S.first===0?0:Math.PI;if(!Ar.canDeployHere(S,s,x,y,a))return {x,y,a}}return null},
  afterDeploy(S){const f=flagOf(S,S.first),st=S.obstacles.find(o=>o.type==='station');
   for(const s of S.ships)if(s.owner===S.first){const m=Math.max(...Object.keys(Ar.def(s).speed).map(Number));const cap=Math.ceil(m/2);if(s.speed>cap)s.speed=cap}
   if(f&&st&&!G.satOverlap(Ar.basePoly(f),st.poly)&&S.ships.every(s=>s.placed===undefined)){const old=[f.x,f.y];for(let k=0;k<900;k++){const sp=k<300?50:140;f.x=st.x+(S.rn()-0.5)*sp;f.y=st.y+(S.rn()-0.5)*sp;const pl=Ar.basePoly(f);if(clearShip(S,f,pl)&&pl.every(pt=>pt[0]>=0&&pt[1]>=0&&pt[0]<=MM().W&&pt[1]<=MM().H)&&G.satOverlap(pl,st.poly))break} /* RRG Play Area: la nave sigue dentro del área y sobre la estación */
    for(const q of S.sqs)if(!q.destroyed&&q.owner===f.owner&&Math.hypot(q.x-old[0],q.y-old[1])<MM().DIST[1]+60){q.x+=f.x-old[0];q.y+=f.y-old[1];clampSq(q);Ar.nudgeSqBase(S,q)}
    ev(S,'obj','Surprise Attack: el buque insignia del primer jugador se despliega sobre la estación',{who:f.owner})}
   if(so0.afterDeploy)so0.afterDeploy(S)}});
 // la estación bajo el buque insignia no daña al desplegarlo: no hay efecto de solape al desplegar

 /* ================= Abandoned Mining Facility: gasto de ingeniería ================= */
 const mineTargets=(S,s)=>S.obstacles.map((o,i)=>({o,i})).filter(x=>(x.o.type==='station'||x.o.type==='dust')&&!x.o.removed&&G.polyDist(Ar.basePoly(s),x.o.poly)<=MM().DIST[0]);
 Ar.mineTargets=(S,s)=>S.obj&&S.obj.id==='abandoned_mining_facility'?mineTargets(S,s):[];
 const rs=Ar.repairSpend;Ar.repairSpend=function(S,kind,arg){if(kind!=='mine')return rs.call(this,S,kind,arg);const s=Ar.byId(S,S.act.ship);const r=S.act.rep;if(!r)return {err:'sin reparar'};
  if(!S.obj||S.obj.id!=='abandoned_mining_facility')return {err:'sin objetivo'};const t=mineTargets(S,s).find(x=>x.i===+arg.idx);if(!t)return {err:'sin obstáculo a distancia 1'};
  const c=t.o.type==='station'?3:2;if(r.left<c)return {err:'puntos'};r.mined=r.mined||{};r.left-=c;r.mined[t.i]=(r.mined[t.i]||0)+1;vt(S,s.owner,1,t.o.type==='station'?'extrae de la estación':'extrae del campo de polvo');
  if(t.o.type==='dust'&&r.mined[t.i]>1){t.o.removed=true;S.obstacles.splice(t.i,1);ev(S,'obj','El campo de polvo se agota y se retira del área de juego',{who:s.owner})}return {ok:1}};
 Object.assign(defs.abandoned_mining_facility,{partial:false});

 /* ================= Steal Supplies: escuadrones ================= */
 const ss=defs.steal_supplies;const ss0={reveal:ss.reveal,setup:ss.setup,endGame:ss.endGame};
 Object.assign(defs.steal_supplies,{partial:false,
  setup(S){ss0.setup(S);S.obj.sqk={}},
  reveal(S,s){const o=S.obj;if(s.owner!==S.first||!o.pool)return;const st=S.obstacles.find(x=>x.type==='station');if(!st||G.polyDist(Ar.basePoly(s),st.poly)>MM().DIST[0])return;
   const cap=Ar.def(s).cmd-(o.otk[s.id]||0);if(cap>0){ss0.reveal(S,s);return}
   const q=S.sqs.find(x=>!x.destroyed&&x.owner===s.owner&&!o.sqk[x.id]&&G.polyDist(Ar.basePoly(s),G.circlePoly(x.x,x.y,MM().SQ_R))<=MM().DIST[0]);
   if(q){o.pool--;o.sqk[q.id]=1;ev(S,'obj',`${Ar.def(s).name} pasa suministros a ${Ar.sdef(q).name}`,{who:s.owner})}},
  endGame(S){const o=S.obj;ss0.endGame(S);let a=0;for(const q of S.sqs){if(q.destroyed||q.owner!==S.first||!o.sqk||!o.sqk[q.id])continue;
    if(S.ships.every(e=>e.destroyed||e.owner===S.first||G.polyDist(Ar.basePoly(e),G.circlePoly(q.x,q.y,MM().SQ_R))>MM().DIST[1]))a++}if(a)vt(S,S.first,a,'escuadrones con suministros lejos de naves enemigas')}});
 { const pd=Ar.destroySq;const prev=pd;Ar.sqDestroyedSS=1;const sd=Ar.sqDestroyed;Ar.sqDestroyed=function(S,q){if(sd)sd.call(this,S,q);if(S.obj&&S.obj.id==='steal_supplies'&&S.obj.sqk&&S.obj.sqk[q.id]){delete S.obj.sqk[q.id];vt(S,second(S),1,'destruye un escuadrón con suministros')}}}

 /* ================= Prototype Recovery: daño del prototipo ================= */
 { const ad=Ar.aceDmg;Ar.aceDmg=function(S,att,tgt,a,total,ic,tShip,aShip){let t=ad?ad.call(this,S,att,tgt,a,total,ic,tShip,aShip):total;
   if(!aShip&&S.obj&&S.obj.id==='prototype_recovery'&&S.obj.proto===att.id&&S.obj.protoOwner!==null&&ic.H>0){t+=ic.H;ev(S,'obj','Prototipo: cada impacto añade 1 al daño total',{who:att.owner})}return t}}
 defs.prototype_recovery.partial=false;
}
install();
})(typeof globalThis!=='undefined'?globalThis:window);
