/* IA de Armada: evaluación lineal de posiciones con pesos aprendidos por autojuego (estrategias evolutivas).
   Niveles: easy (ruido alto, sin anticipación), medium (pesos aprendidos), hard (pesos aprendidos + anticipación de 1 turno). */
(function(G){
const A=G.Armada,{MM,V}=G;const ZN=['front','left','right','rear'];const znS=s=>G.zn(A.def(s));const WD=(k,h)=>h?({front:0,right:1.15,left:-1.15,raux:2.3,laux:-2.3,rear:Math.PI})[k]:(k==='front'?0:k==='right'?Math.PI/2:k==='rear'?Math.PI:-Math.PI/2);
const NF=24;
/* Parámetros de la IA (vector aprendido por autojuego). Tres juegos de parámetros: easy / medium / hard (js/weights.js).
   w: pesos de la evaluación de maniobra (ver features()); dial: preferencias de comando; atk: valoración de objetivos; def: umbrales de defensa;
   act: orden de activación; sq: escuadrones; hla: peso de la anticipación (solo difícil). */
const DEFAULT_P={w:[1.488,1.91,-1.629,-0.069,0.561,-1.22,0.408,0.088,-0.821,-1.42,1.419,0.277,0,0,0,0,0,0,0,0,0,0,0,0],
  dial:{nav:0.9,navFirst:0.2,conClose:1,conFar:0.5,repDmg:0.6,repOk:0.1,sqRes:1.8,sq:0.7,sqNo:0},
  atk:{shDown:0.8,kill:1.5,sqMul:0.8,obstr:0.75,thr:0.15,ptsW:0.005,shipMul:1},
  def:{brace:2,evade:1.5,scatter:2,redirMin:0},
  sq:{atk:3,dist:-0.0025,bomberShip:1.3,sqTgt:1.1},hla:0.45};
G.AIDEFAULT=DEFAULT_P;
G.AIPS=G.AIPS||[null,null];                        // sustitución por jugador (entrenamiento)
const PR=(p,lvl)=>(G.AIPS[p])||(G.AIPSETS&&G.AIPSETS[lvl])||DEFAULT_P;
function enemyOf(S,p){return S.ships.filter(s=>!s.destroyed&&s.owner!==p)}
// Características de una pose candidata para la nave s (pose: x,y,a)
function features(S,s,pose){
  const d=A.def(s);const f=new Array(NF).fill(0);const me={...s,x:pose.x,y:pose.y,a:pose.a};
  const zp=G.zonePolys(me,d);const dm=G.shipDims(d);
  const enemies=enemyOf(S,s.owner);if(!enemies.length)return f;
  let bestOff=0,expo=0,nearest=1e9;
  for(const e of enemies){
    const ed=A.def(e);const ezp=A.zonePolys(e);
    // potencia ofensiva: dados de mis zonas que alcanzan a e (aprox por distancia al centro)
    const dc=V.dist([me.x,me.y],[e.x,e.y]);nearest=Math.min(nearest,dc);
    for(const k of znS(me)){const z=d.zones[k];const wedgeDir=WD(k,d.size==='huge');
      const ang=Math.atan2(e.x-me.x,-(e.y-me.y))-me.a-wedgeDir;const na=Math.atan2(Math.sin(ang),Math.cos(ang));
      if(Math.abs(na)<0.8){const band=G.rangeBand(Math.max(0,dc-60));const dice=band<=1?z.r+z.b+z.k:band===2?z.r+z.b:band===3?z.r:0;bestOff=Math.max(bestOff,dice)}}
    // exposición: dados enemigos sobre mi zona más débil
    for(const k of znS(e)){const z=ed.zones[k];const wedgeDir=WD(k,ed.size==='huge');
      const ang=Math.atan2(me.x-e.x,-(me.y-e.y))-e.a-wedgeDir;const na=Math.atan2(Math.sin(ang),Math.cos(ang));
      if(Math.abs(na)<0.8){const band=G.rangeBand(Math.max(0,dc-60));const dice=band<=1?z.r+z.b+z.k:band===2?z.r+z.b:band===3?z.r:0;
        // ¿qué zona mía recibe? aprox: la más cercana al enemigo
        expo+=dice}}
  }
  const cx=MM.W/2,cy=MM.H/2;const edge=Math.min(me.x,MM.W-me.x,me.y,MM.H-me.y);
  f[0]=bestOff/6;                        // potencia ofensiva
  f[1]=-expo/12;                          // exposición
  f[2]=1/(1+nearest/150);                  // cercanía al enemigo
  f[3]=Math.min(edge,200)/200;           // lejos del borde
  f[4]=edge<dm.l?-1:0;                     // riesgo de salir
  f[5]=0;
  let obs=0;const poly=G.basePoly(me,d);for(const o of S.obstacles)if(G.satOverlap(poly,o.poly))obs+=o.type==='asteroid'?1:o.type==='debris'?0.7:-0.5;
  f[6]=-obs;                              // obstáculos
  const heading=Math.atan2(cx-me.x,-(cy-me.y))-me.a;f[7]=Math.cos(heading);// mirar al centro
  let rearExp=0;for(const e of enemies){const ang=Math.atan2(me.x-e.x,-(me.y-e.y))-e.a;if(Math.abs(Math.atan2(Math.sin(ang),Math.cos(ang)))<0.9)rearExp++}f[8]=-rearExp*0.3;
  f[9]=0;f[10]=Math.min(me.speed||s.speed,4)/4*0.2;f[11]=0;
  // rasgos 12-19 (aprendidos): cobertura, cohesión, retirada, zonas débiles, velocidad, orientación, colisión, escuadrones
  let cover=0,weak=0,faceN=0;const nd=enemies.map(e=>V.dist([me.x,me.y],[e.x,e.y]));
  for(let i=0;i<enemies.length;i++){const e=enemies[i];const dc=nd[i];if(dc>520)continue;
    for(const k of znS(me)){const z=d.zones[k];const wd=WD(k,d.size==='huge');const ang=Math.atan2(e.x-me.x,-(e.y-me.y))-me.a-wd;const na=Math.atan2(Math.sin(ang),Math.cos(ang));
      if(Math.abs(na)<0.8&&G.rangeBand(Math.max(0,dc-60))<=3){cover++;
        const ez=e.shields;if(ez){const mn=Math.min(...Object.values(ez));if(mn===0)weak++}break}}}
  f[12]=Math.min(cover,3)/3;f[13]=Math.min(weak,2)/2;
  const allies=S.ships.filter(a=>a!==s&&!a.destroyed&&a.owner===s.owner);let coh=0;if(allies.length){let m=1e9;for(const a of allies)m=Math.min(m,V.dist([me.x,me.y],[a.x,a.y]));coh=Math.min(m,600)/600}f[14]=-coh;
  const hf=s.dmg?s.dmg.length/Math.max(1,s.hmax||d.hull||1):0;f[15]=-hf*(1/(1+nearest/200));
  const sp=(me.speed||s.speed||0)/4;f[16]=sp*sp;
  let ni=0;for(let i=1;i<enemies.length;i++)if(nd[i]<nd[ni])ni=i;const ne=enemies[ni];
  f[17]=Math.cos(Math.atan2(ne.x-me.x,-(ne.y-me.y))-me.a);
  let coll=0;for(const a of S.ships){if(a===s||a.destroyed)continue;if(V.dist([me.x,me.y],[a.x,a.y])<(dm.l+60)){coll++}}f[18]=-Math.min(coll,2);
  let sqn=0;for(const q of S.sqs){if(q.destroyed||q.owner===s.owner)continue;if(V.dist([me.x,me.y],[q.x,q.y])<350)sqn++}f[19]=-Math.min(sqn,4)/4;
  // rasgos 20-23 (aprendidos): objetivos de la partida, blanco más valioso del rival, pantalla de escuadrones propios y cebo/sacrificio
  {let m=1e9;for(const t of (S.obj&&S.obj.tokens)||[])m=Math.min(m,V.dist([me.x,me.y],[t.x,t.y]));for(const o of S.obstacles)if(o.tok)m=Math.min(m,V.dist([me.x,me.y],[o.x,o.y]));f[20]=m<1e9?1/(1+m/250):0;
   let tv=null;for(const e of enemies)if(!tv||A.def(e).pts>A.def(tv).pts)tv=e;const dv=tv?V.dist([me.x,me.y],[tv.x,tv.y]):1e9;f[21]=tv?1/(1+dv/250):0;
   let sqn=0;for(const q of S.sqs)if(!q.destroyed&&q.owner===s.owner&&V.dist([me.x,me.y],[q.x,q.y])<250)sqn++;f[22]=Math.min(sqn,4)/4;
   let mx=0;for(const a of S.ships)if(!a.destroyed&&a.owner===s.owner)mx=Math.max(mx,A.def(a).pts);f[23]=mx?(1-d.pts/mx)*f[21]:0}
  return f}
function dot(w,f){let s=0;for(let i=0;i<w.length;i++)s+=w[i]*(f[i]||0);return s}
function noise(S,lvl){return lvl==='train'?(S.rn()-0.5)*0.4:lvl==='easy'?(S.rn()-0.5)*6:lvl==='medium'?(S.rn()-0.5)*0.4:(S.rn()-0.5)*0.05}
const W=(p,lvl)=>PR(p,lvl).w;

/* Valor material de la posición para el jugador p: puntos de flota ponderados por su salud (casco + escudos) y puntos ya destruidos */
function matValue(S,p){const hv=(o,isS)=>{if(o.destroyed)return 0;if(isS){const d=A.sdef(o);return d.pts*Math.max(0,o.hull)/Math.max(1,d.hull)}
    const d=A.def(o);const hm=o.hmax||d.hull||1;const sh=Object.values(o.shields||{}).reduce((a,b)=>a+b,0),shm=znS(o).reduce((a,k)=>a+d.zones[k].sh,0);
    return (d.pts+A.upPts(o))*((hm-(o.dmg?o.dmg.length:0))/hm*0.75+(shm?sh/shm:0)*0.25)};
  let me=0,en=0,tot=0;for(const o of S.ships){const v=hv(o,false);const pts=A.def(o).pts+A.upPts(o);tot+=pts;if(o.owner===p)me+=v;else en+=v}
  for(const q of S.sqs){if(q.reserve&&q.destroyed)continue;const v=hv(q,true);tot+=A.sdef(q).pts;if(q.owner===p)me+=v;else en+=v}
  return (me-en)/Math.max(1,tot)}
function rollout(S,rounds){const r0=S.round;let steps=0,stuck=0;const lv=['medium','medium'];
  while(S.phase!=='over'&&S.round<r0+rounds&&steps++<1500){let acted=false;
    if(S.ask){if(G.aiStep(S,S.ask.p,'medium')){stuck=0;continue}}
    for(const p of [0,1]){if(S.atk){const dp=(A.byId(S,S.atk.step==='def'?S.atk.tgt:S.atk.att)).owner;if(dp!==p)continue}
      if(S.phase==='command'&&S.cmdDone[p])continue;if(G.aiStep(S,p,lv[p])){acted=true;break}}
    if(!acted){if(++stuck>3)break}else stuck=0}}
/* Respuesta probable del rival (sin dial ni ficha): muestrea hasta 24 maniobras y elige la mejor según SU evaluación */
function enemyReply(Sp,e,lvl){
  let sp;try{sp=A.maneuverOptions(e,false,false)}catch(x){return null}
  const cs=[];for(const v of sp){let yl;try{yl=A.yawList(e,v,null)}catch(x){continue}const combos=[[]];
    for(let i=0;i<v;i++){const nxt=[];for(const c of combos)for(let k=-yl[i];k<=yl[i];k++)nxt.push([...c,k]);combos.splice(0,combos.length,...nxt)}
    for(const c of combos)for(const sd of (A.sidesDiffer(e,v,c)?[1,-1]:[1]))cs.push({v,c,sd})}
  if(!cs.length)return null;
  const step=Math.max(1,Math.ceil(cs.length/24));let bs=-1e9,best=null;
  for(let i=0;i<cs.length;i+=step){const {v,c,sd}=cs[i];let ps;try{ps=A.poseAfter(e,v,c,sd)}catch(x){continue}
    const sc=dot(W(e.owner,lvl),features(Sp,e,{...ps}));if(sc>bs){bs=sc;best={x:ps.x,y:ps.y,a:ps.a,speed:v}}}
  return best}
/* Elección de maniobra para la nave activa */
function chooseManeuver(S,lvl){
  const s=A.byId(S,S.act.ship);const rnav=!!(s.raid&&s.raid.nav);const dialNav=s.rev==='nav'&&!s.revUsed&&!rnav,tokNav=s.toks.nav>0&&!rnav;
  const opts=[];
  for(const [useD,useT] of [[false,false],[true,false],[false,true],[true,true]]){
    if(useD&&!dialNav)continue;if(useT&&!tokNav)continue;
    const speeds=A.maneuverOptions(s,useD,useT);
    for(const sp of speeds){const yaw=A.yawList(s,sp,null);
      const boosts=useD?[-1,...Array.from({length:sp},(_,i)=>i)]:[-1];
      for(const b of boosts){const yl=A.yawList(s,sp,b<0?null:b);const combos=[[]];
        for(let i=0;i<sp;i++){const nxt=[];for(const c of combos)for(let k=-yl[i];k<=yl[i];k++)nxt.push([...c,k]);combos.splice(0,combos.length,...nxt)}
        for(const c of combos){const L=A.legalSides(s,sp,c);if(!L.length)continue;const sds=A.sidesDiffer(s,sp,c)?L:[L[0]];for(const sd of sds)opts.push({speed:sp,clicks:c,side:sd,navDial:useD&&(sp!==s.speed||b>=0),navTok:useT&&sp!==s.speed,boost:b<0?null:b})}}}}
  // quitar opciones que gastan comando sin cambiar nada
  let best=null,bs=-1e9;
  for(const o of opts){if(o.speed===s.speed&&!o.navDial&&!o.navTok||true){
    const pose=A.poseAfter(s,o.speed,o.clicks,o.side);const f=features(S,s,{...pose});let sc=dot(W(s.owner,lvl),f)+noise(S,lvl);
    if(o.navDial||o.navTok)sc-=0.05;o._pose=pose;o._sc=sc;o._f=f;if(sc>bs){bs=sc;best=o}}}
  if(lvl==='train'&&G.AIREC&&opts.length>1){ // exploración por muestreo softmax; se registra (f elegido − f esperado) para el gradiente de política
    const tau=G.AITAU||0.3,mx=bs;let z=0;const ps=opts.map(o=>{const e=Math.exp((o._sc-mx)/tau);z+=e;return e});let r=S.rn()*z,ci=0;for(;ci<opts.length-1;ci++){r-=ps[ci];if(r<=0)break}
    const ef=new Array(NF).fill(0);opts.forEach((o,i)=>{const pi=ps[i]/z;for(let k=0;k<NF;k++)ef[k]+=pi*o._f[k]});
    G.AIREC.push({p:s.owner,g:opts[ci]._f.map((x,k)=>(x-ef[k])/tau)});best=opts[ci]}
  if(lvl==='hard'&&opts.length>1&&!G.AINOROLL){ // nivel difícil: simulación Monte Carlo con el propio motor (clona la partida, aplica cada maniobra candidata y juega 2 rondas con la IA media)
    const K=G.AIROLL_K||6,M=G.AIROLL_M||5;const top=opts.filter(o=>o._pose).sort((a,b)=>b._sc-a._sc).slice(0,K);
    if(top.length>1){let bb=-1e9;
      for(const o of top){let tot=0,n=0;
        for(let m=0;m<M;m++){let c;try{c=A.clone(S)}catch(x){break}
          try{const r=A.maneuver(c,{side:o.side,speed:o.speed,clicks:o.clicks,navDial:o.navDial,navTok:o.navTok,boost:o.boost});if(r&&r.err)break;
            rollout(c,2);tot+=matValue(c,s.owner);n++}catch(x){break}}
        const sc=(n?tot/n:-1e3)+0.15*o._sc+(o.navDial||o.navTok?0:0.01);if(sc>bb){bb=sc;best=o}}}}
  return best}
G.AIManeuver=chooseManeuver;

/* Ordenar comandos */
function chooseDials(S,p,lvl){
  const map={};for(const {ship:s,need} of A.needsDials(S,p)){
    const d=A.def(s);const arr=[];const enemyClose=enemyOf(S,p).some(e=>V.dist([e.x,e.y],[s.x,s.y])<450);
    const hasSq=S.sqs.some(q=>(!q.destroyed||(q.reserve&&q.rlb))&&q.owner===p);
    for(let i=0;i<need;i++){
      const dp=PR(p,lvl).dial;
      let opts=[['nav',dp.nav+(i===0?dp.navFirst:0)],['con',enemyClose?dp.conClose:dp.conFar],['rep',s.dmg.length||znS(s).some(k=>s.shields[k]<d.zones[k].sh)?dp.repDmg:dp.repOk],['sq',hasSq&&d.sq>0?(S.sqs.some(q=>q.reserve&&q.rlb===s.id)?dp.sqRes:dp.sq):dp.sqNo]];
      if(lvl==='easy')opts=opts.map(([c,v])=>[c,v+S.rn()*2]);else opts=opts.map(([c,v])=>[c,v+S.rn()*0.6]);
      opts.sort((a,b)=>b[1]-a[1]);arr.push(opts[0][0])}
    map[s.id]=arr}
  return map}
G.AIDials=chooseDials;

/* Un paso de IA (devuelve true si ha hecho algo). Se llama repetidamente hasta que cambia el turno. */
G.aiStep=function(S,p,lvl){
  lvl=lvl||'medium';
  (S.aiLv||(S.aiLv=[]))[p]=lvl;
  if(S.ask){if(S.ask.p!==p)return false;const r=A.answer(S,A.aiAnswer(S));return !r.err}
  if(S.phase==='obs'){if(S.turn!==p)return false;const r=A.obsAuto(S,p);return !r.err}
  if(S.phase==='deploy'){if(S.turn!==p)return false;const r=A.deployAuto(S,p);return !r.err}
  if(S.atk){const aa=S.atk;if(aa.step==='def'){if(A.byId(S,aa.tgt).owner===p)return G.aiDefend(S,p,lvl);return false}
    if(A.byId(S,aa.att).owner===p)return aiAttackStep(S,p,lvl);return false}
  if(S.phase==='command'){if(!S.cmdDone[p]){A.setDials(S,p,chooseDials(S,p,lvl));return true}return false}
  if(S.phase==='ship'){
    if(S.turn!==p)return false;
    if(S.hanMode&&S.sqAct)return aiSqActivationStep(S,p,lvl);
    if(!S.act){
      const cands=A.unactivated(S,p);if(!cands.length)return false;
      if(A.armedStationCan&&A.armedStationCan(S,p)&&A.dpYes(S,p,'armedStation',S.rn()<0.8))return !!A.armedStationAct(S,p).ok;
      // Strategic Adviser: ceder la iniciativa si el rival tiene al menos tantas naves sin activar como yo
      if(A.sadvCands&&A.sadvCands(S,p).length&&A.dpYes(S,p,'sadv',A.unactivated(S,p).length<=A.unactivated(S,1-p).length&&S.rn()<0.6))return !!A.sadvUse(S,p).ok;
      // pase
      if(A.canPass(S,p)&&S.rn()<0.0)return A.passTurn(S,p).ok;
      // elegir nave: la más dañada/más cercana activa primero según heurística: la de mayor potencia ofensiva
      let best=null,bs=-1e9;for(const s of cands){const f=features(S,s,s);const sc=dot(W(s.owner,lvl),f)+noise(S,lvl)+A.def(s).pts*PR(p,lvl).atk.ptsW;if(sc>bs){bs=sc;best=s}}
      return !!A.activate(S,best.id).ok}
    const s=A.byId(S,S.act.ship);
    if(S.atk)return aiAttackStep(S,p,lvl);
    if(S.cmdSq)return aiSqCmdStep(S,p,lvl);
    if(S.act.rep)return aiRepairStep(S,p,lvl);
    if(S.act.step==='reveal'){
      // decidir uso del dial
      if(s.rev==='sq'&&!s.revUsed&&!s.sqUsed&&(S.sqs.some(q=>!q.destroyed&&q.owner===p&&!q.activated)||S.sqs.some(q=>q.reserve&&q.rlb&&q.owner===p))){const r=A.cmdSquadron(S,true,s.toks.sq>0);if(r.ok)return true}
      if(s.rev==='rep'&&!s.revUsed&&(s.dmg.length||znS(s).some(k=>s.shields[k]<A.def(s).zones[k].sh))){const r=A.repair(S,true,s.toks.rep>0);if(r.ok)return true}
      if(s.rev==='sq'&&s.toks.sq>0&&!s.sqUsed&&(S.sqs.some(q=>!q.destroyed&&q.owner===p&&!q.activated)||S.sqs.some(q=>q.reserve&&q.rlb&&q.owner===p))){const r=A.cmdSquadron(S,false,true);if(r.ok)return true}
      if(s.toks.rep>0&&!s.repUsed&&(s.dmg.length||znS(s).some(k=>s.shields[k]<A.def(s).zones[k].sh))){const r=A.repair(S,false,true);if(r.ok)return true}
      S.act.step='attack';if(A.ackAsk)A.ackAsk(S);return true}
    if(S.act.step==='attack'){
      // buscar mejor ataque
      let best=null,bs=0;
      for(const k of znS(s)){const ts=A.legalTargets(S,s,k);for(const t of ts){const tShip=A.isShip(t.o);
        let ev=t.pool.reduce((a,c)=>a+A.dieEV(c,tShip),0);const val=tShip?A.def(t.o).pts:A.sdef(t.o).pts;
        const ap=PR(p,lvl).atk;ev*=(tShip?ap.shipMul:ap.sqMul);ev+= (tShip&&t.o.shields[t.zone]===0)?ap.shDown:0;if(!tShip&&t.o.hull<=ev)ev+=ap.kill;
        if(t.m.obstructed)ev*=ap.obstr;ev+=noise(S,lvl);
        if(ev>bs){bs=ev;best={k,t}}}}
      if(best&&bs>PR(p,lvl).atk.thr){const a=A.startAttack(S,s,best.k,best.t);return true}
      if(A.stationTargets){const st=A.stationTargets(S,s)[0];if(st&&A.stationAttack(S,s.id,st.i).ok)return true}
      if(A.endAttackStep&&A.endAttackStep(S))return true;A.skipAttacks(S);return true}
    if(S.act.step==='move'||S.act.step==='moveEarly'){
      const m=chooseManeuver(S,lvl);A.maneuver(S,m);return true}
    if(S.act.step==='done'){// cmd de escuadrón después de mover?
      if(s.rev==='sq'&&!s.revUsed&&!s.sqUsed&&false){}
      A.endActivation(S);return true}
    return false}
  if(S.phase==='squadron'){
    if(S.turn!==p)return false;
    if(S.atk)return aiAttackStep(S,p,lvl);
    if(!S.sqAct){let mine=S.sqs.filter(q=>q.owner===p&&!q.destroyed&&!q.activated);if(S.hsb&&S.hsb.p===p){const m2=mine.filter(q=>S.hsb.ids.includes(q.id));if(m2.length)mine=m2} /* Hyperwave: solo los escuadrones elegidos */ if(!mine.length){A.sqPass(S);return true}
      // elegir el escuadrón con mejor ataque disponible, si no, el más adelantado
      let best=null,bs=-1e9;for(const q of mine){const ts=A.legalTargets(S,q,null);let sc=ts.length?PR(p,lvl).sq.atk+noise(S,lvl):0;
        const en=nearestEnemy(S,q);sc+=(en?V.dist([q.x,q.y],[en.x,en.y]):0)*PR(p,lvl).sq.dist;if(sc>bs){bs=sc;best=q}}
      const ra=A.sqActivate(S,best.id);if(ra&&ra.err){for(const q of mine){if(q===best)continue;const r2=A.sqActivate(S,q.id);if(!r2||!r2.err)return true}return false}return true}
    return aiSqActivationStep(S,p,lvl)}
  return false};
function nearestEnemy(S,q){let b=null,bd=1e9;for(const o of S.sqs.concat(S.ships)){if(o.destroyed||o.owner===q.owner)continue;const d=V.dist([o.x,o.y],[q.x,q.y]);if(d<bd){bd=d;b=o}}return b}
function aiSqActivationStep(S,p,lvl){
  const a=S.sqAct;const q=A.byId(S,a.id);
  const ts=A.sqAttackTargets(S);
  if(ts.length&&!a.attacked&&(a.byCmd||!a.moved)){
    let best=null,bs=-1;for(const t of ts){const tShip=A.isShip(t.o);let ev=t.pool.reduce((x,c)=>x+A.dieEV(c,tShip),0);
      const sqp=PR(p,lvl).sq;if(tShip&&A.hasKw(S,q,'bomber'))ev*=sqp.bomberShip;if(!tShip&&t.o.hull<=ev)ev+=1;if(!tShip)ev*=sqp.sqTgt;ev+=noise(S,lvl);if(ev>bs){bs=ev;best=t}}
    if(best){a.attacked=true;A.startAttack(S,q,null,best,a.byCmd);return true}}
  if(!a.moved&&A.canSqMove(S,q)&&(a.byCmd||!a.attacked||a.rogue)){
    // moverse hacia el mejor objetivo (enemigo escuadrón más cercano, o nave enemiga)
    const tgt=pickMoveTarget(S,q);if(tgt){const sp=MM.DIST[A.sdef(q).sp-1];let best=null,bd=1e9;
      for(let i=0;i<24;i++){const ang=i/24*6.283;for(const r of [sp,sp*0.7,sp*0.4]){const x=q.x+Math.cos(ang)*r,y=q.y+Math.sin(ang)*r;
        if(x<MM.SQ_R||y<MM.SQ_R||x>MM.W-MM.SQ_R||y>MM.H-MM.SQ_R||A.sqBlocked(S,q,x,y))continue;
        const stop=(tgt.size?tgt.size:0)+MM.SQ_R*2+6;let d=Math.abs(V.dist([x,y],[tgt.x,tgt.y])-stop);if(d<bd){bd=d;best=[x,y]}}}
      if(best){const r=A.sqMove(S,best[0],best[1]);if(r.ok)return true}}}
  A.sqEnd(S);return true}
function pickMoveTarget(S,q){const en=S.sqs.filter(o=>!o.destroyed&&o.owner!==q.owner);let best=null,bd=1e9;
  for(const o of en){const d=V.dist([o.x,o.y],[q.x,q.y]);if(d<bd){bd=d;best=o}}
  const bombers=A.hasKw(S,q,'bomber')||!(A.sdef(q).as.b>=3);
  if(bombers||!best){let bs=null,bd2=1e9;for(const s of S.ships){if(s.destroyed||s.owner===q.owner)continue;const d=V.dist([s.x,s.y],[q.x,q.y]);if(d<bd2){bd2=d;bs=s}}
    if(bs)return {x:bs.x,y:bs.y,size:G.SIZES[A.def(bs).size].w/2+10}}
  return best?{x:best.x,y:best.y,size:0}:null}
function aiSqCmdStep(S,p,lvl){
  const c=S.cmdSq;
  if(S.sqAct)return aiSqActivationStep(S,p,lvl);
  if(S.atk)return aiAttackStep(S,p,lvl);
  if(c.left>0){const cand=A.cmdSqCandidates(S);if(cand.length){
    cand.sort((a,b)=>(A.legalTargets(S,b,null,true).length-A.legalTargets(S,a,null,true).length)||(V.dist([a.x,a.y],[S.sqs[0].x,0])-0));
    A.sqActivateCmd(S,cand[0].id);return true}}
  A.endCmdSq(S);return true}
function aiRepairStep(S,p,lvl){const s=A.byId(S,S.act.ship);const r=S.act.rep;const d=A.def(s);
  if(A.holoCan&&r&&r.left>=2&&A.holoCan(S,s)&&A.repairSpend(S,'holo',{}).ok)return true
  if(A.mineTargets&&r&&r.left>=2&&!(s.dmg.length&&r.left>=3&&false)){const t=A.mineTargets(S,s)[0];if(t&&r.left>=(t.o.type==='station'?3:2)&&A.repairSpend(S,'mine',{idx:t.i}).ok)return true}
  if(A.yularenTargets&&r&&r.left>=2&&S.cmdr&&S.cmdr[s.owner]==='admiralyularen'&&s.flag){const q=A.yularenTargets(S,s).sort((x,y)=>A.sdef(y).pts-A.sdef(x).pts)[0];if(q&&A.repairSpend(S,'repSq',{id:q.id}).ok)return true}
  if(A.hasUp&&A.hasUp(s,'wattambor')&&s.dmg.length&&r.left<3&&(r.tam||0)<2){const need=Math.ceil((3-r.left)/2);const z=znS(s).sort((x,y)=>s.shields[y]-s.shields[x])[0];if(z&&s.shields[z]>0&&need<=2-(r.tam||0)&&s.hmax-s.dmg.length<=s.hmax-1){if(A.repairSpend(S,'tambor',{zone:z}).ok)return true}}
  if(r.left>=3&&s.dmg.length){if(A.repairSpend(S,'hull',{idx:0}).ok)return true}
  if(r.left>=2){let z=znS(s).filter(k=>s.shields[k]<d.zones[k].sh&&!(A.faceup(s,'Capacitor Failure')&&s.shields[k]===0)).sort((a,b)=>(s.shields[a]-d.zones[a].sh)-(s.shields[b]-d.zones[b].sh))[0];
    if(z&&A.repairSpend(S,'shield',{zone:z}).ok)return true}
  if(r.left>=1){const from=znS(s).find(k=>s.shields[k]>1&&s.shields[k]>=d.zones[k].sh-0&&s.shields[k]>0);
    const to=znS(s).find(k=>s.shields[k]<d.zones[k].sh&&k!==from&&s.shields[k]===0);if(from&&to&&A.repairSpend(S,'move',{from,to}).ok)return true}
  A.repairSpend(S,'done');return true}
function aiAttackStep(S,p,lvl){
  const a=S.atk;const att=A.byId(S,a.att),tgt=A.byId(S,a.tgt);
  // si el defensor soy yo (IA defendiendo) → atiende en su propio turno via aiDefend
  if(a.step==='mod'&&att.owner===p){
    // modificar dados
    if(A.isShip(att)){
      if(att.rev==='con'&&!att.revUsed&&A.canConDial(S,att)){const cols=a.dice.map(d=>d.c);const best=['r','b','k'].filter(c=>cols.includes(c)).sort((x,y)=>A.dieEV(y,A.isShip(tgt))-A.dieEV(x,A.isShip(tgt)))[0];
        if(best){const r=A.atkAction(S,{t:'conDial',color:best});if(r.ok)return true}}
      if(att.toks.con>0&&(att.conUsedRound!==S.round||a.conTouched)){const worst=a.dice.map((d,i)=>[i,A.dieEV(d.c,A.isShip(tgt))*0+dv(d,A.isShip(tgt))]).filter(([i,v])=>v<0.5).sort((x,y)=>x[1]-y[1])[0];
        if(worst){const r=A.atkAction(S,{t:'conTok',die:worst[0]});if(r.ok)return true}}
      if(A.cmdMods){const ms=A.cmdMods(S);for(const m of ms){if(m.k==='screed'&&A.isShip(tgt)&&a.dice.length>=3||m.k==='kraken'&&m.face==='H'||m.k==='vader'&&a.dice.some(d=>d.f==='B'||d.f==='A')||m.k==='intensify'&&a.dice.some(d=>d.f==='B'||d.f==='A')||m.ai){const r=A.atkAction(S,{t:'cmdMod',k:m.k,face:m.face});if(r.ok)return true}}}
    }else{
      if(a.bccLeft>0){const w=a.dice.findIndex(d=>!d.fixed&&dv(d,A.isShip(tgt))<0.5);if(w>=0){const r=A.atkAction(S,{t:'reroll',src:'bcc',die:w});if(r.ok)return true}}
      if(a.adeptLeft>0){const w=a.dice.findIndex(d=>!d.fixed&&dv(d,A.isShip(tgt))<0.5);if(w>=0){A.atkAction(S,{t:'reroll',src:'adept',die:w});return true}}
      if((!a.swarmUsed||(!a.swarmUsed2&&A.blountNear(S,att)))&&A.hasKw(S,att,'swarm')&&!A.isShip(tgt)){const w=a.dice.findIndex(d=>!d.fixed&&dv(d,false)<0.5);if(w>=0){const r=A.atkAction(S,{t:'reroll',src:'swarm',die:w});if(r.ok)return true}}}
    // bloquear fichas con precisiones
    const ic=A.icons(a.dice);const idx=[];
    if(ic.A>0&&(tgt.def&&tgt.def.length)&&!(A.isShip(att)&&A.faceup(att,'Blinded Gunners'))){
      const order=['brace','redirect','evade','scatter','contain','salvo'];
      const avail=tgt.def.map((t,i)=>[t,i]).filter(([t])=>t.st!=='gone').sort((x,y)=>order.indexOf(x[0].t)-order.indexOf(y[0].t));
      for(let k=0;k<Math.min(ic.A,avail.length);k++)idx.push(avail[k][1])}
    A.atkAction(S,{t:'lock',tokens:idx});return true}
  if(a.step==='def'&&tgt.owner===p){return G.aiDefend(S,p,lvl)}
  return false}
function dv(d,vsShip){return d.f==='H'?1:d.f==='C'?(vsShip?1:0):d.f==='HC'?(vsShip?2:1):0}
A.canConDial=(S,att)=>att.rev==='con'&&!att.revUsed&&!(att.conUsedRound===S.round&&!S.atk.conTouched);
G.aiDefend=function(S,p,lvl){
  if(A.landoAI&&A.landoAI(S))return true;if(A.kitAI&&A.kitAI(S))return true;
  const a=S.atk;const tgt=A.byId(S,a.tgt),att=A.byId(S,a.att);
  const kyrOK=A.isShip(tgt)&&tgt.speed!==0&&A.cmdIs(S,tgt.owner,'kyrstaagate');
  if(kyrOK&&A.atk_dmgPre!==0){const base=A.defTokensAvail(S),all=A.defTokensAvail(S,true);const extra=all.filter(i=>!base.includes(i));
    const ic0=A.icons(S.atk.dice);if(extra.length&&ic0.H+ic0.C>=2){const best=extra.slice().sort((x,y)=>['evade','brace','scatter','contain','salvo','redirect'].indexOf(tgt.def[x].t)-['evade','brace','scatter','contain','salvo','redirect'].indexOf(tgt.def[y].t))[0];const tk=tgt.def[best];
      const arg={t:'defSpend',tok:best,kyrsta:true};let ok=true;if(tk.t==='redirect'){const z=G.adjOf(A.def(tgt),S.atk.tZone).slice().sort((x,y)=>tgt.shields[y]-tgt.shields[x])[0];if(z===undefined||!(tgt.shields[z]>0))ok=false;else{arg.zone=z;arg.amount=Math.min(tgt.shields[z],ic0.H+ic0.C)}}
      if(ok){const r=A.atkAction(S,arg);if(r&&!r.err)return true}}}
  const avail=A.defTokensAvail(S);if(!avail.length){A.atkAction(S,{t:'defDone'});return true}
  const tShip=true;const ic=A.icons(a.dice);let total=ic.H+ic.C;
  const dmgNow=!A.isShip(tgt)?ic.H+(!A.isShip(att)&&A.sdef(att).kw.critdmg?ic.C:0):A.isShip(att)?total:ic.H+(A.hasKw(S,att,'bomber')?ic.C:0);
  const dpp=PR(p,lvl).def;const threshold=lvl==='easy'?3:dpp.brace;
  if(dmgNow<=0)return A.atkAction(S,{t:'defDone'}),true;
  const zone=a.tZone;const shieldLeft=tgt.shields?tgt.shields[zone]:0;
  // prioridad: brace (si daño≥3), evade, redirect, scatter, contain
  if(A.isShip(tgt)&&A.hasUp&&A.hasUp(tgt,'thermalshields')&&!a.thermal&&A.def(tgt).size!=='small'&&a.dice.length>=4&&dmgNow>=4){const ti=avail.find(i=>!['brace','scatter'].includes(tgt.def[i].t))??avail[avail.length-1];if(ti!==undefined){const r=A.atkAction(S,{t:'defSpend',tok:ti,thermal:true});if(!r||!r.err)return true}}
  for(const i of avail){const t=tgt.def[i];
    if(t.t==='scatter'&&dmgNow>=dpp.scatter){A.atkAction(S,{t:'defSpend',tok:i});return true}
    if(t.t==='brace'&&dmgNow>=threshold&&!a.brace){A.atkAction(S,{t:'defSpend',tok:i});return true}
    if(t.t==='evade'&&a.dice.length>0&&dmgNow>=dpp.evade){A.atkAction(S,{t:'defSpend',tok:i});return true}
    if(t.t==='redirect'&&dmgNow>shieldLeft){// elegir zona adyacente con más escudos
      const z=G.adjOf(A.def(tgt),zone).slice().sort((x,y)=>tgt.shields[y]-tgt.shields[x])[0];if(tgt.shields[z]>0&&(!a.redirect||!a.redirect.zone)){A.atkAction(S,{t:'defSpend',tok:i,zone:z,amount:Math.min(tgt.shields[z],dmgNow-shieldLeft)});return true}}
    if(t.t==='contain'&&A.icons(a.dice).C>0&&A.isShip(att)&&!a.contain){A.atkAction(S,{t:'defSpend',tok:i});return true}}
  if(A.reactAvail&&dmgNow>=2&&a.dice.length){const order=['contain','redirect','salvo','scatter','brace'];const c=A.reactMode&&A.reactMode(S,tgt)==='salvo'?undefined:avail.filter(i=>A.reactAvail(S,tgt,a,tgt.def[i])).sort((x,y)=>order.indexOf(tgt.def[x].t)-order.indexOf(tgt.def[y].t))[0];if(c!==undefined){A.atkAction(S,{t:'defSpend',tok:c,reactive:true});return true}}
  A.atkAction(S,{t:'defDone'});return true};

/* Autojuego: ejecuta una partida completa entre IAs y devuelve resultado */
G.playAI=function(cfg,maxSteps=6000){
  const S=A.newGame(cfg);let steps=0,stuck=0;
  while(S.phase!=='over'&&steps++<maxSteps){
    let acted=false;if(S.ask){const ap=S.ask.p;if(G.aiStep(S,ap,cfg.levels?cfg.levels[ap]:'medium')){stuck=0;continue}}
    for(const p of [0,1]){if(S.atk){const dp=(A.byId(S,S.atk.step==='def'?S.atk.tgt:S.atk.att)).owner;if(dp!==p)continue}
      if(S.phase==='command'&&S.cmdDone[p])continue;
      const lvl=cfg.levels?cfg.levels[p]:'medium';
      if(G.aiStep(S,p,lvl)){acted=true;break}}
    if(!acted){if(++stuck>3)break}else stuck=0}
  if(S.phase!=='over'){S.stuck=true;S.score=A.score(S)}
  return S};
Object.assign(G,{AIFeatures:features});
})(globalThis);
