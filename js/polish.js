/* v250 — pulido: sonido sintetizado, háptica configurable, animación de dados, barra «qué hago ahora»,
   cámara en tus ataques, daltonismo, calidad gráfica, táctil grande / mano izquierda, estadísticas y logros, «sorpréndeme». */
(function(G){
'use strict';
const $=s=>document.querySelector(s);
const ls=k=>{try{return localStorage.getItem(k)}catch(e){return null}},lw=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
const P=G.POL={};
const DEF={snd:1,vol:.55,hap:1,anim:'normal',cb:0,q:'auto',big:0,hand:'r',cam:1,hint:1};
try{P.o=Object.assign({},DEF,JSON.parse(ls('armada_opt')||'{}'))}catch(e){P.o=Object.assign({},DEF)}
P.save=()=>lw('armada_opt',JSON.stringify(P.o));
P.apply=function(){const o=P.o,b=document.body;b.classList.toggle('cb',!!o.cb);b.classList.toggle('big',!!o.big);b.classList.toggle('lefty',o.hand==='l');
  b.classList.toggle('noanim',o.anim==='off');b.classList.toggle('fastanim',o.anim==='fast');
  G.POLDPR=o.q==='low'?1:o.q==='high'?3:0;try{G.dispatchEvent(new Event('resize'))}catch(e){}
  const h=$('#hintBar');if(h)h.classList.toggle('hidden',!o.hint)};
/* ---------- háptica configurable ---------- */
const hap0=G.hap;G.hap=function(k){if(P.o.hap&&hap0)hap0(k)};
/* ---------- sonido (WebAudio, sin ficheros) ---------- */
function ac(){if(!P.ctx){try{P.ctx=new (G.AudioContext||G.webkitAudioContext)()}catch(e){}}return P.ctx}
document.addEventListener('pointerdown',()=>{const c=ac();if(c&&c.state==='suspended')c.resume()},{passive:true});
function env(g,t,a,d,v){g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0002,v),t+a);g.gain.exponentialRampToValueAtTime(0.0001,t+d)}
function tone(f0,f1,d,type,v,delay){const c=ac();if(!c||!P.o.snd)return;const t=c.currentTime+(delay||0),o=c.createOscillator(),g=c.createGain();
  o.type=type||'sine';o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+d);env(g,t,.008,d,(v||.3)*P.o.vol);o.connect(g).connect(c.destination);o.start(t);o.stop(t+d+.05)}
function noise(d,v,lp,delay){const c=ac();if(!c||!P.o.snd)return;const t=c.currentTime+(delay||0),n=Math.floor(c.sampleRate*d),b=c.createBuffer(1,n,c.sampleRate),a=b.getChannelData(0);
  for(let i=0;i<n;i++)a[i]=(Math.random()*2-1)*(1-i/n);const s=c.createBufferSource();s.buffer=b;const f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=lp||2000;
  const g=c.createGain();env(g,t,.005,d,(v||.3)*P.o.vol);s.connect(f).connect(g).connect(c.destination);s.start(t)}
const SFX={
 laser(){tone(1100,180,.2,'sawtooth',.22);tone(700,120,.22,'square',.08)},
 hit(n){noise(.22,.45,1400);tone(140,55,.3,'sine',.5)},
 boom(){noise(.9,.7,700);tone(80,28,.9,'sine',.7);noise(.5,.3,2500,.12)},
 dice(){for(let i=0;i<6;i++)noise(.03,.5,3000+Math.random()*2000,i*.05+Math.random()*.02)},
 cmd(){tone(660,880,.1,'triangle',.25)},
 move(){noise(.28,.12,500)},
 turn(){tone(520,520,.12,'triangle',.25);tone(780,780,.18,'triangle',.25,.13)},
 win(){[523,659,784,1047].forEach((f,i)=>tone(f,f,.28,'triangle',.3,i*.14))},
 lose(){[392,330,262,196].forEach((f,i)=>tone(f,f*.98,.34,'sawtooth',.18,i*.18))},
 ach(){[880,1175,1480].forEach((f,i)=>tone(f,f,.2,'sine',.3,i*.09))}
};
const last={};P.sfx=function(k,a){if(!P.o.snd||!SFX[k])return;const t=performance.now();if(last[k]&&t-last[k]<70)return;last[k]=t;try{SFX[k](a)}catch(e){}};
/* ---------- eventos del motor ---------- */
function onEvents(evs){const S=G.UI&&UI.S;if(!S)return;
  for(const e of evs){
    if(e.kind==='attack'&&e.att)P.sfx('laser');
    else if(e.kind==='damage')P.sfx('hit',e.total);
    else if(e.kind==='destroy')P.sfx('boom');
    else if(e.kind==='cmd')P.sfx('cmd');
    else if(e.kind==='move'&&e.from)P.sfx('move');
    else if(e.kind==='sys'&&/ronda/i.test(e.text||'')&&/comandos/.test(e.text||''))P.sfx('turn');
    /* cámara en tus ataques (la de la IA ya la gestiona replay.js) */
    if(P.o.cam&&(e.kind==='attack'||e.kind==='destroy')&&(e.att||e.tgt)&&e.who!=null&&S.players[e.who]&&!S.players[e.who].ai&&!UI.replaying&&G.RPL&&RPL.aim&&!UI.h3d){
      const a=A().byId(S,e.att),t=A().byId(S,e.tgt);if(a&&t){UI.touched=0;RPL.aim({x:(a.x+t.x)/2,y:(a.y+t.y)/2,span:Math.hypot(a.x-t.x,a.y-t.y)+380})}}}}
const A=()=>G.Armada||G.A;
function hookRPL(){if(!G.RPL||RPL.__pol)return false;RPL.__pol=1;const f=RPL.onEvents;RPL.onEvents=function(evs){try{onEvents(evs)}catch(e){}return f.apply(this,arguments)};return true}
/* ---------- animación de dados ---------- */
let prevDice=[];
const dieMO=new MutationObserver(()=>{const ds=[...document.querySelectorAll('#panel .die')];if(!ds.length){prevDice=[];return}
  const sig=ds.map(d=>d.className.replace(/\b(click|sel|roll)\b/g,'').trim()+':'+d.textContent);
  let changed=0;ds.forEach((d,i)=>{d.dataset.c=d.classList.contains('r')?'R':d.classList.contains('b')?'A':d.classList.contains('k')?'N':'';
    if(sig[i]!==prevDice[i]&&!d.dataset.rolled){d.dataset.rolled=1;changed++;if(P.o.anim!=='off'){d.classList.add('roll');d.style.animationDelay=(i*45)+'ms'}}});
  prevDice=sig;if(changed&&P.o.anim!=='off')P.sfx('dice')});
/* ---------- barra «qué hago ahora» ---------- */
function hintText(){const S=G.UI&&UI.S;if(!S)return '';if(S.phase==='over')return '🏁 Partida terminada';
  const H=UI.humans||[true,false];const p=S.ask?S.ask.p:S.turn;const ai=S.players&&S.players[p]&&S.players[p].ai&&!(UI.humans&&UI.humans[p]);
  if(UI.replaying)return '⏪ Repetición del turno rival';
  if(S.ask&&!ai)return '❓ '+(S.ask.title||'Decisión pendiente');
  if(ai)return '🤖 Turno de la IA — sigue la acción (🎯 cámara · ⏪ repetir)';
  const pl=S.players[p]?S.players[p].name:'';
  switch(S.phase){
   case 'setup':case 'obs':return '🪨 Coloca los obstáculos tocando el tablero';
   case 'objective':return '🎯 Elige el objetivo del rival';
   case 'deploy':return '🚀 '+pl+': toca tu zona de despliegue para colocar una nave';
   case 'command':return '🧭 '+pl+': pon un dial de comando por cada punto de valor de cada nave';
   case 'ship':
     if(S.atk){return S.atk.step==='def'?'🛡 Defensa: gasta fichas de defensa o pulsa continuar':'🎲 Modifica los dados (fichas y comandos) y resuelve'}
     if(S.act){const st=S.act.step;return st==='attack'?'💥 Elige zona de casco atacante y objetivo, o pasa a maniobrar':st==='done'?'✔ Termina la activación':'🚢 Maniobra: elige velocidad y articulaciones'}
     return '🚢 '+pl+': elige una nave sin activar';
   case 'squadron':return '✈ '+pl+': activa un escuadrón (mueve y/o ataca) o pasa';
   case 'status':return '🔄 Fase de estado';
  }return ''}
function mkHint(){if($('#hintBar'))return;const t=$('#top');if(!t)return;const h=document.createElement('div');h.id='hintBar';t.insertAdjacentElement('afterend',h);P.apply()}
setInterval(()=>{mkHint();const h=$('#hintBar');if(!h)return;const t=hintText();if(h.textContent!==t)h.textContent=t},400);
/* ---------- estadísticas y logros ---------- */
const ST0={games:0,wins:0,streak:0,bestStreak:0,lvl:{},fleet:{},kills:0,best:0,ach:{},hist:[]};
P.st=function(){try{return Object.assign({},ST0,JSON.parse(ls('armada_stats')||'{}'))}catch(e){return Object.assign({},ST0)}};
const ACH=[
 ['first','🥇 Primera victoria','Gana una partida contra la IA',r=>r.win&&r.ai],
 ['hard','🏆 Domador de la IA difícil','Gana a la IA difícil',r=>r.win&&r.ai==='hard'],
 ['clean','🛡 Sin bajas','Gana sin perder ninguna nave',r=>r.win&&r.lost===0],
 ['crush','💥 Aplastante','Gana por 150 puntos o más',r=>r.win&&r.margin>=150],
 ['blitz','⚡ Victoria relámpago','Gana en 4 rondas o menos',r=>r.win&&r.round<=4],
 ['hunter','🎯 Cazador','Destruye 5 naves enemigas en una partida',r=>r.killed>=5],
 ['streak3','🔥 Racha de 3','Tres victorias seguidas',(r,s)=>s.streak>=3],
 ['vet','🎖 Veterano','Juega 10 partidas',(r,s)=>s.games>=10]];
P.ACH=ACH;
function record(){const S=UI.S;if(!S||S.phase!=='over'||S.__rec||S.winner==null)return;S.__rec=1;
  const H=UI.humans||[true,false],me=H[0]?0:1,two=H[0]&&H[1],ai=two?null:(UI.cfg&&UI.cfg.ai)||null;
  const win=S.winner===me,lost=S.ships.filter(x=>x.owner===me&&x.destroyed).length,killed=S.ships.filter(x=>x.owner!==me&&x.destroyed).length;
  const margin=Math.abs((S.scores[0]||0)-(S.scores[1]||0));
  const st=P.st();st.games++;if(!two){if(win){st.wins++;st.streak++;st.bestStreak=Math.max(st.bestStreak,st.streak)}else st.streak=0;
    const k=ai||'medium';(st.lvl[k]=st.lvl[k]||[0,0])[1]++;if(win)st.lvl[k][0]++;
    const fn=(S.players[me]&&UI.cfg&&G.FLEETS&&FLEETS[UI.cfg['f'+me]]?FLEETS[UI.cfg['f'+me]].name:'Flota');(st.fleet[fn]=st.fleet[fn]||[0,0])[1]++;if(win)st.fleet[fn][0]++}
  st.kills+=killed;if(win)st.best=Math.max(st.best,margin);
  st.hist.unshift({t:Date.now(),win,two,ai,round:S.round,sc:S.scores.slice(),lost,killed});st.hist.length=Math.min(st.hist.length,30);
  const rec={win:win&&!two,ai,lost,killed,margin,round:S.round},got=[];if(!two)for(const [id,nm,ds,f] of ACH){if(!st.ach[id]&&f(rec,st)){st.ach[id]=Date.now();got.push(nm)}}
  lw('armada_stats',JSON.stringify(st));
  if(!two)P.sfx(win?'win':'lose');
  if(got.length)setTimeout(()=>{P.sfx('ach');const t=$('#toast');if(t){t.textContent='🏅 Logro: '+got.join(' · ');t.classList.add('on');setTimeout(()=>t.classList.remove('on'),4200)}},1400)}
setInterval(()=>{try{record()}catch(e){}},1000);
/* ---------- ventanas: ajustes y estadísticas ---------- */
function modal(html){closeModal();const m=document.createElement('div');m.id='polModal';m.innerHTML='<div class="pbox"><button class="wx" aria-label="Cerrar">✕</button>'+html+'</div>';document.body.appendChild(m);
  m.addEventListener('click',e=>{if(e.target===m||e.target.classList.contains('wx'))closeModal()});return m}
function closeModal(){const m=$('#polModal');if(m)m.remove()}
const sw=(k,t,s)=>`<div class="sw"><div><b>${t}</b><span>${s}</span></div><label class="tg"><input type="checkbox" data-k="${k}" ${P.o[k]?'checked':''}><i></i></label></div>`;
const seg=(k,t,opts)=>`<div class="sw col"><div><b>${t}</b></div><div class="seg" data-seg="${k}">${opts.map(([v,l])=>`<button class="${P.o[k]===v?'on':''}" data-v="${v}">${l}</button>`).join('')}</div></div>`;
P.openOpt=function(){const m=modal(`<h2>⚙ Ajustes</h2>
  ${sw('snd','Sonido','Láseres, impactos, explosiones y dados (sintetizados, sin descargas)')}
  <div class="sw col"><div><b>Volumen</b></div><input type="range" min="0" max="1" step="0.05" value="${P.o.vol}" id="polVol"></div>
  ${sw('hap','Vibración / háptica','Al tocar, atacar y destruir')}
  ${sw('hint','Barra «qué hago ahora»','Una línea con la acción pendiente')}
  ${sw('cam','Cámara en mis ataques','Encuadra atacante y objetivo (vista 2D)')}
  ${seg('anim','Animaciones',[['normal','Normales'],['fast','Rápidas'],['off','Sin animar']])}
  ${seg('q','Calidad gráfica',[['auto','Auto'],['low','Baja (más fluida)'],['high','Alta']])}
  ${sw('cb','Modo daltónico','Dados con letra (R rojo · A azul · N negro) y colores seguros')}
  ${sw('big','Botones grandes','Zonas táctiles de 48 px')}
  ${seg('hand','Mano',[['r','Derecha'],['l','Izquierda']])}
  <div class="row" style="margin-top:10px"><button class="b" id="polTest">🔊 Probar sonido</button><button class="b" id="polStats">📊 Estadísticas</button></div>`);
  m.addEventListener('change',e=>{const k=e.target.dataset&&e.target.dataset.k;if(k){P.o[k]=e.target.checked?1:0;P.save();P.apply();if(k==='snd'&&P.o.snd)P.sfx('cmd')}});
  m.addEventListener('input',e=>{if(e.target.id==='polVol'){P.o.vol=+e.target.value;P.save()}});
  m.addEventListener('click',e=>{const b=e.target.closest('[data-seg] [data-v]');if(b){const k=b.parentNode.dataset.seg;P.o[k]=b.dataset.v;P.save();P.apply();b.parentNode.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b))}
    if(e.target.id==='polTest'){['laser','hit','boom','dice'].forEach((k,i)=>setTimeout(()=>P.sfx(k),i*450));if(G.hap)G.hap('heavy')}
    if(e.target.id==='polStats')P.openStats()})};
P.openStats=function(){const s=P.st(),pc=(a)=>a&&a[1]?Math.round(100*a[0]/a[1])+'% ('+a[0]+'/'+a[1]+')':'—';
  const ln={easy:'Fácil',medium:'Media',hard:'Difícil'};
  const ach=ACH.map(([id,nm,ds])=>`<div class="ach ${s.ach[id]?'on':''}"><b>${nm}</b><span>${ds}</span></div>`).join('');
  const fl=Object.entries(s.fleet).sort((a,b)=>b[1][1]-a[1][1]).slice(0,6).map(([n,a])=>`<tr><td>${n.replace(' — ',' ')}</td><td>${pc(a)}</td></tr>`).join('')||'<tr><td colspan=2 class="mut">Sin partidas aún</td></tr>';
  const hi=(s.hist||[]).slice(0,6).map(h=>`<tr><td>${new Date(h.t).toLocaleDateString()}</td><td>${h.two?'2 jug.':ln[h.ai]||'IA'}</td><td>${h.sc.join(' – ')}</td><td>${h.win?'✔':'✘'}</td></tr>`).join('');
  modal(`<h2>📊 Estadísticas</h2><div class="stg"><div><b>${s.games}</b><span>Partidas</span></div><div><b>${pc([s.wins,Object.values(s.lvl).reduce((a,x)=>a+x[1],0)])}</b><span>Victorias vs IA</span></div><div><b>${s.bestStreak}</b><span>Mejor racha</span></div><div><b>${s.kills}</b><span>Naves destruidas</span></div></div>
  <h3>Por dificultad</h3><table class="st">${['easy','medium','hard'].map(k=>`<tr><td>IA ${ln[k]}</td><td>${pc(s.lvl[k])}</td></tr>`).join('')}</table>
  <h3>Por flota</h3><table class="st">${fl}</table>
  <h3>Últimas partidas</h3><table class="st">${hi||'<tr><td class="mut">—</td></tr>'}</table>
  <h3>Logros (${Object.keys(s.ach).length}/${ACH.length})</h3><div class="achs">${ach}</div>
  <div class="row" style="margin-top:10px"><button class="b sm" id="polReset">Borrar estadísticas</button></div>`).addEventListener('click',e=>{if(e.target.id==='polReset'&&confirm('¿Borrar todas las estadísticas y logros?')){lw('armada_stats','{}');P.openStats()}})};
/* ---------- inyección en la interfaz ---------- */
function inject(){const t=$('#top');if(t&&!$('#btnOpt')){const b=document.createElement('button');b.id='btnOpt';b.className='ic';b.title='Ajustes';b.textContent='⚙';b.onclick=P.openOpt;t.appendChild(b)}
  const o=$('#overlay');if(o&&!o.classList.contains('hidden')){
    const d=o.querySelector('#hDocs');if(d&&!o.querySelector('#hOpt')){const h=document.createElement('div');h.innerHTML=`<button class="hbtn" id="hOpt"><b>⚙ Ajustes</b><small>Sonido, háptica, daltonismo, calidad gráfica, mano izquierda</small></button><button class="hbtn" id="hStats"><b>📊 Estadísticas y logros</b><small>Victorias por dificultad y flota, rachas, ${ACH.length} logros</small></button>`;
      while(h.firstChild)d.parentNode.insertBefore(h.firstChild,d.nextSibling);o.querySelector('#hOpt').onclick=P.openOpt;o.querySelector('#hStats').onclick=P.openStats}
    const fl=o.querySelector('.flist');if(fl&&!fl.querySelector('.ft.sur')){const b=document.createElement('button');b.className='ft sur';b.innerHTML='<div class="fth"><span class="dice">✨</span></div><div class="ftb"><b>Sorpréndeme</b><span>Una flota al azar de este bando</span></div>';
      b.onclick=()=>{const c=[...fl.querySelectorAll('.ft[data-k]')];if(c.length)c[Math.floor(Math.random()*c.length)].click()};fl.insertBefore(b,fl.firstChild)}}}
const ovMO=new MutationObserver(()=>{try{inject()}catch(e){}});
function boot(){const pn=$('#panel');if(pn)dieMO.observe(pn,{childList:true,subtree:true});const o=$('#overlay');if(o)ovMO.observe(o,{childList:true,subtree:true,attributes:true,attributeFilter:['class']});
  inject();mkHint();P.apply();let n=0;const iv=setInterval(()=>{if(hookRPL()||++n>40)clearInterval(iv)},250)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})(window);
