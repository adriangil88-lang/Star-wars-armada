/* Interfaz de Armada Digital: tablero canvas, paneles, IA, resaltado de acciones del rival, PWA */
(function(){
const A=Armada,$=s=>document.querySelector(s);const ZN=['front','left','right','rear'];
const ZNAME={front:'Frontal',left:'Izquierda',right:'Derecha',rear:'Trasera',laux:'Aux. izq.',raux:'Aux. der.'};const znU=s=>zn(A.def(s));
const CMDI={nav:'🧭 Navegar',sq:'🛩️ Escuadrón',rep:'🔧 Reparar',con:'🎯 Concentrar'};
const TOKI={evade:'Evadir',brace:'Aguantar',redirect:'Redirigir',contain:'Contener',scatter:'Dispersar',salvo:'Salva'};
const COL=['#ff7a4d','#5cbcff'];
const UI={S:null,cfg:null,v:{cx:MM.W/2,cy:MM.H/2,k:1},sel:null,mode:null,atkZone:null,man:null,cmdSel:{},ghosts:{},fx:[],rival:[],humans:[true,false],lvl:[null,'medium'],dirty:true,stuck:0,cover:null,lastKey:'',selTok:{lock:[],die:null,evadeDice:[],redir:{zone:null,amount:1}},rep:{from:null,to:null}};
window.UI=UI;
window.UIdraw3=function(c2,n,hh){const o=[ctx,W,H,DPR,UI.v];ctx=c2;W=n;H=hh||n;DPR=1;UI.v={cx:MM.W/2,cy:MM.H/2,k:n/MM.W};UI.h3d=true;UI.dirty=true;
  try{c2.setTransform(1,0,0,1,0,0);draw()}finally{ctx=o[0];W=o[1];H=o[2];DPR=o[3];UI.v=o[4];UI.h3d=false;UI.dirty=false}};
let cv,ctx,W=0,H=0,DPR=1;

/* ---------- utilidades ---------- */
const owner=o=>o?o.owner:null;
function actorOf(S){if(!S||S.phase==='over'||S.phase==='objective')return null;if(S.ask)return S.ask.p;if(S.phase==='deploy'||S.phase==='obs')return S.turn;
  if(S.atk){const a=S.atk;const o=A.byId(S,a.step==='def'?a.tgt:a.att);if(o)return o.owner}
  if(S.phase==='command'){if(window.UX&&UX.net&&UX.net.on){for(const p of [0,1])if(!S.cmdDone[p])return p}for(const p of [0,1])if(!S.cmdDone[p]&&!S.players[p].ai)return p;for(const p of [0,1])if(!S.cmdDone[p])return p}
  return S.turn}
function me(){return actorOf(UI.S)}
function toast(t,ms=2200){const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(toast.h);toast.h=setTimeout(()=>e.classList.remove('on'),ms)}
function w2s(x,y){const dx=(x-UI.v.cx)*UI.v.k,dy=(y-UI.v.cy)*UI.v.k;return UI.rot&&!UI.h3d?[-dy+W/2,dx+H/2]:[dx+W/2,dy+H/2]}
function s2w(x,y){const sx=x-W/2,sy=y-H/2;return UI.rot&&!UI.h3d?[sy/UI.v.k+UI.v.cx,-sx/UI.v.k+UI.v.cy]:[sx/UI.v.k+UI.v.cx,sy/UI.v.k+UI.v.cy]}
function rotAuto(){return UI.rotPref!=null?UI.rotPref:(MM.W>MM.H*1.3&&innerHeight>innerWidth*1.1)}
function fit(){UI.touched=0;UI.rot=rotAuto();const k=UI.rot?Math.min(W/(MM.H+50),H/(MM.W+50)):Math.min(W/(MM.W+50),H/(MM.H+50));UI.v={cx:MM.W/2,cy:MM.H/2,k};UI.dirty=true}
UI.refit=function(){fit();UI.fitted=true};
function resize(){const r=cv.parentElement.getBoundingClientRect();DPR=Math.min(window.devicePixelRatio||1,window.POLDPR||4);W=r.width;H=r.height;cv.width=W*DPR;cv.height=H*DPR;ctx.setTransform(DPR,0,0,DPR,0,0);if(!UI.fitted||(UI.rot!==rotAuto())){fit();UI.fitted=true}UI.dirty=true}
function unitName(o){return A.isShip(o)?A.def(o).name:A.sdef(o).name}
function short(n){return n.replace(/-class|Squadron|Frigate|Star Destroyer|Corvette/g,'').trim()}

/* ---------- arranque de partida ---------- */
const FNAME={rebel:'Rebeldes',empire:'Imperio',republic:'República',separatist:'Separatistas'};
function newGame(cfg){
  for(const k in TW)delete TW[k];UI.cfg=cfg;UI.humans=[true,!cfg.ai];UI.lvl=[null,cfg.ai||null];
  const fpts=k=>{const f=FLEETS[k];return f.ships.reduce((a,s)=>a+SHIPS[s].pts,0)+f.squads.reduce((a,s)=>a+SQUADS[s].pts,0)+(f.upg||[]).flat().reduce((a,id)=>a+((UPG[id]&&UPG[id].pts)||0),0)+(f.cmdr&&CMD[f.cmdr]?CMD[f.cmdr].pts:0)};
  const wide=cfg.table==='wide'||(cfg.table!=='narrow'&&Math.max(fpts(cfg.f0),fpts(cfg.f1))>200); /* RRG: 3'x6' para partidas grandes, 3'x3' para ~180 pts */
  cfg.wideUsed=wide;
  const S=A.newGame({wide,fleets:[FLEETS[cfg.f0],FLEETS[cfg.f1]],names:[cfg.n0,cfg.n1],ai:[null,cfg.ai?cfg.ai:null],seed:cfg.seed,manual:!!cfg.manual,unlimited:!!cfg.unlimited,initPick:cfg.initPick,objs:cfg.objPick?[[cfg.objPick],[cfg.objPick]]:(cfg.unlimited||cfg.objOn===false||!window.OBJ?null:[OBJ.pick3(Math.random),OBJ.pick3(Math.random)]),objPick:cfg.objPick||null,camp:cfg.camp||null});
  S.players[1].ai=cfg.ai||null;if(window.RPL)RPL.reset();UI.S=S;UI.sel=null;UI.mode=null;UI.ghosts={};UI.fx=[];UI.rival=[];UI.cmdSel={};UI.man=null;UI.atkZone=null;UI.stuck=0;
  A.ev(S,'info',`Partida: ${cfg.n0} vs ${cfg.n1}${cfg.ai?' (IA '+({easy:'fácil',medium:'media',hard:'difícil'})[cfg.ai]+')':''}. Primer jugador: ${S.players[S.first].name}`);
  fit();UI.dirty=true;saveLocal();if(S.phase==='objective')setTimeout(()=>openObjPick(S),0);
  /* vista 3D por defecto en partidas reales (salvo que el usuario la haya apagado); no en automatización */
  try{if(!navigator.webdriver&&window.V3&&!V3.on&&localStorage.getItem('armada_3d')!=='0')setTimeout(()=>{try{if(!V3.on)V3.toggle()}catch(e){}},0)}catch(e){}}
function objCard(id,extra){const d=OBJ.defs[id];return `<div class="fleetcard" style="padding:4px;text-align:center" ${extra||''}><img src="${d.img}" style="width:100%;border-radius:6px"><div class="small"><b>${d.name}</b></div></div>`}
function openObjPick(S){if(!S.objOpts||S.phase!=='objective')return;const o=$('#overlay');o.classList.remove('hidden');
  if(window.UX&&UX.net&&UX.net.on&&UX.net.my!==S.first){o.innerHTML=`<div class="box objwait"><h2 style="margin-top:0">Objetivo de la partida</h2><div class="mut">Esperando a que ${S.players[S.first].name} elija el objetivo…</div></div>`;return}
  o.innerHTML=`<div class="box"><h2 style="margin-top:0">Objetivo de la partida</h2><div class="mut small">${S.players[S.first].name} es el primer jugador: elige uno de los tres objetivos de ${S.players[1-S.first].name}. Los demás no se usan.</div>
  <div class="grid3" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px;margin-top:10px">${S.objOpts.map(id=>objCard(id,`data-obj="${id}"`)).join('')}</div></div>`;
  o.querySelectorAll('[data-obj]').forEach(e=>e.onclick=()=>{const id=e.dataset.obj,d=OBJ.defs[id];const full=o.innerHTML;
    o.innerHTML=`<div class="box" style="text-align:center"><img src="${d.img}" style="width:100%;max-width:360px;border-radius:12px"><div class="row" style="margin-top:12px;gap:8px"><button class="b" id="objBack" style="flex:0 0 30%">Volver</button><button class="b pri" id="objOk" style="flex:1">Elegir este objetivo</button></div></div>`;
    o.querySelector('#objBack').onclick=()=>openObjPick(S);
    o.querySelector('#objOk').onclick=()=>{A.chooseObjective(S,id);o.classList.add('hidden');UI.dirty=true;saveLocal();render()}})}
function showObj(S){if(!S.obj)return;const o=$('#overlay');o.classList.remove('hidden');const d=OBJ.defs[S.obj.id];
  o.innerHTML=`<div class="box"><h2 style="margin-top:0">${d.name}</h2><img src="${d.img}" style="width:100%;max-width:340px;border-radius:8px"><div class="small mut" style="margin-top:6px">Fichas de victoria: ${S.players[0].name} ${S.obj.vt[0]} · ${S.players[1].name} ${S.obj.vt[1]}${d.val?` (valen ${d.val} pts cada una)`:''}</div><div class="row" style="margin-top:10px"><button class="b" id="oc">Cerrar</button></div></div>`;$('#oc').onclick=()=>o.classList.add('hidden')}

function saveLocal(){if(UI.replaying)return;try{localStorage.setItem('armada_save',JSON.stringify({S:A.clone(UI.S),cfg:UI.cfg}))}catch(e){}if(window.UX&&UX.net&&UX.net.on)UX.netSend()}
function loadLocal(){try{const d=JSON.parse(localStorage.getItem('armada_save'));if(!d)return false;
  UI.S=A.revive(d.S);MM.setWide(!!UI.S.wide);if(UI.S.short)MM.setShort(true);UI.cfg=d.cfg;UI.humans=[true,!d.cfg.ai];fit();return true}catch(e){return false}}

/* ---------- bucle IA ---------- */
function tick(){
  const S=UI.S;if(!S||S.phase==='over'||UI.paused||(window.UX&&UX.net&&UX.net.on))return;
  const p=actorOf(S);if(p==null)return;
  if(window.RPL&&UI.replaying)return;
  if(S.players[p].ai){
    if(window.RPL&&!RPL.gate(S,p))return;
    const lvl=S.players[p].ai;const before=S.log.length+S.round*1000+(S.act?1:0);
    let ok=false;if(window.RPL)RPL.beforeAI(S,p);try{ok=aiStep(S,p,lvl)}catch(e){console.error(e);ok=false}
    if(!ok){UI.stuck++;if(UI.stuck>4){recover(S,p)}}else UI.stuck=0;
    consumeEvents();if(window.RPL)RPL.afterAI(S,p);UI.dirty=true;saveLocal()}
  else{if(window.RPL)RPL.humanTurn(S,p)}
}
function recover(S,p){ // salvavidas: evita bloqueos
  try{if(S.atk){S.atk.step='def';A.atkAction(S,{t:'defDone'})}
  else if(S.sqAct)A.sqEnd(S);else if(S.cmdSq)A.endCmdSq(S);else if(S.act){if(S.act.step!=='done'){S.act.step='done'}A.endActivation(S)}
  else if(S.phase==='squadron')A.sqPass(S,true);else if(S.phase==='ship'&&A.canPass(S,p))A.passTurn(S,p)}catch(e){console.error(e)}UI.stuck=0}
function consumeEvents(){const S=UI.S;const evs=S.events.splice(0);if(window.RPL)RPL.onEvents(evs);
  for(const e of evs){
    const human=UI.humans;const isRival=e.who!=null&&(!UI.humans[e.who]||(UI.humans[0]&&UI.humans[1]&&false));
    if(e.kind==='move'&&e.from){UI.ghosts[e.id]={from:e.from,to:e.to,who:e.who,round:S.round,rival:isRival}}
    if(window.hap){if(e.kind==='attack')hap('med');else if(e.kind==='damage')hap(e.total>=4?'heavy':'med');else if(e.kind==='destroy')hap('heavy')}
    if(e.kind==='attack'&&e.att){const a=A.byId(S,e.att),t=A.byId(S,e.tgt);if(a&&t)UI.fx.push({a:[a.x,a.y],b:[t.x,t.y],c:COL[e.who],t:performance.now(),rival:isRival,zone:e.aZone})}
    if(e.kind==='damage'&&e.tgt){const t=A.byId(S,e.tgt);if(t)UI.fx.push({boom:[t.x,t.y],t:performance.now(),n:e.total})}
    if(isRival&&(e.kind==='activate'||e.kind==='move'||e.kind==='attack'||e.kind==='destroy'||e.kind==='cmd'||e.kind==='damage')){UI.rival.push(e);if(UI.rival.length>8)UI.rival.shift()}
    if(e.kind==='sys'&&/ronda/i.test(e.text)&&/comandos/.test(e.text)){UI.ghosts={};UI.rival=[]}}
  UI.dirty=true}

/* ---------- dibujo ---------- */
function draw(){
  if(!UI.dirty&&!UI.fx.length)return;UI.dirty=false;
  const S=UI.S;ctx.setTransform(DPR,0,0,DPR,0,0);ctx.clearRect(0,0,W,H);
  ctx.save();ctx.translate(W/2,H/2);if(UI.rot&&!UI.h3d){ctx.rotate(Math.PI/2);if(!ctx.__ft){ctx.__ft=ctx.fillText;ctx.fillText=function(t,x,y,m){const M=ctx.getTransform(),a=Math.atan2(M.b,M.a);ctx.save();ctx.translate(x,y);ctx.rotate(-a);ctx.fillText0(t,0,0);ctx.restore()};ctx.fillText0=ctx.__ft;ctx.__st=ctx.strokeText;ctx.strokeText=function(t,x,y){const M=ctx.getTransform(),a=Math.atan2(M.b,M.a);ctx.save();ctx.translate(x,y);ctx.rotate(-a);ctx.__st(t,0,0);ctx.restore()}}}else if(ctx.__ft){ctx.fillText=ctx.__ft;ctx.strokeText=ctx.__st;ctx.__ft=null}ctx.scale(UI.v.k,UI.v.k);ctx.translate(-UI.v.cx,-UI.v.cy);
  // tablero
  if(!UI.h3d){const bg=boardTex();if(bg)ctx.drawImage(bg,0,0,MM.W,MM.H);else{const g=ctx.createRadialGradient(MM.W/2,MM.H/2,50,MM.W/2,MM.H/2,MM.W*0.8);g.addColorStop(0,'#0f1a3a');g.addColorStop(1,'#060a18');ctx.fillStyle=g;ctx.fillRect(0,0,MM.W,MM.H)}}
  ctx.strokeStyle='#26324f';ctx.lineWidth=2/UI.v.k;ctx.strokeRect(0,0,MM.W,MM.H);
  if(MM.WIDE){ctx.save();ctx.strokeStyle='#7cffc455';ctx.lineWidth=2/UI.v.k;ctx.setLineDash([14/UI.v.k,10/UI.v.k]);const sx=MM.setupX();ctx.beginPath();ctx.moveTo(sx[0],0);ctx.lineTo(sx[0],MM.H);ctx.moveTo(sx[1],0);ctx.lineTo(sx[1],MM.H);ctx.stroke();ctx.restore()}
  ctx.setLineDash([6/UI.v.k,8/UI.v.k]);ctx.strokeStyle='#ffffff14';ctx.beginPath();ctx.moveTo(0,MM.DZ());ctx.lineTo(MM.W,MM.DZ());ctx.moveTo(0,MM.H-MM.DZ());ctx.lineTo(MM.W,MM.H-MM.DZ());ctx.stroke();ctx.setLineDash([]);
    if(!S){ctx.restore();return}
  for(const o of S.obstacles){drawObstacle(o);if(o.tok)drawTok(o.x,o.y-16)}
  for(const g of S.gravTok||[]){ctx.save();ctx.fillStyle='rgba(150,90,255,.8)';ctx.strokeStyle='#fff';ctx.lineWidth=2/UI.v.k;ctx.beginPath();ctx.arc(g.x,g.y,11,0,6.29);ctx.fill();ctx.stroke();ctx.restore()}
  for(const m of S.mines||[]){ctx.save();ctx.fillStyle='rgba(255,90,110,.85)';ctx.strokeStyle='#fff';ctx.lineWidth=2/UI.v.k;ctx.beginPath();ctx.arc(m.x,m.y,9,0,6.29);ctx.fill();ctx.stroke();ctx.restore()}
  if(S.obj&&S.obj.tokens)for(const t of S.obj.tokens)drawTok(t.x,t.y);
  if(S.obj&&S.obj.corona){const c=S.obj.corona;ctx.save();ctx.strokeStyle='#ffb020';ctx.lineWidth=10;ctx.globalAlpha=0.7;ctx.beginPath();if(c==='T'){ctx.moveTo(0,0);ctx.lineTo(MM.W,0)}else if(c==='B'){ctx.moveTo(0,MM.H);ctx.lineTo(MM.W,MM.H)}else if(c==='L'){ctx.moveTo(0,0);ctx.lineTo(0,MM.H)}else{ctx.moveTo(MM.W,0);ctx.lineTo(MM.W,MM.H)}ctx.stroke();ctx.restore()}
  if(S.obj&&S.obj.id==='jamming_barrier'&&S.obj.tokens&&S.obj.tokens.length===2){const T=S.obj.tokens;ctx.save();ctx.strokeStyle='#ffe06688';ctx.setLineDash([8,8]);ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(T[0].x,T[0].y);ctx.lineTo(T[1].x,T[1].y);ctx.stroke();ctx.restore()}
  drawGhosts();
  drawSelectionAids();
  if(S.phase==='deploy')drawDeployAids();
  const pre=S.phase==='setup'||S.phase==='obs';
  for(const s of S.ships)if(!s.destroyed&&s.placed!==false&&!pre)tweened(s,drawShip);
  for(const q of S.sqs)if(!q.destroyed&&q.placed!==false&&!pre)tweened(q,drawSq);
  drawDeployPreview();
  drawFx();drawManeuverPreview();
  ctx.restore();
  if(UI.fx.length)UI.dirty=true}
/* carta de la unidad seleccionada: miniatura sobre el tablero; al tocarla se ven la nave, el comandante y las mejoras */
function unitCards(o){const L=[];if(A.isShip(o)){const d=A.def(o);L.push(['assets/cards/'+d.card+'.jpg',unitName(o)]);
    if(o.flag&&UI.S.cmdr&&UI.S.cmdr[o.owner])L.push(['assets/cmd/'+UI.S.cmdr[o.owner]+'.jpg','Comandante']);
    for(const g of o.up||[])L.push(['assets/upg/'+g.id+'.jpg',g.name||g.id])}
  else L.push(['assets/sq/'+A.sdef(o).card+'.jpg',unitName(o)]);return L}
function updateChip(){const S=UI.S;let ch=document.getElementById('cardChip');const o=S&&UI.sel!=null?A.byId(S,UI.sel):null;
  if(!o||o.destroyed||o.placed===false){if(ch)ch.classList.add('hidden');return}
  const cs=unitCards(o);if(!ch){ch=document.createElement('div');ch.id='cardChip';(document.getElementById('boardWrap')||document.body).appendChild(ch);
    ch.onclick=()=>{const o2=UI.S&&UI.sel!=null?A.byId(UI.S,UI.sel):null;if(!o2)return;const ov=$('#overlay');ov.classList.remove('hidden');
      ov.innerHTML=`<div class="box cardsbox"><div class="cardstrip">${unitCards(o2).map(c=>`<figure><img src="${c[0]}" alt="" onerror="this.style.display='none'"><figcaption>${c[1]}</figcaption></figure>`).join('')}</div><div class="row" style="margin-top:10px"><button class="b pri" id="ccClose" style="min-height:44px;width:100%">Cerrar</button></div></div>`;
      $('#ccClose').onclick=()=>{ov.classList.add('hidden');ov.innerHTML=''};ov.onclick=e=>{if(e.target===ov){ov.classList.add('hidden');ov.innerHTML=''}}}}
  ch.classList.remove('hidden');const key=cs[0][0]+o.id;if(ch.dataset.k!==key){ch.dataset.k=key;ch.innerHTML=`<img src="${cs[0][0]}" alt="" onerror="this.style.display='none'">${cs.length>1?`<span>${cs.length}</span>`:''}`}}
/* animación suave de movimiento en 2D: la posición dibujada se acerca a la real */
const TW={};
function tweened(o,fn){let t=TW[o.id];const now=performance.now();
  if(!t||Math.hypot(t.x-o.x,t.y-o.y)>700||UI.noTween){t=TW[o.id]={x:o.x,y:o.y,a:o.a==null?0:o.a,t:now}}
  const dt=Math.min(64,now-t.t);t.t=now;const k=1-Math.pow(0.0015,dt/1000);
  const oa=o.a==null?0:o.a;let da=oa-t.a;da=Math.atan2(Math.sin(da),Math.cos(da));
  t.x+=(o.x-t.x)*k;t.y+=(o.y-t.y)*k;t.a+=da*k;
  const moving=Math.hypot(o.x-t.x,o.y-t.y)>0.4||Math.abs(da)>0.004;
  if(!moving){t.x=o.x;t.y=o.y;t.a=oa;return fn(o)}
  UI.dirty=true;const sx=o.x,sy=o.y,sa=o.a;o.x=t.x;o.y=t.y;if(sa!=null)o.a=t.a;try{fn(o)}finally{o.x=sx;o.y=sy;o.a=sa}}
let starsArr=null;
function stars(){if(!starsArr){let r=12345;const rr=()=>(r=(r*1664525+1013904223)>>>0)/4294967296;starsArr=[];for(let i=0;i<160;i++)starsArr.push([rr()*MM.W,rr()*MM.H,rr()*1.4+.3,rr()])}
  for(const [x,y,s,a] of starsArr){ctx.fillStyle=`rgba(200,215,255,${0.15+a*0.5})`;ctx.fillRect(x,y,s,s)}}
function drawTok(x,y){ctx.beginPath();ctx.arc(x,y,9,0,6.283);ctx.fillStyle='#ffd24a';ctx.fill();ctx.strokeStyle='#000a';ctx.lineWidth=1.5/UI.v.k;ctx.stroke();ctx.fillStyle='#000';ctx.font='bold 11px system-ui';ctx.textAlign='center';ctx.fillText('◆',x,y+4)}
function drawObstacle(o){ctx.beginPath();o.poly.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.closePath();
  const f={asteroid:'#5b4f45',debris:'#3b4150',station:'#1f6f68',dust:'#6b5a2a88',purrgil:'#5a3c78',rift:'#101030',exogorth:'#7a2e2e'}[o.type];if(!UI.h3d){const pt=window.obsFill&&obsFill(ctx,o.type);ctx.fillStyle=pt||f;ctx.fill();if(pt&&o.type!=='dust'&&o.type!=='rift'){ctx.save();ctx.clip();ctx.strokeStyle='#0008';ctx.lineWidth=8/UI.v.k;ctx.stroke();ctx.restore()}}ctx.strokeStyle=UI.h3d?'#ffffff55':'#ffffff30';ctx.lineWidth=1.5/UI.v.k;ctx.stroke();
  ctx.fillStyle='#fffb';ctx.font=(UI.h3d?'bold 10px':'bold 12px')+' system-ui';ctx.shadowColor='#000';ctx.shadowBlur=4;ctx.textAlign='center';ctx.fillText({asteroid:'Asteroides',debris:'Escombros',station:'Estación',dust:'Polvo',purrgil:'Purrgil',rift:'Grieta grav.',exogorth:'Exogorth'}[o.type],o.x,o.y+3);ctx.shadowBlur=0}
function shipPath(s,d){const dm=G_dims(d);const w=dm.w/2,t=dm.l/2,b=dm.yb;ctx.beginPath();
  if(d.faction!=='rebel'){ctx.moveTo(0,-t);ctx.lineTo(w*0.92,-b+0);ctx.lineTo(w*0.55,-b-0);ctx.lineTo(-w*0.55,-b);ctx.lineTo(-w*0.92,-b);ctx.closePath()}
  else{ctx.moveTo(0,-t);ctx.lineTo(w*0.35,-t+dm.l*0.12);ctx.lineTo(w*0.45,-b-dm.l*0.2);ctx.lineTo(w*0.95,-b-dm.l*0.05);ctx.lineTo(w*0.7,-b);ctx.lineTo(-w*0.7,-b);ctx.lineTo(-w*0.95,-b-dm.l*0.05);ctx.lineTo(-w*0.45,-b-dm.l*0.2);ctx.lineTo(-w*0.35,-t+dm.l*0.12);ctx.closePath()}}
function G_dims(d){return shipDims(d)}
function arcPts(dm){const p=[[-dm.w/2,-dm.l/2],[dm.w/2,-dm.l/2],[dm.w/2,-dm.yb],[-dm.w/2,-dm.yb]];if(dm.huge)p.push([-dm.w/2,-dm.oy],[dm.w/2,-dm.oy]);return p}
function drawShip(s,ghost){
  const d=A.def(s),dm=G_dims(d),c=COL[s.owner];const S=UI.S;
  ctx.save();ctx.translate(s.x,s.y);ctx.rotate(s.a);
  if(ghost)ctx.globalAlpha=0.28;
  // base plástica
  const sp=!UI.h3d&&window.sprImg?sprImg('ships',s.key):null;
  ctx.fillStyle=s.activated?'#1a2238':'#222b45';ctx.strokeStyle=c+(ghost?'':'aa');ctx.lineWidth=2/UI.v.k;
  if(sp){ctx.save();if(s.activated)ctx.globalAlpha*=0.55;ctx.drawImage(sp.img,-sp.hh,-sp.hh,2*sp.hh,2*sp.hh);ctx.restore()}
  ctx.beginPath();ctx.rect(-dm.w/2,-dm.l/2,dm.w,dm.l);if(!UI.h3d&&!sp)ctx.fill();ctx.stroke();
  // token
  if(!UI.h3d&&!sp){ctx.fillStyle=(s.owner?'#16304d':'#4a2418');ctx.fillRect(-dm.w/2+1,-dm.l/2+1,dm.w-2,dm.l-dm.dial-1);
  // casco
  shipPath(s,d);ctx.fillStyle=(s.owner?'#9cc7ee':'#e6b9a5');ctx.fill();ctx.strokeStyle='#0008';ctx.lineWidth=1/UI.v.k;ctx.stroke()}
  // arcos
  ctx.strokeStyle='#ffffffaa';ctx.lineWidth=1/UI.v.k;ctx.beginPath();const O=[0,-dm.oy];
  for(const [x,y] of arcPts(dm)){ctx.moveTo(O[0],O[1]);ctx.lineTo(x,y)}ctx.stroke();
  // escudos
  if(!ghost){ctx.fillStyle='#fff';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font=`bold ${Math.max(9,dm.w*0.2)}px system-ui`;
    const pos=dm.huge?{front:[0,-dm.l/2+dm.l*0.08],left:[-dm.w/2+dm.w*0.22,-dm.oy-dm.l*0.2],right:[dm.w/2-dm.w*0.22,-dm.oy-dm.l*0.2],laux:[-dm.w/2+dm.w*0.22,-dm.oy+dm.l*0.2],raux:[dm.w/2-dm.w*0.22,-dm.oy+dm.l*0.2],rear:[0,-dm.yb-dm.l*0.05]}:{front:[0,-dm.l/2+dm.l*0.16],left:[-dm.w/2+dm.w*0.2,-dm.oy],right:[dm.w/2-dm.w*0.2,-dm.oy],rear:[0,-dm.yb-dm.l*0.1]};
    for(const k of znU(s)){const v=s.shields[k],mx=d.zones[k].sh;if(sp){ctx.fillStyle='#000c';ctx.beginPath();ctx.arc(pos[k][0],pos[k][1],Math.max(7,dm.w*0.15),0,6.29);ctx.fill()}ctx.fillStyle=v===0?'#ff5d73':v<mx?'#ffcc4d':'#7cffc4';ctx.fillText(v,pos[k][0],pos[k][1])}}
  // indicador de comando revelado / activada
  ctx.restore();
  if(!ghost){ctx.save();ctx.translate(s.x,s.y);
    ctx.fillStyle='#000a';const wy=dm.l/2+9;const label=short(d.name);ctx.font=`bold ${11}px system-ui`;ctx.textAlign='center';
    ctx.fillStyle=c;ctx.fillText((s.flag?'★ ':'')+label+(s.rev?' · '+({nav:'N',sq:'E',rep:'R',con:'C'})[s.rev]:''),0,-dm.l/2-8-(UI.sel===s.id?6:0));
    if(s.dmg.length){ctx.fillStyle='#ff5d73';ctx.fillText('♥'+(s.hmax-s.dmg.length),0,dm.l/2+18)}
    ctx.restore();
    if(UI.sel===s.id){ctx.save();ctx.translate(s.x,s.y);ctx.rotate(s.a);ctx.strokeStyle='#fff';ctx.setLineDash([5,4]);ctx.lineWidth=2/UI.v.k;ctx.strokeRect(-dm.w/2-5,-dm.l/2-5,dm.w+10,dm.l+10);ctx.restore()}
    if(S.act&&S.act.ship===s.id){ctx.save();ctx.translate(s.x,s.y);ctx.strokeStyle='#ffe066';ctx.lineWidth=3/UI.v.k;ctx.beginPath();ctx.arc(0,0,Math.hypot(dm.w,dm.l)/2+8,0,6.29);ctx.stroke();ctx.restore()}}}
function drawSq(q,ghost){const d=A.sdef(q),c=COL[q.owner];ctx.save();ctx.translate(q.x,q.y);if(ghost)ctx.globalAlpha=0.3;
  const sp=!UI.h3d&&window.sprImg?sprImg('sqs',q.key):null;
  if(sp){let fa=q.owner?Math.PI:0,bd=1e9;for(const o of UI.S.ships.concat(UI.S.sqs)){if(o.owner===q.owner||o.destroyed||o.placed===false)continue;const dd=Math.hypot(o.x-q.x,o.y-q.y);if(dd<bd){bd=dd;fa=Math.atan2(o.x-q.x,-(o.y-q.y))}}
    ctx.save();ctx.rotate(fa);if(q.activated)ctx.globalAlpha*=0.55;ctx.drawImage(sp.img,-sp.hh,-sp.hh,2*sp.hh,2*sp.hh);ctx.restore();ctx.beginPath();ctx.arc(0,0,MM.SQ_R,0,6.29);ctx.strokeStyle=c;ctx.lineWidth=2.4/UI.v.k;ctx.stroke();
    ctx.fillStyle='#000c';ctx.beginPath();ctx.arc(0,MM.SQ_R*0.55,8,0,6.29);ctx.fill();ctx.fillStyle=q.hull<d.hull?'#ffcc4d':'#9fe';ctx.font='bold 11px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(q.hull,0,MM.SQ_R*0.55+1);ctx.restore();
    if(!ghost&&UI.sel===q.id){ctx.save();ctx.strokeStyle='#fff';ctx.setLineDash([4,3]);ctx.lineWidth=2/UI.v.k;ctx.beginPath();ctx.arc(q.x,q.y,MM.SQ_R+5,0,6.29);ctx.stroke();ctx.restore()}
    if(!ghost&&UI.S.sqAct&&UI.S.sqAct.id===q.id){ctx.save();ctx.strokeStyle='#ffe066';ctx.lineWidth=3/UI.v.k;ctx.beginPath();ctx.arc(q.x,q.y,MM.SQ_R+7,0,6.29);ctx.stroke();ctx.restore()}
    return}
  ctx.beginPath();ctx.arc(0,0,MM.SQ_R,0,6.29);ctx.fillStyle=q.activated?'#1b2238':(q.owner?'#17344f':'#4a2619');ctx.fill();ctx.strokeStyle=c;ctx.lineWidth=2.4/UI.v.k;ctx.stroke();
  ctx.fillStyle='#fff';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 12px system-ui';
  const ab={xwing:'X',ywing:'Y',awing:'A',hwk:'H',scurrg:'S',tie:'T',tiebomb:'B',tieint:'I',bwing:'B',yt1300:'YT',yt2400:'YT',aggr:'AG',yv666:'YV',firespray:'F',tieadv:'TA',jumpm:'JM',delta:'D',arc170:'AR',v19:'V',ywingr:'Y',vulture:'Vu',hyena:'Hy',tri:'Tr',belbul:'Bb'}[q.key]||d.name[0];if(UI.h3d&&!ghost){ctx.font='bold 13px system-ui';ctx.fillStyle=q.hull<d.hull?'#ffcc4d':'#9fe';ctx.fillText(q.hull,0,MM.SQ_R+10)}
  else{ctx.fillText(ab,0,-3);
  ctx.font='bold 10px system-ui';ctx.fillStyle=q.hull<d.hull?'#ffcc4d':'#9fe';ctx.fillText(q.hull,0,8)}ctx.restore();
  if(!ghost&&UI.sel===q.id){ctx.save();ctx.strokeStyle='#fff';ctx.setLineDash([4,3]);ctx.lineWidth=2/UI.v.k;ctx.beginPath();ctx.arc(q.x,q.y,MM.SQ_R+5,0,6.29);ctx.stroke();ctx.restore()}
  if(!ghost&&UI.S.sqAct&&UI.S.sqAct.id===q.id){ctx.save();ctx.strokeStyle='#ffe066';ctx.lineWidth=3/UI.v.k;ctx.beginPath();ctx.arc(q.x,q.y,MM.SQ_R+7,0,6.29);ctx.stroke();ctx.restore()}}
function drawGhosts(){const S=UI.S;
  for(const id in UI.ghosts){const g=UI.ghosts[id];const o=A.byId(S,+id);if(!o||o.destroyed)continue;
    const col=g.rival?'#ff4fd8':'#ffffff55';
    // línea de trayectoria + silueta de origen sombreada
    ctx.save();ctx.strokeStyle=col;ctx.lineWidth=2.5/UI.v.k;ctx.setLineDash([8/UI.v.k,6/UI.v.k]);ctx.beginPath();ctx.moveTo(g.from.x,g.from.y);ctx.lineTo(o.x,o.y);ctx.stroke();ctx.restore();
    if(A.isShip(o)){const sv={x:o.x,y:o.y,a:o.a};o.x=g.from.x;o.y=g.from.y;o.a=g.from.a;drawShip(o,true);o.x=sv.x;o.y=sv.y;o.a=sv.a;
      ctx.save();ctx.strokeStyle=col;ctx.lineWidth=2/UI.v.k;ctx.translate(o.x,o.y);ctx.rotate(o.a);const dm=G_dims(A.def(o));ctx.strokeRect(-dm.w/2-3,-dm.l/2-3,dm.w+6,dm.l+6);ctx.restore()}
    else{const sv=[o.x,o.y];o.x=g.from.x;o.y=g.from.y;drawSq(o,true);o.x=sv[0];o.y=sv[1];ctx.save();ctx.strokeStyle=col;ctx.lineWidth=2/UI.v.k;ctx.beginPath();ctx.arc(o.x,o.y,MM.SQ_R+4,0,6.29);ctx.stroke();ctx.restore()}}}
function drawFx(){const now=performance.now();UI.fx=UI.fx.filter(f=>now-f.t<2400);
  for(const f of UI.fx){const age=(now-f.t)/2400;ctx.save();
    if(f.a){ctx.globalAlpha=Math.max(0.15,1-age);ctx.strokeStyle=f.rival?'#ff4fd8':f.c;ctx.lineWidth=3/UI.v.k;ctx.setLineDash([10/UI.v.k,5/UI.v.k]);ctx.lineDashOffset=-now/40;ctx.beginPath();ctx.moveTo(f.a[0],f.a[1]);ctx.lineTo(f.b[0],f.b[1]);ctx.stroke()}
    if(f.boom){ctx.globalAlpha=1-age;ctx.strokeStyle='#ffb347';ctx.lineWidth=3/UI.v.k;ctx.beginPath();ctx.arc(f.boom[0],f.boom[1],10+age*40,0,6.29);ctx.stroke();ctx.font=`bold ${14/UI.v.k}px system-ui`;ctx.textAlign='center';ctx.lineWidth=3/UI.v.k;ctx.strokeStyle='#000c';ctx.fillStyle='#ffe';const ty=f.boom[1]-(14+age*20)/UI.v.k*0.6,tx=f.boom[0],tl='−'+f.n;ctx.strokeText(tl,tx,ty);ctx.fillText(tl,tx,ty)}
    ctx.restore()}}
function drawSelectionAids(){const S=UI.S;if(!S)return;const p=me();
  // objetivos válidos de ataque
  if(S.act&&S.act.step==='attack'&&UI.atkZone&&!S.atk){const s=A.byId(S,S.act.ship);const ts=A.legalTargets(S,s,UI.atkZone);
    const zp=A.zonePolys(s)[UI.atkZone];ctx.save();ctx.fillStyle='#ffe06633';ctx.strokeStyle='#ffe066';ctx.lineWidth=1.5/UI.v.k;
    const far=[]; // cuña de arco prolongada
    const dx1=V.sub(zp.c1,zp.o),dx2=V.sub(zp.c2,zp.o);const n1=V.mul(dx1,1500/V.len(dx1)),n2=V.mul(dx2,1500/V.len(dx2));
    ctx.beginPath();ctx.moveTo(zp.o[0],zp.o[1]);ctx.lineTo(zp.o[0]+n1[0],zp.o[1]+n1[1]);ctx.lineTo(zp.o[0]+n2[0],zp.o[1]+n2[1]);ctx.closePath();ctx.globalAlpha=0.12;ctx.fill();ctx.globalAlpha=1;ctx.setLineDash([6,6]);ctx.stroke();
    // anillos de alcance
    ctx.setLineDash([]);ctx.strokeStyle='#ffffff22';for(const r of MM.RANGE){ctx.beginPath();ctx.arc(zp.tp[0],zp.tp[1],r+30,0,6.29);ctx.stroke()}
    ctx.restore();
    for(const t of ts){ctx.save();ctx.strokeStyle='#ff5d73';ctx.lineWidth=3/UI.v.k;ctx.beginPath();ctx.arc(t.o.x,t.o.y,(A.isShip(t.o)?60:28),0,6.29);ctx.stroke();ctx.restore()}}
  if(S.sqAct&&!S.atk&&UI.mode==='sqMove'){const q=A.byId(S,S.sqAct.id);ctx.save();ctx.strokeStyle='#7cffc4';ctx.setLineDash([6,5]);ctx.lineWidth=2/UI.v.k;ctx.beginPath();ctx.arc(q.x,q.y,MM.DIST[A.sdef(q).sp-1],0,6.29);ctx.stroke();ctx.restore()}
  if(UI.sel!=null&&!S.atk){const o=A.byId(S,UI.sel);if(o&&A.isShip(o)&&UI.showArcs){ctx.save();ctx.strokeStyle='#ffffff20';for(const r of MM.RANGE){ctx.beginPath();ctx.arc(o.x,o.y,r+60,0,6.29);ctx.stroke()}ctx.restore()}}}
function drawDeployAids(){const p=me();if(p==null)return;ctx.save();ctx.fillStyle=COL[p]+'22';ctx.strokeStyle=COL[p]+'88';ctx.setLineDash([8/UI.v.k,6/UI.v.k]);ctx.lineWidth=2/UI.v.k;
  const y0=p===0?MM.H-MM.DZ():0;ctx.fillRect(0,y0,MM.W,MM.DZ());ctx.strokeRect(0,y0,MM.W,MM.DZ());ctx.restore()}
function drawDeployPreview(){const S=UI.S;const d=UI.dep;if(!S||S.phase!=='deploy'||!d||d.x==null)return;const o=A.byId(S,d.id);if(!o)return;
  ctx.save();ctx.globalAlpha=0.75;
  if(A.isShip(o)){const bad=A.canDeployHere(S,o,d.x,d.y,d.a);const dm=G_dims(A.def(o));ctx.translate(d.x,d.y);ctx.rotate(d.a);ctx.fillStyle=bad?'#ff5d73':'#7cffc4';ctx.fillRect(-dm.w/2,-dm.l/2,dm.w,dm.l);ctx.strokeStyle='#fff';ctx.lineWidth=2/UI.v.k;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,-dm.l/2-20);ctx.stroke()}
  else{const bad=A.canDeploySq(S,o,d.x,d.y);ctx.beginPath();ctx.arc(d.x,d.y,MM.SQ_R,0,6.29);ctx.fillStyle=bad?'#ff5d73':'#7cffc4';ctx.fill()}
  ctx.restore()}
function manSide(s){const m=UI.man;if(!m)return 1;const L=A.legalSides(s,m.speed,(m.clicks||[]).slice(0,m.speed));return L.includes(m.side)?m.side:(L[0]||1)}
UI.manSide=manSide;
function drawManeuverPreview(){const S=UI.S;if(!S||!S.act||S.act.step!=='move'||!UI.man||me()===null||S.players[me()].ai)return;
  const s=A.byId(S,S.act.ship);const m=UI.man;const clicks=m.clicks.slice(0,m.speed);
  const side=manSide(s);const path=A.path(s,m.speed,clicks,side);ctx.save();ctx.strokeStyle='#7cffc4';ctx.lineWidth=3/UI.v.k;ctx.beginPath();path.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.stroke();
  for(const p of path){ctx.fillStyle='#7cffc4';ctx.beginPath();ctx.arc(p[0],p[1],3/UI.v.k*1.6,0,6.29);ctx.fill()}
  const pose=A.poseAfter(s,m.speed,clicks,side);const sv={x:s.x,y:s.y,a:s.a};
  const ghost={...s,x:pose.x,y:pose.y,a:pose.a};ctx.globalAlpha=0.55;
  const poly=A.basePoly(ghost);let bad=!A.legalSides(s,m.speed,clicks).length;for(const o of S.ships)if(o!==s&&!o.destroyed&&satOverlap(poly,A.basePoly(o)))bad=true;if(poly.some(p=>p[0]<0||p[1]<0||p[0]>MM.W||p[1]>MM.H))bad=true;
  const dm=G_dims(A.def(s));ctx.translate(pose.x,pose.y);ctx.rotate(pose.a);ctx.fillStyle=bad?'#ff5d73':'#7cffc4';ctx.fillRect(-dm.w/2,-dm.l/2,dm.w,dm.l);
  // arcos fantasma
  ctx.globalAlpha=0.9;ctx.strokeStyle='#fff';ctx.lineWidth=1/UI.v.k;ctx.beginPath();const O=[0,-dm.oy];for(const [x,y] of arcPts(dm)){ctx.moveTo(O[0],O[1]);ctx.lineTo(x,y)}ctx.stroke();ctx.restore()}

/* ---------- panel ---------- */
const diceFace={H:'✸',C:'✹',A:'◎',B:'·',HC:'✸✹'};
function dieHTML(d,i,click){return `<span class="die ${d.c} ${click?'click':''}" ${click?`data-act="dieClick" data-i="${i}"`:''}>${diceFace[d.f]}</span>`}
function cardImg(o){const k=A.isShip(o)?A.def(o).card:A.sdef(o).card;const dir=A.isShip(o)?'cards':'sq';return `<img class="cardimg" src="assets/${dir}/${k}.jpg" alt="${unitName(o)}" loading="lazy" onerror="this.style.display='none'">`}
function statusHTML(o){
  if(A.isShip(o)){const d=A.def(o);const tokens=o.def.map(t=>`<span class="tok ${t.st}">${TOKI[t.t]}</span>`).join('');
    const cmds=Object.entries(o.toks).filter(([k,v])=>v>0).map(([k])=>`<span class="pill">${CMDI[k]}</span>`).join('')||'<span class="mut small">sin fichas de comando</span>'+Object.entries(o.raid||{}).filter(([k,v])=>v).map(([k])=>`<span class="pill" title="Ficha de asalto" style="border-color:#ff5a6e;color:#ff9bb0">⛔${CMDI[k]}</span>`).join('');
    const dm=o.dmg.map(c=>c.up?`<div class="small"><b style="color:#ff9bb0">${c.n}</b> — ${DAMAGE_TEXT[c.n]}</div>`:'').join('');
    return `<div class="small"><b>${d.name}</b> · velocidad <b>${o.speed}</b> · casco <b>${o.hmax-o.dmg.length}/${o.hmax}</b> (${o.dmg.length} cartas, ${o.dmg.filter(c=>c.up).length} boca arriba)</div>${o.up&&o.up.length?`<div class="small mut">Mejoras: ${o.up.map(x=>UPG[x.id].name).join(', ')}</div>`:''}
     <div class="zone small"><div></div><div>${ZNAME.front}<br><b>${o.shields.front}</b>/${d.zones.front.sh}</div><div></div>
     <div>${ZNAME.left}<br><b>${o.shields.left}</b>/${d.zones.left.sh}</div><div>🛡️</div><div>${ZNAME.right}<br><b>${o.shields.right}</b>/${d.zones.right.sh}</div>
     ${d.size==='huge'?`<div>${ZNAME.laux}<br><b>${o.shields.laux}</b>/${d.zones.laux.sh}</div><div></div><div>${ZNAME.raux}<br><b>${o.shields.raux}</b>/${d.zones.raux.sh}</div>`:''}<div></div><div>${ZNAME.rear}<br><b>${o.shields.rear}</b>/${d.zones.rear.sh}</div><div></div></div>
     <div class="row" style="margin-top:6px">${tokens}</div><div class="row" style="margin-top:4px">${cmds}</div>
     <div class="small mut" style="margin-top:4px">Dials en la pila: ${UI.humans[o.owner]||true?o.dials.length:'?'}</div>${dm}`}
  const d=A.sdef(o);const dt=(o.def||[]).map(t=>`<span class="tok ${t.st}">${TOKI[t.t]}</span>`).join('');const kw=(dt?`<span class="pill">Fichas de defensa ${dt}</span>`:'')+Object.entries(d.kw).map(([k,v])=>`<span class="pill">${({aias:'AI: Anti-Squadron',aibat:'AI: Battery',ign:'Ignora Escort y Counter'})[k]||k}${v>1?' '+v:''}</span>`).join('');
  const eng=A.engaged(UI.S,o).length;
  return `<div class="small"><b>${d.name}</b> · casco ${o.hull}/${d.hull} · velocidad ${d.sp} · antiescuadrón ${d.as.b||0}🔵 · batería ${(d.bat.r||0)?d.bat.r+'🔴':''}${(d.bat.b||0)?d.bat.b+'🔵':''}${(d.bat.k||0)?d.bat.k+'⚫':''}</div><div class="row" style="margin-top:4px">${kw}${eng?'<span class="pill" style="background:#5a2438">trabado</span>':''}</div>`}
function openAsk(S){const q=S.ask;if(!q)return;UI.askOpen=true;const o=$('#overlay');o.classList.remove('hidden');
  const multi=q.multi,sel=new Set();
  const tiles=!multi&&q.opts.filter(x=>typeof SQUADS!=='undefined'&&SQUADS[x.id]).length>=3;
  if(tiles){const parts=q.title.split(' — ');const head=parts[0],stat=parts.slice(1).join(' — ');const sq=x=>SQUADS[x.id];
    o.innerHTML=`<div class="box tilebox"><div class="tbhead"><b>${head}</b>${stat?`<div class="small mut">${stat}</div>`:''}<div class="small mut">${S.players[q.p].name}</div></div>
      <div class="tilegrid">${q.opts.filter(x=>sq(x)).map(x=>`<button class="tile" data-ask="${x.id}"><img src="assets/sq/${sq(x).card}.jpg" alt="" loading="lazy" onerror="this.style.display='none'"><span class="tn">${sq(x).name.replace(/ Squadron$/,'')}</span><span class="tp">${sq(x).pts} pts</span></button>`).join('')}</div>
      ${q.opts.filter(x=>!sq(x)).length?`<div class="row" style="flex-wrap:wrap;gap:6px;margin-top:8px">${q.opts.filter(x=>!sq(x)&&x.id!=='done').map(x=>`<button class="b" data-ask="${x.id}">${x.label}</button>`).join('')}</div>`:''}
      <div class="tbfoot">${q.opts.some(x=>x.id==='done')?'<button class="b pri" data-ask="done" style="width:100%;min-height:48px">✔ Terminar la selección</button>':'<div class="small mut" style="text-align:center">Toca una carta para añadirla</div>'}</div></div>`;
    const done0=id=>{const r=A.answer(S,id);if(r&&r.err){toast(r.err);return}UI.askOpen=false;o.classList.add('hidden');UI.dirty=true;saveLocal();render()};
    o.querySelectorAll('[data-ask]').forEach(e=>e.onclick=()=>done0(e.dataset.ask));return}
  const draw=()=>{o.innerHTML=`<div class="box askbox"><h2 style="margin-top:0">${q.title}</h2>${q.sub?`<div class="small" style="margin:4px 0">${q.sub}</div>`:''}<div class="small mut">${S.players[q.p].name}${multi?` · elige ${multi.min?multi.min+'–':'hasta '}${multi.max||q.opts.length}`:''}</div>
    <div class="row" style="margin-top:10px;flex-wrap:wrap;gap:6px">${q.opts.map(x=>`<button class="b ${multi?(sel.has(x.id)?'pri':''):(x.id==='none'?'':'pri')}" data-ask="${x.id}">${multi&&sel.has(x.id)?'✔ ':''}${x.label}</button>`).join('')}</div>
    ${multi?`<div class="row" style="margin-top:12px"><button class="b pri" data-ok="1">Confirmar</button><button class="b" data-skip="1"${multi.min?' disabled':''}>Omitir</button></div>`:''}</div>`;
    const done=id=>{const r=A.answer(S,id);if(r&&r.err){toast(r.err);return}UI.askOpen=false;o.classList.add('hidden');UI.dirty=true;saveLocal();render()};
    o.querySelectorAll('[data-ask]').forEach(e=>e.onclick=()=>{const id=e.dataset.ask;if(!multi)return done(id);if(sel.has(id))sel.delete(id);else if(!multi.max||sel.size<multi.max)sel.add(id);draw()});
    const ok=o.querySelector('[data-ok]');if(ok)ok.onclick=()=>{if(sel.size<(multi.min||0))return;done([...sel].join(',')||'none')};
    const sk=o.querySelector('[data-skip]');if(sk)sk.onclick=()=>done('none')};
  draw()}
function render(){
  const S=UI.S;const panel=$('#panel');if(!S){panel.innerHTML='';UI._ph=null;return}
  if(S.ask&&!S.players[S.ask.p].ai&&!UI.askOpen&&!S.ask.map)setTimeout(()=>openAsk(S),0);
  {const mq=S.ask&&S.ask.map&&!S.players[S.ask.p].ai;let mb=document.getElementById('mapAsk');if(mq){if(!mb){mb=document.createElement('div');mb.id='mapAsk';mb.style.cssText='position:absolute;left:8px;right:58px;top:8px;z-index:40;background:#0b1d33f2;border:1px solid #4aa3ff;border-radius:10px;padding:8px 10px;color:#fff;font-size:13px;line-height:1.35';(document.getElementById('boardWrap')||document.body).appendChild(mb)}
   const q=S.ask;const key=q.id+':'+q.title;if(mb.dataset.k!==key){mb.dataset.k=key;mb.innerHTML=`<b>${q.title}</b>${q.sub?'<div class="small">'+q.sub+'</div>':''}<div class="row" style="margin-top:6px;gap:6px;flex-wrap:wrap">${q.opts.map(x=>`<button class="b" data-mapask="${x.id}">${x.label}</button>`).join('')}</div>`;mb.querySelectorAll('[data-mapask]').forEach(e=>e.onclick=()=>{const r=A.answer(S,e.dataset.mapask);if(r&&r.err){toast(r.err);return}consumeEvents();saveLocal();UI.dirty=true;render()})}}else if(mb)mb.remove()}
  // cabecera
  const pn={deploy:'Despliegue',command:'Fase de comandos',ship:'Fase de naves',squadron:'Fase de escuadrones',over:'Fin de la partida',setup:'Preparación'}[S.phase];
  $('#phaseName').textContent=`R${S.round}${S.unlimited?'':'/6'} · ${pn}`;const p=actorOf(S);
  $('#phaseSub').textContent=S.phase==='over'?'':p!=null?`Turno: ${S.players[p].name}${S.players[p].ai?' (IA)':''}`:'';
  try{updateChip()}catch(e){}
  const sc=A.score(S);const vtx=S.obj&&OBJ.defs[S.obj.id].val?(i=>` <small>◆${S.obj.vt[i]}</small>`):(()=>'');$('#scoreBar').innerHTML=`<span class="sc p0">${S.players[0].name.slice(0,3)} ${sc[0]}${vtx(0)}</span><span class="sc p1">${S.players[1].name.slice(0,3)} ${sc[1]}${vtx(1)}</span>${S.obj?`<span class="sc" id="objChip" style="cursor:pointer">🎯 ${OBJ.defs[S.obj.id].name}</span>`:''}`;if($('#objChip'))$('#objChip').onclick=()=>showObj(S);
  if(S.phase==='objective'&&$('#overlay').classList.contains('hidden'))openObjPick(S);
  // etiqueta de rival
  const rt=$('#rivalTag');if(UI.rival.length&&UI.humans[0]&&S.players[1].ai){rt.classList.remove('hidden');rt.innerHTML='<b>Rival:</b> '+UI.rival.slice(-1).map(e=>e.text).join('')}else rt.classList.add('hidden');
  let h='';
  const hp=(p!=null&&!S.players[p].ai)?p:null;
  if(S.phase==='over'){h+=`<div class="card"><h3>Fin de la partida</h3><div style="font-size:18px"><b>${S.players[S.winner].name}</b> gana</div><div class="mut">Puntuación: ${S.scores[0]} – ${S.scores[1]}</div><div class="row" style="margin-top:8px"><button class="b pri" data-act="menu">Nueva partida</button></div></div>`}
  else if(hp==null){h+=`<div class="card"><h3>Turno de la IA</h3><div class="mut">${S.players[p]?.name||''} está pensando…</div></div>`}
  else h+=actionPanel(S,hp);
  // seleccionado
  const so=UI.sel!=null?A.byId(S,UI.sel):null;
  if(so&&!so.destroyed){const nm=(A.def(so)&&A.def(so).name)||so.name||'Nave';h+=UI.selOpen?`<div class="card"><h3 data-act="togSel" class="tgh">Seleccionado <span>▴</span></h3>${statusHTML(so)}<div style="margin-top:8px">${cardImg(so)}</div></div>`:`<div class="card cmp" data-act="togSel"><b>${nm}</b><span class="mut"> · ver estado y carta</span><span class="chev">▾</span></div>`}
  const lastE=S.log[S.log.length-1];if(!UI.logOpen)h+=`<div class="card cmp" data-act="togLog"><span class="mut">Historial ·</span> ${lastE?lastE.text:''}<span class="chev">▾</span></div>`;else h+=`<div class="card"><h3 data-act="togLog" class="tgh">Historial <span>▴</span></h3><div class="log" id="log">${S.log.slice(-60).filter((e,i,L)=>!(i&&L[i-1].text===e.text)).map((e,i)=>`<div class="${e.who!=null?'p'+e.who:'sys'} ${e.who!=null&&S.players[e.who].ai?'rival':''}" ${e.id||e.att?`data-act="focus" data-id="${e.id||e.att}"`:''}>${e.text}</div>`).join('')}</div></div>`;
  {const sd=$('#side');if(sd)sd.classList.toggle('tall',!!UI.man)}
  if(window.TUT&&TUT.on)setTimeout(()=>TUT.tick(),0);if(window.UX)UX.autoTick();
  if(UI._ph!==h){UI._ph=h;panel.innerHTML=h;const lg=$('#log');if(lg)lg.scrollTop=1e6}}
function btn(act,label,cls='',extra=''){return `<button class="b ${cls}" data-act="${act}" ${extra}>${label}</button>`}
const GEN_OFF=new Set(['Chart Officer','Damage Control Officer','Defense Liaison','Engineering Captain','Expert Shield Tech','Flight Commander','Intel Officer','Navigation Officer','Skilled First Officer','Strategic Adviser','Support Officer','Tactical Expert','Veteran Captain','Weapons Liaison','Wing Commander','Clone Navigation Officer','T-Series Tactical Droid','TI-99']);
const uniqUp=id=>{const x=UPG[id];if(!x)return false;return UPGUNIQ.includes(id)||x.type==='title'||(x.type==='officer'&&!GEN_OFF.has(x.name))};window.uniqUp=uniqUp; /* RRG: nombres únicos (•) */
function obsAsk(S,att,t,again,d){ /* RRG Obstruida: el atacante (humano) elige qué dado quita */
  if(d&&d.obsOk){t.rmColor=UI.obsColor||null;UI.obsColor=null;return false}if(!t.m||!t.m.obstructed||S.players[att.owner].ai)return false;
  const cols=[...new Set(t.pool)];if(cols.length<2)return false;const N={r:'rojo',b:'azul',k:'negro'};
  const o=$('#overlay');o.classList.remove('hidden');
  o.innerHTML=`<div class="box"><h2>Ataque obstruido</h2><p>Quita 1 dado de tu reserva antes de tirar:</p><div class="col">${cols.map(c=>`<button class="b" data-c="${c}">Quitar un dado ${N[c]}</button>`).join('')}</div></div>`;
  o.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{UI.obsColor=b.dataset.c;o.classList.add('hidden');again()});return true}
function actionPanel(S,p){
  if(S.phase==='obs')return obsPanel(S,p);
  if(S.phase==='deploy')return deployPanel(S,p);
  if(S.phase==='command')return commandPanel(S,p);
  if(S.atk)return attackPanel(S,p);
  if(S.hanMode&&S.sqAct)return sqPanel(S,p);
  if(S.phase==='ship')return shipPanel(S,p);
  if(S.phase==='squadron')return sqPanel(S,p);return ''}
function obsPanel(S,p){const N={asteroid:'Asteroides',debris:'Escombros',station:'Estación'};const t=UI.obsT&&S.obsLeft.includes(UI.obsT)?UI.obsT:S.obsLeft[0];UI.obsT=t;
  return `<div class="card"><h3>${S.players[p].name}: coloca un obstáculo</h3><div class="mut small">Elige el tipo y toca el tablero (dentro del área de preparación, más allá de distancia 3 de los bordes y de distancia 1 de otro obstáculo). Quedan ${S.obsLeft.length}.</div><div class="row" style="margin-top:8px">${[...new Set(S.obsLeft)].map(k=>`<button class="b sm ${k===t?'pri':''}" data-act="obsPick" data-t="${k}">${N[k]} (${S.obsLeft.filter(x=>x===k).length})</button>`).join('')}</div></div>`}
function deployPanel(S,p){const un=S.ships.filter(s=>s.owner===p&&s.placed===false),us=S.sqs.filter(q=>q.owner===p&&q.placed===false);const d=UI.dep;
  let h=`<div class="card"><h3>${S.players[p].name}: despliegue</h3><div class="mut small">Un turno = 1 nave o 2 escuadrones. Naves en tu zona (franja coloreada); escuadrones a distancia 1-2 de una nave amiga (1-3 con Rapid Deployment). Elige una pieza y toca el tablero para situarla.</div>`;
  if(!S.dep.sq&&un.length)h+=`<div class="col" style="margin-top:8px">${un.map(s=>`<button class="b sm ${d&&d.id===s.id?'pri':''}" data-act="depPick" data-id="${s.id}">${A.def(s).name}</button>`).join('')}</div>`;
  if(us.length)h+=`<div class="mut small" style="margin-top:8px">Escuadrones (${S.dep.sq}/2 este turno)</div><div class="row" style="margin-top:4px">${us.map(q=>`<button class="b sm ${d&&d.id===q.id?'pri':''}" data-act="depPick" data-id="${q.id}">${A.sdef(q).name}</button>`).join('')}</div>`;
  if(d&&A.isShip(A.byId(S,d.id))){const sh=A.byId(S,d.id);const sps=Object.keys(A.def(sh).speed).map(Number);
    h+=`<div class="row" style="margin-top:8px"><span class="mut small">Rotar</span><button class="b sm" data-act="depRot" data-d="-15">⟲ 15°</button><button class="b sm" data-act="depRot" data-d="15">⟳ 15°</button><span class="mut small">Vel.</span>${sps.map(v=>`<button class="b sm ${d.speed===v?'pri':''}" data-act="depSpeed" data-v="${v}">${v}</button>`).join('')}</div>
    <div class="row" style="margin-top:8px"><button class="b pri" data-act="depOk" ${d.x==null?'disabled':''}>Colocar nave</button></div>`}
  return h+'</div>'}
function commandPanel(S,p){
  const need=A.needsDials(S,p);if(!need.length)return `<div class="card"><h3>Comandos</h3><button class="b pri" data-act="sendDials">Confirmar</button></div>`;
  let h=`<div class="card"><h3>${S.players[p].name}: asigna los comandos</h3><div class="mut small">Cada nave necesita tantos dials como su valor de comando. El primero que pongas es el que se revelará antes.${UI.humans[0]&&UI.humans[1]?' <b>Que el rival no mire la pantalla.</b>':''}</div>`;
  for(const {ship:s,need:n} of need){const sel=UI.cmdSel[s.id]||(UI.cmdSel[s.id]=[]);
    h+=`<div class="card" style="margin-top:8px"><b>${A.def(s).name}</b> <span class="mut small">(pila actual: ${s.dials.length})</span>`;
    for(let i=0;i<n;i++){h+=`<div class="cmdrow"><span class="mut small">Dial ${i+1}</span>${['nav','sq','rep','con'].map(c=>{const t=String(CMDI[c]).split(' ');return `<button class="b cmdb ${sel[i]===c?'pri':''}" data-act="setCmd" data-ship="${s.id}" data-i="${i}" data-c="${c}"><span>${t[0]}</span><small>${t.slice(1).join(' ')}</small></button>`}).join('')}</div>`}
    h+=`</div>`}
  const ready=need.every(({ship:s,need:n})=>{const sel=UI.cmdSel[s.id]||[];for(let i=0;i<n;i++)if(!sel[i])return false;return true});
  h+=`<div class="row stkrow" style="margin-top:8px"><button class="b pri" data-act="sendDials" ${ready?'':'disabled'}>Confirmar comandos</button></div></div>`;return h}
function shipPanel(S,p){
  if(!S.act){const un=A.unactivated(S,p);
    return `<div class="card"><h3>Activa una nave</h3><div class="mut small">Toca una nave en el tablero o elige aquí.</div><div class="col" style="margin-top:8px">${un.map(s=>`<button class="b" data-act="activate" data-id="${s.id}">${A.def(s).name} <span class="mut small">· ${s.dials.length?'dial oculto':''}</span></button>`).join('')}
    ${A.armedStationCan&&A.armedStationCan(S,p)?btn('armedSt','Atacar con la estación armada (en lugar de activar una nave)','pri'):''}
    ${A.sadvCands&&A.sadvCands(S,p).length?btn('sadv','Strategic Adviser: agotar para que el oponente active una nave','warn'):''}
    ${A.canPass(S,p)?btn('pass','Pasar turno (ficha de pase: '+S.players[p].pass+')','warn'):''}</div></div>`}
  const s=A.byId(S,S.act.ship);const d=A.def(s);let h=`<div class="card"><h3>${d.name}</h3>`;
  h+=`<div class="row"><span class="pill">Dial revelado: ${s.rev?CMDI[s.rev]:'—'}${s.revUsed?' (gastado)':''}</span>${Object.entries(s.toks).filter(([k,v])=>v>0).map(([k])=>`<span class="pill">Ficha ${CMDI[k]}</span>`).join('')}</div>`;
  if(S.cmdSq){const c=S.cmdSq;h+=`<div class="mut small" style="margin-top:6px">Comando Escuadrón: quedan <b>${c.left}</b> activaciones. ${S.sqAct?'Termina el escuadrón actual.':'Toca un escuadrón amigo a distancia cerca-medio.'}</div>`;
    if(!S.sqAct)h+=`<div class="col" style="margin-top:6px">${A.cmdSqCandidates(S).map(q=>`<button class="b sm" data-act="cmdSqPick" data-id="${q.id}">${A.sdef(q).name}</button>`).join('')||'<span class="mut small">Ninguno disponible</span>'}${btn('endCmdSq','Terminar comando','warn')}</div>`;
    else h+=sqActivationPanel(S,p);return h+'</div>'}
  if(S.act.rep){const r=S.act.rep;h+=`<div style="margin-top:6px"><b>Reparar</b>: ${r.left} puntos de ingeniería</div><div class="col" style="margin-top:6px">`;
    h+=`<div class="row">Mover escudo (1): <select id="repFrom">${znU(s).map(z=>`<option value="${z}">${ZNAME[z]} (${s.shields[z]})</option>`).join('')}</select>→<select id="repTo">${znU(s).map(z=>`<option value="${z}">${ZNAME[z]} (${s.shields[z]})</option>`).join('')}</select>${btn('repMove','Mover','sm')}</div>`;
    h+=`<div class="row">Recuperar escudo (2): ${znU(s).map(z=>`<button class="b sm" data-act="repShield" data-z="${z}" ${s.shields[z]>=d.zones[z].sh+((s.up||[]).some(u=>u.id==='auxiliaryshieldsteam')&&(z==='left'||z==='right')&&d.zones[z].sh<4?1:0)?'disabled':''}>${ZNAME[z]}</button>`).join('')}</div>`;
    if(A.holoCan&&A.holoCan(S,s))h+=`<div class="row">HoloNet (2 pts): <button class="b sm" data-act="repHolo">${s.owner===S.first?'Colocar una ficha':'Retirar una ficha (+1 victoria)'}</button></div>`
    if(A.mineTargets){const ts=A.mineTargets(S,s);if(ts.length)h+=`<div class="row">Minería (estación 3 pts, campo de polvo 2 pts → 1 ficha de victoria): ${ts.map(x=>`<button class="b sm" data-act="repMine" data-i="${x.i}">${x.o.type==='station'?'Estación':'Polvo'}</button>`).join('')}</div>`}
    if(A.yularenTargets&&S.cmdr&&S.cmdr[s.owner]==='admiralyularen'&&s.flag){const ts=A.yularenTargets(S,s);if(ts.length)h+=`<div class="row">Yularen (2 pts: +1 casco a un escuadrón): ${ts.map(q=>`<button class="b sm" data-act="repSq" data-id="${q.id}">${A.sdef(q).name} (${q.hull})</button>`).join('')}</div>`}
    if(A.hasUp&&A.hasUp(s,'wattambor'))h+=`<div class="row">Wat Tambor (+2 puntos por escudo, máx. 2): ${znU(s).filter(k=>s.shields[k]>0).map(k=>`<button class="b sm" data-act="repTam" data-z="${k}">${ZNAME[k]||k} (${s.shields[k]})</button>`).join('')||'<span class="mut small">sin escudos</span>'}</div>`;
    if(A.hasUp&&A.hasUp(s,'wattambor'))for(const o of S.ships.filter(o=>o!==s&&!o.destroyed&&o.owner===s.owner&&G.polyDist(A.basePoly(s),A.basePoly(o))<=G.MM.DIST[4]))h+=`<div class="row">Tambor · ${A.def(o).name}: ${znU(o).filter(k=>o.shields[k]>0).map(k=>`<button class="b sm" data-act="repTamO" data-s="${o.id}" data-z="${k}">${ZNAME[k]||k} (${o.shields[k]})</button>`).join('')||'<span class="mut small">sin escudos</span>'}</div>`
    h+=`<div class="row">Reparar casco (3): ${s.dmg.map((c,i)=>`<button class="b sm" data-act="repHull" data-i="${i}">${c.up?c.n:'carta '+(i+1)}</button>`).join('')||'<span class="mut small">sin daño</span>'}</div>${btn('repDone','Terminar reparación','warn')}</div></div>`;return h}
  if(S.act.step==='reveal'){
    h+=`<div class="col" style="margin-top:8px">`;
    if(s.rev&&!s.revUsed)h+=btn('dialTok','Convertir el dial en ficha de comando','sm');
    if(s.rev2&&s.revUsed)h+=btn('nextDial','Usar el dial adicional (destino): '+A.cmdName(s.rev2),'sm');
    if(S.camp&&S.camp.rit&&window.RITRBT&&s.rev&&!s.revUsed&&RITRBT.canRetreat(S,s))h+=btn('retreat','🚀 Retirada a hiperespacio (descarta el dial)','sm');
    if(s.psq&&!s.sqUsed)h+=btn('cmdSqP',`Resolver Escuadrón (Pursuant: ${d.sq})`,'');
    if(s.rev==='sq'&&!s.revUsed&&!s.sqUsed||s.toks.sq>0&&!s.sqUsed)h+=btn('cmdSq',`Resolver Escuadrón (${s.rev==='sq'&&!s.revUsed?'dial: '+d.sq+(s.toks.sq?' + ficha':''):'ficha: 1'})`,'');
    if(s.rev==='rep'&&!s.revUsed&&!s.repUsed||s.toks.rep>0&&!s.repUsed)h+=btn('cmdRep',`Resolver Reparar (${s.rev==='rep'&&!s.revUsed?'dial':'ficha'})`,'');
    h+=btn('toAttack','Continuar a los ataques →','pri')+`</div>`;return h+'</div>'}
  if(S.act.step==='attack'){
    h+=`<div class="mut small" style="margin-top:6px">Ataques: ${s.shipAtks}/${d.size==='huge'?3:2} · elige una zona del casco para atacar desde ella.</div><div class="row" style="margin-top:6px">`;
    for(const z of znU(s)){const chn=!!(s.cu&&s.cu.sqChain&&s.cu.sqChain.zone===z&&!s.cu.noChain);const used=s.zonesUsed.includes(z)&&!A.hook(S,'zoneReuse',s,z)&&!chn;const n=used?0:A.legalTargets(S,s,z).length;const z_=d.zones[z];
      h+=`<button class="b sm ${UI.atkZone===z?'sel':''}" data-act="atkZone" data-z="${z}" ${n&&(chn||s.shipAtks<(d.size==='huge'?3:2))?'':'disabled'}>${ZNAME[z]} ${z_.r?z_.r+'🔴':''}${z_.b?z_.b+'🔵':''}${z_.k?z_.k+'⚫':''} (${n})</button>`}
    h+=`</div>`;
    if(UI.atkZone){const ts=A.legalTargets(S,s,UI.atkZone);h+=`<div class="col" style="margin-top:8px">${ts.map((t,i)=>`<button class="b sm" data-act="atkGo" data-i="${i}">${A.isShip(t.o)?`${A.def(t.o).name} · ${ZNAME[t.zone]}`:A.sdef(t.o).name} · ${['','cerca','medio','largo'][t.m.band]}${t.m.obstructed?' · obstruido':''} · ${t.pool.map(c=>({r:'🔴',b:'🔵',k:'⚫'})[c]).join('')}</button>`).join('')||'<span class="mut small">Sin objetivos</span>'}</div>`}
    if(A.stationTargets)for(const t of A.stationTargets(S,s))h+=`<div class="row" style="margin-top:6px"><button class="b sm" data-act="stAtk" data-i="${t.i}">Atacar estación (${['','cerca','medio','largo'][t.b]} · ${t.pool.map(c=>({r:'🔴',b:'🔵',k:'⚫'})[c]).join('')})</button></div>`
    h+=`<div class="row" style="margin-top:8px">${btn('toMove','Terminar ataques → mover','pri')}</div>`;return h+'</div>'}
  if(S.act.step==='move')return h+maneuverPanel(S,s)+'</div>';
  if(S.act.step==='done'){h+=`<div class="mut small" style="margin-top:6px">Maniobra completada.</div><div class="row" style="margin-top:8px">${(A.hasUp&&A.hasUp(s,'flightcommander')&&!s.sqUsed&&(s.rev==='sq'&&!s.revUsed||s.toks.sq>0))?btn('cmdSq','Resolver Escuadrón (Flight Commander)',''):''}${btn('endAct','Terminar activación','pri')}</div>`;return h+'</div>'}
  return h+'</div>'}
function maneuverPanel(S,s){
  const m=UI.man;const d=A.def(s);const dialNav=s.rev==='nav'&&!s.revUsed,tokNav=s.toks.nav>0;
  if(m.navDial&&!dialNav)m.navDial=false;if(m.navTok&&!tokNav)m.navTok=false;
  const opts=A.maneuverOptions(s,m.navDial,m.navTok);if(!opts.includes(m.speed)){m.speed=s.speed;m.clicks=[]}
  const ntOK=!m.navDial&&m.navTok&&((A.hasUp&&A.hasUp(s,'navteam')&&m.speed===s.speed)||(A.tsNavOK&&A.tsNavOK(s)));s.b2=m.boost2;const yl=A.yawList(s,m.speed,(m.navDial||ntOK)?m.boost:null);
  let h=`<div style="margin-top:8px"><b>Maniobra</b> <span class="mut small">(velocidad actual ${s.speed})</span></div><div class="row" style="margin-top:6px">`;
  if(dialNav)h+=`<button class="b sm ${m.navDial?'pri':''}" data-act="manDial">🧭 Dial de Navegar</button>`;
  if(tokNav)h+=`<button class="b sm ${m.navTok?'pri':''}" data-act="manTok">🧭 Ficha de Navegar</button>`;h+=`</div>`;
  h+=`<div class="row" style="margin-top:6px"><span class="mut small">Velocidad</span>${opts.map(v=>`<button class="b sm ${m.speed===v?'pri':''}" data-act="manSpeed" data-v="${v}">${v}</button>`).join('')}</div>`;
  if(s.yawAny&&s.yawPlus&&m.speed>0)h+=`<div class="row" style="margin-top:6px"><span class="mut small">Master Navigator +1 guiñada en</span>${yl.map((_,i)=>`<button class="b sm ${(m.boost2==null?yl.length-1:m.boost2)===i?'pri':''}" data-act="manBoost2" data-i="${i}">J${i+1}</button>`).join('')}</div>`;
  if((m.navDial||ntOK)&&m.speed>0)h+=`<div class="row" style="margin-top:6px"><span class="mut small">+1 guiñada en</span>${yl.map((_,i)=>`<button class="b sm ${m.boost===i?'pri':''}" data-act="manBoost" data-i="${i}">J${i+1}</button>`).join('')}</div>`;
  if(m.speed===0&&(m.navDial||m.navTok)&&A.hasUp&&A.hasUp(s,'rakehell'))h+=`<div class="row" style="margin-top:6px"><span class="mut small">Rakehell: girar en el sitio</span>${[[-1,'↺'],[0,'—'],[1,'↻']].map(([v,l])=>`<button class="b sm ${(m.rake||0)===v?'pri':''}" data-act="manRake" data-v="${v}">${l}</button>`).join('')}</div>`;
  h+=`<div class="col" style="margin-top:8px">`;
  for(let i=0;i<m.speed;i++){const c=m.clicks[i]||0;h+=`<div class="row"><span class="mut small" style="width:78px">Articulación ${i+1}</span><button class="b sm" data-act="manClick" data-i="${i}" data-d="-1" ${c<=-yl[i]?'disabled':''}>◀</button><b style="min-width:60px;text-align:center">${c===0?'recto':(c<0?'izq ':'der ')+Math.abs(c)}</b><button class="b sm" data-act="manClick" data-i="${i}" data-d="1" ${c>=yl[i]?'disabled':''}>▶</button><span class="mut small">máx ${yl[i]}</span></div>`}
  h+=`</div>`;
  {const cl=m.clicks.slice(0,m.speed),L=A.legalSides(s,m.speed,cl);
   if(A.sidesDiffer(s,m.speed,cl)&&L.length>1){const sd=manSide(s);h+=`<div class="row" style="margin-top:8px"><span class="mut small">Lado de la herramienta</span><button class="b sm ${sd<0?'pri':''}" data-act="manSide" data-v="-1">◀ Izquierda</button><button class="b sm ${sd>0?'pri':''}" data-act="manSide" data-v="1">Derecha ▶</button></div><div class="mut small">Por dentro del giro la nave gira más cerrado; por fuera avanza más en la dirección del giro (RRG: eliges el lado si ninguno solapa la herramienta).</div>`}
   else if(m.speed>0&&A.sidesDiffer(s,m.speed,cl)&&L.length===1)h+=`<div class="mut small" style="margin-top:6px">La nave solaparía la herramienta por el lado ${L[0]<0?'derecho':'izquierdo'}: se usa el lado ${L[0]<0?'izquierdo':'derecho'} (RRG).</div>`;
   else if(m.speed>0&&!L.length)h+=`<div class="small" style="margin-top:6px;color:#ff9bb0">Maniobra ilegal: la nave enorme solapa la herramienta por ambos lados (RRG p.8). Elige otro rumbo.</div>`}
  h+=`<div class="row stkrow" style="margin-top:10px">${btn('manGo','Ejecutar maniobra','pri')}</div>`;return h}
function sqPanel(S,p){
  if(S.sqAct)return `<div class="card"><h3>Escuadrón activo</h3>${sqActivationPanel(S,p)}</div>`;
  const un=S.sqs.filter(q=>q.owner===p&&!q.destroyed&&!q.activated);
  return `<div class="card"><h3>Fase de escuadrones</h3><div class="mut small">Activa 2 escuadrones (toca en el tablero o elige aquí). Cada uno puede mover o atacar.</div><div class="col" style="margin-top:8px">${un.map(q=>`<button class="b sm" data-act="sqPick" data-id="${q.id}">${A.sdef(q).name} (${q.hull} casco)</button>`).join('')}${un.length?'':btn('sqPass','Pasar','warn')}</div></div>`}
function sqActivationPanel(S,p){
  const a=S.sqAct;const q=A.byId(S,a.id);const ts=A.sqAttackTargets(S);const canMove=!a.moved&&(a.byCmd||!a.attacked||a.rogue)&&A.canSqMove(S,q);
  let h=`<div><b>${A.sdef(q).name}</b> ${a.moved?'· ya movido':''} ${a.attacked?'· ya atacó':''}</div><div class="col" style="margin-top:6px">`;
  h+=`<button class="b sm ${UI.mode==='sqMove'?'sel':''}" data-act="sqMoveMode" ${canMove?'':'disabled'}>Mover (toca destino en el tablero)${canMove?'':' — no disponible'}</button>`;
  h+=ts.map((t,i)=>`<button class="b sm" data-act="sqAtk" data-i="${i}">Atacar a ${A.isShip(t.o)?A.def(t.o).name+' · '+ZNAME[t.zone]:A.sdef(t.o).name} · ${t.pool.map(c=>({r:'🔴',b:'🔵',k:'⚫'})[c]).join('')}${t.m.obstructed?' · obstruido':''}</button>`).join('');
  h+=btn('sqEnd','Terminar activación','pri')+'</div>';return h}
function attackPanel(S,p){
  const a=S.atk;const att=A.byId(S,a.att),tgt=A.byId(S,a.tgt);const tShip=A.isShip(tgt);
  let h=`<div class="card"><h3>Ataque</h3><div class="small"><b>${unitName(att)}</b> → <b>${unitName(tgt)}</b>${a.tZone?' ('+ZNAME[a.tZone]+')':''} · ${['','cerca','medio','largo','extremo'][a.band]}${a.obstructed?' · obstruido (−1 dado)':''}</div>
  <div class="row" style="margin:8px 0">${a.dice.map((d,i)=>dieHTML(d,i,UI.pickDie))||''}${a.dice.length?'':'<span class="mut">Sin dados</span>'}</div>`;
  const ic=A.icons(a.dice);h+=`<div class="mut small">✸ ${ic.H} · ✹ ${ic.C} · ◎ ${ic.A}</div>`;
  if(a.step==='mod'){
    h+=`<div class="col" style="margin-top:8px">`;
    if(A.isShip(att)){
      if(att.rev==='con'&&!att.revUsed&&A.canConDial(S,att)){const cols=[...new Set(a.dice.map(d=>d.c))];h+=`<div class="row">Dial Concentrar fuego: +1 dado ${cols.map(c=>`<button class="b sm" data-act="conDial" data-c="${c}">${{r:'🔴',b:'🔵',k:'⚫'}[c]}</button>`).join('')}</div>`}
      if(att.toks.con>0&&(att.conUsedRound!==S.round||a.conTouched))h+=`<div class="row"><button class="b sm ${UI.pickDie==='conTok'?'sel':''}" data-act="pickDie" data-k="conTok">Ficha Concentrar fuego: relanzar un dado (toca el dado)</button></div>`;
      if(att.toks.con>0&&(att.conUsedRound!==S.round||a.conTouched)&&A.hasUp&&A.hasUp(att,'tseriestacticaldroid')&&A.tsNavOK&&A.tsNavOK(att)){const cols=[...new Set(a.dice.map(d=>d.c))];h+=`<div class="row">T-Series: ficha como dial (+1 dado) ${cols.map(c=>`<button class="b sm" data-act="conTS" data-c="${c}">${{r:'🔴',b:'🔵',k:'⚫'}[c]}</button>`).join('')}</div>`}}
    else{if(a.bccLeft>0)h+=`<button class="b sm ${UI.pickDie==='bcc'?'sel':''}" data-act="pickDie" data-k="bcc">Bomber Command Center: relanzar 1 dado</button>`;if(a.adeptLeft>0)h+=`<button class="b sm ${UI.pickDie==='adept'?'sel':''}" data-act="pickDie" data-k="adept">Adept: relanzar (${a.adeptLeft})</button>`;
      if((!a.swarmUsed||(!a.swarmUsed2&&A.blountNear(S,att)))&&A.hasKw(S,att,'swarm')&&!tShip)h+=`<button class="b sm ${UI.pickDie==='swarm'?'sel':''}" data-act="pickDie" data-k="swarm">Swarm: relanzar 1 dado</button>`}
    if(A.cmdMods)for(const m of A.cmdMods(S))h+=`<div class="row"><button class="b sm" data-act="cmdMod" data-k="${m.k}" data-face="${m.face||''}">${m.label}</button></div>`;
    if((tShip||(tgt.def&&tgt.def.length))&&ic.A>0&&!(A.isShip(att)&&A.faceup(att,'Blinded Gunners'))){h+=`<div><div class="mut small">Precisión (◎): bloquea fichas del defensor (máx ${ic.A})</div><div class="row">${tgt.def.map((t,i)=>t.st==='gone'?'':`<button class="b sm ${UI.selTok.lock.includes(i)?'pri':''}" data-act="lockTok" data-i="${i}">${TOKI[t.t]}${t.st==='exh'?' (agotada)':''}</button>`).join('')}</div></div>`}
    h+=btn('lockGo','Continuar → defensa y daño','pri')+`</div>`}
  else if(a.step==='def'){
    const av=A.defTokensAvail(S,!!UI.selTok.kyr&&A.isShip(tgt)&&A.cmdIs(S,tgt.owner,'kyrstaagate'));
    h+=`<div class="mut small" style="margin-top:6px">${unitName(tgt)} puede gastar fichas de defensa.</div><div class="col" style="margin-top:6px">`;
    if(A.isShip(tgt)&&tgt.speed!==0&&A.cmdIs(S,tgt.owner,'kyrstaagate'))h+=`<button class="b sm ${UI.selTok.kyr?'pri':''}" data-act="kyrToggle">Kyrsta Agate: ${UI.selTok.kyr?'ACTIVO — la próxima ficha se descarta (incluso agotada)':'descartar una ficha (ignora bloqueos por precisión)'}</button>`;
    for(const i of av){const t=tgt.def[i];
      if(t.t==='redirect'){const adj=A.hasUp&&A.hasUp(tgt,'advancedprojectors')?zn(A.def(tgt)).filter(z=>z!==a.tZone):adjOf(A.def(tgt),a.tZone);h+=`<div class="row"><b class="small">Redirigir</b>${adj.map(z=>`<button class="b sm ${UI.selTok.redir.zone===z?'pri':''}" data-act="redirPick" data-z="${z}">${ZNAME[z]} (${tgt.shields[z]})</button>`).join('')}<select id="redirAmt">${[1,2,3,4,5,6].map(n=>`<option>${n}</option>`)}</select>${btn('defSpend','Gastar','sm','data-i="'+i+'"')}</div>`+(A.hasUp&&A.hasUp(tgt,'foresight')?`<div class="row"><b class="small">Foresight: 2ª zona</b>${adjOf(A.def(tgt),a.tZone).filter(z=>z!==UI.selTok.redir.zone).map(z=>`<button class="b sm ${UI.selTok.redir.zone2===z?'pri':''}" data-act="redirPick2" data-z="${z}">${ZNAME[z]} (${tgt.shields[z]})</button>`).join('')}<select id="redirAmt2">${[1,2,3,4,5,6].map(n=>`<option>${n}</option>`)}</select></div>`:'')}
      else if(t.t==='evade'){h+=`<div class="row"><b class="small">Evadir (${a.band>=3?'cancelar':'relanzar'} dado)</b><span class="mut small">elige dado:</span>${a.dice.map((d,k)=>`<span class="die ${d.c} click ${UI.selTok.evadeDice.includes(k)?'sel':''}" data-act="evadeDie" data-i="${k}" style="${UI.selTok.evadeDice.includes(k)?'outline:3px solid #fff':''}">${diceFace[d.f]}</span>`).join('')}${btn('defSpend',a.band===2&&A.cmdIs(S,tgt.owner,'monmothma')?'Gastar (relanzar)':'Gastar','sm','data-i="'+i+'" data-mm="0"')}${a.band===2&&A.isShip(tgt)&&A.cmdIs(S,tgt.owner,'monmothma')?btn('defSpend','Mon Mothma: cancelar 1 dado','sm pri','data-i="'+i+'" data-mm="1"'):''}</div>`}
      else h+=`<button class="b sm" data-act="defSpend" data-i="${i}">${TOKI[t.t]}${t.st==='exh'?' (agotada → se descarta)':''}</button>`
      if(A.reactAvail&&A.reactAvail(S,tgt,a,t))h+=`<button class="b sm" data-act="reactSpend" data-i="${i}">${A.hasUp(tgt,'sanalaor')&&tgt.speed>=2?'Sa Nalaor':'Reactive Gunnery'}: gastar ${TOKI[t.t]} y resolver ${A.reactMode(S,tgt)==='evade'?'Evadir':'Salvo'}</button>`
      if(A.isShip(tgt)&&A.hasUp&&A.hasUp(tgt,'expertshieldtech')&&t.t==='redirect')h+=`<button class="b sm" data-act="est" data-i="${i}">🛡️ Expert Shield Tech con ${TOKI[t.t]}: −1 al daño total</button>`;
      if(A.isShip(tgt)&&A.hasUp&&A.hasUp(tgt,'thermalshields')&&!a.thermal&&A.def(tgt).size!=='small')h+=`<button class="b sm" data-act="thermal" data-i="${i}">🌡️ Thermal Shields con ${TOKI[t.t]}: quita la mitad de dados</button>`}
    if(A.landoCan&&A.landoCan(S))h+=btn('landoRr','Lando: gastar ficha → el atacante relanza sus dados de daño','sm');
    if(A.kitCan&&A.kitCan(S))h+=av.map(i=>`<button class="b sm" data-act="kitTok" data-i="${i}">Kit Fisto: descartar ${TOKI[tgt.def[i].t]} → −3 daño</button>`).join('');
    h+=btn('defDone','Terminar defensa y resolver daño','pri stk')+`</div>`}
  return h+'</div>'}
const G_ADJ=ADJ;

/* ---------- acciones UI ---------- */
function act(a,el){
  if(UI.replaying)return;
  const S=UI.S;const d=el?el.dataset:{};const p=me();let r;
  const done=()=>{consumeEvents();UI.dirty=true;saveLocal();render()};
  switch(a){
  case 'menu':return openMenu();
  case 'cmdMod':{r=A.atkAction(S,{t:'cmdMod',k:d.k,face:d.face||undefined});if(r.err)toast(r.err);return done()}
  case 'depPick':{const o=A.byId(S,+d.id);UI.dep={id:o.id,a:o.owner===0?0:Math.PI,x:null,y:null,speed:A.isShip(o)?Math.min(2,A.maxSpeed(o)):null};UI.dirty=true;return render()}
  case 'depRot':{UI.dep.a+=(+d.d)*Math.PI/180;UI.dirty=true;return render()}
  case 'depSpeed':{UI.dep.speed=+d.v;return render()}
  case 'obsPick':UI.obsT=d.t;UI.dirty=true;return render();
  case 'depOk':{const D=UI.dep;r=A.deployShip(S,D.id,D.x,D.y,D.a,D.speed);if(r.err)return toast(r.err);UI.dep=null;return done()}
  case 'togLog':UI.logOpen=!UI.logOpen;return render();
  case 'togSel':UI.selOpen=!UI.selOpen;return render();
  case 'focus':{const o=A.byId(S,+d.id);if(o){UI.v.cx=o.x;UI.v.cy=o.y;UI.v.k=Math.max(UI.v.k,1.1);UI.sel=o.id;UI.dirty=true;render()}return}
  case 'setCmd':{(UI.cmdSel[+d.ship]||(UI.cmdSel[+d.ship]=[]))[+d.i]=d.c;return render()}
  case 'sendDials':{const map={};for(const k in UI.cmdSel)map[k]=UI.cmdSel[k];A.setDials(S,p,map);UI.cmdSel={};
    if(UI.humans[0]&&UI.humans[1]&&!S.cmdDone[1-p]){UI.cover=1-p;showCover(1-p)}return done()}
  case 'activate':{r=A.activate(S,+d.id);if(r.err)return toast(r.err);UI.sel=+d.id;UI.man=null;UI.atkZone=null;return done()}
  case 'armedSt':{r=A.armedStationAct(S,p);if(r.err)toast(r.err);return done()}
  case 'sadv':{r=A.sadvUse(S,p);if(r.err)toast(r.err);return done()}
  case 'pass':{r=A.passTurn(S,p);if(r.err)toast(r.err);return done()}
  case 'nextDial':{A.nextDial(S);return done()}
  case 'dialTok':{A.dialToToken(S);return done()}
  case 'retreat':{if(RITRBT.declareRetreat(S,A.byId(S,S.act.ship)))A.byId(S,S.act.ship).revUsed=true;return done()}
  case 'cmdSqP':{r=A.cmdSquadronPsq(S);if(r.err)toast(r.err);return done()}
  case 'cmdSq':{const s=A.byId(S,S.act.ship);r=A.cmdSquadron(S,s.rev==='sq'&&!s.revUsed,s.toks.sq>0);if(r.err)toast(r.err);return done()}
  case 'cmdSqPick':{r=A.sqActivateCmd(S,+d.id);if(r.err)toast(r.err);else UI.sel=+d.id;return done()}
  case 'endCmdSq':{r=A.endCmdSq(S);if(r.err)toast(r.err);return done()}
  case 'cmdRep':{const s=A.byId(S,S.act.ship);r=A.repair(S,s.rev==='rep'&&!s.revUsed,s.toks.rep>0);if(r.err)toast(r.err);return done()}
  case 'repMove':{r=A.repairSpend(S,'move',{from:$('#repFrom').value,to:$('#repTo').value});if(r.err)toast(r.err);return done()}
  case 'repShield':{r=A.repairSpend(S,'shield',{zone:d.z});if(r.err)toast(r.err);return done()}
  case 'repHull':{r=A.repairSpend(S,'hull',{idx:+d.i});if(r.err)toast(r.err);return done()}
  case 'repMine':{r=A.repairSpend(S,'mine',{idx:+d.i});if(r.err)toast(r.err);return done()}
  case 'repHolo':{r=A.repairSpend(S,'holo',{});if(r.err)toast(r.err);return done()}
  case 'repSq':{r=A.repairSpend(S,'repSq',{id:+d.id});if(r.err)toast(r.err);return done()}
  case 'repTamO':{r=A.repairSpend(S,'tambor',{zone:d.z,ship:+d.s});if(r.err)toast(r.err);return done()}
  case 'repTam':{r=A.repairSpend(S,'tambor',{zone:d.z});if(r.err)toast(r.err);return done()}
  case 'repDone':{A.repairSpend(S,'done');return done()}
  case 'toAttack':{A.startAttackPhase(S);UI.atkZone=null;return done()}
  case 'atkZone':{UI.atkZone=d.z;UI.dirty=true;return render()}
  case 'stAtk':{const r=A.stationAttack(S,S.act.ship,+d.i);if(r.err)toast(r.err);return done()}
  case 'atkGo':{const s=A.byId(S,S.act.ship);const ts=A.legalTargets(S,s,UI.atkZone);const t=ts[+d.i];if(!t)return;if(obsAsk(S,s,t,()=>act('atkGo',{dataset:{i:d.i,obsOk:1}}),d))return;A.startAttack(S,s,UI.atkZone,t,false);UI.atkZone=null;UI.selTok={lock:[],die:null,evadeDice:[],redir:{zone:null,amount:1}};UI.pickDie=null;return done()}
  case 'toMove':{if(A.endAttackStep&&A.endAttackStep(S)){UI.atkZone=null;return done()}const s=A.byId(S,S.act.ship);if(s.demoPost){S.act.step='done';UI.atkZone=null;return done()}S.act.step='move';UI.man={speed:s.speed,clicks:[],navDial:false,navTok:false,boost:null};UI.atkZone=null;return done()}
  case 'manDial':{UI.man.navDial=!UI.man.navDial;if(!UI.man.navDial)UI.man.boost=null;UI.dirty=true;return render()}
  case 'manTok':{UI.man.navTok=!UI.man.navTok;UI.dirty=true;return render()}
  case 'manSpeed':{UI.man.speed=+d.v;UI.man.clicks=[];UI.man.boost=null;UI.man.boost2=null;UI.dirty=true;return render()}
  case 'manBoost2':{UI.man.boost2=+d.i;UI.dirty=true;return render()}
  case 'manBoost':{UI.man.boost=UI.man.boost===+d.i?null:+d.i;UI.dirty=true;return render()}
  case 'manSide':{UI.man.side=+d.v;UI.dirty=true;return render()}
  case 'manClick':{const m=UI.man;const i=+d.i;m.clicks[i]=(m.clicks[i]||0)+(+d.d);UI.dirty=true;return render()}
  case 'manRake':{UI.man.rake=+d.v;UI.dirty=true;return render()}
  case 'manGo':{const m=UI.man;r=A.maneuver(S,{side:manSide(A.byId(S,S.act.ship)),speed:m.speed,clicks:m.clicks,navDial:m.navDial,navTok:m.navTok,boost:m.boost,boost2:m.boost2,rake:m.rake||0});if(r.err)return toast(r.err);UI.man=null;return done()}
  case 'endAct':{r=A.endActivation(S);if(r.err)toast(r.err);UI.sel=null;return done()}
  case 'pickDie':{UI.pickDie=UI.pickDie===d.k?null:d.k;return render()}
  case 'dieClick':return;
  case 'conTS':{r=A.atkAction(S,{t:'conTokTS',color:d.c});if(r.err)toast(r.err);return done()}
  case 'conDial':{r=A.atkAction(S,{t:'conDial',color:d.c});if(r.err)toast(r.err);return done()}
  case 'lockTok':{const i=+d.i;const L=UI.selTok.lock;const k=L.indexOf(i);k>=0?L.splice(k,1):L.push(i);return render()}
  case 'lockGo':{const ic=A.icons(S.atk.dice);r=A.atkAction(S,{t:'lock',tokens:UI.selTok.lock.slice(0,ic.A)});UI.selTok={lock:[],die:null,evadeDice:[],redir:{zone:null,amount:1}};if(r.err)toast(r.err);return done()}
  case 'evadeDie':{const L=UI.selTok.evadeDice;const i=+d.i;const k=L.indexOf(i);k>=0?L.splice(k,1):L.push(i);return render()}
  case 'redirPick':{UI.selTok.redir.zone=d.z;return render()}
  case 'redirPick2':{UI.selTok.redir.zone2=UI.selTok.redir.zone2===d.z?null:d.z;return render()}
  case 'est':{const r=A.atkAction(S,{t:'defSpend',tok:+d.i,est:true});if(r&&r.err)toast(r.err);return done()}
  case 'kyrsta':{const r=A.atkAction(S,{t:'defSpend',tok:+d.i,kyrsta:true});if(r&&r.err)toast(r.err);return done()}
  case 'thermal':{const r=A.atkAction(S,{t:'defSpend',tok:+d.i,thermal:true});if(r&&r.err)toast(r.err);return done()}
  case 'kyrToggle':{UI.selTok.kyr=!UI.selTok.kyr;return done()}
  case 'defSpend':{const i=+d.i;const t=S.atk&&A.byId(S,S.atk.tgt).def[i];let arg={tok:i,t:'defSpend'};if(UI.selTok.kyr)arg.kyrsta=true;
    if(t.t==='redirect'){if(!UI.selTok.redir.zone)return toast('Elige una zona adyacente');arg.zone=UI.selTok.redir.zone;arg.amount=+($('#redirAmt')||{value:1}).value;if(UI.selTok.redir.zone2&&UI.selTok.redir.zone2!==arg.zone){arg.zone2=UI.selTok.redir.zone2;arg.amount2=+($('#redirAmt2')||{value:1}).value}}
    if(t.t==='evade'){arg.dice=UI.selTok.evadeDice.slice();arg.mmCancel=d.mm==='1'}
    r=A.atkAction(S,arg);if(r.err)toast(r.err);else UI.selTok.kyr=false;UI.selTok.evadeDice=[];UI.selTok.redir={zone:null,amount:1,zone2:null};return done()}
  case 'reactSpend':{r=A.atkAction(S,{t:'defSpend',tok:+d.i,reactive:true,dice:UI.selTok.evadeDice.slice()});if(r&&r.err)toast(r.err);UI.selTok.evadeDice=[];return done()}
  case 'landoRr':{r=A.atkAction(S,{t:'landoRr'});if(r&&r.err)toast(r.err);return done()}
  case 'kitTok':{r=A.atkAction(S,{t:'kitTok',tok:+d.i});if(r&&r.err)toast(r.err);return done()}
  case 'defDone':{r=A.atkAction(S,{t:'defDone'});return done()}
  case 'sqPick':{r=A.sqActivate(S,+d.id);if(r.err)toast(r.err);else{UI.sel=+d.id;UI.mode=null}return done()}
  case 'sqMoveMode':{UI.mode=UI.mode==='sqMove'?null:'sqMove';UI.dirty=true;toast('Toca el destino dentro del círculo verde');return render()}
  case 'sqAtk':{const ts=A.sqAttackTargets(S);const t=ts[+d.i];if(!t)return;const q=A.byId(S,S.sqAct.id);if(obsAsk(S,q,t,()=>act('sqAtk',{dataset:{i:d.i,obsOk:1}}),d))return;S.sqAct.attacked=true;A.startAttack(S,q,null,t,S.sqAct.byCmd);UI.selTok={lock:[],die:null,evadeDice:[],redir:{zone:null,amount:1}};UI.pickDie=null;return done()}
  case 'sqEnd':{r=A.sqEnd(S);if(r.err)toast(r.err);UI.mode=null;UI.sel=null;return done()}
  case 'sqPass':{A.sqPass(S);return done()}
  }}
function showCover(next){const o=$('#overlay');o.classList.remove('hidden');o.innerHTML=`<div class="box" style="text-align:center"><h2>Pasa el dispositivo</h2><p>Ahora asigna comandos <b>${UI.S.players[next].name}</b>.</p><button class="b pri" id="coverOk">Estoy listo</button></div>`;$('#coverOk').onclick=()=>{o.classList.add('hidden');UI.cover=null;render()}}

/* ---------- entrada ---------- */
function pickAt(wx,wy){const S=UI.S;if(!S)return null;
  for(const q of S.sqs)if(!q.destroyed&&Math.hypot(q.x-wx,q.y-wy)<MM.SQ_R+6)return q;
  for(const s of S.ships)if(!s.destroyed&&pointInPoly([wx,wy],A.basePoly(s)))return s;return null}
function onTap(sx,sy,wxy){const S=UI.S;if(!S||UI.replaying)return;const [wx,wy]=wxy||s2w(sx,sy);const o=pickAt(wx,wy);const p=me();const human=p!=null&&!S.players[p].ai;
  if(S.ask&&S.ask.map&&!S.players[S.ask.p].ai){const r=A.answerMap(S,wx,wy);if(r.err)toast(r.err);else{consumeEvents();saveLocal()}UI.dirty=true;render();return}
  if(S.phase==='obs'&&human){const r=A.placeObsAt(S,UI.obsT||S.obsLeft[0],wx,wy);if(r.err)toast(r.err);else{consumeEvents();saveLocal()}UI.dirty=true;render();return}
  if(S.phase==='deploy'&&human&&UI.dep){const o=A.byId(S,UI.dep.id);if(A.isShip(o)){UI.dep.x=wx;UI.dep.y=wy}else{const r=A.deploySq(S,o.id,wx,wy);if(r.err)toast(r.err);else{UI.dep=null;consumeEvents();saveLocal()}}UI.dirty=true;render();return}
  if(S.sqAct&&UI.mode==='sqMove'&&human&&!S.atk){const r=A.sqMove(S,wx,wy);if(r.err)toast({'demasiado lejos':'Fuera del alcance','solapa':'Se solapa con otra pieza','fuera':'Fuera del área'}[r.err]||r.err);else{UI.mode=null;consumeEvents()}UI.dirty=true;render();return}
  if(o){UI.sel=o.id;
    if(human){if(S.phase==='ship'&&!S.act&&A.isShip(o)&&o.owner===p&&!o.activated)return UX.gate('activate',{dataset:{id:o.id},textContent:'Activar '+A.def(o).name},()=>act('activate',{dataset:{id:o.id}}));
      if(S.phase==='squadron'&&!S.sqAct&&!A.isShip(o)&&o.owner===p&&!o.activated)return UX.gate('sqPick',{dataset:{id:o.id},textContent:'Activar escuadrón'},()=>act('sqPick',{dataset:{id:o.id}}));
      if(S.cmdSq&&!S.sqAct&&!A.isShip(o)&&o.owner===p&&A.cmdSqCandidates(S).includes(o))return act('cmdSqPick',{dataset:{id:o.id}})}
  }else UI.sel=null;UI.dirty=true;render()}
function bindInput(){
  let pts=new Map(),lastD=0,moved=false,start=null;
  cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);moved=false;start=[e.clientX,e.clientY];if(pts.size===2){const a=[...pts.values()];lastD=Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1])}});
  cv.addEventListener('pointermove',e=>{if(!pts.has(e.pointerId))return;const prev=pts.get(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);
    if(pts.size===1){const dx=e.clientX-prev[0],dy=e.clientY-prev[1];if(Math.hypot(e.clientX-start[0],e.clientY-start[1])>6)moved=true;if(moved){UI.touched=1;if(UI.rot){UI.v.cx-=dy/UI.v.k;UI.v.cy+=dx/UI.v.k}else{UI.v.cx-=dx/UI.v.k;UI.v.cy-=dy/UI.v.k}UI.dirty=true}}
    else if(pts.size===2){moved=true;const a=[...pts.values()];const dd=Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1]);if(lastD)zoom(dd/lastD,(a[0][0]+a[1][0])/2,(a[0][1]+a[1][1])/2);lastD=dd}});
  cv.addEventListener('pointerup',e=>{const r=cv.getBoundingClientRect();if(!moved&&pts.size===1)onTap(e.clientX-r.left,e.clientY-r.top);pts.delete(e.pointerId);lastD=0});
  cv.addEventListener('pointercancel',e=>pts.delete(e.pointerId));
  cv.addEventListener('wheel',e=>{e.preventDefault();const r=cv.getBoundingClientRect();zoom(e.deltaY<0?1.12:0.89,e.clientX-r.left,e.clientY-r.top)},{passive:false});
  $('#zIn').onclick=()=>UI.m3d?V3.zoom(1.25):zoom(1.25,W/2,H/2);$('#zOut').onclick=()=>UI.m3d?V3.zoom(0.8):zoom(0.8,W/2,H/2);$('#zFit').onclick=()=>UI.m3d?V3.fit():fit();$('#zRot').onclick=()=>{UI.rotPref=!rotAuto();fit()};$('#zTbl').onclick=()=>window.V3&&V3.nextTable();$('#zCam').onclick=()=>{if(UI.m3d&&window.V3)V3.cycleCam();else fit()};{const zt=document.getElementById('zTbl');if(zt)zt.classList.remove('hidden')}
  const b3=$('#btn3d');if(b3)b3.onclick=()=>V3.toggle();
  $('#panel').addEventListener('click',e=>{const el=e.target.closest('[data-act]');if(!el)return;
    if(UI.pickDie&&el.dataset.act==='dieClick'){const S=UI.S;const i=+el.dataset.i;let r;
      if(UI.pickDie==='conTok')r=A.atkAction(S,{t:'conTok',die:i});else r=A.atkAction(S,{t:'reroll',src:UI.pickDie,die:i});if(r.err)toast(r.err);UI.pickDie=null;consumeEvents();saveLocal();render();return}
    UX.gate(el.dataset.act,el,()=>act(el.dataset.act,el))});
  $('#btnMenu').onclick=openMenu;$('#btnFaq').onclick=()=>UX.faq();$('#btnLog').onclick=()=>$('#side').classList.toggle('collapsed');$('#sheetGrip').onclick=()=>$('#side').classList.toggle('collapsed');
  window.addEventListener('resize',resize);try{new ResizeObserver(()=>{const r=cv.parentElement.getBoundingClientRect();if(Math.abs(r.width-W)>1||Math.abs(r.height-H)>1){resize();if(!UI.touched)fit()}}).observe(cv.parentElement)}catch(e){}
  document.addEventListener('keydown',e=>{if(e.key==='Escape')openMenu()})}
function zoom(f,sx,sy){UI.touched=1;const [wx,wy]=s2w(sx,sy);UI.v.k=Math.max(0.3,Math.min(5,UI.v.k*f));const [nx,ny]=s2w(sx,sy);UI.v.cx+=wx-nx;UI.v.cy+=wy-ny;UI.dirty=true}

/* ---------- menú ---------- */
function fleetPts(k){const f=FLEETS[k];if(!f)return 0;return f.ships.reduce((a,x)=>a+SHIPS[x].pts,0)+f.squads.reduce((a,x)=>a+SQUADS[x].pts,0)+(f.upg||[]).flat().reduce((a,id)=>a+((UPG[id]&&UPG[id].pts)||0),0)+(f.cmdr&&CMD[f.cmdr]?CMD[f.cmdr].pts:0)}
function menuPref(){try{return JSON.parse(localStorage.getItem('armada_menu'))||{}}catch(e){return {}}}
function menuClose(){const o=$('#overlay');o.classList.add('hidden');UI.M=null}
function menuStart(M){
  const pr=['rebel','republic'];let f0=FLEETS[M.f0]?M.f0:'rebel_core',f1=FLEETS[M.f1]?M.f1:'empire_core';
  if(M.rnd){const good=pr.includes(FLEETS[f0].faction);const ks=Object.keys(FLEETS).filter(k=>!/^custom/.test(k)&&pr.includes(FLEETS[k].faction)!==good);if(ks.length)f1=ks[(Math.random()*ks.length)|0]}
  const ai=M.ai===undefined?'medium':M.ai;
  try{localStorage.setItem('armada_menu',JSON.stringify({f0:M.f0,f1:M.f1,ai:M.ai===undefined?'medium':M.ai,rnd:!!M.rnd,table:M.table||'auto',manual:!!M.manual,objOn:M.objOn!==false,unlimited:!!M.unlimited}))}catch(e){}
  menuClose();
  newGame({f0,f1,ai,n0:FNAME[FLEETS[f0].faction],n1:FNAME[FLEETS[f1].faction]+(ai?' (IA)':' 2'),seed:Date.now()%1e9,manual:!!M.manual,objOn:M.objOn!==false,unlimited:!!M.unlimited,table:M.table||'auto'});render()}
function openMenu(){
  const o=$('#overlay');o.classList.remove('hidden');
  const pref=menuPref();
  if(!UI.M){UI.M=Object.assign({f0:'rebel_core',f1:'empire_core',ai:'medium',table:'auto',objOn:true,step:0},pref,{step:0})}
  const M=UI.M;
  if(UI.cfgPending){M.f0=UI.cfgPending.f0;M.f1=UI.cfgPending.f1;M.ai=UI.cfgPending.ai;M.rnd=false;UI.cfgPending=null}
  if(!FLEETS[M.f0])M.f0='rebel_core';if(!FLEETS[M.f1])M.f1='empire_core';
  const nm=k=>FLEETS[k].name;const hasGame=UI.S&&UI.S.phase!=='over';const hasSave=!!localStorage.getItem('armada_save');
  const FACN={rebel:'Rebeldes',empire:'Imperio',republic:'República',separatist:'Separatistas'};
  const thumbs=k=>FLEETS[k].ships.slice(0,3).map(s=>{const src=window.sprSrc&&sprSrc('ships',s);return src?`<img src="${src}" alt="">`:`<i class="ph"></i>`}).join('');
  const tile=(k,side)=>{const f=FLEETS[k],pts=fleetPts(k),sel=(side?M.f1:M.f0)===k&&!(side&&M.rnd),t=f.name.split(' — ');
    return `<button class="ft ${sel?'sel':''}" data-k="${k}" data-fac="${f.faction}"><div class="fth">${thumbs(k)}</div><div class="ftb"><b>${t[1]||t[0]}</b><span>${f.ships.map(x=>SHIPS[x].name.replace(/-class|\s*\(.*\)/g,'')).join(' · ')}</span><em>${t[1]?(FACN[f.faction]||'')+' · ':''}${pts} pts · ${f.squads.length} esc.</em></div><span class="chk">✓</span></button>`};
  const home=()=>`<div class="home"><div class="hero"><div class="hlogo">STAR WARS</div><h1>ARMADA</h1><div class="hsub">Digital · tú contra la IA</div></div>
    <div class="hcol">
     ${hasGame?`<button class="hbtn big" id="hResume"><b>↩ Continuar la partida</b><small>Ronda ${UI.S.round}${UI.S.unlimited?'':'/6'} en curso</small></button>`:''}
     <button class="hbtn${hasGame?'':' big'}" id="hQuick"><b>▶ Partida rápida</b><small>${nm(M.f0).replace(' — ',' ')} vs ${M.rnd?'rival aleatorio':nm(M.f1).replace(' — ',' ')} · ${M.ai===null?'2 jugadores':'IA '+({easy:'fácil',medium:'media',hard:'difícil'}[M.ai]||'media')}</small></button>
     ${hasSave?'<button class="hbtn" id="hLoad"><b>💾 Cargar guardada</b><small>Última partida guardada</small></button>':''}
     <button class="hbtn camp" id="hCamp"><b>🌌 Campaña por turnos</b><small>Flota persistente, cicatrices y refit</small></button>
     <button class="hbtn" id="hTut"><b>🎓 Tutorial interactivo</b><small>Aprende jugando una ronda guiada</small></button>
     <button class="hbtn" id="hGloss"><b>📖 Todas las acciones</b><small>Referencia de cada acción del juego</small></button>
     <button class="hbtn" id="hNet"><b>🔗 Partida en directo (2 móviles)</b><small>Conexión directa WebRTC con un código, sin servidor</small></button>
     <button class="hbtn" id="hSlots"><b>💾 Partidas guardadas</b><small>Varias ranuras · cargar, renombrar, borrar</small></button>
     <button class="hbtn" id="hRules"><b>📜 Reglamento</b><small>Rules Reference 1.5.0 con buscador</small></button>
     <button class="hbtn" id="hDocs"><b>📚 Documentos PDF</b><small>Reglas RRG, Learn to Play y campaña · desplegable y buscador de palabras</small></button>
     <div class="sw" style="margin:4px 2px"><div><b>Confirmar mis acciones</b><span>Resumen con Confirmar/Cancelar antes de ejecutar</span></div><label class="tg"><input type="checkbox" id="hCfm" ${window.UX&&UX.cfm?"checked":""}><i></i></label></div>
     <div class="sw" style="margin:4px 2px"><div><b>Acciones automáticas</b><span>El motor hace lo que no tiene decisión (defensa sin fichas, fin de activación…)</span></div><label class="tg"><input type="checkbox" id="hAuto" ${window.UX&&UX.auto?"checked":""}><i></i></label></div>
     <button class="hbtn" id="hCustom"><b>⚙️ Personalizar partida</b><small>Flotas, rival, mesa y reglas</small></button>
     <details class="more"><summary>Más opciones</summary>
      <h3>Partida por código (humano ↔ humano a distancia)</h3><div class="row"><button class="b sm" id="mCopy">Copiar código de la partida</button><button class="b sm" id="mPaste">Cargar código</button></div><textarea id="code" rows="2" style="width:100%;margin-top:6px;display:none" placeholder="Pega aquí el código"></textarea>
      <h3>Entrenar la IA</h3><div class="small mut">La IA aprende por autojuego: los pesos incluidos se entrenaron jugando miles de partidas contra sí misma.</div><div class="row" style="margin-top:6px"><button class="b sm" id="mTrain">Entrenar 10 generaciones</button><button class="b sm" id="mReset">Restaurar pesos</button></div><div class="small mut" id="trainOut">${localStorage.getItem('armada_weights')?'Usando pesos entrenados localmente.':'Usando pesos incluidos.'}</div>
      <h3>Instalar como app</h3><div class="small mut">iPhone: Safari → Compartir → «Añadir a pantalla de inicio».</div></details>
    </div>${hasGame?'<button class="wx" id="hClose" aria-label="Cerrar">✕</button>':''}</div>`;
  const facs=['rebel','empire','republic','separatist'];
  const wiz=()=>{const st=M.step,side=st===2?1:0;const sel=side?M.f1:M.f0;M.fac=M.fac||{};const fac=M.fac[side]||FLEETS[sel].faction;
    const titles=['','Tu flota','Rival','Mesa y reglas'];let body='';
    if(st===1||st===2){
      body=`${st===2?`<div class="seg" id="opp">${[['easy','IA fácil'],['medium','IA media'],['hard','IA difícil'],[null,'2 jugadores']].map(([k,l])=>`<button class="${M.ai===k?'on':''}" data-opp="${k}">${l}</button>`).join('')}</div><div class="small mut" style="margin:6px 2px 10px">${M.ai===null?'Los dos jugadores comparten el dispositivo.':'La IA se entrenó con miles de partidas contra sí misma.'}</div>`:''}
      <div class="chips" id="fchips">${facs.map(f=>`<button class="chip ${fac===f?'on':''}" data-f="${f}" data-fac="${f}">${FACN[f]}</button>`).join('')}</div>
      <div class="flist">${st===2?`<button class="ft rnd ${M.rnd?'sel':''}" data-rnd="1"><div class="fth"><span class="dice">🎲</span></div><div class="ftb"><b>Rival aleatorio</b><span>Una flota del bando contrario, al empezar</span></div><span class="chk">✓</span></button>`:''}
      <button class="ft add" data-build="${side}"><div class="fth"><span class="dice">＋</span></div><div class="ftb"><b>Crear flota</b><span>Total acordado (por defecto 400 pts)</span></div></button>
      ${Object.keys(FLEETS).filter(k=>FLEETS[k].faction===fac||/^custom/.test(k)&&FLEETS[k].faction===fac).map(k=>tile(k,side)).join('')}</div>`}
    else{
      const big=Math.max(fleetPts(M.f0),fleetPts(M.f1))>200;const tw=t=>t==='wide'||(t==='auto'&&big);
      body=`<div class="mtabs">${[['auto',`Automática`,tw('auto')?'3′×6′':'3′×3′','según los puntos de las flotas'],['wide','3′×6′','Estándar','300+ pts'],['narrow','3′×3′','Core Set','~180 pts']].map(([k,a,b,c])=>`<button class="mt ${(M.table||'auto')===k?'sel':''}" data-t="${k}"><div class="mtp ${tw(k)?'w':''}" style="background-image:url(assets/m3d/tex/table_frozen.jpg)"></div><b>${a}</b><span>${b}</span><em>${c}</em></button>`).join('')}</div>
      <div class="sw"><div><b>Jugar con objetivos</b><span>El primer jugador elige uno de los 3 del rival</span></div><label class="tg"><input type="checkbox" id="mObj" ${M.objOn!==false&&!M.unlimited?'checked':''} ${M.unlimited?'disabled':''}><i></i></label></div>
      <div class="sw"><div><b>Rondas ilimitadas</b><span>A muerte, sin objetivos; la iniciativa cambia cada ronda</span></div><label class="tg"><input type="checkbox" id="mUnl" ${M.unlimited?'checked':''}><i></i></label></div>
      <div class="sw"><div><b>Despliegue manual</b><span>Coloca las naves tú mismo</span></div><label class="tg"><input type="checkbox" id="mManual" ${M.manual?'checked':''}><i></i></label></div>
      <div class="sumc"><div><small>TÚ</small><b>${nm(M.f0).replace(' — ',' ')}</b><em>${fleetPts(M.f0)} pts</em></div><div class="vs">VS</div><div><small>${M.ai===null?'JUGADOR 2':'RIVAL'}</small><b>${M.rnd?'Aleatorio':nm(M.f1).replace(' — ',' ')}</b><em>${M.rnd?'—':fleetPts(M.f1)+' pts'}</em></div></div>`}
    return `<div class="wiz"><header class="wh"><button class="wback" id="wBack" aria-label="Atrás">‹</button><div class="wt"><b>${titles[st]}</b><div class="dots">${[1,2,3].map(i=>`<i class="${i<=st?'on':''}"></i>`).join('')}</div></div><button class="wx2" id="wX" aria-label="Cerrar">✕</button></header>
     <div class="wb" id="wBody">${body}</div>
     <footer class="wf"><button class="b" id="wPrev">Atrás</button><button class="b pri" id="wNext">${st===3?'▶ Empezar partida':'Siguiente'}</button></footer></div>`};
  const paint=()=>{
    o.innerHTML=`<div class="box menuBox">${M.step?wiz():home()}</div>`;
    const q=s=>o.querySelector(s);
    const bind=(id,fn)=>{const e=q(id);if(e)e.onclick=fn};
    if(!M.step){
      bind('#hQuick',()=>{if(hasGame&&!confirm('¿Abandonar la partida en curso y empezar otra?'))return;menuStart(M)});bind('#hResume',menuClose);bind('#hClose',menuClose);
      bind('#hLoad',()=>{if(loadLocal()){menuClose();render()}});
      bind('#hCamp',()=>window.Campaign&&Campaign.open());
      bind('#hCustom',()=>{M.step=1;paint()});
      bind('#hTut',()=>{if(hasGame&&!confirm('¿Abandonar la partida en curso para hacer el tutorial?'))return;TUT.start()});bind('#hGloss',()=>TUT.openGlossary());bind('#hDocs',()=>{if(window.PDFV){PDFV.open();}});bind('#hRules',()=>UX.rules());bind('#hSlots',()=>UX.slotsUI());bind('#hNet',()=>UX.netUI());{const c=document.querySelector('#hCfm');if(c)c.onchange=()=>UX.setCfm(c.checked)}{const c=document.querySelector('#hAuto');if(c)c.onchange=()=>UX.setAuto(c.checked)}
      bind('#mCopy',async()=>{const t=await encodeState();try{await navigator.clipboard.writeText(t);toast('Código copiado')}catch(e){$('#code').style.display='block';$('#code').value=t}});
      bind('#mPaste',async()=>{const ta=$('#code');if(ta.style.display==='none'){ta.style.display='block';return}if(await decodeState(ta.value.trim())){menuClose();render()}else toast('Código inválido')});
      bind('#mTrain',()=>trainLocal($('#trainOut')));bind('#mReset',()=>{localStorage.removeItem('armada_weights');location.reload()});
      return}
    const st=M.step,side=st===2?1:0;
    const go=n=>{M.step=n;paint();const b=$('#wBody');if(b)b.scrollTop=0};
    bind('#wBack',()=>go(st-1));bind('#wPrev',()=>go(st-1));bind('#wX',menuClose);
    bind('#wNext',()=>{if(st===3)menuStart(M);else go(st+1)});
    o.querySelectorAll('[data-f]').forEach(e=>e.onclick=()=>{M.fac[side]=e.dataset.f;paint()});
    o.querySelectorAll('.ft[data-k]').forEach(e=>e.onclick=()=>{if(side){M.f1=e.dataset.k;M.rnd=false}else M.f0=e.dataset.k;
      o.querySelectorAll('.ft').forEach(x=>x.classList.toggle('sel',x===e));if(window.hap)hap('med')});
    o.querySelectorAll('[data-rnd]').forEach(e=>e.onclick=()=>{M.rnd=true;o.querySelectorAll('.ft').forEach(x=>x.classList.toggle('sel',x===e))});
    o.querySelectorAll('[data-build]').forEach(e=>e.onclick=()=>openBuilder(+e.dataset.build,{f0:M.f0,f1:M.f1,ai:M.ai}));
    o.querySelectorAll('[data-opp]').forEach(e=>e.onclick=()=>{M.ai=e.dataset.opp==='null'?null:e.dataset.opp;paint()});
    o.querySelectorAll('[data-t]').forEach(e=>e.onclick=()=>{M.table=e.dataset.t;paint()});
    const ob=q('#mObj');if(ob)ob.onchange=()=>{M.objOn=ob.checked};
    const un=q('#mUnl');if(un)un.onchange=()=>{M.unlimited=un.checked;if(un.checked)M.objOn=false;else M.objOn=true;paint()};
    const mm=q('#mManual');if(mm)mm.onchange=()=>{M.manual=mm.checked}};
  paint();
  if(!window._menuSpr){window._menuSpr=1;document.addEventListener('armspr',()=>{if(UI.M&&!$('#overlay').classList.contains('hidden')&&UI.M.step!==3){const b=$('#wBody'),y=b?b.scrollTop:0;UI.M.__repaint&&UI.M.__repaint(y)}})}
  M.__repaint=y=>{paint();const b=$('#wBody');if(b)b.scrollTop=y}}
async function encodeState(){const j=JSON.stringify({S:A.clone(UI.S),cfg:UI.cfg});if(window.CompressionStream){const cs=new CompressionStream('gzip');const w=cs.writable.getWriter();w.write(new TextEncoder().encode(j));w.close();const b=new Uint8Array(await new Response(cs.readable).arrayBuffer());let s='';b.forEach(x=>s+=String.fromCharCode(x));return 'AR1:'+btoa(s)}return 'AR0:'+btoa(unescape(encodeURIComponent(j)))}
async function decodeState(t){try{let j;if(t.startsWith('AR1:')){const bin=atob(t.slice(4));const b=Uint8Array.from(bin,c=>c.charCodeAt(0));const ds=new DecompressionStream('gzip');const w=ds.writable.getWriter();w.write(b);w.close();j=await new Response(ds.readable).text()}else j=decodeURIComponent(escape(atob(t.slice(4))));
  const d=JSON.parse(j);localStorage.setItem('armada_save',JSON.stringify(d));return loadLocal()}catch(e){return false}}
function trainLocal(out){let gen=0;const POP=6,GAMES=8;let best=G().AIWEIGHTS.slice();const gauss=()=>Math.sqrt(-2*Math.log(Math.random()+1e-12))*Math.cos(2*Math.PI*Math.random());
  const ms=[[FLEETS.rebel_core,FLEETS.empire_core],[FLEETS.rebel_alt,FLEETS.empire_alt]];
  const duel=(a,b)=>{let sc=0;for(let g=0;g<GAMES;g++){const side=g%2;globalThis.AIW=side?[b,a]:[a,b];const S=playAI({fleets:ms[g%2],seed:(Math.random()*1e9)|0,levels:['medium','medium']},3500);sc+=S.winner===side?1:S.winner===null?0.5:0}globalThis.AIW=null;return sc/GAMES};
  const step=()=>{if(gen>=10){localStorage.setItem('armada_weights',JSON.stringify(best));globalThis.AIWEIGHTS=best;out.textContent='Entrenamiento terminado y guardado ✔';return}
    let cand=null,cs=-1;for(let i=0;i<POP;i++){const w=best.map(x=>x+gauss()*0.3);const s=duel(w,best);if(s>cs){cs=s;cand=w}}if(cs>0.55)best=cand;gen++;out.textContent=`Generación ${gen}/10 · mejor puntuación ${cs.toFixed(2)}`;setTimeout(step,20)};step()}
function G(){return globalThis}

/* ---------- constructor de flotas ---------- */
function openBuilder(side,sel){
  const o=$('#overlay');let fac='rebel';const cnt={};let LIM=+(localStorage.getItem('armada_lim')||400)||400;let cmd='';const up={};
  // Ranuras reales por nave (barra de mejoras leída de su carta) + iconos extra de títulos (Liberator, Harrow...). Ver slots.js
  const SL=globalThis.SLOT;
  const flagIdx=()=>{let best=null;Object.entries(cnt).forEach(([k,n])=>{if(SHIPS[k]&&!SHIPS[k].flot)for(let i=0;i<n;i++)if(!best||SHIPS[k].pts>best.p)best={k,i,p:SHIPS[k].pts}});return best};
  const isFlag=(k,i)=>{const f=flagIdx();return !!f&&f.k===k&&f.i===i};
  const eqIds=(k,i)=>Object.values(up[k+'#'+i]||{}).filter(Boolean);
  const slotList=(k,i)=>SL.slots(k,eqIds(k,i));
  const nOf=(k,i,t)=>slotList(k,i).filter(x=>x.type===t).length;
  // una carta con dos iconos (equipo de armas / retrofit ofensivo) ocupa una ranura de cada uno
  const wtorOk=(k,i,self)=>{const eq=Object.entries(up[k+'#'+i]||{}).filter(([key,id])=>id&&key!==self);const w=eq.filter(([,id])=>UPG[id]&&UPG[id].type==='wtor').length+1,o=eq.filter(([,id])=>UPG[id]&&UPG[id].type==='offret').length;return nOf(k,i,'wteam')>=w&&nOf(k,i,'offret')>=w+o};
  const isModU=id=>!!(UPG[id]&&/^(Modificaci|Modification)/i.test(UPG[id].txt||''));
  const slotOk=(id,k,i,key)=>{if(Object.entries(up[k+'#'+i]||{}).some(([kk,o])=>o===id&&kk!==key))return false; /* RRG: una nave no puede equipar más de una copia de la misma carta de mejora */ if(UPG[id]&&UPG[id].type==='wtor'&&!wtorOk(k,i,key))return false;if(isModU(id)&&Object.entries(up[k+'#'+i]||{}).some(([kk,o])=>o&&kk!==key&&isModU(o)))return false; /* RRG: una nave no puede tener más de una carta Modificación */return SL.ok(id,k,SHIPS[k].size,isFlag(k,i))};
  const prune=()=>{for(const ik in up){const k=ik.split('#')[0],i=+ik.split('#')[1];if(!SHIPS[k])continue;for(let pass=0;pass<4;pass++){const sl=new Set(slotList(k,i).map(x=>x.key));for(const t in up[ik])if(!sl.has(t)||(up[ik][t]&&!slotOk(up[ik][t],k,i,t)))delete up[ik][t]}}};
  const draw=()=>{const ships=Object.entries(SHIPS).filter(([k,d])=>d.faction===fac),sq=Object.entries(SQUADS).filter(([k,d])=>d.faction===fac);
    const tot=Object.entries(cnt).reduce((a,[k,n])=>a+n*((SHIPS[k]||SQUADS[k]).pts),0)+(cmd&&CMD[cmd]?CMD[cmd].pts:0)+Object.entries(up).reduce((a,[ik,o])=>{const k=ik.split('#')[0],i=+ik.split('#')[1];return a+((cnt[k]||0)>i?Object.values(o).reduce((b,id)=>b+(id&&UPG[id]?UPG[id].pts:0),0):0)},0);
    const usedU=new Set();Object.entries(up).forEach(([ik,o])=>{const k=ik.split('#')[0],i=+ik.split('#')[1];if((cnt[k]||0)>i)Object.values(o).forEach(id=>{if(id)usedU.add(id)})});
    const inst=[];Object.entries(cnt).forEach(([k,n])=>{if(SHIPS[k])for(let i=0;i<n;i++)inst.push([k,i])});
    const nShips=Object.entries(cnt).reduce((a,[k,n])=>a+(SHIPS[k]?n:0),0);
    const sqPts=Object.entries(cnt).reduce((a,[k,n])=>a+(SQUADS[k]?n*SQUADS[k].pts:0),0);
    const row=(k,d,isShip)=>`<div class="row" style="justify-content:space-between"><span>${d.name} <span class="mut small">${d.pts} pts</span></span><span><button class="b sm" data-dec="${k}">−</button> <b>${cnt[k]||0}</b> <button class="b sm" data-inc="${k}">+</button></span></div>`;
    const nUDef=Object.entries(cnt).reduce((a,[k,n])=>a+(SQUADS[k]&&SQUADS[k].uniq&&(SQUADS[k].def||[]).length?n:0),0);const maxUDef=Math.floor(LIM/100);const sqMax=Math.ceil(LIM/3);
    const hasNonFlot=Object.keys(cnt).some(k=>cnt[k]>0&&SHIPS[k]&&!SHIPS[k].flot);
    /* RRG Nombres únicos: una flota no puede tener más de una carta con el mismo nombre único, aunque sean de tipos distintos (y 1 solo Millennium Falcon: Han/Lando) */
    const uN=[];const nrm=s=>s.replace(/\s*\(.*\)\s*$/,'').replace(/['"‘’“”]/g,'').trim().toLowerCase();
    Object.entries(cnt).forEach(([k,n])=>{if(SQUADS[k]&&SQUADS[k].uniq&&n>0)uN.push(nrm(SQUADS[k].name))});
    /* RRG Unique Names p.20: mismo tipo en cursiva completa (verificado en las imágenes de las 65 cartas únicas: solo Millennium Falcon y Slave I se repiten; IG-2000 e IG-2000b son tipos distintos) */
    [['rebelyt1300han','rebelyt1300lando','millennium falcon'],['empirefiresprayfett','empirefiresprayhondo','slave i']].forEach(([x,y,t])=>{if(cnt[x]>0&&cnt[y]>0)uN.push(t,t)});
    if(cmd&&CMD[cmd])uN.push(nrm(CMD[cmd].name));
    Object.entries(up).forEach(([ik,o2])=>{const kk=ik.split('#')[0],ii=+ik.split('#')[1];if((cnt[kk]||0)>ii)Object.values(o2).forEach(id=>{if(id&&uniqUp(id))uN.push(nrm(UPG[id].name))})});
    const dupU=uN.filter((n,i)=>uN.indexOf(n)!==i);
    const ok=nShips>=1&&!!cmd&&tot<=LIM&&sqPts<=sqMax&&nUDef<=maxUDef&&hasNonFlot&&!dupU.length;
    o.innerHTML=`<div class="box"><h2 style="margin-top:0;font-size:18px">Constructor de flota <span class="mut small">· J${side+1}</span></h2><div class="row">${Object.keys(FNAME).map(f=>`<button class="b sm ${fac===f?'pri':''}" data-f="${f}">${FNAME[f]}</button>`).join('')}</div>
    ${!cmd?`<div class="small" style="color:#e8b04a">El RRG exige un comandante: una flota debe tener exactamente una nave insignia. Elige uno para poder guardar la flota.</div>`:''}
    ${dupU.length?`<div class="small" style="color:#e88">Nombre único repetido: ${[...new Set(dupU)].join(', ')} (el RRG no permite dos cartas con el mismo nombre único)</div>`:''}<h3>Naves</h3><div class="col">${ships.map(([k,d])=>row(k,d,1)).join('')}</div><h3>Escuadrones <span class="mut small">(máx. ${sqMax} pts = un tercio redondeado hacia arriba · ases con fichas de defensa: ${nUDef}/${maxUDef}, uno por cada 100 pts)</span></h3><div class="col">${sq.map(([k,d])=>row(k,d,0)).join('')}</div>
    ${inst.length?`<h3>Mejoras <span class="mut small">(${Object.values(UPG).length} cartas; ranuras según la barra de cada nave)</span></h3>${inst.map(([k,i])=>`<div class="card" style="margin-bottom:6px"><b class="small">${SHIPS[k].name} #${i+1}</b>${slotList(k,i).map(sl=>{const t=sl.key;return `<div class="row" style="margin-top:3px"><span class="small mut" style="flex:0 0 112px">${UPGTYPE[sl.type]}${sl.ext?' (extra)':''}</span><select data-up="${k}#${i}" data-t="${t}" style="flex:1;min-width:0;padding:5px;border-radius:6px"><option value="">—</option>${Object.values(UPG).filter(x=>(x.type===sl.type||(sl.type==='wteam'&&x.type==='wtor'))&&(!x.fac||x.fac.includes(fac))&&(x.id===(up[k+'#'+i]||{})[t]||slotOk(x.id,k,i,t))).map(x=>`<option value="${x.id}" ${(up[k+'#'+i]||{})[t]===x.id?'selected':''} ${((uniqUp(x.id)&&usedU.has(x.id))||Object.entries(up[k+'#'+i]||{}).some(([tt,id])=>tt!==t&&id===x.id))&&(up[k+'#'+i]||{})[t]!==x.id?'disabled':''}>${x.name} (${x.pts})${x.impl?'':' · sin efecto'}</option>`).join('')}</select></div>`}).join('')}</div>`).join('')}`:''}
    <h3>Comandante <span class="mut small">(obligatorio · la nave más cara es la insignia)</span></h3><select id="bCmd" style="width:100%;padding:8px;border-radius:8px"><option value="">— elige comandante —</option>${Object.values(CMD).filter(c=>c.faction===fac).map(c=>`<option value="${c.id}" ${cmd===c.id?'selected':''}>${c.name} (${c.pts} pts)${c.impl?'':' · efecto no implementado'}</option>`).join('')}</select>${cmd?`<div class="row" style="margin-top:6px;align-items:flex-start">${CMD[cmd].img?`<img src="${CMD[cmd].img}" style="width:110px;border-radius:8px">`:''}<div class="small">${CMD[cmd].txt}</div></div>`:''}
    <div class="bsticky"><div style="margin-top:10px"><b style="color:${tot>LIM?'#ff5d73':'#7cffc4'}">${tot}/${LIM} pts</b> · escuadrones ${sqPts}/${sqMax} · <label class="small">total acordado <input id="bLim" type="number" min="20" max="1000" step="10" value="${LIM}" style="width:70px"></label></div>
    <div class="row" style="margin-top:10px"><button class="b pri" id="bOk" ${ok?'':'disabled'}>Guardar flota</button><button class="b" id="bCancel">Cancelar</button></div></div></div>`;
    $('#bCmd').onchange=e=>{cmd=e.target.value;draw()};
    $('#bLim').onchange=e=>{LIM=Math.max(20,Math.min(1000,+e.target.value||400));try{localStorage.setItem('armada_lim',LIM)}catch(_){}draw()};
    o.querySelectorAll('[data-up]').forEach(e=>e.onchange=()=>{const ik=e.dataset.up;(up[ik]||(up[ik]={}))[e.dataset.t]=e.value;prune();draw()});
    o.querySelectorAll('[data-f]').forEach(e=>e.onclick=()=>{fac=e.dataset.f;cmd='';for(const k in up)delete up[k];for(const k in cnt)delete cnt[k];draw()});
    o.querySelectorAll('[data-inc]').forEach(e=>e.onclick=()=>{const k=e.dataset.inc;if(SHIPS[k]&&(cnt[k]||0)>=12)return;if(SQUADS[k]&&SQUADS[k].uniq&&(cnt[k]||0)>=1)return;cnt[k]=(cnt[k]||0)+1;prune();draw()});
    o.querySelectorAll('[data-dec]').forEach(e=>e.onclick=()=>{const k=e.dataset.dec;if(cnt[k])cnt[k]--;prune();draw()});
    $('#bCancel').onclick=()=>openMenu();
    $('#bOk').onclick=()=>{const key='custom'+side;FLEETS[key]={name:'Personalizada J'+(side+1)+' ('+tot+' pts)',faction:fac,ships:[],squads:[],cmdr:cmd||undefined,upg:[]};
      for(const [k,n] of Object.entries(cnt))for(let i=0;i<n;i++){(SHIPS[k]?FLEETS[key].ships:FLEETS[key].squads).push(k);if(SHIPS[k])FLEETS[key].upg.push(Object.values(up[k+'#'+i]||{}).filter(Boolean))}
      try{localStorage.setItem('armada_'+key,JSON.stringify(FLEETS[key]))}catch(e){}
      UI.cfgPending={...sel,['f'+side]:key};UI.cfg=Object.assign({},UI.cfg||{},{f0:UI.cfgPending.f0,f1:UI.cfgPending.f1,ai:UI.cfgPending.ai});openMenu()}};
  draw()}

/* ---------- inicio ---------- */
function init(){
  for(const k of ['custom0','custom1'])try{const f=JSON.parse(localStorage.getItem('armada_'+k));if(f)FLEETS[k]=f}catch(e){}
  cv=$('#board');ctx=cv.getContext('2d');bindInput();resize();
  try{const w=JSON.parse(localStorage.getItem('armada_weights'));if(w&&w.length===globalThis.AIWEIGHTS.length)globalThis.AIWEIGHTS=w}catch(e){}
  if('serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});
  setInterval(tick,420);(function loop(){if(UI.m3d&&window.V3)V3.frame();else draw();requestAnimationFrame(loop)})();
  setInterval(()=>{if(UI.S&&me()!==undefined)render()},900);
  if(!loadLocal())openMenu();else{render();toast('Partida guardada recuperada')}}
window.addEventListener('load',init);
window.UIx={onTap:(...a)=>onTap(...a),toast:(...a)=>toast(...a)};
function adopt(raw,my){const d=JSON.parse(raw);UI.S=A.revive(d.S);MM.setWide(!!UI.S.wide);if(UI.S.short)MM.setShort(true);UI.cfg=d.cfg||UI.cfg;UI.humans=[true,true];UI.S.players[my].ai=null;UI.S.players[my^1].ai='remote';UI.sel=null;UI.mode=null;UI.man=null;UI.atkZone=null;UI.cmdSel={};UI.askOpen=false;UI.dirty=true;{const ov=$('#overlay');if(ov.querySelector('.objwait')&&UI.S.phase!=='objective')ov.classList.add('hidden')}fit();consumeEvents();render()}
window.UIdebug={consumeEvents,newGame,render,act,tick,onTap,s2w,w2s,pickAt,adopt,dim:()=>[W,H]};
})();
