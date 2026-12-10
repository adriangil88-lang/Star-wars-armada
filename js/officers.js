/* v233: oficiales homónimos de comandantes, con el texto/efecto real de su carta (contraste con la base de datos online de cartas).
   Kyrsta Agate, Leia Organa, Darth Vader, Emperor Palpatine, General Draven (oficial). Bail Organa (oficial): ver abajo. */
(function(G){
const R=G.Armada;if(!R||!R.promptH||R._off)return;R._off=1;const M=G.MM,H=R.promptH,ev=R.ev;
const has=(s,id)=>!!(s&&s.up&&s.up.find(u=>u.id===id));
const rdy=(s,id)=>{const u=s&&s.up&&s.up.find(x=>x.id===id);return u&&!u.ex?u:null};
const near=(a,b,r)=>G.polyDist(R.basePoly(a),R.basePoly(b))<=M.DIST[r];
const nm=s=>R.def(s).name;
const TXT={
 kyrstaagate:"Crítico rojo o azul: puedes agotar esta carta para preparar 1 de tus fichas de defensa agotadas. Puedes resolver este efecto crítico durante un ataque de Salvo.",
 leiaorgana:"Al revelar un comando, puedes elegir otra nave amiga a distancia 1–5 y cambiar el comando superior de su pila al comando que has revelado.",
 darthvader:"Mientras una nave amiga a distancia 1–5 ataca a una nave, puede descartar 1 de sus cartas de [Comandante] u [Oficial] (excepto Darth Vader) para relanzar cualquier número de dados de su reserva de ataque.",
 emperorpalpatine:"Cuando una nave enemiga o un escuadrón único enemigo te declara objetivo de un ataque, debe gastar 1 de sus fichas de defensa (si puede).",
 generaldraven:"Al atacar a un escuadrón con Counter o Intel, añade 1 dado de cualquier color a tu reserva de ataque.",
 bailorgana:"Solo nave mediana o grande. Tras desplegar flotas, puedes colocar 1 ficha de ronda en esta carta. Al inicio de la fase de naves de la ronda que coincide con esa ficha: si eres el segundo jugador debes activar (esta nave), si eres el primero puedes ganar hasta 2 fichas de comando a tu elección."};
const PTS={kyrstaagate:5,leiaorgana:3,darthvader:1,emperorpalpatine:3,generaldraven:3,bailorgana:7};
const FAC={kyrstaagate:['rebel'],leiaorgana:['rebel'],darthvader:['empire'],emperorpalpatine:['empire'],generaldraven:['rebel'],bailorgana:['rebel']};
const NAME={generaldraven:'General Draven',bailorgana:'Bail Organa'};
for(const k of Object.keys(TXT)){let u=G.UPG[k];if(!u){u=G.UPG[k]={id:k,name:NAME[k],type:'officer',pts:PTS[k],fac:FAC[k],img:'',cat:true}}
 u.txt=TXT[k];u.pts=PTS[k];u.impl=true;u.partial=false;if(k==='bailorgana')u.restr='ml'}
/* textos completos según la base de datos online (cláusulas que faltaban) */
const T2={admiralmontferrat:"Al defender contra una nave, si tu velocidad es 3 o más, el ataque se considera obstruido. Tras ejecutar una maniobra, si solapaste una nave, descarta esta carta.",
 taskforceantilles:"Al sufrir daño de un ataque, puedes elegir y agotar una copia de esta carta en otra nave amiga a distancia 1–3: esa nave sufre 1 de tu daño en su lugar. Mientras esta carta esté agotada, no puedes gastar puntos de ingeniería."};
for(const [k,t] of Object.entries(T2))if(G.UPG[k])G.UPG[k].txt=t;
const crit=(a,c)=>a.dice.some(d=>d.c===c&&(d.f==='C'||d.f==='HC'));
const ordTok=['evade','redirect','brace','contain','scatter','salvo'];

/* ---- Kyrsta Agate (oficial): crítico rojo/azul ---- */
const aa=R.atkAction;
R.atkAction=function(S,act){const a=S.atk;
 if(act&&act.t==='lock'&&a&&a.step==='mod'&&!a.kyrOff){const att=R.byId(S,a.att),tgt=R.byId(S,a.tgt);
  if(R.isShip(att)&&R.isShip(tgt)&&!a.noCritFx){a.kyrOff=1;const u=rdy(att,'kyrstaagate');
   if(u&&(crit(a,'r')||crit(a,'b'))){const ex=(att.def||[]).map((t,i)=>({t,i})).filter(x=>x.t.st==='exh');
    if(ex.length)R.decide(S,{p:att.owner,kind:'kyrOff',title:`${nm(att)}: Kyrsta Agate — ¿agotar la carta para preparar una ficha de defensa agotada?`,data:{ship:att.id},opts:ex.map(x=>({id:String(x.i),label:'Preparar '+x.t.t})).concat([{id:'no',label:'No'}])})}}}
 return aa.call(this,S,act)};
H.kyrOff={apply(S,q,sel){const s=R.byId(S,q.data.ship);const u=rdy(s,'kyrstaagate');if(!s||!u||!sel.length||sel[0]==='no')return;const t=s.def[+sel[0]];if(!t||t.st!=='exh')return;u.ex=1;t.st='ready';ev(S,q.p,`${nm(s)}: Kyrsta Agate prepara su ficha ${t.t}`)},
 ai(S,q){const s=R.byId(S,q.data.ship);const best=q.opts.filter(o=>o.id!=='no').sort((x,y)=>ordTok.indexOf(s.def[+x.id].t)-ordTok.indexOf(s.def[+y.id].t))[0];return [best?best.id:'no']}};

/* ---- Leia Organa (oficial): al revelar, cambia el comando superior de otra nave ---- */
const ur=R.upReveal;
R.upReveal=function(S,s){if(ur)ur.call(this,S,s);
 const u=rdy(s,'leiaorgana');if(!u||!s.rev)return;
 const c=S.ships.filter(x=>!x.destroyed&&x!==s&&x.owner===s.owner&&!x.activated&&x.dials&&x.dials.length&&x.dials[0]!==s.rev&&near(s,x,4));
 if(!c.length)return;
 R.decide(S,{p:s.owner,kind:'leiaOff',title:`${nm(s)}: Leia Organa — cambiar el comando superior de otra nave a «${s.rev}»`,data:{ship:s.id,cmd:s.rev},opts:c.map(x=>({id:String(x.id),label:`${nm(x)} (ahora: ${x.dials[0]})`})).concat([{id:'no',label:'No'}])})};
H.leiaOff={apply(S,q,sel){const s=R.byId(S,q.data.ship);const u=rdy(s,'leiaorgana');if(!s||!u||!sel.length||sel[0]==='no')return;const x=R.byId(S,+sel[0])||R.byId(S,sel[0]);if(!x||!x.dials||!x.dials.length)return;u.ex=0;const old=x.dials[0];x.dials[0]=q.data.cmd;ev(S,q.p,`${nm(s)}: Leia Organa cambia el comando superior de ${nm(x)} (${old} → ${q.data.cmd})`)},
 ai(S,q){const s=R.byId(S,q.data.ship);const pri={nav:3,sq:1,rep:2,con:2};const sc=o=>{const x=R.byId(S,+o.id)||R.byId(S,o.id);return x?(pri[q.data.cmd]||0)-(pri[x.dials[0]]||0):-9};
  const b=q.opts.filter(o=>o.id!=='no').sort((x,y)=>sc(y)-sc(x))[0];return [b&&sc(b)>0?b.id:'no']}};

/* ---- Darth Vader (oficial) y Draven (oficial): acciones de ataque ---- */
const vaderHolders=(S,att)=>S.ships.filter(v=>!v.destroyed&&v!==att&&v.owner===att.owner&&has(v,'darthvader')&&near(att,v,4));
const discardable=(S,att)=>{const o=(att.up||[]).filter(u=>(G.UPG[u.id]||{}).type==='officer'&&u.id!=='darthvader'&&!u.gone);const out=o.map(u=>({id:'o:'+u.id,label:'Oficial '+G.UPG[u.id].name}));
 if(att.flag&&S.cmdr&&S.cmdr[att.owner])out.push({id:'c',label:'Comandante '+((G.CMD[S.cmdr[att.owner]]||{}).name||'')});return out};
const cm=R.cmdMods;
R.cmdMods=function(S){const out=cm?cm.call(this,S):[];const a=S.atk;if(!a||a.step!=='mod')return out;const att=R.byId(S,a.att),tgt=R.byId(S,a.tgt);
 if(R.isShip(att)&&R.isShip(tgt)&&!a.vaderOff&&a.dice.length&&vaderHolders(S,att).length)for(const d of discardable(S,att))out.push({k:'vaderOff',face:d.id,label:'Vader (oficial): descarta '+d.label+' → relanza dados'});
 return out};
const cmod=R.cmdMod;
R.cmdMod=function(S,act){if(act&&act.k==='vaderOff'){const a=S.atk;if(!a||a.step!=='mod')return {err:'paso'};const att=R.byId(S,a.att);
  const ok=R.cmdMods(S).find(m=>m.k==='vaderOff'&&m.face===act.face);if(!ok)return {err:'no disponible'};
  if(act.face==='c'){S.cmdr[att.owner]=null;ev(S,'cmd',`${nm(att)}: descarta su carta de comandante (Darth Vader)`,{who:att.owner})}
  else{const id=act.face.slice(2);att.up=att.up.filter(u=>u.id!==id);ev(S,'cmd',`${nm(att)}: descarta ${G.UPG[id].name} (Darth Vader)`,{who:att.owner})}
  a.vaderOff=1;const vs=true;let n=0;a.dice=a.dice.map(d=>{if(!d.fixed&&({H:1,C:1,HC:2,A:0.2,B:0})[d.f]<0.5){n++;return R.rollDie(S,d.c)}return d});
  ev(S,'cmd',`Darth Vader (oficial): ${n} dado(s) relanzado(s)`,{who:att.owner});return {ok:1}}
 return cmod.call(this,S,act)};
/* Draven: dado extra contra escuadrón con Counter/Intel */
const hk=R.hook;
R.hook=function(S,n,...p){const r=hk.call(this,S,n,...p);
 if(n==='poolAny'){const [att,t,pool]=p;if(R.isShip(att)&&t&&t.o&&!R.isShip(t.o)&&has(att,'generaldraven')){const k=R.sdef(t.o).kw||{};if(k.counter||k.intel||(R.counterOf&&R.counterOf(S,t.o)))pool.push('r')}}
 return r};

/* ---- Emperor Palpatine (oficial): el atacante enemigo debe gastar una ficha de defensa ---- */
const sa=R.startAttack;
R.startAttack=function(S,att,zone,t,viaCmd){const r=sa.call(this,S,att,zone,t,viaCmd);
 const tgt=t&&t.o;if(S.atk&&tgt&&R.isShip(tgt)&&R.isShip(att)&&att.owner!==tgt.owner&&has(tgt,'emperorpalpatine')){
  const av=(att.def||[]).map((x,i)=>({x,i})).filter(z=>z.x.st!=='gone');
  if(av.length){const ready=av.filter(z=>z.x.st==='ready');const pool=ready.length?ready:av;
   R.decide(S,{p:att.owner,kind:'palpOff',title:`${nm(att)}: Emperor Palpatine te obliga a gastar 1 ficha de defensa`,data:{ship:att.id},opts:pool.map(z=>({id:String(z.i),label:z.x.t+(z.x.st==='exh'?' (se descarta)':' (se agota)')})),noSkip:true})}}
 return r};
H.palpOff={apply(S,q,sel){const s=R.byId(S,q.data.ship);const t=s&&s.def[+sel[0]];if(!t||t.st==='gone')return;t.st=t.st==='ready'?'exh':'gone';ev(S,q.p,`${nm(s)}: gasta su ficha ${t.t} (Emperor Palpatine)`)},
 ai(S,q){const s=R.byId(S,q.data.ship);const o=['scatter','salvo','contain','brace','redirect','evade'];return [q.opts.slice().sort((x,y)=>o.indexOf(s.def[+x.id].t)-o.indexOf(s.def[+y.id].t))[0].id]}};

/* ---- Bail Organa (oficial) ---- */
/* Tras desplegar: ficha de ronda (la elige el jugador). Al inicio de esa fase de naves: el segundo jugador debe activar esta nave; el primero puede ganar hasta 2 fichas de comando. */
H.bailRound={apply(S,q,sel){const s=R.byId(S,q.data.ship);if(!s||!sel.length||sel[0]==='no')return;s.bailRound=+sel[0];ev(S,q.p,`${nm(s)}: Bail Organa coloca la ficha de la ronda ${sel[0]}`)},
 ai(S,q){return [q.opts.some(o=>o.id==='3')?'3':q.opts[0].id]}};
H.bailTok={apply(S,q,sel){const s=R.byId(S,q.data.ship);if(!s||!sel.length||sel[0]==='no')return;const cap=R.tokCap?R.tokCap(s):R.def(s).cmd;
  for(const k of sel.slice(0,2)){if(['nav','sq','rep','con'].filter(x=>s.toks[x]>0).length>=cap)break;if(!(s.toks[k]>0)){s.toks[k]=1;ev(S,q.p,`${nm(s)}: Bail Organa gana una ficha ${k}`)}}},
 ai(S,q){return ['nav','con'].filter(k=>q.opts.some(o=>o.id===k))}};
const cad=R.cmdAfterDeploy;
R.cmdAfterDeploy=function(S){const r=cad?cad.call(this,S):undefined;
 for(const s of S.ships)if(!s.destroyed&&has(s,'bailorgana')){s.bailRound=0;
  R.decide(S,{p:s.owner,kind:'bailRound',title:`${nm(s)}: Bail Organa — ¿colocar una ficha de ronda en la carta? (elige la ronda)`,data:{ship:s.id},opts:[1,2,3,4,5,6].map(n=>({id:String(n),label:'Ronda '+n})).concat([{id:'no',label:'No'}])})}
 return r};
const css=R.cmdShipStart;
R.cmdShipStart=function(S){const r=css?css.call(this,S):undefined;S.bailForce=null;
 for(const s of S.ships){if(s.destroyed||!has(s,'bailorgana')||s.bailRound!==S.round)continue;s.bailRound=0;
  if(S.first!==s.owner){if(!s.activated&&!(s.dials&&s.dials.faceUp)){S.bailForce=s.id;S.turn=s.owner;ev(S,'cmd',`${nm(s)}: Bail Organa — esta nave debe activarse al inicio de la fase de naves`,{who:s.owner})}}
  else R.decide(S,{p:s.owner,kind:'bailTok',title:`${nm(s)}: Bail Organa — gana hasta 2 fichas de comando a tu elección`,data:{ship:s.id},opts:[['nav','Navegar'],['sq','Escuadrón'],['rep','Reparar'],['con','Concentrar']].map(([id,label])=>({id,label})),multi:{min:1,max:2}})}
 return r};
const act=R.activate;
R.activate=function(S,id){if(S.bailForce){const f=R.byId(S,S.bailForce);if(!f||f.destroyed||f.activated)S.bailForce=null;else if(id!==S.bailForce){if(R.isHuman&&R.isHuman(S,S.turn))return {err:'Bail Organa: esa nave debe activarse primero'};id=S.bailForce}}
 const r=act.call(this,S,id);if(r&&!r.err&&S.bailForce===id)S.bailForce=null;return r};
})(globalThis);
/* v233: Konstantine, Thrawn, Mon Mothma y Luminara contrastados con la carta del mod y el RRG: ya no son parciales */
(function(G){for(const k of ['admiralkonstantine','grandadmiralthrawn','monmothma','luminaraunduli'])if(G.CMD&&G.CMD[k]){G.CMD[k].impl=true;G.CMD[k].partial=false}})(globalThis);

/* v235: Ahsoka Tano (oficial, República, 6 pts): «Escuadrón: cada uno de hasta 3 escuadrones no únicos que actives gana Snipe 1 por cada dado de su armamento
   antiescuadrón (máx. Snipe 3) hasta el final de su activación.» (texto de la base de datos online; antes llevaba un efecto inventado). */
(function(G){const R=G.Armada;if(!R||R._ahs)return;R._ahs=1;const ev=R.ev;
 const T="Escuadrón: cada uno de hasta 3 escuadrones no únicos que actives gana Snipe 1 por cada dado de su armamento antiescuadrón (máximo Snipe 3) hasta el final de su activación.";
 const u=G.UPG.ahsokatano;if(u){u.txt=T;u.pts=6;u.impl=true;u.partial=false;u.type='officer'}
 const sac=R.sqActivateCmd;R.sqActivateCmd=function(S,id){const r=sac.call(this,S,id);const c=S.cmdSq;
  if(r&&r.ok&&c){const s=R.byId(S,c.ship),q=R.byId(S,id);c.ahs=c.ahs||0;
   if(s&&q&&c.ahs<3&&(s.up||[]).some(x=>x.id==='ahsokatano')&&!(G.SQUADS[q.key]&&G.SQUADS[q.key].uniq)){const as=R.sdef(q).as||{};const n=Math.min(3,(as.b||0)+(as.k||0)+(as.r||0));
    if(n>0){q.snipeAdd=n;c.ahs++;ev(S,s.owner,`${R.sdef(q).name}: Ahsoka Tano le da Snipe ${n} hasta el final de su activación`)}}}
  return r};
 const se=R.sqEnd;R.sqEnd=function(S){const a=S.sqAct;const q=a&&R.byId(S,a.id);const r=se.call(this,S);if(r&&r.ok&&q)q.snipeAdd=0;return r};
})(globalThis);
(function(G){const u=G.UPG&&G.UPG.clonecmdrwolffe;if(u)u.txt="Escuadrón: puedes agotar esta carta. Si lo haces: hasta 3 escuadrones sin Adept que actives ganan Assault hasta el final de su activación, y cada escuadrón que actives con la palabra clave Assault impresa puede gastar un dado con icono de impacto o precisión para resolver el efecto de Assault. Puedes gastar fichas de esta carta para prepararla.";})(globalThis);
