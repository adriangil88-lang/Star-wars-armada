/* RITR — parte 6: Refit y ampliación de flotas, retirar flota, comprobar acto */
(function(G){
'use strict';
const R=G.RITR,K=G.RITRC,U=G.RITRUI;const $=s=>document.querySelector(s);
const {esc,rnd,fleetVal,loc,stk,isUniqSq,uniqU,sqVal,sqCap,shipVal}=K;const {box,row,btn}=U;
const C=()=>K.C;
const nBases=t=>K.teamBases(t).length;
/* iconos extra de las habilidades Additional Support / Command Staff / Command Bridge */
function slotsOf(F,r){const sl=SLOT.slots(r.k,r.up).slice();const ab=F.cmdr.ab;const d=SHIPS[r.k];
  const first=t=>F.ships.find(x=>SLOT.slots(x.k,[]).some(y=>y.type===t));
  if(ab.includes('cs')&&F.flag===r.k&&F.ships.findIndex(x=>x.k===F.flag)===F.ships.indexOf(r))sl.push({key:'officer.x',type:'officer'});
  if(ab.includes('as')&&first('fsup')===r)sl.push({key:'fsup.x',type:'fsup'});
  if(ab.includes('cb')){const c=F.ships.find(x=>['medium','large'].includes(SHIPS[x.k].size)&&!SLOT.slots(x.k,[]).some(y=>y.type==='fcmd'));if(c===r)sl.push({key:'fcmd.x',type:'fcmd'})}
  return sl}
function legal(F){const e=[];const v=fleetVal(F);if(v>R.MAXVAL)e.push(`valor ${v} > ${R.MAXVAL}`);if(sqVal(F)>sqCap(v))e.push(`escuadrones ${sqVal(F)} > 1/3 (${sqCap(v)})`);
  F.ships.forEach(r=>{const sl=slotsOf(F,r);const cnt={};sl.forEach(s=>cnt[s.type]=(cnt[s.type]||0)+1);const used={};r.up.forEach(id=>{const t=UPG[id].type;used[t]=(used[t]||0)+1});for(const t in used)if(used[t]>(cnt[t]||0))e.push(`${SHIPS[r.k].name}: demasiadas mejoras de tipo ${t}`)});return e}
function aiRefit(F){const c=C();let n=nBases(1)-(F.cond==='supplies'?1:0)+(F.cmdr.ab.includes('re')?1:0)+(c.aiRep|0);
  for(const r of F.ships.slice().sort((a,b)=>shipVal(b)-shipVal(a)))while(n>0&&r.scar){r.scar=0;n--}
  for(const q of F.squads)if(n>0&&q.scar){q.scar=0;n--}
  if(F.cond&&F.cond!=='morale'&&(c.tok[1].resources|0)>0&&Math.random()<0.7){c.tok[1].resources--;F.cond=null}
  if(F.cond==='morale'&&(c.tok[1].skilled|0)>0&&Math.random()<0.7){c.tok[1].skilled--;F.cond=null}
  let g=0;while(g++<12&&F.bench.length){const id=F.bench[0];let ok=false;
    for(const r of F.ships){const sl=slotsOf(F,r);const same=r.up.filter(x=>UPG[x].type===UPG[id].type).length;if(sl.filter(s=>s.type===UPG[id].type).length>same&&SLOT.ok(id,r.k,SHIPS[r.k].size,F.flag===r.k)&&!r.up.includes(id)){r.up.push(id);ok=true;break}}
    F.bench.shift();if(!ok)F.bench.push(id);if(F.bench.every(x=>x===F.bench[0])&&g>6)break}
  /* IA: si le sobran puntos de valor, no hace falta más */}
function refitAll(){const c=C();c.mg='refit';K.save();c.aiRep=Math.min(c.tok[1].repair|0,Math.random()<0.5?1:0);if(c.aiRep)c.tok[1].repair--;
  K.fleets(1).forEach(aiRefit);
  const hum=K.fleets(0).slice();c.rfRep=0;
  const go=()=>{const F=hum.shift();if(!F)return actCheck();rf(F,go)};
  const rep=c.tok[0].repair|0;if(!rep)return go();
  const o=box('Astilleros',`<div class="small">Tienes ${rep} ficha(s) de astilleros. Cada una gastada permite a <b>cada una de tus flotas</b> quitar 1 cicatriz extra y retirar 1 tipo extra de escuadrón/mejora.</div><div class="row" style="margin-top:8px">${Array.from({length:rep+1},(_,i)=>`<button class="b ${i?'':'pri'}" data-n="${i}">Gastar ${i}</button>`).join('')}</div>`);
  o.querySelectorAll('[data-n]').forEach(e=>e.onclick=()=>{c.rfRep=+e.dataset.n;c.tok[0].repair-=c.rfRep;K.save();go()})}
function rf(F,done){const c=C();
  if(!F.rf)F.rf={scar:Math.max(0,nBases(0)-(F.cond==='supplies'?1:0))+(c.rfRep|0)+(F.cmdr.ab.includes('re')?1:0),rm:nBases(0)+(c.rfRep|0)};
  const st=F.rf;const draw=()=>{const er=legal(F);
    const o=box(`Refit — ${esc(F.name)} (${fleetVal(F)}/${R.MAXVAL})`,`
    ${F.cond?`<h3>Condición: ${R.COND[F.cond].n}</h3><div class="small mut">${R.COND[F.cond].t}</div><div class="row" style="margin-top:6px">${F.cond==='morale'?btn('cS','Gastar 1 astronautas expertos'+` (${c.tok[0].skilled|0})`):btn('cR','Gastar 1 recurso'+` (${c.tok[0].resources|0})`)}</div>`:''}
    <h3>Cicatrices <span class="small mut">(puedes quitar ${st.scar} más${F.cond==='supplies'?'; Low Supplies: 1 menos':''})</span></h3>
    ${F.ships.map((r,i)=>r.scar?`<div style="${row}"><span class="small">${esc(SHIPS[r.k].name)} ✦</span><button class="b sm" data-us="${i}" ${st.scar?'':'disabled'}>Quitar cicatriz</button></div>`:'').join('')}
    ${F.squads.map((q,i)=>q.scar?`<div style="${row}"><span class="small">${esc(SQUADS[q.k].name)} ✦</span><button class="b sm" data-uq="${i}" ${st.scar?'':'disabled'}>Quitar cicatriz</button></div>`:'').join('')||''}
    ${F.ships.some(r=>r.scar)||F.squads.some(q=>q.scar)?'':'<div class="small mut">Sin cicatrices.</div>'}
    <h3>Retirar fuerzas <span class="small mut">(${st.rm} tipo(s) disponibles)</span></h3><div class="row">${btn('rmB','Retirar un tipo de escuadrón/mejora…',st.rm?'':'')}</div>
    <h3>Dar de baja <span class="small mut">(FAQ: se consideran destruidas, no se recuperan puntos; las cartas únicas quedan eliminadas)</span></h3>
    <div class="col">${F.ships.map((r,i)=>`<div style="${row}"><span class="small">${esc(SHIPS[r.k].name)}</span><button class="b sm" data-xs="${i}" ${F.ships.length<2?'disabled':''}>Dar de baja</button></div>`).join('')}${F.squads.map((q,i)=>`<div style="${row}"><span class="small">${esc(SQUADS[q.k].name)}</span><button class="b sm" data-xq="${i}">Dar de baja</button></div>`).join('')}</div>
    <h3>Equipar mejoras <span class="small mut">(mejoras sin equipar: ${F.bench.map(id=>esc(UPG[id].name)).join(', ')||'ninguna'}; cuentan para el valor)</span></h3>
    ${F.ships.map((r,i)=>{const sl=slotsOf(F,r);const fit=F.bench.filter(id=>{const t=UPG[id].type;const same=r.up.filter(x=>UPG[x].type===t).length;return sl.filter(s=>s.type===t).length>same&&SLOT.ok(id,r.k,SHIPS[r.k].size,F.flag===r.k)&&!r.up.includes(id)&&!(F.ships.filter(x=>x!==r).length&&false)});
      return `<div class="card" style="margin-bottom:4px"><b class="small">${esc(SHIPS[r.k].name)}${F.flag===r.k?' (insignia)':''}</b><div class="small">${r.up.map((id,j)=>`${esc(UPG[id].name)} <button class="b sm" data-ue="${i}:${j}" ${UPG[id].type==='title'?'disabled':''}>quitar</button>`).join(' · ')||'<span class="mut">sin mejoras</span>'}</div>
      ${fit.length?`<select data-eq="${i}" style="padding:4px;border-radius:6px"><option value="">+ equipar…</option>${[...new Set(fit)].map(id=>`<option value="${id}">${esc(UPG[id].name)} (${UPG[id].type})</option>`).join('')}</select>`:''}
      ${F.ships.length>1?`<label class="small"><input type="radio" name="fg" data-fg="${i}" ${F.flag===r.k&&F.ships.findIndex(x=>x.k===r.k)===i?'checked':''} ${SHIPS[r.k].flot?'disabled':''}> insignia</label>`:''}</div>`}).join('')}
    ${er.length?`<div class="small" style="color:#e88;margin-top:6px">${er.join(' · ')}</div>`:''}
    <div class="row" style="margin-top:12px">${btn('rfOk','Terminar refit','pri')}${btn('rfRet','Retirar esta flota…')}</div>`);
    o.querySelectorAll('[data-us]').forEach(e=>e.onclick=()=>{F.ships[+e.dataset.us].scar=0;st.scar--;K.save();draw()});
    o.querySelectorAll('[data-uq]').forEach(e=>e.onclick=()=>{F.squads[+e.dataset.uq].scar=0;st.scar--;K.save();draw()});
    o.querySelectorAll('[data-ue]').forEach(e=>e.onclick=()=>{const [i,j]=e.dataset.ue.split(':').map(Number);const id=F.ships[i].up.splice(j,1)[0];F.bench.push(id);draw()});
    o.querySelectorAll('[data-eq]').forEach(e=>e.onchange=()=>{if(!e.value)return;const r=F.ships[+e.dataset.eq];F.bench.splice(F.bench.indexOf(e.value),1);r.up.push(e.value);draw()});
    o.querySelectorAll('[data-xs]').forEach(e=>e.onclick=()=>{const i=+e.dataset.xs,r=F.ships[i];if(!confirm('¿Dar de baja '+SHIPS[r.k].name+'? Se considera destruida y no recuperas puntos.'))return;
      const rest=F.ships.filter((x,k)=>k!==i);if(!rest.some(x=>!SHIPS[x.k].flot))return;
      r.up.forEach(id=>{if(UPG[id].type==='title'){if(uniqU(id))c.elim.push(id)}else F.bench.push(id)});F.ships.splice(i,1);
      if(!F.ships.some(x=>x.k===F.flag)){const nf=F.ships.find(x=>!SHIPS[x.k].flot);F.flag=nf?nf.k:null}K.save();draw()});
    o.querySelectorAll('[data-xq]').forEach(e=>e.onclick=()=>{const i=+e.dataset.xq,q=F.squads[i];if(!confirm('¿Dar de baja '+SQUADS[q.k].name+'? Se considera destruido y no recuperas puntos.'))return;
      if(isUniqSq(q.k))c.elim.push('q:'+q.k);F.squads.splice(i,1);K.save();draw()});
    o.querySelectorAll('[data-fg]').forEach(e=>e.onchange=()=>{F.flag=F.ships[+e.dataset.fg].k;draw()});
    if($('#cR'))$('#cR').onclick=()=>{if((c.tok[0].resources|0)<1)return;c.tok[0].resources--;F.cond=null;K.save();draw()};
    if($('#cS'))$('#cS').onclick=()=>{if((c.tok[0].skilled|0)<1)return;c.tok[0].skilled--;F.cond=null;K.save();draw()};
    $('#rmB').onclick=()=>{if(st.rm<=0)return;rmType(F,st,draw)};
    $('#rfOk').onclick=()=>{if(legal(F).length)return;delete F.rf;K.save();done()};
    $('#rfRet').onclick=()=>{if(confirm('¿Retirar esta flota? Las cartas únicas de la flota quedan eliminadas de la campaña y empiezas con una task force nueva de 200 pts (comandante nuevo con la mitad de la XP total).'))retire(F,done)}};
  draw()}
function rmType(F,st,back){const c=C();
  const types={};F.squads.forEach((q,i)=>{(types['q:'+q.k]=types['q:'+q.k]||{n:SQUADS[q.k].name+' (escuadrón)',it:[]}).it.push({t:'q',i})});
  const upAll=[];F.ships.forEach((r,i)=>r.up.forEach((id,j)=>upAll.push({t:'e',i,j,id})));F.bench.forEach((id,j)=>upAll.push({t:'b',j,id}));
  upAll.forEach(x=>{(types['u:'+UPG[x.id].type]=types['u:'+UPG[x.id].type]||{n:'Mejoras '+UPG[x.id].type,it:[]}).it.push(x)});
  const o=box('Retirar un tipo',`<div class="small">Elige un tipo (por icono). Después marcas cuántas retiras y puedes comprar con la mitad de su valor (redondeo arriba): otro tipo de escuadrón, o más mejoras del tipo elegido; solo no únicas.</div><div class="col" style="margin-top:8px">${Object.entries(types).map(([k,t])=>`<button class="b" data-t="${esc(k)}">${esc(t.n)} ×${t.it.length}</button>`).join('')||'<div class="mut small">Nada que retirar.</div>'}${btn('tB','Volver','pri')}</div>`);
  $('#tB').onclick=back;
  o.querySelectorAll('[data-t]').forEach(e=>e.onclick=()=>{const key=e.dataset.t,T=types[key];
    const o2=box(esc(T.n),`<div class="col">${T.it.map((x,n)=>{const nm=x.t==='q'?SQUADS[F.squads[x.i].k].name:UPG[x.id].name;return `<label class="small"><input type="checkbox" data-n="${n}"> ${esc(nm)}${(x.t==='q'?isUniqSq(F.squads[x.i].k):uniqU(x.id))?' <b style="color:#e88">(única: queda eliminada)</b>':''}</label>`}).join('')}</div><div class="row" style="margin-top:8px">${btn('tOk','Retirar marcadas','pri')}${btn('tNo','Cancelar')}</div>`);
    $('#tNo').onclick=back;
    $('#tOk').onclick=()=>{const sel=[...o2.querySelectorAll('[data-n]:checked')].map(x=>T.it[+x.dataset.n]);if(!sel.length)return back();
      let val=0;const sqI=[],eq=[],bn=[];
      for(const x of sel){if(x.t==='q'){val+=SQUADS[F.squads[x.i].k].pts;sqI.push(x.i);if(isUniqSq(F.squads[x.i].k))c.elim.push('q:'+F.squads[x.i].k)}else{val+=UPG[x.id].pts;if(uniqU(x.id))c.elim.push(x.id);if(x.t==='e')eq.push(x);else bn.push(x)}}
      sqI.sort((a,b)=>b-a).forEach(i=>F.squads.splice(i,1));
      eq.sort((a,b)=>b.j-a.j).forEach(x=>F.ships[x.i].up.splice(x.j,1));bn.sort((a,b)=>b.j-a.j).forEach(x=>F.bench.splice(x.j,1));
      st.rm--;const budget=Math.ceil(val/2);K.save();
      const kind=key[0]==='q'?'s':'u';
      U.shop(F,kind,budget,false,back,'Compra con '+budget+' pts',key[0]==='q'?(id=>id!==key.slice(2)):(id=>UPG[id].type===key.slice(2)))}})}
function retire(F,done){const c=C();F.squads.forEach(q=>{if(isUniqSq(q.k))c.elim.push('q:'+q.k)});F.ships.forEach(r=>r.up.forEach(id=>{if(uniqU(id))c.elim.push(id)}));F.bench.forEach(id=>{if(uniqU(id))c.elim.push(id)});
  const xp=Math.ceil((F.cmdr.xp+F.cmdr.spent)/2);const N=K.mkFleet(F.id,F.team,F.faction,F.name);N.cmdr.xp=xp;c.fleets[F.id]=N;K.save();
  U.build(F.id,()=>{K.save();rf2(N,done)})}
const rf2=(F,done)=>done();
/* ---------- 6. comprobar acto ---------- */
function actCheck(){const c=C();c.mg=null;
  if(c.mgPiv){c.mgPiv=false;c.ph='strategy';K.fleets(0).concat(K.fleets(1)).forEach(f=>delete f.rf);K.save();K.setMsg(K.getMsg()+'Empieza el acto '+c.act+'.');return U.hub()}
  K.fleets(0).concat(K.fleets(1)).forEach(f=>delete f.rf);
  const end=c.actCp[0]>=R.ACT_CP||c.actCp[1]>=R.ACT_CP;
  K.save();
  if(!end){c.turn++;c.ph='strategy';c.newPres=null;K.save();K.setMsg(K.getMsg()+'Fin de la fase de gestión. Empieza el turno '+c.turn+'.');return U.hub()}
  c.ph='pivot';K.save();K.setMsg(K.getMsg()+`<b>¡El acto ${c.act} termina!</b> Toca la batalla decisiva.`);U.hub()}
U.slotsOf=slotsOf;U.refitAll=refitAll;U.actCheck=actCheck;
})(globalThis);
