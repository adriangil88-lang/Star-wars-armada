/* RITR — parte 2: colocación inicial de bases, panel de campaña (mapa) y fase de estrategia */
(function(G){
'use strict';
const R=G.RITR,K=G.RITRC,U=G.RITRUI;const $=s=>document.querySelector(s);
const {esc,rnd,fleetVal,loc,stk,box,row,btn}=Object.assign({},K,U);
const C=()=>K.C;
const sideName=t=>t===0?'Tú':'IA';
const stickTxt=(n,t)=>{const s=stk(n);if(!s)return '<span class="mut">libre</span>';return `<b style="color:${s.t===0?'#7cffc4':'#ff8a8a'}">${s.k==='base'?'▣ Base':'● Presencia'} ${s.t===0?'tuya':'IA'}</b>`};
const objName=id=>R.OBJN(id);
const rewTxt=l=>l.rw.map(r=>`${r.t==='s'?'🛩 escuadrones':'🔧 mejoras'+(r.ic?' ('+(R.ICN[r.ic]||r.ic)+')':'')} ${r.w}/${r.l}`).join(' · ');
const effTxt=l=>l.ef.map(e=>R.EFFN[e]).join(', ')||'—';
function mapHtml(sel){return [1,2,3,4,5].map(a=>`<div class="card" style="margin-bottom:6px"><b>Área ${['I','II','III','IV','V'][a-1]}</b> <span class="small mut">· bases ${['tu','IA'].map((n,t)=>R.LOCS.some(l=>l.ar.includes(a)&&stk(l.n)&&stk(l.n).t===t&&stk(l.n).k==='base')?n+' ✔':'').filter(Boolean).join(' / ')||'ninguna'}</span>
  ${R.LOCS.filter(l=>l.ar.includes(a)).map(l=>`<div class="small" style="${sel?'cursor:pointer;':''}padding:2px 0" ${sel?`data-l="${esc(l.n)}"`:''}>${l.ar.length>1?'⇄ ':''}<b>${esc(l.n)}</b> · ${stickTxt(l.n)} · bonus +${l.b} · ${effTxt(l)}</div>`).join('')}</div>`).join('')}

/* ---------- colocación de bases ---------- */
function place(){const c=C(),pl=c.pl;if(!pl)return hub();
  const order=['empire','rebel','empire','rebel'];const n=pl.n;if(n>=4){delete c.pl;c.ph='strategy';K.save();return hub()}
  const fac=order[n];const team=c.side===fac?0:1;
  const ok=l=>!stk(l.n)&&l.ar.length===1&&!R.SUBAREA.includes(l.n);
  if(team===1){ // IA: elige un área aún sin su base y una localización con buenas recompensas
    const mine=K.teamBases(1).map(x=>loc(x).ar[0]);const cand=R.LOCS.filter(ok);
    const sc=l=>(mine.includes(l.ar[0])?-6:0)+l.rw.reduce((a,r)=>a+r.w,0)/5+l.b*2+l.ef.length*1.5+Math.random()*3;
    const l=cand.sort((a,b)=>sc(b)-sc(a))[0];c.map[l.n]={t:1,k:'base',def:rnd(R.BASEDEF)};pl.n++;K.save();return place()}
  const o=box(`Colocar base inicial (${n+1}/4)`,`<div class="small mut">Pegatinas de base: primero el Imperio, luego los Rebeldes, alternando; una por localización, sin localizaciones frontera ni de subáreas (Mandalore, Concord Dawn, Nal Hutta, Nar Shaddaa). Elige también el objetivo de «Base Defense» de esa base (p.11).</div>
  <div class="small" style="margin:6px 0">Tus bases: ${K.teamBases(0).map(esc).join(', ')||'—'} · IA: ${K.teamBases(1).map(esc).join(', ')||'—'}</div>
  <div class="small mut">Pulsa una localización libre para colocar tu base:</div>${U.mapSvg()}`);
  U.mapBind(o,{label:'Colocar base en',onPick:nm=>{const l=loc(nm);if(!ok(l)){return}
    const o2=box('Defensa de la base: '+esc(l.n),`<div class="row" style="flex-wrap:wrap">${R.BASEDEF.map(id=>`<div class="fleetcard" data-d="${id}" style="padding:4px;text-align:center;max-width:140px"><img src="${OBJ.defs[id].img}" style="width:100%;border-radius:6px"><div class="small"><b>${esc(objName(id))}</b></div></div>`).join('')}</div>`);
    o2.querySelectorAll('[data-d]').forEach(x=>x.onclick=()=>{c.map[l.n]={t:0,k:'base',def:x.dataset.d};pl.n++;K.save();place()})}})}
U.place=place;

/* ---------- panel de campaña ---------- */
function hub(){const c=C();if(!c)return U.start();
  const tk=t=>Object.entries(c.tok[t]).filter(x=>x[1]>0).map(([e,n])=>`${R.EFFN[e]}×${n}`).join(', ')||'—';
  const fl=f=>`<div class="card" style="margin-bottom:6px"><b>${esc(f.name)}</b> · ${esc(f.cmdr.name)} <span class="small mut">(XP ${f.cmdr.xp}, hab: ${f.cmdr.ab.map(a=>R.ABD[a].n).join(', ')||'—'})</span> ${f.cond?`<span style="color:#e88">[${R.COND[f.cond].n}]</span>`:''}<div class="small">${fleetVal(f)} pts · ${f.ships.map(r=>esc(SHIPS[r.k].name)+(r.scar?' ✦':'')+(r.vet?' ★':'')).join(', ')} · ${f.squads.length} escuadrones${f.squads.some(q=>q.scar)?' ('+f.squads.filter(q=>q.scar).length+' ✦)':''}${f.squads.some(q=>q.vet)?' ('+f.squads.filter(q=>q.vet).length+' ★)':''}</div></div>`;
  const ph={strategy:'Fase de estrategia',battle:'Fase de batalla',mgmt:'Fase de gestión',pivot:'Batalla decisiva'}[c.ph]||c.ph;
  const o=box(`🌌 Rebellion in the Rim — acto ${c.act}, turno ${c.turn}`,`
  ${K.getMsg?(()=>{const m=K.getMsg();return m?`<div class="card" style="margin-bottom:8px">${m}</div>`:''})():''}
  <div class="row"><b>Puntos de campaña:</b> tú ${c.cp[0]} – ${c.cp[1]} IA · <b>este acto:</b> ${c.actCp[0]} – ${c.actCp[1]} (el acto termina con ${R.ACT_CP})</div>
  <div class="small">Bases ${K.teamBases(0).length}/${K.maxBases()} (tú) · ${K.teamBases(1).length}/${K.maxBases()} (IA) · Tus fichas: ${tk(0)}</div>
  <h3>Fase actual: ${ph}</h3><div class="row">${c.ph==='strategy'?btn('hStr','▶ Fase de estrategia','pri'):''}${c.ph==='battle'?btn('hBat','▶ Fase de batalla','pri'):''}${c.ph==='mgmt'?btn('hMg','▶ Fase de gestión','pri'):''}${c.ph==='pivot'?btn('hPv','▶ Batalla decisiva','pri'):''}${btn('hMap','Mapa')}${btn('hRos','Rosters (IA incluida)')}</div>
  <h3>Tus flotas</h3>${K.fleets(0).map(fl).join('')}
  <h3>Flotas de la IA</h3><div class="small mut">(Los rosters son públicos al inicio de la fase de estrategia, p. FAQ.)</div>${K.fleets(1).map(fl).join('')}
  <div class="row" style="margin-top:12px">${btn('hX','Cerrar')}${btn('hNew','Abandonar campaña')}</div>`);
  $('#hX').onclick=U.bye;$('#hNew').onclick=()=>{if(confirm('¿Abandonar la campaña?')){K.C=null;localStorage.removeItem('armada_ritr');U.start()}};
  $('#hMap').onclick=()=>{const o2=box('Mapa del Borde Exterior',U.mapSvg()+mapHtml(false)+`<div class="row">${btn('mB','Volver')}</div>`);U.mapBind(o2,{});$('#mB').onclick=hub};
  $('#hRos').onclick=hub;
  if($('#hStr'))$('#hStr').onclick=()=>U.strategy();if($('#hBat'))$('#hBat').onclick=()=>U.battles();if($('#hMg'))$('#hMg').onclick=()=>U.mgmt();if($('#hPv'))$('#hPv').onclick=()=>U.pivot()}
U.hub=hub;U.mapHtml=mapHtml;U.rewTxt=rewTxt;U.effTxt=effTxt;
})(globalThis);
