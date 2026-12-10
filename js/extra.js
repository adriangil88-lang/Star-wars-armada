/* Cartas recuperadas del repo del mod (v56): Anakin Skywalker (comandante), Governor Pryce. Textos leídos de las imágenes. */
(function(G){
const A=()=>G.Armada;
const T={
 generaldraven:"Elige los diales de esta carta tras desplegar. Al inicio de cada fase de naves puedes revelar y descartar 1 dial: al final de la ronda, cuando una nave enemiga gasta un dial igual, lo resuelve como si gastara una ficha del mismo tipo. (Efecto no implementado)",
 anakinskywalker:"Cuando una nave amiga realiza un ataque SALVO, puede añadir 1 dado de un color ya presente. Una vez por activación, tras atacar a una nave enemiga, esa nave amiga puede gastar 1 ficha de defensa SALVO: si lo hace, realiza un ataque SALVO contra la misma nave.",
 governorpryce:"Una vez por activación, al atacar a una nave enemiga, puedes gastar 1 escudo de la zona atacante para cambiar 1 dado a cualquier resultado.",
 asajjventress:"Tras atacar a una nave con fichas de asalto, si el defensor sufrió daño puedes quitarle 1 ficha de asalto y 1 ficha de mando; ganas una ficha de mando equivalente. (Efecto no implementado)",
 wattambor:"Mando: puedes gastar hasta 2 escudos de cualquiera de tus zonas (o 1 zona de otra nave amiga a distancia 1–5) para ganar el doble de puntos de ingeniería adicionales. (Efecto no implementado)",
 tranquility:"Defendiendo, tras gastar fichas de defensa, si gastaste menos de 2 puedes mover hasta 2 escudos de una zona propia a la zona defensora (máx. 6; no recuperas escudos mientras alguna zona exceda su máximo). (Efecto no implementado)"};
for(const k of ['generaldraven','anakinskywalker'])if(G.CMD[k]){G.CMD[k].txt=T[k];G.CMD[k].img='assets/cmd/'+k+'.jpg'}
if(G.CMD.generaldraven)G.CMD.generaldraven.impl=false;
if(G.CMD.anakinskywalker)G.CMD.anakinskywalker.impl=true;
for(const k of ['governorpryce','asajjventress','wattambor','tranquility'])if(G.UPG[k]){Object.assign(G.UPG[k],{txt:T[k],img:'assets/upg/'+k+'.jpg',cat:false,impl:false});}
if(G.UPG.governorpryce){G.UPG.governorpryce.pts=7;G.UPG.governorpryce.impl=true}
const has=(s,id)=>!!(s.up&&s.up.some(u=>u.id===id));
function install(){const Ar=A();if(!Ar||!Ar.promptH||Ar._extra)return;Ar._extra=1;
 Ar.promptH.pryce={apply(S,q,sel){const a=S.atk;if(!a||!sel.length)return;const [i,f]=sel[0].split(':');const d=a.dice[+i],att=Ar.byId(S,q.data.att);if(!d||d.fixed||!att||att.shields[a.aZone]<1)return;
   att.shields[a.aZone]--;att.pryceR=S.round;a.dice[+i]={c:d.c,f,fixed:true};Ar.ev(S,'obj','Governor Pryce: gasta 1 escudo y cambia un dado',{who:q.p})},
  ai(S,q){const a=S.atk;if(!a)return [];const idx=a.dice.findIndex(d=>!d.fixed&&(d.f==='B'||d.f==='A'));if(idx<0)return [];const hasC=a.dice.some(d=>d.f==='C'||d.f==='HC');return [idx+':'+(hasC?'H':'C')]}};
 Ar.promptH.anakinSalvo={apply(S,q,sel){if(sel[0]!=='yes')return;const att=Ar.byId(S,q.data.att),t=Ar.byId(S,q.data.tgt);const tok=att&&att.def.find(x=>x.t==='salvo'&&x.st==='ready');
   if(!tok||!t||t.destroyed||att.destroyed)return;tok.st='exh';att.anaR=S.round;Ar.ev(S,'cmd','Anakin Skywalker: gasta la ficha SALVO y lanza una salva',{who:q.p});Ar.salvoAttack(S,att,t,q.data.zone)},
  ai(){return ['yes']}};
 const pa=Ar.cmdAtk;Ar.cmdAtk=function(S,att,t,atk){if(pa)pa.call(this,S,att,t,atk);
  if(Ar.isShip(att)&&Ar.isShip(t.o)&&has(att,'governorpryce')&&att.pryceR!==S.round&&atk.aZone&&att.shields[atk.aZone]>0){
   const opts=[];atk.dice.forEach((d,i)=>{if(d.fixed)return;for(const f of ['H','C'])if(d.f!==f)opts.push({id:i+':'+f,label:'Dado '+(i+1)+' ('+d.f+') → '+(f==='H'?'Impacto':'Crítico')})});
   if(opts.length)Ar.decide(S,{p:att.owner,kind:'pryce',title:'Governor Pryce: gasta 1 escudo para cambiar 1 dado',data:{att:att.id},opts})}};
 const pd=Ar.upAttackDone;Ar.upAttackDone=function(S,att,tgt,total,a){if(pd)pd.call(this,S,att,tgt,total,a);
  if(!Ar.isShip(att)||!Ar.isShip(tgt)||tgt.destroyed||att.destroyed||att.anaR===S.round)return;
  if(S.cmdr&&S.cmdr[att.owner]==='anakinskywalker'&&S.ships.some(x=>x.owner===att.owner&&x.flag&&!x.destroyed)&&att.def.some(x=>x.t==='salvo'&&x.st==='ready'))
   Ar.decide(S,{p:att.owner,kind:'anakinSalvo',title:'Anakin Skywalker: ¿gastar la ficha SALVO para atacar de nuevo?',data:{att:att.id,tgt:tgt.id,zone:a.tZone},opts:[{id:'yes',label:'Sí, salva'}]})}}
install();
/* ---- habilidades de escuadrones nuevos ---- */
function installSq(){const Ar=A();if(!Ar||Ar._extraSq||!Ar.sqMove)return;Ar._extraSq=1;const MM=G.MM;
 const gap=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)-2*MM.SQ_R;
 const near=(S,q,key,enemy,d)=>S.sqs.some(o=>!o.destroyed&&o.key===key&&(enemy?o.owner!==q.owner:o.owner===q.owner)&&o!==q&&gap(o,q)<=MM.DIST[d]);
 const sm=Ar.sqMove;Ar.sqMove=function(S,x,y){const a=S.sqAct;
  if(a){const q=Ar.byId(S,a.id);if(q&&near(S,q,'rebellancerketsu',true,0)){const base=Math.min(5,Ar.sdef(q).sp+(a.byCmd&&S.fc&&S.fc[q.owner]&&S.fc[q.owner].allfighters?1:0));const sp=Math.max(1,base-2);
    if(Math.hypot(q.x-x,q.y-y)>MM.DIST[sp-1]+1e-6)return {err:'Ketsu Onyo: velocidad reducida en 2'}}}
  return sm.call(this,S,x,y)};
 const sa=Ar.sqActivate;Ar.sqActivate=function(S,id){const r=sa.call(this,S,id);if(!r||r.err)return r;const q=Ar.byId(S,id);
  if(S.rogueExtra&&S.rogueExtra.includes(id)&&S.sqAct)S.sqAct.rogue=true;
  if((Ar.sdef(q).kw.intel||Ar.sdef(q).kw.relay)&&near(S,q,'empireguantletsaxon',true,0)||(Ar.sdef(q).kw.intel||Ar.sdef(q).kw.relay)&&near(S,q,'rebelguantletfenn',false,-1)){
   if(near(S,q,'empireguantletsaxon',true,0)){q.hull-=1;Ar.ev(S,'obj','Gar Saxon: '+Ar.sdef(q).name+' sufre 1 de daño',{who:q.owner});if(q.hull<=0){q.hull=0;Ar.destroySq(S,q)}}}
  return r};
 Ar.promptH.heraPick={apply(S,q,sel){S.rogueExtra=S.rogueExtra||[];for(const id of (sel||[]).slice(0,2))S.rogueExtra.push(+id);Ar.ev(S,'obj','Hera Syndulla (Ghost): '+Math.min(2,(sel||[]).length)+' escuadrón(es) ganan ROGUE esta ronda',{who:q.p})},ai(S,q){return q.opts.slice(0,2).map(o=>o.id)}};
 const ss=Ar.aceSqStart;Ar.aceSqStart=function(S){if(ss)ss.call(this,S);S.rogueExtra=[];
  for(const g of S.sqs.filter(x=>!x.destroyed&&x.key==='rebelvcxhera')){const c=S.sqs.filter(o=>!o.destroyed&&o.owner===g.owner&&o!==g&&gap(o,g)<=MM.DIST[1]).slice(0,2);
   const all=S.sqs.filter(o=>!o.destroyed&&o.owner===g.owner&&o!==g&&gap(o,g)<=MM.DIST[1]);
   if(all.length>2&&Ar.isHuman&&Ar.isHuman(S,g.owner))Ar.decide(S,{p:g.owner,kind:'heraPick',title:'Hera Syndulla (Ghost): elige hasta 2 escuadrones a distancia 1-2 que ganan Rogue esta ronda',data:{g:g.id},multi:{min:0,max:2},opts:all.map(o=>({id:String(o.id),label:Ar.sdef(o).name}))});
   else if(c.length){S.rogueExtra.push(...c.map(o=>o.id));Ar.ev(S,'obj','Hera Syndulla (Ghost): '+c.length+' escuadrón(es) ganan ROGUE esta ronda',{who:g.owner})}}}}
installSq();

/* ---- comandantes que modifican la resolución de comandos: Yularen, Piett, Leia (parciales) ---- */
function installCmd(){const Ar=A();if(!Ar||Ar._extraCmd||!Ar.cmdSquadron)return;Ar._extraCmd=1;
 const cmdOf=(S,p)=>S.cmdr&&S.cmdr[p]&&S.ships.some(x=>x.owner===p&&x.flag&&!x.destroyed)?S.cmdr[p]:null;
 const cs=Ar.cmdSquadron;Ar.cmdSquadron=function(S,d,t){const s=Ar.byId(S,S.act&&S.act.ship);if(!s)return cs.call(this,S,d,t);const c=cmdOf(S,s.owner);
  const dialOk=d&&s.rev==='sq'&&!s.revUsed;
  if(c==='admiralpiett'&&!dialOk&&t&&s.toks.sq>0&&!s.sqUsed&&S.piettR!==S.round+':'+s.owner){S.piettR=S.round+':'+s.owner;s.toks.sq--;s.sqUsed=true;const n=Ar.def(s).sq;S.cmdSq={ship:s.id,left:n,acted:[],cur:null};
   Ar.ev(S,'cmd','Admiral Piett: la ficha de Escuadrón se resuelve como un dial ('+n+' escuadrones)',{who:s.owner});return {ok:1,n}}
  const hadTok=!!t&&s.toks.sq>0; /* Yularen: «si gastó una ficha de Escuadrón» (con o sin dial) */
  const r=cs.call(this,S,d,t);if(r&&r.ok&&c==='admiralyularen'&&hadTok&&S.cmdSq){S.cmdSq.left++;r.n=(r.n||0)+1;Ar.ev(S,'cmd','Admiral Yularen: activa 1 escuadrón extra',{who:s.owner})}return r};
 const rp=Ar.repair;Ar.repair=function(S,d,t){const s=Ar.byId(S,S.act&&S.act.ship);if(!s||s.repUsed)return rp.call(this,S,d,t);const c=cmdOf(S,s.owner);
  const dialOk=d&&s.rev==='rep'&&!s.revUsed;
  if(c==='admiralpiett'&&!dialOk&&t&&s.toks.rep>0&&S.piettR!==S.round+':'+s.owner){const r=rp.call(this,S,false,true);if(r&&r.ok){S.piettR=S.round+':'+s.owner;const e=Ar.def(s).eng;const extra=e-r.points;if(extra>0){S.act.rep.left+=extra;r.points=e}Ar.ev(S,'cmd','Admiral Piett: la ficha de Reparar se resuelve como un dial',{who:s.owner})}return r}
  const r=rp.call(this,S,d,t);if(r&&r.ok&&c==='leiaorgana'&&dialOk&&!t&&S.act.rep){const x=Math.ceil(Ar.def(s).eng/2);S.act.rep.left+=x;r.points+=x;Ar.ev(S,'cmd','Leia Organa: el dial de Reparar se resuelve también como ficha (+'+x+')',{who:s.owner})}return r};
  // General Madine (parcial): con dial de Navegar, +1 valor de giro (se usa el mismo mecanismo que yawPlus)
  const ac=Ar.activate;Ar.activate=function(S,id){const r=ac.call(this,S,id);if(r&&r.ok){const sh=Ar.byId(S,id);if(sh&&sh.rev==='nav'&&cmdOf(S,sh.owner)==='generalmadine'){sh.yawPlus=true;Ar.ev(S,'cmd','General Madine: +1 valor de giro con el dial de Navegar',{who:sh.owner})}if(sh)sh.madTok=cmdOf(S,sh.owner)==='generalmadine'?1:0}return r};
  if(G.CMD.generalmadine){G.CMD.generalmadine.impl=true;G.CMD.generalmadine.partial=false}
 for(const k of ['admiralyularen','admiralpiett','leiaorgana'])if(G.CMD[k]){G.CMD[k].impl=true;G.CMD[k].partial=true}}
installCmd();

/* ---- Whisper (Cloak + movimiento tras defender con ficha): movimiento automático de hasta distancia 1 ---- */
function installWhisper(){const Ar=A();if(!Ar||Ar._whisper||!Ar.sqBlocked)return;Ar._whisper=1;const MM=G.MM;
 Ar.nudgeSq=function(S,q,why){const eng0=Ar.engaged(S,q).length;if(eng0===0)return false;const ox=q.x,oy=q.y;let best=null,bs=eng0*100;
  for(const r of [MM.DIST[0],MM.DIST[0]*0.6]){for(let k=0;k<24;k++){const an=k*Math.PI/12,x=ox+Math.cos(an)*r,y=oy+Math.sin(an)*r;
   if(x<MM.SQ_R||y<MM.SQ_R||x>MM.W-MM.SQ_R||y>MM.H-MM.SQ_R)continue;if(Ar.sqBlocked(S,q,x,y))continue;q.x=x;q.y=y;const e=Ar.engaged(S,q).length;q.x=ox;q.y=oy;
   const sc=e*100-r;if(sc<bs){bs=sc;best={x,y}}}}
  if(best&&bs<eng0*100-0.0001){const from={x:ox,y:oy};q.x=best.x;q.y=best.y;Ar.ev(S,'move',Ar.sdef(q).name+' se mueve ('+why+')',{who:q.owner,id:q.id,from,to:{x:q.x,y:q.y}});return true}return false};
 const pd=Ar.upAttackDone;Ar.upAttackDone=function(S,att,tgt,total,a){if(pd)pd.call(this,S,att,tgt,total,a);
  if(!Ar.isShip(tgt)&&tgt.key==='empirephawhisper'&&!tgt.destroyed&&a.spentTypes&&a.spentTypes.length)Ar.nudgeSq(S,tgt,'Whisper: tras gastar ficha')};
 const pe=Ar.sqPhaseEnd;Ar.sqPhaseEnd=function(S){if(pe)pe.call(this,S);for(const q of S.sqs)if(!q.destroyed&&(q.key==='empirephawhisper'||q.key==='rebelhwkkanan'||(Ar.sdef(q).kw&&Ar.sdef(q).kw.cloak)||q.cloakRound===S.round))Ar.nudgeSq(S,q,'CLOAK')}}
installWhisper();
})(typeof globalThis!=='undefined'?globalThis:window);
