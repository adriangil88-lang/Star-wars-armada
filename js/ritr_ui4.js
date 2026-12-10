/* RITR — parte 4: fase de batalla (objetivo, condiciones, lanzamiento, resultado, experiencia, cicatrices y veteranos) */
(function(G){
'use strict';
const R=G.RITR,K=G.RITRC,U=G.RITRUI;const $=s=>document.querySelector(s);
const {esc,rnd,fleetVal,loc,stk,isUniqSq,isIrreg}=K;const {box,row,btn}=U;
const C=()=>K.C;
/* ---------- reserva de objetivos (p.15-16) ---------- */
function pool(b){const c=C(),l=loc(b.loc),s=stk(b.loc),D=c.fleets[b.d];
  if(s&&s.k==='base'&&s.t===D.team)return [s.def];
  const used=c.used[l.n]||[];const co=l.co.filter(x=>!used.includes(x));
  const cats=l.st.map(R.objCat);
  const mine=D.objs.filter(x=>x&&!cats.includes(R.objCat(x)));
  return [...new Set(co.concat(l.st,mine))]}
function aiObjective(b,pl){const l=loc(b.loc);const co=pl.filter(x=>l.co.includes(x));return co.length&&Math.random()<0.65?rnd(co):rnd(pl)}
function chooseFx(b,cb){ /* el rival elige el efecto de cada condición (cartas Low Fuel / Low Morale / Low Supplies) */
  const c=C(),fx=[{},{}],P=[b.a,b.d];const hum={};[c.fleets[b.a],c.fleets[b.d]].forEach((F,i)=>{hum[F.team]=i});
  const todo=[];
  [c.fleets[b.a],c.fleets[b.d]].forEach(F=>{if(!F.cond)return;const p=F.team===0?0:1;todo.push({F,p,cond:F.cond,by:1-F.team})});
  const next=()=>{const t=todo.shift();if(!t)return cb(fx);const D=R.COND[t.cond];const ks=Object.keys(D.opts);
    if(t.by===1){fx[t.p][t.cond]=rnd(ks);return next()}
    const o=box(D.n+' — elige el efecto',`<div class="small">${esc(t.F.name)} sufre ${D.n}. Como rival, eliges el efecto que se aplica:</div><div class="col" style="margin-top:8px">${ks.map(k=>`<button class="b pri" data-k="${k}">${D.opts[k]}</button>`).join('')}</div>`);
    o.querySelectorAll('[data-k]').forEach(e=>e.onclick=()=>{fx[t.p][t.cond]=e.dataset.k;next()})};
  next()}
function battles(){const c=C();const b=c.battles[c.bi];if(!b){c.ph='mgmt';c.mg=null;K.save();return U.hub()}
  const hf=c.fleets[b.a].team===0?b.a:b.d,af=c.fleets[b.a].team===0?b.d:b.a;b.hf=hf;b.af=af;
  const pl=pool(b),asHuman=b.at===0;
  const go=obj=>{b.obj=obj;ally(b,()=>chooseFx(b,fx=>{b.fx=fx;tokens(b,()=>launch(b))}))};
  if(!asHuman)return go(aiObjective(b,pl));
  const o=box(`Batalla en ${esc(b.loc)}`,`<div class="small mut">${esc(c.fleets[hf].name)} asalta a ${esc(c.fleets[af].name)}. Tienes la iniciativa y eliges el objetivo (los campañas solo se pueden usar una vez por localización).</div>
  <div class="row" style="flex-wrap:wrap;margin-top:8px">${pl.map(id=>`<div class="fleetcard" data-o="${id}" style="padding:4px;text-align:center;max-width:140px"><img src="${OBJ.defs[id].img}" style="width:100%;border-radius:6px"><div class="small"><b>${esc(R.OBJN(id))}</b>${loc(b.loc).co.includes(id)?' <span class="mut">(campaña)</span>':''}</div></div>`).join('')}</div>`);
  o.querySelectorAll('[data-o]').forEach(e=>e.onclick=()=>go(e.dataset.o))}
function ally(b,cb){const c=C();b.extra=[{ships:[],squads:[]},{ships:[],squads:[]}];
  const F=c.fleets[b.hf],A=c.fleets[b.af];
  if((c.tok[1].ally|0)>0&&Math.random()<0.5){const sh=Object.entries(SHIPS).filter(([k,d])=>d.faction===A.faction&&d.pts<=45&&d.size!=='huge'&&!k.startsWith('camp_')).sort((a,b)=>b[1].pts-a[1].pts)[0];if(sh){c.tok[1].ally--;b.extra[1].ships.push(sh[0])}}
  if((c.tok[0].ally|0)<=0)return cb();
  const sh=Object.entries(SHIPS).filter(([k,d])=>d.faction===F.faction&&d.pts<=45&&d.size!=='huge'&&!k.startsWith('camp_')).sort((a,b)=>a[1].pts-b[1].pts);
  const sq=Object.entries(SQUADS).filter(([k,d])=>d.faction===F.faction&&isIrreg(k)).sort((a,b)=>a[1].pts-b[1].pts);
  const o=box('Ficha de aliado',`<div class="small">Tienes ${c.tok[0].ally} ficha(s) de aliado. Gastar una añade a tu flota <b>solo para esta partida</b> (hasta 45 pts, sin mejoras): 1 nave, o hasta 3 escuadrones irregulares no únicos. Sus bajas cuentan para el rival.</div>
  <div class="row" style="margin-top:8px"><select id="aS" style="padding:6px;border-radius:6px"><option value="">— 1 nave —</option>${sh.map(([k,d])=>`<option value="s:${k}">${esc(d.name)} (${d.pts})</option>`).join('')}${sq.length?`<option value="q">3 escuadrones irregulares (≤45)</option>`:''}</select></div>
  <div class="row" style="margin-top:8px">${btn('aY','Gastar ficha','pri')}${btn('aN','No')}</div>`);
  $('#aN').onclick=cb;$('#aY').onclick=()=>{const v=$('#aS').value;if(!v)return cb();c.tok[0].ally--;
    if(v==='q'){let sum=0;for(let i=0;i<3;i++){const p=sq.filter(([k,d])=>sum+d.pts<=45).sort((a,b)=>b[1].pts-a[1].pts)[0];if(!p)break;sum+=p[1].pts;b.extra[0].squads.push(p[0])}}
    else b.extra[0].ships.push(v.slice(2));K.save();cb()}}
function tokens(b,cb){const c=C();b.tk=[{destiny:0,spynet:0},{destiny:0,spynet:0}];
  b.tk[1]={destiny:Math.min(1,c.tok[1].destiny|0),spynet:Math.min(1,c.tok[1].spynet|0)};
  const d=c.tok[0].destiny|0,sp=c.tok[0].spynet|0;if(!d&&!sp)return cb();
  const o=box('Fichas de destino y espías',`<div class="small">Elige cuántas fichas llevas a esta batalla (las no usadas vuelven al bando; las gastadas se pierden). <b>Destino</b>: cambia 1 dado de un ataque (tuyo o del enemigo contra ti) a una cara con icono. <b>Espionaje</b>: tras desplegar, retira 1 nave o hasta 2 escuadrones y vuelve a desplegarlos.</div>
  <div class="row" style="margin-top:8px"><label>Destino (0-${d}) <input id="tD" type="number" min="0" max="${d}" value="${Math.min(d,1)}" style="width:60px"></label> <label>Espionaje (0-${sp}) <input id="tS" type="number" min="0" max="${sp}" value="${Math.min(sp,1)}" style="width:60px"></label></div>
  <div class="row" style="margin-top:8px">${btn('tOk','Empezar batalla','pri')}</div>`);
  $('#tOk').onclick=()=>{b.tk[0]={destiny:Math.max(0,Math.min(d,+$('#tD').value||0)),spynet:Math.max(0,Math.min(sp,+$('#tS').value||0))};cb()}}
const eng=(F,ex)=>({name:F.name,faction:F.faction,ships:F.ships.map(r=>r.k).concat(ex.ships),squads:F.squads.map(q=>q.k).concat(ex.squads),upg:F.ships.map(r=>(r.up||[]).slice()).concat(ex.ships.map(()=>[]))});
function launch(b){const c=C();const H=c.fleets[b.hf],A=c.fleets[b.af];
  c.cur={bi:c.bi};c.used[b.loc]=c.used[b.loc]||[];if(loc(b.loc).co.includes(b.obj))c.used[b.loc].push(b.obj);b.started=true;
  c.tok[0].destiny-=b.tk[0].destiny;c.tok[0].spynet-=b.tk[0].spynet;c.tok[1].destiny-=b.tk[1].destiny;c.tok[1].spynet-=b.tk[1].spynet;K.save();
  FLEETS.camp_h=eng(H,b.extra[0]);FLEETS.camp_a=eng(A,b.extra[1]);
  const camp={rit:1,loc:b.loc,bi:c.bi,f:[b.hf,b.af],fx:b.fx,tk:b.tk,nR:[H.ships.length,A.ships.length],nQ:[H.squads.length,A.squads.length],
    scar:[H.ships.map(r=>r.scar|0),A.ships.map(r=>r.scar|0)],sqScar:[H.squads.map(q=>q.scar|0),A.squads.map(q=>q.scar|0)],
    vet:[H.ships.map(r=>r.vet|0),A.ships.map(r=>r.vet|0)],sqVet:[H.squads.map(q=>q.vet|0),A.squads.map(q=>q.vet|0)],
    ab:[H.cmdr.ab.slice(),A.cmdr.ab.slice()],flag:[H.ships.findIndex(r=>r.k===H.flag),A.ships.findIndex(r=>r.k===A.flag)],
    xr:[b.extra[0].ships.length,b.extra[1].ships.length]};
  U.bye();
  UIdebug.newGame({f0:'camp_h',f1:'camp_a',ai:c.lvl,n0:H.name,n1:A.name+' (IA)',seed:Date.now()%1e9,objPick:b.obj,initPick:b.at===0?0:1,table:'narrow',camp});
  const S=UI.S;if(G.RITRBT&&G.RITRBT.afterNew)G.RITRBT.afterNew(S);
  UI.dirty=true;try{UIdebug.render()}catch(e){}}
/* ---------- resultado ---------- */
function settle(S){const c=C(),b=c.battles[S.camp.bi];if(!b)return;
  const H=c.fleets[b.hf],A=c.fleets[b.af];const win=S.winner;const sc=S.scores||[0,0];
  const lost=[[],[]],elig=[[],[]];
  [[H,0],[A,1]].forEach(([F,p])=>{
    const ss=S.ships.filter(s=>s.owner===p),qq=S.sqs.filter(q=>q.owner===p);
    F.ships.forEach((r,i)=>{const s=ss[i];if(!s)return;
      if(s.destroyed&&!s.aside&&!s.retreat){r.scar=1;lost[p].push(SHIPS[r.k].name)}
      else if(s.retreat&&(s.kills|0)>0&&!r.vet)elig[p].push({t:'s',i});
      else if(!s.destroyed&&(s.kills|0)>0&&!r.vet)elig[p].push({t:'s',i})});
    F.squads.forEach((q,i)=>{const z=qq[i];if(!z)return;
      if(z.destroyed&&!z.aside&&!z.reserve&&!z.retreat){q.scar=1;lost[p].push(SQUADS[q.k].name)}
      else if(!z.destroyed&&isUniqSq(q.k)&&(z.kills|0)>0&&!q.vet)elig[p].push({t:'q',i})})});
  /* FAQ: si un jugador se queda sin naves, sus escuadrones restantes no se consideran destruidos ni se cicatrizan (ya cumplido: solo se cicatrizan los destruidos) */
  const vA=fleetVal(H),vB=fleetVal(A);
  const wT=win===0?0:1;b.winTeam=win===0?0:1;b.score=sc.slice();
  /* experiencia (p.16) */
  for(const [F,p] of [[H,0],[A,1]]){let xp=1;if(win!==p)xp++;
    else{const d=sc[p]-sc[1-p];xp+=Math.floor(Math.max(0,d)/75)}
    const mine=p===0?vA:vB,their=p===0?vB:vA;if(mine<their)xp+=Math.floor((their-mine)/25);
    F.cmdr.xp+=xp;F.xpLast=xp}
  /* tokens de batalla que vuelven al bando */
  if(S.camp.tk){for(const p of [0,1]){const f=p===0?0:1;const u=S.camp.tkUsed?S.camp.tkUsed[p]:{destiny:0,spynet:0};
    c.tok[f].destiny=(c.tok[f].destiny|0)+(b.tk[p].destiny-(u.destiny|0));c.tok[f].spynet=(c.tok[f].spynet|0)+(b.tk[p].spynet-(u.spynet|0))}}
  b.done=true;b.res={win,sc,lost,hf:b.hf,af:b.af};
  /* condiciones que se descartan por el objetivo jugado */
  for(const F of [H,A]){if(F.cond==='fuel'&&b.obj==='steal_supplies')F.cond=null;if(F.cond==='supplies'&&b.obj==='steal_supplies')F.cond=null;if(F.cond==='morale'&&b.obj==='recruit_allies')F.cond=null}
  /* IA: elige veterano; humano: pantalla */
  const nVet=1+(c.extraVet?c.extraVet[0]:0);
  const aiPick=()=>{const L=elig[1].slice(0,1+(c.extraVet?c.extraVet[1]:0));const pickKills=e=>e.t==='s'?(S.ships.filter(s=>s.owner===1)[e.i].kills|0):(S.sqs.filter(q=>q.owner===1)[e.i].kills|0);
    elig[1].sort((x,y)=>pickKills(y)-pickKills(x)).slice(0,1+(c.extraVet?c.extraVet[1]:0)).forEach(e=>{(e.t==='s'?A.ships:A.squads)[e.i].vet=1})};
  aiPick();c.bi++;
  if(b.obj==='prototype_recovery'&&win===1&&U.aiProto)U.aiProto(1);K.save();
  const done2=()=>{const m=`<b>${win===0?'Victoria':'Derrota'} en ${esc(b.loc)}</b> (${sc[0]} – ${sc[1]}). Tu comandante gana ${H.xpLast} XP.${lost[0].length?'<br>Cicatrizados: '+lost[0].map(esc).join(', ')+'.':''}`;K.setMsg(K.getMsg()+m+'<br>');
    if(c.bi>=c.battles.length&&c.battles.every(x=>x.done)){c.ph='mgmt';c.mg=null}K.save();U.battles()};
  const done=()=>(b.obj==='prototype_recovery'&&win===0&&U.protoUI)?U.protoUI(0,done2):done2();
  if(!elig[0].length)return done();
  let left=nVet;const picked=[];
  const ask=()=>{const L=elig[0].filter(e=>!picked.includes(e));if(!left||!L.length)return done();
    const o=box('Determinar fuerzas veteranas',`<div class="small">Puedes dar un token de veterano (${left} disponible/s) a una unidad elegible que destruyó enemigos y sobrevivió. Veterano: la nave gana 1 ficha de comando al revelar el dial; el escuadrón único repite dados al atacar.</div><div class="col" style="margin-top:8px">${L.map(e=>`<button class="b" data-e="${elig[0].indexOf(e)}">${e.t==='s'?esc(SHIPS[H.ships[e.i].k].name):esc(SQUADS[H.squads[e.i].k].name)}</button>`).join('')}${btn('vN','Ninguna','pri')}</div>`);
    o.querySelectorAll('[data-e]').forEach(x=>x.onclick=()=>{const e=elig[0][+x.dataset.e];(e.t==='s'?H.ships:H.squads)[e.i].vet=1;picked.push(e);left--;K.save();ask()});$('#vN').onclick=done};
  ask()}
setInterval(()=>{try{const S=window.UI&&UI.S;if(!S||!S.camp||!S.camp.rit||S.phase!=='over'||S.campDone)return;K.load();if(!C())return;S.campDone=true;if(S.camp.piv)return G.RITRPV&&G.RITRPV.settle(S);settle(S)}catch(e){console.error(e)}},900);
U.battles=battles;U.settle=settle;U.pool=pool;
})(globalThis);
