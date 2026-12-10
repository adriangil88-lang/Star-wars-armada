/* Mejoras (cartas del mod con imagen). type: defret=retrofit defensivo, exp=retrofit experimental, fcmd=mando de flota, fsup=apoyo de flota. impl: efecto implementado. */
(function(G){
const L=[
 ['advancedprojectors',"Advanced Projectors",'defret',6,"Al resolver la ficha de redirigir puedes elegir más de 1 zona (incluso no adyacente)."],
 ['clusterbombs',"Cluster Bombs",'defret',5,"Tras un ataque de un escuadrón contra ti (aunque seas destruido) puedes descartarla: tira 4 dados azules; el escuadrón sufre 1 daño por cada ✸ o ✹."],
 ['earlywarningsystem',"Early Warning System",'defret',7,"Al inicio de la fase de naves marca una zona con una ficha de chaff: hasta final de ronda los ataques contra esa zona están obstruidos."],
 ['electroniccountermeasures',"Electronic Countermeasures",'defret',7,"Al defender puedes agotarla para gastar 1 ficha de defensa que tu oponente haya designado con un resultado de precisión."],
 ['reactivegunnery',"Reactive Gunnery",'defret',4,"Al defender puedes agotarla y gastar una ficha de defensa preparada para resolver el efecto de Salvo en lugar del de esa ficha (no más de una vez por ataque)."],
 ['redundantshields',"Redundant Shields",'defret',8,"Modificación. Al inicio de cada fase de estado puedes recuperar 1 escudo."],
 ['reinforcedblastdoors',"Reinforced Blast Doors",'defret',5,"Al inicio de la fase de naves puedes descartarla para descartar hasta 3 de tus cartas de daño boca abajo."],
 ['thermalshields',"Thermal Shields",'defret',5,"Nave mediana o grande. Al defender, tras reunir dados, gasta una ficha: quita la mitad de los dados (redondeo abajo)."],
 ['gravshiftreroute',"Grav Shift Reroute",'exp',2,"Antes de desplegar coloca una ficha de cambio gravitatorio; después puedes mover los obstáculos cercanos."],
 ['targetingscrambler',"Targeting Scrambler",'exp',5,"Nave amiga a distancia 1–3 que se defiende a corto alcance: puedes agotarla para que el atacante relance hasta 4 dados."],
 ['g8experimentalprojector',"G-8 Experimental Projector",'exp',8,"Antes de que una nave enemiga a distancia 1–5 determine su rumbo puedes agotarla para reducir temporalmente su velocidad en 1."],
 ['g7xgravwellprojector',"G7-X Grav Well Projector",'exp',2,"Antes de desplegar coloca una ficha de pozo gravitatorio; las naves desplegadas a distancia 1–3 deben tener velocidad 0."],
 ['takeevasiveaction',"Take Evasive Action!",'fcmd',6,"Al inicio de la fase de naves: descártala o gasta una ficha; hasta final de ronda, cada nave amiga puede aumentar en 1 el último valor de guiñada."],
 ['mercymission',"Mercy Mission",'fcmd',0,"Antes de desplegar, desequipa esta carta y elige 1 nave pequeña amiga que no sea tu insignia; equípala a esa nave (aunque no tenga el icono en su barra de mejoras). Al final de la partida, si estás dentro de la zona de despliegue enemiga, tu puntuación aumenta en 40 puntos; si fuiste destruida, el valor de flota del enemigo aumenta en 20."],
 ['hotlanding',"Hot Landing",'fcmd',3,"Al inicio de la Fase de Escuadrones, los escuadrones amigos con ADEPT ganan GRIT hasta el final de la fase. Cuando un escuadrón amigo con ADEPT es destruido, puedes elegir 1 nave enemiga a distancia 1–2 de ese escuadrón; esa nave gana 1 ficha de asalto a tu elección."],
 ['jedihostage',"Jedi Hostage",'fcmd',3,"Cuando una nave enemiga te declara objetivo de un ataque que no sea Salvo, si esta carta está preparada, el atacante gana una ficha de asalto de su elección, si puede. Cuando una nave enemiga a alcance cercano revela un comando, puede descartar un dial para agotar esta carta. Al defender, si esta carta está agotada, no puedes gastar más de 1 ficha de defensa."],
 ['shieldstomaximum',"Shields to Maximum!",'fcmd',6,"Al inicio de la fase de naves: descártala o gasta una ficha de Reparar; hasta final de ronda, antes de revelar un comando cada nave amiga puede recuperar 1 escudo."],
 ['intensifyfirepower',"Intensify Firepower!",'fcmd',6,"Al inicio de la fase de naves: descártala o gasta una ficha de Concentrar fuego; hasta final de ronda, cada nave amiga atacando a una nave puede cambiar 1 dado a una cara con ✸."],
 ['entrapmentformation',"Entrapment Formation!",'fcmd',5,"Al inicio de la fase de naves: descártala o gasta una ficha; hasta final de ronda, cada nave amiga puede cambiar su velocidad en 1 al determinar el rumbo."],
 ['allfightersfollowme',"All Fighters, Follow Me!",'fcmd',5,"Al inicio de la fase de naves: descártala o gasta una ficha de Escuadrón; hasta final de ronda, +1 velocidad a cada escuadrón que active una nave amiga."],
 ['bombercommandcenter',"Bomber Command Center",'fsup',8,"Escuadrón amigo con BOMBER a distancia 1–5 que ataca a una nave: puede relanzar 1 dado."],
 ['commsnet',"Comms Net",'fsup',2,"Tras revelar el dial puedes descartar una ficha de mando para dar la misma a otra nave amiga a distancia 1–5."],
 ['jammingfield',"Jamming Field",'fsup',2,"Ataques entre escuadrones a distancia 1–2 (contra y desde ti) se tratan como obstruidos."],
 ['munitionsresupply',"Munitions Resupply",'fsup',3,"Tras revelar el dial: agótala y descarta fichas para dar fichas de Concentrar fuego a naves amigas."],
 ['partsresupply',"Parts Resupply",'fsup',3,"Tras revelar el dial: agótala y descarta fichas para dar fichas de Reparar a naves amigas."],
 ['repaircrews',"Repair Crews",'fsup',4,"Reparar: en lugar de gastar puntos de ingeniería puedes descartar 1 carta de daño de una nave amiga a distancia 1–2."],
 ['slicertools',"Slicer Tools",'fsup',7,"Empieza agotada. Tras una maniobra puedes agotarla para cambiar el comando superior de un dial enemigo a distancia 1–3."],
];
const UPG={};for(const [id,name,type,pts,txt] of L)UPG[id]={id,name,type,pts,txt,impl:false,img:'assets/upg/'+id+'.jpg'};
G.UPG=UPG;G.UPGTYPE={defret:'Retrofit defensivo',exp:'Retrofit experimental',fcmd:'Mando de flota',fsup:'Apoyo de flota'};

/* ---------- motor de mejoras ---------- */
const Ar=()=>G.Armada;
const has=(s,id)=>!!(s.up&&s.up.some(u=>u.id===id));
const drop=(s,id)=>{if(s.up)s.up=s.up.filter(u=>u.id!==id)};
for(const k of ['redundantshields','reinforcedblastdoors','earlywarningsystem','clusterbombs','jammingfield','takeevasiveaction','shieldstomaximum','intensifyfirepower','entrapmentformation','allfightersfollowme','bombercommandcenter','thermalshields','advancedprojectors','commsnet','munitionsresupply','partsresupply','targetingscrambler','g8experimentalprojector','repaircrews','g7xgravwellprojector','electroniccountermeasures'])UPG[k].impl=true;
G.UPGUNIQ=['takeevasiveaction','shieldstomaximum','intensifyfirepower','entrapmentformation','allfightersfollowme','hotlanding','jedihostage','mercymission'];
const FCK={takeevasiveaction:['evasive','nav','Take Evasive Action!'],shieldstomaximum:['shields','rep','Shields to Maximum!'],intensifyfirepower:['intensify','con','Intensify Firepower!'],entrapmentformation:['entrap','nav','Entrapment Formation!'],allfightersfollowme:['allfighters','sq','All Fighters, Follow Me!']};
const ZNM={front:'frontal',left:'izquierda',right:'derecha',rear:'trasera'};
Object.assign(Ar(),{
 hasUp:has,
 upEndRound(S){for(const s of S.ships){if(s.destroyed)continue;s.chaff=null;
   if(has(s,'redundantshields')){const d=Ar().def(s);let bz=null,bd=0;for(const z of G.zn(d)){const dd=d.zones[z].sh-s.shields[z];if(dd>bd){bd=dd;bz=z}}
     if(bz){s.shields[bz]++;Ar().ev(S,'cmd',`${d.name}: Redundant Shields recupera 1 escudo (${ZNM[bz]})`,{who:s.owner})}}}
   S.fc=[{},{}];for(const s of S.ships)if(s.up)for(const u of s.up)if(!s.noReady)u.ex=0},
 upShipStart(S){S.fc=[{},{}];const q=S.askQ=S.askQ||[];
  for(const p of [S.first,1-S.first])for(const s of S.ships){if(s.owner!==p||s.destroyed||!s.up)continue;
   if(has(s,'reinforcedblastdoors')){const fd=s.dmg.filter(c=>!c.up);if(fd.length>=2){let n=0;s.dmg=s.dmg.filter(c=>{if(!c.up&&n<3){n++;S.discard.push({n:c.n,t:c.t});return false}return true});drop(s,'reinforcedblastdoors');
     Ar().ev(S,'cmd',`${Ar().def(s).name}: Reinforced Blast Doors descarta ${n} carta(s) de daño boca abajo`,{who:p})}}
   if(has(s,'earlywarningsystem'))q.push({p,kind:'chaff',ship:s.id,title:`${Ar().def(s).name} — Early Warning System: elige la zona con chaff`,opts:['front','left','right','rear'].map(z=>({id:z,label:'Zona '+ZNM[z]}))});
   for(const [id,[key,tok,nm]] of Object.entries(FCK))if(has(s,id)){
    const opts=[{id:'discard',label:'Descartar la carta'}];if(s.toks[tok]>0&&!G.SLOT.tokBan(s.up.map(x=>x.id),'fcmd'))opts.push({id:'token',label:'Gastar ficha'});opts.push({id:'no',label:'No usar'});
    q.push({p,kind:'fleetcmd',ship:s.id,card:id,title:`${nm} (${Ar().def(s).name}): ¿activar?`,opts})}}},
 upDefStart(S,a,att,tgt){if(a.band!==1||!a.dice.length)return;const R=Ar();
  const pr=S.ships.find(sh=>!sh.destroyed&&sh.owner===tgt.owner&&sh.up&&sh.up.some(u=>u.id==='targetingscrambler'&&!u.ex)&&(sh===tgt||G.polyDist(R.basePoly(sh),R.basePoly(tgt))<=G.MM.DIST[4]));
  if(!pr)return;const ev=a.dice.map((d,k)=>[k,d.fixed?-1:(({H:1,C:1,HC:2})[d.f]||0)-R.dieEV(d.c,true)]).filter(x=>x[1]>0).sort((x,y)=>y[1]-x[1]).slice(0,4);
  if(!ev.length)return;pr.up.find(u=>u.id==='targetingscrambler').ex=1;
  for(const [k] of ev)a.dice[k]=R.rollDie(S,a.dice[k].c);
  R.ev(S,'cmd',`${R.def(pr).name}: Targeting Scrambler fuerza al atacante a relanzar ${ev.length} dado(s)`,{who:pr.owner})},
 upReveal(S,s){if(!s.up||!s.up.length||S.ask)return;const own=Ar().CMDS_ALL||['nav','sq','rep','con'];const TN={nav:'Navegar',sq:'Escuadrón',rep:'Reparar',con:'Concentrar'};
  const inR=o=>o!==s&&!o.destroyed&&o.owner===s.owner&&G.polyDist(Ar().basePoly(s),Ar().basePoly(o))<=G.MM.DIST[4];
  const friends=S.ships.filter(inR);const opts=[];
  const cap=o=>own.filter(k=>o.toks[k]>0).length<Ar().def(o).cmd;
  if(has(s,'commsnet'))for(const k of own)if(s.toks[k]>0)for(const o of friends)if(!(o.toks[k]>0)&&cap(o))opts.push({id:`ct|${k}|${o.id}`,label:`Comms Net: dar ficha de ${TN[k]} a ${Ar().def(o).name}`});
  for(const [card,gk] of [['munitionsresupply','con'],['partsresupply','rep']]){const u=s.up.find(x=>x.id===card);if(u&&!u.ex)for(const k of own)if(s.toks[k]>0)for(const o of friends)if(!(o.toks[gk]>0)&&cap(o))opts.push({id:`rs|${card}|${k}|${o.id}`,label:`${UPG[card].name}: descartar ${TN[k]} → ${TN[gk]} a ${Ar().def(o).name}`})}
  if(!opts.length)return;opts.push({id:'no',label:'No usar'});
  S.ask={p:s.owner,kind:'commsnet',ship:s.id,title:`${Ar().def(s).name}: mejoras de apoyo tras revelar el dial`,opts}},
 upAnswer(S,q,id){const s=Ar().byId(S,q.ship);
  if(q.kind==='commsnet'||q.kind==='resupply'){if(id==='no')return true;const p=id.split('|');
    if(p[0]==='ct'){const o=Ar().byId(S,+p[2]);if(s.toks[p[1]]>0){s.toks[p[1]]=0;o.toks[p[1]]=1;Ar().ev(S,'cmd',`Comms Net: ${Ar().def(s).name} da una ficha a ${Ar().def(o).name}`,{who:s.owner})}}
    else{const o=Ar().byId(S,+p[3]);const u=s.up.find(x=>x.id===p[1]);if(u&&s.toks[p[2]]>0){u.ex=1;s.toks[p[2]]=0;o.toks[p[1]==='munitionsresupply'?'con':'rep']=1;Ar().ev(S,'cmd',`${UPG[p[1]].name}: ${Ar().def(o).name} gana una ficha`,{who:s.owner})}}
    return true}
  if(q.kind==='chaff'){s.chaff=id;Ar().ev(S,'cmd',`${Ar().def(s).name}: chaff en la zona ${ZNM[id]}`,{who:s.owner});return true}
  if(q.kind==='fleetcmd'){if(id==='no')return true;const [key,tok,nm]=FCK[q.card];
    if(id==='token'){if(s.toks[tok]<1||G.SLOT.tokBan(s.up.map(x=>x.id),'fcmd'))return true;s.toks[tok]=0}else drop(s,q.card);
    S.fc[s.owner][key]=1;Ar().ev(S,'cmd',`${nm} activada hasta el final de la ronda`,{who:s.owner});return true}
  return false},
 upAiAnswer(S,q){if(q.kind==='commsnet')return q.opts[0].id==='no'?'no':q.opts[0].id;if(q.kind==='chaff')return 'front';if(q.kind==='fleetcmd'){const s=Ar().byId(S,q.ship);if(q.card==='allfighters'||q.card==='allfightersfollowme')return s&&s.toks.sq>0?'token':'discard';return q.opts.some(o=>o.id==='token')?'token':'discard'}return null},
 upActivate(S,s){{const R=Ar();if(s.speed>=1){const pr=S.ships.find(sh=>!sh.destroyed&&sh.owner!==s.owner&&sh.up&&sh.up.some(u=>u.id==='g8experimentalprojector'&&!u.ex)&&G.polyDist(R.basePoly(sh),R.basePoly(s))<=G.MM.DIST[4]);
  if(pr){pr.up.find(u=>u.id==='g8experimentalprojector').ex=1;s.speed-=1;R.ev(S,'cmd',`${R.def(pr).name}: G-8 reduce la velocidad de ${R.def(s).name} en 1`,{who:pr.owner})}}}
if(S.fc&&S.fc[s.owner]&&S.fc[s.owner].shields){const d=Ar().def(s);let bz=null,bd=0;for(const z of ['front','left','right','rear']){const dd=d.zones[z].sh-s.shields[z];if(dd>bd){bd=dd;bz=z}}
   if(bz){s.shields[bz]++;Ar().ev(S,'cmd',`${d.name}: Shields to Maximum recupera 1 escudo (${ZNM[bz]})`,{who:s.owner})}}},
 upObstructSq(S,att,t){const D=G.MM.DIST[1];for(const sh of S.ships){if(sh.destroyed||!has(sh,'jammingfield'))continue;
   const P=Ar().basePoly(sh);const near=q=>G.polyDist(G.circlePoly(q.x,q.y,0.5),P)<=D;if(near(att)||near(t))return true}return false},
 upAttackDone(S,att,tgt,total,a){if(Ar().isShip(att)||!Ar().isShip(tgt)||!has(tgt,'clusterbombs'))return;
   drop(tgt,'clusterbombs');const dice=[Ar().rollDie(S,'b'),Ar().rollDie(S,'b'),Ar().rollDie(S,'b'),Ar().rollDie(S,'b')];const ic=Ar().icons(dice);const n=ic.H+ic.C;
   Ar().ev(S,'cmd',`${Ar().def(tgt).name}: Cluster Bombs — ${n} daño al escuadrón`,{who:tgt.owner});
   if(n>0&&!att.destroyed){att.hull-=n;if(att.hull<=0){att.hull=0;Ar().destroySq(S,att)}}},
 /* botones de modificación extra de las mejoras (Intensify Firepower, Bomber Command Center) */
 upMods(S){const a=S.atk;if(!a||a.step!=='mod')return [];const att=Ar().byId(S,a.att),tgt=Ar().byId(S,a.tgt);const out=[];
  if(Ar().isShip(att)&&Ar().isShip(tgt)&&S.fc&&S.fc[att.owner]&&S.fc[att.owner].intensify&&!(att.cu&&att.cu.intensify)&&a.dice.length)out.push({k:'intensify',label:'Intensify Firepower: cambia un dado a ✸'});
  return out},
 upMod(S,act){const a=S.atk;const att=Ar().byId(S,a.att);const ok=Ar().upMods(S).find(m=>m.k===act.k);if(!ok)return null;
  if(act.k==='intensify'){let bi=-1,bv=1e9;a.dice.forEach((d,i)=>{if(d.fixed)return;const v=({H:1,C:1,HC:2,A:0.2,B:0})[d.f]||0;if(v<bv){bv=v;bi=i}});if(bi<0)return {err:'sin dados'};
    a.dice[bi]={c:a.dice[bi].c,f:'H'};att.cu=att.cu||{};att.cu.intensify=1;Ar().ev(S,'cmd','Intensify Firepower: un dado pasa a ✸',{who:att.owner});return {ok:1}}
  return null}
});

{const pm=Ar().cmdMods,pd=Ar().cmdMod,pa=Ar().cmdAtk;
 Ar().cmdMods=S=>[...(pm?pm(S):[]),...Ar().upMods(S)];
 Ar().cmdMod=(S,act)=>{if(act.k==='intensify')return Ar().upMod(S,act);return pd?pd(S,act):{err:'no disponible'}};
 Ar().cmdAtk=(S,att,t,atk)=>{if(pa)pa(S,att,t,atk);
  if(!Ar().isShip(att)&&Ar().isShip(t.o)&&Ar().hasKw(S,att,'bomber')&&S.ships.some(sh=>sh.owner===att.owner&&!sh.destroyed&&has(sh,'bombercommandcenter')&&G.polyDist(G.circlePoly(att.x,att.y,0.5),Ar().basePoly(sh))<=G.MM.DIST[4]))atk.bccLeft=1}}
})(typeof globalThis!=='undefined'?globalThis:window);
