/* Habilidades únicas de los escuadrones "as" (texto leído de assets/sq/*.jpg).
   Las decisiones opcionales se resuelven de forma automática con una heurística razonable. */
(function(){const G=globalThis;
const A=()=>G.Armada,M=()=>G.MM;
const R=()=>A();
const key=o=>o&&o.key;
const isSh=o=>R().isShip(o);
const poly=o=>isSh(o)?R().basePoly(o):G.circlePoly(o.x,o.y,M().SQ_R);
const dist=(a,b)=>G.polyDist(poly(a),poly(b));            // distancia borde a borde (px)
const d1=(a,b)=>a!==b&&dist(a,b)<=M().DIST[0];
const d12=(a,b)=>a!==b&&dist(a,b)<=M().DIST[1];
const alive=S=>S.sqs.filter(q=>!q.destroyed&&!q.reserve);
const friends=(S,q)=>alive(S).filter(o=>o.owner===q.owner&&o!==q);
const foesSq=(S,q)=>alive(S).filter(o=>o.owner!==q.owner);
const foesShip=(S,q)=>S.ships.filter(s=>!s.destroyed&&s.owner!==q.owner);
const hasAce=(S,owner,k,from,fn)=>alive(S).filter(o=>o.owner===owner&&o.key===k&&(!from||fn(from,o)));
const hurtSq=(S,q,n,why)=>{if(!q||q.destroyed||n<=0)return;q.hull-=n;R().ev(S,'obj',`${R().sdef(q).name} sufre ${n} de daño (${why})`,{who:q.owner});if(q.hull<=0){q.hull=0;R().destroySq(S,q)}};
const hurtAny=(S,o,n,why)=>{if(isSh(o)){if(o.destroyed)return;R().damageSimple(S,o,n);R().ev(S,'obj',`${R().def(o).name} sufre ${n} de daño (${why})`,{who:o.owner});if(o.dmg.length>=o.hmax)R().destroyShip(S,o)}else hurtSq(S,o,n,why)};
const blanks=a=>a.dice.map((d,i)=>[d,i]).filter(([d])=>!d.fixed&&d.f==='B').map(([,i])=>i);
const rerollBlanks=(S,a,n)=>{let c=0;for(const i of blanks(a)){if(c>=n)break;a.dice[i]=R().rollDie(S,a.dice[i].c);c++}return c};
const uniq=q=>!!(G.SQUADS[q.key]&&G.SQUADS[q.key].uniq);
const readied=o=>isSh(o)?(o.def||[]).some(t=>t.st==='ready'):false;

/* ---- obstrucción ---- */
function aceObs(S,att,t){let ob=t.m.obstructed;const tg=t.o;
  if(!isSh(att)&&key(att)==='separatisttridis')return false;
  if(!isSh(tg)&&key(tg)==='empireintciena')ob=true;
  if(!isSh(att)&&!isSh(tg)&&!uniq(tg)&&hasAce(S,tg.owner,'republicdeltaluminara',att,d1).length)ob=true;
  return ob}

/* ---- tirada de ataque: dados extra, relanzamientos, cambios de cara ---- */
function aceAtk(S,att,t,atk){const tg=t.o,k=key(att);
  if(isSh(att)){if(R().aceDecideAtk)R().aceDecideAtk(S,att,t,atk);return}
  const tShip=isSh(tg);
  if(!tShip&&key(tg)==='separatistvulturedfs'&&t.m.obstructed){const i=atk.dice.findIndex(d=>!d.fixed&&(d.f==='H'||d.f==='HC'));if(i>=0)atk.dice[i]=R().rollDie(S,atk.dice[i].c)}
  if(k==='separatisthyenabaktoid'&&tShip&&hasAce(S,att.owner,'x',att,()=>false).length===0&&friends(S,att).some(o=>R().hasKw(S,o,'bomber')&&dist(o,tg)<=M().DIST[0])){const i=blanks(atk)[0];if(i!==undefined)atk.dice[i]={c:atk.dice[i].c,f:'A',fixed:true}}
  if(k==='rebelxwingwedge'&&!tShip&&tg.activated){atk.dice.push(R().rollDie(S,'b'),R().rollDie(S,'b'));R().ev(S,'obj','Wedge Antilles: +2 dados azules contra escuadrón activado',{who:att.owner})}
  if(k==='empireyv666bossk'&&att.hull<=6){atk.dice.push({c:'b',f:'A',fixed:true});R().ev(S,'obj','Bossk: +1 dado azul (precisión)',{who:att.owner})}
  if(k==='rebelxwingluke'&&tShip){atk.noShield=true;R().ev(S,'obj','Luke Skywalker: el defensor se trata sin escudos',{who:att.owner})}
  if(R().aceDecideAtk)R().aceDecideAtk(S,att,t,atk);
  // Howlrunner: escuadrones aliados con Swarm cerca atacando a un escuadrón
  if(!tShip&&R().hasKw(S,att,'swarm')&&k!=='empiretiehowlrunner'&&hasAce(S,att.owner,'empiretiehowlrunner',att,d1).length){atk.dice.push(R().rollDie(S,'b'));R().ev(S,'obj','Howlrunner: +1 dado azul',{who:att.owner})}
}

/* ---- daño total ---- */
function aceDmg(S,att,tgt,a,total,ic,tShip,aShip){
  if(!aShip&&key(att)==='separatistbelbullabgrievous'&&!readied(tgt)&&!(tShip&&R().hasKw(S,att,'bomber'))&&!R().sdef(att).kw.critdmg)total=Math.max(total,ic.H+ic.C);
  if(!tShip&&total>0){ // Biggs: reduce 1 y un escolta aliado sufre 1
    const b=hasAce(S,tgt.owner,'rebelxwingbiggs',tgt,d1).filter(o=>o!==tgt)[0];
    if(b&&R().hasKw(S,tgt,'escort')){const e=friends(S,b).filter(o=>o!==tgt&&d1(b,o)&&R().hasKw(S,o,'escort'))[0];if(e){total--;R().ev(S,'obj','Biggs Darklighter: reduce el daño en 1',{who:tgt.owner});hurtSq(S,e,1,'Biggs')}}}
  return total}

/* ---- después del ataque ---- */
const lumH={apply(S,q,sel){const c=(S.lumC||[])[+sel[0]];if(!c)return;const o=R().byId(S,c[0]);if(!o)return;const t=o&&(o.def||[]).find(x=>x.t===c[1]&&x.st==='exh');if(t){t.st='ready';R().ev(S,'cmd',`Luminara Unduli: ${R().isShip(o)?R().def(o).name:R().sdef(o).name} prepara su ficha ${t.t}`,{who:q.p})}},ai(S,q){return ['0']}};
function aceAfter(S,att,tgt,a,total){
  const tShip=isSh(tgt);
  if(R().cmdIs&&R().cmdIs(S,tgt.owner,'luminaraunduli')&&(tShip||(R().sdef(tgt).uniq||R().sdef(tgt).unique))&&(a.spentTypes||[]).length<2){
    const ex=(o,skip)=>(o.def||[]).filter(x=>x.st==='exh'&&!(skip||[]).includes(x));
    if(R().isHuman&&R().isHuman(S,tgt.owner)&&!S.ask){const M0=G.MM,cands=[];ex(tgt,a.spentToks).forEach(x=>cands.push([tgt,x]));
      for(const o of S.ships.filter(o=>o!==tgt&&!o.destroyed&&o.owner===tgt.owner&&G.polyDist(poly(tgt),R().basePoly(o))<=M0.DIST[4]))ex(o).forEach(x=>cands.push([o,x]));
      if(cands.length>1){S.lumC=cands.map(([o,x])=>[o.id,x.t]);if(!R().promptH.lumPick)R().promptH.lumPick=lumH;R().decide(S,{p:tgt.owner,kind:'lumPick',title:'Luminara Unduli: elige la ficha de defensa agotada que preparas',data:{},opts:cands.map(([o,x],i)=>({id:String(i),label:`${o===tgt?'(esta nave)':R().isShip(o)?R().def(o).name:R().sdef(o).name}: ${x.t}`})),noSkip:true});return}}
    let t=ex(tgt,a.spentToks)[0],who=tgt;
    if(!t){const M=G.MM;const o2=S.ships.filter(o=>o!==tgt&&!o.destroyed&&o.owner===tgt.owner&&ex(o).length&&G.polyDist(poly(tgt),R().basePoly(o))<=M.DIST[4]).sort((x,y)=>R().def(y).pts-R().def(x).pts)[0];if(o2){who=o2;t=ex(o2)[0]}}
    if(t){t.st='ready';R().ev(S,'cmd',`Luminara Unduli: ${tgt===who?'recupera':'prepara a '+R().def(who).name+' '}una ficha de defensa`,{who:tgt.owner})}}
  if(!isSh(att)){const k=key(att);
    if(!tShip&&key(att)==='rebelbwingten'&&a.dice.some(d=>d.c==='b'&&d.f==='C'))for(const o of foesSq(S,att).filter(o=>o!==tgt&&d1(tgt,o)))hurtSq(S,o,1,'Ten Numb');
    if(k==='republicdeltaanakin'&&!tShip&&total>0)for(const o of foesSq(S,att).filter(o=>o!==tgt&&d1(tgt,o)).slice(0,2))hurtSq(S,o,1,'Anakin Skywalker');
    if(k==='rebelywingdutch'&&!tShip&&total>0&&!tgt.destroyed){if(tgt.activated)hurtSq(S,tgt,1,'Dutch Vander');else{tgt.activated=true;R().ev(S,'obj','Dutch Vander: el escuadrón queda activado',{who:att.owner})}}
    if(k==='rebelscurrgnym'&&tShip&&a.dice.some(d=>d.c==='b'&&d.f==='C')){const live=(tgt.def||[]).map((x,i)=>({x,i})).filter(z=>z.x.st!=='gone');
      if(live.length){if(R().isHuman&&R().isHuman(S,att.owner)&&live.length>1&&!S.ask){if(!R().promptH.nymTok)R().promptH.nymTok={apply(S,q,sel){const sh=R().byId(S,q.data.tgt);const t=sh&&sh.def[+sel[0]];if(t&&t.st!=='gone'){t.st='gone';R().ev(S,'obj','Nym: descarta la ficha '+t.t,{who:q.p})}},ai(S,q){const o=['evade','redirect','brace','contain','scatter','salvo'];const sh=R().byId(S,q.data.tgt);return [q.opts.slice().sort((x,y)=>o.indexOf(sh.def[+x.id].t)-o.indexOf(sh.def[+y.id].t))[0].id]}};
        R().decide(S,{p:att.owner,kind:'nymTok',title:'Nym: elige y descarta 1 ficha de defensa del defensor',data:{tgt:tgt.id},opts:live.map(z=>({id:String(z.i),label:z.x.t+(z.x.st==='exh'?' (agotada)':'')})),noSkip:true})}
      else{const t=(live.find(z=>z.x.st==='ready')||live[0]).x;t.st='gone';R().ev(S,'obj','Nym: descarta una ficha de defensa',{who:att.owner})}}}
    if(tShip&&!tgt.destroyed&&a.tZone&&a.dice.some(d=>d.f==='C'||d.f==='HC')&&R().hasKw(S,att,'bomber')&&hasAce(S,att.owner,'rebelywingnorra',att,(x,n)=>x===n||d1(x,n)).length&&tgt.shields[a.tZone]>0){tgt.shields[a.tZone]--;R().ev(S,'obj','Norra Wexley: el crítico quita 1 escudo',{who:att.owner})}
    // Soontir: un escuadrón trabado que ataca a otro pierde 1
    if(!a.isCounter&&!att.destroyed)for(const s of hasAce(S,1-att.owner,'empireintsoontir',att,d1))if(s!==tgt)hurtSq(S,att,1,'Soontir Fel');
  }}

/* ---- activación / movimiento / fin ---- */
function aceActivate(S,q){if(R().aceDecideActivate)R().aceDecideActivate(S,q)}
function aceMoved(S,q){
  if(R().aceDecideMoved)R().aceDecideMoved(S,q);
  if(key(q)==='empiretiemauler')for(const o of R().engaged(S,q))hurtSq(S,o,1,'Mauler Mithel')}
function aceEnd(S,q){
  if(!q||q.destroyed)return;
  for(const p of hasAce(S,1-q.owner,'separatisttriphlacc',q,d1))hurtSq(S,q,1,'Phlac-Arphocc');}

/* ---- auras de contraataque / pericia ---- */
function counterOf(S,q){let c=R().sdef(q).kw.counter||0;
  if(hasAce(S,q.owner,'empirejumpmasterdengar',q,d12).filter(o=>o!==q).length)c=c?c+1:1;
  if(!c&&!uniq(q)&&hasAce(S,q.owner,'republicdeltaplo',q,d1).filter(o=>o!==q).length)c=1;
  return c}
function aceAdept(S,q){return(R().hasKw(S,q,'escort')&&hasAce(S,q.owner,'rebelxwinghera',q,d12).filter(o=>o!==q).length)?1:0}
function aceSqStart(S){if(R().aceDecideSqStart)R().aceDecideSqStart(S)}

/* ---- objetivos legales ---- */
function install(){const Ar=A();if(!Ar||Ar._aces)return;Ar._aces=1;
  const lt=Ar.legalTargets;Ar.legalTargets=function(S,att,zone,viaCmd){let r=lt.call(this,S,att,zone,viaCmd);
    if(!isSh(att)){
      if(key(att)==='empireintvult'&&!(S.atk&&S.atk.isCounter))r=[];
      const eng=R().engaged(S,att);
      r=r.filter(t=>!(!isSh(t.o)&&key(t.o)==='empiretievalen'&&eng.some(e=>e!==t.o)))}
    return r};
  Object.assign(Ar,{counterOf,aceAdept,aceSqStart,aceObs,aceAtk,aceDmg,aceAfter,aceActivate,aceMoved,aceEnd})}

/* ---- mejoras: Repair Crews, G-7X, ECM ---- */
function installUp(){const Ar=A();if(Ar._up2)return;Ar._up2=1;
  const upU=(s,id)=>(s.up||[]).find(u=>u.id===id);
  const rv=Ar.upReveal;Ar.upReveal=function(S,s){const r=rv?rv.call(this,S,s):undefined;
    if(s&&!s.destroyed&&s.rev==='rep'&&upU(s,'repaircrews')){const near=S.ships.filter(o=>!o.destroyed&&o.owner===s.owner&&o.dmg.length&&(o===s||G.polyDist(Ar.basePoly(s),Ar.basePoly(o))<=G.MM.DIST[1])).sort((a,b)=>b.dmg.length-a.dmg.length)[0];
      if(near){const c=near.dmg.pop();S.discard.push({n:c.n,t:c.t});Ar.ev(S,'upg',`Repair Crews: ${Ar.def(near).name} descarta 1 carta de daño`,{who:s.owner})}}
    return r};
  const cad=Ar.cmdAfterDeploy;Ar.cmdAfterDeploy=function(S){const r=cad?cad.call(this,S):undefined;
    /* G7-X: ficha de pozo gravitatorio colocada en cualquier punto; las naves desplegadas a distancia 1–3 de ella tienen velocidad 0 */
    S.wellTok=S.wellTok||[];const M=G.MM,Ar2=Ar;
    const apply=(p,x,y)=>{S.wellTok.push({x,y,owner:p});let n=0;for(const o of S.ships){if(o.destroyed)continue;if(G.polyDist(Ar2.basePoly(o),G.circlePoly(x,y,1))<=M.DIST[2]){o.speed=0;n++}}
      Ar2.ev(S,'upg',`G7-X: ficha de pozo gravitatorio colocada; ${n} nave(s) a distancia 1–3 se despliegan con velocidad 0`,{who:p})};
    S.wellQ=[];for(const p of [S.first,1-S.first]){const g=S.ships.find(s=>s.owner===p&&!s.destroyed&&upU(s,'g7xgravwellprojector'));if(!g)continue;
      if(Ar.isHuman&&Ar.isHuman(S,p)){S.wellQ.push(p);continue}
      const foes=S.ships.filter(s=>s.owner!==p&&!s.destroyed);if(!foes.length)continue;const f=foes.sort((a,b)=>Ar.def(b).pts-Ar.def(a).pts)[0];apply(p,f.x,f.y)}
    Ar.wellNext=function(S){const p=(S.wellQ||[]).shift();if(p===undefined)return;const opts=[];const nm=['Fila 1','Fila 2','Fila 3'],cm=['izquierda','centro','derecha'];
      for(let i=0;i<9;i++){const x=M.W*(0.15+0.35*(i%3)),y=M.H*(0.15+0.35*((i/3)|0));const n=S.ships.filter(o=>!o.destroyed&&G.polyDist(Ar.basePoly(o),G.circlePoly(x,y,1))<=M.DIST[2]);
        opts.push({id:'w'+i,label:`${nm[(i/3)|0]}, ${cm[i%3]} (${n.filter(o=>o.owner!==p).length} enemiga(s) / ${n.filter(o=>o.owner===p).length} propia(s) a distancia 1–3)`})}
      Ar.decide(S,{p,kind:'wellPos',title:'G7-X Grav Well Projector: coloca la ficha de pozo gravitatorio',data:{},opts,noSkip:true})};
    Ar.promptH.wellPos={apply(S,q,sel){const i=+String(sel[0]).slice(1)||0;apply(q.p,M.W*(0.15+0.35*(i%3)),M.H*(0.15+0.35*((i/3)|0)));Ar.wellNext(S)},ai(S,q){return ['w4']}};
    if(S.wellQ.length)Ar.wellNext(S);
    return r};
  Ar.ecmAvail=(S,tgt,a)=>{const u=(tgt.up||[]).find(u=>u.id==='electroniccountermeasures');return !!u&&!u.ex&&!a.ecmUsed};
  Ar.ecmUse=(S,tgt,a,i)=>{const u=(tgt.up||[]).find(u=>u.id==='electroniccountermeasures');if(!u||u.ex||a.ecmUsed)return;u.ex=true;a.ecmUsed=1;a.locked=a.locked.filter(x=>x!==i);Ar.ev(S,'upg',`${Ar.def(tgt).name}: ECM agota la carta y desbloquea una ficha`,{who:tgt.owner})}}
installUp();
install();
})();
