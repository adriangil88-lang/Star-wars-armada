/* RITR — efectos dentro de la batalla: cicatrices, condiciones, veteranos, retirada a hiperespacio, destino y habilidades de comandante. */
(function(G){
'use strict';
const A=G.Armada,V=G.V;const BT={h:{}};G.RITRBT=BT;
const ev=(S,t,m,x)=>A.ev(S,t,m,x);
const side=(S,p)=>({ships:S.ships.filter(s=>s.owner===p),sqs:S.sqs.filter(q=>q.owner===p)});
/* p.28: si la insignia del comandante es destruida, sus habilidades no se pueden resolver el resto de la batalla */
/* p.24-28: cada flota tiene su comandante; los efectos 'amigos' solo los resuelven las naves/escuadrones de SU flota (s.fi = índice de flota dentro del bando) */
const abl=(S,s)=>{const cp=S.camp;if(!cp)return [];return cp.abF?(cp.abF[s.owner][s.fi|0]||[]):((cp.ab&&cp.ab[s.owner])||[])};
const flagsDownS=(S,s)=>{const f=S.ships.filter(x=>x.owner===s.owner&&x.cflag&&(!S.camp.abF||(x.fi|0)===(s.fi|0)));return f.length>0&&f.every(x=>x.destroyed)};
const ab=(S,s,id)=>!!(s&&S.camp&&abl(S,s).includes(id))&&!flagsDownS(S,s);
BT.ab=ab;
/* bajas: quién destruyó a quién (veteranos, p.20) */
A.campKill=function(S,t){if(!S.camp||!S.camp.rit)return;const atk=S.atk;if(!atk)return;const at=A.byId(S,atk.att);if(at&&at.owner!==t.owner&&(!A.isShip(at)||A.isShip(t))){at.kills=(at.kills|0)+1}
  /* Demonstration of Force: si un escuadrón destruye una nave tras un ataque, su equipo gana 1 ficha de victoria (10 pts) */
  if(at&&S.camp.pv==='demo'&&!A.isShip(at)&&A.isShip(t)&&at.owner!==t.owner){S.camp.evt=S.camp.evt||[0,0];S.camp.evt[at.owner]++;ev(S,at.owner,'Demonstration of Force: ficha de victoria por nave destruida por un escuadrón')}}; /* p.20: una nave solo cuenta naves enemigas destruidas; un escuadrón único, naves o escuadrones */
/* ---------- preparación tras crear la partida ---------- */
BT.afterNew=function(S){const cp=S.camp;if(!cp||!cp.rit||cp.inited)return;cp.inited=1;
  if(!cp.tkUsed)cp.tkUsed=[{destiny:0,spynet:0},{destiny:0,spynet:0}];
  for(const p of [0,1]){const {ships,sqs}=side(S,p);const fx=(cp.fx&&cp.fx[p])||{};const edge=p===0?MM.H:0;
    ships.forEach((s,i)=>{s.camp=1;s.kills=0;const n=(cp.scar[p]||[]).length;if(i>=n)s.extra=1;s.fi=cp.shipFleet&&cp.shipFleet[p]&&cp.shipFleet[p][i]!=null?cp.shipFleet[p][i]:0;
      const f=cp.flag&&cp.flag[p];if(f!=null&&(Array.isArray(f)?f.includes(i):f===i))s.cflag=1;
      if((cp.vet[p]||[])[i])s.vet=1;
      if(fx.fuel==='speed')s.speed=Math.min(s.speed,1);
      if(fx.fuel==='edge'){const l=G.SIZES[A.def(s).size].l;s.y=p===0?edge-l/2:edge+l/2}
      if(fx.morale==='cmd')s.tokPen=1;
      if(fx.supplies==='eng')s.engPen=1;
      if(fx.supplies==='ready')s.noReady=1});
    sqs.forEach((q,i)=>{q.camp=1;q.kills=0;q.fi=cp.sqFleet&&cp.sqFleet[p]&&cp.sqFleet[p][i]!=null?cp.sqFleet[p][i]:0;const n=(cp.sqScar[p]||[]).length;if(i>=n)q.extra=1;if((cp.sqVet[p]||[])[i])q.vet=1;
      if(fx.morale==='sqedge'){const R0=MM.SQ_R,xs=MM.setupX();const m=sqs.length;q.x=xs[0]+(xs[1]-xs[0])*(i+1)/(m+1);q.y=p===0?edge-R0:edge+R0}})
    /* cicatrices: nave → descarta 1 ficha de defensa al desplegarse; escuadrón → sufre 1 daño */
    ships.forEach((s,i)=>{if((cp.scar[p]||[])[i])BT.scarShip(S,s)});
    sqs.forEach((q,i)=>{if((cp.sqScar[p]||[])[i]){q.hull=Math.max(1,q.hull-1);ev(S,p,`${A.sdef(q).name} está cicatrizado: empieza con 1 daño`)}});
  }
  BT.deployAbilities(S)};
BT.scarShip=function(S,s){const tk=(s.def||[]).map((t,i)=>({t,i})).filter(x=>x.t.st!=='gone');if(!tk.length)return;
  if(A.isHuman(S,s.owner)&&A.decide){A.decide(S,{p:s.owner,kind:'scarTok',title:`${A.def(s).name} está cicatrizada: elige la ficha de defensa que empieza el combate descartada`,data:{ship:s.id},noSkip:true,opts:tk.map(x=>({id:String(x.i),label:x.t.t}))})}
  else{const ord=['salvo','contain','scatter','brace','redirect','evade'];tk.sort((a,b)=>ord.indexOf(a.t.t)-ord.indexOf(b.t.t));tk[0].t.st='gone'}};
if(A.promptH&&!A.promptH.scarTok)A.promptH.scarTok={apply(S,q,sel){const s=A.byId(S,q.data.ship);const t=s&&(s.def||[])[+sel[0]];if(t)t.st='gone'},ai(S,q){return [q.opts[0].id]}};
/* ---------- habilidades de comandante: tras el despliegue ---------- */
const CMDS=['nav','sq','rep','con'];
const giveTok=(s,c)=>{if(!s||s.destroyed||s.toks[c]>0)return;s.toks[c]=1;A.tokOver(BT._S||null,s,c)};
BT.deployAbilities=function(S){const cp=S.camp;
  for(const p of [0,1]){const {ships}=side(S,p);const nF=cp.abF?cp.abF[p].length:1;
    for(let fi=0;fi<nF;fi++){const mine=ships.filter(s=>(s.fi|0)===fi),flags=mine.filter(s=>s.cflag);const probe=mine[0]||{owner:p,fi};
      const tk=[['mg','con'],['me','rep'],['mn','nav'],['mc','sq']];
      for(const [pre,c] of tk){const lv=lvl(S,probe,pre);if(!lv)continue;
        (lv===1?flags:mine).forEach(s=>{if(!s.destroyed)giveTok(s,c)});if(pre==='mc'&&lv===3)mine.forEach(s=>{s.mcLong=1});
        ev(S,p,`Comandante${nF>1?' de la flota '+(fi+1):''}: ${lv===1?'la insignia gana':'cada nave gana'} 1 ficha de ${A.cmdName(c)}`)}}}};
/* ---------- veteranos y destino ---------- */
BT.destinyDial=function(S,s){if(destLeft(S,s.owner)<=0||s.destroyed)return;s.rev2=null;
  if(A.isHuman(S,s.owner))A.decide(S,{p:s.owner,kind:'destinyDial',title:`Ficha de destino (${destLeft(S,s.owner)}): ${A.def(s).name} gana un dial adicional de cualquier comando`,data:{ship:s.id},opts:[{id:'nav',label:'Navegar'},{id:'sq',label:'Escuadrón'},{id:'rep',label:'Reparar'},{id:'con',label:'Concentrar fuego'},{id:'no',label:'No gastar'}]});
  else if(s.rev!=='con'&&Math.random()<0.7)BT.useDestinyDial(S,s,'con')};
BT.useDestinyDial=function(S,s,c){if(!['nav','sq','rep','con'].includes(c)||destLeft(S,s.owner)<=0)return;s.rev2=c;S.camp.tkUsed[s.owner].destiny++;ev(S,s.owner,`Ficha de destino: ${A.def(s).name} gana un dial adicional de ${A.cmdName(c)}`)};
if(A.promptH)A.promptH.destinyDial={apply(S,q,sel){const s=A.byId(S,q.data.ship);if(s&&sel.length&&sel[0]!=='no')BT.useDestinyDial(S,s,sel[0])},ai(){return ['no']}};
BT.h.reveal=function(S,s){if(S.camp&&S.camp.rit)BT.destinyDial(S,s);if(!S.camp||!S.camp.rit||!s.vet)return;
  const mine=s.vet>0;if(!mine)return;
  const human=A.isHuman(S,s.owner);
  const have=CMDS.filter(k=>!(s.toks[k]>0));
  if(!have.length)return;
  if(human)A.decide(S,{p:s.owner,kind:'vetTok',title:`${A.def(s).name}: token de veterano — gana 1 ficha de comando a tu elección`,data:{ship:s.id},opts:have.map(c=>({id:c,label:A.cmdName(c)})).concat([{id:'no',label:'No gastar'}])});
  else{if(S.round>=2||Math.random()<0.4){const c=s.toks.con===0&&have.includes('con')?'con':have[0];BT.useVet(S,s,c)}}};
BT.useVet=function(S,s,c){BT._S=S;giveTok(s,c);BT._S=null;s.vet=s.vet===1?2:0;ev(S,s.owner,`${A.def(s).name} gasta su token de veterano: gana ficha de ${A.cmdName(c)}${s.vet===0?' (token descartado)':''}`)};
if(A.promptH)A.promptH.vetTok={apply(S,q,sel){const s=A.byId(S,q.data.ship);if(!s||!sel.length||sel[0]==='no'||!s.vet)return;BT.useVet(S,s,sel[0])},ai(S,q){return [q.opts[0].id]}};
/* escuadrón veterano (único): repite cualquier número de dados al atacar */
BT.h.afterRoll=function(S,att,t,atk){if(!S.camp||!S.camp.rit)return;
  if(!A.isShip(att)&&att.vet){const h=A.isHuman(S,att.owner);
    if(h)A.decide(S,{p:att.owner,kind:'vetRoll',title:`${A.sdef(att).name}: token de veterano — repetir cualquier número de dados`,data:{},multi:true,opts:atk.dice.map((d,i)=>({id:String(i),label:`Dado ${i+1}: ${({r:'rojo',b:'azul',k:'negro'})[d.c]} ${d.f}`})).concat([{id:'no',label:'No repetir'}])});
    else{const bad=atk.dice.map((d,i)=>({d,i})).filter(x=>x.d.f==='-'||x.d.f==='B'||x.d.f==='blank'||x.d.f==='');if(bad.length&&att.vet){BT.rerollVet(S,att,atk,bad.map(x=>x.i))}}}
  BT.destinyAtk&&BT.destinyAtk(S,att,atk)};
BT.rerollVet=function(S,att,atk,idx){if(!idx.length||!att.vet)return;for(const i of idx){const d=atk.dice[i];if(d&&!d.fixed)atk.dice[i]=A.rollDie(S,d.c)}att.vet=att.vet===1?2:0;ev(S,att.owner,`${A.sdef(att).name} gasta su veterano y repite ${idx.length} dado(s)`)};
if(A.promptH)A.promptH.vetRoll={apply(S,q,sel){const a=S.atk;if(!a)return;const att=A.byId(S,a.att);if(!att||sel.includes('no'))return;BT.rerollVet(S,att,a,sel.map(Number))},ai(){return ['no']}};

/* ---------- ficha de destino (atacando): cambia 1 dado a una cara con cualquier icono ---------- */
const FACE_OK={r:['H','C','A'],b:['H','C','A'],k:['H','HC']};const FN={H:'impacto',C:'crítico',A:'precisión',HC:'impacto+crítico'};
const destLeft=(S,p)=>{const cp=S.camp;return cp&&cp.tk&&cp.tkUsed?(cp.tk[p].destiny|0)-(cp.tkUsed[p].destiny|0):0};
BT.destinyAtk=function(S,att,atk){const p=att.owner;if(destLeft(S,p)<=0||!atk.dice.length)return;
  if(A.isHuman(S,p)){const o=[];atk.dice.forEach((d,i)=>{if(d.fixed)return;for(const f of FACE_OK[d.c])if(f!==d.f)o.push({id:i+':'+f,label:`Dado ${i+1} (${({r:'rojo',b:'azul',k:'negro'})[d.c]}) → ${FN[f]}`})});
    if(o.length)A.decide(S,{p,kind:'destiny',title:`Ficha de destino (${destLeft(S,p)}): cambia 1 dado a la cara que quieras`,data:{},opts:o.concat([{id:'no',label:'No gastar'}])})}
  else{const i=atk.dice.findIndex(d=>!d.fixed&&(d.f==='B'||d.f==='A'&&false));if(i>=0&&Math.random()<0.8)BT.useDestiny(S,atk,i,FACE_OK[atk.dice[i].c][0])}};
BT.useDestiny=function(S,atk,i,f){const att=A.byId(S,atk.att),p=att.owner;atk.dice[i]={c:atk.dice[i].c,f};S.camp.tkUsed[p].destiny++;ev(S,p,`Ficha de destino: un dado pasa a ${FN[f]}`)};
if(A.promptH)A.promptH.destiny={apply(S,q,sel){const a=S.atk;if(!a||!sel.length||sel[0]==='no')return;const [i,f]=sel[0].split(':');if(destLeft(S,A.byId(S,a.att).owner)<=0)return;BT.useDestiny(S,a,+i,f)},ai(){return ['no']}};

/* Ion Technician / Ordnance Expert: añade 1 dado (azul / negro) y quita 1 de la reserva si mejora el valor esperado */
BT.h.poolMod=function(S,att,tgt,pool){if(!S.camp||!S.camp.rit||!A.isShip(att)||!A.isShip(tgt))return;
  const ev1=c=>A.dieEV?A.dieEV(c):({r:1.0,b:1.1,k:1.0})[c];
  const tryAdd=(c)=>{if(!pool.length)return;let w=0;pool.forEach((x,i)=>{if(ev1(x)<ev1(pool[w]))w=i});if(ev1(c)>ev1(pool[w])){pool.splice(w,1);pool.push(c);return true}};
  if(ab(S,att,'ion'))tryAdd('b');
  if(ab(S,att,'oe')&&G.polyDist(A.basePoly(att),A.basePoly(tgt))<=MM.DIST[1])tryAdd('k')};
/* ---------- retirada a hiperespacio (p.20) ---------- */
BT.canRetreat=function(S,s){if(!S.camp||!S.camp.rit)return false;const lim=S.camp.pv==='evac'&&s.owner===S.camp.pvDef?3:4;if(S.round<lim||s.destroyed||s.retreat)return false;
  for(const o of S.ships){if(o.owner===s.owner||o.destroyed)continue;if(!(o.up||[]).some(u=>G.UPG[u.id]&&G.UPG[u.id].type==='exp'))continue;
    if(G.polyDist(A.basePoly(s),A.basePoly(o))<=MM.DIST[4])return false}return true};
BT.declareRetreat=function(S,s){if(!BT.canRetreat(S,s))return false;s.retreat=1;s.revUsed=true;ev(S,s.owner,`${A.def(s).name} declara retirada a hiperespacio (se retira en la fase de estado si sigue en el área)`);return true};
BT.h.endRound=function(S){if(!S.camp||!S.camp.rit)return;
  for(const s of S.ships){if(s.retreat&&!s.destroyed){
    if(S.camp.pv==='evac'&&s.owner===S.camp.pvDef){const at=1-s.owner,H=G.MM.H;const poly=A.basePoly(s);const dist=at===0?H-Math.max(...poly.map(q=>q[1])):Math.min(...poly.map(q=>q[1]));
      s.aside=true;if(dist<=G.MM.DIST[1]){S.camp.evt[s.owner]+=A.def(s).cmd;ev(S,s.owner,`Evacuation: ${A.def(s).name} escapa cerca del borde enemigo y gana ${A.def(s).cmd} ficha(s) de victoria`)}else ev(S,s.owner,`Evacuation: ${A.def(s).name} se retira (no cuenta como destruida)`)}
    s.destroyed=true;s.x=-9999;s.y=-9999;ev(S,s.owner,`${A.def(s).name} salta a hiperespacio: cuenta como destruida para la puntuación, pero no queda cicatrizada`)}}
  A.checkEnd&&A.checkEnd(S)};
/* la IA decide retirar naves muy dañadas; el humano usa el botón del panel de nave (ver ui) */
BT.h.reveal2=function(S,s){if(!BT.canRetreat(S,s)||A.isHuman(S,s.owner))return;const d=A.def(s);const hull=d.hull-(s.dmg||[]).length;if(hull<=Math.ceil(d.hull*0.3)&&Math.random()<0.8)BT.declareRetreat(S,s)};

/* ---------- Master Gunner / Coordinator / Navigator / Rockhopper / Fighter Group Leader ---------- */
const lvl=(S,s,pre)=>[3,2,1].find(l=>ab(S,s,pre+l))||0;
const elig=(S,s,pre)=>{const l=lvl(S,s,pre);return l&&(l>1||s.cflag)?l:0};
BT.anyColor=(S,att)=>S.camp&&S.camp.rit&&elig(S,att,'mg')===3;
/* Master Gunner: Concentrar fuego solo con ficha = como si gastaras el dial (añade 1 dado) */
BT.gunnerTok=(S,att,a,act)=>{if(!S.camp||!S.camp.rit||!elig(S,att,'mg')||att.rev==='con'&&!att.revUsed)return;const cols=[...new Set(a.dice.map(d=>d.c))];if(!cols.length)return;
  const c=(elig(S,att,'mg')===3&&['r','b','k'].includes(act.color))?act.color:(cols.includes(act.color)?act.color:cols[0]);a.dice.push(A.rollDie(S,c));ev(S,att.owner,`Master Gunner: la ficha cuenta como dial (+1 dado)`)};
BT.coordBonus=(S,s)=>S.camp&&S.camp.rit&&elig(S,s,'mc')?1:0;
BT.h.noEffect=function(S,s,o){if(!S.camp||!S.camp.rit||!A.isShip(s)||!o||o.type==="station")return;const p=s.owner,cp=S.camp;cp.rh=cp.rh||{};
  if(s.rhAt===S.round)return true;const l=lvl(S,s,'rh'),rk=p+':'+(s.fi|0);if(!l||cp.rh[rk])return;if(l===1&&!s.cflag)return;
  cp.rh[rk]=1;s.rhAt=S.round;ev(S,p,`Rockhopper: ${A.def(s).name} ignora los efectos de solapar el obstáculo`);return true};
BT.h.reveal3=function(S,s){const l=elig(S,s,'mn');if(!l)return;if(!(s.rev==='nav'||s.toks.nav>0))return;
  /* Master Navigator: al resolver Navegar, aumentas 1 valor de giro (la última articulación a la velocidad actual) en 1 O cambias la velocidad 1 adicional */
  if(A.isHuman(S,s.owner))A.decide(S,{p:s.owner,kind:'mnPick',title:`${A.def(s).name} — Master Navigator: elige el efecto adicional de Navegar`,data:{ship:s.id},opts:[{id:'speed',label:'Cambiar la velocidad 1 adicional'},{id:'yaw',label:lvl(S,s,'mn')===3?'Aumentar 1 un valor de giro (a tu elección al maniobrar)':'Aumentar 1 el valor de giro (última articulación)'},{id:'no',label:'Ninguno'}]});
  else BT.mnApply(S,s,s.speed<A.maxSpeed(s)?'speed':'yaw')};
BT.mnApply=function(S,s,k){if(k==='speed'){s.freeSp=(s.freeSp|0)+1;ev(S,s.owner,`Master Navigator: ${A.def(s).name} puede cambiar la velocidad 1 adicional`)}else if(k==='yaw'){s.yawPlus=true;const any=lvl(S,s,'mn')===3;s.yawAny=any;ev(S,s.owner,`Master Navigator: ${A.def(s).name} aumenta en 1 el valor de giro de ${any?'una articulación a su elección':'la última articulación'}`)}};
if(A.promptH)A.promptH.mnPick={apply(S,q,sel){const s=A.byId(S,q.data.ship);if(s)BT.mnApply(S,s,sel[0])},ai(S,q){return ['speed']}};
const prevReveal=BT.h.reveal;BT.h.reveal=function(S,s){BT.h.reveal3(S,s);return prevReveal(S,s)};
BT.fglAfter=function(S,att,atk){if(A.isShip(att)||!S.cmdSq||att.fglAt===S.round+':'+att.id+':'+(S.cmdSq.acted||[]).length)return;
  const sh=A.byId(S,S.cmdSq.ship);if(!sh||sh.owner!==att.owner||!ab(S,sh,'fgl'))return;
  att.fglAt=S.round+':'+att.id+':'+(S.cmdSq.acted||[]).length;
  if(A.isHuman(S,att.owner))A.decide(S,{p:att.owner,kind:'fglRoll',title:`Fighter Group Leader: repite 1 dado de ${A.sdef(att).name}`,data:{},opts:atk.dice.map((d,i)=>({id:String(i),label:`Dado ${i+1}: ${({r:'rojo',b:'azul',k:'negro'})[d.c]} ${d.f}`})).concat([{id:'no',label:'No repetir'}])});
  else{const i=atk.dice.findIndex(d=>d.f==='B'&&!d.fixed);if(i>=0)atk.dice[i]=A.rollDie(S,atk.dice[i].c)}};
if(A.promptH)A.promptH.fglRoll={apply(S,q,sel){const a=S.atk;if(!a||!sel.length||sel[0]==='no')return;const d=a.dice[+sel[0]];if(d&&!d.fixed)a.dice[+sel[0]]=A.rollDie(S,d.c)},ai(){return ['no']}};
const prevAR=BT.h.afterRoll;BT.h.afterRoll=function(S,att,t,atk){prevAR(S,att,t,atk);if(S.camp&&S.camp.rit)BT.fglAfter(S,att,atk)};
BT.engBonus=function(S,s,useDial,useTok){if(!S.camp||!S.camp.rit||!useTok||!(s.toks.rep>0))return 0;const lv=[3,2,1].find(l=>ab(S,s,'me'+l));if(!lv)return 0;return (lv===1?s.cflag:true)?1:0};
G.RITRBT=Object.assign(G.RITRBT,BT);

BT.h.noObstruct=function(S,o,aid){if(!S.camp||!S.camp.rit||aid==null)return;const a=A.byId(S,aid);if(!a||!A.isShip(a))return;
  const l=lvl(S,a,'ag');if(!l||(l===1&&!a.cflag))return;const D=G.MM.DIST[1];
  const near=S.obstacles.some(q=>G.polyDist(A.basePoly(a),q.poly)<=D)||S.ships.some(x=>x!==a&&!x.destroyed&&x.owner===a.owner&&G.polyDist(A.basePoly(a),A.basePoly(x))<=D);
  return near||undefined};


/* Concealment I/II: defendiendo a distancia 1 de un obstáculo, descarta 1 ficha de defensa para cancelar 1 dado */
BT.destinyDef=function(S,a,tgt){const p=tgt.owner;if(destLeft(S,p)<=0||!a.dice.length)return;
  const sc={H:2,C:1.5,HC:3,A:0.3};const val=d=>sc[d.f]||0;
  if(A.isHuman(S,p)){const o=[];a.dice.forEach((d,i)=>{if(d.fixed)return;for(const f of FACE_OK[d.c])if(f!==d.f)o.push({id:i+':'+f,label:`Dado enemigo ${i+1} (${({r:'rojo',b:'azul',k:'negro'})[d.c]}) → ${FN[f]}`})});
    if(o.length)A.decide(S,{p,kind:'destinyD',title:`Ficha de destino (${destLeft(S,p)}) al defender: cambia 1 dado del ataque a una cara con icono`,data:{},opts:o.concat([{id:'no',label:'No gastar'}])})}
  else{let bi=-1,bg=0.9;a.dice.forEach((d,i)=>{if(d.fixed)return;const f=FACE_OK[d.c].slice().sort((x,y)=>(sc[x]||0)-(sc[y]||0))[0];const g=val(d)-(sc[f]||0);if(g>bg){bg=g;bi=i}});
    if(bi>=0)BT.useDestinyDef(S,a,tgt,bi,FACE_OK[a.dice[bi].c].slice().sort((x,y)=>(sc[x]||0)-(sc[y]||0))[0])}};
BT.useDestinyDef=function(S,a,tgt,i,f){const p=tgt.owner;if(destLeft(S,p)<=0||!a.dice[i])return;a.dice[i]={c:a.dice[i].c,f};S.camp.tkUsed[p].destiny++;ev(S,p,`Ficha de destino (defensa): un dado del ataque pasa a ${FN[f]}`)};
if(A.promptH)A.promptH.destinyD={apply(S,q,sel){const a=S.atk;if(!a||!sel.length||sel[0]==='no')return;const [i,f]=sel[0].split(':');BT.useDestinyDef(S,a,A.byId(S,a.tgt),+i,f)},ai(){return ['no']}};
BT.h.defStart=function(S,a,att,tgt){if(!S.camp||!S.camp.rit||!a.dice||!a.dice.length)return;BT.destinyDef(S,a,tgt);if(!a.dice.length||!A.isShip(tgt))return;
  const p=tgt.owner,l=lvl(S,tgt,'con');if(!l||(l===1&&!tgt.cflag))return;
  if(!S.obstacles.some(q=>G.polyDist(A.basePoly(tgt),q.poly)<=G.MM.DIST[0]))return;
  BT.concealAsk(S,tgt,a,l===3?2:1)};
BT.concealAsk=function(S,tgt,a,left){const p=tgt.owner;
  const toks=(tgt.def||[]).map((t,i)=>({t,i})).filter(x=>x.t.st!=='gone');if(left<=0||!toks.length||!a.dice.length)return;
  const TN={brace:'Brace',redirect:'Redirect',evade:'Evade',scatter:'Scatter',contain:'Contain',salvo:'Salvo'};
  if(A.isHuman(S,p)){const o=[];toks.forEach(x=>a.dice.forEach((d,j)=>o.push({id:x.i+':'+j,label:`Descartar ${TN[x.t.t]||x.t.t} → cancelar dado ${j+1} (${({r:'rojo',b:'azul',k:'negro'})[d.c]} ${d.f})`})));
    A.decide(S,{p,kind:'conceal',title:`Concealment: descarta 1 ficha de defensa para cancelar 1 dado (${left} restante${left>1?'s':''})`,data:{left},opts:o.concat([{id:'no',label:'No usar'}])})}
  else{for(let n=0;n<left;n++){const j=a.dice.findIndex(d=>d.f!=='B'&&d.f!=='A');const tk=(tgt.def||[]).map((t,i)=>({t,i})).filter(x=>x.t.st!=='gone');if(j<0||!tk.length)break;
      const x=tk.find(z=>!['brace','redirect'].includes(z.t.t))||tk[tk.length-1];BT.useConceal(S,a,tgt,x.i,j)}}};
BT.useConceal=function(S,a,tgt,i,j){const t=tgt.def[i];if(!t||t.st==='gone'||j<0||j>=a.dice.length)return;t.st='gone';a.dice.splice(j,1);ev(S,tgt.owner,`Concealment: ${A.def(tgt).name} descarta una ficha de defensa y cancela 1 dado`)};
if(A.promptH)A.promptH.conceal={apply(S,q,sel){const a=S.atk;if(!a||!sel.length||sel[0]==='no')return;const [i,j]=sel[0].split(':');const tgt=A.byId(S,a.tgt);BT.useConceal(S,a,tgt,+i,+j);BT.concealAsk(S,tgt,a,((q.data&&q.data.left)||1)-1)},ai(){return ['no']}};

/* Rapid Deployment: los escuadrones se despliegan a distancia 1-3 de una nave amiga */
BT.h.sqDeployRange=function(S,q){return !!(S.camp&&S.camp.rit&&ab(S,q,'rdep'))};


/* Evacuation: al final, el asaltante gana fichas de victoria igual al valor de comando de cada nave defensora que siga en juego */
BT.h.endGame=function(S){if(!S.camp||S.camp.pv!=='evac'||S.camp.evEnd)return;S.camp.evEnd=1;const d=S.camp.pvDef,at=1-d;
  const n=S.ships.filter(s=>s.owner===d&&!s.destroyed).reduce((a,s)=>a+A.def(s).cmd,0);if(n){S.camp.evt[at]+=n;ev(S,at,`Evacuation: el asaltante gana ${n} ficha(s) de victoria por las naves defensoras que siguen en el área`)}};


/* Evacuation: las naves asaltantes se despliegan con su zona de casco trasero a distancia 3 de su borde y pueden salirse de la zona de despliegue */
/* Low Fuel / Low Morale en el despliegue manual */
BT.h.deployZone=function(S,s,poly,x,y,a){const cp=S.camp;if(cp&&cp.rit&&x!=null&&A.isShip(s)){const fx=(cp.fx&&cp.fx[s.owner])||{};const edge=s.owner===0?MM.H:0;
  if(fx.fuel==='edge'&&!poly.some(p=>Math.abs(p[1]-edge)<=3))return 'Low Fuel: la nave debe desplegarse tocando tu borde'}
  return BT.h.deployZone0(S,s,poly,x,y,a)};
BT.h.sqDeployCheck=function(S,q,x,y){const cp=S.camp;if(!cp||!cp.rit)return;const fx=(cp.fx&&cp.fx[q.owner])||{};const edge=q.owner===0?MM.H:0;
  if(fx.morale==='sqedge'&&Math.abs(y-edge)>MM.SQ_R+3)return 'Low Morale: el escuadrón debe desplegarse con su base tocando tu borde'};
BT.h.deployZone0=function(S,s,poly,x,y,a){if(!S.camp||S.camp.pv!=='evac'||s.owner!==1-S.camp.pvDef||x==null)return;
  const M=G.MM,r=G.zonePolys({...s,x,y,a},A.def(s)).rear,edge=s.owner===0?M.H:0;
  const sx=M.setupX&&M.WIDE?M.setupX():null;if(sx&&poly.some(p=>p[0]<sx[0]-0.5||p[0]>sx[1]+0.5))return 'fuera del área de preparación';
  if([r.c1,r.c2].every(c=>Math.abs(c[1]-edge)<=M.DIST[2]+0.01))return 'ok';
  return 'Evacuation: el casco trasero debe quedar a distancia 3 de tu borde'};


/* Infiltrator I–III y token de espionaje (spynet): tras desplegar, se retiran naves/escuadrones y se vuelven a desplegar con la pantalla de despliegue */
BT.redepStages=function(S){const st=[];const ord=[S.first,1-S.first];
  const nF=p=>S.camp.abF?S.camp.abF[p].length:1,pr=(p,fi)=>S.ships.find(x=>x.owner===p&&(x.fi|0)===fi)||{owner:p,fi};
  for(const p of ord)for(let fi=0;fi<nF(p);fi++)if(lvl(S,pr(p,fi),'inf'))st.push({p,k:'inf',fi});
  for(const p of ord)for(let fi=0;fi<nF(p);fi++)if(lvl(S,pr(p,fi),'inf')===3)st.push({p,k:'man',fi,n:2,pre:1});
  for(const p of ord){const n=(S.camp.tk&&S.camp.tk[p]?S.camp.tk[p].spynet|0:0)-(S.camp.tkUsed?S.camp.tkUsed[p].spynet|0:0);for(let i=0;i<n;i++)st.push({p,k:'spy'})}
  return st.filter(x=>!x.pre).concat(st.filter(x=>x.pre))};
BT.redeploy=function(S){if(!S.camp||!S.camp.rit)return false;if(!S.camp.inited&&S.phase!=='deploy')BT.afterNew(S);if(!S.redep)S.redep={st:BT.redepStages(S)};
  while(S.redep.st.length){const g=S.redep.st[0];const p=g.p;
    if(g.k==='man'){const ms=S.ships.filter(x=>x.owner===p&&(x.fi|0)===(g.fi|0)&&!x.destroyed&&A.maxSpeed(x)>=1);if(!ms.length||g.n<=0){S.redep.st.shift();continue}
      A.decide(S,{p,kind:'manPick',title:`Infiltrator III: una nave amiga puede hacer una maniobra a velocidad 1 (${g.n} restante${g.n>1?'s':''})`,data:{},opts:ms.map(x=>({id:'s'+x.id,label:A.def(x).name})).concat([{id:'no',label:'Ninguna más'}]),multi:{min:1,max:1}});return true}
    let ships=S.ships.filter(s=>s.owner===p&&!s.destroyed),sqs=S.sqs.filter(q=>q.owner===p&&!q.destroyed);
    if(g.k==='inf'){const pr0=S.ships.find(x=>x.owner===p&&(x.fi|0)===(g.fi|0))||{owner:p,fi:g.fi};const l=lvl(S,pr0,'inf');ships=ships.filter(s=>(s.fi|0)===(g.fi|0)).filter(s=>{const z=A.def(s).size;return l===1?(s.cflag&&z==='small'):l===2?(z==='small'||z==='medium'):z!=='huge'});sqs=[]}
    else{ships=ships.filter(s=>A.def(s).size!=='huge'||true)}
    const opts=ships.map(s=>({id:'s'+s.id,label:'Nave: '+A.def(s).name})).concat(sqs.map(q=>({id:'q'+q.id,label:'Escuadrón: '+A.sdef(q).name+' #'+q.id})));
    if(!opts.length){S.redep.st.shift();continue}
    A.decide(S,{p,kind:'redep',title:g.k==='inf'?'Infiltrator: recoloca 1 nave en tu zona de despliegue':'Ficha de espionaje: retira 1 nave o hasta 2 escuadrones y vuelve a desplegarlos',data:{k:g.k},opts:opts.concat([{id:'no',label:'No recolocar'}]),multi:{min:1,max:g.k==='spy'?2:1}});
    return true}
  return false};
if(A.promptH)A.promptH.redep={apply(S,q,sel){const g=S.redep.st[0];if(!g)return A.startAfterDeploy(S);const p=g.p;
    if(!sel.length||sel.includes('no')){S.redep.st.shift();return A.startAfterDeploy(S)}
    const ids=sel.map(x=>({t:x[0],id:+x.slice(1)}));const sh=ids.filter(x=>x.t==='s'),sq=ids.filter(x=>x.t==='q');
    if((sh.length>1||(sh.length&&sq.length))||(g.k==='inf'&&sq.length)){return BT.redeploy(S)} /* selección no válida: se vuelve a preguntar */
    S.redep.st.shift();if(!S.camp.tkUsed)S.camp.tkUsed=[{destiny:0,spynet:0},{destiny:0,spynet:0}];if(g.k==='spy'){S.camp.tkUsed[p].spynet=(S.camp.tkUsed[p].spynet|0)+1}
    for(const x of ids){const o=A.byId(S,x.id);if(!o)continue;o.placed=false;o.x=-9999;o.y=-9999;ev(S,p,`${A.isShip(o)?A.def(o).name:A.sdef(o).name} se retira para recolocarse (${g.k==='inf'?'Infiltrator':'espionaje'})`)}
    S.phase='deploy';S.turn=p;S.dep={sq:0};A.hook(S,'noop');return},
  ai(S,q){const g=S.redep&&S.redep.st[0];if(!g)return ['no'];
    const pts=id=>{const o=A.byId(S,+id.slice(1));return o?(A.isShip(o)?A.def(o).pts||0:A.sdef(o).pts||0):0};
    if(g.k==='inf'){const sh=q.opts.filter(o=>o.id[0]==='s').sort((a,b)=>pts(b.id)-pts(a.id));return sh.length?[sh[0].id]:['no']}
    /* espionaje: 2 escuadrones más baratos reordenados (los más valiosos quedan; recolocarse da posición) */
    const sqs=q.opts.filter(o=>o.id[0]==='q').sort((a,b)=>pts(b.id)-pts(a.id)).slice(0,2);return sqs.length?sqs.map(o=>o.id):['no']}};


/* Master Engineer: con dial, el primer Reparar casco cuesta 2 puntos; III: cada Recuperar escudos permite mover además 1 escudo gratis */
BT.repInit=function(S,s,r,withDial){if(!S.camp||!S.camp.rit)return;const lv=[3,2,1].find(l=>ab(S,s,'me'+l));if(!lv||(lv===1&&!s.cflag))return;
  if(withDial){r.meHull=1;ev(S,s.owner,'Master Engineer: el primer Reparar casco cuesta 2 puntos')}if(lv===3)r.me3=1};


/* Master Coordinator III: los escuadrones activados pueden estar a distancia cercano-lejano (mientras la insignia siga viva) */
BT.mcLong=function(s){const S=window.UI&&window.UI.S;return !(S&&S.camp&&S.camp.rit&&flagsDownS(S,s))};


if(A.promptH){A.promptH.manPick={apply(S,q,sel){const g=S.redep.st[0];if(!sel.length||sel[0]==='no'||!g){S.redep.st.shift();return A.startAfterDeploy(S)}
    const s=A.byId(S,+sel[0].slice(1));const y=(A.yawList(s,1)||[0])[0]|0;const o=[{id:'0',label:'Recto'}];if(y>0)o.push({id:'-1',label:'Giro a la izquierda'},{id:'1',label:'Giro a la derecha'});
    A.decide(S,{p:q.p,kind:'manDir',title:`${A.def(s).name}: maniobra a velocidad 1`,data:{ship:s.id},opts:o,multi:{min:1,max:1}})},ai(S,q){const o=q.opts.find(x=>x.id!=='no');return o?[o.id]:['no']}};
  A.promptH.manDir0=null;A.promptH.manDir={apply(S,q,sel){const g=S.redep.st[0];const s=A.byId(S,q.data.ship);if(s&&g){const sp0=s.speed,mv0=s.moved,act0=S.act;S.act={ship:s.id,step:'move'};
      const r=A.maneuver(S,{speed:1,clicks:[+sel[0]||0]});S.act=act0;s.speed=sp0;s.moved=mv0;if(r&&r.err)ev(S,q.p,'Infiltrator III: maniobra no válida ('+r.err+')');else ev(S,q.p,`Infiltrator III: ${A.def(s).name} hace una maniobra a velocidad 1`);g.n--;if(g.n<=0)S.redep.st.shift()}
    return A.startAfterDeploy(S)},ai(){return ['0']}}}

})(globalThis);
