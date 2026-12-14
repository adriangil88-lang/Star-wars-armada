// Unidades RRG: Commands / Command Dials / Command Tokens / Navigate / Squadron / Repair / Concentrate Fire (pp. 3-4, FAQ p. 32)
const {A,ok,eq,mk,place,sh0,sh1}=require('./rrg_units.js');
const act=(S,s,dial)=>{s.dials=[dial,'nav','nav'].slice(0,3);S.phase='ship';S.turn=s.owner;S.act=null;s.activated=false;return A.activate(S,s.id)};
{ // p3 «Command Dials»: se revela el dial superior; puede gastarse para ficha o guardarse para el comando; el dial no gastado se descarta
  const S=place(mk({s0:['cr90a','nebesc']}));const s=sh0(S);s.dials=['rep','nav'];A.activate(S,s.id);
  eq(s.rev,'rep','p3 CommandDials','revela el dial superior');eq(s.dials,['nav'],'p3 CommandDials','el resto de la pila queda');}
{ // p3 «Command Tokens»: dial→ficha; duplicado se descarta; no más fichas que valor de comando
  const S=place(mk());const s=sh0(S);s.toks={nav:0,sq:0,rep:0,con:0};act(S,s,'nav');
  ok(A.dialToToken(S).ok,'p3 CommandTokens','dial→ficha');eq(s.toks.nav,1,'p3 CommandTokens','ficha asignada');
  // valor de comando del CR90 = 1: una segunda ficha de otro tipo obliga a descartar una
  const cmd=A.def(s).cmd;eq(cmd,1,'p3 CommandTokens','CR90 mando 1');
  s.revFaceUp=null;S.act=null;s.activated=false;act(S,s,'sq');A.dialToToken(S);
  ok(!!S.ask&&S.ask.kind==='tokOver','p3 CommandTokens','al exceder el valor de comando el jugador elige qué ficha descartar');if(S.ask)A.answer(S,'nav');
  eq(['nav','sq','rep','con'].filter(k=>s.toks[k]>0).length<=1,true,'p3 CommandTokens','nunca más fichas que el valor de comando');
}
{ // p3 «Command Tokens»: si ya tiene esa ficha, la nueva se descarta (queda una)
  const S=place(mk({s0:['nebesc']}));const s=sh0(S);s.toks={nav:1,sq:0,rep:0,con:0};act(S,s,'nav');A.dialToToken(S);eq(s.toks.nav,1,'p3 CommandTokens','copia duplicada se descarta');}
{ // FAQ p32 «dial y ficha del mismo tipo = una resolución»; no dos veces por ronda
  const S=place(mk({s0:['nebesc']}));const s=sh0(S);s.toks={nav:0,sq:1,rep:0,con:0};act(S,s,'sq');
  const q=A.cmdSquadron(S,true,true);ok(q.ok,'FAQ32 dial+ficha','Escuadrón con dial y ficha a la vez');eq(q.n,A.def(s).sq,'FAQ32 dial+ficha','dial+ficha = efecto del dial (valor de escuadrón)');
  const q2=A.cmdSquadron(S,false,true);ok(q2.err,'FAQ32 una vez por ronda','no se puede resolver Escuadrón dos veces en la misma ronda');}
{ // p4 «Squadron» ficha: activa 1 escuadrón
  const S=place(mk({s0:['nebesc'],q0:['xwing','xwing']}));const s=sh0(S);s.toks={nav:0,sq:1,rep:0,con:0};act(S,s,'rep');
  const r=A.cmdSquadron(S,false,true);eq(r.n,1,'p4 Squadron token','la ficha activa 1 escuadrón');}
{ // p4 «Repair»: dial = valor de ingeniería; ficha = mitad redondeada hacia arriba; ambos se suman (una resolución)
  for(const k of ['cr90a','nebesc','vic1','mc80c']){if(!SHIPS[k])continue;
    const fac=SHIPS[k].faction==='empire'?'empire':'rebel';const S=place(mk({f0:fac,f1:fac==='empire'?'rebel':'empire',s0:[k],s1:[fac==='empire'?'cr90a':'vic1']}));const s=sh0(S);const E=SHIPS[k].eng;
    s.toks={nav:0,sq:0,rep:1,con:0};act(S,s,'rep');
    eq(A.repairPoints(S,true,false),E,'p4 Repair dial '+k,'dial: puntos = valor de ingeniería');
    eq(A.repairPoints(S,false,true),Math.ceil(E/2),'p4 Repair token '+k,'ficha: mitad redondeada hacia arriba');
    eq(A.repairPoints(S,true,true),E+Math.ceil(E/2),'p4 Repair dial+token '+k,'dial+ficha se suman');}}
{ // p4 «Repair»: costes 1/2/3, topes de escudo y descarte de carta de daño
  const S=place(mk({s0:['nebesc']}));const s=sh0(S);act(S,s,'rep');const E=A.def(s).eng;A.repair(S,true,false);
  const d=A.def(s);const z0=Object.keys(d.zones)[0],z1=Object.keys(d.zones)[1];
  s.shields[z0]=0;s.shields[z1]=d.zones[z1].sh;
  ok(A.repairSpend(S,'move',{from:z1,to:z0}).ok,'p4 MoveShields','mover un escudo cuesta 1');eq(S.act.rep.left,E-1,'p4 MoveShields','coste 1');
  ok(A.repairSpend(S,'move',{from:z1,to:z1}).err,'p4 MoveShields','mover a la misma zona no vale');
  s.shields[z0]=0;const l0=S.act.rep.left;ok(A.repairSpend(S,'shield',{zone:z0}).ok,'p4 RecoverShields','recuperar escudo cuesta 2');eq(S.act.rep.left,l0-2,'p4 RecoverShields','coste 2');
  s.shields[z0]=d.zones[z0].sh;ok(A.repairSpend(S,'shield',{zone:z0}).err,'p4 RecoverShields','no por encima del máximo');
  s.dmg=[{n:'Structural Damage',t:'ship',up:false}];S.act.rep.left=3;ok(A.repairSpend(S,'hull',{idx:0}).ok,'p4 RepairHull','descartar carta cuesta 3');eq(s.dmg.length,0,'p4 RepairHull','carta descartada');
  S.act.rep.left=2;s.dmg=[{n:'Structural Damage',t:'ship',up:false}];ok(A.repairSpend(S,'hull',{idx:0}).err,'p4 RepairHull','con 2 puntos no se puede reparar casco');
  // «pierde los puntos sobrantes»: tras terminar no persisten
  A.repairSpend(S,'done');eq(S.act.rep,null,'p4 Repair','al acabar se pierden los puntos restantes');
}
{ // p4 «Concentrate Fire» dial: añade 1 dado de un color que ya esté en la reserva (FAQ p32: puede relanzarse o no)
  const S=place(mk({s0:['cr90a'],s1:['nebesc']}));const a=sh0(S),t=sh1(S);t.x=a.x;t.y=a.y-120;t.a=Math.PI;act(S,a,'con');
  const T=A.legalTargets(S,a,'front').filter(x=>x.o===t);ok(T.length>0,'p4 ConcFire setup','objetivo legal');
  if(T.length){const at=A.startAttack(S,a,'front',T[0],false);const colors=new Set(at.dice.map(d=>d.c));const n0=at.dice.length;
    const col=['r','b','k'].find(c=>!colors.has(c));const r=A.atkAction(S,{t:'conDial',color:col});ok(r.ok,'p4 ConcFire dial','añadir dado');
    eq(S.atk.dice.length,n0+1,'p4 ConcFire dial','+1 dado');ok(colors.has(S.atk.dice[S.atk.dice.length-1].c),'p4 ConcFire dial','el dado añadido es de un color ya presente aunque se pida otro');
    ok(A.atkAction(S,{t:'conDial',color:'r'}).err,'p4 ConcFire','el dial solo una vez');}}
require('./rrg_units.js');
