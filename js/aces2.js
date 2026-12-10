/* v64: ases restantes. Tel, Kickback, Anakin (Y-wing), Lando, Han, Mart/Eaden (minas), Jan Ors, Kit Fisto, Axe, Rhymer, Haor Chall,
   Vader (TIE Defender), Jendon, Fenn Rau. (Matchstick: relayFor en rules.js; Kanan: ASSAULT crítico + Cloak en raid.js/extra.js.) */
(function(G){
const A=()=>G.Armada;
function install(){const Ar=A();if(!Ar||!Ar.promptH||Ar._aces2||!Ar.nudgeSq||!Ar.rieekanSave)return;Ar._aces2=1;const H=Ar.promptH,MM=G.MM;
 const ev=(S,k,t,o)=>Ar.ev(S,k,t,o);const isS=o=>Ar.isShip(o);const sd=q=>Ar.sdef(q);
 const gap=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)-2*MM.SQ_R;
 const near=(a,b,d)=>gap(a,b)<=MM.DIST[d];
 const nearShip=(q,s,d)=>G.polyDist(Ar.sqPoly(q),Ar.basePoly(s))<=MM.DIST[d];
 const alive=(S,key,owner,notId)=>S.sqs.filter(o=>!o.destroyed&&o.key===key&&(owner==null||o.owner===owner)&&o.id!==notId);
 const tokSpend=t=>{if(t.st==='ready')t.st='exh';else if(t.st==='exh')t.st='gone'};
 const tokLeft=q=>(q.def||[]).filter(t=>t.st!=='gone');
 /* ---------- palabras clave dinámicas ---------- */
 const kd=Ar.kwDyn;Ar.kwDyn=function(S,q,k){if(k==='escort'&&q.key==='empirejumpmastertel'&&(q.def||[]).some(t=>t.st==='ready'))return 1;return kd?kd(S,q,k):0};
 /* ---------- Tel Trevura: recupera casco al defender si descartó una ficha ---------- */
 const rsv=Ar.rieekanSave;Ar.rieekanSave=function(S,o){const a=S.atk;
  if(!isS(o)&&o.key==='empirejumpmastertel'&&a&&a.tgt===o.id&&a.discarded&&!a.telHealed){a.telHealed=true;o.hull=Math.min(sd(o).hull,o.hull+3);ev(S,'obj','Tel Trevura: recupera hasta 3 de casco y sobrevive',{who:o.owner});return true}
  return rsv.call(this,S,o)};
 /* ---------- Jan Ors: fichas prestadas a escuadrones amigos a distancia 1–2 ---------- */
 Ar.defStartSq=function(S,a,att,tgt){if(tgt.def&&tgt.def.some(t=>t.src))return;
  for(const j of alive(S,'rebelhwkjan',tgt.owner,tgt.id)){if(!near(j,tgt,1))continue;(j.def||[]).forEach((t,i)=>{if(t.st!=='gone'&&['brace','scatter','evade'].includes(t.t)){tgt.def=tgt.def||[];tgt.def.push({t:t.t,st:t.st,src:{id:j.id,i}})}})}};
 const syncBorrow=(S,tgt)=>{if(!tgt||!tgt.def)return;for(const t of tgt.def.filter(x=>x.src)){const j=Ar.byId(S,t.src.id);if(j&&j.def&&j.def[t.src.i])j.def[t.src.i].st=t.st}tgt.def=tgt.def.filter(x=>!x.src)};
 /* ---------- fin de ataque: Tel (curar), Kickback (mover), Haor (reanudar) ---------- */
 const pd=Ar.upAttackDone;Ar.upAttackDone=function(S,att,tgt,total,a){syncBorrow(S,tgt);if(pd)pd.call(this,S,att,tgt,total,a);
  if(!isS(tgt)&&!tgt.destroyed&&tgt.key==='empirejumpmastertel'&&a.discarded&&!a.telHealed){a.telHealed=true;const h=Math.min(sd(tgt).hull,tgt.hull+3);if(h>tgt.hull){tgt.hull=h;ev(S,'obj','Tel Trevura: recupera casco',{who:tgt.owner})}}
  if(!isS(att)&&att.key==='republicv19kickback'&&!att.destroyed)a.kickback=true};
 const af=Ar.afterAttack;Ar.afterAttack=function(S,att){if(af)af.call(this,S,att);
  if(!isS(att)&&att.key==='republicv19kickback'&&!att.destroyed)Ar.nudgeSq(S,att,'Kickback: tras atacar');
  const ap=S.sqAct;if(ap&&ap.haorPending&&att.key==='separatistvulturehaor'){const pm=ap.haorPending;ap.haorPending=null;const q=Ar.byId(S,ap.id);if(!q||q.destroyed){if(!S.atk)Ar.sqEnd(S)}else Ar.sqMove(S,pm.x,pm.y)}
  const sa=S.act;if(sa&&sa.haorPending&&att.key==='separatistvulturehaor'){const pm=sa.haorPending;sa.haorPending=null;const sh=Ar.byId(S,sa.ship);if(sh&&!sh.destroyed)Ar.maneuver(S,pm)}};
 /* ---------- Anakin Y-wing: gasta ficha para ignorar el enganche ---------- */
 H.anaY={apply(S,q,sel){if(sel[0]!=='yes')return;const o=Ar.byId(S,q.data.q);const t=(o.def||[]).find(x=>x.st==='ready')||(o.def||[]).find(x=>x.st==='exh');if(!t||!S.sqAct||S.sqAct.id!==o.id)return;tokSpend(t);S.sqAct.ign=true;ev(S,'obj','Anakin Skywalker (Y-wing): gasta una ficha de defensa y ignora el enganche',{who:q.p})},ai(){return ['yes']}};
 /* ---------- Lando ---------- */
 H.lando={apply(S,q,sel){const a=S.atk;const at=Ar.byId(S,q.data.att);if(!a||!at||!sel.length)return;const [i,f]=sel[0].split(':');const d=a.dice[+i];const t=(at.def||[]).find(x=>x.st==='exh')||(at.def||[]).find(x=>x.st==='ready');if(!d||d.fixed||!t)return;
   t.st='gone';a.dice[+i]={c:d.c,f,fixed:true};ev(S,'obj','Lando Calrissian: descarta una ficha y fija un dado en '+f,{who:q.p})},
  ai(S,q){const a=S.atk;if(!a)return [];const i=a.dice.findIndex(d=>!d.fixed&&(d.f==='B'||d.f==='A'));return i>=0&&a.dice.filter(d=>d.f==='H'||d.f==='HC').length<2?[i+':H']:[]}};
 Ar.landoCan=function(S){const a=S.atk;if(!a||a.step!=='def'||a.landoUsed)return false;const tg=Ar.byId(S,a.tgt);return !isS(tg)&&tg.key==='rebelyt1300lando'&&tokLeft(tg).length>0&&a.dice.some(d=>d.f==='H'||d.f==='C'||d.f==='HC')};
 Ar.landoUse=function(S){if(!Ar.landoCan(S))return {err:'no disponible'};const a=S.atk,tg=Ar.byId(S,a.tgt);const t=tg.def.find(x=>x.st==='ready')||tg.def.find(x=>x.st==='exh');tokSpend(t);a.landoUsed=true;
  let n=0;a.dice=a.dice.map(d=>{if(!d.fixed&&(d.f==='H'||d.f==='C'||d.f==='HC')){n++;return Ar.rollDie(S,d.c)}return d});ev(S,'def','Lando Calrissian: gasta una ficha y el atacante relanza '+n+' dado(s)',{who:tg.owner});return {ok:1,step:'def'}};
 Ar.landoAI=function(S){if(!Ar.landoCan(S))return false;const a=S.atk;if(a.dice.filter(d=>d.f==='H'||d.f==='HC'||d.f==='C').length<2)return false;return !!Ar.landoUse(S).ok};
 /* ---------- Kit Fisto: descartar ficha → −3 de daño ---------- */
 Ar.kitCan=function(S){const a=S.atk;if(!a||a.step!=='def')return false;const tg=Ar.byId(S,a.tgt);if(isS(tg)||tg.key!=='republicdeltakit')return false;return Ar.defTokensAvail(S).length>0};
 Ar.kitUse=function(S,i){if(!Ar.kitCan(S))return {err:'no disponible'};const a=S.atk,tg=Ar.byId(S,a.tgt);const av=Ar.defTokensAvail(S);const k=av.includes(i)?i:av[0];const t=tg.def[k];t.st='gone';a.spentTypes.push(t.t);a.kitRed=(a.kitRed||0)+3;ev(S,'def','Kit Fisto: descarta la ficha '+t.t+' y reduce el daño en 3',{who:tg.owner});return {ok:1,step:'def'}};
 Ar.kitAI=function(S){if(!Ar.kitCan(S))return false;const a=S.atk;const ic=Ar.icons(a.dice);if(ic.H+(ic.C?ic.C:0)<3||(a.kitRed||0)>0)return false;return !!Ar.kitUse(S).ok};
 /* ---------- daño: Kit, Axe, Vader (TIE Defender) ---------- */
 const ad=Ar.aceDmg;Ar.aceDmg=function(S,att,tgt,a,total,ic,tShip,aShip){let t=ad?ad.call(this,S,att,tgt,a,total,ic,tShip,aShip):total;
  if(!aShip&&att.key==='empiredefvader'&&!tShip&&sd(tgt).uniq){t=ic.H+ic.C;if(a.brace&&t>0)t=Math.ceil(t/2)}
  if(a.kitRed&&t>0)t=Math.max(0,t-a.kitRed);
  if(!tShip&&t>0){const ax=alive(S,'republicv19axe',tgt.owner,tgt.id).find(x=>near(x,tgt,0)&&tokLeft(x).length);if(ax){const k=ax.def.find(x=>x.st==='ready')||ax.def.find(x=>x.st==='exh');tokSpend(k);t--;ev(S,'obj','Axe: gasta una ficha de defensa y reduce el daño en 1',{who:ax.owner})}}
  return t};
 /* ---------- Rhymer ---------- */
 Ar.rhymerHelp=function(S,att){return !isS(att)&&S.sqs.some(o=>!o.destroyed&&o.key==='empirebomrhymer'&&o.owner===att.owner&&o!==att&&near(o,att,0))};
 /* ---------- Fenn Rau: al ser activado por comando, hasta 2 escuadrones no únicos a distancia 1 se activan también ---------- */
 const se=Ar.sqEnd;Ar.sqEnd=function(S){const a=S.sqAct;
  if(a&&a.han&&S.hanMode){if(S.atk)return {err:'ataque en curso'};if(Ar.aceEnd)Ar.aceEnd(S,Ar.byId(S,a.id));S.sqAct=null;S.turn=S.hanMode.turn;S.hanMode=null;{const bf=S.bailForce!=null&&Ar.byId(S,S.bailForce);if(bf&&!bf.destroyed&&!bf.activated)S.turn=bf.owner} /* Bail Organa: la nave obligada debe activarse primero */ return {ok:1}}
  const fenn=a&&S.cmdSq&&S.cmdSq.cur&&Ar.byId(S,a.id);const isF=fenn&&fenn.key==='rebelguantletfenn'&&a.byCmd;
  const r=se.call(this,S);
  if(r&&r.ok&&isF&&S.cmdSq&&!fenn.destroyed){const c=S.sqs.filter(o=>!o.destroyed&&o.owner===fenn.owner&&!o.activated&&!sd(o).uniq&&o!==fenn&&near(fenn,o,0)).slice(0,2);
   if(c.length){S.cmdSq.extra=(S.cmdSq.extra||[]).concat(c.map(o=>o.id));S.cmdSq.left+=c.length;ev(S,'obj','Fenn Rau: '+c.length+' escuadrón(es) no único(s) pueden activarse también',{who:fenn.owner})}}
  return r};
 /* ---------- activación: Anakin Y-wing, Jendon ---------- */
 H.jendon={apply(S,q,sel){if(!sel.length)return;const [sid,ti]=sel[0].split(':').map(Number);const sq=Ar.byId(S,sid);if(!sq||sq.destroyed)return;const ts=Ar.legalTargets(S,sq,null,true);const t=ts[ti];if(!t||!S.sqAct)return;S.sqAct.attacked=true;ev(S,'obj','Colonel Jendon: '+sd(sq).name+' ataca (en lugar de Jendon)',{who:q.p});Ar.startAttack(S,sq,null,t,true)},
  ai(S,q){let best=null,bs=0;for(const o of q.opts){const [sid,ti]=o.id.split(':').map(Number);const sq=Ar.byId(S,sid);if(!sq)continue;const t=Ar.legalTargets(S,sq,null,true)[ti];if(!t)continue;const v=t.pool.reduce((x,c)=>x+Ar.dieEV(c,isS(t.o)),0)*(sq.activated?1.2:1);if(v>bs){bs=v;best=o.id}}return best&&bs>1?[best]:[]}};
 const sa=Ar.sqActivate;Ar.sqActivate=function(S,id){const r=sa.call(this,S,id);if(!r||!r.ok)return r;const q=Ar.byId(S,id);
  if(q.key==='republicywinganakin'&&tokLeft(q).length&&Ar.engaged(S,q).some(e=>!Ar.hasKw(S,e,'heavy')))Ar.decide(S,{p:q.owner,kind:'anaY',title:'Anakin Skywalker (Y-wing): ¿gastar 1 ficha de defensa para ignorar el enganche?',data:{q:q.id},opts:[{id:'yes',label:'Sí, gastar ficha'}]});
  if(q.key==='empirelambdajendon'&&!S.sqAct.byCmd){const opts=[];for(const o of S.sqs){if(o.destroyed||o.owner!==q.owner||o===q||!near(q,o,1))continue;Ar.legalTargets(S,o,null,true).forEach((t,i)=>opts.push({id:o.id+':'+i,label:sd(o).name+' → '+(isS(t.o)?Ar.def(t.o).name:sd(t.o).name)+(o.activated?' (ya activado)':'')}))}
   if(opts.length)Ar.decide(S,{p:q.owner,kind:'jendon',title:'Colonel Jendon: en lugar de atacar, un escuadrón amigo a distancia 1–2 realiza un ataque',data:{q:q.id},opts})}
  return r};
 /* ---------- cmdAtk: Lando ---------- */
 const pa=Ar.cmdAtk;Ar.cmdAtk=function(S,att,t,atk){if(pa)pa.call(this,S,att,t,atk);
  if(isS(att)||att.key!=='rebelyt1300lando'||!tokLeft(att).length||!atk.dice.length)return;const opts=[];atk.dice.forEach((d,i)=>{if(d.fixed)return;for(const f of ['H','C'])if(d.f!==f)opts.push({id:i+':'+f,label:'Dado '+(i+1)+' ('+d.f+') → '+(f==='H'?'Impacto':'Crítico')})});
  if(opts.length)Ar.decide(S,{p:att.owner,kind:'lando',title:'Lando Calrissian: descarta 1 ficha de defensa para fijar un dado en la cara que elijas',data:{att:att.id},opts})};
 { const o=Ar.atkAction;Ar.atkAction=function(S,act){if(act&&act.t==='landoRr')return Ar.landoUse(S);if(act&&act.t==='kitTok')return Ar.kitUse(S,act.tok);return o.call(this,S,act)}}
 /* ---------- Han Solo: activación al inicio de la fase de naves ---------- */
 H.hanAct={apply(S,q,sel){if(sel[0]!=='yes'||S.hanMode||S.sqAct||S.atk)return;const h=Ar.byId(S,q.data.q);if(!h||h.destroyed||h.activated)return;
   S.hanMode={turn:S.turn};S.turn=h.owner;h.activated=true;S.sqAct={id:h.id,moved:false,attacked:false,byCmd:true,rogue:false,han:true};ev(S,'activate','Han Solo se activa al inicio de la fase de naves',{who:h.owner,id:h.id})},ai(){return ['yes']}};
 const ss=Ar.cmdShipStart;Ar.cmdShipStart=function(S){if(ss)ss.call(this,S);
  for(const p of [S.first,1-S.first])for(const h of alive(S,'rebelyt1300han',p))if(!h.activated)Ar.decide(S,{p,kind:'hanAct',title:'Han Solo: ¿activarte ahora, como si un comando de Escuadrón te eligiera?',data:{q:h.id},opts:[{id:'yes',label:'Activar a Han Solo'}]})};
 { const ac=Ar.activate;Ar.activate=function(S,id){if(S.hanMode)return {err:'termina la activación de Han Solo'};return ac.call(this,S,id)}}
 /* ---------- Mart / Mart Mattin: minas de proximidad ---------- */
 {
 Ar.minesCheck=function(S,s){if(!S.mines||!S.mines.length)return;const poly=Ar.basePoly(s);
  for(const m of S.mines.slice()){if(G.polyDist(poly,G.circlePoly(m.x,m.y,1))>MM.DIST[0])continue;S.mines=S.mines.filter(x=>x!==m);
   const d=[Ar.rollDie(S,'b'),Ar.rollDie(S,'b')];const n=Ar.icons(d).H+Ar.icons(d).C;ev(S,'damage',Ar.def(s).name+' activa una mina de proximidad: '+n+' carta(s) de daño',{who:s.owner,total:n});
   for(let k=0;k<n&&!s.destroyed;k++){Ar.dealCard(S,s,false);if(s.dmg.length>=s.hmax)Ar.destroyShip(S,s)}}};
 H.martMine={apply(S,q,sel){if(sel[0]!=='yes')return;const mt=Ar.byId(S,q.data.q);if(!mt||mt.destroyed||mt.activated)return;mt.activated=true;S.mines=S.mines||[];
   const en=S.ships.filter(s=>!s.destroyed&&s.owner!==mt.owner).sort((a,b)=>Math.hypot(a.x-mt.x,a.y-mt.y)-Math.hypot(b.x-mt.x,b.y-mt.y))[0];let best=null,bs=1e9;
   for(let k=0;k<72;k++){const an=k/72*Math.PI*2,r=MM.SQ_R+1+S.rn()*(MM.DIST[0]);const x=mt.x+Math.cos(an)*r,y=mt.y+Math.sin(an)*r;
    if(x<5||y<5||x>MM.W-5||y>MM.H-5)continue;if(S.mines.some(m=>Math.hypot(m.x-x,m.y-y)<=MM.DIST[0]))continue;
    const sc=en?Math.hypot(en.x-x,en.y-y):0;if(sc<bs){bs=sc;best={x,y}}}
   if(best){S.mines.push({x:best.x,y:best.y,owner:mt.owner});ev(S,'obj','Mart Mattin: coloca una mina de proximidad',{who:q.p})}},ai(){return ['yes']}};
 const sq0=Ar.aceSqStart;Ar.aceSqStart=function(S){if(sq0)sq0.call(this,S);
  for(const p of [S.first,1-S.first])for(const m of alive(S,'rebelyt2400mart',p))if(!m.activated)Ar.decide(S,{p,kind:'martMine',title:'Mart Mattin: ¿marcarte como activado para colocar una mina de proximidad a distancia 1?',data:{q:m.id},opts:[{id:'yes',label:'Colocar una mina'}]})};
 }
 /* ---------- Haor Chall: ataque antes de que un enemigo a distancia 1 se mueva ---------- */
 const sm=Ar.sqMove;Ar.sqMove=function(S,x,y){const a=S.sqAct;
  if(a&&!a.haorDone&&!a.haorPending&&!S.atk){const q=Ar.byId(S,a.id);const h=S.sqs.find(o=>!o.destroyed&&o.key==='separatistvulturehaor'&&o.owner!==q.owner&&near(o,q,0));
   if(h){a.haorDone=true;const t=Ar.legalTargets(S,h,null,true).find(z=>z.o===q);if(t){a.haorPending={x,y};ev(S,'obj','Haor Chall ataca antes de que '+sd(q).name+' se mueva',{who:h.owner});Ar.startAttack(S,h,null,t,true);return {ok:1,pending:1}}}}
  return sm.call(this,S,x,y)};
 { const mv=Ar.maneuver;Ar.maneuver=function(S,o){const sa=S.act;
  if(sa&&sa.step==='move'&&!sa.haorDone&&!sa.haorPending&&!S.atk){const s=Ar.byId(S,sa.ship);if(s){const h=S.sqs.find(q=>!q.destroyed&&q.key==='separatistvulturehaor'&&q.owner!==s.owner&&nearShip(q,s,0));
   if(h){sa.haorDone=true;const ts=Ar.legalTargets(S,h,null,true).filter(z=>z.o===s).sort((a,b)=>b.pool.length-a.pool.length);if(ts.length){sa.haorPending=o;ev(S,'obj','Haor Chall ataca a '+Ar.def(s).name+' antes de que se mueva',{who:h.owner});Ar.startAttack(S,h,null,ts[0],true);return {ok:1,pending:1}}}}}
  return mv.call(this,S,o)}}
 for(const k of Object.keys(G.SQUADS))if(G.SQUADS[k].ace)G.SQUADS[k].impl=true;
}
install();
})(typeof globalThis!=='undefined'?globalThis:window);
