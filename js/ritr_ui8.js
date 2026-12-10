/* RITR — parte 8: mejoras de la batalla decisiva final (pp. 25-26): Command Ship Upgrade (nave enorme / naves grandes) y Prototype Recovery */
(function(G){
'use strict';
const R=G.RITR,K=G.RITRC,U=G.RITRUI;const $=s=>document.querySelector(s);
const {esc,rnd,isUniqSq}=K;const {box,btn}=U;const C=()=>K.C;
const SH=G.SHIPS,SQ=G.SQUADS;
const upv=r=>(r.up||[]).reduce((a,id)=>a+((G.UPG[id]&&G.UPG[id].pts)||0),0);
const sv=r=>SH[r.k].pts+upv(r),qv=q=>SQ[q.k].pts;
const tk=t=>C().tok[t];
const can=(t,rep,res)=>(tk(t).repair|0)>=rep&&(tk(t).resources|0)>=res;
const spend=(t,rep,res)=>{tk(t).repair-=rep;tk(t).resources-=res};
const sizeOf=(fac,size)=>Object.keys(SH).filter(k=>SH[k].faction===fac&&SH[k].size===size&&!SH[k].unique_x);
const names=(Fs,pick)=>Fs.map(F=>F.name).join(' / ');
/* sustituye en F los elementos marcados (ships idx[], squads idx[]) por una nave */
const SLOT=G.SLOT||globalThis.SLOT,UPG=G.UPG;
const upp=id=>(UPG[id]&&UPG[id].pts)||0;
/* ups: [{i:índice de nave o -1 si está en el banco, id}] = cartas de mejora que el jugador retira. Las no retiradas se quedan y se equipan a la nave nueva si pueden */
function replace(F,si,qi,k,ups){ups=ups||[];const rs=si.map(i=>F.ships[i]);const flagGone=rs.some(r=>r.k===F.flag);
  const gone=(r,id,j)=>ups.some(u=>u.id===id&&u.i===F.ships.indexOf(r)&&u.j===j);
  rs.forEach(r=>r.up.forEach((id,j)=>{if(UPG[id].type==='title')return;if(!ups.some(u=>u.i===F.ships.indexOf(r)&&u.j===j))F.bench.push(id)}));
  /* quitar cartas retiradas de naves que se quedan y del banco */
  ups.filter(u=>u.i>=0&&!si.includes(u.i)).sort((a,b)=>b.j-a.j).forEach(u=>F.ships[u.i].up.splice(u.j,1));
  ups.filter(u=>u.i<0).sort((a,b)=>b.j-a.j).forEach(u=>F.bench.splice(u.j,1));
  F.ships=F.ships.filter((r,i)=>!si.includes(i));F.squads=F.squads.filter((q,i)=>!qi.includes(i));
  const nr={k,up:[],scar:0,vet:0};F.ships.push(nr);if(flagGone)F.flag=k;
  const sl=U.slotsOf?U.slotsOf(F,nr):SLOT.slots(k,[]);
  for(let g=0,n=F.bench.length;g<n;g++){const id=F.bench.shift();const t=UPG[id].type;
    const cnt=sl.filter(x=>x.type===t).length,same=nr.up.filter(x=>UPG[x].type===t).length;
    if(cnt>same&&(!SLOT.ok||SLOT.ok(id,k,SH[k].size,F.flag===k))&&!nr.up.includes(id))nr.up.push(id);else F.bench.push(id)}}
const valOf=(F,si,qi,ups)=>si.reduce((a,i)=>a+SH[F.ships[i].k].pts,0)+qi.reduce((a,i)=>a+qv(F.squads[i]),0)+(ups||[]).reduce((a,u)=>a+upp(u.id),0);
/* IA */
function aiCmd(t){const Fs=K.fleets(t);const fac=Fs[0].faction;let done=false;
  for(const size of ['huge','large']){if(done)break;const cost=size==='huge'?[1,2]:[1,1];if(!can(t,...cost))continue;
    const cands=sizeOf(fac,size);if(!cands.length)continue;const mp=Math.min(...cands.map(k=>SH[k].pts));
    for(const F of Fs){const its=F.ships.map((r,i)=>({s:1,i,v:SH[r.k].pts})).concat(F.squads.map((q,i)=>({s:0,i,v:qv(q)}))).sort((a,b)=>a.v-b.v);
      let acc=[],v=0;for(const it of its){if(F.ships.length-acc.filter(x=>x.s).length<=1&&it.s)continue;acc.push(it);v+=it.v;if(v>=mp)break}
      if(v<mp)continue;const ok=cands.filter(k=>SH[k].pts<=v).sort((a,b)=>SH[b].pts-SH[a].pts)[0];if(!ok)continue;
      replace(F,acc.filter(x=>x.s).map(x=>x.i),acc.filter(x=>!x.s).map(x=>x.i),ok);spend(t,...cost);done=true;break}}}
function aiProto(t){if(!can(t,1,1))return;const cnt={};K.fleets(t).forEach(F=>F.squads.forEach(q=>{if(!K.isIrreg(q.k)&&!(q.vet))cnt[q.k]=(cnt[q.k]|0)+1}));
  const k=Object.keys(cnt).sort((a,b)=>cnt[b]-cnt[a])[0];if(!k)return;K.fleets(t).forEach(F=>F.squads.forEach(q=>{if(q.k===k)q.vet=1}));spend(t,1,1)}
/* humano */
function protoUI(t,cb){const types=[...new Set(K.fleets(t).flatMap(F=>F.squads.filter(q=>!K.isIrreg(q.k)).map(q=>q.k)))];
  if(!can(t,1,1)||!types.length)return cb();
  const o=box('Prototype Recovery',`<div class="small">Gasta 1 ficha de astilleros y 1 de recursos: todos los escuadrones de un tipo (no irregular) ganan una ficha de veterano.</div><div class="col" style="margin-top:8px">${types.map((k,i)=>`<button class="b" data-i="${i}">${esc(SQ[k].name)}</button>`).join('')}${btn('pNo','No usar','pri')}</div>`);
  o.querySelectorAll('[data-i]').forEach(e=>e.onclick=()=>{const k=types[+e.dataset.i];K.fleets(t).forEach(F=>F.squads.forEach(q=>{if(q.k===k)q.vet=1}));spend(t,1,1);K.save();cb()});$('#pNo').onclick=cb}
function cmdUI(t,cb){const Fs=K.fleets(t),fac=Fs[0].faction;
  const kinds=[['huge','Nave enorme',[1,2],1],['large','Naves grandes (hasta 2 jugadores)',[1,1],2]].filter(x=>sizeOf(fac,x[0]).length&&can(t,...x[2]));
  if(!kinds.length)return cb();
  const o=box('Command Ship Upgrade',`<div class="small">Sustituye parte de tus fuerzas por una nave enorme o grandes (valor ≤ lo retirado; +45 pts si gastas 1 ficha de aliado). Los títulos y veteranos de lo retirado se pierden; las cartas de mejora que no retires se equipan a la nave nueva si caben. Solo puedes resolver UNA de las dos opciones.</div><div class="col" style="margin-top:8px">${kinds.map((x,i)=>`<button class="b" data-i="${i}">${x[1]} (astilleros ${x[2][0]}, recursos ${x[2][1]})</button>`).join('')}${btn('cNo','No usar','pri')}</div>`);
  $('#cNo').onclick=cb;
  o.querySelectorAll('[data-i]').forEach(e=>e.onclick=()=>{const kd=kinds[+e.dataset.i];spend(t,...kd[2]);K.save();let left=kd[3];
    const next=()=>{if(left<=0)return cb();left--;const avail=Fs.filter(F=>!F.cuDone);if(!avail.length)return cb();pickFleet(avail)};
    const pickFleet=avail=>{const b=box('Elige la flota que cambia',`<div class="col">${avail.map((F,i)=>`<button class="b" data-f="${i}">${esc(F.name)}</button>`).join('')}${btn('fNo','Terminar','pri')}</div>`);
      $('#fNo').onclick=cb;b.querySelectorAll('[data-f]').forEach(x=>x.onclick=()=>{const F=avail[+x.dataset.f];F.cuDone=1;pickItems(F)})};
    const pickItems=F=>{const ulist=[];F.ships.forEach((r,i)=>r.up.forEach((id,j)=>{if(UPG[id].type!=='title')ulist.push({i,j,id})}));F.bench.forEach((id,j)=>ulist.push({i:-1,j,id}));
      const items=F.ships.map((r,i)=>`<label class="row"><input type="checkbox" data-s="${i}"> ${esc(SH[r.k].name)} (${SH[r.k].pts})</label>`).concat(F.squads.map((q,i)=>`<label class="row"><input type="checkbox" data-q="${i}"> ${esc(SQ[q.k].name)} (${qv(q)})</label>`)).concat(ulist.map((u,n)=>`<label class="row"><input type="checkbox" data-u="${n}"> Carta: ${esc(UPG[u.id].name)} (${upp(u.id)})${u.i>=0?' — en '+esc(SH[F.ships[u.i].k].name):' — sin equipar'}</label>`)).join('');
      const b=box('Retira fuerzas de '+esc(F.name),`<div class="small mut">Los títulos y veteranos de lo retirado se pierden. Las cartas que no retires se equipan a la nave nueva si caben.</div><div class="col">${items}<label class="row"><input type="checkbox" id="ally" ${(tk(t).ally|0)>0?'':'disabled'}> Gastar 1 ficha de aliado (+45 pts)</label><div id="cv" class="small mut"></div>${btn('cOk','Elegir nave','pri')} ${btn('cSk','Saltar')}</div>`);
      const sel=()=>({si:[...b.querySelectorAll('[data-s]:checked')].map(x=>+x.dataset.s),qi:[...b.querySelectorAll('[data-q]:checked')].map(x=>+x.dataset.q),ups:[...b.querySelectorAll('[data-u]:checked')].map(x=>ulist[+x.dataset.u])});
      const val=()=>{const s=sel();return valOf(F,s.si,s.qi,s.ups)+($('#ally').checked?45:0)};
      b.addEventListener('change',()=>{$('#cv').textContent='Valor disponible: '+val()});
      $('#cSk').onclick=next;
      $('#cOk').onclick=()=>{const s=sel();if(F.ships.length-s.si.length<0)return;const useAlly=$('#ally').checked,v=val();const c2=sizeOf(fac,kd[0]).filter(k=>SH[k].pts<=v);if(!c2.length){$('#cv').textContent='Ninguna nave '+kd[0]+' cabe en '+v+' pts';return}
        const b2=box('Nueva nave',`<div class="col">${c2.map((k,i)=>`<button class="b" data-k="${i}">${esc(SH[k].name)} (${SH[k].pts})</button>`).join('')}${btn('kNo','Cancelar')}</div>`);
        $('#kNo').onclick=next;b2.querySelectorAll('[data-k]').forEach(z=>z.onclick=()=>{replace(F,s.si,s.qi,c2[+z.dataset.k],s.ups);if(useAlly)tk(t).ally=(tk(t).ally|0)-1;K.save();next()})}};
    next()})}
U.protoUI=protoUI;U.aiProto=aiProto;
U.finalUp=function(cb){const c=C();
  K.fleets(1).length&&aiCmd(1);
  K.save();
  cmdUI(0,()=>{K.save();cb()})};
G.RITRUI8=1;
})(window);
