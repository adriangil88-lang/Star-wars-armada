/* v63: comandantes y cartas restantes sobre el panel de decisiones.
   Sloane, Trench, Palpatine, Draven, Bail Organa, Jerjerrod, Rieekan, Raddus, Tranquility, Wat Tambor, Maarek, Morna. */
(function(G){
const A=()=>G.Armada;const TY=['nav','sq','rep','con'];const NM={nav:'Navegar',sq:'Escuadrón',rep:'Reparar',con:'Concentrar fuego',brace:'Brace',redirect:'Redirect',evade:'Evade',scatter:'Scatter',contain:'Contain',salvo:'Salvo'};
const flag=(S,p)=>S.ships.find(s=>s.owner===p&&s.flag&&!s.destroyed);
const cmdOf=(S,p)=>S.cmdr&&S.cmdr[p]&&flag(S,p)?S.cmdr[p]:null;
const hasUp=(s,id)=>!!(s.up&&s.up.some(u=>u.id===id));
const typeOpts=(arr)=>[...new Set(arr)].map(c=>({id:c,label:NM[c]||c}));
function install(){const Ar=A();if(!Ar||!Ar.promptH||Ar._cmd2||!Ar.cmdSquadron||!Ar.upAttackDone)return;Ar._cmd2=1;const H=Ar.promptH,MM=G.MM;
 const ev=(S,k,t,o)=>Ar.ev(S,k,t,o);
 const live=(S,p)=>S.ships.filter(s=>s.owner===p&&!s.destroyed);
 /* ---------- Maarek Stele: cambia 1 dado a una cara de crítico ---------- */
 H.maarek={apply(S,q,sel){const a=S.atk;if(!a||!sel.length)return;const i=+sel[0],d=a.dice[i];if(!d||d.fixed)return;a.dice[i]={c:d.c,f:'C',fixed:true};ev(S,'obj','Maarek Stele: cambia un dado a Crítico',{who:q.p})},
  ai(S,q){const a=S.atk;if(!a)return [];const i=a.dice.findIndex(d=>!d.fixed&&(d.f==='B'||d.f==='A'));return i>=0?[String(i)]:[]}};
 /* ---------- Morna Kee: gasta 1 ficha de defensa para relanzar dados ---------- */
 const tokSpend=t=>{if(t.st==='ready')t.st='exh';else if(t.st==='exh')t.st='gone'};
 H.morna={apply(S,q,sel){const a=S.atk;const at=Ar.byId(S,q.data.att);if(!a||!at||!sel.length)return;const t=(at.def||[]).find(x=>x.st==='ready')||(at.def||[]).find(x=>x.st==='exh');if(!t)return;
   tokSpend(t);let n=0;for(const k of sel){const d=a.dice[+k];if(d&&!d.fixed){a.dice[+k]=Ar.rollDie(S,d.c);n++}}ev(S,'obj','Morna Kee: gasta una ficha de defensa y relanza '+n+' dado(s)',{who:q.p})},
  ai(S,q){const a=S.atk;if(!a)return [];const bl=a.dice.map((d,i)=>[d,i]).filter(([d])=>!d.fixed&&(d.f==='B'||(d.f==='A')));return bl.length>=2?bl.map(x=>String(x[1])):[]}};
 /* ---------- Sloane: gasta un dado de precisión para gastar una ficha del defensor ---------- */
 H.sloane={apply(S,q,sel){const a=S.atk;const tg=Ar.byId(S,q.data.tgt);if(!a||!tg||!sel.length)return;const t=tg.def[+sel[0]];const i=a.dice.findIndex(d=>!d.fixed&&d.f==='A');if(!t||t.st==='gone'||i<0)return;
   a.dice.splice(i,1);tokSpend(t);ev(S,'obj','Admiral Sloane: gasta un dado de precisión para gastar la ficha '+t.t+' del defensor',{who:q.p})},
  ai(S,q){const tg=Ar.byId(S,q.data.tgt);const ord=['brace','scatter','evade','redirect','contain','salvo'];const c=q.opts.map(o=>+o.id).filter(i=>tg.def[i]).sort((x,y)=>ord.indexOf(tg.def[x].t)-ord.indexOf(tg.def[y].t))[0];return c===undefined?[]:[String(c)]}};
 /* ---------- cmdAtk: Maarek, Morna, Sloane ---------- */
 const pa=Ar.cmdAtk;Ar.cmdAtk=function(S,att,t,atk){if(pa)pa.call(this,S,att,t,atk);
  if(Ar.isShip(att)||!atk.dice.length)return;
  if(att.key==='empiredefmaarek'){const opts=[];atk.dice.forEach((d,i)=>{if(!d.fixed&&d.f!=='C')opts.push({id:String(i),label:'Dado '+(i+1)+' ('+d.f+') → Crítico'})});if(opts.length)Ar.decide(S,{p:att.owner,kind:'maarek',title:'Maarek Stele: cambia 1 dado a Crítico',opts})}
  if(att.key==='empiredecimatormorna'&&(att.def||[]).some(x=>x.st!=='gone')){const opts=atk.dice.map((d,i)=>d.fixed?null:{id:String(i),label:'Dado '+(i+1)+' ('+d.f+')'}).filter(Boolean);if(opts.length)Ar.decide(S,{p:att.owner,kind:'morna',title:'Morna Kee: gasta 1 ficha de defensa para relanzar los dados que elijas',multi:{min:0,max:opts.length},data:{att:att.id},opts})}
  if(cmdOf(S,att.owner)==='admiralsloane'){const rg=S.sqAct&&S.sqAct.id===att.id?S.sqAct.rogue:!!Ar.sdef(att).kw.rogue;
   if(!rg){const tg=t.o;if(atk.dice.some(d=>!d.fixed&&d.f==='A')&&tg.def&&tg.def.some(x=>x.st!=='gone'&&(Ar.isShip(tg)||['brace','scatter','evade'].includes(x.t)))){
     const opts=[];tg.def.forEach((x,i)=>{if(x.st!=='gone'&&(Ar.isShip(tg)||['brace','scatter','evade'].includes(x.t)))opts.push({id:String(i),label:(NM[x.t]||x.t)+(x.st==='exh'?' (agotada → se descarta)':'')})});
     Ar.decide(S,{p:att.owner,kind:'sloane',title:'Admiral Sloane: gasta un dado de precisión para gastar una ficha de defensa del defensor',data:{tgt:tg.id},opts})}
    if(Ar.isShip(t.o)&&!Ar.hasKw(S,att,'bomber')){const i=atk.dice.findIndex(d=>!d.fixed&&d.f==='C');if(i>=0){atk.dice[i]=Ar.rollDie(S,atk.dice[i].c);ev(S,'obj','Admiral Sloane: relanza un dado de crítico',{who:att.owner})}}}}};
 // Morna: recupera una ficha al activarse
 const sa=Ar.sqActivate;Ar.sqActivate=function(S,id){const r=sa.call(this,S,id);if(r&&r.ok){const q=Ar.byId(S,id);if(q&&q.key==='empiredecimatormorna'){const t=(q.def||[]).find(x=>x.st==='gone');if(t){t.st='ready';ev(S,'obj','Morna Kee: recupera una ficha de defensa',{who:q.owner})}}}return r};
 /* ---------- elección de fichas/diales de carta tras desplegar ---------- */
 const pickKind=(kind,store)=>{H[kind]={apply(S,q,sel){S[store]=S[store]||[[],[]];S[store][q.p]=S[store][q.p].concat(sel);},ai(S,q){return [kind==='trenchPick'?['con','sq','rep','nav'][(S.trenchPickN=(S.trenchPickN||0)+1)%4]:kind==='dravPick'?['sq','con'][(S.dravPickN=(S.dravPickN||0)+1)%2]:'con']}}};
 pickKind('trenchPick','cardDial');pickKind('dravPick','dravDial');
 H.bailPick={apply(S,q,sel){S.bailTok=S.bailTok||[[],[]];S.bailTok[q.p]=sel.slice()},ai(){return ['sq','rep','con','nav']}};
 const ad=Ar.cmdAfterDeploy;Ar.cmdAfterDeploy=function(S){S.cardDial=[[],[]];S.dravDial=[[],[]];S.bailTok=[[],[]];S.palp=[[],[]];S.palpAct=[null,null];S.trenchAct=[null,null];S.dravAct=[null,null];S.trenchPickN=0;S.dravPickN=0;if(ad)ad.call(this,S);
  for(const p of [S.first,1-S.first]){const c=cmdOf(S,p);
   if(c==='admiraltrench')for(let i=0;i<4;i++)Ar.decide(S,{p,kind:'trenchPick',title:'Admiral Trench: dial '+(i+1)+' de 4 para la carta',noSkip:true,opts:TY.map(c=>({id:c,label:NM[c]}))});
   if(c==='generaldraven')for(let i=0;i<2;i++)Ar.decide(S,{p,kind:'dravPick',title:'General Draven: dial '+(i+1)+' de 2 para la carta',noSkip:true,opts:TY.map(c=>({id:c,label:NM[c]}))});
   if(c==='bailorgana')Ar.decide(S,{p,kind:'bailPick',title:'Bail Organa: elige los tipos de ficha de la carta',noSkip:true,multi:{min:1,max:4},opts:TY.map(c=>({id:c,label:NM[c]}))});
   if(c==='emperorpalpatine'){S.palp[p]=['brace','redirect','evade','scatter','contain','salvo'];ev(S,'cmd','Emperor Palpatine: coloca una ficha de defensa de cada tipo en la carta',{who:p})}
   if(c==='admiralraddus'){const el=live(S,p).filter(x=>!x.flag&&Ar.def(x).cmd<=3);if(el.length)Ar.decide(S,{p,kind:'raddusAside',title:'Admiral Raddus: aparta una nave (valor de mando ≤3) para desplegarla más tarde',opts:el.map(x=>({id:String(x.id),label:Ar.def(x).name}))})}}};
 /* ---------- inicio de cada fase de naves: Trench, Draven, Palpatine ---------- */
 H.trenchUse={apply(S,q,sel){if(!sel.length)return;const d=(S.cardDial||[])[q.p];const i=d.indexOf(sel[0]);if(i<0)return;d.splice(i,1);S.trenchAct[q.p]=sel[0];ev(S,'cmd','Admiral Trench: revela y descarta un dial de '+NM[sel[0]],{who:q.p})},ai(S,q){const o=q.opts.map(x=>x.id);return [['sq','rep','con','nav'].find(c=>o.includes(c))||o[0]]}};
 H.dravUse={apply(S,q,sel){if(!sel.length)return;const d=(S.dravDial||[])[q.p];const i=d.indexOf(sel[0]);if(i<0)return;d.splice(i,1);S.dravAct[q.p]=sel[0];ev(S,'cmd','General Draven: revela y descarta un dial de '+NM[sel[0]],{who:q.p})},ai(S,q){return [q.opts[0].id]}};
 H.palpUse={apply(S,q,sel){if(!sel.length)return;const d=(S.palp||[])[q.p];const i=d.indexOf(sel[0]);if(i<0)return;d.splice(i,1);S.palpAct[q.p]=sel[0];ev(S,'cmd','Emperor Palpatine: descarta una ficha de '+NM[sel[0]]+'; las fichas enemigas de ese tipo se descartarán al gastarse',{who:q.p})},
  ai(S,q){const en=S.ships.filter(s=>s.owner!==q.p&&!s.destroyed);const cnt={};for(const s of en)for(const t of s.def)if(t.st!=='gone')cnt[t.t]=(cnt[t.t]||0)+1;const o=q.opts.map(x=>x.id).sort((a,b)=>(cnt[b]||0)-(cnt[a]||0));return (cnt[o[0]]||0)>0?[o[0]]:[]}};
 const ss=Ar.cmdShipStart;Ar.cmdShipStart=function(S){S.palpAct=[null,null];S.trenchAct=[null,null];S.dravAct=[null,null];if(ss)ss.call(this,S);
  for(const p of [S.first,1-S.first]){const c=cmdOf(S,p);
   if(c==='admiraltrench'&&(S.cardDial[p]||[]).length)Ar.decide(S,{p,kind:'trenchUse',title:'Admiral Trench: ¿revelar y descartar un dial de la carta? (las naves con solo ficha del tipo resolverán dial y ficha)',opts:typeOpts(S.cardDial[p])});
   if(c==='generaldraven'&&(S.dravDial[p]||[]).length)Ar.decide(S,{p,kind:'dravUse',title:'General Draven: ¿revelar y descartar un dial de la carta? (los diales enemigos de ese tipo se resuelven como ficha)',opts:typeOpts(S.dravDial[p])});
   if(c==='emperorpalpatine'&&(S.palp[p]||[]).length)Ar.decide(S,{p,kind:'palpUse',title:'Emperor Palpatine: ¿descartar una ficha de la carta? (se descartará la ficha enemiga equivalente que se gaste)',opts:typeOpts(S.palp[p])})}};
 /* ---------- Escuadrón / Reparar: Trench (ficha sola = dial+ficha), Draven (dial enemigo = ficha) ---------- */
 const cs=Ar.cmdSquadron;Ar.cmdSquadron=function(S,d,t){const s=Ar.byId(S,S.act&&S.act.ship);if(!s)return cs.call(this,S,d,t);
  const dialOk=d&&s.rev==='sq'&&!s.revUsed,tr=S.trenchAct&&S.trenchAct[s.owner]==='sq'&&cmdOf(S,s.owner)==='admiraltrench',dv=S.dravAct&&S.dravAct[1-s.owner]==='sq'&&cmdOf(S,1-s.owner)==='generaldraven';
  if(tr&&!dialOk&&t&&s.toks.sq>0&&!s.sqUsed&&!(Ar.raidOf&&Ar.raidOf(s).sq)){s.toks.sq--;s.sqUsed=true;const n=Ar.def(s).sq;S.cmdSq={ship:s.id,left:n,acted:[],cur:null};ev(S,'cmd','Admiral Trench: la ficha de Escuadrón se resuelve con dial y ficha ('+n+')',{who:s.owner});return {ok:1,n}}
  const r=cs.call(this,S,d,t);if(r&&r.ok&&dv&&dialOk&&!t&&S.cmdSq){S.cmdSq.left=1;r.n=1;ev(S,'cmd','General Draven: el dial de Escuadrón se resuelve como ficha',{who:s.owner})}return r};
 const rp=Ar.repair;Ar.repair=function(S,d,t){const s=Ar.byId(S,S.act&&S.act.ship);if(!s||s.repUsed)return rp.call(this,S,d,t);
  const dialOk=d&&s.rev==='rep'&&!s.revUsed,tr=S.trenchAct&&S.trenchAct[s.owner]==='rep'&&cmdOf(S,s.owner)==='admiraltrench',dv=S.dravAct&&S.dravAct[1-s.owner]==='rep'&&cmdOf(S,1-s.owner)==='generaldraven';
  if(tr&&!dialOk&&t&&s.toks.rep>0){const r=rp.call(this,S,false,true);if(r&&r.ok){const e=Ar.def(s).eng;const ex=e-r.points;if(ex>0){S.act.rep.left+=ex;r.points=e}ev(S,'cmd','Admiral Trench: la ficha de Reparar se resuelve con dial y ficha',{who:s.owner})}return r}
  const r=rp.call(this,S,d,t);if(r&&r.ok&&dv&&dialOk&&S.act.rep){const e=Math.ceil(Ar.def(s).eng/2)*(t?2:1);S.act.rep.left=e;r.points=e;ev(S,'cmd','General Draven: el dial de Reparar se resuelve como ficha',{who:s.owner})}return r};
 /* ---------- Bail Organa: dial adicional al revelar ---------- */
 H.bailUse={apply(S,q,sel){const s=Ar.byId(S,q.data.ship);if(!s)return;const bt=S.bailTok[q.p];s.xd=s.xd||[];for(const c of sel){const i=bt.indexOf(c);if(i<0)continue;bt.splice(i,1);s.xd.push(c);ev(S,'cmd','Bail Organa: '+Ar.def(s).name+' gana un dial adicional de '+NM[c],{who:q.p})}},
  ai(S,q){const s=Ar.byId(S,q.data.ship);const o=q.opts.map(x=>x.id);const out=[];if(s.dmg.length&&o.includes('rep'))out.push('rep');if(o.includes('sq')&&S.sqs.some(x=>!x.destroyed&&x.owner===s.owner&&!x.activated))out.push('sq');if(o.includes('con'))out.push('con');return out.slice(0,2)}};
 const promote=(S,s)=>{if(s&&s.revUsed&&s.xd&&s.xd.length){s.rev=s.xd.shift();s.revUsed=false;ev(S,'cmd',Ar.def(s).name+' usa un dial adicional: '+NM[s.rev],{who:s.owner})}};
 for(const f of ['cmdSquadron','repair','maneuver','dialToToken']){const o=Ar[f];if(typeof o!=='function')continue;Ar[f]=function(...a){const r=o.apply(this,a);const S=a[0];if(S&&S.act&&r&&!r.err)promote(S,Ar.byId(S,S.act.ship));return r}}
 { const o=Ar.atkAction;Ar.atkAction=function(S,act){const r=o.call(this,S,act);if(r&&!r.err&&S.atk&&act&&act.t==='conDial'){promote(S,Ar.byId(S,S.atk.att))}return r}}
 /* ---------- activación: Bail Organa, Jerjerrod, Raddus (no puede ser la primera) ---------- */
 H.jerj={apply(S,q,sel){if(sel[0]!=='yes')return;const s=Ar.byId(S,q.data.ship);if(!s||s.destroyed)return;Ar.damageSimple(S,s,1);s.firstII=true;ev(S,'cmd','Moff Jerjerrod: '+Ar.def(s).name+' sufre 1 de daño; su primer valor de giro pasa a II',{who:s.owner})},
  ai(S,q){const s=Ar.byId(S,q.data.ship);return s&&s.hmax-s.dmg.length>=6&&s.speed>=2?['yes']:[]}};
 const yl=Ar.yawList;Ar.yawList=function(s,speed,boost){const r=yl.call(this,s,speed,boost);if(s.firstII&&r.length)r[0]=2;return r};
 const ac=Ar.activate;Ar.activate=function(S,id){const s0=Ar.byId(S,id);
  if(s0&&s0.raddusR===S.round&&S.phase==='ship'&&!S.act&&!S.ships.some(x=>x.owner===s0.owner&&x.activated&&!x.destroyed)&&Ar.unactivated(S,s0.owner).length>1)return {err:'Admiral Raddus: esa nave no puede activarse la primera'};
  const r=ac.call(this,S,id);if(!r||!r.ok)return r;const s=Ar.byId(S,id);s.firstII=false;
  const bt=(S.bailTok||[[],[]])[s.owner]||[];if(cmdOf(S,s.owner)==='bailorgana'&&bt.length)Ar.decide(S,{p:s.owner,kind:'bailUse',title:'Bail Organa: descarta fichas de la carta para dar dials adicionales a '+Ar.def(s).name,multi:{min:0,max:bt.length},data:{ship:s.id},opts:typeOpts(bt)});
  if(cmdOf(S,s.owner)==='moffjerjerrod'&&s.speed>0)Ar.decide(S,{p:s.owner,kind:'jerj',title:'Moff Jerjerrod: ¿sufrir 1 de daño para que el primer valor de giro sea II?',data:{ship:s.id},opts:[{id:'yes',label:'Sí, sufrir 1 de daño'}]});
  return r};
 { const un=Ar.unactivated;Ar.unactivated=function(S,p){const l=un.call(this,S,p);if(l.length>1&&!S.ships.some(x=>x.owner===p&&x.activated&&!x.destroyed)){const f=l.filter(x=>x.raddusR!==S.round);if(f.length)return f}return l}}
 /* ---------- Rieekan ---------- */
 Ar.rieekanSave=function(S,o){if(o.zombie)return true;const isS=Ar.isShip(o);if(!isS&&!(Ar.sdef(o).uniq))return false;if(cmdOf(S,o.owner)!=='generalrieekan')return false;
  S.rieR=S.rieR||[0,0];if(S.rieR[o.owner]===S.round)return false;S.rieR[o.owner]=S.round;o.zombie=true;ev(S,'cmd','General Rieekan: '+(isS?Ar.def(o).name:Ar.sdef(o).name)+' permanece en juego hasta el final de la fase de estado',{who:o.owner});return true};
 Ar.rieekanEnd=function(S){for(const o of S.ships.concat(S.sqs))if(o.zombie){o.zombie=false;if(Ar.isShip(o)){if(!o.destroyed)Ar.destroyShip(S,o)}else if(!o.destroyed)Ar.destroySq(S,o)}};
 /* ---------- Tranquility ---------- */
 H.tranq={apply(S,q,sel){const a=S.atk;const s=Ar.byId(S,q.data.ship);if(sel.length&&a&&s){const z=sel[0],to=a.tZone;const n=Math.min(2,s.shields[z]||0);if(n>0&&z!==to&&(s.shields[to]||0)+n<=6){s.shields[z]-=n;s.shields[to]+=n;ev(S,'def','Tranquility: mueve '+n+' escudo(s) de '+z+' a '+to,{who:s.owner})}}
   if(!(a&&a.inPre)&&S.atk)Ar.atkAction(S,{t:'defDone'})},
  ai(S,q){const s=Ar.byId(S,q.data.ship);const a=S.atk;if(!a)return [];const best=q.opts.map(o=>o.id).sort((x,y)=>s.shields[y]-s.shields[x])[0];return best&&s.shields[best]>0&&(s.shields[a.tZone]||0)<4?[best]:[]}};
 Ar.defPre=function(S){const a=S.atk,tg=Ar.byId(S,a.tgt);if(!Ar.isShip(tg)||!hasUp(tg,'tranquility')||(a.spentTypes||[]).length>=2||!a.tZone)return false;
  const zs=Object.keys(tg.shields).filter(z=>z!==a.tZone&&tg.shields[z]>0);if(!zs.length||tg.shields[a.tZone]>=6)return false;
  a.inPre=true;const pend=Ar.decide(S,{p:tg.owner,kind:'tranq',title:'Tranquility: mueve hasta 2 escudos a la zona defensora ('+a.tZone+')',data:{ship:tg.id},opts:zs.map(z=>({id:z,label:z+' ('+tg.shields[z]+')'}))});a.inPre=false;return pend};
 /* ---------- Wat Tambor: gastar escudos para ganar puntos de ingeniería (Reparar) ---------- */
 const rs=Ar.repairSpend;Ar.repairSpend=function(S,kind,arg){if(kind!=='tambor')return rs.call(this,S,kind,arg);const s=Ar.byId(S,S.act.ship);const r=S.act.rep;if(!r)return {err:'sin reparar'};
  if(!hasUp(s,'wattambor'))return {err:'sin Wat Tambor'};r.tam=r.tam||0;if(r.tam>=2)return {err:'máximo 2 escudos'};const z=arg.zone;let src=s;if(arg.ship!=null&&arg.ship!==s.id){src=Ar.byId(S,arg.ship);if(!src||src.destroyed||src.owner!==s.owner||G.polyDist(Ar.basePoly(s),Ar.basePoly(src))>G.MM.DIST[4])return {err:'nave fuera de alcance'};
   if(r.tamSrc!=null&&(r.tamSrc!==src.id||r.tamZ!==z))return {err:'solo una zona de otra nave'};if(r.tamSrc==null&&r.tam>0)return {err:'ya usaste escudos propios'};r.tamSrc=src.id;r.tamZ=z}
  else if(r.tamSrc!=null)return {err:'ya usaste otra nave'};
  if(!(src.shields[z]>0))return {err:'sin escudos'};
  src.shields[z]--;r.tam++;r.left+=2;ev(S,'cmd','Wat Tambor: gasta 1 escudo de '+z+' y gana 2 puntos de ingeniería',{who:s.owner});return {ok:1}};
 { const ai=G.aiRepairStep;}
 /* ---------- Raddus: despliegue tardío ---------- */
 H.raddusAside={apply(S,q,sel){const s=sel.length?Ar.byId(S,+sel[0]):null;if(!s||s.destroyed)return;s.aside=true;s.destroyed=true;S.raddusShip=S.raddusShip||[null,null];S.raddusShip[q.p]=s.id;ev(S,'cmd','Admiral Raddus: aparta a '+Ar.def(s).name+' para desplegarla más tarde',{who:q.p})},
  ai(S,q){const best=q.opts.map(o=>Ar.byId(S,+o.id)).sort((a,b)=>Ar.def(b).pts-Ar.def(a).pts)[0];return best?[String(best.id)]:[]}};
 H.raddusDeploy={apply(S,q,sel){if(sel[0]!=='yes')return;const s=Ar.byId(S,S.raddusShip[q.p]);const f=flag(S,q.p);if(!s||!s.aside||!f)return;Ar.raddusPlace(S,s,f)},
  ai(S){return S.round>=2?['yes']:[]}};
 Ar.raddusPlaceAuto=function(S,s,f){const V=G.V||{dist:(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])};const d=Ar.def(s);const old={x:s.x,y:s.y,a:s.a};let ok=false;
  const sat=G.satOverlap;const inb=poly=>poly.every(p=>p[0]>=0&&p[1]>=0&&p[0]<=MM.W&&p[1]<=MM.H);
  for(let k=0;k<600&&!ok;k++){const dm=G.shipDims(d),df=G.shipDims(Ar.def(f));const R=(MM.DIST[1]+dm.l/2+df.l/2)*(0.45+0.55*S.rn()),an=S.rn()*Math.PI*2;s.x=f.x+Math.cos(an)*R;s.y=f.y+Math.sin(an)*R;s.a=f.a+(k%3===0?0:(S.rn()<0.5?1:-1)*Math.PI/2*(k%3===1?1:0));
   const poly=Ar.basePoly(s);if(!inb(poly))continue;if(G.polyDist(poly,Ar.basePoly(f))>MM.DIST[1]||sat(poly,Ar.basePoly(f)))continue;
   if(S.ships.some(o=>o!==s&&!o.destroyed&&sat(poly,Ar.basePoly(o))))continue;if(S.sqs.some(q=>!q.destroyed&&sat(poly,Ar.sqPoly(q))))continue;if((S.obstacles||[]).some(o=>sat(poly,o.poly)))continue;ok=true}
  if(!ok){s.x=old.x;s.y=old.y;s.a=old.a;return false}
  s.destroyed=false;s.aside=false;s.raddusR=S.round;ev(S,'info',Ar.def(s).name+' se despliega (Admiral Raddus)',{who:s.owner,id:s.id});return true};
 /* RRG Raddus: el dueño elige dónde despliega la nave (distancia 1–2 del insignia); candidatas legales */
 Ar.raddusCands=function(S,s,f){const d=Ar.def(s),sat=G.satOverlap,out=[];const inb=poly=>poly.every(p=>p[0]>=0&&p[1]>=0&&p[0]<=MM.W&&p[1]<=MM.H);const o0={x:s.x,y:s.y,a:s.a};
  for(let k=0;k<1500&&out.length<10;k++){const dm=G.shipDims(d),df=G.shipDims(Ar.def(f));const R=(MM.DIST[1]+dm.l/2+df.l/2)*(0.45+0.55*S.rn()),an=S.rn()*Math.PI*2;
   s.x=f.x+Math.cos(an)*R;s.y=f.y+Math.sin(an)*R;s.a=f.a+(k%3===0?0:(S.rn()<0.5?1:-1)*Math.PI/2*(k%3===1?1:0));
   const poly=Ar.basePoly(s);if(!inb(poly))continue;if(G.polyDist(poly,Ar.basePoly(f))>MM.DIST[1]||sat(poly,Ar.basePoly(f)))continue;
   if(S.ships.some(o=>o!==s&&!o.destroyed&&sat(poly,Ar.basePoly(o))))continue;if(S.sqs.some(q=>!q.destroyed&&sat(poly,Ar.sqPoly(q))))continue;if((S.obstacles||[]).some(o=>sat(poly,o.poly)))continue;
   if(out.every(c2=>Math.hypot(c2.x-s.x,c2.y-s.y)>dm.l*0.8||Math.abs(c2.a-s.a)>0.5))out.push({x:s.x,y:s.y,a:s.a})}
  s.x=o0.x;s.y=o0.y;s.a=o0.a;return out};
 Ar.raddusPlace=function(S,s,f){
  if(!(Ar.isHuman&&Ar.isHuman(S,s.owner)))return Ar.raddusPlaceAuto(S,s,f);
  const cs=Ar.raddusCands(S,s,f);if(!cs.length)return false;
  const dir=c2=>{let rel=Math.atan2(c2.y-f.y,c2.x-f.x)-(f.a-Math.PI/2);rel=((rel%6.2832)+6.2832)%6.2832;return ['proa','proa-estribor','estribor','popa-estribor','popa','popa-babor','babor','proa-babor'][Math.round(rel/(Math.PI/4))%8]};
  S.raddusCands=cs;Ar.decide(S,{p:s.owner,kind:'raddusPose',title:'Admiral Raddus: elige dónde despliegas a '+Ar.def(s).name+' (distancia 1–2 del insignia)',data:{ship:s.id},opts:cs.map((c2,i)=>({id:'c'+i,label:`${dir(c2)} · rumbo ${Math.round(((c2.a-f.a)*180/Math.PI+360)%360)}° respecto al insignia`})),noSkip:true});return true};
 H.raddusPose={apply(S,q,sel){const s=Ar.byId(S,q.data.ship),c2=(S.raddusCands||[])[+String(sel[0]||'c0').slice(1)];if(!s||!c2)return;
   s.x=c2.x;s.y=c2.y;s.a=c2.a;s.destroyed=false;s.aside=false;s.raddusR=S.round;S.raddusCands=null;ev(S,'info',Ar.def(s).name+' se despliega (Admiral Raddus)',{who:s.owner,id:s.id})},
  ai(S){return ['c0']}};
 const rb=Ar.cmdRoundBegin;Ar.cmdRoundBegin=function(S){if(rb)rb.call(this,S);
  for(const p of [0,1]){const id=(S.raddusShip||[])[p];if(id==null)continue;const s=Ar.byId(S,id);if(!s||!s.aside||!flag(S,p)||cmdOf(S,p)!=='admiralraddus')continue;
   Ar.decide(S,{p,kind:'raddusDeploy',title:'Admiral Raddus: ¿desplegar a '+Ar.def(s).name+' a distancia 1–2 de tu buque insignia?',opts:[{id:'yes',label:'Desplegar ahora'}]})}};
 for(const k of ['admiralsloane','admiraltrench','emperorpalpatine','generaldraven','bailorgana','moffjerjerrod','generalrieekan','admiralraddus'])if(G.CMD[k]){G.CMD[k].impl=true;G.CMD[k].partial=(k==='admiraltrench'||k==='generaldraven')}
 for(const k of ['tranquility','wattambor']){const u=G.UPG[k];if(u){u.impl=true;u.txt=u.txt.replace(' (Efecto no implementado)','')}}
 if(G.CMD.generaldraven)G.CMD.generaldraven.txt=G.CMD.generaldraven.txt.replace(' (Efecto no implementado)','');
}
install();
})(typeof globalThis!=='undefined'?globalThis:window);
