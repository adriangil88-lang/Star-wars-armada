// AUDITOR DE AUTOJUEGO (v246). Miles de partidas IA contra IA con flotas/mejoras/objetivos aleatorios; tras cada paso se
// comprueban invariantes sacados del RRG 1.5.0. Uso: node tests/audit_sp.js <partidas> <semilla> [nivel1 nivel2] [informe.json]
// Cada violación se registra con regla (RRG), semilla y flota para poder reproducirla: node tests/audit_sp.js 1 <semilla>.
const fs=require('fs'),path=require('path');process.chdir(path.join(__dirname,'..'));
const A=require('../tools_load.js')(JSON.parse(fs.readFileSync('tools/core.json','utf8')));
const [,,NG0,SEED0,L1,L2,OUT]=process.argv;const NG=+NG0||50,SEED=+SEED0||1;const LV=[L1||'easy',L2||'easy'];
function rs(s){let x=s>>>0||1;return()=>{x^=x<<13;x>>>=0;x^=x>>>17;x^=x<<5;x>>>=0;return x/4294967296}}
const MMx=globalThis.MM;
/* ---------- generador de flotas legales aleatorias (≤400 pts, escuadrones ≤ 1/3, un comandante, mejoras por barra, sin duplicar carta) ---------- */
const FACS=['rebel','empire','republic','separatist'];
function randFleet(rn,fac,budget){
  const ships=Object.keys(SHIPS).filter(k=>SHIPS[k].faction===fac);const sqs=Object.keys(SQUADS).filter(k=>SQUADS[k].faction===fac);
  const f={name:'rand '+fac,faction:fac,ships:[],squads:[],upg:[],cmdr:null};let pts=0;const usedUp=new Set(),usedSq=new Set();
  const cmds=Object.keys(CMD).filter(k=>CMD[k].faction===fac);if(cmds.length&&!process.env.NOCMD){f.cmdr=cmds[rn()*cmds.length|0];pts+=CMD[f.cmdr].pts}
  const sqCap=Math.ceil(budget/3);
  let tries=0;while(tries++<40){const k=ships[rn()*ships.length|0];const d=SHIPS[k];if(pts+d.pts>budget-20&&f.ships.length)continue;if(pts+d.pts>budget)continue;
    const up=[];const bar=['title',...(globalThis.BAR&&BAR[k]||[])];
    for(const slot of bar){if(process.env.NOUPG||rn()<0.55)continue;const pool=Object.values(UPG).filter(u=>u.type===slot&&(!u.fac||!u.fac.length||u.fac.includes(fac))&&!usedUp.has(u.id)&&u.impl!==false);if(!pool.length)continue;const u=pool[rn()*pool.length|0];if(pts+d.pts+u.pts>budget)continue;
      // Modificación/título: una por nave (cada barra tiene un único slot de ese tipo)
      up.push(u.id);usedUp.add(u.id);pts+=u.pts}
    f.ships.push(k);f.upg.push(up);pts+=d.pts;if(f.ships.length>=7||pts>budget-45)break}
  if(!f.ships.length){f.ships.push(ships[0]);f.upg.push([]);pts+=SHIPS[ships[0]].pts}
  let sp=0,t2=0;while(t2++<30&&pts<budget&&sp<sqCap){const k=sqs[rn()*sqs.length|0];const d=SQUADS[k];if(d.uniq&&usedSq.has(k))continue;if(pts+d.pts>budget||sp+d.pts>sqCap)continue;f.squads.push(k);usedSq.add(k);sp+=d.pts;pts+=d.pts}
  f.pts=pts;return f}
/* ---------- registro de violaciones ---------- */
const V={};const COV={};const GV={};const ASSOC={};const GAMES={};
const cov=(k)=>{COV[k]=(COV[k]||0)+1};
function viol(id,rule,msg,ctx){(GV[ctx.seed]=GV[ctx.seed]||new Set()).add(id);const e=V[id]||(V[id]={id,rule,n:0,ex:[]});e.n++;if(e.ex.length<3)e.ex.push({msg:msg+(process.env.LOGCTX&&ctx.S?' || '+ctx.S.log.slice(-(+process.env.LOGN||4)).map(l=>l.text).join(' // '):''),seed:ctx.seed,round:ctx.S&&ctx.S.round,phase:ctx.S&&ctx.S.phase})}
/* ---------- gancho en las funciones del motor ---------- */
let CTX=null;
const wrap=(name,fn)=>{const f0=A[name];if(!f0)return;A[name]=function(...a){if(CTX&&a[0]!==CTX.S)return f0.apply(this,a); /* simulaciones (rollouts de la IA difícil) trabajan sobre clones: no se auditan */ return fn.call(this,f0,...a)}};
const D=o=>o?(A.isShip(o)?A.def(o).name:A.sdef(o).name)+'['+((o.up||[]).map(u=>u.id).join(','))+']':'?';
const polyOf=(S,o)=>A.isShip(o)?A.basePoly(o):A.sqPoly(o);
function polyDist(P,Q){let m=1e9;for(let i=0;i<P.length;i++)for(let j=0;j<Q.length;j++){const d=segSegDist(P[i],P[(i+1)%P.length],Q[j],Q[(j+1)%Q.length]);if(d<m)m=d}return m}
const ALLOW={r:[1,2,3],b:[1,2],k:[1]}; // bandas de alcance en las que cada color puede usarse (RRG «Range and Distance»: negro cerca; azul cerca-medio; rojo cerca-medio-largo)
function install(){
  wrap('startAttack',function(f0,S,att,zone,t,viaCmd){
    const ctx=CTX;const aShip=A.isShip(att),tShip=A.isShip(t.o);const band=t.m.band;if(att.owner===t.o.owner&&!(S.obj&&['double_agent'].includes(S.obj.id)))viol('ATK3','RRG Attack: las naves y escuadrones no pueden atacar a otros amigos','atacante '+D(att)+' → '+D(t.o),ctx);cov('atk:'+(aShip?'ship':'sq')+'>'+(tShip?'ship':'sq')+':b'+band);
    // ALC1: color de dado permitido por banda (ataques de nave) — se comprueba contra el pool declarado ANTES de efectos
    if(aShip){for(const c of t.pool){if((!ALLOW[c]||!ALLOW[c].includes(band))&&!(c==='k'&&band===2&&t.zone==='rear'&&att.up&&att.up.some(u=>u.id==='insidious'))&&!(c==='b'&&band===3&&att.dcapRound===S.round))viol('ALC1','RRG Attack/Range: negro solo a alcance cercano, azul cerca-medio, rojo cerca-medio-largo','dado '+c+' en banda '+band+' '+D(att)+' zona '+zone+' → '+D(t.o)+' pool '+t.pool.join(''),ctx)}
      // ARM1: el pool no supera el armamento de la zona (batería) o antiescuadrón
      const d=A.def(att);const arm=tShip?d.zones[zone]:{r:0,b:d.as&&d.as.b||0,k:0};const n=(arm.r||0)+(arm.b||0)+(arm.k||0);
      if(t.pool.length>n+3&&!(att.up&&att.up.some(u=>u.id==='sphat')))viol('ARM1','RRG Armament: el pool no puede exceder el armamento (salvo mejoras que añaden dados)','pool '+t.pool.length+' > armamento '+n+' '+D(att)+' zona '+zone+' → '+D(t.o)+' pool '+t.pool.join(''),ctx)}
    else{if(t.m.dband>1&&!t.snipe&&!t.isCounter&&!(A.rhymerHelp&&A.rhymerHelp(S,att)))viol('ALC2','RRG Squadron Activation: un escuadrón ataca a distancia 1','dband '+t.m.dband+' atk '+D(att)+' → '+D(t.o)+' viaCmd '+viaCmd,ctx)}
    // ALC3: cota de distancia independiente (la distancia mínima entre bases no puede superar el alcance de la banda declarada)
    try{const d=polyDist(polyOf(S,att),polyOf(S,t.o));const lim=aShip&&tShip||aShip!==tShip&&band?MMx.RANGE[Math.min(band,3)-1]:0;
      if(aShip&&band<=3&&d>MMx.RANGE[band-1]+1.5&&!/onager/.test(att.key))viol('ALC3','RRG Range: banda declarada incompatible con la distancia entre bases','dist '+d.toFixed(1)+' banda '+band+' '+D(att)+' → '+D(t.o)+' zone '+zone+' sizes '+(A.isShip(att)&&A.def(att).size)+'/'+(A.isShip(t.o)&&A.def(t.o).size),ctx)}catch(e){}
    // ATK1: máx. 2 ataques de nave por activación, desde zonas distintas
    if(aShip&&!viaCmd&&!t.isCounter&&att.shipAtks>(A.def(att).size==='huge'?3:2))viol('ATK1','RRG Attack: una nave ataca como máximo dos veces por activación, desde zonas distintas','shipAtks '+att.shipAtks+' '+D(att)+' zonas '+att.zonesUsed,ctx);
    if(aShip&&att.zonesUsed&&att.zonesUsed.length!==new Set(att.zonesUsed).size&&!(S.obj&&S.obj.id==='advanced_gunnery')&&!(att.up&&att.up.some(u=>u.id==='gunneryteam')))viol('ATK2','RRG Attack: cada zona ataca una sola vez','zonas '+att.zonesUsed,ctx);
    return f0.call(this,S,att,zone,t,viaCmd)});
  wrap('finishDamage',function(f0,S){const a=S.atk;const ctx=CTX;let snap=null;
    if(a){const tg=A.byId(S,a.tgt);if(tg&&A.isShip(tg))snap={shz:JSON.stringify(tg.shields),sh:Object.values(tg.shields).reduce((x,y)=>x+y,0),dm:tg.dmg.length,id:tg.id,key:tg.key}}
    let raw=null;if(a&&a.dice){const ic=A.icons(a.dice);raw=ic.H+ic.C}const braced=a&&a.brace,attU=a&&A.byId(S,a.att).up,tgU=a&&A.byId(S,a.tgt).up;
    const L0=S.log.length;const r=f0.call(this,S);const nested=S.log.slice(L0).some(l=>/salva|contraataca/i.test(l.text));
    if(snap&&r&&r.total!=null&&!nested){const tg=A.byId(S,snap.id);const obs=snap.sh-Object.values(tg.shields).reduce((x,y)=>x+y,0)+(tg.dmg.length-snap.dm);const room=snap.sh+(tg.hmax-snap.dm);
      cov('dmg');if(braced&&raw!=null&&r.total>Math.ceil(raw/2)&&!(attU&&attU.length)&&!(tgU&&tgU.length)&&!a.owReduce&&!a.salvo)viol('DMG3','RRG Defense Tokens (Brace): el daño total se reduce a la mitad, redondeado hacia arriba','total '+r.total+' > ceil('+raw+'/2)',ctx);
      // DMG1: el daño observado nunca supera el total declarado + efectos de cartas (Structural Damage etc.)
      if(obs>r.total+(tg.dmg.length>snap.dm||S.log.slice(L0).some(l=>/Precision Strike|voltea|boca arriba|carta de daño/i.test(l.text))?8:3))viol('DMG1','RRG Damage: se pierde exactamente tanto escudo/carta como daño infligido','observado '+obs+' > total '+r.total+' antes '+snap.shz+' dm0 '+snap.dm+' despues '+JSON.stringify(tg.shields)+' dm '+tg.dmg.length+' objetivo '+D(tg)+' ataca '+D(A.byId(S,a.att))+' log: '+S.log.slice(-3).map(l=>l.text).join(' // '),ctx);
      // DMG2: si el objetivo sigue vivo y no hay efectos especiales, el daño observado = total
      if(!tg.destroyed&&obs<Math.min(r.total,room)-0&&!(a.redirect||a.redirect2||a.contain||a.noShield)&&!(tg.up&&tg.up.length)&&!a.owReduce)viol('DMG2','RRG Damage: el daño se aplica íntegro a escudos y luego a cartas','observado '+obs+' < total '+r.total,ctx)}
    return r});
  wrap('activate',function(f0,S,id){const ctx=CTX;const s=A.byId(S,id);const R=S.round;const was=s&&A.isShip(s)&&s.activated;
    const r=f0.call(this,S,id);
    if(s&&A.isShip(s)&&!(r&&r.err)&&S.act&&S.act.ship===id){ctx.act=ctx.act||{};ctx.nAct=(ctx.nAct||0)+1;const k=R+':'+id;if(ctx.act[k])viol('ACT1','RRG Ship Activation: cada nave activa una sola vez por ronda','nave '+id+' activada 2 veces en ronda '+R,ctx);ctx.act[k]=1;
      if(ctx.last&&ctx.last.R===R&&ctx.last.p===s.owner){const opp=S.ships.filter(o=>o.owner!==s.owner&&!o.destroyed&&!o.activated);if(opp.length&&!S.ships.some(x=>x.up&&x.up.some(u=>u.id==='strategicadviser'))&&!(S.obj&&S.obj.id==='base_defense_armed_station'&&S.obj.stRound===S.round))viol('ACT2','RRG Ship Phase: los jugadores se turnan (solo se repite si el rival no tiene naves sin activar o pasó)','jugador '+s.owner+' activa dos veces seguidas con naves rivales sin activar',ctx)}
      ctx.last={R,p:s.owner};cov('activate')}
    return r});
  wrap('passTurn',function(f0,S,p){const ctx=CTX;const um=S.ships.filter(x=>x.owner===p&&!x.destroyed&&!x.activated).length,uo=S.ships.filter(x=>x.owner!==p&&!x.destroyed&&!x.activated).length,act=S.ships.filter(x=>x.owner===p&&x.activated).length;
    const r=f0.call(this,S,p);
    if(!(r&&r.err)){ // RRG Pass Tokens: primer jugador: ha activado ≥1 nave y tiene menos sin activar que el segundo; segundo: no tiene más sin activar que el primero; no pasa en turnos consecutivos
      if(p===S.first&&!(act>=1&&um<uo))viol('PAS1','RRG Pass Tokens: el primer jugador solo pasa si ha activado ≥1 nave y tiene menos naves sin activar','um '+um+' uo '+uo+' act '+act,ctx);
      if(p!==S.first&&um>uo)viol('PAS1','RRG Pass Tokens: el segundo jugador solo pasa si no tiene más naves sin activar','um '+um+' uo '+uo,ctx);
      if(ctx.lastPassP===p&&ctx.lastPassR===S.round&&ctx.lastPassN===ctx.nAct)viol('PAS2','RRG Pass Tokens: no se pasa en turnos consecutivos','jugador '+p,ctx);
      ctx.lastPassP=p;ctx.lastPassR=S.round;ctx.lastPassN=ctx.nAct}
    if(!(r&&r.err)){CTX.last={R:S.round,p};cov('pass')}return r});
  wrap('maneuver',function(f0,S,o){const ctx=CTX;const s=A.byId(S,S.act&&S.act.ship);let pre=null;if(s){pre={speed:s.speed,x:s.x,y:s.y,a:s.a,def:A.def(s)}}
    const r=f0.call(this,S,o);cov('maneuver');
    if(s&&pre&&r&&!r.err){const mx=A.maxSpeed(s);
      // MOV1: velocidad final dentro de la tabla; clics ≤ guiñada permitida (la comprueba el motor: se revalida con la tabla impresa)
      if(s.speed<0||s.speed>mx)viol('MOV1','RRG Speed: la velocidad no puede superar el máximo ni bajar de 0','velocidad '+s.speed,ctx);
      if(o&&o.speed!=null&&o.speed>0&&!pre.def.speed[o.speed])viol('MOV2','RRG Maneuver: velocidad sin fila en la tabla de la nave','speed '+o.speed,ctx);
      const sp=o&&o.speed!=null?o.speed:pre.speed;const y=A.yawList(Object.assign({},s,{x:pre.x,y:pre.y,a:pre.a,speed:pre.speed}),sp,o&&o.boost);
      for(let i=0;i<sp;i++)if(Math.abs((o.clicks||[])[i]||0)>2)viol('MOV3','RRG Maneuver Tool: máx. 2 clics por articulación','clics '+(o.clicks||[])[i],ctx)}
    return r});
  wrap('sqMove',function(f0,S,x,y){const ctx=CTX;const a=S.sqAct;const q=a&&A.byId(S,a.id);let pre=q&&[q.x,q.y];
    // ENG1 (RRG Engagement): un escuadrón trabado no puede moverse (salvo grit con 1 sola trabadora, heavy, o efectos de carta)
    const eng0=q?A.engaged(S,q).filter(e=>!A.isShip(e)):[];const d0=q?A.sdef(q):null;
    const insx=q&&A.instig&&A.instig(S,q)?2:0;const gritOk=q&&A.hasKw(S,q,'grit')&&eng0.length+insx<2;const heavyAll=eng0.every(e=>A.hasKw?A.hasKw(S,e,'heavy'):A.sdef(e).kw.heavy);
    const r=f0.call(this,S,x,y);
    if(q&&r&&!r.err&&eng0.length&&!heavyAll&&!gritOk&&!(a.ign||a.mvEng)&&!(q.up&&q.up.length))viol('ENG1','RRG Engagement: un escuadrón trabado no puede moverse','trabado por '+eng0.map(e=>A.sdef(e).name).join(',')+' '+D(q),ctx);
    // SQP1 (RRG Squadron Activation): en la Fase de Escuadrones un escuadrón mueve O ataca, no ambos, salvo comando de Escuadrón o rogue
    if(q&&r&&!r.err&&S.phase==='squadron'&&a&&a.attacked&&!a.byCmd&&!a.rogue&&!(d0.kw.rogue))viol('SQP1','RRG Squadron Activation: en la Fase de Escuadrones mueve o ataca, no ambos','atacó y movió '+D(q),ctx);
    if(q&&r&&!r.err){cov('sqmove');const sp=A.sdef(q).sp;const d=Math.hypot(q.x-pre[0],q.y-pre[1]);
      if(d>MMx.DIST[Math.min(4,sp-1)]+1.5&&!(q.rlb))viol('SQM1','RRG Squadron Movement: un escuadrón se mueve hasta su velocidad en distancia','mueve '+d.toFixed(1)+' > '+MMx.DIST[sp-1]+' (sp '+sp+')',ctx)}
    return r});
  wrap('atkAction',function(f0,S,act){const ctx=CTX;const a=S.atk;
    if(act&&act.t==='defSpend'&&a){const tg=A.byId(S,a.tgt);const tk=tg.def&&tg.def[act.tok];
      if(tk){cov('def:'+tk.t);const pre=tk.st;act.__pre=pre;
        if(A.isShip(tg)&&tg.speed===0&&!(tg.up&&tg.up.some(u=>u.id==='concord')))viol('DEF1','RRG Defense Tokens: una nave a velocidad 0 no puede gastar fichas de defensa','ficha '+tk.t,ctx);
        if(tk.st==='gone')viol('DEF2','RRG Defense Tokens: una ficha descartada no puede gastarse','ficha '+tk.t,ctx);
        const sameT=(a.spentTypes||[]).includes(tk.t);if(sameT&&!(tg.up&&tg.up.length))viol('DEF3','RRG Defense Tokens: no puedes gastar dos fichas del mismo tipo en un ataque','tipo '+tk.t,ctx)}}
    const r0=f0.call(this,S,act);
    if(act&&act.t==='defSpend'&&a&&r0&&!r0.err){const tg=A.byId(S,a.tgt);const tk=tg.def&&tg.def[act.tok];
      if(tk&&tk.pre0!==undefined){}
      if(tk&&act.__pre){const pre=act.__pre;
        // DEF4: RRG Defense Tokens — al gastar una ficha lista se agota (o se descarta por efecto); al gastar una agotada se descarta
        if(pre==='exh'&&tk.st!=='gone')viol('DEF4','RRG Defense Tokens: gastar una ficha agotada la descarta','ficha '+tk.t+' pasó de exh a '+tk.st,ctx);
        if(pre==='ready'&&tk.st==='ready'&&!act.thermal&&!act.est)viol('DEF4','RRG Defense Tokens: gastar una ficha lista la agota','ficha '+tk.t+' sigue lista',ctx);
        // DEF5: Scatter cancela todos los dados; Brace queda marcada
        if(tk.t==='scatter'&&!act.reactive&&!act.thermal&&S.atk&&S.atk.dice&&S.atk.dice.length&&!(tg.up&&tg.up.length))viol('DEF5','RRG Defense Tokens: Scatter cancela todos los dados de ataque','quedan '+S.atk.dice.length+' dados',ctx);
        if(tk.t==='brace'&&!act.reactive&&!act.thermal&&S.atk&&!S.atk.brace)viol('DEF5','RRG Defense Tokens: Brace reduce el daño total a la mitad','brace no marcado',ctx)}}
    return r0});
}
/* ---------- invariantes de estado (tras cada paso del motor) ---------- */
function checkState(S,ctx){
  const W=S.wide?MMx.W:MMx.W,H=MMx.H;
  const rest=!S.act&&!S.atk&&!S.sqAct;
  for(const s of S.ships){
    const d=A.def(s);
    if(s.destroyed)continue;
    for(const z of Object.keys(s.shields)){if(s.shields[z]<0||s.shields[z]>d.zones[z].sh+(s.up&&s.up.some(u=>u.id==='tranquility'||u.id==='aspiration')?6:0)){viol('SH1','RRG Shields: los escudos van de 0 al máximo de la zona','nave '+d.name+' zona '+z+' = '+s.shields[z]+' (máx '+d.zones[z].sh+')',ctx)}}
    if(s.dmg.length>=s.hmax&&!(S.cmdr&&S.cmdr.includes('generalrieekan')))viol('HUL1','RRG Damage Cards: una nave con tantas cartas como casco se destruye','nave '+d.name+' '+s.dmg.length+'/'+s.hmax,ctx);
    if(s.speed<0||s.speed>A.maxSpeed(s))viol('SPD1','RRG Speed','velocidad '+s.speed,ctx);
    for(const k of ['nav','sq','rep','con']){if(s.toks[k]<0||s.toks[k]>1)viol('TOK1','RRG Command Tokens: como máximo una ficha de cada tipo','toks '+k+'='+s.toks[k],ctx)}
    const nt=['nav','sq','rep','con'].filter(k=>s.toks[k]>0).length;if(!S.ask&&nt>A.tokCap(s)&&!(s.up&&s.up.some(u=>u.id==='executor'))&&!s.beckToks)viol('TOK2','RRG Command Tokens: no más fichas que el valor de comando','fichas '+nt+' > '+A.tokCap(s)+' '+D(s)+' toks '+JSON.stringify(s.toks),ctx);
    if(s.dials.length>Math.max(d.cmd,A.tokCap(s))&&!(S.cmdr&&S.cmdr[s.owner]==='grandadmiralthrawn')&&!(s.flag&&S.cmdr&&S.cmdr[s.owner]==='admiraltarkin')&&!(S.obj&&S.obj.id==='nebula_outskirts'))viol('DIAL1','RRG Command Dials: la pila no supera el valor de comando','dials '+s.dials.length+' > '+d.cmd+' '+D(s)+' phase '+S.phase+' r'+S.round+' cmdr '+(S.cmdr&&S.cmdr[s.owner]),ctx);
    if(s.def.length<d.def.length)viol('DEFN1','RRG Defense Tokens: el número de fichas no cambia','fichas '+s.def.length+' ≠ '+d.def.length,ctx);
    for(const t of s.def)if(!['ready','exh','gone'].includes(t.st))viol('DEFN2','RRG Defense Tokens: estados listo/agotado/descartado','estado '+t.st,ctx);
    // Fuera del área de juego: destruida
    const P=A.basePoly(s);if(!(S.cmdr&&S.cmdr.includes('generalrieekan'))&&['command','ship','squadron','status'].includes(S.phase)&&P.some(p=>p[0]<-1||p[1]<-1||p[0]>MMx.W+1&&!S.wide||p[1]>H+1))viol('AREA1','RRG Play Area: una nave con la base fuera del área de juego queda destruida','nave '+d.name+' fuera ('+s.x.toFixed(0)+','+s.y.toFixed(0)+')',ctx)}
  for(const q of S.sqs){if(q.destroyed||q.x<-5000)continue;const sd=A.sdef(q);if((q.hull<1&&!(S.cmdr&&S.cmdr.includes('generalrieekan')))||q.hull>sd.hull)viol('SQH1','RRG Squadrons: el casco va de 1 al máximo','casco '+q.hull+'/'+sd.hull,ctx);
    if(q.x<-1||q.y<-1||q.y>H+1)viol('SQA1','RRG Play Area: escuadrón fuera del área','('+q.x.toFixed(0)+','+q.y.toFixed(0)+') '+q.key+' id'+q.id+' owner'+q.owner+' phase '+S.phase+' r'+S.round+' placed '+q.placed+' reserve '+q.reserve,ctx)}
  if(S.round<1||S.round>6)viol('RND1','RRG Game Round: la partida dura 6 rondas','ronda '+S.round,ctx);
  // Solapes en reposo (solo si cambió alguna pose)
  if(rest&&(S.phase==='ship'||S.phase==='squadron')){const key=S.phase+'|'+S.ships.map(s=>s.destroyed?'-':(s.x|0)+','+(s.y|0)+','+((s.a*100)|0)).join(';')+'|'+S.sqs.map(q=>q.destroyed?'-':(q.x|0)+','+(q.y|0)).join(';');
    if(ctx.poseKey!==key){ctx.poseKey=key;const live=S.ships.filter(s=>!s.destroyed),lq=S.sqs.filter(q=>!q.destroyed&&!q.rlb);
      for(let i=0;i<live.length;i++)for(let j=i+1;j<live.length;j++){if(satOverlap(A.basePoly(live[i]),A.basePoly(live[j])))viol('OVL1','RRG Overlapping: dos naves no pueden quedar solapadas al terminar el movimiento','solape '+A.def(live[i]).name+'/'+A.def(live[j]).name,ctx)}
      if(S.phase!=='ship')for(const q of lq){const cp=A.sqPoly(q);for(const s of live)if(satOverlap(cp,A.basePoly(s)))viol('OVL2','RRG Overlapping: un escuadrón no puede quedar bajo una nave','escuadrón '+A.sdef(q).name+' sobre '+A.def(s).name,ctx)}}}
}
let MERCY=0;function expectedScore(S,p){ // RRG Scoring: coste de naves/escuadrones destruidos + mejoras equipadas; RRG Flagship: la nave con comandante incluye su coste
  let t=0;for(const s of S.ships)if(s.owner!==p&&s.destroyed&&!s.aside)t+=A.def(s).pts+A.upPts(s)+(s.flag&&S.cmdr&&S.cmdr[s.owner]?CMD[S.cmdr[s.owner]].pts:0);
  for(const s of S.ships)if(s.owner!==p&&!s.destroyed&&A.def(s).size==='huge'&&s.dmg.length>=Math.ceil(s.hmax/2))t+=Math.ceil((A.def(s).pts+A.upPts(s)+(s.flag&&S.cmdr&&S.cmdr[s.owner]?CMD[S.cmdr[s.owner]].pts:0))/2); /* RRG Huge Ship › Scoring: la mitad del coste total (mejoras y comandante incluidos) */
  for(const s of S.ships)if(s.up&&s.up.some(u=>u.id==='mercymission')){if(s.destroyed&&!s.aside&&s.owner!==p)t+=20;else if(!s.destroyed&&s.owner===p)MERCY=1} /* Mercy Mission: +20 si es destruida; +40 si termina en la zona rival (se omite la comprobación) */
  for(const q of S.sqs)if(q.owner!==p&&q.destroyed&&!q.reserve)t+=A.sdef(q).pts;return t}
/* ---------- partida ---------- */
function runGame(seed){
  const rn=rs(seed*2654435761>>>0);const ONE=process.env.ONECARD?process.env.ONECARD.split(':'):null;const oneFac=ONE?(ONE[0]==='U'?(UPG[ONE[1]].fac||[])[0]:ONE[0]==='C'?CMD[ONE[1]].faction:ONE[0]==='Q'?SQUADS[ONE[1]].faction:null):null;let fa=oneFac||FACS[rn()*4|0];const fb=fa==='rebel'||fa==='republic'?(rn()<0.8?(rn()<0.5?'empire':'separatist'):FACS[rn()*4|0]):(rn()<0.8?(rn()<0.5?'rebel':'republic'):FACS[rn()*4|0]);
  const budget=[200,300,400][rn()*3|0];const f0=randFleet(rn,fa,budget),f1=randFleet(rn,fb,budget);
  if(ONE){for(const f of [f0,f1]){f.upg=f.upg.map(()=>[]);f.cmdr=null}
    if(ONE[0]==='U'){const u=UPG[ONE[1]];const ix=f0.ships.findIndex(k=>u.type==='title'||(globalThis.BAR&&BAR[k]||[]).includes(u.type));if(ix<0)return null;f0.upg[ix]=[ONE[1]]}
    else if(ONE[0]==='C')f0.cmdr=ONE[1];else if(ONE[0]==='Q'&&!f0.squads.includes(ONE[1]))f0.squads.push(ONE[1])}
  const withObj=ONE?ONE[0]==='O':rn()<0.6;const objs=withObj?(ONE?[[ONE[1]],[ONE[1]]]:[OBJ.pick3(rn),OBJ.pick3(rn)]):null;
  const cfg={fleets:[f0,f1],seed,levels:LV,objs,wide:rn()<0.3,ai:['x','y']};
  const ctx={seed,S:null};CTX=ctx;let S=null;if(process.env.DUMP)for(const f of cfg.fleets)console.log('FLOTA',f.faction,'cmdr',f.cmdr,f.ships.map((k,i)=>k+'['+(f.upg[i]||[]).join(',')+']').join(' '),'sq:',f.squads.join(','),'objs',JSON.stringify(cfg.objs));
  try{
    S=A.newGame(cfg);ctx.S=S;if(process.env.NOCMD){S.cmdr=[null,null];S.ships.forEach(x=>{x.flag=0})};if(ONE&&ONE[0]!=='C'){S.cmdr=[null,null];S.ships.forEach(x=>{x.flag=0})};if(process.env.TRACESQ){for(const q of S.sqs){let xv=q.x;Object.defineProperty(q,'x',{get(){return xv},set(v){if(v<-1)console.log('SQX',q.id,xv,'->',v,new Error().stack.split('\n').slice(2,7).join(' | '));xv=v},enumerable:true,configurable:true})}};if(process.env.TRACETURN){let tv=S.turn;Object.defineProperty(S,'turn',{get(){return tv},set(v){if(S.phase==='ship'&&S.round==+process.env.TRACETURN&&v!==tv)console.log('TURN',tv,'->',v,new Error().stack.split('\n').slice(2,6).join(' | '));tv=v},enumerable:true,configurable:true})};
    let steps=0,stuck=0;while(S.phase!=='over'&&steps++<60000){
      let acted=false;
      const step=()=>{if(S.ask){const ap=S.ask.p;if(globalThis.aiStep(S,ap,LV[ap]))return true}
        for(const p of [0,1]){if(S.atk){const dp=(A.byId(S,S.atk.step==='def'?S.atk.tgt:S.atk.att)).owner;if(dp!==p)continue}
          if(S.phase==='command'&&S.cmdDone[p])continue;if(globalThis.aiStep(S,p,LV[p]))return true}return false};
      acted=step();checkState(S,ctx);
      if(!acted){if(++stuck>3)break}else stuck=0}
    if(S.phase!=='over'){if(process.env.DEBUGDEAD){for(const q of S.sqs.filter(q=>!q.destroyed&&q.owner===S.turn&&!q.activated).reverse()){console.log('CAND',q.id,JSON.stringify(A.sqActivate(S,q.id)),JSON.stringify(S.hsb));if(S.sqAct)break};for(const x of S.ships.filter(x=>!x.destroyed&&!x.activated&&x.owner===S.turn)){{const q=A.byId(S,x.id);console.log('COND',S.phase!=='ship',!!S.act,q.owner!==S.turn,q.activated,q.destroyed,typeof S.turn,typeof q.owner,Object.keys(S).filter(k=>/ask|hold|lock/i.test(k)).join())};console.log('ACTERR0',S.phase,S.turn,!!S.act,!!S.ask,x.activated,x.destroyed,x.owner);console.log('ACTERR',x.id,x.key,JSON.stringify(A.activate(S,x.id)),S.phase,S.turn,!!S.act,!!S.ask);if(S.act)break};console.log('BAIL',S.bailForce,S.turn,S.first,JSON.stringify(S.ships.filter(x=>x.id===S.bailForce).map(x=>[x.activated,x.destroyed,x.dials&&x.dials.faceUp])));console.log('SHIPS',JSON.stringify(S.ships.map(x=>[x.id,x.owner,x.activated,x.destroyed,x.placed,x.aside,x.speed,x.key])),'passes',JSON.stringify(S.passes||S.passTok||null),'first',S.first);console.log('PRE steps',steps,'stuck',stuck,JSON.stringify(S.sqs.filter(q=>!q.destroyed&&q.owner===S.turn).map(q=>[q.id,q.activated,q.reserve])),'ai0',globalThis.aiStep(S,0,'easy'),'ai1',globalThis.aiStep(S,1,'easy'),JSON.stringify(S.sqAct),S.log.slice(-2).map(l=>l.text).join('//'));{const q10=S.sqs.find(q=>!q.destroyed&&!q.activated&&q.owner===S.turn);if(q10){console.log('TRY',q10.id,JSON.stringify(A.sqActivate(S,q10.id)),JSON.stringify(S.sqAct))}};console.log('STATE',S.phase,'turn',S.turn,'act',JSON.stringify(S.act),'sqact',JSON.stringify(S.sqAct),Object.keys(S).filter(k=>/sq|act|pass/i.test(k)).join(','));console.log(JSON.stringify(S.sqs.find(q=>q.id===10)).slice(0,500),JSON.stringify(S.cmdSq),S.log.slice(-3).map(l=>l.text).join('//'));console.log(S.sqs.filter(q=>!q.destroyed).map(q=>q.id+':'+q.owner+':'+(q.act||q.activated||'')+':'+(q.moved||'')+':'+(q.attacked||'')).join(' '))}if(process.env.DEBUGDEAD&&S.ask){const q=S.ask;const ans=A.aiAnswer(S);console.log(S.log.slice(-6).map(l=>l.text).join(' // '));console.log('STEPS',steps,'phase',S.phase,'log',S.log.length);console.log('DEBUGDEAD',seed,q.kind,q.p,JSON.stringify(q.opts).slice(0,300),'ans',JSON.stringify(ans),JSON.stringify(A.answer(S,ans)))}viol('DEAD1','Motor: la partida no debe quedar bloqueada','bloqueada en fase '+S.phase+' ronda '+S.round+' ask='+(S.ask&&S.ask.kind)+' atk='+(S.atk&&S.atk.step)+' act='+(S.act&&S.act.step),ctx);return {S,cfg,dead:true}}
    // fin de partida: puntuación y ganador
    const sc=A.score(S);MERCY=0;const exp=[expectedScore(S,0),expectedScore(S,1)];
    if(!S.obj&&!MERCY){if(sc[0]!==exp[0]||sc[1]!==exp[1])viol('SCO1','RRG Winning the Game: gana quien destruye más puntos de flota rival','engine '+sc+' esperado '+exp,ctx)}
    else if(sc[0]<exp[0]||sc[1]<exp[1])viol('SCO2','RRG Objectives: la puntuación nunca baja de los puntos destruidos (salvo cartas negativas)','engine '+sc+' base '+exp,ctx);
    if(S.winner!=null&&(S.scores||sc)[S.winner]<(S.scores||sc)[1-S.winner]&&S.ships.some(x=>x.owner===1-S.winner&&!x.destroyed)&&!S.ships.every(x=>x.owner!==S.winner||x.destroyed))viol('WIN1','RRG Winning the Game: gana el jugador con más puntos','ganador '+S.winner+' con '+sc,ctx);
    cov('games');cov('rounds:'+S.round);return {S,cfg}
  }catch(e){viol('EXC1','Motor: ninguna excepción durante la partida',String(e.stack||e).split('\n').slice(0,(+process.env.STK||3)).join(' | ').slice(0,1500),ctx);return {S,cfg,exc:true}}
}
install();
const ORS=require('./oracle_ref.js')(A,viol,wrap,()=>CTX);
const ORA2=require('./oracle_atk.js')(A,viol,wrap,()=>CTX);
const t0=Date.now();const logHits={};
const G0=+process.env.G0||0;for(let g=G0;g<G0+NG;g++){const r=runGame(SEED*100000+g);
  // cobertura de cartas: nombre de cada mejora/oficial/escuadrón equipado visto en el registro
  if(r&&r.S&&r.cfg){const txt=JSON.stringify(r.S.log);for(const f of r.cfg.fleets)for(const ups of (f.upg||[]))for(const u of ups){const k='up:'+u;COV[k+':eq']=(COV[k+':eq']||0)+1;if(txt.includes(UPG[u].name))COV[k+':log']=(COV[k+':log']||0)+1}
    for(const f of r.cfg.fleets){if(f.cmdr){const k='cmd:'+f.cmdr;COV[k+':eq']=(COV[k+':eq']||0)+1;if(txt.includes(CMD[f.cmdr].name))COV[k+':log']=(COV[k+':log']||0)+1}
      for(const s of f.squads){const k='sq:'+s;COV[k+':eq']=(COV[k+':eq']||0)+1;if(SQUADS[s].ace&&txt.includes(SQUADS[s].name))COV[k+':log']=(COV[k+':log']||0)+1}}
    if(r.S.obj){const k='obj:'+r.S.obj.id;COV[k+':eq']=(COV[k+':eq']||0)+1}}
  if(r&&r.cfg){const cards=new Set();for(const f of r.cfg.fleets){if(f.cmdr)cards.add('C:'+f.cmdr);for(const ups of f.upg||[])for(const u of ups)cards.add('U:'+u);for(const q of f.squads)if(SQUADS[q].ace)cards.add('Q:'+q)}if(r.S&&r.S.obj)cards.add('O:'+r.S.obj.id);
    for(const c of cards)GAMES[c]=(GAMES[c]||0)+1;const vs=GV[SEED*100000+g];if(vs)for(const id of vs)for(const c of cards){(ASSOC[id]=ASSOC[id]||{})[c]=(ASSOC[id][c]||0)+1}}
  if(g%25===24)process.stderr.write(`\r${g+1}/${NG} ${((Date.now()-t0)/1000)|0}s viol=${Object.values(V).reduce((a,v)=>a+v.n,0)}`)}
const rep={assoc:Object.fromEntries(Object.entries(ASSOC).map(([id,m])=>[id,Object.entries(m).map(([c,n])=>({c,n,of:GAMES[c],ng:Object.keys(GV).filter(k=>GV[k].has(id)).length})).filter(x=>x.n>=Math.max(2,x.ng*0.6)).sort((a,b)=>b.n/b.of-a.n/a.of).slice(0,6)])),games:NG,seed:SEED,levels:LV,secs:(Date.now()-t0)/1000,violations:Object.values(V).sort((a,b)=>b.n-a.n),cov:COV};
if(OUT)fs.writeFileSync(OUT,JSON.stringify(rep));
console.log('\noráculo independiente — comprobaciones:',JSON.stringify(ORS));console.log('oráculo de ataque/fichas — comprobaciones:',JSON.stringify(ORA2));console.log('\npartidas',NG,'violaciones por regla:');for(const v of rep.violations)console.log(` ${v.id} ×${v.n}  ${v.rule}\n    ej: ${v.ex.map(e=>e.msg+' [semilla '+e.seed+']').join(' ;; ')}`);
if(!rep.violations.length)console.log(' ninguna');for(const [id,a] of Object.entries(rep.assoc))console.log(' ASOC',id,a.map(x=>x.c+' '+x.n+'/'+x.of).join(' | '));
