/* Motor de reglas de Star Wars: Armada (Rules Reference 1.5.0). Determinista con RNG sembrado. */
(function(G){
const {MM,V}=G;
function mulberry(a){const f=function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};f.st=()=>a|0;return f}
const FACES={r:['H','H','C','C','A','A','B','B'],b:['H','H','H','H','C','C','A','A'],k:['H','H','HC','HC','B','B','B','B']};
const CMDS=['nav','sq','rep','con'];
const ZN=['front','left','right','rear'];const znOf=s=>G.zn(G.SHIPS[s.key]);
const SIZE_ORD={small:0,medium:1,large:2,huge:3};
const A={};

/* ---------- creación de partida ---------- */
A.newGame=function(cfg){
  MM.setWide(!!cfg.wide);
  const S={wide:!!cfg.wide,camp:cfg.camp||null,unlimited:!!cfg.unlimited,seed:cfg.seed||Date.now()%1e9,round:1,phase:'setup',turn:0,first:0,log:[],events:[],atk:null,sqAct:null,cmdSq:null,
    players:[{name:cfg.names?.[0]||'Rebeldes',faction:cfg.fleets[0].faction,ai:cfg.ai?.[0]||null,pass:0,done:false},
             {name:cfg.names?.[1]||'Imperio',faction:cfg.fleets[1].faction,ai:cfg.ai?.[1]||null,pass:0,done:false}],
    ships:[],sqs:[],obstacles:[],deck:[],discard:[],nextId:1,lastPass:-1,winner:null,scores:[0,0]};
  S.rng=mulberry(S.seed);S.rn=S.rng; // rng no serializable: se re-crea
  cfg.fleets.forEach((f,p)=>{
    f.ships.forEach((k,ix)=>{const d=G.SHIPS[k];const s={id:S.nextId++,owner:p,key:k,x:0,y:0,a:0,speed:1,
      shields:Object.fromEntries(G.zn(d).map(k=>[k,d.zones[k].sh])),dmg:[],
      toks:{nav:0,sq:0,rep:0,con:0},dials:[],rev:null,activated:false,destroyed:false,
      hmax:d.hull,up:((f.upg&&f.upg[ix])||[]).filter(u=>G.UPG&&G.UPG[u]).map(id=>({id,ex:0})),def:d.def.map(t=>({t,st:'ready'})),conUsed:false,shipAtks:0,zonesUsed:[]};S.ships.push(s)});
    f.squads.forEach(k=>{const d=G.SQUADS[k];S.sqs.push({id:S.nextId++,owner:p,key:k,x:0,y:0,hull:d.hull,activated:false,destroyed:false,def:(d.def||[]).map(t=>({t,st:'ready'}))})});
  });
  if(A.initCmd)A.initCmd(S,cfg);
  // pases
  const n0=S.ships.filter(s=>s.owner===0).length,n1=S.ships.filter(s=>s.owner===1).length;
  if(n0<n1)S.players[0].pass=n1-n0;if(n1<n0)S.players[1].pass=n0-n1;
  // RRG Setup 3 «Determine Initiative»: el jugador con MENOS puntos de flota ELIGE quién es el primer jugador; si empatan, una moneda decide quién elige.
  const pts=p=>A.fleetPts(S,p);const chooser=pts(0)<pts(1)?0:pts(1)<pts(0)?1:(S.rn()<0.5?0:1);S.first=chooser;S.initChooser=chooser;
  S.initCfg={objs:cfg.objs||null,objPick:cfg.objPick||null,manual:!!cfg.manual};
  if(S.players[chooser].ai||cfg.initPick!=null||cfg.objPick){const f=cfg.initPick!=null?cfg.initPick:chooser;ev(S,'sys',`${S.players[chooser].name} elige iniciativa: ${S.players[f].name} es el primer jugador`);return A.initCont(S,f)}
  ev(S,'sys',`${S.players[chooser].name} tiene menos puntos de flota y elige quién es el primer jugador`);
  A.decide(S,{p:chooser,kind:'initiative',title:'Iniciativa: tienes menos puntos de flota (o ganaste la moneda). ¿Quién será el primer jugador?',data:{},noSkip:true,
    opts:[{id:'me',label:'Yo seré el primer jugador (elijo objetivo del rival y despliego primero)'},{id:'opp',label:'Mi rival será el primer jugador (yo seré el segundo: coloco obstáculos primero y gano los empates)'}]});
  return S};
A.initCont=function(S,first){const cfg=S.initCfg||{};S.first=first;S.initDone=true;
  if(S.players[S.first].pass>0)S.players[S.first].pass-=1; // regla: el primer jugador gana 1 menos
  buildDeck(S);S.manual=!!cfg.manual;S.obj=null;
  if(cfg.objs&&cfg.objs[0]&&cfg.objs[0].length&&cfg.objs[1]&&cfg.objs[1].length){ // Setup: el primer jugador elige 1 de los 3 objetivos del rival
    S.objOpts=cfg.objs[1-S.first].slice();
    if(cfg.objPick||S.players[S.first].ai)return A.chooseObjective(S,cfg.objPick||(A.dpObjective?A.dpObjective(S,S.first,S.objOpts):S.objOpts[Math.floor(S.rn()*S.objOpts.length)]));
    S.phase='objective';ev(S,'sys','Elige uno de los objetivos del rival');return S}
  return beginSetup(S)};
A.od=S=>S.obj&&G.OBJ?G.OBJ.defs[S.obj.id]:null;
A.cmdIs=()=>false;A.gtCard=att=>(att.up||[]).find(u=>u.id==='gunneryteam');
A.hook=(S,n,...a)=>{let cr;if(S.camp&&S.camp.rit&&G.RITRBT&&G.RITRBT.h[n]){cr=G.RITRBT.h[n](S,...a);if(n==='reveal')G.RITRBT.h.reveal2(S,...a)}if(cr!==undefined&&!(A.od(S)&&A.od(S)[n]))return cr;if(n==='zoneReuse'&&a[0]&&a[0].up){const g=A.gtCard(a[0]);if(g&&a[0].cu&&a[0].cu.gtGrant===a[1]&&a[0].zonesUsed.includes(a[1]))return true /* Gunnery Team (RRG errata p.25): «Concentrar fuego: el siguiente ataque de esta activación puede hacerse desde esta zona» */}const D=A.od(S);return D&&D[n]?D[n](S,...a):undefined};
A.chooseObjective=function(S,id){if(!G.OBJ||!G.OBJ.defs[id])return beginSetup(S);S.obj={id,vt:[0,0],tokens:[]};
  if(id==='blockade_run'||id==='hyperlane_raid'){S.short=true;MM.setShort(true);ev(S,'sys','Los bordes de 3\' pasan a ser los bordes de los jugadores (RRG: Short Player Edges Setup)');if(G.UI&&G.UI.refit)G.UI.refit()}S.objOpts=null;
  ev(S,'sys',`Objetivo de la partida: ${G.OBJ.defs[id].name}`);return beginSetup(S)};
A.beginSetup=function(S){return beginSetup(S)};
function beginSetup(S){
  const D=A.od(S);
  if(S.manual&&!(D&&D.placeObs)&&!(A.PL&&A.PL.hasObs(S))&&!S.obsDone){ /* RRG Setup 5: empezando por el segundo jugador, se turnan eligiendo y colocando 6 obstáculos */
    S.phase='obs';S.obsLeft=['asteroid','asteroid','asteroid','debris','debris','station'];S.turn=1-S.first;S.cmdDone=[false,false];
    ev(S,'sys','Preparación 5: colocación de obstáculos por turnos (empieza el segundo jugador)');return S}
  S.obsDone=true;
  if(D&&D.pre&&!S.preDone){S.preDone=true;if(D.pre(S))return S} /* v184: elecciones previas a la preparación (el jugador elige escuadrones); su manejador vuelve a llamar a A.beginSetup */
  if(A.PL){if(A.PL.setupRun(S,D,placeObstacles))return S}else{if(D&&D.placeObs)D.placeObs(S);else if(!S.obstacles.length)placeObstacles(S);if(D&&D.setup)D.setup(S);}
  const cfg={manual:S.manual};
  if(cfg.manual){S.phase='deploy';S.turn=(D&&D.secondAllFirst)?1-S.first:S.first;S.cmdDone=[false,false];S.dep={sq:0};
    for(const o of S.ships.concat(S.sqs)){o.placed=false;o.x=-9999;o.y=-9999}
    ev(S,'sys','Despliegue: coloca tus naves (1 por turno) o 2 escuadrones');if(A.preDeploy)A.preDeploy(S);skipDeploy(S)}
  else{if(A.preDeploy)A.preDeploy(S);autoDeploy(S);if(A.wellHit)S.ships.forEach(s=>{if(A.wellHit(S,s))s.speed=0});if(G.RITRBT&&G.RITRBT.redeploy&&G.RITRBT.redeploy(S))return S;S.phase='command';S.turn=S.first;S.cmdDone=[false,false];A.hook(S,'afterDeploy');if(A.cmdAfterDeploy)A.cmdAfterDeploy(S);
  ev(S,'sys','Comienza la ronda 1 — Fase de comandos')}
  return S}
const OBS_R={asteroid:46,debris:42,station:34};
A.canPlaceObs=function(S,t,x,y){const r=OBS_R[t];if(!r)return 'obstáculo desconocido';const m=MM.DIST[2];const sx=MM.setupX();
  if(x-r<sx[0]+m*0&&false)return '';
  if(y-r<m||y+r>MM.H-m||x-r<Math.max(m,sx[0])||x+r>Math.min(MM.W-m,sx[1]))return 'debe estar dentro del área de preparación y más allá de distancia 3 de los bordes';
  for(const o of S.obstacles)if(V.dist([o.x,o.y],[x,y])<o.r+r+MM.DIST[0]*0.9)return 'debe estar a más de distancia 1 de otro obstáculo';return null};
A.placeObsAt=function(S,t,x,y){if(S.phase!=='obs')return {err:'no toca colocar obstáculos'};const i=S.obsLeft.indexOf(t);if(i<0)return {err:'ese obstáculo ya está colocado'};
  const e=A.canPlaceObs(S,t,x,y);if(e)return {err:e};const r=OBS_R[t],a=S.rn()*6.28,n=t==='station'?6:7,poly=[];
  for(let k=0;k<n;k++){const ang=a+k/n*6.283,rr=r*(0.8+0.35*S.rn());poly.push([x+rr*Math.cos(ang),y+rr*Math.sin(ang)])}
  S.obstacles.push({type:t,x,y,r,poly});S.obsLeft.splice(i,1);ev(S,'info',`Se coloca ${({asteroid:'un campo de asteroides',debris:'un campo de escombros',station:'la estación'})[t]}`,{who:S.turn});
  S.turn=1-S.turn;if(!S.obsLeft.length){S.obsDone=true;S.phase='setup';beginSetup(S)}return {ok:1}};
A.obsAuto=function(S,p){const t=S.obsLeft[Math.floor(S.rn()*S.obsLeft.length)];const sx=MM.setupX(),r=OBS_R[t];
  for(let k=0;k<400;k++){const x=sx[0]+r+S.rn()*(sx[1]-sx[0]-2*r),y=MM.DIST[2]+r+S.rn()*(MM.H-2*MM.DIST[2]-2*r);if(!A.canPlaceObs(S,t,x,y))return A.placeObsAt(S,t,x,y)}
  return {err:'sin hueco'}};
A.upPts=s=>(s.up||[]).reduce((a,u)=>a+(G.UPG[u.id]?G.UPG[u.id].pts:0),0);
A.fleetPts=(S,p)=>(S.cmdr&&S.cmdr[p]?G.CMD[S.cmdr[p]].pts:0)+S.ships.filter(s=>s.owner===p).reduce((a,s)=>a+A.upPts(s),0)+S.ships.filter(s=>s.owner===p).reduce((a,s)=>a+G.SHIPS[s.key].pts,0)+S.sqs.filter(s=>s.owner===p).reduce((a,s)=>a+G.SQUADS[s.key].pts,0);
function buildDeck(S){S.deck=[];for(const [n,c,t] of G.DAMAGE_DECK)for(let i=0;i<c;i++)S.deck.push({n,t});shuffle(S,S.deck)}
function shuffle(S,a){for(let i=a.length-1;i>0;i--){const j=Math.floor(S.rn()*(i+1));[a[i],a[j]]=[a[j],a[i]]}}
function drawCard(S){if(!S.deck.length){S.deck=S.discard;S.discard=[];shuffle(S,S.deck);if(!S.deck.length)buildDeck(S)}return S.deck.pop()}

/* ---------- obstáculos y despliegue ---------- */
function placeObstacles(S,o2){o2=o2||{};
  const types=o2.types||['asteroid','asteroid','asteroid','debris','debris','station'];const sz={asteroid:46,debris:42,station:34,dust:44,purrgil:30,rift:38};
  const m=MM.DIST[2]+10;
  types.forEach(t=>{for(let tries=0;tries<200;tries++){
    const y0=o2.anywhere?m:o2.edge!=null?o2.edge+sz[t]+4:MM.H*0.30,y1=o2.anywhere?MM.H-m:o2.edge!=null?MM.H-o2.edge-sz[t]-4:MM.H*0.70;
    const r=sz[t];const sx=MM.setupX();const mx=(MM.WIDE?sx[0]+MM.DIST[0]:MM.DIST[2])+r*0.8;const x=mx+S.rn()*((MM.WIDE?sx[1]-sx[0]:MM.W)-2*(MM.WIDE?MM.DIST[0]+r*0.8:mx)),y=y0+S.rn()*(y1-y0),a=S.rn()*6.28;
    if(S.obstacles.every(o=>V.dist([o.x,o.y],[x,y])>o.r+r+(o2.gap||MM.DIST[0]+10))){
      const poly=[];const n=t==='station'?6:7;for(let i=0;i<n;i++){const ang=a+i/n*6.283,rr=r*(0.8+0.35*S.rn());poly.push([x+rr*Math.cos(ang),y+rr*Math.sin(ang)])}
      S.obstacles.push({type:t,x,y,r,poly});break}}});
}
function autoDeploy(S){
  [0,1].forEach(p=>{
    const mine=S.ships.filter(s=>s.owner===p);const n=mine.length;
    mine.forEach((s,i)=>{const d=G.SHIPS[s.key];const dm=SIZES[d.size];
      s.x=MM.setupX()[0]+(MM.setupX()[1]-MM.setupX()[0])*(i+1)/(n+1);s.y=p===0?MM.H-dm.l/2-20:dm.l/2+20;s.a=p===0?0:Math.PI;s.speed=Math.min(2,Math.max(...Object.keys(d.speed).map(Number)))});
    const sq=S.sqs.filter(q=>q.owner===p);
    sq.forEach((q,i)=>{const sh=mine[i%n];const sd=SIZES[G.SHIPS[sh.key].size];
      const col=Math.floor(i/n),k=Math.floor(i/n);const side=(i%2?1:-1);
      const F=V.mul(fwd(sh.a),1);
      let pos=[sh.x+side*(sd.w/2+40+col*38),sh.y+(p===0?-1:1)*(sd.l/2+30)];
      q.x=pos[0];q.y=pos[1];nudgeSq(S,q)});
  });
}
function fwd(a){return [Math.sin(a),-Math.cos(a)]}
/* ----- despliegue manual (RRG: Setup paso 6) ----- */
const unplaced=(S,p)=>({ships:S.ships.filter(s=>s.owner===p&&s.placed===false&&!s.haSide),sqs:S.sqs.filter(q=>q.owner===p&&q.placed===false&&!q.haSide)});
function startAfterDeploy(S){if(G.RITRBT&&G.RITRBT.redeploy&&G.RITRBT.redeploy(S))return;S.phase='command';S.turn=S.first;S.cmdDone=[false,false];S.dep=null;A.hook(S,'afterDeploy');if(A.cmdAfterDeploy)A.cmdAfterDeploy(S);S.ships.concat(S.sqs).forEach(o=>delete o.placed);ev(S,'sys','Comienza la ronda 1 — Fase de comandos')}
function flipDep(S){const D=A.od(S);const u=unplaced(S,S.first);
  if(D&&D.firstAllFirst&&S.turn===S.first&&(u.ships.length||u.sqs.length)){S.dep.sq=0;return}
  if(D&&D.secondAllFirst&&S.turn===1-S.first){const u2=unplaced(S,1-S.first);if(u2.ships.length||u2.sqs.length){S.dep.sq=0;return}}S.turn=1-S.turn;S.dep.sq=0}
function skipDeploy(S){ // pasa turno si el jugador no tiene nada que colocar; termina si nadie
  for(let k=0;k<2;k++){const u=unplaced(S,S.turn);if(u.ships.length||u.sqs.length)return;S.turn=1-S.turn;S.dep.sq=0}
  startAfterDeploy(S)}
A.startAfterDeploy=startAfterDeploy;
A.canDeployHere=function(S,s,x,y,a){const d=G.SHIPS[s.key];const poly=G.basePoly({...s,x,y,a},d);
  const zone=MM.DZ();const edge=s.owner===0?MM.H:0;const dz=A.hook(S,'deployZone',s,poly,x,y,a);if(typeof dz==='string'&&dz!=='ok')return dz;
  const sxr=MM.setupX();for(const p of poly){if(p[0]<0||p[0]>MM.W||p[1]<0||p[1]>MM.H)return 'fuera del área';if(dz!=='ok'&&MM.WIDE&&(p[0]<sxr[0]-0.5||p[0]>sxr[1]+0.5))return 'fuera del área de preparación (3\'x4\')';if(dz!=='ok'&&d.size!=='huge'&&Math.abs(p[1]-edge)>zone)return 'fuera de tu zona de despliegue'}
  // RRG (errata Super Star Destroyer): una nave enorme puede sobresalir de la zona si su base está dentro del área y toca el borde del jugador
  if(dz!=='ok'&&d.size==='huge'&&!poly.some(p=>Math.abs(p[1]-edge)<=3))return 'una nave enorme debe tocar tu borde del área de juego';
  for(const o of S.ships)if(o!==s&&o.placed!==false&&G.satOverlap(poly,A.basePoly(o)))return 'se solapa con otra nave';
  for(const o of S.obstacles)if(G.satOverlap(poly,o.poly)&&!(dz==='ok'&&o.type==='station'&&A.hook(S,'deployOverlapOk',s,o)))return 'se solapa con un obstáculo';
  for(const q of S.sqs)if(q.placed!==false&&G.satOverlap(poly,A.sqPoly(q)))return 'se solapa con un escuadrón';return null};
A.deployShip=function(S,id,x,y,a,speed){const s=A.byId(S,id);if(S.phase!=='deploy'||!s||s.owner!==S.turn||s.placed!==false||S.dep.sq)return {err:'no puedes desplegar eso ahora'};
  const d=G.SHIPS[s.key];let sp=speed||Math.min(2,Math.max(...Object.keys(d.speed).map(Number)));let cap=A.hook(S,'deploySpeedCap',s);if(S.camp&&S.camp.rit&&S.camp.fx&&S.camp.fx[s.owner]&&S.camp.fx[s.owner].fuel==='speed')cap=cap==null?1:Math.min(cap,1);if(cap!=null&&sp>cap){if(speed)return {err:'velocidad máxima de despliegue: '+cap};sp=cap}if(!d.speed[sp]&&sp!==0)return {err:'velocidad no disponible'};
  const e=A.canDeployHere(S,s,x,y,a);if(e)return {err:e};
  {const px=s.x,py=s.y,pa=s.a;s.x=x;s.y=y;s.a=a;const wh=A.wellHit&&A.wellHit(S,s);s.x=px;s.y=py;s.a=pa;
   if(wh){sp=0;ev(S,'upg','G7-X Grav Well Projector: '+d.name+' se despliega a distancia 1–3 de la ficha de pozo gravitatorio: velocidad 0',{who:s.owner})}
   else if(speed===0)return {err:'FAQ: no se puede desplegar a velocidad 0'}}
  s.x=x;s.y=y;s.a=a;s.speed=sp;s.placed=true;ev(S,'info',`${d.name} se despliega`,{who:s.owner,id:s.id});
  flipDep(S);skipDeploy(S);return {ok:1}};
A.canDeploySq=function(S,q,x,y){if(x<MM.SQ_R||y<MM.SQ_R||x>MM.W-MM.SQ_R||y>MM.H-MM.SQ_R)return 'fuera del área';if(MM.WIDE&&(x<MM.setupX()[0]+MM.SQ_R||x>MM.setupX()[1]-MM.SQ_R))return 'fuera del área de preparación (3\'x4\')';
  {const e=A.hook(S,'sqDeployCheck',q,x,y);if(typeof e==='string')return e}
  const u=unplaced(S,q.owner);const poly=G.circlePoly(x,y,MM.SQ_R);
  for(const o of S.ships)if(o.placed!==false&&G.satOverlap(poly,A.basePoly(o)))return 'se solapa con una nave';
  for(const o of S.obstacles)if(G.satOverlap(poly,o.poly)&&o.type!=='station'&&false)return 'obstáculo';
  for(const o of S.sqs)if(o!==q&&o.placed!==false&&V.dist([o.x,o.y],[x,y])<2*MM.SQ_R-0.5)return 'se solapa con otro escuadrón';
  const near=S.ships.some(sh=>sh.owner===q.owner&&sh.placed!==false&&G.polyDist(poly,A.basePoly(sh))<=(A.hook(S,'sqDeployRange',q)?MM.DIST[2]:MM.DIST[1]));if(!near)return A.hook(S,'sqDeployRange',q)?'debe estar a distancia 1-3 de una nave amiga (Rapid Deployment)':'debe estar a distancia 1-2 de una nave amiga';return null};
A.deploySq=function(S,id,x,y){const q=A.byId(S,id);if(S.phase!=='deploy'||!q||q.owner!==S.turn||q.placed!==false)return {err:'no puedes desplegar eso ahora'};
  const u=unplaced(S,q.owner);if(u.ships.length&&!S.dep.sq&&u.sqs.length===1&&!A.hook(S,'sqLoneOk',q))return {err:'RRG Despliegue: si solo te queda un escuadrón cuando debes colocar dos, no puedes colocarlo hasta haber colocado todas tus naves'};
  const e=A.canDeploySq(S,q,x,y);if(e)return {err:e};q.x=x;q.y=y;q.placed=true;S.dep.sq++;
  ev(S,'info',`${G.SQUADS[q.key].name} se despliega`,{who:q.owner,id:q.id});
  const left=unplaced(S,q.owner).sqs.length;if(S.dep.sq>=2||left===0)flipDep(S);skipDeploy(S);return {ok:1}};
A.deployAuto=function(S,p){ // coloca la siguiente pieza de forma sencilla (IA)
  const u=unplaced(S,p);
  if(u.ships.length&&!S.dep.sq){const D=A.od(S);if(D&&D.autoShipPos){const sh0=A.hook(S,'deployPick',u.ships)||u.ships[0];const pos=D.autoShipPos(S,sh0);if(pos){const r0=A.deployShip(S,sh0.id,pos.x,pos.y,pos.a);if(!r0.err)return r0}}
    const placedN=S.ships.filter(x=>x.owner===p&&x.placed!==false).length;const total=S.ships.filter(x=>x.owner===p).length;const s=u.ships[0];const d=G.SHIPS[s.key];
    const a=p===0?0:Math.PI;for(let t=0;t<40;t++){const x=MM.setupX()[0]+(MM.setupX()[1]-MM.setupX()[0])*((placedN+1)/(total+1))+((t%2?1:-1)*Math.floor(t/2)*25);const dm=SIZES[d.size];const fxp=(S.camp&&S.camp.rit&&S.camp.fx&&S.camp.fx[p])||{};const edgeF=fxp.fuel==='edge';const gap=(d.size==='huge'||edgeF)?1:20,stp=(d.size==='huge'||edgeF)?0:30;const y=p===0?MM.H-dm.l/2-gap-Math.floor(t/6)*stp:dm.l/2+gap+Math.floor(t/6)*stp;
      if(!A.canDeployHere(S,s,x,y,a))return A.deployShip(S,s.id,x,y,a)}}
  if(u.sqs.length){const q=u.sqs[0];const ships=S.ships.filter(x=>x.owner===p&&x.placed!==false);
    if(S.camp&&S.camp.rit&&S.camp.fx&&S.camp.fx[p]&&S.camp.fx[p].morale==='sqedge'){const ey=p===0?MM.H-MM.SQ_R-1:MM.SQ_R+1;for(let t=0;t<600;t++){const sh=ships[t%Math.max(1,ships.length)];if(!sh)break;const k=Math.floor(t/Math.max(1,ships.length));const wd=SIZES[G.SHIPS[sh.key].size].w/2+MM.SQ_R+2;const x=sh.x+(k%2?1:-1)*(wd+Math.floor(k/2)*(2*MM.SQ_R+2));if(!A.canDeploySq(S,q,x,ey))return A.deploySq(S,q.id,x,ey)}}
    for(let t=0;t<200;t++){const sh=ships[t%Math.max(1,ships.length)];if(!sh)break;const ang=t*2.399,r=60+t*3;const x=sh.x+Math.cos(ang)*r,y=sh.y+Math.sin(ang)*r;
      if(!A.canDeploySq(S,q,x,y))return A.deploySq(S,q.id,x,y)}}
  return {err:'nada que colocar'}};
function nudgeSq(S,q){const sx=MM.setupX?MM.setupX():[0,MM.W];{const lo=MM.WIDE?sx[0]+MM.SQ_R:MM.SQ_R,hi=MM.WIDE?sx[1]-MM.SQ_R:MM.W-MM.SQ_R;if(q.placed!==false&&q.x>-5000){q.x=Math.min(hi,Math.max(lo,q.x));q.y=Math.min(MM.H-MM.SQ_R,Math.max(MM.SQ_R,q.y))}} /* RRG Play Area: el escuadrón desplazado con su nave nunca queda fuera del área */
  const x0=q.x,y0=q.y;if(!sqBlocked(S,q,x0,y0))return;
  for(let r=6;r<320;r+=6){const n=Math.max(8,Math.floor(2*Math.PI*r/14));for(let k=0;k<n;k++){const ang=k*2*Math.PI/n,x=x0+Math.cos(ang)*r,y=y0+Math.sin(ang)*r;
    if(x<MM.SQ_R||y<MM.SQ_R||x>MM.W-MM.SQ_R||y>MM.H-MM.SQ_R||(MM.WIDE&&(x<sx[0]+MM.SQ_R||x>sx[1]-MM.SQ_R)))continue;
    if(!sqBlocked(S,q,x,y)){q.x=x;q.y=y;return}}}}

A.nudgeSqBase=nudgeSq;
/* ---------- utilidades de estado ---------- */
A.placeObstacles=placeObstacles;A.def=s=>G.SHIPS[s.key];A.sdef=q=>G.SQUADS[q.key];
A.alive=S=>({ships:S.ships.filter(s=>!s.destroyed),sqs:S.sqs.filter(s=>!s.destroyed)});
A.byId=(S,id)=>S.ships.find(s=>s.id===id)||S.sqs.find(s=>s.id===id);
A.isShip=o=>o&&o.shields!==undefined;
function ev(S,kind,text,extra){const e={kind,text,round:S.round,...extra};S.log.push(e);S.events.push(e)}
A.ev=ev;
function faceup(s,n){return s.dmg.some(c=>c.up&&c.n===n)}A.faceup=faceup;
function engValue(s){let e=A.def(s).eng;for(const c of s.dmg)if(c.up&&c.n==='Power Failure')e=Math.floor(e/2);return e} /* FAQ: con 2 Power Failure se aplica una y luego la otra */
function cmdValue(s){return (s.up||[]).some(u=>u.id==='novadefiant')?4:A.def(s).cmd}
function tokCap(s){return ((s.up&&s.up.some(u=>u.id==='phoenixhome'||u.id==='novadefiant'))?4:A.def(s).cmd)-(s.tokPen|0)}
function dialNeed(S,s){const m=A.hook(S,'dialMod',s)||0;return Math.max(1,cmdValue(s)+m-((s.up||[]).some(u=>u.id==="relentless")?1:0))}
A.zonePolys=s=>G.zonePolys(s,A.def(s));
A.basePoly=s=>G.basePoly(s,A.def(s));
A.sqPoly=q=>G.circlePoly(q.x,q.y,MM.SQ_R);
function hasKw(S,q,k){const d=A.sdef(q);if(d.kw[k])return d.kw[k];if(A.kwDyn){const v=A.kwDyn(S,q,k);if(v)return v}
  if(k==='grit'){return S.sqs.some(o=>!o.destroyed&&o.owner===q.owner&&o!==q&&A.sdef(o).kw.intel&&V.dist([o.x,o.y],[q.x,q.y])-2*MM.SQ_R<=MM.DIST[0])?1:0}
  return 0}
A.hasKw=hasKw;
A.blountNear=(S,q)=>S.sqs.some(o=>!o.destroyed&&o!==q&&o.owner===q.owner&&o.key==='rebelz95blount'&&V.dist([o.x,o.y],[q.x,q.y])-2*MM.SQ_R<=MM.DIST[0]);

/* ---------- línea de visión, rango, obstrucción ---------- */
function blockers(S,a,b,ignoreIds,includeShips=true){
  let obstructed=false,dust=false;
  // RRG (FAQ): la parte del obstáculo tapada por la base del atacante/defensor (si son naves) no es visible y no obstruye
  const hid=ignoreIds.map(id=>A.byId(S,id)).filter(x=>x&&A.isShip(x)&&!x.destroyed).map(x=>A.basePoly(x));
  for(const o of S.obstacles){if(A.hook(S,'noObstruct',o,ignoreIds[0])||!G.segHitsPoly(a,b,o.poly,0))continue;
    if(!hid.length||!hid.some(h=>G.polyDist(h,o.poly)<=0)){obstructed=true;continue}
    const L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(2,Math.ceil(L/1.5));let vis=false;
    for(let i=0;i<=n&&!vis;i++){const t=i/n,pt=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];if(G.pointInPoly(pt,o.poly)&&!hid.some(h=>G.pointInPoly(pt,h)))vis=true}
    if(vis)obstructed=true}
  if(includeShips)for(const s of S.ships){if(s.destroyed||ignoreIds.includes(s.id))continue;if(G.segHitsPoly(a,b,A.basePoly(s),0.02))obstructed=true}
  {const aa=ignoreIds&&ignoreIds[0]!=null?A.byId(S,ignoreIds[0]):null;if(aa&&A.isShip(aa)&&(aa.up||[]).some(u=>u.id==='jainaslight'))obstructed=false} // Jaina's Light: tus ataques no pueden ser obstruidos
  return obstructed}
// Medir un ataque. att: nave+zona o escuadrón; tgt: nave(+zona) o escuadrón. Devuelve {ok,band,dist,obstructed,reason}
function dustBlocks(S,a,b,ids){const hid=ids.map(id=>A.byId(S,id)).filter(x=>x&&A.isShip(x)&&!x.destroyed).map(x=>A.basePoly(x));
  for(const o of S.obstacles){if(o.type!=='dust'||!G.segHitsPoly(a,b,o.poly,0))continue;
    if(!hid.some(h=>G.polyDist(h,o.poly)<=0))return true; // ningún extremo la tapa: se cruza a la vista
    const L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(2,Math.ceil(L/1.5));
    for(let i=0;i<=n;i++){const t=i/n,pt=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];if(G.pointInPoly(pt,o.poly)&&!hid.some(h=>G.pointInPoly(pt,h)))return true}}
  return false}
A.dustBlocks=dustBlocks;
A.measure=function(S,att,azone,tgt,tzone){
  const aIsShip=A.isShip(att),tIsShip=A.isShip(tgt);
  let aPoly,aTP,aWedge=null,tPoly,tTP;
  if(aIsShip){const zp=A.zonePolys(att)[azone];aPoly=zp.poly;aTP=zp.tp;aWedge=zp}else{aPoly=A.sqPoly(att);aTP=[att.x,att.y]}
  if(tIsShip){const zps=A.zonePolys(tgt);const zp=zps[tzone];tPoly=zp.poly;tTP=zp.tp;
    if(aWedge)tPoly=G.clipWedge(tPoly,aWedge);if(tPoly.length<3)return {ok:false,reason:'fuera de arco'};
    // LdV: no atravesar otra zona del defensor
    for(const k of Object.keys(zps))if(k!==tzone&&G.segHitsPoly(aTP,tTP,zps[k].poly,0.08))return {ok:false,reason:'sin línea de visión'};
    // tampoco atravesar otra zona propia del atacante
  }else{let pl=A.sqPoly(tgt);if(aWedge)pl=G.clipWedge(pl,aWedge);if(pl.length<3)return {ok:false,reason:'fuera de arco'};tPoly=pl;
    tTP=G.closestOnPoly(aTP,A.sqPoly(tgt))}
  if(!aIsShip)aTP=G.closestOnPoly(tTP,A.sqPoly(att));
  const dist=G.polyDist(aPoly,tPoly);
  if(aIsShip&&dustBlocks(S,aTP,tTP,[att.id,tgt.id]))return {ok:false,reason:'campo de polvo'}; /* RRG Obstacles › Dust Field: una nave que traza línea de visión a través de un campo de polvo no puede realizar ese ataque, salvo que la línea no pase por una parte VISIBLE (la tapada por la base del atacante o del defensor no cuenta) */
  const obstructed=blockers(S,aTP,tTP,[att.id,tgt.id]);
  return {ok:true,dist,band:G.rangeBand(dist),dband:G.distBand(dist),obstructed,aTP,tTP}}

/* ---------- dados ---------- */
function rollDie(S,c){const f=FACES[c];return {c,f:f[Math.floor(S.rn()*8)]}}
function dieVal(d,vsShip){const f=d.f;return f==='H'?1:f==='C'?(vsShip?1:0):f==='HC'?(vsShip?2:1):0}
function dieEV(c,vsShip){return FACES[c].reduce((a,f)=>a+dieVal({f},vsShip),0)/8}
A.FACES=FACES;A.dieEV=dieEV;

/* ---------- ataque ---------- */
// atacante: {o,zone}; objetivo: {o,zone}. Devuelve atk o error.
A.legalTargets=function(S,att,zone,viaCmd){
  const res=[];const enemyShips=S.ships.filter(s=>!s.destroyed&&s.owner!==att.owner),enemySq=S.sqs.filter(q=>!q.destroyed&&q.owner!==att.owner);
  const aIsShip=A.isShip(att);
  if(aIsShip){
    const dd=A.def(att);const z=dd.zones[zone];
    const chained=!!(att.cu&&att.cu.sqChain&&att.cu.sqChain.zone===zone&&!att.cu.noChain);
    if(!chained&&(att.zonesUsed.includes(zone)&&!A.hook(S,'zoneReuse',att,zone)||att.shipAtks>=(dd.size==='huge'?3:2)||(att.demoCap&&att.shipAtks>=att.demoCap)))return res;
    const noLong=faceup(att,'Depowered Armament');
    for(const t of enemyShips){for(const tz of znOf(t)){
      const m=A.measure(S,att,zone,t,tz);if(!m.ok)continue;
      if(A.cmdObstruct&&A.cmdObstruct(S,att,t))m.obstructed=true;if(t.chaff===tz)m.obstructed=true;
      const pool=gather(z,m.band,noLong,att.dcapRound===S.round);if(!pool.length)continue;
      if(faceup(att,'Disengaged Fire Control')&&m.obstructed)continue;
      if(faceup(att,'Coolant Discharge')&&att.shipTargetAtks>=1)continue;
      res.push({o:t,zone:tz,m,pool})}}
    for(const t of enemySq){const m=A.measure(S,att,zone,t,null);if(!m.ok||m.band>3)continue; /* RRG Attack Range: el alcance máximo lo da el armamento usado; un dado rojo antiescuadrón llega a largo (asPool filtra por color) */
      const n=(dd.as.b||0)+(dd.as.k||0)+(dd.as.r||0);if(!n)continue;if(faceup(att,'Disengaged Fire Control')&&m.obstructed)continue;
      const ap=asPool(dd,m.band);if(!ap.length)continue;res.push({o:t,zone:null,m,pool:ap})}
  }else{
    const d=A.sdef(att);const eng=engaged(S,att);
    const mustSq=!d.kw.free&&!(S.sqAct&&S.sqAct.id===att.id&&S.sqAct.ign)&&(eng.some(e=>!hasKw(S,e,'heavy'))||!!(A.instig&&A.instig(S,att)));const escort=!d.kw.ign&&eng.some(e=>hasKw(S,e,'escort'));
    const snp=Math.max(d.kw.snipe||0,att.snipeAdd||0);
    if(snp)for(const t of enemySq){const m=A.measure(S,att,null,t,null);if(!m.ok||m.dband!==2)continue;if(escort&&!hasKw(S,t,'escort'))continue; /* RRG FAQ: con snipe se puede atacar a distancia 2 aunque esté trabado, salvo que lo trabe un escort y el objetivo no lo tenga */
      res.push({o:t,zone:null,m,pool:Array(snp).fill('b'),snipe:1})}
    for(const t of enemySq){const m=A.measure(S,att,null,t,null);if(!m.ok||m.dband>1)continue;if(A.upObstructSq&&A.upObstructSq(S,att,t))m.obstructed=true;
      if(escort&&!hasKw(S,t,'escort'))continue;
      res.push({o:t,zone:null,m,pool:Array(d.as.b||0).fill('b').concat(Array(d.as.k||0).fill('k'),Array(d.as.r||0).fill('r'))})}
    if(!mustSq||eng.every(e=>hasKw(S,e,'heavy'))||(eng.length&&false)){
      const blocking=eng.filter(e=>!hasKw(S,e,'heavy'));
      if(blocking.length===0)for(const t of enemyShips)for(const tz of znOf(t)){const m=A.measure(S,att,null,t,tz);if(!m.ok||(m.dband>1&&!(m.band<=1&&A.rhymerHelp&&A.rhymerHelp(S,att))))continue;
        const pool=[];for(const c of ['r','b','k'])for(let i=0;i<(d.bat[c]||0);i++)pool.push(c);if(!pool.length)continue;res.push({o:t,zone:tz,m,pool})}}
  }
  return res}
function asPool(d,band){const p=[];for(const c of ['r','b','k'])for(let i=0;i<((d.as&&d.as[c])||0);i++)if(c==='r'||(c==='b'&&band<=2)||(c==='k'&&band<=1))p.push(c);return p} /* RRG Attack Range / Modifying Dice: el color del dado limita el alcance también contra escuadrones (negro: cerca; azul: cerca-medio; rojo: largo) */
A.asPool=asPool;
function gather(z,band,noLong,blueLong){const p=[];if(band>3)return p;if(band===3&&noLong)return p;
  for(let i=0;i<z.r;i++)p.push('r');if(band<=2||(blueLong&&band===3))for(let i=0;i<z.b;i++)p.push('b');if(band<=1)for(let i=0;i<z.k;i++)p.push('k');return p}
function engaged(S,q){const out=[];for(const o of S.sqs){if(o.destroyed||o.owner===q.owner)continue;
  if(V.dist([o.x,o.y],[q.x,q.y])-2*MM.SQ_R<=MM.DIST[0]){const bl=blockers(S,[q.x,q.y],[o.x,o.y],[],true);if(!bl)out.push(o)}}return out}
A.engaged=engaged;
A.reactMode=function(S,tgt){return (tgt.up||[]).some(u=>u.id==='sanalaor')&&tgt.speed>=2&&!(S.atk&&S.atk.evadeDone&&(tgt.up||[]).some(u=>u.id==='reactivegunnery'&&!u.ex))?'evade':'salvo'}; /* Sa Nalaor: efecto de Evadir; Reactive Gunnery: efecto de Salvo (carta) */
A.canSqMove=function(S,q){if(q.nmUid!=null&&S.cmdSq&&q.nmUid===S.cmdSq.uid)return false; /* RLB: no puede moverse en esta activación */ if(S.sqAct&&S.sqAct.id===q.id&&(S.sqAct.ign||S.sqAct.mvEng))return true;const eng=engaged(S,q);const bl=eng.filter(e=>!hasKw(S,e,'heavy'));const ins=A.instig&&A.instig(S,q)?2:0;
  if(!bl.length&&!ins)return true;if(hasKw(S,q,'grit')&&eng.length+ins<2)return true;return false};

A.startAttack=function(S,att,zone,t,viaCmd){
  // t: elemento de legalTargets
  const aIsShip=A.isShip(att),tIsShip=A.isShip(t.o);
  const pool=t.pool.map(c=>c);let removed=[];
  // obstrucción: quitar 1 dado
  const rm=()=>{if(!pool.length)return;if(t.rmColor&&pool.includes(t.rmColor)){removed.push(pool.splice(pool.indexOf(t.rmColor),1)[0]);t.rmColor=null;return} /* RRG Obstruida: el atacante elige el dado */ let bi=0,bv=1e9;pool.forEach((c,i)=>{const v=dieEV(c,tIsShip);if(v<bv){bv=v;bi=i}});removed.push(pool.splice(bi,1)[0])};
  if(A.aceObs)t.m.obstructed=A.aceObs(S,att,t);
  if(t.m.obstructed){if(aIsShip&&tIsShip&&A.cmdIs(S,att.owner,'generalromodi'))pool.push('r');else rm()}
  if(aIsShip&&tIsShip&&faceup(att,'Damaged Munitions'))rm();
  if(aIsShip&&!tIsShip&&faceup(att,'Point-Defense Failure'))rm();
  if(!aIsShip&&viaCmd&&pool.length){const kw=A.sdef(att).kw;const n=tIsShip?kw.aibat:kw.aias; // AI: Anti-Squadron / Battery (RRG)
    if(n)for(let i=0;i<n;i++)pool.push(pool.includes('b')?'b':pool[0])}
  A.hook(S,'poolAny',att,t,pool);
  if(aIsShip&&tIsShip){A.hook(S,'poolMod',att,t.o,pool);if(A.cmdPool)A.cmdPool(S,att,t,pool);if(A.cmdDice)A.cmdDice(S,att,t,pool)}
  const atk={att:att.id,aZone:zone,tgt:t.o.id,tZone:t.zone,band:t.m.band,dband:t.m.dband,obstructed:t.m.obstructed,viaCmd:!!viaCmd,cc0:S.cc||0,fu0:S.fu||0,
    dice:pool.map(c=>rollDie(S,c)),step:'mod',locked:[],spent:{},conTouched:false,counter:false,vsShip:tIsShip,extraAdd:0,swarmUsed:false,adeptLeft:0,
    stdCrit:true,salvo:false,snipe:!!t.snipe,isCounter:!!t.isCounter,counter:!!t.isCounter,log:[]};
  if(!aIsShip){const sd=A.sdef(att);atk.adeptLeft=(sd.kw.adept||0)+(A.aceAdept?A.aceAdept(S,att,tIsShip):0)}
  S.atk=atk;A.hook(S,'afterRoll',att,t,atk);if(A.aceAtk)A.aceAtk(S,att,t,atk);if(A.cmdAtk)A.cmdAtk(S,att,t,atk);
  if(aIsShip){att.cu=att.cu||{};const ch=att.cu.sqChain;
    if(!tIsShip&&ch&&ch.zone===zone&&!att.cu.noChain){ch.ids.push(t.o.id)} // RRG: declarar un escuadrón objetivo adicional (mismo ataque, misma zona)
    else{att.zonesUsed.push(zone);att.shipAtks++;if(tIsShip){att.shipTargetAtks=(att.shipTargetAtks||0)+1;att.cu.sqChain=null}else{att.cu.sqChain={zone,ids:[t.o.id]};att.cu.noChain=0}}
    if(!tIsShip)att.cu.sqN=(att.cu.sqN||0)+1}
  ev(S,'attack',`${name(S,att)} ataca a ${name(S,t.o)}${zone?' desde '+zone:''} (${['','cerca','medio','largo','extremo'][t.m.band]})`,{who:att.owner,att:att.id,tgt:t.o.id,aZone:zone,tZone:t.zone,dice:atk.dice.map(d=>d.f)});
  return atk};
function name(S,o){return A.isShip(o)?A.def(o).name:A.sdef(o).name}
A.name=name;
A.atkInfo=function(S){const a=S.atk;if(!a)return null;return {a,att:A.byId(S,a.att),tgt:A.byId(S,a.tgt)}};
function icons(d,vsShip){const r={H:0,C:0,A:0};for(const x of d){if(x.f==='H')r.H++;else if(x.f==='C')r.C++;else if(x.f==='A')r.A++;else if(x.f==='HC'){r.H++;r.C++}}return r}
A.icons=icons;
// acciones de modificación
A.atkAction=function(S,act){
  const a=S.atk;if(!a)return {err:'no hay ataque'};const att=A.byId(S,a.att),tgt=A.byId(S,a.tgt);const aIsShip=A.isShip(att);
  switch(act.t){
  case 'conDial':{ // añadir dado
    if(!aIsShip||a.step!=='mod'||att.rev!=='con'||att.revUsed||att.dupDial||att.conUsedRound===S.round&&!a.conTouched)return {err:'no disponible'};
    const colors=[...new Set(a.dice.map(d=>d.c))];if(!colors.length)return {err:'sin dados'};const c=colors.includes(act.color)?act.color:colors[0];
    const c2=(G.RITRBT&&G.RITRBT.anyColor&&G.RITRBT.anyColor(S,att)&&['r','b','k'].includes(act.color))?act.color:c;a.dice.push(rollDie(S,c2));att.revUsed=true;att.conUsedRound=S.round;a.conTouched=true;ev(S,'cmd',`${name(S,att)} gasta el dial Concentrar fuego: +1 dado`,{who:att.owner});return {ok:1}}
  case 'conTok':{
    if(!aIsShip||a.step!=='mod'||att.toks.con<1||(att.conUsedRound===S.round&&!a.conTouched))return {err:'no disponible'};
    const d=a.dice[act.die];if(!d)return {err:'dado'};if(d.fixed)return {err:'dado fijo'};a.dice[act.die]=rollDie(S,d.c);att.toks.con--;att.conUsedRound=S.round;a.conTouched=true;if(G.RITRBT&&G.RITRBT.gunnerTok)G.RITRBT.gunnerTok(S,att,a,act);
    ev(S,'cmd',`${name(S,att)} gasta ficha Concentrar fuego: relanza 1 dado`,{who:att.owner});return {ok:1}}
  case 'reroll':{ // adept / swarm
    if(aIsShip||a.step!=='mod')return {err:'no disponible'};const d=a.dice[act.die];if(!d)return {err:'dado'};if(d.fixed)return {err:'dado fijo'};
    if(act.src==='bcc'&&a.bccLeft>0){a.bccLeft--;a.dice[act.die]=rollDie(S,d.c);ev(S,'cmd','Bomber Command Center: relanza 1 dado',{who:att.owner});return {ok:1}}
    if(act.src==='adept'&&a.adeptLeft>0){a.adeptLeft--;a.dice[act.die]=rollDie(S,d.c);return {ok:1}}
    if(act.src==='swarm'&&(!a.swarmUsed||(!a.swarmUsed2&&A.blountNear(S,att)))&&A.hasKw(S,att,'swarm')&&!A.isShip(tgt)&&engaged(S,tgt).length>0&&(engaged(S,tgt).some(e=>e.id!==att.id))){if(a.swarmUsed)a.swarmUsed2=true;a.swarmUsed=true;a.dice[act.die]=rollDie(S,d.c);return {ok:1}}
    return {err:'no disponible'}}
  case 'lock':{ // gastar precisiones para bloquear fichas del defensor
    if(a.step!=='mod')return {err:'paso'};if(aIsShip&&faceup(att,'Blinded Gunners')&&(act.tokens||[]).length)return {err:'Blinded Gunners'};
    const ic=icons(a.dice);const idx=act.tokens||[];if(idx.length>ic.A)return {err:'faltan precisiones'};
    // gastar dados con precisión
    let n=idx.length;for(let i=a.dice.length-1;i>=0&&n>0;i--)if(a.dice[i].f==='A'){a.dice.splice(i,1);n--}
    a.locked=idx.slice();a.step='def';ev(S,'info',idx.length?`${name(S,att)} bloquea ${idx.length} ficha(s) de defensa`:`${name(S,att)} no bloquea fichas`,{who:att.owner});
    return startDefense(S)}
  case 'defSpend':return defSpend(S,act);
  case 'defDone':return defDone(S);
  default:return A.cmdMod?A.cmdMod(S,act):{err:'acción desconocida'}
  }
  return {err:'acción desconocida'}};
function startDefense(S){const a=S.atk;const tgt=A.byId(S,a.tgt);
  if(!A.isShip(tgt)&&A.defStartSq)A.defStartSq(S,a,A.byId(S,a.att),tgt);
  if(!A.isShip(tgt))A.hook(S,'defStart',a,A.byId(S,a.att),tgt);
  if(!A.isShip(tgt)&&!(tgt.def&&tgt.def.length)){return A.finishDamage(S)}
  a.step='def';a.spentTypes=[];a.brace=false;a.redirect={};a.redirect2=null;a.evadeDone=false;a.contain=false;a.scatter=false;
  const att=A.byId(S,a.att);if(A.upDefStart&&A.isShip(tgt))A.upDefStart(S,a,att,tgt);
  if(A.isShip(tgt))A.hook(S,'defStart',a,att,tgt);
  // ¿puede gastar algo?
  if(!A.defTokensAvail(S).length){return A.finishDamage(S)}
  return {ok:1,step:'def'}}
A.defTokensAvail=function(S,kyr){const a=S.atk;if(!a||a.step!=='def')return [];const tgt=A.byId(S,a.tgt);const sh=A.isShip(tgt);if(!sh&&!(tgt.def&&tgt.def.length))return [];
  if(sh&&tgt.speed===0&&!(A.hasUp&&A.hasUp(tgt,'concord')&&a.spentTypes.length<1))return [];if(sh&&A.hostageLimit&&A.hostageLimit(S,tgt)&&a.spentTypes.length>=1)return [];const out=[];tgt.def.forEach((t,i)=>{if(!sh&&!['brace','scatter','evade'].includes(t.t))return;
    if(t.st==='gone')return;if(t.t==='salvo'&&a.isSalvo)return;if(t.t==='evade'&&a.evadeDone)return;if(t.st==='exh'&&sh&&faceup(tgt,'Faulty Countermeasures'))return;if(a.locked.includes(i)&&!kyr&&!(A.ecmAvail&&A.ecmAvail(S,tgt,a)))return;if(a.spentTypes.includes(t.t))return;
    if(sh&&t.t==='redirect'&&faceup(tgt,'Capacitor Failure')&&tgt.shields[a.tZone]===0)return;
    out.push(i)});return out};
function defSpend(S,act){
  const a=S.atk;if(a.step!=='def')return {err:'paso'};const tgt=A.byId(S,a.tgt),att=A.byId(S,a.att);const i=act.tok;
  if(!A.defTokensAvail(S,!!act.kyrsta&&A.isShip(tgt)&&A.cmdIs(S,tgt.owner,'kyrstaagate')&&tgt.speed!==0).includes(i))return {err:'ficha no disponible'};const t=tgt.def[i];
  if(a.locked.includes(i)&&!act.kyrsta&&A.ecmUse)A.ecmUse(S,tgt,a,i);
  const exhausted=t.st==='exh';if(false);const react=!!act.reactive;
  if(react){if(!(A.reactAvail&&A.reactAvail(S,tgt,a,t)))return {err:'Reactive Gunnery no disponible'};const sn_=A.reactMode(S,tgt)==='evade';if(!sn_)tgt.up.find(u=>u.id==='reactivegunnery').ex=1;ev(S,'def',(sn_?'Sa Nalaor':'Reactive Gunnery')+': resuelve el efecto de '+(sn_?'Evadir':'Salvo')+' en lugar del de '+t.t,{who:tgt.owner})}
  const kyr=!!act.kyrsta&&A.isShip(tgt)&&tgt.speed!==0&&A.cmdIs(S,tgt.owner,'kyrstaagate');if(act.kyrsta&&!kyr)return {err:'Kyrsta Agate no disponible'};const apply=()=>{if(exhausted||kyr){t.st='gone';a.discarded=true}else t.st='exh';a.spentTypes.push(t.t);(a.spentToks=a.spentToks||[]).push(t)};
  if(act.thermal){if(!A.isShip(tgt)||!(A.hasUp&&A.hasUp(tgt,'thermalshields'))||a.thermal||A.def(tgt).size==='small')return {err:'Thermal Shields no disponible'};apply();a.thermal=true;
    const order=a.dice.map((d,k)=>[k,dieVal(d,true)]).sort((x,y)=>y[1]-x[1]).slice(0,Math.floor(a.dice.length/2)).map(x=>x[0]).sort((x,y)=>y-x);order.forEach(k=>a.dice.splice(k,1));
    ev(S,'def',`${name(S,tgt)}: Thermal Shields (gasta ${t.t}) elimina ${order.length} dado(s)`,{who:tgt.owner,tok:t.t});return {ok:1,step:'def'}}
  if(act.est){if(!A.isShip(tgt)||!(A.hasUp&&A.hasUp(tgt,'expertshieldtech'))||t.t!=='redirect')return {err:'Expert Shield Tech: solo al gastar una ficha de Redirigir'};apply();a.owReduce=(+a.owReduce||0)+1;ev(S,'def',`${name(S,tgt)}: Expert Shield Tech (gasta ${t.t}) reduce el daño total en 1`,{who:tgt.owner,tok:t.t});return {ok:1,step:'def'}}
  switch(react?A.reactMode(S,tgt):t.t){
  case 'brace':apply();a.brace=true;break;
  case 'scatter':apply();a.dice=[];a.scatter=true;break;
  case 'contain':apply();a.contain=true;if(A.isShip(tgt)&&A.hasUp&&A.hasUp(tgt,'damagecontrolofficer')){a.noCritFx=true;ev(S,'def','Damage Control Officer: el atacante no puede resolver efectos críticos',{who:tgt.owner})}break;
  case 'evade':{ // largo: cancelar; medio/cerca: relanzar. extra si el atacante es mayor
    if(a.evadeDone)return {err:'el efecto de Evadir ya se resolvió en este ataque'};a.evadeDone=true;
    const bigger=A.isShip(att)&&A.isShip(tgt)&&SIZE_ORD[A.def(att).size]>SIZE_ORD[A.def(tgt).size];
    const mm=A.isShip(tgt)&&A.cmdIs(S,tgt.owner,'monmothma');const mmAlt=mm&&a.band===2&&act.mmCancel!==false; /* Mon Mothma (RRG): vía alternativa a medio alcance; la ficha no produce además su efecto normal */const extra=!mmAlt&&bigger&&a.dice.length>=2&&act.extra!==false;const n=(mmAlt?1:(extra?2:1)+(a.band===4?1:0)+(mm&&a.band===1?1:0)+(A.isShip(tgt)&&A.hasUp&&A.hasUp(tgt,'foresight')?1:0));const band=a.band;apply();
    if(extra&&t.st!=='gone'){t.st='gone';a.discarded=true;ev(S,'def','Evadir contra una nave mayor: dado adicional, la ficha se descarta',{who:tgt.owner})} // RRG: si resuelve el dado adicional, descarta la ficha (lista o agotada)
    const idxs=(act.dice&&act.dice.length?act.dice:[]).filter((v,k,arr)=>arr.indexOf(v)===k&&a.dice[v]).slice(0,n);
    // por defecto: mejores dados
    let pick=idxs.length?idxs:a.dice.map((d,k)=>[k,dieVal(d,true)+(d.f==='A'?0.4:0)]).sort((x,y)=>y[1]-x[1]).slice(0,n).map(x=>x[0]);
    if(mmAlt){pick=pick.slice(0,1);ev(S,'cmd','Mon Mothma: Evadir cancela 1 dado a alcance medio',{who:tgt.owner});pick.sort((x,y)=>y-x).forEach(k=>a.dice.splice(k,1))}else if(band>=3){pick.sort((x,y)=>y-x).forEach(k=>a.dice.splice(k,1))}else if(band<=1&&A.isShip(tgt)&&A.hasUp&&A.hasUp(tgt,'idenversio')){pick.sort((x,y)=>y-x).slice(0,1).forEach(k=>a.dice.splice(k,1));ev(S,'cmd','Iden Versio: Evadir cancela 1 dado a alcance cercano / distancia 1',{who:tgt.owner})}else{pick.forEach(k=>a.dice[k]=rollDie(S,a.dice[k].c))}
    break}
  case 'redirect':{if(!exhausted&&A.cmdIs(S,tgt.owner,'obiwankenobi'))a.owReduce=1;apply();const z=act.zone;if(!(G.adjOf(A.def(tgt),a.tZone)||[]).includes(z)&&!(A.hasUp&&A.hasUp(tgt,'advancedprojectors')&&z!==a.tZone&&tgt.shields[z]!==undefined))return {err:'zona'};a.redirect={zone:z,amount:Math.max(0,act.amount|0)};a.redirect2=null;if(act.zone2&&act.zone2!==z&&A.hasUp&&A.hasUp(tgt,'foresight')&&tgt.shields[act.zone2]!==undefined&&((G.adjOf(A.def(tgt),a.tZone)||[]).includes(act.zone2)||act.zone2===a.tZone&&false))a.redirect2={zone:act.zone2,amount:Math.max(0,act.amount2|0)};break}
  case 'salvo':apply();a.salvo=true;break}
  ev(S,'def',`${name(S,tgt)} ${kyr?'descarta (Kyrsta Agate)':'gasta'} ficha ${t.t}${exhausted?' (agotada, descartada)':''}`,{who:tgt.owner,tok:t.t});
  if(S.palpAct&&S.palpAct[1-tgt.owner]===t.t&&t.st!=='gone'){t.st='gone';ev(S,'def','Emperor Palpatine: la ficha gastada se descarta',{who:1-tgt.owner})}
  return {ok:1,step:'def'}}
function dodgeCount(S,def){if(A.isShip(def))return 0;const kw=A.sdef(def).kw;let n=kw.dodge||0;
  if(kw.screen){const att=A.byId(S,S.atk.att);const eng=S.sqs.filter(o=>!o.destroyed&&o!==def&&o.owner===def.owner&&!A.sdef(o).kw.screen&&engaged(S,att).includes(o));n+=Math.min(3,eng.length)}return n}
function defDone(S){const a=S.atk;const def=A.byId(S,a.tgt);const att=A.byId(S,a.att);
  if(!a.preDone&&A.defPre){a.preDone=true;if(A.defPre(S))return {ok:1,step:'def',pending:1}}
  if(!A.isShip(att)&&!A.isShip(def)&&!a.dodged){a.dodged=true;let n=dodgeCount(S,def); // Dodge X / Screen
    while(n-->0&&a.dice.length){let bi=-1,bv=0;a.dice.forEach((d,i)=>{const v=({H:1,C:1,HC:2,A:0,B:0})[d.f]||0;if(v>bv){bv=v;bi=i}});if(bi<0)break;a.dice[bi]=rollDie(S,a.dice[bi].c)}}
  return A.finishDamage(S)}
A.dealCard=function(S,s,faceup_){let c=drawCard(S);if(faceup_&&c.t==='crew'){const mt=(s.up||[]).find(u=>u.id==='medicalteam');if(mt){s.up.splice(s.up.indexOf(mt),1);S.discard=S.discard||[];S.discard.push(c);faceup_=false;A.ev&&A.ev(S,'info',`${A.def(s).name}: Medical Team descarta la carta de daño ${c.n} (queda bocabajo)`,{who:s.owner});c=drawCard(S)}}if(faceup_&&A.cmdDodonna)c=A.cmdDodonna(S,s,c,drawCard);const card={n:c.n,t:c.t,up:!!faceup_};s.dmg.push(card);S.cc=(S.cc||0)+1;if(faceup_)S.fu=(S.fu||0)+1;return card};
function damageShip(S,s,zone,amount,opts={}){ // amount puntos uno a uno
  let first=true,dealt=0;let redirect=opts.redirect;
  const zones=s.shields;
  for(let k=0;k<amount;k++){
    if(s.destroyed)break;
    if(redirect&&redirect.zone&&redirect.left>0&&zones[redirect.zone]>0&&zones[zone]===0+0&&false){}
    zones[zone]>0?zones[zone]--:(()=>{ // sin escudos en la zona → carta
      const up=first&&opts.firstUp;const c=A.dealCard(S,s,up);first=false;dealt++;resolveFaceUp(S,s,c);})();
    if(s.hmax<=s.dmg.length){destroyShip(S,s);break}
  }return dealt}
function resolveFaceUp(S,s,c){
  if(!c.up)return;
  if(A.dmgFx&&A.dmgFx[c.n]&&A.dmgFx[c.n](S,s,c)===true)return;
  switch(c.n){
  case 'Structural Damage':{c.up=false;const c2=A.dealCard(S,s,false);if(s.dmg.length>=s.hmax)destroyShip(S,s);break}
  case 'Injured Crew':{const avail=s.def.map((t,i)=>[t,i]).filter(([t])=>t.st!=='gone');if(avail.length){const pick=avail.find(([t])=>t.st==='exh')||avail[0];pick[0].st='gone'}c.up=false;break}
  case 'Projector Misaligned':{let m=-1,z=null;for(const k of znOf(s))if(s.shields[k]>m){m=s.shields[k];z=k}if(z)s.shields[z]=0;c.up=false;break}
  case 'Shield Failure':{const zs=znOf(s).filter(k=>s.shields[k]>0).sort((a,b)=>s.shields[b]-s.shields[a]).slice(0,2);zs.forEach(k=>s.shields[k]--);c.up=false;break}
  case 'Comm Noise':{ if(s.speed>0)s.speed--;c.up=false;break}
  case 'Life Support Failure':{s.toks={nav:0,sq:0,rep:0,con:0};break}
  }}
function destroyShipCore(S,s){if(s.destroyed)return;if(A.rieekanSave&&A.rieekanSave(S,s))return;s.destroyed=true;if(A.campKill)A.campKill(S,s);if(A.cmdGrievous)A.cmdGrievous(S,s);if(A.onShipDestroyed)A.onShipDestroyed(S,s);S.discard.push(...s.dmg.map(c=>({n:c.n,t:c.t})));ev(S,'destroy',`${A.def(s).name} es destruida`,{who:s.owner,id:s.id});
  checkEnd(S)}
function destroySqCore(S,q,who){if(q.destroyed)return;if(A.rieekanSave&&A.rieekanSave(S,q))return;q.destroyed=true;if(A.campKill)A.campKill(S,q);if(A.cmdGrievous)A.cmdGrievous(S,q);if(A.sqDestroyed)A.sqDestroyed(S,q);ev(S,'destroy',`${A.sdef(q).name} es destruido`,{who:q.owner,id:q.id})}
A.checkEnd=checkEnd;A.destroySq=destroySqCore;A.destroyShip=destroyShipCore; /* las llamadas internas pasan por A.* para que los envoltorios (objetivos, mejoras) se ejecuten siempre */
function destroyShip(S,s){return A.destroyShip(S,s)}function destroySq(S,q,w){return A.destroySq(S,q,w)}A.tokCap=tokCap;
/* RRG Command Tokens: si tras asignar una ficha hay más fichas que el valor de comando, se descarta una (a elección del jugador, puede ser la nueva) */
A.tokOver=function(S,s,c){const have=CMDS.filter(k=>s.toks[k]>0);if(have.length<=tokCap(s)||(s.up&&s.up.some(u=>u.id==='executor')))return;
  const def=CMDS.find(k=>k!==c&&s.toks[k]>0)||c;
  if(S&&S.players&&A.decide&&A.isHuman&&A.isHuman(S,s.owner)&&have.length>1){A.decide(S,{p:s.owner,kind:'tokOver',title:`${A.def(s).name}: demasiadas fichas de comando. Descarta una`,data:{ship:s.id,def},opts:have.map(k=>({id:k,label:cmdName(k)})),noSkip:true});return}
  s.toks[def]=0};
A.finishDamage=finishDamage;
function finishDamage(S){
  const a=S.atk;const att=A.byId(S,a.att),tgt=A.byId(S,a.tgt);const tShip=A.isShip(tgt),aShip=A.isShip(att);
  A.hook(S,'preDamage',att,tgt,a);
  if(a.barrissZone&&tShip){a.tZone=a.barrissZone;a.barrissZone=null}
  const ic=icons(a.dice);let total,critOK=false;
  if(tShip){ total=ic.H+ic.C; // nave vs nave: H+C ; escuadrón vs nave: solo H (bomber suma C)
    if(!aShip){const bomber=A.hasKw(S,att,'bomber');total=ic.H+(bomber?ic.C:0);critOK=bomber&&ic.C>0}else critOK=ic.C>0;
    if(aShip&&faceup(att,'Targeter Disruption'))critOK=false;
  }else{total=ic.H}
  if(!aShip&&(A.sdef(att).kw.critdmg||(a.isCounter&&att.key==='rebelawingshara')))total=ic.H+ic.C; // ases (Vader, Shara en contraataque): cada icono crítico suma 1 daño
  if(tShip&&aShip&&a.aZone==='front'&&A.hasUp&&A.hasUp(att,'salvation')&&ic.C>0&&total>0){total+=ic.C;A.ev(S,'att',`${name(S,att)}: Salvation cuenta cada crítico como 2 de daño`,{who:att.owner})}
  if(tShip&&A.hasUp&&A.hasUp(tgt,'brighthope')&&a.tZone!=='rear'&&total>0){a.owReduce=(+a.owReduce||0)+1}
  if(tShip&&aShip&&A.dmgAdd)total=A.dmgAdd(S,att,tgt,a,total);
  if(a.brace&&total>0){let r=Math.floor(total/2);if(aShip&&A.hasUp&&A.hasUp(att,'heavyturbolaserturrets')&&(a.spentTypes||[]).length>1)r=Math.min(r,1);total-=r}
  if(a.owReduce&&total>0)total-=Math.min(total,+a.owReduce||1);
  if(A.aceDmg)total=A.aceDmg(S,att,tgt,a,total,ic,tShip,aShip);
  if(A.dmgReduce&&total>0)total=A.dmgReduce(S,att,tgt,a,total);
  let dealt=0;
  if(tShip&&total>0){
    let zone=a.tZone;let remaining=total;
    // redirect
    if(a.redirect&&a.redirect.zone){const z=a.redirect.zone;const take=Math.min(a.redirect.amount,tgt.shields[z],remaining);tgt.shields[z]-=take;remaining-=take}
    if(a.redirect2&&a.redirect2.zone){const z=a.redirect2.zone;const take=Math.min(a.redirect2.amount,tgt.shields[z],remaining);tgt.shields[z]-=take;remaining-=take}
    // escudos de la zona defensora y cartas
    const stdCrit=critOK&&!a.contain&&a.stdCrit!==false;
    let first=true,fct=false,firstUpN=null,nc=0;
    const before=tgt.dmg.length;
    for(let k=0;k<remaining&&!tgt.destroyed;k++){
      if(tgt.shields[zone]>0&&!a.noShield)tgt.shields[zone]--;
      else{let up=first&&stdCrit;if(!first&&stdCrit&&!fct&&A.fireCtl&&(fct=A.fireCtl(S,att)))up=true;if(!up&&aShip&&ic.C>0&&nc<2&&A.hasUp&&A.hasUp(att,'xx9turbolasers'))up=true;nc++;first=false;const c=A.dealCard(S,tgt,up);if(c.up&&fct&&c.n===firstUpN){c.up=false;S.fu=(S.fu||1)-1}if(c.up&&!firstUpN)firstUpN=c.n;dealt++;resolveFaceUp(S,tgt,c);
        if(tgt.hmax<=tgt.dmg.length){destroyShip(S,tgt);break}}}
  }else if(!tShip&&total>0){
    tgt.hull-=total;if(tgt.hull<=0){tgt.hull=0;destroySq(S,tgt)}}
  ev(S,'damage',`${name(S,tgt)} sufre ${total} de daño${tShip&&a.tZone?' en '+a.tZone:''}`,{who:tgt.owner,total,tgt:tgt.id});A.hook(S,'attackDone',att,tgt,total,a);if(A.upAttackDone)A.upAttackDone(S,att,tgt,total,a);if(A.aceAfter)A.aceAfter(S,att,tgt,a,total);
  // contraataque / salvo
  const extra=[];
  if(!tShip&&(A.counterOf?A.counterOf(S,tgt):A.sdef(tgt).kw.counter)&&!a.counter&&!aShip){extra.push(['counter'])}
  if(a.salvo&&tShip&&!tgt.destroyed&&false){}
  S.atk=null;
  if(!aShip||true){ // counter: ataca al atacante con N dados azules
    const cn=(!tShip)&&!aShip&&!a.snipe&&!A.sdef(att).kw.ign?(A.counterOf?A.counterOf(S,tgt):A.sdef(tgt).kw.counter):0;
    if(cn&&!a.isCounter){const m=A.measure(S,tgt,null,att,null); /* RRG Counter X: ataque real (se puede modificar: swarm, Howlrunner…; el atacante puede gastar fichas de defensa/dodge), aunque el escuadrón con counter haya sido destruido */
      if(m.ok&&m.dband<=1){const ca=A.startAttack(S,tgt,null,{o:att,zone:null,m,pool:Array(cn).fill('b'),isCounter:true},false);ev(S,'attack',`${A.sdef(tgt).name} contraataca (${cn} dados)`,{who:tgt.owner})}}}
  if(a.salvo&&tShip&&!att.destroyed&&!a.isSalvo)A.salvoStart(S,tgt,att,a); // RRG Salvo: la nave defensora ataca (aunque haya sido destruida); el atacante original puede gastar fichas
  if(att.id&&aShip===false&&false){}
  A.afterAttack(S,att);
  return {ok:1,done:1,dealt,total}}
A.afterAttack=function(S,att){}
/* RRG "Defense Tokens → Salvo": ataque real tras el daño. Alcance y visión iguales; sin arcos; no se añaden dados; solo crítico estándar; el atacante original puede gastar fichas (salvo no). */
A.salvoStart=function(S,from,at,src){
  const atShip=A.isShip(at);if(at.destroyed)return;let pool=[];
  if(atShip){const z=A.def(from).zones.rear;pool=gather(z,(A.salvoBand?A.salvoBand(S,from,at,src):src.band)||1,false,false)}
  else{const d=A.def(from);pool=asPool(d,(A.salvoBand?A.salvoBand(S,from,at,src):src.band)||1)}
  if(!pool.length){ev(S,'attack',`${A.def(from).name}: la salva no reúne dados`,{who:from.owner});return}
  if(src.obstructed&&pool.length){let bi=0,bv=1e9;pool.forEach((c,i)=>{const v=dieEV(c,atShip);if(v<bv){bv=v;bi=i}});pool.splice(bi,1)}
  const atk={att:from.id,aZone:'rear',tgt:at.id,tZone:atShip?src.aZone:null,band:src.band,dband:src.dband,obstructed:src.obstructed,viaCmd:false,cc0:S.cc||0,fu0:S.fu||0,
    dice:pool.map(c=>rollDie(S,c)),step:'mod',locked:[],spent:{},conTouched:false,counter:false,vsShip:atShip,extraAdd:0,swarmUsed:false,adeptLeft:0,stdCrit:true,salvo:false,isSalvo:true,snipe:false,log:[]};
  S.atk=atk;ev(S,'attack',`${A.def(from).name} lanza una salva contra ${name(S,at)}: ${atk.dice.length} dado(s)`,{who:from.owner});
  // modificar: sin cambios; precisiones: bloquean las mejores fichas del atacante original
  const ic=icons(atk.dice);const prio=['evade','brace','scatter','redirect','contain'];
  const cand=(at.def||[]).map((t,i)=>[t,i]).filter(([t])=>t.st!=='gone'&&t.t!=='salvo').sort((x,y)=>prio.indexOf(x[0].t)-prio.indexOf(y[0].t)).slice(0,ic.A).map(x=>x[1]);
  return A.atkAction(S,{t:'lock',tokens:cand})};
A.salvoAttack=function(S,from,at,zone){ // ataque SALVO desde la zona trasera de 'from'
  const z=A.def(from).zones.rear;const dice=[];for(const c of ['r','b','k'])for(let i=0;i<z[c];i++)dice.push(rollDie(S,c));
  const af=S.cmdr&&S.cmdr[from.owner]==='anakinskywalker'&&S.ships.some(x=>x.owner===from.owner&&x.flag&&!x.destroyed);
  if(af&&dice.length){const c=['b','k','r'].find(c=>dice.some(d=>d.c===c));dice.push(rollDie(S,c));ev(S,'cmd','Anakin Skywalker: +1 dado a la salva',{who:from.owner})}
  const n=icons(dice).H+icons(dice).C;ev(S,'attack',`${A.def(from).name} lanza una salva: ${n} de daño`,{who:from.owner,total:n});
  if(n>0&&!at.destroyed)damageShip(S,at,zone,n,{});return n}

/* ---------- fase de comandos ---------- */
A.setDials=function(S,p,map){if(S.ask)return {err:'hay una decisión pendiente'}; // map: {shipId:[cmd,...]} añade al fondo hasta cmd value
  for(const s of S.ships.filter(x=>x.owner===p&&!x.destroyed)){
    const need=dialNeed(S,s)-s.dials.length;const given=map[s.id]||[];
    for(let i=0;i<need;i++)s.dials.push(given[i]||'nav')}
  S.cmdDone[p]=true;
  if(S.cmdDone[0]&&S.cmdDone[1]){S.phase='ship';S.turn=S.first;S.shipTurnCount=0;S.lastPass=-1;
    S.ships.forEach(s=>{s.activated=false});A.hook(S,'cmdEnd');ev(S,'sys',`Ronda ${S.round} — Fase de naves`);if(A.cmdShipStart)A.cmdShipStart(S);nextTurnIfNone(S)}
};
A.needsDials=(S,p)=>S.ships.filter(s=>s.owner===p&&!s.destroyed).map(s=>({ship:s,need:dialNeed(S,s)-s.dials.length})).filter(x=>x.need>0);

/* ---------- fase de naves ---------- */
const unact=(S,p)=>S.ships.filter(s=>s.owner===p&&!s.destroyed&&!s.activated&&!s.dials.faceUp);
A.unactivated=unact;A.nextTurnIfNone=nextTurnIfNone;
function nextTurnIfNone(S){ // si el jugador activo no tiene naves, pasa; si nadie, siguiente fase
  const a0=unact(S,0).length,a1=unact(S,1).length;
  if(a0+a1===0){return endShipPhase(S)}
  const blocked=p=>{const l=unact(S,p);return l.length>0&&l.every(x=>x.raddusR===S.round)&&!S.ships.some(x=>x.owner===p&&x.activated&&!x.destroyed)}; /* FAQ: si todas sus naves sin activar están impedidas (Raddus), pasa sin gastar ficha */
  if(unact(S,S.turn).length===0||(blocked(S.turn)&&unact(S,1-S.turn).length>0)){S.turn=1-S.turn;S.lastPass=-1}
}
function endShipPhase(S){S.phase='squadron';S.turn=S.first;S.sqAct=null;S.sqCount=0; /* RRG Squadron Activation: el deslizador solo se restablece en la Fase de Estado; un escuadrón activado con el comando Escuadrón en la Fase de Naves no se activa de nuevo en la Fase de Escuadrones */
  ev(S,'sys',`Ronda ${S.round} — Fase de escuadrones`);A.hook(S,'squadStart');if(A.aceSqStart)A.aceSqStart(S);skipSq(S)}
A.canPass=function(S,p){if(S.phase!=='ship'||S.turn!==p)return false;if(S.players[p].pass<1)return false;if(S.lastPass===p)return false;
  const mine=unact(S,p).length,theirs=unact(S,1-p).length;if(mine===0)return false;
  const activated=S.ships.filter(s=>s.owner===p&&s.activated).length;
  if(p===S.first)return activated>=1&&mine<theirs;return mine<=theirs}
A.passTurn=function(S,p){if(!A.canPass(S,p))return {err:'no se puede pasar'};S.players[p].pass--;S.lastPass=p;ev(S,'info',`${S.players[p].name} gasta una ficha de pase`,{who:p});S.turn=1-p;nextTurnIfNone(S);return {ok:1}};
A.activate=function(S,id){const s=A.byId(S,id);if(A.upActivate&&S.phase==='ship'&&!S.act&&s&&!s.activated&&!s.destroyed&&s.owner===S.turn&&!S.ask)A.upActivate(S,s);if(S.ask)return {err:'hay una decisión pendiente'};if(S.phase!=='ship'||S.act||s.owner!==S.turn||s.activated||s.destroyed)return {err:'no activable'};
  s.cu={};s.dupDial=false;s.yawAny=false;s.rev2=null;s.freeSp=(A.cmdIs(S,s.owner,'admiralozzel')?1:0)+(S.fc&&S.fc[s.owner]&&S.fc[s.owner].entrap?1:0);s.yawPlus=!!(S.fc&&S.fc[s.owner]&&S.fc[s.owner].evasive);s.shipAtks=0;s.zonesUsed=[];s.zoneTargets={};s.shipTargetAtks=0;s.demoPost=false;s.demoCap=(s.up||[]).some(u=>u.id==='demolisher')?1:0;s.revUsed=false;s.sqUsed=false;s.repUsed=false;s.navUsed=false;
  let dial=s.dials.shift();s.rev=dial;S.act={ship:s.id,step:'reveal',dialSpent:false,navDial:false};
  if(A.def(s).size==='huge'&&dial&&!faceup(s,'Life Support Failure')&&!(s.toks[dial]>0)){s.toks[dial]=1;A.tokOver(S,s,dial)}
  A.hook(S,'reveal',s);if(A.upReveal)A.upReveal(S,s);
  
  ev(S,'activate',`${A.def(s).name} se activa y revela ${cmdName(dial)}`,{who:s.owner,id:s.id,cmd:dial});return {ok:1}};
const CN={nav:'Navegar',sq:'Escuadrón',rep:'Reparar',con:'Concentrar fuego'};
function cmdName(c){return CN[c]||c}A.cmdName=cmdName;
// convertir dial en ficha
A.dialToToken=function(S){const s=A.byId(S,S.act.ship);if(S.act.step!=='reveal'||!s.rev)return {err:'paso'};
  const c=s.rev;s.revUsed=true;
  if(faceup(s,'Life Support Failure')){return {ok:1}}
  if(s.toks[c]>0){/* ya tiene: se descarta */}else{s.toks[c]=1;A.tokOver(S,s,c)}
  ev(S,'cmd',`${A.def(s).name} convierte el dial en ficha de ${cmdName(c)}`,{who:s.owner});return {ok:1}};
A.nextDial=function(S){const s=A.byId(S,S.act&&S.act.ship);if(!s||!s.rev2||!s.revUsed||S.act.step!=='reveal')return {err:'sin dial adicional'};s.rev=s.rev2;s.rev2=null;s.revUsed=false;ev(S,'cmd',`${A.def(s).name} usa su dial adicional: ${cmdName(s.rev)}`,{who:s.owner});return {ok:1}};
A.cmdSquadronPsq=function(S){const s=A.byId(S,S.act.ship);if(!s.psq||s.sqUsed)return {err:'no disponible'};s.psq=false;s.sqUsed=true;const n=(A.sqValue?A.sqValue(s):A.def(s).sq);S.cmdSq={ship:s.id,left:n,acted:[],cur:null};ev(S,'cmd',`${A.def(s).name} resuelve Escuadrón con Pursuant (${n} escuadrones)`,{who:s.owner});return {ok:1,n}};
A.startAttackPhase=function(S){S.act.step='attack';return {ok:1}};
// Escuadrón (comando)
A.cmdSquadron=function(S,useDial,useTok){const s=A.byId(S,S.act.ship);
  let n=0;if(useDial&&s.rev==='sq'&&!s.revUsed&&!s.dupDial){n=(A.sqValue?A.sqValue(s):A.def(s).sq);}else if(useTok&&s.toks.sq>0){n=1}
  if(!n||s.sqUsed)return {err:'no disponible'};
  let tokSp=false;if(useDial&&s.rev==='sq'&&!s.revUsed&&!s.dupDial){s.revUsed=true;if(useTok&&s.toks.sq>0){s.toks.sq--;n=(A.sqValue?A.sqValue(s):A.def(s).sq);tokSp=true}}else{s.toks.sq--;tokSp=true}
  if(tokSp&&A.hasUp&&A.hasUp(s,'liberty'))n++;
  if(tokSp&&G.RITRBT&&G.RITRBT.coordBonus)n+=G.RITRBT.coordBonus(S,s);
  s.sqUsed=true;S.cmdSq={ship:s.id,left:n,acted:[],cur:null};ev(S,'cmd',`${A.def(s).name} resuelve Escuadrón (${n} escuadrones)`,{who:s.owner});return {ok:1,n}};
const inCmdRange=(s,q)=>G.polyDist(A.basePoly(s),A.sqPoly(q))<=((s.up||[]).some(u=>u.id==='boostedcomms')||(s.mcLong&&G.RITRBT&&G.RITRBT.mcLong&&G.RITRBT.mcLong(s))?MM.RANGE[2]:MM.RANGE[1]);
// Relay X (RRG): si el escuadrón con relay está al alcance, hasta X de los escuadrones activados pueden estar a distancia 1-3 de él
function relayFor(S,c,s,q){for(const r of S.sqs){if(r.destroyed||r.owner!==s.owner)continue;const x=A.sdef(r).kw.relay||((r.key==='republicywingmatchstick'&&hasKw(S,q,'bomber'))?3:0);if(!x)continue;
  if(((c.relay||{})[r.id]||0)>=x)continue;if(!inCmdRange(s,r))continue;if(r!==q&&G.polyDist(A.sqPoly(r),A.sqPoly(q))>MM.DIST[2])continue;return r}
  for(const f of S.ships){if(f.destroyed||f===s||f.owner!==s.owner||!(f.up||[]).some(u=>u.id==='centicore'))continue;if(((c.relay||{})[f.id]||0)>=2)continue;if(G.polyDist(A.basePoly(f),A.sqPoly(q))>MM.RANGE[1])continue;return f}
  if(S.round>1&&!(A.sdef(q).kw||{}).adept)for(const f of S.ships){if(f.destroyed||f===s||f.owner!==s.owner||!(f.up||[]).some(u=>u.id==='triumphant'))continue;if(((c.relay||{})[f.id]||0)>=3)continue;if(G.polyDist(A.basePoly(f),A.sqPoly(q))>MM.RANGE[0])continue;return f}
  return null}
A.cmdSqCandidates=function(S){const c=S.cmdSq;if(!c)return [];const s=A.byId(S,c.ship);const out=[];
  for(const q of S.sqs){if(q.destroyed||c.acted.includes(q.id)||q.activated)continue;
    if(c.extra&&c.extra.includes(q.id)){out.push(q);continue}
    if(s&&q.owner===s.owner&&(inCmdRange(s,q)||relayFor(S,c,s,q)))out.push(q)}return out};
// Reparar
A.repairPoints=function(S,useDial,useTok){const s=A.byId(S,S.act.ship);let pts=0;
  if(useDial&&s.rev==='rep'&&!s.revUsed&&!s.dupDial)pts+=engValue(s);if(useTok&&s.toks.rep>0)pts+=Math.ceil(engValue(s)/2);
  if(s.engPen&&!s.engPenUsed&&pts>0)pts=Math.max(0,pts-1); /* RITR Low Supplies: 1 punto de ingeniería menos en el primer comando de ingeniería */
  if(G.RITRBT&&G.RITRBT.engBonus)pts+=G.RITRBT.engBonus(S,s,useDial,useTok,pts);
  if((s.up||[]).some(u=>u.id==='taskforceantilles'&&u.ex))pts=0; /* Task Force Antilles: agotada, no puedes gastar puntos de ingeniería */
  return pts};
A.repair=function(S,useDial,useTok){const s=A.byId(S,S.act.ship);if(s.repUsed)return {err:'ya resuelto'};
  const p=A.repairPoints(S,useDial,useTok);if(!p)return {err:'no disponible'};
  if(useDial&&s.rev==='rep'&&!s.revUsed&&!s.dupDial)s.revUsed=true;if(useTok&&s.toks.rep>0)s.toks.rep--;s.repUsed=true;if(s.engPen)s.engPenUsed=true;S.act.rep={left:p};if(G.RITRBT&&G.RITRBT.repInit)G.RITRBT.repInit(S,s,S.act.rep,useDial&&s.rev==='rep');ev(S,'cmd',`${A.def(s).name} resuelve Reparar (${p} puntos)`,{who:s.owner});return {ok:1,points:p}};
A.repairSpend=function(S,kind,arg){const s=A.byId(S,S.act.ship);const r=S.act.rep;if(!r)return {err:'sin reparar'};const d0=A.def(s);const aux=(s.up||[]).some(u=>u.id==='auxiliaryshieldsteam');
  // Auxiliary Shields Team (errata): máximo +1 en zonas izquierda/derecha al recuperar o mover escudos (tope 4)
  const d=aux?Object.assign({},d0,{zones:Object.fromEntries(Object.entries(d0.zones).map(([k,z])=>[k,(k==='left'||k==='right')?Object.assign({},z,{sh:Math.min(4,z.sh+1)}):z]))}):d0;
  if(kind==='move'){const fm=(r.freeMove|0)>0;if(!fm&&r.left<1)return {err:'puntos'};const {from,to}=arg;if(from===to||s.shields[from]<1||s.shields[to]>=d.zones[to].sh)return {err:'inválido'};
    if(faceup(s,'Capacitor Failure')&&s.shields[to]===0)return {err:'Capacitor Failure'};s.shields[from]--;s.shields[to]++;if(fm)r.freeMove--;else r.left-=1;return {ok:1}}
  if(kind==='shield'){if(r.left<2)return {err:'puntos'};const z=arg.zone;if(s.up&&s.up.some(u=>u.id==='aspiration')&&Object.keys(d0.zones).some(k=>s.shields[k]>d0.zones[k].sh))return {err:'Aspiration: no puedes recuperar escudos mientras una zona supere su máximo'};if(s.shields[z]>=d.zones[z].sh)return {err:'máximo'};if(faceup(s,'Capacitor Failure')&&s.shields[z]===0)return {err:'Capacitor Failure'};s.shields[z]++;r.left-=2;if(r.me3)r.freeMove=(r.freeMove|0)+1;return {ok:1}}
  if(kind==='hull'){if(!s.dmg.length)return {err:'inválido'};const i=Math.min(arg.idx|0,s.dmg.length-1);let cost=3-(r.bdr&&!s.dmg[i].up?1:0);if(r.meHull&&!r.meHullUsed)cost=Math.min(cost,2);if(r.left<cost)return {err:'inválido'};if(r.meHull&&!r.meHullUsed)r.meHullUsed=1;const c=s.dmg.splice(i,1)[0];S.discard.push({n:c.n,t:c.t});r.left-=cost;return {ok:1}}
  if(kind==='done'){S.act.rep=null;return {ok:1}}return {err:'kind'}};

/* ---------- movimiento ---------- */
A.maxSpeed=s=>Math.max(...Object.keys(A.def(s).speed).map(Number));
A.yawList=function(s,speed,boost){ // boost: índice de articulación +1 (nav dial)
  if(speed<=0)return [];const base=(A.def(s).speed[speed]||[]).slice();
  if(!A._xm&&faceup(s,'Thrust Control Malfunction')){ /* FAQ: solo afecta a maniobras a la velocidad actual del dial (no a maniobras extra) */for(let i=base.length-1;i>=0;i--)if(base[i]>0){base[i]--;break}}
  if(boost!=null&&boost>=0&&boost<base.length)base[boost]=Math.min(2,base[boost]+1);if(s.yawPlus&&base.length){const i2=(s.yawAny&&s.b2!=null&&s.b2>=0&&s.b2<base.length)?s.b2:base.length-1;base[i2]=Math.min(2,base[i2]+1)}return base};
A.maneuverOptions=function(s,navDial,navTok){ // velocidades posibles
  const sp=s.speed;const set=new Set([sp]);const ms=A.maxSpeed(s);
  const n=(navDial?1:0)+(navTok?1:0)+(s.freeSp?1:0)+(navTok&&!navDial&&s.madTok?1:0);for(let k=1;k<=n;k++){if(sp+k<=ms)set.add(sp+k);if(sp-k>=0)set.add(sp-k)}
  return [...set].filter(v=>v===0||A.def(s).speed[v]).sort((a,b)=>a-b)};
/* Herramienta de maniobra (RRG «Ship Movement», pp.17 y 8-9). Modelo rígido: las guías del primer segmento se insertan en las muescas de UN lado
   del frente de la base; la nave se desliza y se coloca con sus muescas sobre las guías de la articulación de su velocidad, así que su posición
   respecto a esas guías no cambia (la posición final depende del lado elegido). Medidas del mod de TTS (Valadian): paso de segmento 2,6265" = 66,71 mm,
   guías a 0,78" del frente de la base y a (semianchura + 0,32") del eje. Nave enorme: las guías van en la base trasera (su frente = el centro). */
A.TOOL={BACK:19.81,LAT:8.13,HT:7.5,ZB:8.13,ZF:64.3};
A.guidePt=function(s,side){const d=G.shipDims(A.def(s)),F=G.fwd(s.a),R=G.rgt(s.a),e=d.mo-A.TOOL.BACK,l=(side<0?-1:1)*(d.w/2+A.TOOL.LAT);return [s.x+F[0]*e+R[0]*l,s.y+F[1]*e+R[1]*l]};
A.toolChain=function(s,speed,clicks,side){side=side<0?-1:1;const d=G.shipDims(A.def(s));let p=A.guidePt(s,side),h=s.a;const fr=[{x:p[0],y:p[1],h}];
  for(let i=0;i<speed;i++){p=[p[0]+Math.sin(h)*MM.SEG,p[1]-Math.cos(h)*MM.SEG];h+=(clicks[i]||0)*MM.CLICK;fr.push({x:p[0],y:p[1],h})}
  const F=G.fwd(h),R=G.rgt(h),e=d.mo-A.TOOL.BACK,l=side*(d.w/2+A.TOOL.LAT);
  return {x:p[0]-F[0]*e-R[0]*l,y:p[1]-F[1]*e-R[1]*l,a:h,frames:fr,side}};
A.poseAfter=function(s,speed,clicks,side){if(!(speed>0))return {x:s.x,y:s.y,a:s.a};const c=A.toolChain(s,speed,clicks||[],side||1);return {x:c.x,y:c.y,a:c.a}};
A.path=function(s,speed,clicks,side){return A.toolChain(s,speed,clicks||[],side||1).frames.map(f=>[f.x,f.y])};
/* ¿la nave, en su posición final, solapa la herramienta? (RRG: solapar la herramienta obliga a usar el otro lado) */
A.toolOverlap=function(s,speed,clicks,side){if(!(speed>0))return false;const c=A.toolChain(s,speed,clicks||[],side);const poly=G.basePoly({x:c.x,y:c.y,a:c.a},A.def(s));
  const T=A.TOOL;for(const f of c.frames){const F=G.fwd(f.h),R=G.rgt(f.h);const q=(lx,ly)=>[f.x+R[0]*lx+F[0]*ly,f.y+R[1]*lx+F[1]*ly];
    if(G.satOverlap(poly,[q(-T.HT,-T.ZB),q(T.HT,-T.ZB),q(T.HT,T.ZF),q(-T.HT,T.ZF)]))return true}return false};
/* lados legales de la herramienta para un rumbo; la nave enorme no puede hacer un rumbo que solape por ambos lados */
A.legalSides=function(s,speed,clicks){if(!(speed>0))return [1,-1];const ok=[1,-1].filter(sd=>!A.toolOverlap(s,speed,clicks,sd));return ok.length||!G.shipDims(A.def(s)).huge?(ok.length?ok:[1,-1]):[]};
A.sidesDiffer=function(s,speed,clicks){return speed>0&&(clicks||[]).slice(0,speed).some(c=>c)};
A.validateCourse=function(s,speed,clicks,boost){const y=A.yawList(s,speed,boost);if(speed!==0&&!A.def(s).speed[speed])return false;
  for(let i=0;i<speed;i++)if(Math.abs(clicks[i]||0)>y[i])return false;
  if(speed>0&&G.shipDims(A.def(s)).huge&&!A.legalSides(s,speed,clicks).length)return false; /* RRG p.8: rumbo que solapa la herramienta por ambos lados = maniobra ilegal */
  return true};
// ejecutar maniobra. opts: {speed, clicks, navDial, navTok, boost}
A.maneuver=function(S,opts){const s=A.byId(S,S.act.ship);s.b2=opts&&opts.boost2!=null?opts.boost2:null;if(S.act.step==='done')return {err:'ya movida'};
  let navD=opts.navDial&&s.rev==='nav'&&!s.revUsed&&!s.dupDial,navT=opts.navTok&&s.toks.nav>0;
  const allowed=A.maneuverOptions(s,navD,navT);let speed=opts.speed;if(!allowed.includes(speed))return {err:'velocidad no permitida'};
  const tsB=!navD&&navT&&opts.boost!=null&&A.tsNavOK&&A.tsNavOK(s);const ntBoost=tsB||(!navD&&navT&&opts.boost!=null&&A.hasUp&&A.hasUp(s,'navteam')&&speed===s.speed);
  const boost=(navD||ntBoost)?opts.boost:null;const clicks=(opts.clicks||[]).slice(0,speed);
  if(!A.validateCourse(s,speed,clicks,boost))return {err:'rumbo inválido'};
  if(navD||navT){if(navD)s.revUsed=true;if(navT)s.toks.nav--;ev(S,'cmd',`${A.def(s).name} resuelve Navegar`,{who:s.owner});if(tsB&&A.tsNavUse)A.tsNavUse(S,s)}
  if(speed!==s.speed&&faceup(s,'Thruster Fissure')){A.damageSimple(S,s,1)}
  const sides=A.legalSides(s,speed,clicks);const side=sides.includes(opts.side)?opts.side:sides[0]||1;
  const from={x:s.x,y:s.y,a:s.a};s.speed=speed;
  // solapamiento con naves → reducir velocidad
  let sp=speed,pose,overlapShip=null,ovFirst=null;
  for(;sp>=0;sp--){pose=A.poseAfter(s,sp,clicks,side);const old={x:s.x,y:s.y,a:s.a};s.x=pose.x;s.y=pose.y;s.a=pose.a;
    const poly=A.basePoly(s);overlapShip=null;let best=1e9;
    for(const o of S.ships){if(o===s||o.destroyed)continue;if(G.satOverlap(poly,A.basePoly(o))){const dd=V.dist([o.x,o.y],[s.x,s.y]);if(dd<best){best=dd;overlapShip=o}}}
    if(overlapShip&&!ovFirst)ovFirst=overlapShip; /* RRG: la carta de daño se reparte aunque la velocidad reducida ya no solape (la nave más cercana que solapó) */
    if(!overlapShip||sp===0)break;s.x=old.x;s.y=old.y;s.a=old.a}
  if(!overlapShip&&ovFirst)overlapShip=ovFirst;
  s.moved=true;
  const hist={from,to:{x:s.x,y:s.y,a:s.a},speed:sp,clicks,side};S.lastMove=hist;
  ev(S,'move',`${A.def(s).name} se mueve a velocidad ${sp}${clicks.some(c=>c)?' (guiñada '+clicks.slice(0,sp).join('/')+')':''}`,{who:s.owner,id:s.id,from,to:hist.to});
  const poly=A.basePoly(s);
  // escuadrones solapados
  const ds=A.def(s);
  {const ov=S.sqs.filter(q=>!q.destroyed&&G.satOverlap(poly,A.sqPoly(q)));
   if(ov.length&&A.sqPlaceAsk&&A.isHuman&&A.isHuman(S,1-s.owner)){ /* RRG Solapar: el jugador que NO mueve la nave coloca los escuadrones tocándola */
     ov.forEach(q=>{q.x=-9999;q.y=-9999});S.sqPend=ov.map(q=>q.id);A.sqPlaceAsk(S,s)}
   else ov.forEach(q=>relocateSq(S,q,s))}
  let overlappedObs=[];
  if(overlapShip&&(s.up||[]).some(u=>u.id==='admiralmontferrat')){s.up=s.up.filter(u=>u.id!=='admiralmontferrat');ev(S,s.owner,`${A.def(s).name}: Admiral Montferrat se descarta (solapaste una nave)`)}
  if(overlapShip){const garel=(s.up||[]).some(u=>u.id==='garelshonor')&&overlapShip.owner!==s.owner;const rk={small:1,medium:2,large:3,huge:4};const hb=(a,b)=>(a.up||[]).some(u=>u.id==='hardenedbulkheads')&&A.def(a).size==='large'&&(rk[A.def(b).size]||0)<3;const ecl=(overlapShip.up||[]).some(u=>u.id==='eclipse')&&overlapShip.owner!==s.owner;const fl1=!!A.def(s).flot,fl2=!!A.def(overlapShip).flot;const c1=(hb(s,overlapShip)||(fl2&&!fl1))?null:A.dealCard(S,s,ecl);if(ecl&&c1)resolveFaceUp(S,s,c1);const c2=(hb(overlapShip,s)||(fl1&&!fl2))?null:A.dealCard(S,overlapShip,garel);if(garel&&c2)resolveFaceUp(S,overlapShip,c2);if((overlapShip.up||[]).some(u=>u.id==='amity')&&overlapShip.owner!==s.owner){A.dealCard(S,s,false);A.dealCard(S,overlapShip,false);ev(S,'damage',`${A.def(overlapShip).name}: Amity reparte 1 carta de daño bocabajo adicional a ambas naves`,{who:overlapShip.owner})}ev(S,'damage',`${ds.name} choca con ${A.def(overlapShip).name}: ambas reciben una carta de daño`,{who:s.owner});
    for(const c of s.dmg.filter(c=>c.up&&c.n==='Damaged Controls'))A.dealCard(S,s,false); /* FAQ: Damaged Controls también al solapar una nave */
    if(s.dmg.length>=s.hmax)destroyShip(S,s);if(overlapShip.dmg.length>=overlapShip.hmax)destroyShip(S,overlapShip)}
  let chartUsed=(s.up||[]).some(u=>u.id==='jainaslight'); // Jaina's Light: ignora los efectos de obstáculos solapados
  {const ch=chartUsed?null:(s.up||[]).find(u=>u.id==='chartofficer');
   if(ch&&!s.destroyed&&S.obstacles.some(o=>G.satOverlap(poly,o.poly)&&!A.hook(S,'noEffect',s,o)&&['asteroid','debris','purrgil','exogorth'].includes(o.type))){
    s.up=s.up.filter(u=>u!==ch);chartUsed=true;ev(S,'damage',`${ds.name}: Chart Officer se descarta e ignora los efectos de los obstáculos solapados`,{who:s.owner})}}
  if(!s.destroyed){
    for(const o of S.obstacles){if(G.satOverlap(poly,o.poly)){overlappedObs.push(o);if(chartUsed)continue;if(A.hook(S,'noEffect',s,o)){A.hook(S,'overlap',s,o);continue}
      if(o.type==='asteroid'){const c=A.dealCard(S,s,true);resolveFaceUp(S,s,c);ev(S,'damage',`${ds.name} atraviesa un campo de asteroides: carta de daño boca arriba (${c.n})`,{who:s.owner})}
      else if(o.type==='debris'){A.zoneDamage(S,s,2,'atraviesa escombros');ev(S,'damage',`${ds.name} atraviesa escombros: 2 de daño en una zona a elección de su dueño`,{who:s.owner})}
      else if(o.type==='purrgil'){const n=(A._xm&&A._xmDial!=null?A._xmDial:(speed||s.speed||0));const best=znOf(s).slice().sort((a,b)=>s.shields[b]-s.shields[a])[0];if(n>0)A.zoneDamage(S,s,n,'choca con un purrgil');ev(S,'damage',`${ds.name} choca con un purrgil: ${n} de daño`,{who:s.owner})}
      else if(o.type==='exogorth'){A.damageSimple(S,s,1);ev(S,'damage',`${ds.name} choca con un exogorth: 1 de daño`,{who:s.owner})}
      else if(o.type==='station'){if(s.dmg.length)A.stationDiscard(S,s)}
      for(const c of s.dmg.filter(c=>c.up&&c.n==='Damaged Controls'))if(!s.destroyed)A.dealCard(S,s,false);
      A.hook(S,'overlap',s,o);if(s.dmg.length>=s.hmax)destroyShip(S,s)}}}
  if(!s.destroyed&&faceup(s,'Ruptured Engine')&&speed>1)A.damageSimple(S,s,1);
  // fuera del tablero
  if(!s.destroyed&&poly.some(p=>p[0]<0||p[1]<0||p[0]>MM.W||p[1]>MM.H)){ev(S,'destroy',`${ds.name} abandona el área de juego`,{who:s.owner});destroyShip(S,s)}
  S.act.step='done';if(!s.destroyed&&s.demoCap&&!s.demoPost){s.demoPost=true;s.demoCap=2;S.act.step='attack';ev(S,'info','Demolisher: puede realizar 1 ataque tras su maniobra',{who:s.owner})}
  if(!s.destroyed){A.hook(S,'afterMove',s);if(A.aceShipMoved)A.aceShipMoved(S,s);if(A.minesCheck)A.minesCheck(S,s)}return {ok:1,speed:sp}};
A.damageShipZone=function(S,s,z,n){return damageShip(S,s,z,n,{})};
A.damageSimple=function(S,s,n){A.zoneDamage(S,s,n,'daño sin zona especificada')};
function relocateSq(S,q,ship){ // el rival coloca los escuadrones tocando la nave (aprox. automática: el punto válido más cercano que toca la base)
  const poly=A.basePoly(ship);
  const dseg=(p,a,b)=>{const vx=b[0]-a[0],vy=b[1]-a[1];let t=((p[0]-a[0])*vx+(p[1]-a[1])*vy)/(vx*vx+vy*vy||1);t=Math.max(0,Math.min(1,t));return Math.hypot(p[0]-a[0]-t*vx,p[1]-a[1]-t*vy)};
  const dpoly=p=>{let m=1e9;for(let i=0;i<poly.length;i++)m=Math.min(m,dseg(p,poly[i],poly[(i+1)%poly.length]));return m};
  let best=null,bd=1e9;const c=[ship.x,ship.y];const d=G.shipDims(A.def(ship));const Rm=Math.hypot(d.w,d.l)/2+MM.SQ_R+4;
  for(let i=0;i<180;i++){const ang=i/180*6.2832;const ux=Math.cos(ang),uy=Math.sin(ang);
    for(let r=Rm;r>0;r-=2){const p=[c[0]+ux*r,c[1]+uy*r];if(dpoly(p)>MM.SQ_R+1.5)continue;
      if(p[0]<MM.SQ_R||p[1]<MM.SQ_R||p[0]>MM.W-MM.SQ_R||p[1]>MM.H-MM.SQ_R)break;
      if(sqBlocked(S,q,p[0],p[1],ship))break;const dd=V.dist(p,[q.x,q.y]);if(dd<bd){bd=dd;best=p}break}}
  if(best){q.x=best[0];q.y=best[1]}else destroySq(S,q)}
A.relocateSq=relocateSq;
function sqBlocked(S,q,x,y,ignoreShip){const poly=G.circlePoly(x,y,MM.SQ_R);
  for(const s of S.ships)if(!s.destroyed&&s!==ignoreShip&&G.satOverlap(poly,A.basePoly(s)))return true;
  if(ignoreShip&&G.satOverlap(poly,A.basePoly(ignoreShip)))return true;
  for(const o of S.sqs)if(!o.destroyed&&o!==q&&V.dist([o.x,o.y],[x,y])<2*MM.SQ_R-0.5)return true;return false}
A.sqBlocked=sqBlocked;
A.endActivation=function(S){const s=A.byId(S,S.act.ship);
  if(S.cmdSq||S.act.rep)return {err:'termina el comando primero'};
  s.activated=true;s.revFaceUp=s.rev;s.rev=null;S.act=null;S.atk=null;
  // la ficha de comando del dial no gastado se descarta (el dial ya salió)
  S.turn=1-S.turn;S.lastPass=-1;nextTurnIfNone(S);return {ok:1}};
A.skipAttacks=function(S){if(S.act){const s=A.byId(S,S.act.ship);S.act.step=(s&&s.demoPost)?'done':'move'}return {ok:1}};

/* ---------- fase de escuadrones ---------- */
function skipSq(S){ // pasa turno si no quedan
  const left=p=>S.sqs.filter(q=>q.owner===p&&!q.destroyed&&!q.activated).length;
  if(left(0)+left(1)===0){if(A.sqPhaseEnd)A.sqPhaseEnd(S);return endRound(S)}
  if(left(S.turn)===0){S.turn=1-S.turn;S.sqCount=0}}
A.sqActivate=function(S,id){const q=A.byId(S,id);if(S.phase!=='squadron'||S.sqAct||q.owner!==S.turn||q.activated||q.destroyed)return {err:'no activable'};
  S.sqAct={id,moved:false,attacked:false,byCmd:false,rogue:!!A.sdef(q).kw.rogue};q.activated=true;ev(S,'activate',`${A.sdef(q).name} se activa`,{who:q.owner,id});if(A.aceActivate)A.aceActivate(S,q);return {ok:1}};
A.sqActivateCmd=function(S,id){const q=A.byId(S,id);const c=S.cmdSq;if(!c||c.cur||c.left<1||q.destroyed||q.activated)return {err:'no'};
  if(c.extra&&c.extra.includes(id)){c.extra.splice(c.extra.indexOf(id),1)}else{const s=A.byId(S,c.ship);if(s&&!inCmdRange(s,q)){const rl=relayFor(S,c,s,q);if(!rl)return {err:'fuera de alcance'};c.relay=c.relay||{};c.relay[rl.id]=(c.relay[rl.id]||0)+1}}
  c.cur=id;c.left--;c.acted.push(id);q.activated=true;S.sqAct={id,moved:false,attacked:false,byCmd:true,rogue:false};
  {const cs=A.byId(S,c.ship);if(cs&&(cs.up||[]).some(u=>u.id==='admiralchiraneau'))S.sqAct.mvEng=true} // Admiral Chiraneau: pueden moverse aun trabados (velocidad 2)
  ev(S,'activate',`${A.sdef(q).name} se activa (comando Escuadrón)`,{who:q.owner,id});return {ok:1}};
A.sqMove=function(S,x,y){const a=S.sqAct;if(!a)return {err:'sin activación'};const q=A.byId(S,a.id);
  if(a.moved||(a.attacked&&!(a.byCmd||a.rogue)))return {err:'ya actuó'};if(!A.canSqMove(S,q))return {err:'trabado'};
  let sp=Math.min(5,A.sdef(q).sp+(a.byCmd&&S.fc&&S.fc[q.owner]&&S.fc[q.owner].allfighters?1:0)+(A.sqSpeedMod?A.sqSpeedMod(S,q,a):0));if(a.mvEng&&engaged(S,q).length&&!a.ign)sp=2;const d=V.dist([q.x,q.y],[x,y]);if(d>MM.DIST[sp-1]+1e-6)return {err:'demasiado lejos'};
  if(x<MM.SQ_R||y<MM.SQ_R||x>MM.W-MM.SQ_R||y>MM.H-MM.SQ_R)return {err:'fuera'};if(sqBlocked(S,q,x,y))return {err:'solapa'};
  const from=[q.x,q.y];q.x=x;q.y=y;a.moved=true;ev(S,'move',`${A.sdef(q).name} se mueve`,{who:q.owner,id:q.id,from:{x:from[0],y:from[1]},to:{x:x,y:y}});
  // obstáculos: los escuadrones no sufren; estación recupera 1
  for(const o of S.obstacles)if(o.type==='station'&&!A.hook(S,'noEffect',q,o)&&G.satOverlap(A.sqPoly(q),o.poly))q.hull=Math.min(A.sdef(q).hull,q.hull+1);
  for(const o of S.obstacles)if(o.type==='purrgil'&&!q.destroyed&&!A.hook(S,'noEffect',q,o)&&G.satOverlap(A.sqPoly(q),o.poly)){q.hull--;ev(S,'damage',`${A.sdef(q).name} choca con un purrgil: 1 de daño`,{who:q.owner,total:1,tgt:q.id});if(q.hull<=0){q.hull=0;A.destroySq(S,q);break}} /* RRG Purrgil: un escuadrón que lo solapa sufre 1 de daño */
  if(A.aceMoved)A.aceMoved(S,q);
  return {ok:1}};
A.sqCanAttack=function(S){const a=S.sqAct;if(!a)return false;const q=A.byId(S,a.id);if(a.attacked)return false;if(a.moved&&!(a.byCmd||a.rogue))return false;return true};
A.sqAttackTargets=function(S){const a=S.sqAct;if(!a||!A.sqCanAttack(S))return [];const q=A.byId(S,a.id);return A.legalTargets(S,q,null,a.byCmd)};
A.sqEnd=function(S){const a=S.sqAct;if(!a)return {err:'nada'};if(S.atk)return {err:'ataque en curso'};
  if(A.aceEnd)A.aceEnd(S,A.byId(S,a.id));
  S.sqAct=null;if(S.cmdSq&&S.cmdSq.cur){S.cmdSq.cur=null;return {ok:1,cmd:true}}
  S.sqCount=(S.sqCount||0)+1;
  const left=p=>S.sqs.filter(q=>q.owner===p&&!q.destroyed&&!q.activated).length;
  if(S.sqCount>=2+(A.sqExtra?A.sqExtra(S):0)||left(S.turn)===0){S.turn=1-S.turn;S.sqCount=0}
  skipSq(S);return {ok:1}};
A.sqPass=function(S,force){if(S.sqAct)return {err:'activo'};if(!force&&S.sqs.some(q=>q.owner===S.turn&&!q.destroyed&&!q.activated&&!q.reserve))return {err:'RRG Fase de Escuadrones: solo se pasa si no quedan escuadrones sin activar (un escuadrón activado puede terminar sin mover ni atacar)'};S.turn=1-S.turn;S.sqCount=0;skipSq(S);return {ok:1}};
A.endCmdSq=function(S){if(S.sqAct&&S.cmdSq&&S.cmdSq.cur)return {err:'termina el escuadrón actual'};S.cmdSq=null;return {ok:1}};

/* ---------- estado y fin ---------- */
function endRound(S){A.hook(S,'endRound');if(A.cmdEndRound)A.cmdEndRound(S);if(A.upEndRound)A.upEndRound(S);
  // fase de estado
  if(A.rieekanEnd)A.rieekanEnd(S);
  for(const s of S.ships){if(s.destroyed)continue;if(!faceup(s,'Compartment Fire'))s.def.forEach(t=>{if(t.st==='exh')t.st='ready'});s.dials=s.dials;}
  for(const q of S.sqs){if(!q.destroyed&&q.def)q.def.forEach(t=>{if(t.st==='exh')t.st='ready'})}
  for(const q of S.sqs)q.activated=false;
  if(S.endPending){return endGame(S)}
  if(S.round>=(S.camp&&S.camp.pv==='evac'?7:6)&&!S.unlimited){return endGame(S)}
  if(S.unlimited){S.first=1-S.first;ev(S,'sys','Rondas ilimitadas: la iniciativa pasa al oponente')}
  S.round++;S.phase='command';S.cmdDone=[false,false];S.turn=S.first;S.ships.forEach(s=>{s.conUsedRound=0});
  ev(S,'sys',`Comienza la ronda ${S.round} — Fase de comandos`);if(A.cmdRoundBegin)A.cmdRoundBegin(S)}
function checkEnd(S){const a0=S.ships.some(s=>s.owner===0&&!s.destroyed),a1=S.ships.some(s=>s.owner===1&&!s.destroyed); /* RRG (Set Aside + FAQ «Set-aside ships»): si todas las naves en el área de juego están destruidas el jugador es derrotado aunque tenga naves apartadas; estas cuentan como destruidas (en torneo, al final de la ronda) */
  if(!a0||!a1){if(S.camp&&S.camp.piv){S.endPending=1;return} /* RITR p.25: en las batallas decisivas la partida termina al final de la ronda en curso */ endGame(S)}}
A.score=function(S){const sc=[0,0];const D0=A.od(S);
  for(const s of S.ships)if(s.destroyed&&!s.aside)sc[1-s.owner]+=A.def(s).pts+A.upPts(s)+(s.flag&&S.cmdr&&S.cmdr[s.owner]?G.CMD[S.cmdr[s.owner]].pts:0);
  for(const s of S.ships)if(!s.destroyed&&A.def(s).size==='huge'&&s.dmg.length>=Math.ceil(s.hmax/2))sc[1-s.owner]+=Math.ceil((A.def(s).pts+A.upPts(s)+(s.flag&&S.cmdr&&S.cmdr[s.owner]?G.CMD[S.cmdr[s.owner]].pts:0))/2); /* RRG Huge Ship › Scoring: la mitad del coste TOTAL de la nave (incluye mejoras y comandante, igual que al destruirla) */
  for(const q of S.sqs)if(q.destroyed&&!q.reserve)sc[1-q.owner]+=A.sdef(q).pts;
  if(S.camp&&S.camp.evt)for(const p of [0,1])sc[p]+=S.camp.evt[p]*10;
  if(D0){for(const p of [0,1])sc[p]+=S.obj.vt[p]*(D0.val||0);if(D0.score)D0.score(S,sc)}return sc};
function endGame(S){if(S.phase==='over')return;A.hook(S,'endGame');S.phase='over';S.scores=A.score(S);if(A.setAsideScore)A.setAsideScore(S,S.scores);
  const a0=S.ships.some(s=>s.owner===0&&!s.destroyed),a1=S.ships.some(s=>s.owner===1&&!s.destroyed);
  let w;if(a0&&!a1)w=0;else if(a1&&!a0)w=1;else w=S.scores[0]>S.scores[1]?0:S.scores[1]>S.scores[0]?1:1-S.first;
  if(!a0&&!a1)w=S.scores[0]>S.scores[1]?0:S.scores[1]>S.scores[0]?1:1-S.first;
  S.winner=w;ev(S,'sys',`Fin de la partida: ${S.players[w].name} gana (${S.scores[0]} – ${S.scores[1]})`)}
A.rollDie=rollDie;A.icons=icons;A.resolveFaceUp=resolveFaceUp;
A.clone=function(S){const c=JSON.parse(JSON.stringify(S,(k,v)=>k==='rng'||k==='rn'?undefined:v));c.rng=mulberry(Math.floor(S.rn()*4294967296));c.rn=c.rng;return c};
/* Instantánea EXACTA (incluye la posición del generador aleatorio): sirve para deshacer sin alterar el azar */
A.snap=function(S){return JSON.stringify(S,(k,v)=>k==='rng'||k==='rn'||k==='events'?undefined:v).slice(0,-1)+',"__rng":'+(S.rng&&S.rng.st?S.rng.st():0)+'}'};
A.rngPos=function(S){return S.rng&&S.rng.st?S.rng.st():0};
A.unsnap=function(str){const c=JSON.parse(str);const r=c.__rng;delete c.__rng;c.rng=mulberry(r);c.rn=c.rng;c.events=[];MM.setWide(!!c.wide);if(c.short)MM.setShort(true);return c};
A.revive=function(S){const c=JSON.parse(JSON.stringify(S));let sd=((c.seed||1)+c.log.length*7919)>>>0;c.rng=mulberry(sd);c.rn=c.rng;c.events=[];MM.setWide(!!c.wide);if(c.short)MM.setShort(true);return c};
G.Armada=A;
})(typeof globalThis!=='undefined'?globalThis:window);

