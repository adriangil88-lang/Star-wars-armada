/* Comandantes (cartas del mod). impl: efecto implementado en el motor. */
(function(G){
const L=[
 ['admiralackbar',"Admiral Ackbar",'rebel',38,"Antes del ataque de una nave amiga: puede atacar solo desde sus zonas izquierda y derecha esta ronda y añadir 2 dados rojos contra naves."],
 ['admiralraddus',"Admiral Raddus",'rebel',26,"Antes de desplegar, aparta 1 nave amiga de valor de mando ≤3; la despliega a distancia 1–2 al inicio de una ronda."],
 ['commandersato',"Commander Sato",'rebel',27,"Nave amiga que ataca a una nave a distancia 1 de un escuadrón amigo: sustituye hasta 2 dados por dados de cualquier color."],
 ['garmbeliblis',"Garm Bel Iblis",'rebel',25,"Tras desplegar, 2 fichas de ronda no consecutivas: en esas rondas cada nave amiga gana fichas de mando = su valor de mando."],
 ['generalcracken',"General Cracken",'rebel',26,"Nave amiga pequeña o mediana que se defiende a velocidad 3+: el ataque se trata como obstruido."],
 ['emperorpalpatine',"Emperor Palpatine",'empire',35,"Tras desplegar, 1 ficha de defensa de cada tipo en la carta; puede descartar una para forzar al enemigo a descartar la ficha equivalente."],
 ['generalromodi',"General Romodi",'empire',20,"Nave amiga que ataca a una nave con ataque obstruido: no quita un dado y añade 1 dado rojo."],
 ['generaltagge',"General Tagge",'empire',25,"Tras desplegar, 2 fichas de ronda no consecutivas: en esas rondas cada nave amiga recupera 1 ficha de defensa descartada."],
 ['grandadmiralthrawn',"Grand Admiral Thrawn",'empire',32,"Elige 3 diales para la carta; al inicio de la fase de naves puede revelar y descartar uno: cada nave amiga gana un dial adicional de ese tipo al activarse."],
 ['grandmofftarkin',"Grand Moff Tarkin",'empire',28,"Al inicio de cada fase de naves eliges 1 comando: cada nave amiga gana una ficha de ese comando."],
 ['generaldodonna',"General Dodonna",'rebel',20,"Antes de dar una carta de daño boca arriba a una nave enemiga: mira las 4 primeras, deja 1 arriba y descarta el resto."],
 ['moffjerjerrod',"Moff Jerjerrod",'empire',23,"En el paso Determinar rumbo de una nave amiga: puede sufrir 1 daño para cambiar el primer valor de giro de su velocidad a «II»."],
 ['generalmadine',"General Madine",'rebel',30,"Al resolver Navegar con dial: +1 valor de giro. Con ficha: cambia la velocidad o +1 valor de giro."],
 ['admiraltarkin',"Admiral Tarkin",'republic',30,"Al inicio de cada fase de naves: descarta 1 ficha de mando de la carta; ganas 1 dial del tipo o cada nave amiga gana una ficha."],
 ['generalrieekan',"General Rieekan",'rebel',34,"Una vez por ronda, una nave o escuadrón único amigo destruido permanece hasta el final de la fase de estado."],
 ['admiralyularen',"Admiral Yularen",'republic',24,"Cuando una nave amiga resuelve un comando Escuadrón, si gastó una ficha de Escuadrón, puede activar 1 escuadrón adicional. Reparar: 2 puntos para que un escuadrón a distancia 1–3 recupere 1 casco."],
 ['kyrstaagate',"Kyrsta Agate",'rebel',20,"Tras desplegar, tu insignia gana 1 ficha de defensa que no sea Scatter. Al defender con velocidad distinta de 0 puedes descartar 1 ficha de defensa (aunque esté agotada) para resolver su efecto; cada tipo una vez por ataque."],
 ['bailorgana',"Bail Organa",'republic',28,"Cuando una nave amiga revela un comando: descarta hasta 1 ficha de cada tipo de la carta; gana 1 dial adicional de ese tipo."],
 ['leiaorgana',"Leia Organa",'rebel',28,"Una nave que resuelve un comando con dial y no ha resuelto otro esta ronda: lo resuelve como si gastara también una ficha."],
 ['luminaraunduli',"Luminara Unduli",'republic',25,"Tras gastar fichas de defensa, una nave o escuadrón amigo que se defiende: recupera una ficha no gastada o una de otra nave a distancia 1–5."],
 ['monmothma',"Mon Mothma",'rebel',27,"Nave amiga que resuelve el efecto de la ficha de Evadir: puede cancelar 1 dado a alcance medio o relanzar 1 dado adicional a alcance corto o distancia 1."],
 ['obiwankenobi',"Obi-Wan Kenobi",'republic',28,"Nave amiga que se defiende y gasta una ficha de desvío preparada: reduce el daño total en 1."],
 ['admiralkonstantine',"Admiral Konstantine",'empire',23,"Al inicio de la fase de estado: naves enemigas a distancia 1–5 de 2 naves amigas: puede cambiar su velocidad ±1 o descartar su ficha de navegar."],
 ['plokoon',"Plo Koon",'republic',26,"Mientras un escuadrón amigo ataca a una nave a distancia 1–3 de una nave amiga, el atacante puede añadir 1 dado azul con icono de precisión a su reserva; ese dado no puede relanzarse ni cambiarse. Los escuadrones amigos sin Adept ganan Grit mientras estén a distancia 1 de un escuadrón amigo con Adept."],
 ['admiralmotti',"Admiral Motti",'empire',24,"Casco +1 (pequeñas), +2 (medianas), +3 (grandes) a las naves amigas."],
 ['admiraltrench',"Admiral Trench",'separatist',36,"Elige 4 diales; al inicio de la fase de naves revela uno: las naves amigas con solo ficha de ese tipo resuelven como si gastaran dial y ficha."],
 ['admiralozzel',"Admiral Ozzel",'empire',20,"En el paso Determinar rumbo de cada nave amiga: puede cambiar su velocidad en 1."],
 ['countdooku',"Count Dooku",'separatist',30,"Al inicio de cada fase de naves descarta 1 ficha de la carta: cada nave enemiga gana una ficha de asalto de ese comando."],
 ['admiralpiett',"Admiral Piett",'empire',22,"Nave amiga que gasta solo una ficha de mando: puedes agotar la carta para resolverlo como si hubiera gastado un dial."],
 ['generalgrievous',"General Grievous",'separatist',20,"Cuando una nave o escuadrón amigo es destruido: otra nave/escuadrón único amigo a distancia 1–5 prepara o recupera una ficha de defensa."],
 ['admiralscreed',"Admiral Screed",'empire',26,"Una vez por activación, una nave amiga atacando puede gastar 1 dado para cambiarlo a un icono de impacto crítico."],
 ['kraken',"Kraken",'separatist',30,"Una vez por activación, nave amiga atacando con otra nave amiga a corto-medio alcance del defensor: cambia 1 dado a cualquier icono."],
 ['admiralsloane',"Admiral Sloane",'empire',24,"Escuadrón amigo atacando: puede gastar 1 dado con icono de acierto para gastar 1 ficha de defensa del defensor; contra naves relanza 1 dado de crítico."],
 ['martuuk',"Mar Tuuk",'separatist',28,"Nave amiga atacando una zona con al menos 1 escudo: +1 dado rojo. Si la zona no tiene escudos, el atacante cancela 1 dado tras tirar."],
 ['darthvader',"Darth Vader",'empire',36,"Nave amiga atacando: puede gastar 1 ficha de defensa para relanzar cualquier número de dados."],
 ['tf1726',"TF-1726",'separatist',26,"Una vez por activación, nave amiga atacando: +1 dado negro por cada ficha de asalto del defensor (máx. 2)."],
];
const CMD={};for(const [id,name,faction,pts,txt] of L)CMD[id]={id,name,faction,pts,txt,impl:false,img:'assets/cmd/'+id+'.jpg'};
G.CMD=CMD;

/* ---------- motor de comandantes ---------- */
const A=()=>G.Armada;
const flagOf=(S,p)=>S.ships.find(s=>s.owner===p&&s.flag&&!s.destroyed);
const cmdId=(S,p)=>S.cmdr&&S.cmdr[p]&&flagOf(S,p)?S.cmdr[p]:null;
const sizeHull={small:1,medium:2,large:3};
Object.assign(CMD.admiralmotti,{impl:true});
Object.assign(CMD.generalromodi,{impl:true});
Object.assign(CMD.generalcracken,{impl:true});
Object.assign(CMD.martuuk,{impl:true});
for(const k of ['grandmofftarkin','commandersato','garmbeliblis','generaltagge','generaldodonna'])CMD[k].impl=true;CMD.plokoon.impl=true;for(const k of ['admiralscreed','kraken','darthvader','admiralozzel'])CMD[k].impl=true;CMD.plokoon.partial=false;CMD.luminaraunduli.impl=true;CMD.monmothma.impl=true;CMD.monmothma.partial=true;CMD.luminaraunduli.partial=true;
const Ar=()=>G.Armada;
Object.assign(Ar(),{
 cmdIs(S,p,id){return cmdId(S,p)===id},
 /* flota -> nave insignia: la nave no flotilla más cara */
 initCmd(S,cfg){S.cmdr=[null,null];cfg.fleets.forEach((f,p)=>{const DEFC={rebel:'generaldodonna',empire:'generalromodi',republic:'luminaraunduli',separatist:'martuuk'};const cid=(f.cmdr&&CMD[f.cmdr])?f.cmdr:DEFC[f.faction];if(!cid)return;/* RRG: toda flota tiene exactamente un comandante; si la flota no lo trae se le asigna el más barato implementado de su facción */
   const c=S.ships.filter(s=>s.owner===p&&!G.SHIPS[s.key].flot).sort((a,b)=>G.SHIPS[b.key].pts-G.SHIPS[a.key].pts)[0];if(!c)return;
   S.cmdr[p]=cid;c.flag=1;
   if(cid==='admiralmotti')for(const s of S.ships)if(s.owner===p){const b=sizeHull[G.SHIPS[s.key].size]||0;s.hmax+=b;s.mb=b}})},
 onShipDestroyed(S,s){if(!s.flag||!S.cmdr||!S.cmdr[s.owner])return;
   if(S.cmdr[s.owner]==='admiralmotti')for(const o of S.ships)if(o.owner===s.owner&&!o.destroyed&&o.mb){o.hmax-=o.mb;o.mb=0;if(o.dmg.length>=o.hmax)Ar().destroyShip(S,o)}},
 cmdObstruct(S,att,t){return cmdId(S,t.owner)==='generalcracken'&&(t.speed>=3)&&(G.SHIPS[t.key].size==='small'||G.SHIPS[t.key].size==='medium')},
 cmdPool(S,att,t,pool){if(cmdId(S,att.owner)==='martuuk'&&t.o.shields[t.zone]>=1)pool.push('r')},
 cmdAtk(S,att,t,atk){
   if(Ar().isShip(att)&&Ar().isShip(t.o)&&cmdId(S,att.owner)==='admiralackbar'&&att.cu&&att.cu.ackMode){atk.dice.push(Ar().rollDie(S,'r'),Ar().rollDie(S,'r'));Ar().ev(S,'cmd','Admiral Ackbar: +2 dados rojos (ataque desde zona lateral)',{who:att.owner})}
   if(!Ar().isShip(att)&&Ar().isShip(t.o)&&cmdId(S,att.owner)==='plokoon'&&S.ships.some(sh=>sh.owner===att.owner&&!sh.destroyed&&G.polyDist(G.circlePoly(att.x,att.y,0.5),Ar().basePoly(sh))<=G.MM.DIST[2])){atk.dice.push({c:'b',f:'A',fixed:1});Ar().ev(S,'cmd','Plo Koon: +1 dado azul con precisión',{who:att.owner})}
   if(!Ar().isShip(att)||!Ar().isShip(t.o))return;
   if(cmdId(S,att.owner)==='martuuk'&&t.o.shields[t.zone]===0&&atk.dice.length){
   let bi=0,bv=1e9;atk.dice.forEach((d,i)=>{const v=({H:1,C:1,HC:2,A:0.2,B:0})[d.f]||0;if(v<bv){bv=v;bi=i}});atk.dice.splice(bi,1);
   Ar().ev(S,'cmd','Mar Tuuk: el atacante cancela 1 dado (defensor sin escudos)',{who:att.owner})}},
 /* decisión pendiente genérica */
 cmdShipStart(S){S.askQ=[];Ar().cmdRoundStart(S);if(Ar().upShipStart)Ar().upShipStart(S);for(const p of [S.first,1-S.first]){
   if(cmdId(S,p)==='grandmofftarkin')S.askQ.push({p,kind:'tarkinGM',title:'Gran Moff Tarkin: elige un comando (cada nave amiga gana la ficha)',opts:[['nav','🧭 Navegar'],['sq','🛩 Escuadrón'],['rep','🔧 Reparar'],['con','🎯 Concentrar']].map(([id,label])=>({id,label}))}) }
   Ar().nextAsk(S)},
 nextAsk(S){if(S.ask)return;S.ask=S.askQ&&S.askQ.length?S.askQ.shift():null},
 answer(S,id){const q=S.ask;if(!q||!q.opts.some(o=>o.id===id))return {err:'respuesta no válida'};if(['chaff','fleetcmd','commsnet','resupply'].includes(q.kind)){Ar().upAnswer(S,q,id);if(S.ask===q)S.ask=null;Ar().nextAsk(S);return {ok:1}}
   if(q.kind==='agate'){const f=flagOf(S,q.p);if(f&&id!=='scatter'){f.def=f.def||[];f.def.push({t:id,st:'ready'})}Ar().ev(S,'cmd','Kyrsta Agate: la insignia gana una ficha de defensa '+id,{who:q.p})}
   if(q.kind==='tarkinGM'){for(const s of S.ships)if(s.owner===q.p&&!s.destroyed)Ar().gainToken(S,s,id);
     Ar().ev(S,'cmd',`Gran Moff Tarkin: cada nave amiga gana una ficha de ${({nav:'Navegar',sq:'Escuadrón',rep:'Reparar',con:'Concentrar'})[id]}`,{who:q.p})}
   if(q.kind==='roundTok'){S.rt=S.rt||[null,null];S.rt[q.p]=id.split(',').map(Number);Ar().ev(S,'cmd',`${CMD[S.cmdr[q.p]].name}: rondas ${id.replace(',',' y ')}`,{who:q.p})}
   S.ask=null;Ar().nextAsk(S);return {ok:1}}, // v246: faltaba S.ask=null → la decisión no se cerraba nunca (Kyrsta Agate, Garm Bel Iblis, Tagge, Gran Moff Tarkin bloqueaban la partida)
 aiAnswer(S){const q=S.ask;if(!q)return null;if(['chaff','fleetcmd','commsnet','resupply'].includes(q.kind))return Ar().upAiAnswer(S,q);if(q.kind==='roundTok')return '2,4';if(q.kind==='tarkinGM'){const own=S.ships.filter(s=>s.owner===q.p&&!s.destroyed).length;return 'con'}return q.opts[0].id},
 gainToken(S,s,c){if(s.toks[c]>0)return;s.toks[c]=1;const CM=['nav','sq','rep','con'];const n=CM.filter(k=>s.toks[k]>0).length;
   if(n>G.SHIPS[s.key].cmd){const drop=CM.find(k=>k!==c&&s.toks[k]>0);if(drop)s.toks[drop]=0}}
});


Object.assign(Ar(),{
 /* tras desplegar: Garm Bel Iblis / Tagge eligen 2 rondas no consecutivas */
 cmdAfterDeploy(S){S.rt=[null,null];S.askQ=S.askQ||[];const pairs=['1,3','1,4','1,5','1,6','2,4','2,5','2,6','3,5','3,6','4,6'];
   for(const p of [S.first,1-S.first]){const id=cmdId(S,p);if(id==='garmbeliblis'||id==='generaltagge')
     S.askQ.push({p,kind:'roundTok',title:`${CMD[id].name}: elige 2 rondas no consecutivas para su efecto`,opts:pairs.map(x=>({id:x,label:'Rondas '+x.replace(',',' y ')}))})}
   for(const p of [S.first,1-S.first])if(cmdId(S,p)==='kyrstaagate')S.askQ.push({p,kind:'agate',title:'Kyrsta Agate: elige la ficha de defensa (no Scatter) que gana la insignia',opts:[['brace','Brace'],['contain','Contain'],['evade','Evade'],['redirect','Redirect'],['salvo','Salvo']].map(([id,label])=>({id,label}))});
   Ar().nextAsk(S)},
 cmdRoundStart(S){for(const p of [0,1]){const id=cmdId(S,p);if(!id||!S.rt||!S.rt[p]||!S.rt[p].includes(S.round))continue;
   if(id==='garmbeliblis'){for(const s of S.ships)if(s.owner===p&&!s.destroyed){for(const c of ['con','nav','sq','rep']){const n=['nav','sq','rep','con'].filter(k=>s.toks[k]>0).length;if(n>=G.SHIPS[s.key].cmd)break;if(!s.toks[c])s.toks[c]=1}}
     Ar().ev(S,'cmd','Garm Bel Iblis: las naves amigas ganan fichas de mando',{who:p})}
   if(id==='generaltagge'){let n=0;for(const s of S.ships)if(s.owner===p&&!s.destroyed){const t=s.def.find(d=>d.st==='gone');if(t){t.st='ready';n++}}
     Ar().ev(S,'cmd',`General Tagge: ${n} ficha(s) de defensa recuperada(s)`,{who:p})}}},
 cmdDodonna(S,s,c,draw){const o=1-s.owner;if(cmdId(S,o)!=='generaldodonna')return c;
   const top=[c];for(let i=0;i<3;i++){if(!S.deck.length&&!S.discard.length)break;top.push(draw(S))}
   const rank={'Structural Damage':9,'Injured Crew':8,'Projector Misaligned':7,'Shield Failure':6,'Life Support Failure':5,'Comm Noise':4};
   top.sort((a,b)=>(rank[b.n]||0)-(rank[a.n]||0));const pick=top.shift();for(const x of top)S.discard.push(x);
   Ar().ev(S,'cmd','General Dodonna: elige la carta de daño entre las 4 primeras',{who:o});return pick},
 /* Sato / Plo Koon: reserva de dados al atacar */
 cmdDice(S,att,t,pool){const aShip=Ar().isShip(att);const D=G.MM.DIST;
   if(aShip&&Ar().isShip(t.o)&&cmdId(S,att.owner)==='commandersato'){
     const sqNear=S.sqs.some(q=>q.owner===att.owner&&!q.destroyed&&G.polyDist(G.circlePoly(q.x,q.y,0.5),G.circlePoly(t.o.x,t.o.y,0.5))<=D[0]+30);
     // distancia 1 entre el defensor y un escuadrón amigo (aprox. por base)
     const near=S.sqs.some(q=>q.owner===att.owner&&!q.destroyed&&G.polyDist(G.circlePoly(q.x,q.y,0.5),Ar().basePoly(t.o))<=D[0]);
     if(near){let n=0;for(let i=0;i<pool.length&&n<2;i++)if(pool[i]!=='r'){pool[i]='r';n++}if(n)Ar().ev(S,'cmd',`Comandante Sato: ${n} dado(s) sustituido(s) por rojos`,{who:att.owner})}}}
});

const dval=(d,vsShip)=>({H:1,C:vsShip?1:0,HC:vsShip?2:1,A:0.2,B:0})[d.f]||0;
Object.assign(Ar(),{
 /* modificaciones de dados disponibles por comandante (la nave atacante; una vez por activación) */
 cmdMods(S){const a=S.atk;if(!a||a.step!=='mod')return [];const att=Ar().byId(S,a.att);if(!Ar().isShip(att))return [];att.cu=att.cu||{};
  const out=[];const id=cmdId(S,att.owner);if(!id||!a.dice.length)return out;
  if(id==='admiralscreed'&&!att.cu.screed&&a.dice.length>=2)out.push({k:'screed',label:'Screed: gasta un dado → otro pasa a ✹'});
  if(id==='kraken'&&!att.cu.kraken&&S.ships.some(o=>o.owner===att.owner&&o!==att&&!o.destroyed)&&a.band<=2){
    const tgt=Ar().byId(S,a.tgt);const D=G.MM.DIST;
    if(S.ships.some(o=>o.owner===att.owner&&o!==att&&!o.destroyed&&G.polyDist(Ar().basePoly(o),Ar().isShip(tgt)?Ar().basePoly(tgt):G.circlePoly(tgt.x,tgt.y,17.5))<=D[2]))
      for(const [f,l] of [['H','✸'],['C','✹'],['A','◎']])out.push({k:'kraken',face:f,label:'Kraken: cambia un dado a '+l})}
  if(id==='darthvader'&&!att.cu.vader&&att.def.some(t=>t.st!=='gone'))out.push({k:'vader',label:'Vader: gasta una ficha de defensa → relanza dados vacíos'});
  return out},
 cmdMod(S,act){const a=S.atk;if(!a||a.step!=='mod')return {err:'paso'};const att=Ar().byId(S,a.att);const tgt=Ar().byId(S,a.tgt);const vs=Ar().isShip(tgt);
  if(!Ar().isShip(att))return {err:'solo naves'};att.cu=att.cu||{};
  const ok=Ar().cmdMods(S).find(m=>m.k===act.k&&(!m.face||m.face===act.face));if(!ok)return {err:'no disponible'};
  const worst=ex=>{let bi=-1,bv=1e9;a.dice.forEach((d,i)=>{if(i===ex||d.fixed)return;const v=dval(d,vs);if(v<bv){bv=v;bi=i}});return bi};
  if(act.k==='screed'){const i1=worst(-1);a.dice.splice(i1,1);const i2=worst(-1);if(i2<0)return {err:'sin dados'};a.dice[i2]={c:a.dice[i2].c,f:'C'};att.cu.screed=1;
    Ar().ev(S,'cmd','Admiral Screed: gasta un dado y cambia otro a ✹',{who:att.owner});return {ok:1}}
  if(act.k==='kraken'){const i=worst(-1);if(i<0)return {err:'sin dados'};a.dice[i]={c:a.dice[i].c,f:act.face};att.cu.kraken=1;
    Ar().ev(S,'cmd','Kraken: cambia un dado',{who:att.owner});return {ok:1}}
  if(act.k==='vader'){const t=att.def.find(x=>x.st==='ready')||att.def.find(x=>x.st==='exh');if(!t)return {err:'sin fichas'};
    t.st=t.st==='ready'?'exh':'gone';let n=0;a.dice=a.dice.map(d=>{if(!d.fixed&&dval(d,vs)<0.5){n++;return Ar().rollDie(S,d.c)}return d});att.cu.vader=1;
    Ar().ev(S,'cmd',`Darth Vader: ${n} dado(s) relanzado(s)`,{who:att.owner});return {ok:1}}
  return {err:'?'}}
});

/* Grievous (destruidos amigos → otra nave a distancia 1–5 prepara/recupera una ficha de defensa) y Agate (ficha inicial) */
Object.assign(Ar(),{
 cmdGrievous(S,o){const p=o.owner;if(cmdId(S,p)!=='generalgrievous')return;
  const isShip=!!G.SHIPS[o.key];const poly=isShip?Ar().basePoly(o):G.circlePoly(o.x,o.y,G.MM.SQ_R);
  const cand=S.ships.filter(s=>s!==o&&!s.destroyed&&s.owner===p&&s.def.some(t=>t.st!=='ready')&&G.polyDist(Ar().basePoly(s),poly)<=G.MM.DIST[4])
   .sort((a,b)=>G.polyDist(Ar().basePoly(a),poly)-G.polyDist(Ar().basePoly(b),poly));
  const s=cand[0];if(!s)return;const t=s.def.find(d=>d.st==='exh')||s.def.find(d=>d.st==='gone');t.st='ready';
  Ar().ev(S,'cmd',`General Grievous: ${Ar().def(s).name} recupera una ficha de defensa`,{who:p})}
});
Object.assign(CMD.generalgrievous,{impl:true});CMD.admiralackbar.impl=true;CMD.admiralackbar.partial=false;CMD.kyrstaagate.impl=true;CMD.kyrstaagate.partial=false;Object.assign(CMD.obiwankenobi,{impl:true});
})(typeof globalThis!=='undefined'?globalThis:window);
