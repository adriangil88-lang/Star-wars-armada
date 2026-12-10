/* v248: repetición del turno rival (½× / ×1), cámara guiada durante el turno de la IA y deshacer acciones propias hasta la última tirada de azar.
   Todo se apoya en instantáneas EXACTAS del estado (incluida la posición del generador aleatorio: A.snap / A.unsnap). */
(function(G){'use strict';
const A=G.Armada,UI=G.UI,$=s=>document.querySelector(s);if(!A||!UI)return;
const ls=(k,d)=>{try{const v=localStorage.getItem(k);return v==null?d:v}catch(e){return d}},lset=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
const RPL={speed:+ls('armada_aispeed','1')||1,cam:ls('armada_aicam','1')==='1',stack:[],cur:null,last:null,inAI:false,_n:0,tgt:null};G.RPL=RPL;
const toast=t=>{try{G.UIx.toast(t,2600)}catch(e){}};
const D=()=>G.UIdebug;
/* ---------- ritmo de la IA ---------- */
RPL.gate=function(){if(RPL.speed>=1)return true;RPL._n++;return RPL._n%2===0};
/* ---------- grabación del turno del rival ---------- */
const isBusy=S=>!!(S.atk||S.ask);
RPL.beforeAI=function(S,p){RPL.inAI=true;RPL.stack.length=0;RPL.updBtns();if(!RPL.cur&&!UI.replaying)RPL.cur={frames:[{s:A.snap(S),evs:[]}],t:Date.now()}};
RPL.afterAI=function(){RPL.inAI=false};
RPL.humanTurn=function(S,p){ // el rival ha terminado su activación y le toca a una persona (sin decisión pendiente respecto a la IA)
  if(RPL.cur&&!isBusy(S)){if(RPL.cur.frames.length>1)RPL.last=RPL.cur;RPL.cur=null;RPL.updBtns()}};
RPL.onEvents=function(evs){const S=UI.S;if(!S)return;
  if(RPL.cur&&!UI.replaying&&evs.length&&RPL.cur.frames.length<120)RPL.cur.frames.push({s:A.snap(S),evs:JSON.parse(JSON.stringify(evs))});
  /* cámara guiada: enfoca la última acción de la IA */
  if(!RPL.cam||(!RPL.inAI&&!UI.replaying))return;
  let f=null;for(const e of evs){if(e.who==null||!S.players[e.who]||!S.players[e.who].ai)continue;
    const g=id=>id!=null?A.byId(S,id):null;
    if(e.kind==='activate'){UI.touched=0;const o=g(e.id);if(o)f={x:o.x,y:o.y,span:420}}
    else if(e.kind==='move'&&e.to){const o=g(e.id);const to=e.to;f={x:(to.x!=null?to.x:to[0]),y:(to.y!=null?to.y:to[1]),span:520};if(o&&e.from){const fx=e.from.x!=null?e.from.x:e.from[0],fy=e.from.y!=null?e.from.y:e.from[1];f={x:(f.x+fx)/2,y:(f.y+fy)/2,span:Math.hypot(f.x-fx,f.y-fy)+420}}}
    else if((e.kind==='attack'||e.kind==='damage')&&(e.att||e.tgt)){const a=g(e.att),t=g(e.tgt);if(a&&t)f={x:(a.x+t.x)/2,y:(a.y+t.y)/2,span:Math.hypot(a.x-t.x,a.y-t.y)+380};else if(t)f={x:t.x,y:t.y,span:420}}}
  if(f)RPL.aim(f)};
RPL.aim=function(f){RPL.tgt=f;if(!RPL.raf)RPL.raf=requestAnimationFrame(RPL.loop)};
RPL.loop=function(ts){RPL.raf=0;const f=RPL.tgt;if(!f)return;const dt=Math.min(60,ts-(RPL._ts||ts));RPL._ts=ts;
  const r=1-Math.exp(-dt/(380/RPL.speed));let more=false;
  if(UI.m3d&&G.V3){const d=Math.max(700,Math.min(1700,f.span*1.7+300));V3.foc=[f.x-MM.W/2,f.y-MM.H/2];V3.dist+= (d-V3.dist)*r;V3.dirty=true;more=Math.abs(d-V3.dist)>8||!!V3.foc}
  else if(!UI.touched){const [W,H]=D().dim();const fk=UI.rot?Math.min(W/(MM.H+50),H/(MM.W+50)):Math.min(W/(MM.W+50),H/(MM.H+50));
    const k=Math.max(fk*1.15,Math.min(2.4,Math.min(W,H)/(f.span+120)));const v=UI.v;
    v.cx+=(f.x-v.cx)*r;v.cy+=(f.y-v.cy)*r;v.k+=(k-v.k)*r;UI.dirty=true;more=Math.hypot(f.x-v.cx,f.y-v.cy)>2||Math.abs(k-v.k)>0.01}
  if(more)RPL.raf=requestAnimationFrame(RPL.loop);else RPL._ts=0};
/* ---------- repetición ---------- */
RPL.play=function(sp){const L=RPL.last;if(UI.replaying)return;
  if(!L||L.frames.length<2){toast('Aún no hay una jugada del rival que repetir');return}
  if(RPL.cur&&RPL.cur.frames.length>1&&UI.S&&isBusy(UI.S)){toast('Espera a que termine la jugada en curso');return}
  const save={S:UI.S,ghosts:UI.ghosts,fx:UI.fx,rival:UI.rival,paused:UI.paused,v:{...UI.v},sel:UI.sel,touched:UI.touched};
  UI.replaying={sp,i:-1,save};UI.paused=true;UI.ghosts={};UI.fx=[];UI.rival=[];UI.sel=null;UI.touched=0;bar(true);RPL.step()};
RPL.step=function(){const R=UI.replaying;if(!R)return;const L=RPL.last;R.i++;
  if(R.i>=L.frames.length){return setTimeout(RPL.stop,900/R.sp)}
  const f=L.frames[R.i];UI.S=A.unsnap(f.s);UI.S.events=JSON.parse(JSON.stringify(f.evs));
  try{D().consumeEvents()}catch(e){console.error(e)}UI.dirty=true;try{D().render()}catch(e){}
  bar(true);R.h=setTimeout(RPL.step,(R.i===0?700:650)/R.sp)};
RPL.stop=function(){const R=UI.replaying;if(!R)return;clearTimeout(R.h);const s=R.save;UI.replaying=null;
  UI.S=s.S;UI.ghosts=s.ghosts;UI.fx=s.fx;UI.rival=s.rival;UI.paused=s.paused;UI.sel=s.sel;UI.touched=1;Object.assign(UI.v,s.v);RPL.tgt=null;
  try{A.setWideFrom&&A.setWideFrom(UI.S)}catch(e){}
  if(UI.S){try{MM.setWide(!!UI.S.wide);if(UI.S.short)MM.setShort(true)}catch(e){}}
  bar(false);UI.dirty=true;try{D().render()}catch(e){}};
function bar(on){let b=$('#rplBar');if(!on){if(b)b.remove();return}
  const R=UI.replaying;const L=RPL.last;if(!b){b=document.createElement('div');b.id='rplBar';document.body.appendChild(b)}
  b.innerHTML=`<span>⏪ Repetición del turno rival · ${R.sp===1?'×1':'×½'} · ${Math.max(0,R.i)+1}/${L.frames.length}</span><button class="b sm" data-r="sp">${R.sp===1?'Pasar a ×½':'Pasar a ×1'}</button><button class="b sm warn" data-r="x">⏹ Salir</button>`;
  b.onclick=e=>{const t=e.target.closest('[data-r]');if(!t)return;if(t.dataset.r==='x')RPL.stop();else{R.sp=R.sp===1?0.5:1;bar(true)}}}
/* ---------- deshacer ---------- */
const MUT=['activate','maneuver','endActivation','sqActivate','sqActivateCmd','sqMove','sqEnd','sqPass','answer','atkAction','skipAttacks','passTurn','cmdSquadron','endCmdSq','sqPhaseEnd','endAttackStep','repair','repairSpend','deployShip','deploySq','dialToToken','setDials','finishDamage','startAttack','startAttackPhase','chooseObjective'];
let depth=0;
const net=()=>!!(G.UX&&G.UX.net&&G.UX.net.on);
function key(S){return [S.phase,S.round,S.turn,S.cmdDone&&S.cmdDone.join()].join('|')}
function actorHuman(S){try{const p=G.UIdebug&&me(S);return p!=null&&S.players[p]&&!S.players[p].ai}catch(e){return false}}
function me(S){if(S.ask)return S.ask.p;if(S.atk){const a=S.atk;const o=A.byId(S,a.step==='def'?a.tgt:a.att);if(o)return o.owner}return S.turn}
for(const fn of MUT){const o=A[fn];if(typeof o!=='function')continue;
  A[fn]=function(S,...a){
    if(depth>0||S!==UI.S||RPL.inAI||UI.replaying||net()||!S||S.phase==='over')return o.call(this,S,...a);
    const pre=A.snap(S),pos=A.rngPos(S),nlog=S.log.length,k0=key(S),who=me(S);if(RPL.stackKey!==k0){RPL.stack.length=0;RPL.blocked=false}
    depth++;let r;try{r=o.call(this,S,...a)}finally{depth--}
    if(r&&r.err)return r;
    if(S.players[who]&&S.players[who].ai)return r;
    if(A.rngPos(S)!==pos){ // intervino el azar: lo anterior ya no se puede deshacer (el rival podría obtener otro resultado)
      if(RPL.stack.length){RPL.blocked=true}RPL.stack.length=0}
    else{const txt=S.log.slice(nlog).map(l=>l.text).filter(Boolean).slice(-1)[0]||fn;
      RPL.stack.push({snap:pre,txt,fn,who,k:k0,round:S.round,phase:S.phase});if(RPL.stack.length>40)RPL.stack.shift()}
    RPL.stackKey=key(S);RPL.updBtns();return r}}
RPL.undoTo=function(i){const e=RPL.stack[i];if(!e)return;if(net()||UI.replaying)return;const S=A.unsnap(e.snap);RPL.stack.length=i;
  UI.S=S;UI.sel=null;UI.mode=null;UI.atkZone=null;UI.man=null;UI.pickDie=null;UI.ghosts={};UI.fx=[];try{D().consumeEvents()}catch(x){}UI.dirty=true;
  try{const o=JSON.parse(e.snap);delete o.__rng;localStorage.setItem('armada_save',JSON.stringify({S:o,cfg:UI.cfg}))}catch(x){}
  try{D().render()}catch(x){}RPL.updBtns();toast('Deshecho: '+e.txt.slice(0,60))};
RPL.undoMenu=function(){closeMenus();const st=RPL.stack;
  if(!st.length){toast(RPL.blocked?'No se puede deshacer más atrás: hubo una tirada de azar (el resultado del rival podría cambiar)':'Nada que deshacer en este turno');return}
  const m=pop('undo');m.innerHTML=`<b>Deshacer acciones de tu turno</b><div class="mut small">Elige hasta qué punto volver. ${RPL.blocked?'No se puede ir más atrás de la última tirada de azar.':''}</div>`+
   st.map((e,i)=>({e,i})).reverse().map(({e,i})=>`<button class="b sm" data-i="${i}">↶ Antes de: ${e.txt.replace(/[<>&]/g,'').slice(0,70)}</button>`).join('');
  m.onclick=ev=>{const b=ev.target.closest('[data-i]');if(!b)return;closeMenus();RPL.undoTo(+b.dataset.i)}};
/* ---------- botones y menús ---------- */
function closeMenus(){document.querySelectorAll('.rplMenu').forEach(x=>x.remove())}
function pop(id){const m=document.createElement('div');m.className='rplMenu';m.id='rm_'+id;document.body.appendChild(m);setTimeout(()=>{const f=ev=>{if(!m.contains(ev.target)){m.remove();document.removeEventListener('pointerdown',f,true)}};document.addEventListener('pointerdown',f,true)},0);return m}
RPL.replayMenu=function(){closeMenus();const m=pop('rpl');const ok=!!RPL.last&&RPL.last.frames.length>1;
  m.innerHTML=`<b>Repetir lo que hizo el rival</b><div class="mut small">${ok?'Su última jugada ('+(RPL.last.frames.length-1)+' pasos).':'Aún no hay jugada del rival grabada.'}</div><div class="row"><button class="b pri" data-s="0.5" ${ok?'':'disabled'}>⏪ ×½ (lento)</button><button class="b pri" data-s="1" ${ok?'':'disabled'}>▶ ×1 (normal)</button></div>`;
  m.onclick=ev=>{const b=ev.target.closest('[data-s]');if(!b)return;closeMenus();RPL.play(+b.dataset.s)}};
RPL.camMenu=function(){closeMenus();const m=pop('cam');const o=(v,l)=>`<button class="b ${((v==='off'&&!RPL.cam)||(RPL.cam&&String(RPL.speed)===String(v)))?'pri':''}" data-v="${v}">${l}</button>`;
  m.innerHTML=`<b>Cámara durante el turno de la IA</b><div class="mut small">La cámara te lleva a donde actúa la IA. La velocidad también marca el ritmo de sus jugadas.</div><div class="row">${o('off','Sin guía')}${o(0.5,'×½ lento')}${o(1,'×1 normal')}</div>`;
  m.onclick=ev=>{const b=ev.target.closest('[data-v]');if(!b)return;const v=b.dataset.v;if(v==='off'){RPL.cam=false}else{RPL.cam=true;RPL.speed=+v}lset('armada_aicam',RPL.cam?'1':'0');lset('armada_aispeed',String(RPL.speed));closeMenus();toast(RPL.cam?'Cámara de la IA: '+(RPL.speed===1?'×1':'×½'):'Cámara de la IA desactivada')}};
RPL.updBtns=function(){const u=$('#zUndo'),r=$('#zRpl');if(u){u.style.opacity=RPL.stack.length?1:.4;u.title='Deshacer ('+RPL.stack.length+')'}if(r)r.style.opacity=RPL.last?1:.4};
function init(){const z=$('#zoomBtns');if(!z||$('#zUndo'))return;
  const mk=(id,t,ti,f)=>{const b=document.createElement('button');b.id=id;b.textContent=t;b.title=ti;b.onclick=f;z.appendChild(b)};
  mk('zUndo','↶','Deshacer acciones de tu turno',()=>RPL.undoMenu());mk('zRpl','⏪','Repetir el turno del rival',()=>RPL.replayMenu());mk('zAiCam','🎯','Cámara de la IA',()=>RPL.camMenu());RPL.updBtns()}
RPL.reset=function(){RPL.stack.length=0;RPL.cur=null;RPL.last=null;RPL.blocked=false;RPL.updBtns()};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
setTimeout(init,500);
})(window);
