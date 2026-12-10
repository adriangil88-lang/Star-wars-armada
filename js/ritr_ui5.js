/* RITR — parte 5: fase de gestión (efectos de batalla, bases nuevas, fichas estratégicas, recompensas, experiencia) */
(function(G){
'use strict';
const R=G.RITR,K=G.RITRC,U=G.RITRUI;const $=s=>document.querySelector(s);
const {esc,rnd,fleetVal,loc,stk,isUniqSq,uniqU,sqVal,sqCap}=K;const {box,row,btn}=U;
const C=()=>K.C;
const addCp=(t,n)=>{const c=C();c.cp[t]+=n;c.actCp[t]+=n};
/* ---------- 1. efectos de batalla ---------- */
function mgEffects(){const c=C();c.newPres=[[],[]];let txt='';
  for(const b of c.battles){const l=loc(b.loc),s=stk(b.loc),w=b.winTeam,as=b.at,ow=s?s.t:null;
    if(!s){c.map[b.loc]={t:w,k:'pres'};c.newPres[w].push(b.loc);addCp(w,1);txt+=`${w===0?'Tú':'IA'} colocas presencia en ${esc(b.loc)} (+1 PC).<br>`}
    else if(s.k==='pres'){if(w===as){c.map[b.loc]={t:w,k:'pres'};c.newPres[w].push(b.loc)}addCp(w,1);txt+=`${w===0?'Tú':'La IA'} ganas en ${esc(b.loc)} (+1 PC).<br>`}
    else{if(w===as){c.map[b.loc]={t:w,k:'pres'};c.newPres[w].push(b.loc);addCp(w,1+l.b);txt+=`<b>Base destruida en ${esc(b.loc)}</b> por ${w===0?'ti':'la IA'}: +${1+l.b} PC.<br>`}else{addCp(w,2);txt+=`Base defendida en ${esc(b.loc)}: +2 PC para ${w===0?'ti':'la IA'}.<br>`}}}
  K.setMsg(K.getMsg()+txt);c.mg='bases';K.save();newBases()}
/* construir bases con recursos (p.21) */
function buildBase(t,l,done){const c=C();
  const fin=def=>{c.map[l]={t,k:'base',def};K.save();done()};
  if(t===1)return fin(rnd(R.BASEDEF));
  const o=box('Defensa de la nueva base: '+esc(l),`<div class="row" style="flex-wrap:wrap">${R.BASEDEF.map(id=>`<div class="fleetcard" data-d="${id}" style="padding:4px;text-align:center;max-width:140px"><img src="${OBJ.defs[id].img}" style="width:100%;border-radius:6px"><div class="small"><b>${esc(R.OBJN(id))}</b></div></div>`).join('')}</div>`);
  o.querySelectorAll('[data-d]').forEach(x=>x.onclick=()=>fin(x.dataset.d))}
function newBases(){const c=C();
  /* Eliminación de bases: sin bases, el bando construye 1 gratis en localización libre o con su presencia */
  const step=(t,cb)=>{const bases=K.teamBases(t).length;const cand=R.LOCS.filter(l=>!stk(l.n)||(stk(l.n).t===t&&stk(l.n).k==='pres')).filter(l=>!stk(l.n)||stk(l.n).k==='pres');
    const pres=R.LOCS.filter(l=>stk(l.n)&&stk(l.n).t===t&&stk(l.n).k==='pres');
    if(bases===0){const opt=R.LOCS.filter(l=>!stk(l.n)||(stk(l.n).t===t&&stk(l.n).k==='pres'));
      if(t===1){const l=opt.sort((a,b)=>(b.rw.length+b.b)-(a.rw.length+a.b))[0];return buildBase(1,l.n,()=>step(t,cb))}
      const o=box('Eliminación de bases',`<div class="small">No te queda ninguna base: construyes una gratis en una localización libre o con tu presencia.</div><div class="col" style="margin-top:8px">${opt.map(l=>`<button class="b" data-l="${esc(l.n)}">${esc(l.n)}</button>`).join('')}</div>`);
      return o.querySelectorAll('[data-l]').forEach(e=>e.onclick=()=>buildBase(0,e.dataset.l,()=>step(t,cb)))}
    const res=c.tok[t].resources|0;if(res<2||bases>=K.maxBases()||!pres.length)return cb();
    if(t===1){if(Math.random()<0.6){c.tok[1].resources-=2;const l=pres.sort((a,b)=>(b.b+b.rw.length)-(a.b+a.rw.length))[0];return buildBase(1,l.n,()=>step(t,cb))}return cb()}
    const o=box('Construir una base',`<div class="small">Cada 2 fichas de recursos (tienes ${res}) construyen una base en una localización con tu presencia (límite ${K.maxBases()}; tienes ${bases}).</div><div class="col" style="margin-top:8px">${pres.map(l=>`<button class="b" data-l="${esc(l.n)}">${esc(l.n)}</button>`).join('')}${btn('nb','No construir','pri')}</div>`);
    $('#nb').onclick=cb;o.querySelectorAll('[data-l]').forEach(e=>e.onclick=()=>{c.tok[0].resources-=2;buildBase(0,e.dataset.l,()=>step(t,cb))})};
  step(0,()=>step(1,()=>{c.mg='tokdone';K.save();mgTokens()}))}
/* ---------- 2. fichas estratégicas ---------- */
const AIPRI=['resources','repair','skilled','destiny','spynet','ally','diplomats'];
function mgTokens(){const c=C();
  const locsOf=t=>R.LOCS.filter(l=>stk(l.n)&&stk(l.n).t===t&&(stk(l.n).k==='base'||c.newPres[t].includes(l.n))&&l.ef.length);
  for(const l of locsOf(1)){const e=l.ef.slice().sort((a,b)=>AIPRI.indexOf(a)-AIPRI.indexOf(b))[0];c.tok[1][e]=(c.tok[1][e]|0)+1}
  const mine=locsOf(0);const multi=mine.filter(l=>l.ef.length>1);
  mine.filter(l=>l.ef.length===1).forEach(l=>{c.tok[0][l.ef[0]]=(c.tok[0][l.ef[0]]|0)+1});
  const gained=mine.filter(l=>l.ef.length===1).map(l=>R.EFFN[l.ef[0]]);
  const next=()=>{const l=multi.shift();if(!l){K.setMsg(K.getMsg()+(gained.length?'Fichas estratégicas ganadas: '+gained.join(', ')+'.<br>':''));K.save();return mgRewards()}
    const o=box('Efecto estratégico: '+esc(l.n),`<div class="small">Esta localización tiene varios efectos: elige la ficha que ganas.</div><div class="col" style="margin-top:8px">${l.ef.map(e=>`<button class="b" data-e="${e}"><b>${R.EFFN[e]}</b> — ${R.EFFD[e]}</button>`).join('')}</div>`);
    o.querySelectorAll('[data-e]').forEach(x=>x.onclick=()=>{c.tok[0][x.dataset.e]=(c.tok[0][x.dataset.e]|0)+1;gained.push(R.EFFN[x.dataset.e]);next()})};
  next()}
/* ---------- 3. recompensas de localización (p.21) ---------- */
const bn=n=>String(n).replace(/\s*\(.*\)\s*$/,'').trim().toLowerCase();
/* libro p.12: un bando no puede tener 2 copias de una carta con nombre único, aunque sean de tipos distintos (p. ej. oficial y escuadrón 'Darth Vader') */
const teamUniqNames=t=>{const out=new Set();C().fleets.filter(x=>x.team===t).forEach(x=>{x.squads.forEach(q=>{if(isUniqSq(q.k))out.add(bn(SQUADS[q.k].name))});x.bench.concat(x.ships.flatMap(r=>r.up)).forEach(id=>{if(uniqU(id))out.add(bn(UPG[id].name))})});return out};
function shop(F,kind,budget,uniqOk,cb,title,flt){ /* kind 'u' mejoras, 's' escuadrones; añade a F; unspent se pierden */
  const c=C();const taken=[];
  const draw=()=>{const left=budget-taken.reduce((a,x)=>a+x.p,0);const v=fleetVal(F);
    let list;
    if(kind==='s'){const teamU=[];c.fleets.filter(x=>x.team===F.team).forEach(x=>x.squads.forEach(q=>teamU.push(q.k)));
      list=Object.entries(SQUADS).filter(([k,d])=>d.faction===F.faction&&d.pts<=left&&v+d.pts<=R.MAXVAL&&sqVal(F)+d.pts<=sqCap(v+d.pts)&&(uniqOk||!isUniqSq(k))&&(!isUniqSq(k)||(!teamU.includes(k)&&!teamUniqNames(F.team).has(bn(d.name))))&&!(c.elim||[]).includes('q:'+k)).map(([k,d])=>({id:k,n:d.name,p:d.pts}))}
    else list=Object.values(UPG).filter(u=>(!u.fac||!u.fac.length||u.fac.includes(F.faction))&&u.pts<=left&&u.pts>0&&v+u.pts<=R.MAXVAL&&u.type!=='commander'&&(uniqOk||!uniqU(u.id))&&(!uniqU(u.id)||!teamUniqNames(F.team).has(bn(u.name)))&&!(c.elim||[]).includes(u.id)&&!c.fleets.filter(x=>x.team===F.team).some(x=>uniqU(u.id)&&(x.bench.includes(u.id)||x.ships.some(r=>r.up.includes(u.id))))).map(u=>({id:u.id,n:u.name,p:u.pts,t:u.type}));
    if(flt)list=list.filter(x=>flt(x.id));
    list.sort((a,b)=>(a.t||'').localeCompare(b.t||'')||a.n.localeCompare(b.n));
    const o=box(title,`<div class="small">Presupuesto restante: <b>${left}</b> pts (lo no gastado se pierde). Valor de la flota ${v}/${R.MAXVAL}. ${uniqOk?'Con objetivo de campaña: puedes elegir cartas únicas.':'Solo cartas no únicas.'}</div>
    ${taken.length?`<div class="small" style="margin:6px 0">Elegido: ${taken.map(x=>esc(x.n)+' ('+x.p+')').join(', ')}</div>`:''}
    <select id="sh" size="10" style="width:100%;padding:4px;border-radius:6px;margin-top:6px">${list.map(x=>`<option value="${x.id}">${esc(x.n)} · ${x.p} pts${x.t?' ['+x.t+']':''}</option>`).join('')}</select>
    <div class="row" style="margin-top:8px">${btn('shA','Añadir a la flota','pri')}${btn('shD','Terminar')}</div>`);
    $('#shA').onclick=()=>{const id=$('#sh').value;if(!id)return;const it=list.find(x=>x.id===id);taken.push(it);if(kind==='s')F.squads.push({k:id,scar:0,vet:0});else F.bench.push(id);K.save();draw()};
    $('#shD').onclick=cb};draw()}
function aiShop(F,kind,budget,uniqOk,ic){const c=C();let left=budget,g=0;
  while(g++<8&&left>0){const v=fleetVal(F);let list;
    if(kind==='s')list=Object.entries(SQUADS).filter(([k,d])=>d.faction===F.faction&&d.pts<=left&&v+d.pts<=R.MAXVAL&&sqVal(F)+d.pts<=sqCap(v+d.pts)&&(uniqOk||!isUniqSq(k))&&(!isUniqSq(k)||(!c.fleets.some(x=>x.team===F.team&&x.squads.some(q=>q.k===k))&&!teamUniqNames(F.team).has(bn(d.name))&&!(c.elim||[]).includes('q:'+k)))).map(([k,d])=>({id:k,p:d.pts}));
    else{const ok=Object.values(UPG).filter(u=>(!u.fac||!u.fac.length||u.fac.includes(F.faction))&&u.pts<=left&&u.pts>0&&v+u.pts<=R.MAXVAL&&u.type!=='commander'&&(!ic||R.icOk(ic,u.type))&&(uniqOk||!uniqU(u.id))&&(!uniqU(u.id)||(!teamUniqNames(F.team).has(bn(u.name))&&!(c.elim||[]).includes(u.id))));const fit=ok.filter(u=>F.ships.some(r=>K.upOptions(r.k,F,null,uniqOk).some(x=>x.id===u.id)));list=(fit.length?fit:ok).map(u=>({id:u.id,p:u.pts}))}
    if(!list.length)break;const p=rnd(list);left-=p.p;if(kind==='s')F.squads.push({k:p.id,scar:0,vet:0});else F.bench.push(p.id)}}
function mgRewards(){const c=C();c.mg='rew';c.rq=[];c.baseRew=[false,false];
  for(const b of c.battles){const l=loc(b.loc);const hF=c.fleets[b.hf],aF=c.fleets[b.af];const wH=b.winTeam===0;
    const vH=fleetVal(hF),vA=fleetVal(aF);
    [[hF,wH,vH,vA],[aF,!wH,vA,vH]].forEach(([F,won,mine,their])=>{let extra=0;if(!won&&their>mine)extra=Math.floor((their-mine)/25);c.rq.push({fi:F.id,loc:b.loc,won,extra,uniq:l.co.includes(b.obj)})})}
  nextRew()}
function nextRew(){const c=C();const q=c.rq.shift();if(!q){return mgXp()}
  const F=c.fleets[q.fi],l=loc(q.loc);const value=r=>q.won?r.w:r.l;
  const opts=()=>{const arr=l.rw.map((r,i)=>({r,loc:l.n,base:false}));
    if(!c.baseRew[F.team])K.teamBases(F.team).forEach(n=>loc(n).rw.forEach(r=>arr.push({r,loc:n,base:true})));return arr};
  if(F.team===1){const o=opts();const pick=o.sort((a,b)=>value(b.r)-value(a.r))[0];if(pick){if(pick.base)c.baseRew[1]=true;aiShop(F,pick.r.t,value(pick.r),q.uniq,pick.r.ic)}
    for(let i=0;i<q.extra;i++){const p=opts()[0];if(p)aiShop(F,p.r.t,value(p.r),q.uniq,p.r.ic)}return nextRew()}
  let picks=1+q.extra,bonus=0; /* p.21 Understrength Bonus: por cada 25 pts, una elección adicional O +5 pts en una recompensa elegida */
  const ask=()=>{if(picks<=0)return nextRew();const O=opts();
    const o=box(`Recompensa — ${esc(F.name)}`,`<div class="small">${q.won?'Ganaste':'Perdiste'} en <b>${esc(q.loc)}</b>. Elige un icono de recompensa (${picks} elección/es); también puedes usar la recompensa de una de tus bases (una por turno y bando).${q.extra?' Bonificación por flota menor: elecciones adicionales.':''}</div>
    <div class="col" style="margin-top:8px">${O.map((x,i)=>`<button class="b" data-i="${i}">${x.base?'Base ':''}${esc(x.loc)}: ${x.r.t==='s'?'🛩 escuadrones':'🔧 mejoras'+(x.r.ic?' ('+(R.ICN[x.r.ic]||x.r.ic)+')':'')} hasta <b>${value(x.r)}</b> pts</button>`).join('')}${btn('rN','No elegir','pri')}</div>`);
    $('#rN').onclick=()=>{picks=0;ask()};
    o.querySelectorAll('[data-i]').forEach(e=>e.onclick=()=>{const x=O[+e.dataset.i];if(x.base)c.baseRew[0]=true;picks--;
      const go=extra=>shop(F,x.r.t,value(x.r)+extra,q.uniq,ask,`Compra — ${esc(F.name)} (${x.r.t==='s'?'escuadrones':'mejoras'+(x.r.ic?' · '+(R.ICN[x.r.ic]||x.r.ic):'')})`,x.r.ic?(id=>R.icOk(x.r.ic,UPG[id].type)):null);
      if(picks>0&&picks<=q.extra){ /* quedan elecciones de bonificación: convertir cada una en +5 pts es opcional */
        const o2=box('Bonificación por flota menor',`<div class="small">Te quedan ${picks} elección(es) adicional(es). Cada una puede ser otra recompensa o <b>+5 pts</b> en esta compra.</div><div class="row" style="margin-top:8px">${btn('bA','+5 pts por cada una','pri')}${btn('bB','Otra elección cada una')}</div>`);
        $('#bA').onclick=()=>{const n=picks;picks=0;go(5*n)};$('#bB').onclick=()=>go(0)}
      else go(0)})};
  ask()}
/* ---------- 4. experiencia ---------- */
function abOpts(F){const own=F.cmdr.ab,tier=own.reduce((a,id)=>a+R.ABD[id].tier,0);const out=[];
  for(const a of R.AB){if(own.includes(a.id)||a.xp>F.cmdr.xp)continue;
    if(own.some(x=>x.replace(/\d$/,'')===a.id.replace(/\d$/,'')&&R.ABD[x].tier>a.tier))continue; /* no se compra un rango inferior de una línea que ya tienes en rango superior */
    if(a.req){if(!own.includes(a.req))continue;const t2=tier-R.ABD[a.req].tier+a.tier;if(t2<=4)out.push({a,rep:a.req})}
    else{if(own.some(x=>R.ABD[x].id===a.id))continue;if(tier+a.tier<=4)out.push({a,rep:null});for(const x of own)if(!R.ABD[x].req||true){const t2=tier-R.ABD[x].tier+a.tier;if(t2<=4&&x!==a.id)out.push({a,rep:x,swap:1})}}}
  return out}
function buyAb(F,o){F.cmdr.xp-=o.a.xp;F.cmdr.spent+=o.a.xp;if(o.rep)F.cmdr.ab=F.cmdr.ab.filter(x=>x!==o.rep);F.cmdr.ab.push(o.a.id)}
function mgXp(){const c=C();c.mg='xp';K.save();
  for(const F of K.fleets(1)){let g=0;while(g++<4){const o=abOpts(F).filter(x=>!x.swap||Math.random()<0.1);if(!o.length)break;if(Math.random()<0.15)break;buyAb(F,rnd(o))}}
  const mine=K.fleets(0).slice();
  const next=()=>{const F=mine.shift();if(!F)return U.refitAll();
    const draw=()=>{const O=abOpts(F);
      const o=box(`Experiencia — ${esc(F.cmdr.name)} (${esc(F.name)})`,`<div class="small">XP disponible: <b>${F.cmdr.xp}</b> · Habilidades: ${F.cmdr.ab.map(a=>R.ABD[a].n).join(', ')||'—'} · suma de tiers ${F.cmdr.ab.reduce((a,id)=>a+R.ABD[id].tier,0)}/4 (máx.). Una habilidad con rango sustituye a la de rango inferior; también puedes reemplazar una habilidad por otra.</div>
      <div class="col" style="margin-top:8px;max-height:50vh;overflow:auto">${O.map((x,i)=>`<button class="b sm" data-i="${i}" style="text-align:left"><b>${esc(x.a.n)}</b> (${x.a.cat}, tier ${x.a.tier}, ${x.a.xp} XP)${x.rep?' — sustituye a '+esc(R.ABD[x.rep].n):''}<br><span class="mut">${esc(x.a.txt)}</span></button>`).join('')||'<div class="mut small">No puedes comprar nada ahora.</div>'}</div>
      <div class="row" style="margin-top:8px">${btn('xN','Continuar','pri')}</div>`);
      $('#xN').onclick=next;o.querySelectorAll('[data-i]').forEach(e=>e.onclick=()=>{buyAb(F,O[+e.dataset.i]);K.save();draw()})};
    draw()};
  next()}
function mgStart(){const c=C();if(c.mgPiv){c.mg='refit';K.save();return U.refitAll()}
  const m=c.mg;if(!m||m===1){c.mg=1;K.save();return mgEffects()}
  if(m==='bases')return newBases();if(m==='tokdone')return mgRewards();if(m==='rew')return nextRew();if(m==='xp')return mgXp();if(m==='refit')return U.refitAll();mgEffects()}
U.mgmt=mgStart;U.abOpts=abOpts;U.buyAb=buyAb;U.shop=shop;U.aiShop=aiShop;
})(globalThis);
