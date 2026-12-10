/* RITR — parte 3: fase de estrategia, condiciones, fase de batalla (objetivo, lanzamiento y resultado) */
(function(G){
'use strict';
const R=G.RITR,K=G.RITRC,U=G.RITRUI;const $=s=>document.querySelector(s);
const {esc,rnd,fleetVal,loc,stk}=K;const {box,row,btn}=U;
const C=()=>K.C;
const aName=a=>['I','II','III','IV','V'][a-1];
/* ---------- estrategia ---------- */
function targets(team,F){const c=C(),st=c.st;
  const free=R.LOCS.filter(l=>!stk(l.n)&&!st.targeted.includes(l.n));
  const en=R.LOCS.filter(l=>stk(l.n)&&stk(l.n).t!==team&&!st.targeted.includes(l.n));
  let res=free.slice();if(!st.enemyA[team]||!free.length)res=res.concat(en);
  if(F&&F.cond==='morale'){const d=c.diplo[1-team];if(d)res=res.filter(l=>!l.ar.includes(d))}
  return res}
function cond(F,l,role,unocc){ /* condición que gana la flota F que asalta/defiende en l (p.19) */
  const c=C(),t=F.team;const got=[];
  if(role==='asl'&&unocc){const d=c.diplo[1-t];if(d&&l.ar.includes(d))got.push('morale')}
  if(!l.ar.some(a=>K.areaHasBase(t,a))){let ex=false;
    for(const a of l.ar)for(const j of R.ADJ[a])if(K.areaHasBase(t,j)){
      const bl=R.LOCS.filter(x=>x.ar.includes(a)&&x.ar.includes(j));if(bl.some(x=>stk(x.n)&&stk(x.n).t===t))ex=true;
      if(role==='asl'&&F.cmdr.ab.includes('ir'))ex=true}
    if(role==='def'&&F.cmdr.ab.includes('rd'))ex=true;
    if(!ex)got.push('fuel')}
  if(role==='def'&&l.ar.some(a=>K.areaBorderLocs(a).every(x=>stk(x.n)&&stk(x.n).t!==t)))got.push('supplies');
  return got}
function strategy(){const c=C();
  if(!c.st){c.st={init:null,turnTeam:null,pairs:[],targeted:[],enemyA:[false,false],used:[],dip:0};
    c.diplo=[null,null];
    c.init=c.cp[0]<c.cp[1]?0:c.cp[1]<c.cp[0]?1:(c.side==='rebel'?0:1); /* menos PC → iniciativa; empate → Rebeldes */
    c.st.init=c.init;c.st.turnTeam=c.init;K.save();return dipStep(1-c.init)}
  loop()}
function dipStep(t){const c=C(),st=c.st;
  if(t===undefined||st.dip>=2)return loop();
  st.dip++;const nxt=1-t;
  if((c.tok[t].diplomats|0)<=0){return dipStep(nxt)}
  if(t===1){const a=1+Math.floor(Math.random()*5);if(Math.random()<0.7){c.tok[1].diplomats--;c.diplo[1]=a}return dipStep(nxt)}
  const o=box('Fase de estrategia — Diplomáticos',`<div class="small">Tienes ${c.tok[0].diplomats} ficha(s) de diplomáticos. Si la colocas en un área, los asaltos enemigos a localizaciones libres de esa área dan «Low Morale». Se retira al final de la fase.</div>
  <div class="row" style="margin-top:8px">${[1,2,3,4,5].map(a=>`<button class="b" data-a="${a}">Área ${aName(a)}</button>`).join('')}${btn('dNo','No usar','pri')}</div>`);
  o.querySelectorAll('[data-a]').forEach(e=>e.onclick=()=>{c.tok[0].diplomats--;c.diplo[0]=+e.dataset.a;K.save();dipStep(nxt)});$('#dNo').onclick=()=>dipStep(nxt)}
function loop(){const c=C(),st=c.st;if(st.pairs.length>=2)return pairedEnd();
  const t=st.turnTeam;const free=K.fleets(t).filter(f=>!st.used.includes(f.id));
  let cand=free;const fu=free.filter(f=>f.cond==='fuel');if(fu.length)cand=fu; /* Low Fuel: declara antes que las flotas sin esta condición */
  if(t===1){const pick=cand.slice().sort((a,b)=>fleetVal(b)-fleetVal(a))[0];
    let best=null,bs=-1e9;for(const F of [pick]){for(const l of targets(1,F)){const s=stk(l.n);let sc=Math.random()*2+l.rw.reduce((a,r)=>a+r.w,0)/6+l.b*2+l.ef.length;
      if(s&&s.k==='base')sc+=3+l.b*2-(fleetVal(F)<150?5:0);
      if(!l.ar.some(a=>K.areaHasBase(1,a)))sc-=3;
      if(sc>bs){bs=sc;best=l}}}
    st.cur={team:1,fi:pick.id,loc:best.n};return defend()}
  const o=box('Estrategia — declara un asalto',`<div class="small mut">${st.init===0?'Tienes la iniciativa (menos puntos de campaña).':'La IA tiene la iniciativa.'} Cada bando solo puede asaltar una localización enemiga por turno (salvo que no queden libres).${fu.length?' <b style="color:#e88">Una flota con Low Fuel debe declarar antes.</b>':''}</div>
  <h3>Flota que asalta</h3><div class="row">${cand.map((f,i)=>`<button class="b ${i?'':'pri'}" data-f="${f.id}">${esc(f.name)} (${fleetVal(f)})</button>`).join('')}</div>
  <h3>Objetivo</h3><div class="small mut">Pulsa una localización en el mapa (o elige de la lista):</div><div id="tgm"></div><div id="tg"></div>`);
  let sel=cand[0].id;
  const draw=()=>{const F=C().fleets[sel];const T=targets(0,F).map(l=>l.n);
    $('#tgm').innerHTML=U.mapSvg({targets:T});U.mapBind($('#tgm'),{targets:T,label:'Asaltar',onPick:nm=>{st.cur={team:0,fi:sel,loc:nm};defend()}});
    $('#tg').innerHTML=[1,2,3,4,5].map(a=>`<div class="card" style="margin-bottom:5px"><b>Área ${aName(a)}</b>${R.LOCS.filter(l=>l.ar.includes(a)&&T.includes(l.n)).map(l=>{const cs=cond(F,l,'asl',!stk(l.n));return `<div class="loc" data-l="${esc(l.n)}"><div class="lh"><b>${esc(l.n)}</b>${stk(l.n)?(stk(l.n).k==='base'?'<span class="bd bad">Base enemiga</span>':'<span class="bd warn">Presencia enemiga</span>'):'<span class="bd ok">Libre</span>'}<span class="bd star">★ +${l.b}</span></div><div class="chips">${(U.rewTxt?U.rewTxt(l):'').split(' · ').filter(Boolean).map(x=>`<span class="ch">${x}</span>`).join('')}${U.effTxt(l).split(', ').filter(x=>x&&x!=='—').map(x=>`<span class="ch ef">${x}</span>`).join('')}${cs.length?`<span class="ch bad">⚠ ${cs.map(x=>R.COND[x].n).join(', ')}</span>`:''}</div></div>`}).join('')||'<div class="small mut">—</div>'}</div>`).join('');
    $('#tg').querySelectorAll('[data-l]').forEach(e=>e.onclick=()=>{st.cur={team:0,fi:sel,loc:e.dataset.l};defend()})};
  o.querySelectorAll('[data-f]').forEach(e=>e.onclick=()=>{sel=+e.dataset.f;o.querySelectorAll('[data-f]').forEach(x=>x.classList.toggle('pri',x===e));draw()});draw()}
function defend(){const c=C(),st=c.st,cur=st.cur;const dt=1-cur.team;const free=K.fleets(dt).filter(f=>!st.used.includes(f.id)&&f.id!==cur.fi);
  const fin=fi=>{st.pairs.push({a:cur.fi,d:fi,loc:cur.loc,at:cur.team});st.used.push(cur.fi,fi);st.targeted.push(cur.loc);
    if(stk(cur.loc)&&stk(cur.loc).t!==cur.team)st.enemyA[cur.team]=true;st.turnTeam=dt;delete st.cur;K.save();loop()};
  if(dt===1)return fin(free.slice().sort((a,b)=>fleetVal(b)-fleetVal(a))[0].id);
  if(free.length===1)return fin(free[0].id);
  const o=box('Estrategia — elige defensor',`<div class="small">La IA asalta <b>${esc(cur.loc)}</b> con ${esc(c.fleets[cur.fi].name)}. ¿Qué flota tuya defiende?</div><div class="row" style="margin-top:8px">${free.map(f=>`<button class="b pri" data-f="${f.id}">${esc(f.name)} (${fleetVal(f)})</button>`).join('')}</div>`);
  o.querySelectorAll('[data-f]').forEach(e=>e.onclick=()=>fin(+e.dataset.f))}
function pairedEnd(){const c=C(),st=c.st;
  /* Gaining a condition (p.14/19): tras emparejar a todos */
  const gains={};for(const p of st.pairs){const l=loc(p.loc);const un=!stk(p.loc);
    gains[p.a]=(gains[p.a]||[]).concat(cond(c.fleets[p.a],l,'asl',un));gains[p.d]=(gains[p.d]||[]).concat(cond(c.fleets[p.d],l,'def',un))}
  let txt='';for(const [id,g] of Object.entries(gains)){const F=c.fleets[id];if(!g.length||F.cond)continue;
    let pick=g[0];if(g.length>1&&F.team===0){pick=null}
    F.pendCond=g;if(pick){F.cond=pick;txt+=`<div>${esc(F.name)} gana <b>${R.COND[pick].n}</b>.</div>`}}
  const need=c.fleets.filter(f=>f.team===0&&f.pendCond&&f.pendCond.length>1&&!f.cond);
  const fin=()=>{c.fleets.forEach(f=>delete f.pendCond);c.diplo=[null,null];
    /* Astronautas expertos: al final de la fase, el bando puede gastar fichas para dar veteranos extra */
    c.battles=st.pairs.map(p=>({a:p.a,d:p.d,at:p.at,loc:p.loc,done:false}));c.bi=0;c.extraVet=[0,0];
    if((c.tok[1].skilled|0)>0&&Math.random()<0.6){c.tok[1].skilled--;c.extraVet[1]++}
    c.st=null;c.ph='battle';K.save();
    const spend=()=>{if((c.tok[0].skilled|0)<=0)return U.hub();
      const o=box('Astronautas expertos',`<div class="small">Tienes ${c.tok[0].skilled} ficha(s). Gastar una permite que cada una de tus flotas tenga 1 veterano adicional elegible tras la batalla de este turno.</div><div class="row" style="margin-top:8px">${btn('sY','Gastar 1 ficha','pri')}${btn('sN','No')}</div>`);
      $('#sY').onclick=()=>{c.tok[0].skilled--;c.extraVet[0]++;K.save();spend()};$('#sN').onclick=U.hub};
    G.RITRC.setMsg('<b>Emparejamientos:</b><br>'+c.battles.map(b=>`${esc(c.fleets[b.a].name)} (${b.at===0?'tú':'IA'}) asalta ${esc(b.loc)} ↔ ${esc(c.fleets[b.d].name)}`).join('<br>')+(txt?'<br>'+txt:''));spend()};
  const askNext=()=>{const F=c.fleets.find(f=>f.team===0&&f.pendCond&&f.pendCond.length>1&&!f.cond);if(!F)return fin();
    const o=box('Condiciones',`<div class="small">${esc(F.name)} gana dos cartas de condición a la vez: elige la que se queda.</div><div class="row">${F.pendCond.map(x=>`<button class="b pri" data-c="${x}">${R.COND[x].n}</button>`).join('')}</div>`);
    o.querySelectorAll('[data-c]').forEach(e=>e.onclick=()=>{F.cond=e.dataset.c;askNext()})};
  c.fleets.filter(f=>f.team===1&&f.pendCond&&f.pendCond.length>1&&!f.cond).forEach(f=>f.cond=f.pendCond[0]);
  askNext()}
U.strategy=strategy;U.cond=cond;U.targets=targets;
})(globalThis);
