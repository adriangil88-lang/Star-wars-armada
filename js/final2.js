/* v66b: completa Trench, Draven, Piett, Leia (Navegar y Concentrar fuego) y Yularen (Reparar escuadrón). */
(function(G){
const A=()=>G.Armada;
const flag=(S,p)=>S.ships.find(s=>s.owner===p&&s.flag&&!s.destroyed);
const cmdOf=(S,p)=>S.cmdr&&S.cmdr[p]&&flag(S,p)?S.cmdr[p]:null;
function install(){const Ar=A();if(!Ar||!Ar.promptH||Ar._final2||!Ar._final)return;Ar._final2=1;const ev=(S,k,t,o)=>Ar.ev(S,k,t,o);
 const resolved=(S,s)=>{if(s.cresR!==S.round){s.cresR=S.round;s.cres=[]}return s.cres};
 const mark=(S,s,c)=>{const r=resolved(S,s);if(!r.includes(c))r.push(c)};
 const hasDial=(s,c)=>s.rev===c&&!s.revUsed;
 const trench=(S,s,c)=>cmdOf(S,s.owner)==='admiraltrench'&&S.trenchAct&&S.trenchAct[s.owner]===c;
 const draven=(S,s,c)=>cmdOf(S,1-s.owner)==='generaldraven'&&S.dravAct&&S.dravAct[1-s.owner]===c;
 const piett=(S,s)=>cmdOf(S,s.owner)==='admiralpiett'&&S.piettR!==S.round+':'+s.owner;
 const leia=(S,s)=>cmdOf(S,s.owner)==='leiaorgana'&&!(resolved(S,s).length>0);
 const lock=(S,s)=>s.leiaLock===S.round;
 /* ---- Navegar ---- */
 const mv=Ar.maneuver;Ar.maneuver=function(S,o){const s=Ar.byId(S,S.act&&S.act.ship);if(!s||!o)return mv.call(this,S,o);
  if(S.act.step==='done')return mv.call(this,S,o);
  const dial=hasDial(s,'nav'),tok=s.toks.nav>0&&!(Ar.raidOf&&Ar.raidOf(s).nav);
  // Draven: el dial enemigo se resuelve como ficha (sin bonus de viraje)
  if(draven(S,s,'nav')&&o.navDial&&dial&&!o.navTok)o=Object.assign({},o,{boost:null});
  // Trench / Piett: ficha sola = dial + ficha
  const only=o.navTok&&!o.navDial&&!dial&&tok;
  if(only&&(trench(S,s,'nav')||piett(S,s))){const sr=s.rev,su=s.revUsed;s.rev='nav';s.revUsed=false;const r=mv.call(this,S,Object.assign({},o,{navDial:true,navTok:true}));s.rev=sr;s.revUsed=su;
   if(r&&r.ok){if(!trench(S,s,'nav')){S.piettR=S.round+':'+s.owner;ev(S,'cmd','Admiral Piett: la ficha de Navegar se resuelve como dial y ficha',{who:s.owner})}else ev(S,'cmd','Admiral Trench: la ficha de Navegar se resuelve con dial y ficha',{who:s.owner});mark(S,s,'nav')}return r}
  // Leia: dial de Navegar resuelto también como ficha
  if(o.navDial&&dial&&!o.navTok&&leia(S,s)){const f0=s.freeSp||0;s.freeSp=f0+1;const r=mv.call(this,S,o);s.freeSp=f0;if(r&&r.ok){s.leiaLock=S.round;mark(S,s,'nav');ev(S,'cmd','Leia Organa: el dial de Navegar se resuelve también como ficha',{who:s.owner})}return r}
  const r=mv.call(this,S,o);if(r&&r.ok&&(o.navDial||o.navTok))mark(S,s,'nav');return r};
 /* ---- Concentrar fuego ---- */
 const aa=Ar.atkAction;Ar.atkAction=function(S,act){const a=S.atk;if(!act||!a||(act.t!=='conDial'&&act.t!=='conTok'))return aa.call(this,S,act);
  const s=Ar.byId(S,a.att);if(!s||!Ar.isShip(s))return aa.call(this,S,act);
  if(lock(S,s)&&!(a.conTouched))return {err:'Leia Organa: no puede resolver más comandos esta ronda'};
  const dial=hasDial(s,'con');
  if(act.t==='conDial'){
   if(draven(S,s,'con')&&dial&&a.step==='mod'){const d=a.dice[act.die!=null?act.die:a.dice.findIndex(x=>!x.fixed&&x.f==='B')];const k=a.dice.indexOf(d);if(!d||d.fixed)return aa.call(this,S,act);
     if(s.conUsedRound===S.round&&!a.conTouched)return {err:'no disponible'};a.dice[k]=Ar.rollDie(S,d.c);s.revUsed=true;s.conUsedRound=S.round;a.conTouched=true;mark(S,s,'con');ev(S,'cmd','General Draven: el dial de Concentrar fuego se resuelve como ficha (relanza 1 dado)',{who:s.owner});return {ok:1}}
   const r=aa.call(this,S,act);if(r&&r.ok){mark(S,s,'con');
    if(leia(S,s)||false){/* Leia: además relanza un dado */}
    if(cmdOf(S,s.owner)==='leiaorgana'&&s.leiaLock!==S.round&&resolved(S,s).length===1){const k=a.dice.findIndex(x=>!x.fixed&&(x.f==='B'||x.f==='A'));if(k>=0){a.dice[k]=Ar.rollDie(S,a.dice[k].c);s.leiaLock=S.round;ev(S,'cmd','Leia Organa: el dial de Concentrar fuego se resuelve también como ficha (relanza 1 dado)',{who:s.owner})}}}
   return r}
  // conTok
  const only=!dial&&s.toks.con>0;
  const r=aa.call(this,S,act);if(r&&r.ok){mark(S,s,'con');
   if(only&&(trench(S,s,'con')||piett(S,s))&&a.step==='mod'){const colors=[...new Set(a.dice.map(x=>x.c))];if(colors.length){a.dice.push(Ar.rollDie(S,colors[0]));
    if(!trench(S,s,'con'))S.piettR=S.round+':'+s.owner;ev(S,'cmd',(trench(S,s,'con')?'Admiral Trench':'Admiral Piett')+': la ficha de Concentrar fuego se resuelve como dial y ficha (+1 dado)',{who:s.owner})}}}
  return r};
 /* ---- seguimiento de comandos resueltos y bloqueo de Leia ---- */
 for(const f of ['cmdSquadron','repair']){const o=Ar[f];if(typeof o!=='function')continue;Ar[f]=function(S,...r){const s=Ar.byId(S,S.act&&S.act.ship);
   if(s&&lock(S,s)&&!(resolved(S,s).includes(f==='repair'?'rep':'sq')))return {err:'Leia Organa: no puede resolver más comandos esta ronda'};
   const res=o.call(this,S,...r);if(s&&res&&res.ok){mark(S,s,f==='repair'?'rep':'sq');
    if(cmdOf(S,s.owner)==='leiaorgana'&&r[0]&&s.leiaLock!==S.round&&resolved(S,s).length===1&&f==='cmdSquadron'&&S.cmdSq){S.cmdSq.left+=0}}return res}}
 /* ---- Yularen: reparar escuadrón (2 puntos, distancia 1–3, +1 casco) ---- */
 const rs=Ar.repairSpend;Ar.repairSpend=function(S,kind,arg){if(kind!=='repSq')return rs.call(this,S,kind,arg);const s=Ar.byId(S,S.act.ship);const r=S.act.rep;if(!r)return {err:'sin reparar'};
  if(cmdOf(S,s.owner)!=='admiralyularen')return {err:'sin Admiral Yularen'};if(r.left<2)return {err:'puntos'};
  const q=Ar.byId(S,arg.id);if(!q||q.destroyed||q.owner!==s.owner||q.hull>=Ar.sdef(q).hull)return {err:'escuadrón no válido'};
  if(G.polyDist(Ar.basePoly(s),G.circlePoly(q.x,q.y,G.MM.SQ_R))>G.MM.DIST[2])return {err:'fuera de distancia 1–3'};
  q.hull++;r.left-=2;ev(S,'cmd','Admiral Yularen: '+Ar.sdef(q).name+' recupera 1 de casco',{who:s.owner});return {ok:1}};
 Ar.yularenTargets=function(S,s){return S.sqs.filter(z=>!z.destroyed&&z.owner===s.owner&&z.hull<Ar.sdef(z).hull&&G.polyDist(Ar.basePoly(s),G.circlePoly(z.x,z.y,G.MM.SQ_R))<=G.MM.DIST[2])};
 for(const k of ['admiraltrench','generaldraven','admiralpiett','leiaorgana','admiralyularen'])if(G.CMD[k])G.CMD[k].partial=false;
}
install();
})(typeof globalThis!=='undefined'?globalThis:window);
