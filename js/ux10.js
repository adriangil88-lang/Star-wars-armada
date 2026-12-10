/* UX: confirmar acciones, reglas/FAQ contextual, lector de reglas (RRG 1.5.0) */
(function(G){
'use strict';
const $=s=>document.querySelector(s);
const A=G.Armada||G.A,UI_=()=>G.UI;const UX={};G.UX=UX;
const lsGet=k=>{try{return localStorage.getItem(k)}catch(e){return null}},lsSet=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
UX.cfm=lsGet('armada_cfm')==='1';
UX.setCfm=v=>{UX.cfm=!!v;lsSet('armada_cfm',v?'1':'0')};
const esc=s=>String(s).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));

/* ---------- contexto: qué reglas aplican ---------- */
const CTX={
 sendDials:{t:'Asignar comandos',gl:['Comandos'],rr:['Command Dials','Commands','Command Phase','Command Tokens']},
 activate:{t:'Activar nave',gl:['Fase de naves','Comandos'],rr:['Activation','Command Dials','Commands']},
 toAttack:{t:'Atacar',gl:['Ataque de nave'],rr:['Attack','Firing Arc','Attack Range']},
 atkZone:{t:'Atacar',gl:['Ataque de nave'],rr:['Attack','Firing Arc','Attack Range','Line Of Sight']},
 atkGo:{t:'Atacar',gl:['Ataque de nave'],rr:['Attack','Attack Range','Obstructed','Line Of Sight','Attack Pool']},
 lockGo:{t:'Modificar dados',gl:['Ataque de nave','Comandos'],rr:['Attack Pool','Dice Icons','Accuracy','Focus Tokens']},
 conDial:{t:'Concentrar fuego',gl:['Comandos'],rr:['Concentrate Fire','Command Dials','Focus Tokens']},
 pickDie:{t:'Modificar dados',gl:['Ataque de nave'],rr:['Attack Pool','Dice Icons']},
 defSpend:{t:'Fichas de defensa',gl:['Fichas de defensa'],rr:['Defense Tokens','Damage']},
 defDone:{t:'Defensa y daño',gl:['Fichas de defensa'],rr:['Defense Tokens','Damage','Critical Effects']},
 toMove:{t:'Maniobra',gl:['Movimiento de nave'],rr:['Movement','Maneuver Tool','Speed','Overlapping']},
 manGo:{t:'Maniobra',gl:['Movimiento de nave'],rr:['Movement','Maneuver Tool','Overlapping','Obstacles']},
 manDial:{t:'Maniobra',gl:['Movimiento de nave'],rr:['Movement','Maneuver Tool','Navigate']},
 endAct:{t:'Terminar activación',gl:['Fase de naves'],rr:['Activation']},
 sqPick:{t:'Escuadrón',gl:['Escuadrones'],rr:['Squadron','Engagement','Squadron Command']},
 sqMoveMode:{t:'Escuadrón',gl:['Escuadrones'],rr:['Squadron','Engagement','Movement']},
 sqAtk:{t:'Escuadrón ataca',gl:['Escuadrones'],rr:['Squadron','Engagement','Attack']},
 sqEnd:{t:'Escuadrón',gl:['Escuadrones'],rr:['Squadron','Engagement']},
 depOk:{t:'Despliegue',gl:['Preparación'],rr:['Deployment','Deployment Zone']}
};
function ctxOf(S,a){
 if(a&&CTX[a])return CTX[a];
 if(!S)return {t:'Reglas',gl:[],rr:[]};
 if(S.atk&&S.atk.step==='def')return CTX.defSpend;
 if(S.atk)return CTX.lockGo;
 if(S.act&&S.act.step==='move')return CTX.manGo;
 if(S.act&&S.act.step==='attack')return CTX.atkZone;
 if(S.act)return CTX.toAttack;
 if(S.sqAct||S.phase==='squadron')return CTX.sqPick;
 if(S.phase==='command')return CTX.sendDials;
 if(S.phase==='ship')return CTX.activate;
 if(S.phase==='status')return {t:'Fase de estado',gl:['Fase de estado y final'],rr:['Status Phase','Ready','Refresh']};
 if(S.phase==='deploy'||S.phase==='obs'||S.phase==='objective')return CTX.depOk;
 return {t:'Reglas',gl:[],rr:[]};
}
const norm=s=>s.toLowerCase();
function glFor(c){const out=[];(G.TUT&&TUT.GL||[]).forEach(g=>{if(c.gl.some(x=>norm(g.c).includes(norm(x))))g.items.forEach(it=>out.push(it))});return out}
function rrFor(c){const R=G.RRGTXT||[];const out=[];c.rr.forEach(k=>R.forEach(e=>{if(norm(e.h).includes(norm(k))&&!out.includes(e))out.push(e)}));return out.slice(0,6)}

function show(html,onClose){const o=$('#overlay');o.classList.remove('hidden');o.innerHTML=html;return o}
function close(){const o=$('#overlay');o.classList.add('hidden');o.innerHTML=''}

/* ---------- reglas contextuales (FAQ) ---------- */
UX.faq=function(a,back){
 const S=G.UI&&UI.S;const c=ctxOf(S,a);const gl=glFor(c),rr=rrFor(c);
 const h=`<div class="box glbox"><div class="glhead"><h2 style="margin:0">❓ Reglas · ${esc(c.t)}</h2><button class="b sm" id="uxX">✕</button></div>
  ${gl.length?gl.map(([t,d,w])=>`<details class="gld" open><summary>${esc(t)}</summary><p>${d}</p><p class="mut small">${w||''}</p></details>`).join(''):''}
  ${rr.length?`<h3 class="glh">Reglamento (RRG 1.5.0, inglés)</h3>`+rr.map(e=>`<details class="gld"><summary>${esc(e.h)}</summary><p class="small">${esc(e.t.slice(0,2500))}${e.t.length>2500?'…':''}</p></details>`).join(''):''}
  <div class="row" style="margin-top:10px"><button class="b sm" id="uxAll">📜 Abrir todo el reglamento</button></div></div>`;
 show(h);$('#uxX').onclick=()=>{back?back():close()};$('#uxAll').onclick=()=>UX.rules('',back);
};

/* ---------- lector del reglamento ---------- */
UX.rules=function(q,back){
 q=(q||'').trim();const R=G.RRGTXT||[];const ql=q.toLowerCase();
 const list=R.filter(e=>!ql||(e.h+' '+e.t).toLowerCase().includes(ql));
 const h=`<div class="box glbox"><div class="glhead"><h2 style="margin:0">📜 Reglamento</h2><button class="b sm" id="uxX">✕</button></div>
  <input id="uxQ" class="glq" placeholder="Buscar en el reglamento (inglés)…" value="${esc(q)}" style="width:100%;margin:6px 0">
  <div class="mut small">Rules Reference 1.5.0 · ${list.length} apartados${q?' con «'+esc(q)+'»':''}. Para reglas en español: «Todas las acciones».</div>
  <div class="row" style="margin:6px 0"><button class="b sm" id="uxAct">📖 Todas las acciones (ES)</button></div>
  ${list.map(e=>`<details class="gld"${list.length<4?' open':''}><summary>${esc(e.h)}</summary><p class="small" style="white-space:pre-wrap">${esc(e.t)}</p></details>`).join('')}</div>`;
 show(h);
 $('#uxX').onclick=()=>{back?back():close()};$('#uxAct').onclick=()=>{close();TUT.openGlossary()};
 const i=$('#uxQ');i.oninput=()=>{const p=i.selectionStart;const v=i.value;UX.rules(v,back);const n=$('#uxQ');n.focus();n.setSelectionRange(p,p)};
};

/* ---------- confirmar acciones ---------- */
const COMMIT=new Set(['sendDials','atkGo','lockGo','toMove','manGo','endAct','sqEnd','sqAtk','defDone','depOk','activate','sqPick','toAttack']);
const ICO={nav:'🧭 Navegar',sq:'🛩️ Escuadrón',rep:'🔧 Reparar',con:'🎯 Concentrar'};
function summary(a,el){
 const S=UI.S;const d=el&&el.dataset||{};let lines=[];
 try{
  if(a==='sendDials'){for(const id in UI.cmdSel){const o=A.byId(S,+id);lines.push(`${o?A.def(o).name:'Nave'}: ${(UI.cmdSel[id]||[]).map(c=>ICO[c]||c).join(' → ')}`)}}
  else if(a==='manGo'&&UI.man){const s=A.byId(S,S.act.ship);lines.push(`${A.def(s).name}: velocidad ${UI.man.speed}, articulaciones [${(UI.man.clicks||[]).join(', ')}]`)}
  else if(a==='activate'||a==='sqPick'){const o=A.byId(S,+d.id);if(o)lines.push((A.isShip(o)?A.def(o).name:A.sdef(o).name))}
 }catch(e){}
 const lab=(el&&el.textContent||'').replace(/\s+/g,' ').trim();
 return {title:CTX[a]?CTX[a].t:'Acción',label:lab,lines};
}
UX.gate=function(a,el,run){
 if(!UX.cfm||!COMMIT.has(a)||UX._pass){return run()}
 const s=summary(a,el);
 const open=()=>show(`<div class="box cfmbox"><h2 style="margin:0 0 6px">¿Confirmar acción?</h2>
  <div style="font-weight:700">${esc(s.title)}</div>${s.label?`<div class="mut" style="margin:2px 0">${esc(s.label)}</div>`:''}${s.lines.map(l=>`<div class="small">• ${esc(l)}</div>`).join('')}
  <div class="row" style="margin-top:12px"><button class="b pri" id="uxOk">Confirmar</button><button class="b" id="uxNo">Cancelar</button><button class="b sm" id="uxQ2">❓ Reglas</button></div></div>`);
 open();
 $('#uxOk').onclick=()=>{close();UX._pass=1;try{run()}finally{UX._pass=0}};
 $('#uxNo').onclick=close;
 $('#uxQ2').onclick=()=>UX.faq(a,open);
};

/* ---------- zoom con doble toque en cartas ---------- */
const ZSEL='img.cardimg,.cardstrip img,.fleetcard img,#cardChip img,.tile img,.box img[src*="assets/"]';
let lt=0,lx=0,ly=0,lel=null;
UX.zoom=function(src){
 let z=$('#zoomCard');if(z)z.remove();z=document.createElement('div');z.id='zoomCard';
 z.innerHTML=`<img src="${src}" alt=""><button class="b sm" id="zcX">✕</button>`;document.body.appendChild(z);
 z.onclick=e=>{if(e.target.id==='zcX'||e.target===z)z.remove()};
 let sc=1;z.querySelector('img').ondblclick=ev=>{sc=sc>1?1:2.2;ev.target.style.transform=`scale(${sc})`;ev.stopPropagation()};
};
document.addEventListener('pointerup',e=>{
 const t=e.target&&e.target.closest&&e.target.closest(ZSEL);if(!t||t.closest('#zoomCard'))return;
 const n=Date.now();
 if(lel===t&&n-lt<350&&Math.abs(e.clientX-lx)<28&&Math.abs(e.clientY-ly)<28){lt=0;lel=null;UX.zoom(t.currentSrc||t.src);e.preventDefault();return}
 lt=n;lx=e.clientX;ly=e.clientY;lel=t;
},true);

/* ---------- varias partidas guardadas ---------- */
const SK='armada_slots';
function slots(){try{return JSON.parse(lsGet(SK))||[]}catch(e){return []}}
function setSlots(a){try{localStorage.setItem(SK,JSON.stringify(a))}catch(e){alert('No hay espacio para más partidas guardadas.')}}
function desc(raw){try{const d=JSON.parse(raw);const S=d.S;return `Ronda ${S.round} · ${S.players[0].name} ${S.players[0].score||0}–${S.players[1].score||0} ${S.players[1].name}${S.phase==='over'?' · terminada':''}`}catch(e){return 'Partida'}}
UX.slotsUI=function(){
 const cur=lsGet('armada_save');const L=slots();
 const f=t=>new Date(t).toLocaleString('es-ES',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'});
 const h=`<div class="box glbox"><div class="glhead"><h2 style="margin:0">💾 Partidas guardadas</h2><button class="b sm" id="uxX">✕</button></div>
  ${cur?`<div class="fleetcard" style="padding:8px;margin:8px 0"><b>Autoguardado</b><div class="small mut">${esc(desc(cur))}</div><div class="row" style="margin-top:6px"><button class="b sm pri" data-sl="auto">Cargar</button><button class="b sm" data-sl="new">Guardar en una ranura</button></div></div>`:'<div class="mut small" style="margin:8px 0">No hay partida en curso.</div>'}
  ${L.map((x,i)=>`<div class="fleetcard" style="padding:8px;margin:8px 0"><b>${esc(x.name)}</b> <span class="mut small">${f(x.t)}</span><div class="small mut">${esc(desc(x.raw))}</div><div class="row" style="margin-top:6px"><button class="b sm pri" data-sl="load" data-i="${i}">Cargar</button><button class="b sm" data-sl="ren" data-i="${i}">Renombrar</button><button class="b sm" data-sl="del" data-i="${i}">Borrar</button></div></div>`).join('')||'<div class="mut small">Sin ranuras guardadas.</div>'}</div>`;
 show(h);$('#uxX').onclick=close;
 document.querySelectorAll('[data-sl]').forEach(b=>b.onclick=()=>{
  const k=b.dataset.sl,i=+b.dataset.i,L2=slots();
  if(k==='new'){const n=prompt('Nombre de la ranura:','Partida '+(L2.length+1));if(n===null)return;L2.unshift({name:n||'Partida',t:Date.now(),raw:cur});setSlots(L2.slice(0,8));UX.slotsUI()}
  else if(k==='del'){if(confirm('¿Borrar esta partida guardada?')){L2.splice(i,1);setSlots(L2);UX.slotsUI()}}
  else if(k==='ren'){const n=prompt('Nuevo nombre:',L2[i].name);if(n){L2[i].name=n;setSlots(L2);UX.slotsUI()}}
  else if(k==='load'){lsSet('armada_save',L2[i].raw);location.reload()}
  else if(k==='auto'){close();const l=document.querySelector('#hLoad');if(l)l.click();else location.reload()}
 });
};

/* ---------- acciones sin decisión: las hace el motor ---------- */
UX.auto=lsGet('armada_auto')!=='0';
UX.setAuto=v=>{UX.auto=!!v;lsSet('armada_auto',v?'1':'0')};
const AUTO_OK={defDone:'Defensa resuelta',lockGo:'Dados sin modificaciones posibles',endAct:'Activación terminada',toMove:'Sin más ataques posibles → maniobra',sqEnd:'Escuadrón sin más acciones',toAttack:'Sin opciones de dial → ataques'};
UX.autoTick=function(){
 clearTimeout(UX._at);
 if(!UX.auto||(G.TUT&&TUT.on))return;
 const o=$('#overlay');if(o&&!o.classList.contains('hidden'))return;
 const S=G.UI&&UI.S;if(!S||S.phase==='over'||S.ask)return;
 const bs=[...document.querySelectorAll('#panel [data-act]')].filter(b=>!b.disabled&&!['togLog','togSel','focus'].includes(b.dataset.act));
 if(bs.length!==1)return;const a=bs[0].dataset.act;if(!AUTO_OK[a])return;
 const key=a+'|'+S.round+'|'+S.phase+'|'+(S.act?S.act.step:'')+'|'+(S.atk?S.atk.step:'')+'|'+(S.log?S.log.length:0);
 UX._at=setTimeout(()=>{
  const b=[...document.querySelectorAll('#panel [data-act]')].filter(x=>!x.disabled&&!['togLog','togSel','focus'].includes(x.dataset.act));
  if(b.length!==1||b[0].dataset.act!==a)return;
  if(UX._lk===key&&Date.now()-UX._lt<3000)return;UX._lk=key;UX._lt=Date.now();
  try{UIdebug.act(a,b[0]);{const t=$('#toast');if(t){t.textContent='⚙ '+AUTO_OK[a];t.classList.add('on');setTimeout(()=>t.classList.remove('on'),1800)}}}catch(e){}
 },550);
};

/* ---------- partida en directo por WebRTC (sin servidor de partida) ---------- */
UX.net=null;
const CFGRTC={iceServers:[{urls:'stun:stun.l.google.com:19302'}]};
async function pack(o){const j=JSON.stringify(o);try{if(G.CompressionStream){const cs=new CompressionStream('deflate-raw');const w=cs.writable.getWriter();w.write(new TextEncoder().encode(j));w.close();const b=new Uint8Array(await new Response(cs.readable).arrayBuffer());let s='';b.forEach(x=>s+=String.fromCharCode(x));return 'Z'+btoa(s)}}catch(e){}return 'P'+btoa(unescape(encodeURIComponent(j)))}
async function unpack(t){t=(t||'').trim();const k=t[0],b=atob(t.slice(1));if(k==='P')return JSON.parse(decodeURIComponent(escape(b)));
 const u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);const ds=new DecompressionStream('deflate-raw');const w=ds.writable.getWriter();w.write(u);w.close();return JSON.parse(await new Response(ds.readable).text())}
function gathered(pc){return new Promise(r=>{if(pc.iceGatheringState==='complete')return r();const f=()=>{if(pc.iceGatheringState==='complete'){pc.removeEventListener('icegatheringstatechange',f);r()}};pc.addEventListener('icegatheringstatechange',f);setTimeout(r,5000)})}
function toastU(t){const e=$('#toast');if(e){e.textContent=t;e.classList.add('on');setTimeout(()=>e.classList.remove('on'),2500)}}
const CH=12000;let buf={};
function wire(ch,role){
 const N=UX._n={pc:UX._pc,ch,on:false,my:role==='host'?0:1,role};UX.net=N;
 ch.onopen=()=>{N.on=true;close();toastU('🔗 Conectados');
   if(role==='host'){
     const S=UI.S;UIdebug.adopt(lsGet('armada_save'),0);UX.netSend(true)}
 };
 ch.onclose=()=>{if(UX.net){UX.net.on=false;const S=UI.S;if(S)S.players[N.my^1].ai=null;toastU('🔌 Conexión cerrada: la partida sigue en este móvil')}};
 ch.onmessage=ev=>{let m;try{m=JSON.parse(ev.data)}catch(e){return}
  buf[m.id]=buf[m.id]||[];buf[m.id][m.i]=m.d;
  if(buf[m.id].filter(x=>x!=null).length===m.n){const raw=buf[m.id].join('');delete buf[m.id];UX._rx=1;try{UIdebug.adopt(raw,N.my)}finally{UX._rx=0}if(N.role==='guest'&&!N.started){N.started=1;close()}}};
}
UX.netSend=function(force){
 const N=UX.net;if(!N||!N.on||UX._rx)return;const raw=lsGet('armada_save');if(!raw)return;
 const id=Date.now()+Math.random();const n=Math.ceil(raw.length/CH);
 try{for(let i=0;i<n;i++)N.ch.send(JSON.stringify({id,i,n,d:raw.slice(i*CH,(i+1)*CH)}))}catch(e){}
};
UX.netUI=function(){
 UI.M=null;
 const h=`<div class="box glbox"><div class="glhead"><h2 style="margin:0">🔗 Partida en directo</h2><button class="b sm" id="uxX">✕</button></div>
 <p class="small mut">Dos móviles se conectan directamente (WebRTC). Solo hay que pasar un código una vez y otro de vuelta; luego se juega en tiempo real sin servidor de partida. Ambos deben tener la app abierta. Usa un servidor STUN público solo para encontrar la ruta de red.</p>
 <div class="row"><button class="b pri" id="nHost">Crear partida (anfitrión = Rebeldes)</button><button class="b" id="nJoin">Unirme con un código</button></div></div>`;
 show(h);$('#uxX').onclick=close;
 $('#nHost').onclick=async()=>{
  const M=(()=>{try{return JSON.parse(lsGet('armada_menu'))||{}}catch(e){return {}}})();
  const f0=M.f0||'rebel_core',f1=M.f1||'empire_core';
  UIdebug.newGame({f0,f1,ai:null,n0:'Anfitrión',n1:'Invitado',seed:Date.now()%1e9,manual:!!M.manual,objOn:M.objOn!==false,unlimited:!!M.unlimited,table:M.table||'auto'});
  const pc=UX._pc=new RTCPeerConnection(CFGRTC);const ch=pc.createDataChannel('armada');wire(ch,'host');
  show(`<div class="box glbox"><h2>Creando código…</h2></div>`);
  await pc.setLocalDescription(await pc.createOffer());await gathered(pc);
  const code=await pack(pc.localDescription);
  show(`<div class="box glbox"><div class="glhead"><h2 style="margin:0">1 · Pasa este código</h2><button class="b sm" id="uxX">✕</button></div>
   <textarea id="nOff" readonly rows="5" style="width:100%;font-size:11px">${code}</textarea>
   <div class="row" style="margin:6px 0"><button class="b sm" id="nCp">Copiar código</button><button class="b sm" id="nSh">Compartir</button></div>
   <h3>2 · Pega aquí la respuesta del invitado</h3><textarea id="nAns" rows="4" style="width:100%;font-size:11px" placeholder="Código de respuesta"></textarea>
   <div class="row" style="margin-top:6px"><button class="b pri" id="nGo">Conectar</button></div><div id="nSt" class="small mut" style="margin-top:6px"></div></div>`);
  $('#uxX').onclick=()=>{close();try{pc.close()}catch(e){}UX.net=null};
  $('#nCp').onclick=()=>{try{navigator.clipboard.writeText(code);toastU('Código copiado')}catch(e){$('#nOff').select()}};
  $('#nSh').onclick=()=>{if(navigator.share)navigator.share({text:code}).catch(()=>{});else $('#nOff').select()};
  $('#nGo').onclick=async()=>{try{await pc.setRemoteDescription(await unpack($('#nAns').value));$('#nSt').textContent='Conectando…'}catch(e){$('#nSt').textContent='Código no válido: '+e.message}};
 };
 $('#nJoin').onclick=()=>{
  show(`<div class="box glbox"><div class="glhead"><h2 style="margin:0">Unirme</h2><button class="b sm" id="uxX">✕</button></div>
   <h3>1 · Pega el código del anfitrión</h3><textarea id="nOff" rows="4" style="width:100%;font-size:11px"></textarea>
   <div class="row" style="margin-top:6px"><button class="b pri" id="nMk">Generar respuesta</button></div><div id="nR"></div></div>`);
  $('#uxX').onclick=close;
  $('#nMk').onclick=async()=>{
   try{const off=await unpack($('#nOff').value);const pc=UX._pc=new RTCPeerConnection(CFGRTC);
    pc.ondatachannel=e=>wire(e.channel,'guest');
    await pc.setRemoteDescription(off);await pc.setLocalDescription(await pc.createAnswer());await gathered(pc);
    const code=await pack(pc.localDescription);
    $('#nR').innerHTML=`<h3>2 · Pasa esta respuesta al anfitrión</h3><textarea id="nAns" readonly rows="5" style="width:100%;font-size:11px">${code}</textarea><div class="row" style="margin:6px 0"><button class="b sm" id="nCp">Copiar</button><button class="b sm" id="nSh">Compartir</button></div><div class="small mut">Cuando el anfitrión pulse «Conectar», la partida empezará sola.</div>`;
    $('#nCp').onclick=()=>{try{navigator.clipboard.writeText(code);toastU('Copiado')}catch(e){$('#nAns').select()}};
    $('#nSh').onclick=()=>{if(navigator.share)navigator.share({text:code}).catch(()=>{});else $('#nAns').select()};
   }catch(e){$('#nR').innerHTML='<div class="small" style="color:#ff8a8a">Código no válido: '+esc(e.message)+'</div>'}};
 };
};

/* ---------- horizontal: botón para desplegar el panel de acciones ---------- */
(function(){
 function init(){
  if($('#btnAct'))return;const b=document.createElement('button');b.id='btnAct';b.innerHTML='▤ Acción';document.body.appendChild(b);
  const side=()=>$('#side');
  b.onclick=()=>{const s=side();s.classList.toggle('open');const o=s.classList.contains('open');b.innerHTML=o?'✕ Cerrar':'▤ Acción';b.style.right=o?'calc(min(340px,62vw) + 8px)':'';setTimeout(()=>window.dispatchEvent(new Event('resize')),260)};
  let lastK='';
  setInterval(()=>{const S=G.UI&&UI.S;if(!S)return;const s=side();if(!s)return;
   const k=S.phase+'|'+(S.act?S.act.step:'')+'|'+(S.atk?S.atk.step:'')+'|'+(S.sqAct?1:0)+'|'+(S.ask?1:0);
   const acts=[...document.querySelectorAll('#panel [data-act]')].filter(e=>!e.disabled&&!['togLog','togSel','focus'].includes(e.dataset.act)).length;
   b.classList.toggle('pulse',acts>0&&!s.classList.contains('open'));
   if(k!==lastK){lastK=k;if(acts>0&&!s.classList.contains('open')&&matchMedia('(orientation:landscape) and (max-height:520px)').matches&&UX.landAuto===true){s.classList.add('open');b.innerHTML='✕ Cerrar';b.style.right='calc(min(340px,62vw) + 8px)'}}
  },700);
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
})(globalThis);
