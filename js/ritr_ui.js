/* RITR — pantallas y flujo (parte 1: inicio, constructor de flota, colocación de bases) */
(function(G){
'use strict';
const R=G.RITR,K=G.RITRC;const $=s=>document.querySelector(s);
const {esc,rnd,fleetVal,shipVal,sqVal,sqCap,isUniqSq,nonFlot,legalMsg,upOptions,loc,stk}=K;
const OV=()=>$('#overlay');
const box=(h,body)=>{const o=OV();o.classList.remove('hidden');o.innerHTML=`<div class="box"><h2 style="margin-top:0">${h}</h2>${body}</div>`;return o};
const C=()=>K.C;
const LIM=()=>C().lim||R.TF;
const row='display:flex;gap:6px;align-items:center;flex-wrap:wrap';const rowN='display:flex;gap:8px;align-items:center;flex-wrap:nowrap;justify-content:space-between;min-height:44px';
const btn=(id,t,cls)=>`<button class="b ${cls||''}" id="${id}">${t}</button>`;
function bye(){OV().classList.add('hidden')}
G.RITRUI={box,bye,row,btn};

/* ---------- inicio ---------- */
function start(){
  const o=box('🌌 Rebellion in the Rim',`<div class="small mut" style="margin-bottom:8px">Campaña del libro oficial, adaptada a 1 jugador (el libro permite que un jugador lleve dos flotas): tú llevas <b>2 task forces</b> de 200 pts y la IA otras 2. Hasta 3 actos con batalla decisiva; gana el bando con más puntos de campaña.</div>
  <h3>Tu facción</h3><div class="row">${['rebel','empire'].map((f,i)=>`<button class="b ${i?'':'pri'}" data-f="${f}">${K.FN[f]}</button>`).join('')}</div>
  <h3>Dificultad de la IA en batalla</h3><div class="row">${[['easy','Fácil'],['medium','Media'],['hard','Difícil']].map(([k,l])=>`<button class="b ${k==='medium'?'pri':''}" data-l="${k}">${l}</button>`).join('')}</div>
  <div class="row" style="margin-top:12px">${btn('rGo','▶ Crear campaña','pri')}${btn('rX','Cerrar')}</div>`);
  let f='rebel',l='medium';
  o.querySelectorAll('[data-f]').forEach(e=>e.onclick=()=>{f=e.dataset.f;o.querySelectorAll('[data-f]').forEach(x=>x.classList.toggle('pri',x===e))});
  o.querySelectorAll('[data-l]').forEach(e=>e.onclick=()=>{l=e.dataset.l;o.querySelectorAll('[data-l]').forEach(x=>x.classList.toggle('pri',x===e))});
  $('#rX').onclick=bye;
  $('#rGo').onclick=()=>{const of=K.OPP[f];
    K.C={v:2,side:f,lvl:l,lim:R.TF,act:1,turn:1,ph:'build',cp:[0,0],actCp:[0,0],map:{},tok:[{},{}],elim:[],used:{},fleets:[],log:[],diplo:[null,null],st:null,battles:[],bi:0};
    const c=K.C;
    for(let i=0;i<4;i++){const t=i<2?0:1;c.fleets.push(K.mkFleet(i,t,t?of:f,(t?'IA ':'Tu ')+'flota '+(i%2+1)))}
    for(const F of c.fleets.filter(x=>x.team===1))K.autoFleet(F,R.TF);
    K.save();build(0)}}
function open(){K.load();const c=K.C;if(!c||c.v!==2){start();return}
  if(c.ph==='build')return build(c.fleets.findIndex(f=>f.team===0&&legalMsg(f,LIM()).length));
  G.RITRUI.hub()}

/* ---------- constructor de task force ---------- */
function build(i,retire){
  const c=C();let F=c.fleets[i<0?0:i];if(!F)return G.RITRUI.hub();const fac=F.faction;const lim=LIM();
  const shipsAv=Object.entries(SHIPS).filter(([k,d])=>d.faction===fac&&!k.startsWith('camp_')&&d.size!=='huge');
  const sqAv=Object.entries(SQUADS).filter(([k,d])=>d.faction===fac);
  const cats={assault:[],defense:[],navigation:[]};OBJ.list.forEach(o=>{if(cats[o.cat]&&o.impl&&!R.NOREC.includes(o.id))cats[o.cat].push(o)});
  const draw=()=>{const v=fleetVal(F),er=legalMsg(F,lim);
    const teamUniq=[];c.fleets.filter(x=>x.team===F.team&&x!==F).forEach(x=>x.squads.forEach(q=>teamUniq.push(q.k)));
    const o=box(`${esc(F.name)} — Task Force (${v}/${lim})`,`
    <div class="small mut">Reglas p.12: al menos 1 nave no flotilla, máx. 2 flotillas, 1 sola mejora por nave pequeña/mediana/grande, sin mejoras únicas, máx. 2 escuadrones únicos, escuadrones ≤ 1/3 del valor.</div>
    <h3>Comandante</h3><div style="${row}"><input id="cN" value="${esc(F.cmdr.name)}" style="padding:6px;border-radius:6px;width:150px"> <select id="cA" style="padding:6px;border-radius:6px">${R.AB.filter(a=>a.tier===1).map(a=>`<option value="${a.id}" ${F.cmdr.ab[0]===a.id?'selected':''}>${esc(a.n)} (${a.cat})</option>`).join('')}</select></div>
    <h3>Naves</h3><div class="col">${shipsAv.map(([k,d])=>`<div style="${rowN}"><span style="min-width:0;flex:1">${esc(d.name)} <span class="mut small">${d.pts} pts${d.flot?' · flotilla':''}</span></span><span><button class="b sm" data-ds="${k}">−</button> <b>${F.ships.filter(r=>r.k===k).length}</b> <button class="b sm" data-as="${k}">＋</button></span></div>`).join('')}</div>
    ${F.ships.length?`<h3>Mejoras e insignia</h3>`+F.ships.map((r,j)=>`<div class="card" style="margin-bottom:4px"><b class="small">${esc(SHIPS[r.k].name)}</b> <label class="small"><input type="radio" name="fl" data-fl="${j}" ${F.flag===r.k&&F.ships.findIndex(x=>x.k===r.k)===j?'checked':''} ${SHIPS[r.k].flot?'disabled':''}> insignia</label><br>
      <select data-u="${j}" style="width:100%;padding:5px;border-radius:6px"><option value="">— sin mejora —</option>${upOptions(r.k,F,null,false).sort((a,b)=>a.type.localeCompare(b.type)||a.name.localeCompare(b.name)).map(u=>`<option value="${u.id}" ${r.up[0]===u.id?'selected':''}>${esc(u.name)} · ${u.pts}</option>`).join('')}</select></div>`).join(''):''}
    <h3>Escuadrones <span class="small mut">(${sqVal(F)}/${sqCap(v)})</span></h3><div class="col">${sqAv.map(([k,d])=>`<div style="${rowN}"><span style="min-width:0;flex:1">${esc(d.name)} <span class="mut small">${d.pts} pts${isUniqSq(k)?' · único':''}</span></span><span><button class="b sm" data-dq="${k}">−</button> <b>${F.squads.filter(q=>q.k===k).length}</b> <button class="b sm" data-aq="${k}" ${isUniqSq(k)&&(F.squads.some(q=>q.k===k)||teamUniq.includes(k))?'disabled':''}>＋</button></span></div>`).join('')}</div>
    <h3>Objetivos (uno por categoría)</h3>${['assault','defense','navigation'].map((cat,n)=>`<select data-o="${n}" style="width:100%;padding:5px;border-radius:6px;margin-bottom:4px"><option value="">— ${{assault:'Asalto',defense:'Defensa',navigation:'Navegación'}[cat]} —</option>${cats[cat].map(x=>`<option value="${x.id}" ${F.objs[n]===x.id?'selected':''}>${esc(x.name)}</option>`).join('')}</select>`).join('')}
    ${er.length?`<div class="small" style="color:#e88;margin-top:6px">${er.join(' · ')}</div>`:''}
    <div class="bsticky"><b style="color:${er.length?'#ff5d73':'#7cffc4'}">${v}/${lim} pts</b> <span class="mut small">· escuadrones ${sqVal(F)}/${sqCap(v)}</span><div class="row">${btn('bOk','Guardar task force','pri')}${btn('bAuto','Generar aleatoria')}</div></div>`);
    o.querySelectorAll('[data-as]').forEach(e=>e.onclick=()=>{F.ships.push({k:e.dataset.as,up:[],scar:0,vet:0});if(!F.flag&&!SHIPS[e.dataset.as].flot)F.flag=e.dataset.as;draw()});
    o.querySelectorAll('[data-ds]').forEach(e=>e.onclick=()=>{const j=F.ships.map(r=>r.k).lastIndexOf(e.dataset.ds);if(j>=0)F.ships.splice(j,1);if(!F.ships.some(r=>r.k===F.flag))F.flag=(F.ships.find(r=>!SHIPS[r.k].flot)||{}).k;draw()});
    o.querySelectorAll('[data-aq]').forEach(e=>e.onclick=()=>{F.squads.push({k:e.dataset.aq,scar:0,vet:0});draw()});
    o.querySelectorAll('[data-dq]').forEach(e=>e.onclick=()=>{const j=F.squads.map(r=>r.k).lastIndexOf(e.dataset.dq);if(j>=0)F.squads.splice(j,1);draw()});
    o.querySelectorAll('[data-u]').forEach(e=>e.onchange=()=>{F.ships[+e.dataset.u].up=e.value?[e.value]:[];draw()});
    o.querySelectorAll('[data-fl]').forEach(e=>e.onchange=()=>{F.flag=F.ships[+e.dataset.fl].k;draw()});
    o.querySelectorAll('[data-o]').forEach(e=>e.onchange=()=>{F.objs[+e.dataset.o]=e.value;F.objs=[0,1,2].map(n=>F.objs[n]||'');draw()});
    $('#cN').onchange=e=>{F.cmdr.name=e.target.value};$('#cA').onchange=e=>{F.cmdr.ab=[e.target.value];draw()};
    $('#bAuto').onclick=()=>{K.autoFleet(F,lim);draw()};
    $('#bOk').onclick=()=>{if(legalMsg(F,lim).length){return}K.save();
      if(retire)return retire();
      const n=c.fleets.findIndex(f=>f.team===0&&legalMsg(f,lim).length);if(n>=0)build(n);else{c.ph='place';c.pl={turn:'empire',n:0};K.save();G.RITRUI.place()}}};
  draw()}
G.RITRUI.build=build;G.RITRUI.start=start;G.RITRUI.open=open;
window.Campaign={open};
})(globalThis);
