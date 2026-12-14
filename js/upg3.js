/* v74 — mejoras del catálogo con texto tomado de las páginas de erratas/aclaraciones del RRG (modificaciones de ataque).
   Símbolos del RRG: F=impacto, E=crítico, G=precisión, M=navegar, O=escuadrón, P=concentrar fuego, Q=reparar. */
(function(G){
const T={
 h9turbolasers:"Modificación. Al atacar puedes cambiar 1 dado con cara de impacto o crítico a una cara de precisión.",
 leadingshots:"Al atacar puedes gastar 1 dado azul para relanzar cualquier número de dados de tu reserva.",
 ordnanceexperts:"Al atacar puedes relanzar hasta 2 dados negros.",
 veterangunners:"Al atacar puedes agotar esta carta para relanzar todos los dados de tu reserva.",
 quadturbolasercannons:"Modificación. Al atacar, si al menos 1 dado rojo tiene precisión, añade a tu reserva 1 dado rojo con cara de precisión.",
 dualturbolaserturrets:"Modificación. Al atacar puedes agotarla para añadir 1 dado rojo a tu reserva; si lo haces, elige y cancela 1 dado de ataque.",
 linkedturbolasertowers:"Al atacar puedes relanzar 1 dado rojo. Al atacar al primer escuadrón de tu activación puedes añadir 2 dados de cualquier color.",
 defiance:"Al atacar a una nave que ya se ha activado esta ronda, añade 1 dado de cualquier color a tu reserva.",
 warlord:"Al atacar puedes cambiar 1 dado con cara de precisión a una cara de impacto.",
 dominator:"Al atacar a corto-medio alcance puedes gastar hasta 2 escudos de cualquiera de tus zonas para añadir ese número de dados azules.",
 devastator:"Una vez por ronda, al atacar desde tu zona frontal, añade 1 dado azul por cada ficha de defensa descartada tuya.",
 externalracks:"Al atacar a corto alcance puedes descartar esta carta para añadir 2 dados negros a tu reserva.",
 avenger:"Al atacar puedes agotar esta carta: el defensor no puede gastar más de 1 ficha de defensa agotada durante este ataque.",
 monkarren:"Concentrar fuego: al atacar a una nave, el defensor no puede gastar más de 1 ficha de defensa durante este ataque.",
 intelofficer:"Al atacar, tras tirar, puedes agotarla para elegir 1 ficha de defensa del defensor; si la gasta durante este ataque, se descarta.",
 flechettetorpedoes:"Al atacar a un escuadrón puedes gastar 1 dado negro con crítico para voltear su marcador de activación."
};
function install(){const R=G.Armada;if(!R||R._u3||!R.cmdMods||!G.UPG||!R.promptH||!R.decide)return;R._u3=1;
 const has=(s,id)=>!!(s.up&&s.up.find(u=>u.id===id));
 const card=(s,id)=>s.up&&s.up.find(u=>u.id===id);
 const rdy=(s,id)=>{const u=card(s,id);return u&&!u.ex?u:null};
 const dv=(d,sh)=>d.f==='H'?1:d.f==='C'?(sh?1:0):d.f==='HC'?(sh?2:1):0;
 const free=a=>a.dice.map((d,i)=>[d,i]).filter(([d])=>!d.fixed);
 const used=a=>a.u3=a.u3||{};
 const toks=t=>(t.def||[]).filter(x=>x.st!=='gone');
 const bestColor=(a,sh)=>{const cs=[...new Set(a.dice.map(d=>d.c))];return (cs.length?cs:['r']).sort((x,y)=>R.dieEV(y,sh)-R.dieEV(x,sh))[0]};
 const sh=tgt=>R.isShip(tgt);
 const worst=(a,sv,pred)=>free(a).filter(([d])=>!pred||pred(d)).sort((x,y)=>dv(x[0],sv)-dv(y[0],sv))[0];
 const rr=(S,a,i)=>{a.dice[i]=R.rollDie(S,a.dice[i].c)};
 const ev=(S,att,t)=>R.ev(S,'cmd',t,{who:att.owner});
 const M=[
 {id:'h9turbolasers',label:'H9 Turbolasers: un dado ✸/✹ pasa a precisión',
  av:(S,a,att,tgt)=>has(att,'h9turbolasers')&&free(a).some(([d])=>d.f==='H'||d.f==='C'||d.f==='HC'),
  run(S,a,att,tgt){const w=worst(a,sh(tgt),d=>d.f==='H'||d.f==='C'||d.f==='HC');a.dice[w[1]]={c:w[0].c,f:'A'};ev(S,att,'H9 Turbolasers: un dado pasa a precisión')},
  ai:(S,a,att,tgt)=>R.icons(a.dice).A===0&&toks(tgt).some(t=>t.st==='ready'&&['brace','redirect','scatter','evade'].includes(t.t))&&R.icons(a.dice).H+R.icons(a.dice).C>=3},
 {id:'leadingshots',label:'Leading Shots: gasta 1 dado azul y relanza dados',
  av:(S,a,att,tgt)=>has(att,'leadingshots')&&free(a).some(([d])=>d.c==='b')&&free(a).length>=2,
  run(S,a,att,tgt){const sv=sh(tgt);const b=worst(a,sv,d=>d.c==='b');a.dice.splice(b[1],1);let n=0;
   a.dice.forEach((d,i)=>{if(!d.fixed&&dv(d,sv)===0&&!(d.f==='A'&&toks(tgt).length)){rr(S,a,i);n++}});ev(S,att,`Leading Shots: gasta un dado azul y relanza ${n} dado(s)`)},
  ai:(S,a,att,tgt)=>{const sv=sh(tgt);const b=worst(a,sv,d=>d.c==='b');if(!b||dv(b[0],sv)>0)return false;return free(a).filter(([d,i])=>i!==b[1]&&dv(d,sv)===0).length>=1}},
 {id:'ordnanceexperts',label:'Ordnance Experts: relanza hasta 2 dados negros',
  av:(S,a,att,tgt)=>has(att,'ordnanceexperts')&&free(a).some(([d])=>d.c==='k'),
  run(S,a,att,tgt){const sv=sh(tgt);const L=free(a).filter(([d])=>d.c==='k').sort((x,y)=>dv(x[0],sv)-dv(y[0],sv)).slice(0,2);L.forEach(([d,i])=>rr(S,a,i));ev(S,att,`Ordnance Experts: relanza ${L.length} dado(s) negro(s)`)},
  ai:(S,a,att,tgt)=>free(a).some(([d])=>d.c==='k'&&dv(d,sh(tgt))===0)},
 {id:'veterangunners',label:'Veteran Gunners: agota y relanza todos los dados',
  av:(S,a,att)=>!!rdy(att,'veterangunners')&&free(a).length>0,
  run(S,a,att,tgt){card(att,'veterangunners').ex=1;a.dice.forEach((d,i)=>{if(!d.fixed)rr(S,a,i)});ev(S,att,'Veteran Gunners: relanza todos los dados')},
  ai:(S,a,att,tgt)=>{const sv=sh(tgt);const cur=a.dice.reduce((s,d)=>s+dv(d,sv),0);const exp=a.dice.reduce((s,d)=>s+R.dieEV(d.c,sv),0);return cur<exp*0.6}},
 {id:'quadturbolasercannons',label:'Quad Turbolaser Cannons: añade 1 dado rojo con precisión',
  av:(S,a,att)=>has(att,'quadturbolasercannons')&&a.dice.some(d=>d.c==='r'&&(d.f==='A')),
  run(S,a,att){a.dice.push({c:'r',f:'A',fixed:true});ev(S,att,'Quad Turbolaser Cannons: +1 dado rojo con precisión')},ai:()=>true},
 {id:'dualturbolaserturrets',label:'Dual Turbolaser Turrets: agota, +1 dado rojo y cancela 1 dado',
  av:(S,a,att)=>!!rdy(att,'dualturbolaserturrets')&&a.dice.length>0,
  run(S,a,att,tgt){card(att,'dualturbolaserturrets').ex=1;a.dice.push(R.rollDie(S,'r'));const sv=sh(tgt);const w=worst(a,sv)||[null,a.dice.length-1];a.dice.splice(w[1],1);ev(S,att,'Dual Turbolaser Turrets: +1 dado rojo y cancela 1 dado')},
  ai:(S,a,att,tgt)=>free(a).some(([d])=>dv(d,sh(tgt))===0)},
 {id:'linkedturbolasertowers',k2:'r',label:'Linked Turbolaser Towers: relanza 1 dado rojo',
  av:(S,a,att)=>has(att,'linkedturbolasertowers')&&free(a).some(([d])=>d.c==='r'),
  run(S,a,att,tgt){const w=worst(a,sh(tgt),d=>d.c==='r');rr(S,a,w[1]);ev(S,att,'Linked Turbolaser Towers: relanza 1 dado rojo')},
  ai:(S,a,att,tgt)=>free(a).some(([d])=>d.c==='r'&&dv(d,sh(tgt))===0)},
 {id:'linkedturbolasertowers',sub:'sq',label:'Linked Turbolaser Towers: +2 dados contra el primer escuadrón',
  av:(S,a,att,tgt)=>has(att,'linkedturbolasertowers')&&!sh(tgt)&&!(att.cu&&att.cu.lttSq)&&(att.cu&&att.cu.sqN)===1,
  run(S,a,att,tgt){att.cu=att.cu||{};att.cu.lttSq=1;att.cu.noChain=1;const c=bestColor(a,false);a.dice.push(R.rollDie(S,c),R.rollDie(S,c));ev(S,att,'Linked Turbolaser Towers: +2 dados contra el escuadrón')},ai:()=>true},
 {id:'warlord',label:'Warlord: un dado de precisión pasa a impacto',
  av:(S,a,att)=>has(att,'warlord')&&free(a).some(([d])=>d.f==='A'),
  run(S,a,att){const i=a.dice.findIndex(d=>!d.fixed&&d.f==='A');a.dice[i]={c:a.dice[i].c,f:'H'};ev(S,att,'Warlord: una precisión pasa a impacto')},
  ai:(S,a,att,tgt)=>!toks(tgt).length||R.icons(a.dice).A>toks(tgt).length},
 {id:'dominator',label:'Dominator: gasta hasta 2 escudos → +dados azules',
  av:(S,a,att,tgt)=>has(att,'dominator')&&a.band<=2&&Object.values(att.shields).some(v=>v>0),
  run(S,a,att){let n=0;for(let k=0;k<2;k++){const z=Object.keys(att.shields).sort((x,y)=>att.shields[y]-att.shields[x])[0];if(!z||att.shields[z]<1)break;att.shields[z]--;a.dice.push(R.rollDie(S,'b'));n++}ev(S,att,`Dominator: gasta ${n} escudo(s) y añade ${n} dado(s) azul(es)`)},
  ai:(S,a,att)=>Object.values(att.shields).reduce((s,v)=>s+v,0)>=4},
 {id:'devastator',label:'Devastator: +1 dado azul por ficha de defensa descartada',
  av:(S,a,att)=>has(att,'devastator')&&att.devRound!==S.round&&a.aZone==='front'&&(att.def||[]).some(t=>t.st==='gone'),
  run(S,a,att){att.devRound=S.round;const n=att.def.filter(t=>t.st==='gone').length;for(let k=0;k<n;k++)a.dice.push(R.rollDie(S,'b'));ev(S,att,`Devastator: +${n} dado(s) azul(es)`)},ai:()=>true},
 {id:'externalracks',label:'External Racks: descarta y añade 2 dados negros',
  av:(S,a,att)=>has(att,'externalracks')&&a.band===1,
  run(S,a,att){att.up=att.up.filter(u=>u.id!=='externalracks');a.dice.push(R.rollDie(S,'k'),R.rollDie(S,'k'));ev(S,att,'External Racks: +2 dados negros')},ai:()=>true},
 {id:'avenger',label:'Avenger: el defensor no puede gastar más de 1 ficha agotada',
  av:(S,a,att,tgt)=>!!rdy(att,'avenger')&&sh(tgt)&&!a.avenger,
  run(S,a,att){card(att,'avenger').ex=1;a.avenger=true;ev(S,att,'Avenger: el defensor solo puede gastar 1 ficha agotada')},
  ai:(S,a,att,tgt)=>(tgt.def||[]).filter(t=>t.st==='exh').length>=2},
 {id:'flechettetorpedoes',label:'Flechette Torpedoes: gasta un dado negro con crítico → voltea la activación',
  av:(S,a,att,tgt)=>has(att,'flechettetorpedoes')&&!sh(tgt)&&free(a).some(([d])=>d.c==='k'&&(d.f==='C'||d.f==='HC')),
  run(S,a,att,tgt){const i=a.dice.findIndex(d=>!d.fixed&&d.c==='k'&&(d.f==='C'||d.f==='HC'));a.dice.splice(i,1);tgt.activated=!tgt.activated;ev(S,att,'Flechette Torpedoes: voltea el marcador de activación del escuadrón')},
  ai:(S,a,att,tgt)=>!tgt.activated},
 {id:'intelofficer',label:'Intel Officer: elige una ficha del defensor',
  av:(S,a,att,tgt)=>!!rdy(att,'intelofficer')&&a.intel==null&&sh(tgt)&&toks(tgt).length>0,
  run(S,a,att,tgt){const opts=(tgt.def||[]).map((t,i)=>({id:String(i),label:t.t+(t.st==='exh'?' (agotada)':'')})).filter((o,i)=>tgt.def[i].st!=='gone');
   card(att,'intelofficer').ex=1;R.decide(S,{p:att.owner,kind:'intelPick',title:'Intel Officer: elige 1 ficha de defensa; si el defensor la gasta, se descarta',data:{att:att.id},opts,noSkip:true})},
  ai:(S,a,att,tgt)=>toks(tgt).length>0}
 ];
 R.promptH.intelPick={apply(S,q,sel){const a=S.atk;if(!a||!sel.length)return;a.intel=+sel[0];const att=R.byId(S,q.data.att);R.ev(S,'cmd','Intel Officer: ficha marcada',{who:q.p})},
  ai(S,q){const a=S.atk;if(!a)return [];const t=R.byId(S,a.tgt);const order=['brace','redirect','evade','scatter','contain','salvo'];const l=q.opts.map(o=>[o,order.indexOf(t.def[+o.id].t)]).sort((x,y)=>x[1]-y[1]);return [l[0][0].id]}};
 const cm=R.cmdMods;R.cmdMods=function(S){const out=[...(cm?cm.call(this,S):[])];const a=S.atk;if(!a||a.step!=='mod')return out;const att=R.byId(S,a.att),tgt=R.byId(S,a.tgt);if(!R.isShip(att))return out;
  M.forEach((m,i)=>{if(used(a)[i])return;try{if(m.av(S,a,att,tgt))out.push({k:'u3:'+i,label:m.label,ai:!!m.ai(S,a,att,tgt)})}catch(e){}});return out};
 const cmd=R.cmdMod;R.cmdMod=function(S,act){if(typeof act.k==='string'&&act.k.startsWith('u3:')){const a=S.atk,i=+act.k.slice(3),m=M[i];const att=R.byId(S,a.att),tgt=R.byId(S,a.tgt);
   if(!m||used(a)[i]||!m.av(S,a,att,tgt))return {err:'no disponible'};used(a)[i]=1;m.run(S,a,att,tgt);return {ok:1}}return cmd?cmd.call(this,S,act):{err:'no disponible'}};
 /* Defiance: automático al tirar */
 const ca=R.cmdAtk;R.cmdAtk=function(S,att,t,atk){if(ca)ca.call(this,S,att,t,atk);
  if(R.isShip(att)&&R.isShip(t.o)&&has(att,'defiance')&&t.o.activated){const c=bestColor(atk,true);atk.dice.push(R.rollDie(S,c));R.ev(S,'cmd',`${R.def(att).name}: Defiance añade 1 dado`,{who:att.owner})}};
 /* restricciones sobre el defensor (Avenger, Mon Karren) e Intel Officer */
 const dta=R.defTokensAvail;R.defTokensAvail=function(S,kyr){const out=dta.call(this,S,kyr);const a=S.atk;if(!a||a.step!=='def')return out;const tgt=R.byId(S,a.tgt),att=R.byId(S,a.att);
  if(R.isShip(att)&&R.isShip(tgt)){
   if(a.avenger&&(a.exhSpent||0)>=1)return out.filter(i=>tgt.def[i].st!=='exh');
   if(has(att,'monkarren')&&a.conTouched&&a.spentTypes.length>=1)return []}
  return out};
 const aa=R.atkAction;R.atkAction=function(S,act){let pre=null;const a=S.atk;
  if(act&&act.t==='defSpend'&&a&&a.step==='def'){const tgt=R.byId(S,a.tgt);pre=tgt.def&&tgt.def[act.tok]?tgt.def[act.tok].st:null}
  const r=aa.call(this,S,act);
  if(r&&r.ok&&pre&&act.t==='defSpend'&&S.atk){const tgt=R.byId(S,S.atk.tgt);if(pre==='exh')S.atk.exhSpent=(S.atk.exhSpent||0)+1;
   if(S.atk.intel===act.tok&&tgt.def[act.tok]&&tgt.def[act.tok].st!=='gone'){tgt.def[act.tok].st='gone';R.ev(S,'cmd','Intel Officer: la ficha gastada se descarta',{who:tgt.owner})}}
  return r};
 for(const [k,t] of Object.entries(T)){const u=G.UPG[k];if(u){u.txt=t;u.impl=true}}
}
install();
})(typeof globalThis!=='undefined'?globalThis:window);

/* ---- efectos de crítico de mejoras de armamento (Resolver efectos de ataque, antes de bloquear fichas) ---- */
(function(G){
const T2={
 assaultconcussionmissiles:"Crítico negro: agota esta carta. Cada zona adyacente a la zona defensora sufre 1 de daño.",
 assaultprotontorpedoes:"Crítico negro: agota esta carta para infligir 1 carta de daño boca arriba al defensor.",
 heavyionemplacements:"Crítico azul: agota esta carta. La zona defensora y cada zona adyacente pierden 1 escudo.",
 ioncannonbatteries:"Crítico azul: agota esta carta para elegir y descartar 1 ficha de comando del defensor; si no tiene, la zona defensora pierde 1 escudo.",
 dodonnaspride:"Crítico azul: agota esta carta para cancelar todos los dados de ataque e infligir 1 carta de daño bocarriba al defensor.",
 wideareabarrage:"Crítico negro: si el defensor es una nave, elige otra nave o escuadrón a alcance cercano del defensor: sufre daño igual a la mitad (redondeo arriba) de los iconos de impacto negros de la reserva.",
 overloadpulse:"Crítico azul: agota esta carta para agotar todas las fichas de defensa del defensor.",
 nk7ioncannons:"Crítico azul: agota esta carta para obligar al defensor a elegir y descartar 1 de sus fichas de defensa.",
 ms1ioncannons:"Crítico azul: elige y agota 1 de las mejoras del defensor."
};
function install(){const R=G.Armada;if(!R||R._u3c||!R._u3)return;R._u3c=1;
 const has=(s,id)=>!!(s.up&&s.up.find(u=>u.id===id));
 const rdy=(s,id)=>{const u=s.up&&s.up.find(x=>x.id===id);return u&&!u.ex?u:null};
 const crit=(a,c)=>a.dice.some(d=>d.c===c&&(d.f==='C'||d.f==='HC'));
 const hurt=(S,tgt,z)=>{if(tgt.destroyed)return;if(tgt.shields[z]>0)tgt.shields[z]--;else{const c=R.dealCard(S,tgt,false);if(tgt.hmax<=tgt.dmg.length)R.destroyShip(S,tgt)}};
 const ev=(S,p,t)=>R.ev(S,'cmd',t,{who:p});
 const FX=[
  ['assaultconcussionmissiles','k',(S,a,att,tgt)=>{for(const z of (G.adjOf(R.def(tgt),a.tZone)||[]))hurt(S,tgt,z);ev(S,att.owner,'Assault Concussion Missiles: las zonas adyacentes sufren 1 de daño')}],
  ['assaultprotontorpedoes','k',(S,a,att,tgt)=>{const c=R.dealCard(S,tgt,true);R.resolveFaceUp(S,tgt,c);if(tgt.hmax<=tgt.dmg.length)R.destroyShip(S,tgt);ev(S,att.owner,'Assault Proton Torpedoes: 1 carta de daño boca arriba')}],
  ['heavyionemplacements','b',(S,a,att,tgt)=>{for(const z of [a.tZone,...(G.adjOf(R.def(tgt),a.tZone)||[])])if(tgt.shields[z]>0)tgt.shields[z]--;ev(S,att.owner,'Heavy Ion Emplacements: la zona defensora y las adyacentes pierden 1 escudo')}],
  ['nk7ioncannons','b',(S,a,att,tgt)=>{const opts=(tgt.def||[]).map((t,i)=>({id:String(i),label:t.t+(t.st==='exh'?' (agotada)':'')})).filter((o,i)=>tgt.def[i].st!=='gone');if(!opts.length)return;
    R.decide(S,{p:tgt.owner,kind:'nk7',title:'NK-7 Ion Cannons: elige y descarta 1 de tus fichas de defensa',data:{tgt:tgt.id},opts,noSkip:true})}],
  ['ioncannonbatteries','b',(S,a,att,tgt)=>{const k=['nav','sq','rep','con'].filter(x=>tgt.toks[x]>0).sort((x,y)=>['con','nav','rep','sq'].indexOf(x)-['con','nav','rep','sq'].indexOf(y))[0];if(k){tgt.toks[k]=0;ev(S,att.owner,`Ion Cannon Batteries: descarta una ficha de comando ${k} del defensor`)}else if(tgt.shields[a.tZone]>0){tgt.shields[a.tZone]--;ev(S,att.owner,'Ion Cannon Batteries: la zona defensora pierde 1 escudo')}}],
  ['dodonnaspride','b',(S,a,att,tgt)=>{a.dice=[];const c=R.dealCard(S,tgt,true);R.resolveFaceUp(S,tgt,c);if(tgt.hmax<=tgt.dmg.length)R.destroyShip(S,tgt);ev(S,att.owner,"Dodonna's Pride: cancela todos los dados y reparte 1 carta de daño bocarriba")}],
  ['widearea'+'barrage','k',(S,a,att,tgt)=>{const n=Math.ceil(a.dice.filter(d=>d.c==='k'&&(d.f==='H'||d.f==='HC')).length/2);if(n<=0)return;const poly=R.basePoly(tgt);
    const cand=[...S.ships.filter(x=>!x.destroyed&&x!==tgt&&x!==att&&G.polyDist(poly,R.basePoly(x))<=G.MM.RANGE[0]).map(x=>({o:x,sh:1})),...S.sqs.filter(x=>!x.destroyed&&!x.reserve&&G.polyDist(poly,G.circlePoly(x.x,x.y,G.MM.SQ_R))<=G.MM.RANGE[0]).map(x=>({o:x,sh:0}))].sort((x,y)=>((x.o.owner!==att.owner)*10+(x.sh?1:0))-((y.o.owner!==att.owner)*10+(y.sh?1:0))).reverse();
    const t=cand[0];if(!t)return;if(t.sh){for(let i=0;i<n&&!t.o.destroyed;i++){const z=Object.keys(t.o.shields).find(z=>t.o.shields[z]>0);if(z)t.o.shields[z]--;else{R.dealCard(S,t.o,false);if(t.o.hmax<=t.o.dmg.length)R.destroyShip(S,t.o)}}}else{t.o.hull-=n;if(t.o.hull<=0){t.o.hull=0;R.destroySq(S,t.o)}}
    ev(S,att.owner,`Wide-Area Barrage: ${n} de daño a ${t.sh?R.def(t.o).name:R.sdef(t.o).name}`)}],
  ['overloadpulse','b',(S,a,att,tgt)=>{let n=0;for(const t of (tgt.def||[]))if(t.st==='ready'){t.st='exh';n++}ev(S,att.owner,`Overload Pulse: agota ${n} ficha(s) de defensa del defensor`)}],
  ['ms1ioncannons','b',(S,a,att,tgt)=>{const u=(tgt.up||[]).filter(x=>!x.ex).sort((x,y)=>((G.UPG[y.id]||{}).pts||0)-((G.UPG[x.id]||{}).pts||0))[0];if(u){u.ex=1;ev(S,att.owner,`MS-1 Ion Cannons: agota ${(G.UPG[u.id]||{}).name||u.id} del defensor`)}}]
 ];
 R.promptH.nk7={apply(S,q,sel){const t=R.byId(S,q.data.tgt);if(!sel.length||!t||!t.def[+sel[0]])return;t.def[+sel[0]].st='gone';ev(S,q.p,'NK-7: descartas una ficha de defensa')},
  ai(S,q){const t=R.byId(S,q.data.tgt);const order=['salvo','contain','scatter','evade','redirect','brace'];return [q.opts.map(o=>[o,order.indexOf(t.def[+o.id].t)+(t.def[+o.id].st==='exh'?-5:0)]).sort((x,y)=>x[1]-y[1])[0][0].id]}};
 const aa=R.atkAction;R.atkAction=function(S,act){const a=S.atk;
  if(act&&act.t==='lock'&&a&&a.step==='mod'){const att=R.byId(S,a.att),tgt=R.byId(S,a.tgt);
   if(R.isShip(att)&&R.isShip(tgt)&&a.tZone&&!a.critFx&&!a.noCritFx){a.critFx=1;for(const [id,col,fn] of FX){const u=rdy(att,id);if(u&&crit(a,col)){u.ex=1;fn(S,a,att,tgt)}}}}
  return aa.call(this,S,act)};
 for(const [k,t] of Object.entries(T2)){const u=G.UPG[k];if(u){u.txt=t;u.impl=true}}
}
install();
})(typeof globalThis!=='undefined'?globalThis:window);

/* ---- v74: mejoras defensivas y de reserva de dados ---- */
(function(G){
const T3={
 admonition:"Al defender, durante el paso de gastar fichas, puedes descartar una ficha de defensa preparada para cancelar 1 dado de ataque.",
 captainbrunson:"Al defender a distancia 1–2 de un obstáculo, durante el paso de gastar fichas, puedes agotarla para elegir y cancelar 1 dado de ataque.",
 gallanthaven:"Antes de que un escuadrón amigo a distancia 1 sufra daño de un ataque, reduce el daño total en 1, hasta un mínimo de 1.",
 xi7turbolasers:"Al atacar, si el defensor gasta una ficha de desvío, no puede sufrir más de 1 de daño en cada zona distinta de la zona defensora al resolver su efecto.",
 quadlaserturrets:"Al defender a distancia 1, si el atacante es un escuadrón, tienes contraataque 1.",
 admiralmontferrat:"Al defender contra una nave, si tu velocidad es 3 o más, el ataque se considera obstruido.",
 turbolaserreroutecircuits:"Al atacar puedes agotarla y gastar 1 ficha de evasión para cambiar 1 dado rojo a una cara de crítico o a 2 caras de impacto. (Errata del RRG)",
 slavedturrets:"Modificación. No puedes atacar más de una vez por ronda. Al atacar a una nave, añade 1 dado rojo a tu reserva.",
 insidious:"Los dados negros de tu armamento de batería pueden usarse a alcance medio. Solo al atacar la zona trasera de una nave."
};
function install(){const R=G.Armada;if(!R||R._u3d||!R._u3)return;R._u3d=1;
 const has=(s,id)=>!!(s.up&&s.up.find(u=>u.id===id));
 const rdy=(s,id)=>{const u=s.up&&s.up.find(x=>x.id===id);return u&&!u.ex?u:null};
 const ev=(S,p,t)=>R.ev(S,'cmd',t,{who:p});
 const M=G.MM;
 /* legalTargets: Slaved Turrets e Insidious */
 const lt=R.legalTargets;R.legalTargets=function(S,att,zone,viaCmd){let res=lt.call(this,S,att,zone,viaCmd);if(!R.isShip(att)||!att.up||!att.up.length)return res;
  if(has(att,'slavedturrets')&&att.shipAtks>=1)return [];
  const dd=R.def(att),z=dd.zones[zone];
  res=res.map(r=>{if(!R.isShip(r.o))return r;let pool=r.pool.slice();
   if(has(att,'insidious')&&r.zone==='rear'&&r.m.band===2)for(let k=0;k<(z.k||0);k++)pool.push('k');
   if(has(att,'slavedturrets'))pool.push('r');
   return Object.assign({},r,{pool})});return res};
 /* Admiral Montferrat */
 const co=R.cmdObstruct;R.cmdObstruct=function(S,att,t){if(R.isShip(att)&&R.isShip(t)&&has(t,'admiralmontferrat')&&t.speed>=3)return true;return co?co.call(this,S,att,t):false};
 /* Gallant Haven (reducción de daño a escuadrones) */
 const ad=R.aceDmg;R.aceDmg=function(S,att,tgt,a,total,ic,tShip,aShip){let t=ad?ad.call(this,S,att,tgt,a,total,ic,tShip,aShip):total;
  if(!tShip&&t>1){const hv=S.ships.find(s=>!s.destroyed&&s.owner===tgt.owner&&has(s,'gallanthaven')&&G.polyDist(G.circlePoly(tgt.x,tgt.y,M.SQ_R),R.basePoly(s))<=M.DIST[0]);
   if(hv){t-=1;ev(S,tgt.owner,`${R.def(hv).name}: Gallant Haven reduce el daño en 1`)}}return t};
 /* Admonition y Captain Brunson al empezar la defensa */
 R.promptH.admon={apply(S,q,sel){const a=S.atk;if(!a||!sel.length||sel[0]==='no')return;const tgt=R.byId(S,q.data.tgt);const t=tgt.def[+sel[0]];if(!t||t.st!=='ready')return;t.st='gone';
   const i=a.dice.map((d,k)=>[k,d.fixed?-1:(({H:1,C:1,HC:2})[d.f]||0)]).filter(x=>x[1]>=0).sort((x,y)=>y[1]-x[1])[0];if(i){a.dice.splice(i[0],1);ev(S,q.p,'Admonition: descarta una ficha y cancela 1 dado de ataque')}},
  ai(S,q){const a=S.atk,tgt=R.byId(S,q.data.tgt);if(!a)return ['no'];const ic=R.icons(a.dice);if(ic.H+ic.C<2)return ['no'];const order=['salvo','contain','scatter','evade','redirect','brace'];
   const o=q.opts.filter(x=>x.id!=='no'&&tgt.def[+x.id]).map(x=>[x,order.indexOf(tgt.def[+x.id].t)]).sort((x,y)=>x[1]-y[1])[0];return o?[o[0].id]:['no']}};
 R.promptH.brunson={apply(S,q,sel){const a=S.atk;if(!a||sel[0]!=='yes')return;const tgt=R.byId(S,q.data.tgt);const u=tgt.up.find(x=>x.id==='captainbrunson');if(!u||u.ex)return;u.ex=1;
   const i=a.dice.map((d,k)=>[k,d.fixed?-1:(({H:1,C:1,HC:2})[d.f]||0)]).filter(x=>x[1]>=0).sort((x,y)=>y[1]-x[1])[0];if(i){a.dice.splice(i[0],1);ev(S,q.p,'Captain Brunson: se agota y cancela 1 dado de ataque')}},
  ai(S,q){if(!S.atk)return [];const ic=R.icons(S.atk.dice);return ic.H+ic.C>=2?['yes']:[]}};
 const ds=R.upDefStart;R.upDefStart=function(S,a,att,tgt){if(ds)ds.call(this,S,a,att,tgt);if(!a.dice.length||!tgt.up||!R.isShip(tgt))return;
  if(has(tgt,'admonition')){ /* RRG errata: descartar no es gastar; texto sin condición de velocidad */ const opts=(tgt.def||[]).map((t,i)=>({id:String(i),label:'Descartar '+t.t})).filter((o,i)=>tgt.def[i].st==='ready');
   if(opts.length){opts.push({id:'no',label:'No usar'});R.decide(S,{p:tgt.owner,kind:'admon',title:'Admonition: ¿descartar una ficha preparada para cancelar 1 dado?',data:{tgt:tgt.id},opts})}}
  if(rdy(tgt,'captainbrunson')&&S.obstacles.some(o=>G.polyDist(R.basePoly(tgt),o.poly)<=M.DIST[1]))
   R.decide(S,{p:tgt.owner,kind:'brunson',title:'Captain Brunson: ¿agotar para cancelar 1 dado de ataque?',data:{tgt:tgt.id},opts:[{id:'yes',label:'Sí'}]})};
 /* Xi7 Turbolasers: el desvío no puede dar más de 1 de daño a cada zona */
 const aa=R.atkAction;R.atkAction=function(S,act){const r=aa.call(this,S,act);const a=S.atk;
  if(r&&r.ok&&act&&act.t==='defSpend'&&a&&a.redirect){const att=R.byId(S,a.att);if(R.isShip(att)&&has(att,'xi7turbolasers')){for(const k of Object.keys(a.redirect))if(typeof a.redirect[k]==='object'&&a.redirect[k]&&a.redirect[k].amount>1)a.redirect[k].amount=1;if(a.redirect.amount>1){a.redirect.amount=1;ev(S,att.owner,'Xi7 Turbolasers: el desvío se limita a 1 de daño por zona')}}}
  return r};
 /* Quad Laser Turrets: contraataque 1 de la nave contra un escuadrón a distancia 1 */
 const ua=R.upAttackDone;R.upAttackDone=function(S,att,tgt,total,a){if(ua)ua.call(this,S,att,tgt,total,a);
  if(R.isShip(att)||!R.isShip(tgt)||tgt.destroyed||att.destroyed||a.counter||!has(tgt,'quadlaserturrets'))return;
  if(G.polyDist(G.circlePoly(att.x,att.y,M.SQ_R),R.basePoly(tgt))>M.DIST[0])return;
  const x=R.rollDie(S,'b');const n=(x.f==='H'||x.f==='C')?1:x.f==='HC'?2:0;ev(S,tgt.owner,`${R.def(tgt).name}: Quad Laser Turrets contraatacan al escuadrón: ${n} de daño`);
  if(n){att.hull-=n;if(att.hull<=0){att.hull=0;R.destroySq(S,att)}}};
 /* Gunnery Team (errata): una zona puede atacar de nuevo (agota la carta); ninguna zona puede apuntar dos veces a la misma nave/escuadrón */
 {const lt=R.legalTargets;R.legalTargets=function(S,att,zone,viaCmd){let r=lt.call(this,S,att,zone,viaCmd);if(R.isShip(att)&&R.gtCard(att)){const used=(att.zoneTargets||{})[zone]||[];r=r.filter(t=>!used.includes(t.o.id))}
   const ch=R.isShip(att)&&att.cu&&att.cu.sqChain;if(ch&&ch.zone===zone){r=att.cu.noChain?(att.zonesUsed.includes(zone)?[]:r):r.filter(t=>!R.isShip(t.o)&&!ch.ids.includes(t.o.id))}return r};
  const sa=R.startAttack;R.startAttack=function(S,att,zone,t,viaCmd){if(R.isShip(att)&&R.gtCard(att)){att.cu=att.cu||{};const ch=att.cu.sqChain&&att.cu.sqChain.zone===zone&&!att.cu.noChain;
    if(!ch){if(att.cu.gtGrant===zone&&att.zonesUsed.includes(zone))ev(S,att.owner,'Gunnery Team: esta zona ataca de nuevo (efecto de Concentrar fuego)');att.cu.gtGrant=null} /* solo el SIGUIENTE ataque de la activación */
    att.zoneTargets=att.zoneTargets||{};(att.zoneTargets[zone]=att.zoneTargets[zone]||[]).push(t.o.id)}return sa.call(this,S,att,zone,t,viaCmd)}
  /* Gunnery Team (RRG, errata de mejoras, p.25): «Concentrar fuego: el siguiente ataque que realices en esta activación puede hacerse desde esta zona» — se resuelve al resolver el comando Concentrar fuego (dial o ficha) durante un ataque */
  const aa=R.atkAction;R.atkAction=function(S,act){const a0=S.atk,att0=a0&&R.byId(S,a0.att);const r=aa.call(this,S,act);
    if(r&&!r.err&&act&&(act.t==='conDial'||act.t==='conTok')&&att0&&R.isShip(att0)&&R.gtCard(att0)&&a0.aZone&&!a0.isSalvo&&!a0.isCounter){att0.cu=att0.cu||{};att0.cu.gtGrant=a0.aZone;ev(S,att0.owner,'Gunnery Team: el siguiente ataque de esta activación puede hacerse desde la zona '+a0.aZone)}return r}}
 /* Turbolaser Reroute Circuits como botón de modificación */
 const cm=R.cmdMods;R.cmdMods=function(S){const out=[...(cm?cm.call(this,S):[])];const a=S.atk;if(!a||a.step!=='mod')return out;const att=R.byId(S,a.att);
  if(R.isShip(att)&&rdy(att,'turbolaserreroutecircuits')&&!(a.u3&&a.u3.tlrc)&&(att.def||[]).some(t=>t.t==='evade'&&t.st!=='gone')&&a.dice.some(d=>d.c==='r'&&!d.fixed&&d.f!=='C'&&d.f!=='HC'))
   out.push({k:'tlrc',label:'Turbolaser Reroute Circuits: agota y gasta una ficha de evasión → 1 dado rojo a crítico',ai:a.dice.some(d=>d.c==='r'&&(d.f==='B'||d.f==='A'))});
  if(out.some(o=>o.k==='tlrc'))out.push({k:'tlrc2',label:'Turbolaser Reroute Circuits: agota y gasta una ficha de evasión → 1 dado rojo a 2 impactos',ai:false});return out};
 const cd=R.cmdMod;R.cmdMod=function(S,act){if(act.k==='tlrc'||act.k==='tlrc2'){const a=S.atk,att=R.byId(S,a.att);const u=rdy(att,'turbolaserreroutecircuits');const t=(att.def||[]).find(x=>x.t==='evade'&&x.st!=='gone');const i=a.dice.findIndex(d=>d.c==='r'&&!d.fixed&&d.f!=='C'&&d.f!=='HC');
   if(!u||!t||i<0)return {err:'no disponible'};u.ex=1;t.st=t.st==='exh'?'gone':'exh';if(act.k==='tlrc2'){a.dice[i]={c:'r',f:'H',fixed:true};a.dice.splice(i+1,0,{c:'r',f:'H',fixed:true})}else a.dice[i]={c:'r',f:'C'};a.u3=a.u3||{};a.u3.tlrc=1;ev(S,att.owner,'Turbolaser Reroute Circuits: un dado rojo pasa a '+(act.k==='tlrc2'?'2 impactos':'crítico'));return {ok:1}}
  return cd?cd.call(this,S,act):{err:'no disponible'}};
 /* Aspiration (RRG): al desplegar, mueve escudos a hasta 2 zonas desde las demás (máx. 6 por zona); no puede recuperar escudos mientras alguna zona supere su máximo. Selección automática. */
 {const cad2=R.cmdAfterDeploy;R.cmdAfterDeploy=function(S){if(cad2)cad2.call(this,S);
  for(const s of S.ships){if(s.destroyed||!has(s,'aspiration'))continue;const d=R.def(s);const zs=G.zn(d).filter(z=>z!=='rear'||G.zn(d).length<4);
   const tg=[...zs].sort((a,b)=>(a==='front'?-9:0)-(b==='front'?-9:0)||d.zones[b].sh-d.zones[a].sh).slice(0,2);const src=G.zn(d).filter(z=>!tg.includes(z));
   for(const z of src){while(s.shields[z]>0){const t=tg.filter(x=>s.shields[x]<6).sort((a,b)=>s.shields[a]-s.shields[b])[0];if(!t)break;s.shields[z]--;s.shields[t]++}}
   ev(S,s.owner,`${d.name}: Aspiration concentra escudos en ${tg.join(' y ')}`)}}}
 if(G.UPG.aspiration){G.UPG.aspiration.impl=true;G.UPG.aspiration.txt='Al desplegar: mueve escudos a hasta 2 zonas desde las demás (máx. 6 por zona). No puedes recuperar escudos mientras alguna zona supere su máximo.'}
 if(G.UPG.chartofficer){G.UPG.chartofficer.impl=true;G.UPG.chartofficer.txt='Tras ejecutar una maniobra, si solapaste algún obstáculo, puedes descartar esta carta en vez de resolver los efectos de todos los obstáculos solapados.'}
 if(G.UPG.admiralchiraneau){G.UPG.admiralchiraneau.impl=true;G.UPG.admiralchiraneau.txt='Escuadrón: los escuadrones que actives pueden moverse aunque estén trabados; al hacerlo cuentan como velocidad 2.'}
 if(G.UPG.auxiliaryshieldsteam){G.UPG.auxiliaryshieldsteam.impl=true;G.UPG.auxiliaryshieldsteam.txt='Reparar: puedes tratar el escudo máximo de las zonas izquierda y derecha como +1 al recuperar o mover escudos (máximo 4).'}
 if(G.UPG.gunneryteam){G.UPG.gunneryteam.impl=true;G.UPG.gunneryteam.txt='Concentrar fuego: el siguiente ataque que realices en esta activación puede hacerse desde esta zona. Ninguna zona puede apuntar a la misma nave o escuadrón más de una vez en tu activación. (Errata del RRG)'}
 for(const [k,t] of Object.entries(T3)){const u=G.UPG[k];if(u){u.txt=t;u.impl=true}}
}
install();
})(typeof globalThis!=='undefined'?globalThis:window);

/* ---- v74: mejoras de activación / revelado ---- */
(function(G){
const T4={
 taskmastergrint:"Elige la ficha de comando de esta carta tras desplegar. Al revelar un comando que coincida con la ficha, ganas 1 ficha de ese comando sin gastar el dial.",
 walexblissex:"Al activarte puedes descartar esta carta para recuperar 1 de tus fichas de defensa descartadas.",
 phylonq7tractorbeams:"Modificación. Al activarte puedes agotarla para elegir 1 nave enemiga de tu clase de tamaño o menor a distancia 1–5: debe gastar una ficha de Navegar o reducir su velocidad en 1 (mínimo 1).",
 flightcontrollers:"Escuadrón: el armamento antiescuadrón de cada escuadrón que actives aumenta en 1 dado azul hasta el final de su activación.",
 boardingengineers:"Al revelar un comando puedes descartar un dial o ficha de Escuadrón y esta carta para elegir 1 nave enemiga a alcance corto: voltea boca arriba tantas de sus cartas de daño boca abajo como tu valor de ingeniería (una a una).",
 boardingtroopers:"Al revelar un comando puedes descartar un dial o ficha de Escuadrón y esta carta para elegir 1 nave enemiga a alcance corto: gasta tantas de sus fichas de defensa como tu valor de escuadrón.",
 chamsyndulla:"Al revelar un comando puedes descartar un dial o ficha de Escuadrón y esta carta para elegir 1 nave enemiga a alcance corto: eliges un nuevo comando para cada dial asignado a esa nave."
};
function install(){const R=G.Armada;if(!R||R._u3e||!R._u3)return;R._u3e=1;
 const has=(s,id)=>!!(s.up&&s.up.find(u=>u.id===id));
 const rdy=(s,id)=>{const u=s.up&&s.up.find(x=>x.id===id);return u&&!u.ex?u:null};
 const ev=(S,p,t)=>R.ev(S,'cmd',t,{who:p});const M=G.MM;
 const drop=(s,id)=>{s.up=s.up.filter(u=>u.id!==id)};
 const NAMES={nav:'Navegar',sq:'Escuadrón',rep:'Reparar',con:'Concentrar fuego'};
 /* Taskmaster Grint */
 R.promptH.grint={apply(S,q,sel){const s=R.byId(S,q.data.ship);if(s&&sel.length){s.grint=sel[0];ev(S,q.p,`${R.def(s).name}: Taskmaster Grint elige ${NAMES[sel[0]]}`)}},ai(S,q){return ['nav']}};
 const cad=R.cmdAfterDeploy;R.cmdAfterDeploy=function(S){if(cad)cad.call(this,S);
  for(const p of [S.first,1-S.first])for(const s of S.ships)if(s.owner===p&&!s.destroyed&&has(s,'taskmastergrint'))
   R.decide(S,{p,kind:'grint',title:`${R.def(s).name} — Taskmaster Grint: elige la ficha de comando`,data:{ship:s.id},noSkip:true,opts:Object.entries(NAMES).map(([id,label])=>({id,label}))})};
 /* revelado: Grint + abordajes */
 const near1=(S,s,e)=>G.rangeBand(G.polyDist(R.basePoly(s),R.basePoly(e)))===1;
 const costOk=s=>s.rev==='sq'&&!s.revUsed||s.toks.sq>0;
 const pay=s=>{if(s.toks.sq>0)s.toks.sq--;else s.revUsed=true};
 R.promptH.board={apply(S,q,sel){if(sel[0]==='no'||!sel.length)return;const [k,id]=sel[0].split('|');const s=R.byId(S,q.data.ship),e=R.byId(S,+id);if(!s||!e||e.destroyed||!costOk(s)||!has(s,k))return;
   pay(s);drop(s,k);const d=R.def(s);
   if(k==='boardingengineers'){let n=d.eng||d.rep||0;const ups=e.dmg.filter(c=>!c.up);let f=0;for(const c of e.dmg){if(f>=n)break;if(!c.up){c.up=true;f++;R.resolveFaceUp(S,e,c);if(e.hmax<=e.dmg.length){R.destroyShip(S,e);break}}}ev(S,q.p,`Boarding Engineers: voltea ${f} carta(s) de daño de ${R.def(e).name}`)}
   if(k==='boardingtroopers'){let n=d.sq||0,c=0;for(const t of e.def){if(c>=n)break;if(t.st==='ready'){t.st='exh';c++}else if(t.st==='exh'){t.st='gone';c++}}ev(S,q.p,`Boarding Troopers: gasta ${c} ficha(s) de defensa de ${R.def(e).name}`)}
   if(k==='chamsyndulla'){const un=e.dials||[];for(let i=0;i<un.length;i++)un[i]=e.dmg.length>=e.hmax/2?'rep':'nav';ev(S,q.p,`Cham Syndulla: cambia los dials de ${R.def(e).name}`)}},
  ai(S,q){return q.opts.length>1?[q.opts[0].id]:[]}};
 const ur=R.upReveal;R.upReveal=function(S,s){if(s.up&&s.up.length){
   if(has(s,'taskmastergrint')&&s.grint&&s.rev===s.grint&&!(s.toks[s.grint]>0)){s.toks[s.grint]=1;ev(S,s.owner,`${R.def(s).name}: Taskmaster Grint concede una ficha de ${NAMES[s.grint]}`);R.tokOver(S,s,s.grint)}
   if(costOk(s)){const opts=[];for(const k of ['boardingengineers','boardingtroopers','chamsyndulla'])if(has(s,k))for(const e of S.ships)if(!e.destroyed&&e.owner!==s.owner&&near1(S,s,e)){
     if(k==='boardingengineers'&&!e.dmg.some(c=>!c.up))continue;if(k==='boardingtroopers'&&!e.def.some(t=>t.st!=='gone'))continue;if(k==='chamsyndulla'&&!(e.dials&&e.dials.length))continue;
     opts.push({id:k+'|'+e.id,label:`${G.UPG[k].name} → ${R.def(e).name}`})}
    if(opts.length){opts.push({id:'no',label:'No usar'});R.decide(S,{p:s.owner,kind:'board',title:`${R.def(s).name}: ¿abordar a una nave enemiga a alcance corto?`,data:{ship:s.id},opts})}}}
  return ur?ur.call(this,S,s):undefined};
 /* activación: Walex Blissex, Phylon Q7 */
 R.promptH.walex={apply(S,q,sel){if(sel[0]!=='yes')return;const s=R.byId(S,q.data.ship);const t=(s.def||[]).find(x=>x.st==='gone');if(!t||!has(s,'walexblissex'))return;t.st='ready';drop(s,'walexblissex');ev(S,q.p,`${R.def(s).name}: Walex Blissex recupera una ficha de defensa`)},ai(){return ['yes']}};
 const ua=R.upActivate;R.upActivate=function(S,s){if(ua)ua.call(this,S,s);
  if(has(s,'walexblissex')&&(s.def||[]).some(x=>x.st==='gone'))R.decide(S,{p:s.owner,kind:'walex',title:`${R.def(s).name}: ¿descartar Walex Blissex para recuperar una ficha de defensa?`,data:{ship:s.id},opts:[{id:'yes',label:'Sí'}]});
  const u=rdy(s,'phylonq7tractorbeams');if(u){const rank={small:1,medium:2,large:3,huge:4};const my=rank[R.def(s).size]||2;
   const e=S.ships.filter(x=>!x.destroyed&&x.owner!==s.owner&&(rank[R.def(x).size]||2)<=my&&G.polyDist(R.basePoly(s),R.basePoly(x))<=M.DIST[4]&&(x.speed>1||x.toks.nav>0)).sort((a,b)=>b.speed-a.speed)[0];
   if(e){u.ex=1;if(e.toks.nav>0){e.toks.nav=0;ev(S,s.owner,`${R.def(s).name}: Phylon Q7 obliga a ${R.def(e).name} a gastar su ficha de Navegar`)}else{e.speed-=1;ev(S,s.owner,`${R.def(s).name}: Phylon Q7 reduce la velocidad de ${R.def(e).name} en 1`)}}}};
 /* Flight Controllers: +1 dado azul antiescuadrón a los escuadrones activados con Escuadrón */
 const lt=R.legalTargets;R.legalTargets=function(S,att,zone,viaCmd){const res=lt.call(this,S,att,zone,viaCmd);
  if(!R.isShip(att)&&S.cmdSq&&S.sqAct&&S.sqAct.id===att.id){const sh=R.byId(S,S.cmdSq.ship);if(sh&&has(sh,'flightcontrollers'))return res.map(r=>R.isShip(r.o)?r:Object.assign({},r,{pool:[...r.pool,'b']}))}
  return res};
 for(const [k,t] of Object.entries(T4)){const u=G.UPG[k];if(u){u.txt=t;u.impl=true}}
}
install();
})(typeof globalThis!=='undefined'?globalThis:window);
(function(G){const u=G.UPG&&G.UPG.executor;if(u){u.txt="Puedes tener cualquier número de fichas de comando de cualquier tipo, en lugar de un número igual a tu valor de comando.";u.impl=true}})(globalThis);

/* ---- v75: ataque extra al final del paso de ataque (Impetuous, Ordnance Pods) ---- */
(function(G){
const T5={impetuous:"Al final de tu paso de ataque eliges una zona de casco: puedes atacar a 1 escuadrón enemigo desde ella aunque ya hayas atacado desde esa zona.",
 ordnancepods:"Sólo nave mediana o grande. Al final de tu paso de ataque puedes agotar esta carta y atacar a 1 escuadrón desde una zona de casco con armamento antiescuadrón de 1 dado negro, aunque ya hayas atacado desde ella."};
function install(){const R=G.Armada;if(!R||R._u5||!R._u3)return;R._u5=1;
 const rdy=(s,id)=>{const u=s.up&&s.up.find(x=>x.id===id);return u&&!u.ex?u:null};
 const Z=['front','left','right','rear'];
 const lt=R.legalTargets;R.legalTargets=function(S,att,zone,viaCmd){
  if(R.isShip(att)&&att.extraAtk){if(att.shipAtks>=1)return [];
   return lt.call(this,S,att,zone,viaCmd).filter(r=>!R.isShip(r.o)&&(att.extraAtk!=='pods'||r.m.band<=1)).map(r=>att.extraAtk==='pods'?Object.assign({},r,{pool:['k']}):r)} /* Ordnance Pods: 1 dado negro (solo alcance cercano, RRG Modifying Dice) */
  return lt.call(this,S,att,zone,viaCmd)};
 R.endAttackStep=function(S){const s=S.act&&R.byId(S,S.act.ship);
  if(s&&R.isShip(s)&&!s.destroyed&&!s.extraAtk&&s.extraDone!==S.round&&S.act.step==='attack'){
   const kinds=[];if(rdy(s,'impetuous'))kinds.push('imp');if(rdy(s,'ordnancepods')&&['medium','large','huge'].includes(R.def(s).size))kinds.push('pods');
   for(const kind of kinds){const keep=[s.zonesUsed,s.shipAtks];s.zonesUsed=[];s.shipAtks=0;s.extraAtk=kind;
    const has=Z.some(z=>{try{return lt.call(R,S,s,z).some(r=>!R.isShip(r.o))}catch(e){return false}});
    if(has){s.extraDone=S.round;if(kind==='pods')rdy(s,'ordnancepods').ex=1;else s.up.find(u=>u.id==='impetuous').ex=1;
     R.ev(S,'cmd',`${R.def(s).name}: ${kind==='pods'?'Ordnance Pods':'Impetuous'} permite un ataque extra contra escuadrones`,{who:s.owner});return {ok:1,extra:1}}
    s.extraAtk=null;s.zonesUsed=keep[0];s.shipAtks=keep[1]}}
  if(s&&R.isShip(s)){s.extraAtk=null}
  return null};
 const sk=R.skipAttacks;R.skipAttacks=function(S){const r=R.endAttackStep(S);return r||sk.call(this,S)};
 for(const [k,t] of Object.entries(T5)){const u=G.UPG[k];if(u){u.txt=t;u.impl=true}}
}
install();})(typeof globalThis!=='undefined'?globalThis:window);

/* ---- v76: Hondo Ohnaka ---- */
(function(G){
function install(){const R=G.Armada;if(!R||R._u6||!R._u3)return;R._u6=1;
 const NM={nav:'Navegar',sq:'Escuadrón',rep:'Reparar',con:'Concentrar fuego'};
 const give=(S,p,kinds)=>{const mine=S.ships.filter(x=>x.owner===p&&!x.destroyed).sort((a,b)=>R.def(b).pts-R.def(a).pts);
  const used=[];for(let i=0;i<2&&i<mine.length;i++){const k=kinds[i];const s=mine[i];if(!(s.toks[k]>0)){s.toks[k]=1;used.push(`${NM[k]}→${R.def(s).name}`)}}return used};
 /* Hondo Ohnaka: tú eliges 2 fichas distintas y las colocas en 2 naves distintas; luego el oponente elige las otras 2 y las coloca en 2 naves distintas (el jugador decide; la IA usa la heurística) */
 const HK=['nav','sq','rep','con'];
 const hondoC=(S,p,excl,stage,src)=>{const o=HK.filter(k=>!excl.includes(k));R.decide(S,{p,kind:'hondoC',title:`Hondo Ohnaka: elige 2 fichas de comando distintas ${stage==='opp'?'(las otras 2)':''}`,data:{p,excl,stage,src},multi:{min:2,max:2},noSkip:true,opts:o.map(k=>({id:k,label:NM[k]}))})};
 const hondoS=(S,d)=>{const L=S.ships.filter(x=>x.owner===d.p&&!x.destroyed&&!d.used.includes(x.id));if(!L.length||d.i>=d.toks.length){hondoNext(S,d);return}
  R.decide(S,{p:d.p,kind:'hondoS',title:`Hondo Ohnaka: ¿en qué nave colocas la ficha de ${NM[d.toks[d.i]]}?`,data:d,noSkip:true,opts:L.map(x=>({id:String(x.id),label:R.def(x).name}))})};
 const hondoNext=(S,d)=>{if(d.stage==='me'){const sh=R.byId(S,d.src);const o=1-d.p;if(S.ships.some(x=>x.owner===o&&!x.destroyed))hondoC(S,o,d.toks,'opp',d.src)}};
 R.promptH.hondoC={apply(S,q,sel){if(sel.length<2)sel=HK.filter(k=>!q.data.excl.includes(k)).slice(0,2);const d={p:q.data.p,stage:q.data.stage,src:q.data.src,toks:sel.slice(0,2),i:0,used:[],excl:q.data.excl};hondoS(S,d)},
  ai(S,q){const o=HK.filter(k=>!q.data.excl.includes(k));const pref=q.data.stage==='me'?['con','nav','rep','sq']:['rep','sq','nav','con'];return o.sort((a,b)=>pref.indexOf(a)-pref.indexOf(b)).slice(0,2)}};
 R.promptH.hondoS={apply(S,q,sel){const d=Object.assign({},q.data);const s=R.byId(S,+sel[0]);if(s&&!s.destroyed){const k=d.toks[d.i];if(!(s.toks[k]>0)){s.toks[k]=1;R.tokOver(S,s,k);R.ev(S,'cmd',`Hondo Ohnaka: ficha de ${NM[k]}→${R.def(s).name}`,{who:d.p})}d.used=d.used.concat(s.id)}d.i++;hondoS(S,d)},
  ai(S,q){const d=q.data;const k=d.toks[d.i];const L=q.opts.map(x=>R.byId(S,+x.id)).filter(Boolean).sort((a,b)=>((a.toks[k]>0)-(b.toks[k]>0))||R.def(b).pts-R.def(a).pts);return [String(L[0].id)]}};
 R.promptH.hondo={apply(S,q,sel){if(sel[0]!=='yes')return;const s=R.byId(S,q.data.ship);if(!s||s.destroyed)return;const u=s.up&&s.up.find(x=>x.id==='hondoohnaka');if(!u)return;
   s.up=s.up.filter(x=>x!==u);R.ev(S,'cmd','Hondo Ohnaka: se descarta y reparte fichas de comando',{who:q.p});hondoC(S,q.p,[],'me',s.id)},ai(){return ['yes']}};
 const cs=R.cmdShipStart;R.cmdShipStart=function(S){if(cs)cs.call(this,S);
  for(const p of [S.first,1-S.first])for(const s of S.ships)if(s.owner===p&&!s.destroyed&&s.up&&s.up.some(u=>u.id==='hondoohnaka')&&S.ships.filter(x=>x.owner===p&&!x.destroyed).length>=2)
   R.decide(S,{p,kind:'hondo',title:`${R.def(s).name}: ¿descartar Hondo Ohnaka? (tú colocas 2 fichas; el rival coloca otras 2)`,data:{ship:s.id},opts:[{id:'yes',label:'Sí'}]})};
 const u=G.UPG.hondoohnaka;if(u){u.txt="Al inicio de la fase de naves puedes descartar esta carta: eliges 2 fichas de comando distintas y las colocas en 2 naves distintas; luego tu oponente elige otras 2 fichas distintas y las coloca en 2 naves distintas.";u.impl=true}
}
install();})(typeof globalThis!=='undefined'?globalThis:window);

/* ---- v77: Fire-Control Team ---- */
(function(G){
function install(){const R=G.Armada;if(!R||R._u7||!R._u3)return;R._u7=1;
 const sa=R.startAttack;R.startAttack=function(S,...a){S.fuHit=null;return sa.apply(this,a.length?[S,...a]:[S])};
 const dc=R.dealCard;R.dealCard=function(S,s,fu){const c=dc.call(this,S,s,fu);if(fu)S.fuHit=s.id;return c};
 const uad=R.upAttackDone;R.upAttackDone=function(S,att,tgt,total,a){if(uad)uad.call(this,S,att,tgt,total,a);
  if(!R.isShip(att)||!R.isShip(tgt)||tgt.destroyed||S.fuHit!==tgt.id)return;
  const u=att.up&&att.up.find(x=>x.id==='fireControlteam'.toLowerCase()&&!x.ex);if(!u)return;
  const seen=tgt.dmg.filter(c=>c.up).map(c=>c.n);const c=tgt.dmg.find(c=>!c.up&&!seen.includes(c.n));if(!c)return;
  u.ex=1;c.up=true;R.resolveFaceUp(S,tgt,c);R.ev(S,'damage',`${R.def(att).name}: Fire-Control Team resuelve un efecto crítico adicional (${c.n})`,{who:att.owner});
  if(tgt.hmax<=tgt.dmg.length)R.destroyShip(S,tgt)};
 const u=G.UPG.firecontrolteam;if(u){u.txt="Durante el paso Resolver daño puedes agotar esta carta para resolver 1 efecto crítico adicional. No puedes resolver el mismo efecto crítico dos veces.";u.impl=true}
}
install();})(typeof globalThis!=='undefined'?globalThis:window);

/* ---- v78: Yavaris ---- */
(function(G){
function install(){const R=G.Armada;if(!R||R._u8||!R._u3)return;R._u8=1;
 const lt=R.legalTargets;R.legalTargets=function(S,att,zone,viaCmd){const res=lt.call(this,S,att,zone,viaCmd);
  if(!R.isShip(att)&&S.cmdSq&&S.sqAct&&S.sqAct.id===att.id&&!S.sqAct.moved){const sh=R.byId(S,S.cmdSq.ship);
   if(sh&&sh.up&&sh.up.some(u=>u.id==='yavaris'))return res.map(r=>r.pool&&r.pool.length&&!r.yav?Object.assign({},r,{yav:1,pool:[...r.pool,r.pool.includes('r')&&!R.isShip(r.o)?'r':r.pool[0]]}):r)}
  return res};
 const u=G.UPG.yavaris;if(u){u.txt="Escuadrón: cada escuadrón que actives puede atacar solamente. Si lo hace, al atacar añade 1 dado a su reserva de un color que ya tenga.";u.impl=true}
}
install();})(typeof globalThis!=='undefined'?globalThis:window);

/* ---- v79: cambios de motor — Instigator, Commander Beck, Grand Inquisitor, Squall, Rapid Launch Bays ---- */
(function(G){
const TX={
 instigator:"Los escuadrones enemigos a distancia 1 se consideran enzarzados con 2 escuadrones adicionales, aunque no lo estén realmente (no pueden moverse salvo Grit con menos de 2, y sólo pueden atacar escuadrones).",
 commanderbeck:"Durante tu activación puedes resolver un comando como si hubieras gastado una ficha de comando. Si lo haces, ganas 1 ficha de asalto del tipo correspondiente. Puedes hacerlo dos veces por activación.",
 thegrandinquisitor:"Cuando una nave enemiga a distancia 1–5 cambia su velocidad, puedes agotar esta carta para aumentar o reducir tu velocidad en 1.",
 squall:"Al activarte puedes elegir hasta 3 escuadrones amigos no enzarzados a alcance cerca–medio: pueden moverse hasta distancia 2, pero no pueden terminar enzarzados.",
 rapidlaunchbays:"Antes de desplegar, apartas hasta tu valor de escuadrón de escuadrones amigos. O: por cada escuadrón que activarías con este comando, puedes colocar uno apartado a distancia 1 de tu nave (no se mueve esta activación).",
 chimaera:"Requiere barras de mejoras por tipo (no modeladas en esta versión: no tiene efecto).",
 ministertua:"Requiere barras de mejoras por tipo (no modeladas en esta versión: no tiene efecto)."};
function install(){const R=G.Armada;if(!R||R._u9||!R._u3)return;R._u9=1;const M=G.MM;
 const has=(s,id)=>!!(s.up&&s.up.find(u=>u.id===id));
 const rdy=(s,id)=>{const u=s.up&&s.up.find(x=>x.id===id);return u&&!u.ex?u:null};
 const sdist=(q,s)=>G.polyDist(G.circlePoly(q.x,q.y,M.SQ_R),R.basePoly(s));
 const ev=(S,p,t)=>R.ev(S,'cmd',t,{who:p});
 /* Instigator */
 R.instig=function(S,q){if(q.reserve||q.destroyed)return false;return S.ships.some(s=>!s.destroyed&&s.owner!==q.owner&&has(s,'instigator')&&sdist(q,s)<=M.DIST[0])};
 /* Commander Beck */
 const NM={nav:'Navegar',sq:'Escuadrón',rep:'Reparar',con:'Concentrar fuego'};
 R.promptH.beck={apply(S,q,sel){const s=R.byId(S,q.data.ship);if(!s||s.destroyed||!sel.length)return;s.beckLeft=s.beckLeft==null?2:s.beckLeft;
   for(const k of sel.slice(0,s.beckLeft)){if(!(s.toks[k]>0)){s.toks[k]=1;s.beckToks=(s.beckToks||[]).concat(k)}
     if(R.gainRaid)R.gainRaid(S,s,k);s.beckLeft--;ev(S,q.p,`${R.def(s).name}: Commander Beck resuelve ${NM[k]} como si gastara una ficha`)}},
  ai(S,q){const s=R.byId(S,q.data.ship);const pr=['con','nav'];return pr.filter(k=>q.opts.some(o=>o.id===k)).slice(0,2)}};
 const ea=R.endActivation;R.endActivation=function(S){const s=S.act&&R.byId(S,S.act.ship);const r=ea.call(this,S);
  if(s&&s.beckToks){for(const k of s.beckToks)if(s.toks[k]>0)s.toks[k]=0;s.beckToks=null}return r};
 /* Grand Inquisitor */
 R.promptH.gi={apply(S,q,sel){if(sel[0]!=='yes'&&sel[0]!=='no'&&!sel.length)return;const s=R.byId(S,q.data.ship),u=s&&rdy(s,'thegrandinquisitor');if(!u||sel[0]==='no')return;
   const d=sel[0]==='yes'?q.data.dir:sel[0]==='up'?1:-1;const sp=Object.keys(R.def(s).speed).map(Number);const n=s.speed+d;if(!sp.includes(n)&&n!==0)return;
   u.ex=1;s.speed=n;ev(S,q.p,`${R.def(s).name}: The Grand Inquisitor ${d>0?'aumenta':'reduce'} su velocidad a ${n}`)},ai(){return ['yes']}};
 const mv=R.maneuver;R.maneuver=function(S,opts){const s=S.act&&R.byId(S,S.act.ship);const before=s&&s.speed;const r=mv.call(this,S,opts);
  if(s&&r&&r.ok&&before!=null&&s.speed!==before)for(const g of S.ships)if(!g.destroyed&&g.owner!==s.owner&&rdy(g,'thegrandinquisitor')&&G.polyDist(R.basePoly(g),R.basePoly(s))<=M.DIST[4]){
    const dir=s.speed>before?1:-1,sp=Object.keys(R.def(g).speed).map(Number),n=g.speed+dir;if(!sp.includes(n))continue;
    R.decide(S,{p:g.owner,kind:'gi',title:`${R.def(g).name}: The Grand Inquisitor — ${R.def(s).name} cambió su velocidad; ¿${dir>0?'aumentar':'reducir'} la tuya en 1?`,data:{ship:g.id,dir},opts:[{id:'yes',label:'Sí (agotar)'},{id:'no',label:'No'}]})}
  return r};
 /* Squall */
 const engagedAfter=(S,q)=>R.engaged(S,q).length>0||R.instig(S,q);
 R.promptH.squall={apply(S,q,sel){if(sel[0]!=='yes')return;const s=R.byId(S,q.data.ship);if(!s||s.destroyed)return;let n=0;
   const cand=S.sqs.filter(x=>!x.destroyed&&!x.reserve&&x.owner===s.owner&&!R.engaged(S,x).length&&sdist(x,s)<=M.RANGE[1]);
   const foes=S.sqs.filter(x=>!x.destroyed&&!x.reserve&&x.owner!==s.owner).concat(S.ships.filter(x=>!x.destroyed&&x.owner!==s.owner));
   for(const x of cand){if(n>=3)break;if(!foes.length)break;
    const tgt=foes.map(f=>({f,d:Math.hypot(f.x-x.x,f.y-x.y)})).sort((a,b)=>a.d-b.d)[0].f;
    const dx=tgt.x-x.x,dy=tgt.y-x.y,L=Math.hypot(dx,dy)||1;let moved=false;
    for(const stp of [M.DIST[1],M.DIST[1]*.75,M.DIST[1]*.5,M.DIST[0]]){const nx=x.x+dx/L*stp,ny=x.y+dy/L*stp;
     if(nx<M.SQ_R||ny<M.SQ_R||nx>M.W-M.SQ_R||ny>M.H-M.SQ_R)continue;if(R.sqBlocked(S,x,nx,ny))continue;
     const ox=x.x,oy=x.y;x.x=nx;x.y=ny;const bad=engagedAfter(S,x);if(bad){x.x=ox;x.y=oy;continue}moved=true;break}
    if(moved)n++}
   ev(S,q.p,`${R.def(s).name}: Squall mueve ${n} escuadrón(es)`)},ai(){return ['yes']}};
 /* Rapid Launch Bays: apartar tras el despliegue, colocar con Escuadrón */
 const cad=R.cmdAfterDeploy;R.cmdAfterDeploy=function(S){if(cad)cad.call(this,S);
  for(const s of S.ships)if(!s.destroyed&&has(s,'rapidlaunchbays')){let k=R.def(s).sq||0;
   const sq=S.sqs.filter(q=>q.owner===s.owner&&!q.destroyed&&!q.reserve).sort((a,b)=>R.sdef(a).pts-R.sdef(b).pts);
   for(const q of sq){if(k<=0)break;q.reserve=true;q.destroyed=true;q.x=-9999;q.y=-9999;q.rlb=s.id;k--}
   if(k<(R.def(s).sq||0))ev(S,s.owner,`${R.def(s).name}: Rapid Launch Bays aparta ${(R.def(s).sq||0)-k} escuadrón(es)`)}};
 const place=(S,q,s)=>{for(let r=M.SQ_R+4;r<=M.DIST[0]+M.SQ_R+40;r+=8)for(let k=0;k<24;k++){const a=k/24*2*Math.PI;
   const x=s.x+Math.cos(a)*(r+(R.def(s).len||60)/2),y=s.y+Math.sin(a)*(r+(R.def(s).len||60)/2);
   if(x<M.SQ_R||y<M.SQ_R||x>M.W-M.SQ_R||y>M.H-M.SQ_R)continue;if(R.sqBlocked(S,q,x,y))continue;
   const sd=G.polyDist(G.circlePoly(x,y,M.SQ_R),R.basePoly(s));if(sd>M.DIST[0]||sd<=0)continue;
   q.reserve=false;q.destroyed=false;q.x=x;q.y=y;q.rlb=null;q.nmUid=S.cmdSq?S.cmdSq.uid:null;return true}return false}; /* RRG errata (RLB): «puedes colocar 1» (sin «en su lugar»): no consume la activación; el escuadrón colocado no puede moverse en esta activación */
 R.promptH.rlb={apply(S,q,sel){const s=R.byId(S,q.data.ship);if(!s||!sel.length||sel[0]==='no')return;let n=0;
   for(const id of sel){if(!S.cmdSq||(S.cmdSq.rlbN||0)>=(S.cmdSq.n0||0))break;const x=R.byId(S,+id);if(!x||!x.reserve||x.rlb!==s.id)continue;if(place(S,x,s)){S.cmdSq.rlbN=(S.cmdSq.rlbN||0)+1;n++}}
   if(n)ev(S,q.p,`${R.def(s).name}: Rapid Launch Bays coloca ${n} escuadrón(es) a distancia 1`)},
  ai(S,q){return q.opts.filter(o=>o.id!=='no').map(o=>o.id)}};
 const cs=R.cmdSquadron;R.cmdSquadron=function(S,useDial,useTok){const r=cs.call(this,S,useDial,useTok);
  if(r&&r.ok&&S.cmdSq){S.cmdSq.uid=(S.uidC=(S.uidC||0)+1);S.cmdSq.n0=S.cmdSq.left;S.cmdSq.rlbN=0}
  if(r&&r.ok){const s=R.byId(S,S.act.ship);if(has(s,'rapidlaunchbays')){const res=S.sqs.filter(x=>x.reserve&&x.rlb===s.id);
   if(res.length)R.decide(S,{p:s.owner,kind:'rlb',title:`${R.def(s).name}: Rapid Launch Bays — ¿colocar escuadrones apartados?`,data:{ship:s.id},multi:true,opts:res.map(x=>({id:String(x.id),label:R.sdef(x).name})).concat([{id:'no',label:'No colocar'}])})}}
  return r};
 /* activación: Beck y Squall */
 const ua=R.upActivate;R.upActivate=function(S,s){if(ua)ua.call(this,S,s);
  if(s.u9act===S.round)return;s.u9act=S.round;
  if(has(s,'commanderbeck')){s.beckLeft=2;R.decide(S,{p:s.owner,kind:'beck',title:`${R.def(s).name}: Commander Beck — resolver comando(s) como si gastaras ficha (hasta 2, ganas ficha de asalto)`,data:{ship:s.id},multi:true,opts:Object.entries(NM).map(([id,label])=>({id,label})).concat([])})}
  if(rdy(s,'squall')&&S.sqs.some(x=>!x.destroyed&&!x.reserve&&x.owner===s.owner&&!R.engaged(S,x).length&&sdist(x,s)<=M.RANGE[1])){
   R.decide(S,{p:s.owner,kind:'squall',title:`${R.def(s).name}: Squall — ¿mover hasta 3 escuadrones no enzarzados a distancia 2?`,data:{ship:s.id},opts:[{id:'yes',label:'Sí'},{id:'no',label:'No'}]})}};
 for(const [k,t] of Object.entries(TX)){const u=G.UPG[k];if(u){u.txt=t;u.impl=!/^Requiere/.test(t)}}
}
install();})(typeof globalThis!=='undefined'?globalThis:window);

/* ---- v80: textos oficiales leídos (OCR) de las cartas del mod para comandantes con efecto ya implementado ---- */
(function(G){const T={
 leiaorgana:"Cuando una nave amiga resuelve un comando gastando un dial, si no ha resuelto otro comando esta ronda, puede resolverlo como si además hubiera gastado una ficha del mismo tipo. Si lo hace, no puede resolver más comandos esta ronda.",
 darthvader:"Mientras una nave amiga ataca a una nave, puede gastar 1 ficha de defensa para relanzar cualquier número de dados de su reserva de ataque.",
 emperorpalpatine:"Tras desplegar flotas, coloca 1 ficha de defensa de cada tipo en esta carta. Al inicio de cada fase de naves puedes descartar 1 de ellas: hasta final de ronda, si una nave o escuadrón enemigo gasta una ficha del mismo tipo en su paso de gastar fichas de defensa, esa ficha se descarta.",
 kyrstaagate:"Tras desplegar, gana 1 ficha de comando. Durante tu paso de gastar fichas de defensa, si tu velocidad no es 0, puedes descartar 1 ficha de defensa para resolver su efecto. No puedes resolver el efecto de cada tipo más de una vez por ataque.",
 ahsokatano:"Delta-7 Aethersprite: tras moverte, elige otro escuadrón amigo a distancia 1: realiza un ataque contra un escuadrón enemigo a distancia 1 con armamento antiescuadrón de 2 dados azules (aunque ya esté activado)."};
for(const [k,t] of Object.entries(T)){const u=G.UPG&&G.UPG[k];if(u){u.txt=t;u.impl=true}}})(globalThis);
