/* RITR — parte 7: batallas decisivas (pp. 23-27), batalla climática y final de la campaña */
(function(G){
'use strict';
const R=G.RITR,K=G.RITRC,U=G.RITRUI;const $=s=>document.querySelector(s);
const {esc,rnd,fleetVal,loc,stk,isUniqSq}=K;const {box,row,btn}=U;
const C=()=>K.C;
const PV={conquest:{n:'Conquest',t:'El bando asaltante monta una ofensiva contra una base enemiga. Si gana: sustituye la base por una tuya y gana 2 PC + bonus de la localización. Si gana el defensor: 1 PC y 1 ficha de astronautas expertos o astilleros.'},
 demo:{n:'Demonstration of Force',t:'El bando asaltante elige un área. Si gana: coloca presencia en hasta 2 localizaciones libres o con presencia enemiga del área y gana 2 PC + el bonus de cada una; recompensas en ellas. Si gana el defensor: 1 PC y 1 ficha de diplomáticos.'},
 evac:{n:'Evacuation',t:'(Solo si la diferencia de PC es ≥3.) El bando que la elige es el DEFENSOR, atrapado en una de sus bases: 7 rondas; las naves defensoras pueden huir a hiperespacio (rondas 3-7). Si gana el asaltante: base destruida, 1 PC, 1 recurso y 1 astronautas expertos. Si gana el defensor: reubica la base y gana 2 PC + bonus de la nueva localización.'}};
const stack=(t)=>K.fleets(t);
function pivot(){const c=C();
  const d=c.cp[0]-c.cp[1];let ch=c.cp[0]<c.cp[1]?0:c.cp[1]<c.cp[0]?1:null;
  if(ch===null){const a=K.controls(0),b=K.controls(1);ch=a<b?0:b<a?1:(c.side==='rebel'?1:0)}
  c.pv={ch,diff:Math.abs(d),climax:false};
  const behind=Math.abs(d)>=5&&c.cp[ch]<c.cp[1-ch];
  const opts=[];
  if(K.teamBases(1-ch).length)opts.push('conquest');opts.push('demo');
  if(Math.abs(d)>=3&&K.teamBases(ch).length)opts.push('evac');
  const go=(id,cl)=>{c.pv.id=id;c.pv.climax=!!cl;K.save();pivLoc()};
  if(ch===1){const id=rnd(opts);return go(id,behind&&Math.random()<0.5)}
  const o=box(`Batalla decisiva — acto ${c.act}`,`<div class="small">Tienes menos puntos de campaña: tú eliges la batalla decisiva.${behind?' Vas 5 o más puntos por detrás: puedes declararla <b>batalla climática</b> (quien gane gana además el bonus de la localización y la campaña termina).':''}</div>
  <div class="col" style="margin-top:8px">${opts.map(k=>`<div class="card"><b>${PV[k].n}</b><div class="small mut">${PV[k].t}</div><div class="row" style="margin-top:4px">${btn('pv_'+k,'Elegir','pri')}${behind?btn('pc_'+k,'Elegir como climática'):''}</div></div>`).join('')}</div>`);
  opts.forEach(k=>{$('#pv_'+k).onclick=()=>go(k,false);if($('#pc_'+k))$('#pc_'+k).onclick=()=>go(k,true)})}
function pivLoc(){const c=C(),p=c.pv,ch=p.ch;
  const fin=(l,area)=>{p.loc=l;p.area=area||null;p.at=p.id==='evac'?1-ch:ch;K.save();launch()};
  if(p.id==='conquest'){const bs=K.teamBases(1-ch);if(ch===1)return fin(rnd(bs));
    const o=box('Conquest — elige la base a asaltar',`<div class="col">${bs.map(n=>`<button class="b" data-l="${esc(n)}">${esc(n)} (bonus +${loc(n).b})</button>`).join('')}</div>`);return o.querySelectorAll('[data-l]').forEach(e=>e.onclick=()=>fin(e.dataset.l))}
  if(p.id==='evac'){const bs=K.teamBases(ch);if(ch===1)return fin(rnd(bs));
    const o=box('Evacuation — elige tu base asediada',`<div class="col">${bs.map(n=>`<button class="b" data-l="${esc(n)}">${esc(n)}</button>`).join('')}</div>`);return o.querySelectorAll('[data-l]').forEach(e=>e.onclick=()=>fin(e.dataset.l))}
  if(ch===1)return fin(null,1+Math.floor(Math.random()*5));
  const o=box('Demonstration of Force — elige un área',`<div class="row">${[1,2,3,4,5].map(a=>`<button class="b" data-a="${a}">Área ${['I','II','III','IV','V'][a-1]}</button>`).join('')}</div>`);o.querySelectorAll('[data-a]').forEach(e=>e.onclick=()=>fin(null,+e.dataset.a))}
const engTeam=t=>{const Fs=K.fleets(t);const ships=[],upg=[],sq=[];Fs.forEach(F=>{F.ships.forEach(r=>{ships.push(r.k);upg.push((r.up||[]).slice())});F.squads.forEach(q=>sq.push(q.k))});return {name:'Bando '+(t?'IA':'tuyo'),faction:Fs[0].faction,ships,squads:sq,upg}};
const mflag=Fs=>{let off=0;return Fs.map(F=>{const i=F.ships.findIndex(r=>r.k===F.flag);const r=i<0?-1:i+off;off+=F.ships.length;return r})};
function launch(){const c=C(),p=c.pv;if((p.climax||c.act>=3)&&!p.fu){p.fu=1;K.save();return U.finalUp(launch)}
  const H=K.fleets(0),A=K.fleets(1);
  const oid=p.id==='demo'?'independent_station':(p.id==='evac'?stk(p.loc).def:stk(p.loc).def);
  FLEETS.camp_h=engTeam(0);FLEETS.camp_a=engTeam(1);
  const camp={rit:1,piv:1,pv:p.id,pvDef:p.id==='evac'?1-p.at:null,evt:[0,0],bi:-1,fx:[{},{}],tk:[{destiny:0,spynet:0},{destiny:0,spynet:0}],loc:p.loc,
    rng:[H.map(F=>[F.ships.length,F.squads.length]),A.map(F=>[F.ships.length,F.squads.length])],
    scar:[H.flatMap(F=>F.ships.map(r=>r.scar|0)),A.flatMap(F=>F.ships.map(r=>r.scar|0))],sqScar:[H.flatMap(F=>F.squads.map(q=>q.scar|0)),A.flatMap(F=>F.squads.map(q=>q.scar|0))],
    vet:[H.flatMap(F=>F.ships.map(r=>r.vet|0)),A.flatMap(F=>F.ships.map(r=>r.vet|0))],sqVet:[H.flatMap(F=>F.squads.map(q=>q.vet|0)),A.flatMap(F=>F.squads.map(q=>q.vet|0))],
    ab:[H.flatMap(F=>F.cmdr.ab),A.flatMap(F=>F.cmdr.ab)],flag:[mflag(H),mflag(A)],abF:[H.map(F=>F.cmdr.ab.slice()),A.map(F=>F.cmdr.ab.slice())],shipFleet:[H.flatMap((F,fi)=>F.ships.map(()=>fi)),A.flatMap((F,fi)=>F.ships.map(()=>fi))],sqFleet:[H.flatMap((F,fi)=>F.squads.map(()=>fi)),A.flatMap((F,fi)=>F.squads.map(()=>fi))],nR:[0,0],nQ:[0,0],xr:[0,0]};
  const msg=`${PV[p.id].n}${p.loc?' en '+p.loc:' (área '+['I','II','III','IV','V'][p.area-1]+')'}: el bando ${p.at===0?'tuyo':'de la IA'} es el asaltante (iniciativa). Se juega con las dos flotas de cada bando juntas en mesa de 6'×3'.`;
  const o=box('Batalla decisiva',`<div class="small">${msg}</div><div class="small mut" style="margin-top:6px">Adaptación: las dos task forces de cada bando se combinan en un único ejército que controlas tú.</div><div class="row" style="margin-top:8px">${btn('pgo','▶ Jugar la batalla','pri')}</div>`);
  $('#pgo').onclick=()=>{U.bye();UIdebug.newGame({f0:'camp_h',f1:'camp_a',ai:c.lvl,n0:'Tu bando',n1:'Bando IA',seed:Date.now()%1e9,objPick:oid,initPick:p.at===0?0:1,table:'wide',camp});
    const S=UI.S;if(G.RITRBT&&G.RITRBT.afterNew)G.RITRBT.afterNew(S);UI.dirty=true;try{UIdebug.render()}catch(e){}}}
function settle(S){const c=C(),p=c.pv;const win=S.winner,sc=S.scores||[0,0];const wT=win===0?0:1;
  /* cicatrices, kills */
  const lost=[[],[]];
  [[0,K.fleets(0)],[1,K.fleets(1)]].forEach(([pl,Fs])=>{const ss=S.ships.filter(s=>s.owner===pl),qq=S.sqs.filter(q=>q.owner===pl);let si=0,qi=0;
    for(const F of Fs){F.vetEl=[];F.ships.forEach(r=>{const s=ss[si++];if(!s)return;if(s.destroyed&&!s.aside&&!s.retreat){r.scar=1;lost[pl].push(SHIPS[r.k].name)}else if((s.kills|0)>0&&!r.vet)F.vetEl.push({t:'s',r})});
      F.squads.forEach(q=>{const z=qq[qi++];if(!z)return;if(z.destroyed&&!z.aside&&!z.reserve&&!z.retreat){q.scar=1;lost[pl].push(SQUADS[q.k].name)}else if(!z.destroyed&&isUniqSq(q.k)&&(z.kills|0)>0&&!q.vet)F.vetEl.push({t:'q',r:q})});
      let xp=1;if(wT!==F.team)xp++;else xp+=Math.floor(Math.max(0,sc[pl]-sc[1-pl])/75);F.cmdr.xp+=xp}});
  K.fleets(1).forEach(F=>{(F.vetEl||[]).slice(0,1).forEach(e=>e.r.vet=1)});
  /* efectos (pp. 26-27) */
  const w=wT,as=p.at;let txt=`<b>Batalla decisiva: ${wT===0?'victoria':'derrota'}</b> (${sc[0]} – ${sc[1]}).<br>`;
  const addCp=(t,n)=>{c.cp[t]+=n;c.actCp[t]+=n};
  const rewLocs=[[],[]];const human=w===0;let climBonus=0; /* bonus de victoria de la batalla decisiva para la climática (p.23) */
  const pickTok=(opts,cb)=>{ /* el ganador elige 1 ficha entre las opciones (el jugador decide; la IA al azar) */
    const give=o=>{c.tok[w][o.k]=(c.tok[w][o.k]|0)+1;txt+=`${w===0?'Ganas':'La IA gana'} 1 ficha de ${o.n}.<br>`;cb()};
    if(!opts.length)return cb();if(opts.length===1||!human)return give(opts.length===1?opts[0]:rnd(opts));
    const o=box('Ficha estratégica',`<div class="small">Elige la ficha que ganas:</div><div class="col" style="margin-top:8px">${opts.map((x,i)=>`<button class="b pri" data-i="${i}">${esc(x.n)}</button>`).join('')}</div>`);
    o.querySelectorAll('[data-i]').forEach(e=>e.onclick=()=>give(opts[+e.dataset.i]))};
  const effects=cb=>{
    if(p.id==='conquest'){const l=loc(p.loc);
      if(w===as){c.map[p.loc]={t:w,k:'base',def:stk(p.loc).def};addCp(w,2+l.b);txt+=`La base de ${esc(p.loc)} cambia de manos: +${2+l.b} PC.<br>`;cb()}
      else{addCp(w,1);txt+='El defensor gana: +1 PC.<br>';pickTok([{k:'skilled',n:'astronautas expertos'},{k:'repair',n:'astilleros'}],cb)}}
    else if(p.id==='demo'){const eligA=R.LOCS.filter(l=>l.ar.includes(p.area)&&(!stk(l.n)||(stk(l.n).t!==as&&stk(l.n).k==='pres')));const top2=eligA.map(l=>l.b).sort((a,b)=>b-a).slice(0,2).reduce((a,b)=>a+b,0);const cand=R.LOCS.filter(l=>l.ar.includes(p.area)&&(!stk(l.n)||(stk(l.n).t!==w&&stk(l.n).k==='pres')));
      if(w===as){const place=pick=>{climBonus=pick.reduce((a,l)=>a+l.b,0);pick.forEach(l=>{c.map[l.n]={t:w,k:'pres'};addCp(w,l.b)});addCp(w,2);rewLocs[0]=pick.slice();rewLocs[1]=pick.slice();txt+=`Presencia en ${pick.map(l=>esc(l.n)).join(', ')||'—'}: +${2+pick.reduce((a,l)=>a+l.b,0)} PC.<br>`;cb()};
        if(!human||cand.length<=2)return place(cand.slice().sort((a,b)=>b.b-a.b).slice(0,2));
        const o=box('Demonstration of Force — coloca presencia',`<div class="small">Puedes colocar presencia en hasta 2 localizaciones libres o con presencia enemiga del área (2 PC + el bonus de cada una). Marca hasta 2:</div><div class="col" style="margin-top:8px">${cand.map((l,i)=>`<label class="small"><input type="checkbox" data-i="${i}"> ${esc(l.n)} (bonus +${l.b})</label>`).join('')}</div><div class="row" style="margin-top:8px">${btn('dpOk','Colocar','pri')}</div>`);
        $('#dpOk').onclick=()=>{const sel=[...o.querySelectorAll('[data-i]:checked')].map(x=>cand[+x.dataset.i]);if(sel.length>2)return;place(sel)}}
      else{climBonus=top2;addCp(w,1);txt+='El defensor gana: +1 PC.<br>';[0,1].forEach(t=>{rewLocs[t]=R.LOCS.filter(l=>l.ar.includes(p.area)&&stk(l.n)&&stk(l.n).t===t);if(!rewLocs[t].length)rewLocs[t]=K.teamBases(t).map(loc)}); /* FAQ 5.1.1 (erratas p.27): sin localización amiga en el área, cada jugador elige de cualquier base amiga */pickTok([{k:'diplomats',n:'diplomáticos'}],cb)}}
    else{
      if(w===as){c.map[p.loc]={t:w,k:'pres'};addCp(w,1);c.tok[w].resources=(c.tok[w].resources|0)+1;c.tok[w].skilled=(c.tok[w].skilled|0)+1;txt+='Base destruida: +1 PC, 1 recurso y 1 astronautas expertos.<br>';cb()}
      else{const free=R.LOCS.filter(l=>!stk(l.n)||(stk(l.n).t===w&&stk(l.n).k==='pres'));const def=stk(p.loc).def;
        const reloc=l=>{delete c.map[p.loc];c.map[l.n]={t:w,k:'base',def};addCp(w,2+l.b);txt+=`Base reubicada a ${esc(l.n)}: +${2+l.b} PC.<br>`;pickTok(l.ef.map(k=>({k,n:R.EFFN[k].toLowerCase()})),cb)};
        if(!human)return reloc(free.slice().sort((a,b)=>b.b-a.b)[0]);
        const o=box('Evacuation — reubica tu base',`<div class="small">Reubica la base a una localización libre o con tu presencia (2 PC + su bonus, y 1 ficha estratégica de esa localización):</div><div class="col" style="margin-top:8px;max-height:50vh;overflow:auto">${free.map((l,i)=>`<button class="b" data-i="${i}">${esc(l.n)} (+${l.b}${l.ef.length?' · '+l.ef.map(k=>R.EFFN[k]).join('/'):''})</button>`).join('')}</div>`);
        o.querySelectorAll('[data-i]').forEach(e=>e.onclick=()=>reloc(free[+e.dataset.i]))}}};
  const pivRew=cb=>{const q=[];[0,1].forEach(t=>K.fleets(t).forEach(F=>{if(rewLocs[t].length)q.push(F)}));
    const next=()=>{const F=q.shift();if(!F)return cb();const won=F.team===w;const opts=rewLocs[F.team].flatMap(l=>l.rw.map(r=>({l,r})));if(!opts.length)return next();
      const val=r=>won?r.w:r.l;
      if(F.team===1){const p0=opts.sort((a,b)=>val(b.r)-val(a.r))[0];U.aiShop(F,p0.r.t,val(p0.r),true,p0.r.ic);return next()}
      const o=box(`Recompensa de la batalla decisiva — ${esc(F.name)}`,`<div class="small">${won?'Ganasteis':'Perdisteis'}: elige un icono de recompensa (al ser objetivo de campaña se permiten cartas únicas).</div><div class="col" style="margin-top:8px">${opts.map((x,i)=>`<button class="b" data-i="${i}">${esc(x.l.n)}: ${x.r.t==='s'?'🛩 escuadrones':'🔧 mejoras'+(x.r.ic?' ('+(R.ICN[x.r.ic]||x.r.ic)+')':'')} hasta <b>${val(x.r)}</b> pts</button>`).join('')}${btn('rN','No elegir','pri')}</div>`);
      $('#rN').onclick=next;o.querySelectorAll('[data-i]').forEach(e=>e.onclick=()=>{const x=opts[+e.dataset.i];U.shop(F,x.r.t,val(x.r),true,next,`Compra — ${esc(F.name)}`,x.r.ic?(id=>R.icOk(x.r.ic,UPG[id].type)):null)})};
    next()};
  /* veteranos del jugador */
  const tail=()=>{const mine=K.fleets(0);const ask=()=>{const F=mine.find(f=>f.vetEl&&f.vetEl.length);if(!F)return after();
    const o=box('Veteranos — '+esc(F.name),`<div class="col">${F.vetEl.map((e,i)=>`<button class="b" data-i="${i}">${esc(e.t==='s'?SHIPS[F.ships[F.ships.indexOf(e.r)].k].name:SQUADS[e.r.k].name)}</button>`).join('')}${btn('vN','Ninguno','pri')}</div>`);
    o.querySelectorAll('[data-i]').forEach(x=>x.onclick=()=>{F.vetEl[+x.dataset.i].r.vet=1;F.vetEl=[];K.save();ask()});$('#vN').onclick=()=>{F.vetEl=[];ask()}};
  const after=()=>pivRew(after2);const after2=()=>{mine.forEach(f=>delete f.vetEl);K.fleets(1).forEach(f=>delete f.vetEl);
    const fin=p.climax||c.act>=3;c.pv.done=true;K.save();
    if(fin){c.ph='over';K.save();return ending()}
    c.act++;c.actCp=[0,0];c.turn++;c.ph='mgmt';c.mgPiv=true;c.battles=[];K.save();
    K.setMsg(K.getMsg()+'Tras la batalla decisiva se resuelven XP, veteranos y refit de nuevo; después empieza el acto '+c.act+'.<br>');U.hub()};
  ask()};
  effects(()=>{if(p.climax){const l=p.loc?loc(p.loc):null;const b=p.id==='demo'?climBonus:(l?l.b:0);addCp(w,b);txt+=`Batalla climática: +${b} PC extra para el ganador.<br>`}
    K.setMsg(K.getMsg()+txt+(lost[0].length?'Cicatrizados: '+lost[0].map(esc).join(', ')+'.<br>':''));tail()})}
function ending(){const c=C();const d=Math.abs(c.cp[0]-c.cp[1]);const w=c.cp[0]>c.cp[1]?0:c.cp[1]>c.cp[0]?1:null;
  const lvl=d<=1?'Punto muerto':d<=3?'Victoria menor':d<=5?'Victoria mayor':'Victoria aplastante';
  const o=box('🌌 Fin de la campaña',`${K.getMsg?(()=>{const m=K.getMsg();return m?`<div class="card">${m}</div>`:''})():''}<div style="font-size:18px;margin:10px 0"><b>${w===null||d<=1?'Punto muerto (stalemate)':(w===0?'¡Tu bando gana la campaña!':'El bando de la IA gana la campaña.')}</b></div>
  <div>Puntos de campaña: tú ${c.cp[0]} – ${c.cp[1]} IA (diferencia ${d}) → <b>${d<=1?'Stalemate (0-1)':d<=3?'Victoria menor (2-3)':'Victoria mayor (4 o más)'}</b>.</div>
  <div class="small mut" style="margin-top:8px">Stalemate: la guerra se decidirá en otro teatro. Menor: superioridad en el Borde. Mayor: el enemigo queda disperso del Borde Medio y Exterior.</div>
  <div class="row" style="margin-top:12px">${btn('eN','Nueva campaña','pri')}${btn('eX','Cerrar')}</div>`);
  $('#eN').onclick=()=>{K.C=null;localStorage.removeItem('armada_ritr');U.start()};$('#eX').onclick=U.bye}
U.pivot=pivot;U.ending=ending;G.RITRPV={settle};
})(globalThis);
