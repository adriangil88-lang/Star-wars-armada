/* v65: mejoras Reactive Gunnery, Grav Shift Reroute, Hot Landing, Jedi Hostage, Mercy Mission. */
(function(G){
const A=()=>G.Armada;const MM=()=>G.MM;
const TY=['nav','sq','rep','con'];const NM={nav:'Navegar',sq:'Escuadrón',rep:'Reparar',con:'Concentrar fuego'};
const upOf=(s,id)=>(s.up||[]).find(u=>u.id===id);
function install(){const Ar=A();if(!Ar||!Ar.promptH||Ar._upg2||!Ar.gainRaid||!Ar._aces2)return;Ar._upg2=1;const H=Ar.promptH;
 const ev=(S,k,t,o)=>Ar.ev(S,k,t,o);const isS=o=>Ar.isShip(o);const sd=q=>Ar.sdef(q);
 const raidFree=s=>TY.filter(c=>!Ar.raidOf(s)[c]);
 for(const k of ['reactivegunnery','gravshiftreroute','hotlanding','jedihostage','mercymission'])if(G.UPG[k])G.UPG[k].impl=true;
 /* ---------- Reactive Gunnery ---------- */
 Ar.reactAvail=function(S,tgt,a,t){if(!isS(tgt)||!a||a.step!=='def'||a.isSalvo||a.salvo||t.t==='salvo'||t.st!=='ready')return false;const u=upOf(tgt,'reactivegunnery');return !!(u&&!u.ex)}; /* carta: resuelve el efecto de Salvo (no contra un ataque de salvo, una vez por ataque) */
 /* ---------- Jedi Hostage ---------- */
 Ar.hostageLimit=function(S,tgt){const u=upOf(tgt,'jedihostage');return !!(u&&u.ex)};
 H.hostageRaid={apply(S,q,sel){const at=Ar.byId(S,q.data.att);const c=sel[0];if(at&&!at.destroyed&&TY.includes(c))Ar.gainRaid(S,at,c)},
  ai(S,q){const at=Ar.byId(S,q.data.att);const pr=['con','nav','sq','rep'];const want=at&&at.dials&&at.dials[0];const ids=q.opts.map(o=>o.id);return [ids.includes(want)?want:pr.find(c=>ids.includes(c))||ids[0]]}};
 const ca=Ar.cmdAtk;Ar.cmdAtk=function(S,att,t,atk){if(ca)ca.call(this,S,att,t,atk);
  if(!isS(att)||!isS(t.o)||t.o.owner===att.owner)return;const u=upOf(t.o,'jedihostage');if(!u||u.ex)return;const fr=raidFree(att);if(!fr.length)return;
  ev(S,'upg','Jedi Hostage: '+Ar.def(att).name+' declara un ataque contra '+Ar.def(t.o).name+' y debe ganar una ficha de asalto',{who:t.o.owner});
  Ar.decide(S,{p:att.owner,kind:'hostageRaid',noSkip:true,title:'Jedi Hostage: elige la ficha de asalto que gana '+Ar.def(att).name,data:{att:att.id},opts:fr.map(c=>({id:c,label:NM[c]}))})};
 H.hostageEx={apply(S,q,sel){if(sel[0]!=='yes')return;const rv=Ar.byId(S,q.data.rv),hs=Ar.byId(S,q.data.hs);if(!rv||!hs||rv.destroyed||!rv.dials.length)return;const u=upOf(hs,'jedihostage');if(!u||u.ex)return;
   rv.dials.shift();u.ex=1;ev(S,'upg','Jedi Hostage: '+Ar.def(rv).name+' descarta un dial para agotar la carta de '+Ar.def(hs).name,{who:rv.owner})},
  ai(S,q){const rv=Ar.byId(S,q.data.rv);return rv&&rv.dials.length>=2?['yes']:[]}};
 const rv0=Ar.upReveal;Ar.upReveal=function(S,s){const r=rv0?rv0.call(this,S,s):undefined;
  if(!s||s.destroyed||!s.dials||!s.dials.length)return r;
  for(const h of S.ships){if(h.destroyed||h.owner===s.owner)continue;const u=upOf(h,'jedihostage');if(!u||u.ex)continue;
   if(G.polyDist(Ar.basePoly(h),Ar.basePoly(s))>MM().RANGE[0])continue;
   Ar.decide(S,{p:s.owner,kind:'hostageEx',title:'Jedi Hostage ('+Ar.def(h).name+'): ¿descartar un dial de mando de '+Ar.def(s).name+' para agotar la carta?',data:{rv:s.id,hs:h.id},opts:[{id:'yes',label:'Descartar un dial'}]});break}
  return r};
 /* ---------- Hot Landing ---------- */
 const hl=s=>!s.destroyed&&!!upOf(s,'hotlanding');
 const kd=Ar.kwDyn;Ar.kwDyn=function(S,q,k){if(k==='grit'&&S.phase==='squadron'&&sd(q).kw.adept&&S.ships.some(s=>s.owner===q.owner&&hl(s)))return 1;return kd?kd(S,q,k):0};
 H.hotRaid={apply(S,q,sel){if(!sel.length)return;const [id,c]=sel[0].split(':');const s=Ar.byId(S,+id);if(s&&!s.destroyed&&TY.includes(c))Ar.gainRaid(S,s,c)},
  ai(S,q){let best=null,bv=-1;for(const o of q.opts){const [id,c]=o.id.split(':');const s=Ar.byId(S,+id);if(!s)continue;const v=Ar.def(s).pts+(s.dials&&s.dials[0]===c?200:0)+(c==='con'?5:0);if(v>bv){bv=v;best=o.id}}return best?[best]:[]}};
 const sdd=Ar.sqDestroyed;Ar.sqDestroyed=function(S,q){if(sdd)sdd.call(this,S,q);
  if(!sd(q).kw.adept||!S.ships.some(s=>s.owner===q.owner&&hl(s)))return;
  const P=G.circlePoly(q.x,q.y,MM().SQ_R);const opts=[];
  for(const e of S.ships){if(e.destroyed||e.owner===q.owner||G.polyDist(Ar.basePoly(e),P)>MM().DIST[1])continue;for(const c of raidFree(e))opts.push({id:e.id+':'+c,label:Ar.def(e).name+' → ficha de '+NM[c]})}
  if(opts.length)Ar.decide(S,{p:q.owner,kind:'hotRaid',title:'Hot Landing: '+sd(q).name+' ha sido destruido; una nave enemiga cercana gana una ficha de asalto',data:{},opts})};
 /* ---------- Mercy Mission ---------- */
 const mmEquip=(S,src,tg)=>{const u=upOf(src,'mercymission');if(!u||!tg)return;if(tg!==src){src.up=src.up.filter(x=>x!==u);tg.up=tg.up||[];tg.up.push(u)}ev(S,'upg','Mercy Mission: se equipa a '+Ar.def(tg).name,{who:src.owner})};
 const mmCand=(S,src)=>S.ships.filter(s=>s.owner===src.owner&&!s.flag&&Ar.def(s).size==='small');
 H.mercyPick={apply(S,q,sel){const src=Ar.byId(S,q.data.src),tg=Ar.byId(S,+sel[0]);if(src&&tg&&tg.owner===src.owner)mmEquip(S,src,tg)},
  ai(S,q){const own=mmCand(S,Ar.byId(S,q.data.src)).sort((a,b)=>Math.max(...Object.keys(Ar.def(b).speed).map(Number))-Math.max(...Object.keys(Ar.def(a).speed).map(Number)));return own.length?[String(own[0].id)]:[]}};
 const ic=Ar.initCmd;Ar.initCmd=function(S,cfg){if(ic)ic.call(this,S,cfg);
  for(const p of [0,1]){const src=S.ships.find(s=>s.owner===p&&upOf(s,'mercymission'));if(!src)continue;
   const cand=mmCand(S,src);const u=upOf(src,'mercymission');
   if(!cand.length){ev(S,'upg','Mercy Mission: no hay nave pequeña elegible; la carta se descarta',{who:p});src.up=src.up.filter(x=>x!==u);continue}
   /* RRG de la carta: el jugador ELIGE la nave pequeña (no insignia) */
   if(cand.length===1||!Ar.isHuman||!Ar.isHuman(S,p)){const t=H.mercyPick.ai(S,{data:{src:src.id}});mmEquip(S,src,Ar.byId(S,+t[0]));continue}
   Ar.decide(S,{p,kind:'mercyPick',noSkip:true,title:'Mercy Mission: elige la nave pequeña que no sea tu insignia a la que equipar la carta',data:{src:src.id},opts:cand.map(s=>({id:String(s.id),label:Ar.def(s).name+' #'+s.id}))})}};
 const sc=Ar.score;Ar.score=function(S){const r=sc.call(this,S);
  for(const s of S.ships){const u=upOf(s,'mercymission');if(!u)continue;
   if(s.destroyed&&!s.aside)r[1-s.owner]+=20;
   else if(!s.destroyed){const M=MM();const en=1-s.owner;const zone=en===0?(y=>y>=M.H-M.DIST[2]):(y=>y<=M.DIST[2]);if(Ar.basePoly(s).every(pt=>zone(pt[1])))r[s.owner]+=40}}
  return r};
 /* ---------- Grav Shift Reroute ---------- */
 const clear=(S,o,x,y,skip)=>{const M=MM();if(x-o.r<4||y-o.r<4||x+o.r>M.W-4||y+o.r>M.H-4)return false;
  for(const q of S.obstacles)if(q!==o&&Math.hypot(q.x-x,q.y-y)<=q.r+o.r)return false;
  for(const t of (S.obj&&S.obj.tokens)||[])if(Math.hypot(t.x-x,t.y-y)<=o.r+12)return false;
  if(S.gravTok&&S.gravTok.some(g=>Math.hypot(g.x-x,g.y-y)<=o.r+8))return false;
  const C=G.circlePoly(x,y,o.r);for(const s of S.ships)if(!s.destroyed&&G.polyDist(Ar.basePoly(s),C)<=0)return false;return true};
 H.gravMove={apply(S,q,sel){const m=sel[0];if(m!=='in'&&m!=='out')return;const p=q.p;const M=MM();const en=S.ships.filter(s=>s.owner!==p&&!s.destroyed),my=S.ships.filter(s=>s.owner===p&&!s.destroyed);
   const cen=a=>a.length?[a.reduce((t,s)=>t+s.x,0)/a.length,a.reduce((t,s)=>t+s.y,0)/a.length]:[M.W/2,M.H/2];
   const tgt=cen(m==='in'?en:my),g=S.gravTok.find(x=>x.owner===p);let n=0;
   for(const o of S.obstacles){if(Math.hypot(o.x-g.x,o.y-g.y)-o.r>M.DIST[2])continue;
    let best=null,bd=1e9;for(let k=0;k<60;k++){const an=S.rn()*6.283,r=(k===0?0:S.rn())*M.DIST[1];const x=o.x+Math.cos(an)*r,y=o.y+Math.sin(an)*r;if(!clear(S,o,x,y))continue;
     const d=Math.hypot(x-tgt[0],y-tgt[1]);if(d<bd){bd=d;best={x,y}}}
    if(best&&(best.x!==o.x||best.y!==o.y)){const dx=best.x-o.x,dy=best.y-o.y;o.x=best.x;o.y=best.y;if(o.poly)o.poly=o.poly.map(pt=>[pt[0]+dx,pt[1]+dy]);n++}}
   ev(S,'upg','Grav Shift Reroute: '+n+' obstáculo(s) se desplazan',{who:p})},
  ai(){return ['in']}};
 const cad=Ar.cmdAfterDeploy;Ar.cmdAfterDeploy=function(S){const r=cad?cad.call(this,S):undefined;
  S.gravTok=S.gravTok||[];
  for(const p of [S.first,1-S.first]){if(!S.ships.some(s=>s.owner===p&&!s.destroyed&&upOf(s,'gravshiftreroute')))continue;const M=MM();let best=null,bn=-1;
   for(let k=0;k<250;k++){const x=40+S.rn()*(M.W-80),y=40+S.rn()*(M.H-80);const n=S.obstacles.filter(o=>{const d=Math.hypot(o.x-x,o.y-y)-o.r;return d<=M.DIST[2]}).length;if(n>bn){bn=n;best={x,y}}}
   if(Ar.isHuman&&Ar.isHuman(S,p)){(S.gravQ=S.gravQ||[]).push(p);continue}
   if(!best)continue;S.gravTok.push({x:best.x,y:best.y,owner:p});ev(S,'upg','Grav Shift Reroute: ficha de cambio gravitatorio colocada ('+bn+' obstáculo(s) a distancia 1–3)',{who:p});
   if(bn>0)Ar.decide(S,{p,kind:'gravMove',noSkip:false,title:'Grav Shift Reroute: ¿hacia dónde mueves los obstáculos cercanos a la ficha?',data:{},opts:[{id:'in',label:'Acercarlos a la flota enemiga'},{id:'out',label:'Acercarlos a mi flota'}]})}
  if(S.gravQ&&S.gravQ.length)Ar.gravNext(S);
  return r};
 /* Elección humana (RRG/carta): el jugador coloca la ficha donde quiera y mueve cada obstáculo a distancia 1–3 hasta a distancia 2 de su posición actual */
 const SPOTS=[];for(let r=0;r<3;r++)for(let c=0;c<3;c++)SPOTS.push([0.15+0.35*c/1*(c===0?0:1)+(c===2?-0.0:0),0.15+0.35*r]);
 const spot=(i)=>{const M=MM();const c=i%3,r=(i/3)|0;return {x:M.W*(0.15+0.35*c),y:M.H*(0.15+0.35*r)}};
 const DN=['Arriba','Arriba-der.','Derecha','Abajo-der.','Abajo','Abajo-izq.','Izquierda','Arriba-izq.'],DV=[[0,-1],[.7,-.7],[1,0],[.7,.7],[0,1],[-.7,.7],[-1,0],[-.7,-.7]];
 const RN=['2 (máx.)','1'];
 Ar.gravNext=function(S){const p=(S.gravQ||[]).shift();if(p===undefined)return;const M=MM();
  const opts=[];for(let i=0;i<9;i++){const sp=spot(i);const n=S.obstacles.filter(o=>Math.hypot(o.x-sp.x,o.y-sp.y)-o.r<=M.DIST[2]).length;opts.push({id:'p'+i,label:['Arriba','Arriba-centro','Arriba-der.','Centro-izq.','Centro','Centro-der.','Abajo-izq.','Abajo-centro','Abajo-der.'][i].replace('Arriba','Fila 1').replace('Abajo','Fila 3')+` (${n} obstáculo(s) a distancia 1–3)`})}
  Ar.decide(S,{p,kind:'gravPos',title:'Grav Shift Reroute: coloca la ficha de cambio gravitatorio',data:{},opts,noSkip:true})};
 H.gravPos={apply(S,q,sel){const i=+String(sel[0]).slice(1),sp=spot(isNaN(i)?4:i),M=MM();S.gravTok.push({x:sp.x,y:sp.y,owner:q.p});
   S.gravObs=S.obstacles.filter(o=>Math.hypot(o.x-sp.x,o.y-sp.y)-o.r<=M.DIST[2]).map(o=>o.id!==undefined?o.id:S.obstacles.indexOf(o));S.gravOwner=q.p;
   ev(S,'upg','Grav Shift Reroute: ficha colocada ('+S.gravObs.length+' obstáculo(s) a distancia 1–3)',{who:q.p});Ar.gravStep(S)},ai(S,q){return ['p4']}};
 const obsBy=(S,id)=>S.obstacles.find(o=>o.id===id)||S.obstacles[id];
 Ar.gravStep=function(S){const p=S.gravOwner;if(!S.gravObs||!S.gravObs.length){S.gravObs=null;return Ar.gravNext(S)}
  const id=S.gravObs.shift(),o=obsBy(S,id);if(!o)return Ar.gravStep(S);const M=MM();const opts=[{id:'stay',label:'No moverlo'}];
  for(let d=0;d<8;d++)for(let k=0;k<2;k++){const r=k?M.DIST[1]/2:M.DIST[1];const x=o.x+DV[d][0]*r,y=o.y+DV[d][1]*r;if(clear(S,o,x,y))opts.push({id:'m'+d+'_'+k,label:`${DN[d]}, distancia ${RN[k]}`})}
  S.gravCur=id;const T={asteroid:'Asteroides',debris:'Escombros',station:'Estación',dust:'Polvo',purrgil:'Purrgil',exogorth:'Exogorth',rift:'Grieta'}[o.type]||o.type;
  Ar.decide(S,{p,kind:'gravObs',title:`Grav Shift Reroute: mover ${T} (posición ${Math.round(o.x)},${Math.round(o.y)})`,data:{id},opts,noSkip:true})};
 H.gravObs={apply(S,q,sel){const o=obsBy(S,q.data.id),m=String(sel[0]);if(o&&m[0]==='m'){const [d,k]=m.slice(1).split('_').map(Number),M=MM(),r=k?M.DIST[1]/2:M.DIST[1];const dx=DV[d][0]*r,dy=DV[d][1]*r;
    if(clear(S,o,o.x+dx,o.y+dy)){o.x+=dx;o.y+=dy;if(o.poly)o.poly=o.poly.map(pt=>[pt[0]+dx,pt[1]+dy]);ev(S,'upg','Grav Shift Reroute: un obstáculo se desplaza',{who:q.p})}}
   Ar.gravStep(S)},ai(S,q){return ['stay']}};
}
install();
})(typeof globalThis!=='undefined'?globalThis:window);
