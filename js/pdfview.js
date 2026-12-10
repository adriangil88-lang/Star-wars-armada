/* Visor de documentos PDF (reglas RRG 1.5.0, Learn to Play, Rebellion in the Rim) con desplegable y buscador de palabras. */
(function(G){'use strict';
const $=s=>document.querySelector(s);
const DOCS=[
 {id:'rrg_1_5_0',name:'Rules Reference Guide 1.5.0 (RRG)',pdf:'docs/rrg_1_5_0.pdf'},
 {id:'learn_to_play_1_5',name:'Learn to Play 1.5 (guía de inicio)',pdf:'docs/learn_to_play_1_5.pdf'},
 {id:'rebellion_in_the_rim',name:'Rebellion in the Rim (campaña)',pdf:'docs/rebellion_in_the_rim.pdf'}];
const norm=s=>String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9ñ]+/g,'');
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const V={cur:DOCS[0],page:1,zoom:1,pdf:null,words:{},res:[],ri:-1,q:'',tok:0,scope:'doc'};
function loadScript(src){return new Promise((ok,ko)=>{if(G.pdfjsLib)return ok();const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>ko(new Error('No se pudo cargar el visor PDF'));document.head.appendChild(s)})}
async function openDoc(d,page){V.cur=d;V.page=page||1;V.pdf=null;$('#pdfSel').value=d.id;status('Cargando…');
  try{await loadScript('js/vendor/pdf.min.js');G.pdfjsLib.GlobalWorkerOptions.workerSrc='js/vendor/pdf.worker.min.js';
    V.pdf=await G.pdfjsLib.getDocument(d.pdf).promise}catch(e){status('Error al abrir el PDF: '+e.message);return}
  await show(V.page)}
function status(t){const e=$('#pdfSt');if(e)e.textContent=t}
async function words(d){if(V.words[d.id])return V.words[d.id];try{const r=await fetch('docs/'+d.id+'.words.json');V.words[d.id]=await r.json()}catch(e){V.words[d.id]=[]}return V.words[d.id]}
async function show(n){if(!V.pdf)return;n=Math.max(1,Math.min(V.pdf.numPages,n));V.page=n;const tok=++V.tok;
  const pg=await V.pdf.getPage(n);if(tok!==V.tok)return;const box=$('#pdfBody');const cw=Math.max(200,box.clientWidth-8);
  const vp1=pg.getViewport({scale:1});const css=cw/vp1.width*V.zoom;const dpr=Math.min(2,G.devicePixelRatio||1);
  let sc=css*dpr;const maxPx=9e6;if(vp1.width*vp1.height*sc*sc>maxPx)sc=Math.sqrt(maxPx/(vp1.width*vp1.height));
  const vp=pg.getViewport({scale:sc});const cv=$('#pdfCv');cv.width=Math.floor(vp.width);cv.height=Math.floor(vp.height);
  const cssW=vp1.width*css,cssH=vp1.height*css;cv.style.width=cssW+'px';cv.style.height=cssH+'px';$('#pdfPg').style.width=cssW+'px';$('#pdfPg').style.height=cssH+'px';
  status('Página '+n+' / '+V.pdf.numPages);$('#pdfNum').value=n;
  if(V.rt){try{V.rt.cancel()}catch(e){}try{await V.rt.promise}catch(e){}}if(tok!==V.tok)return;V.rt=pg.render({canvasContext:cv.getContext('2d'),viewport:vp});try{await V.rt.promise}catch(e){return}if(tok!==V.tok)return;
  await hl(n);box.scrollTop=0}
async function hl(n){const lay=$('#pdfHl');lay.innerHTML='';const hits=V.res.filter(r=>r.doc===V.cur.id&&r.page===n);if(!hits.length)return;
  const W=await words(V.cur);const pw=W[n-1];if(!pw)return;const cur=V.res[V.ri];let first=null;
  for(const h of hits){const isC=cur===h;for(let i=h.i;i<h.i+h.len;i++){const w=pw.words[i];if(!w)continue;const d=document.createElement('div');d.className='hlw'+(isC?' cur':'');
    d.style.cssText=`left:${w[1]*100}%;top:${w[2]*100}%;width:${w[3]*100}%;height:${w[4]*100}%`;lay.appendChild(d);if(isC&&!first)first=d}}
  if(first)setTimeout(()=>first.scrollIntoView({block:'center',behavior:'smooth'}),60)}
async function search(q){V.q=q;V.res=[];V.ri=-1;const out=$('#pdfRes');out.innerHTML='';out.classList.remove('min');const toks=q.trim().split(/\s+/).map(norm).filter(Boolean);
  if(!toks.length){status('');return}
  const docs=V.scope==='all'?DOCS:[V.cur];status('Buscando…');
  for(const d of docs){const W=await words(d);W.forEach((pw,pi)=>{const nw=pw.nw||(pw.nw=pw.words.map(w=>norm(w[0])));
    for(let i=0;i<nw.length;i++){let j=0;/* exacta en las palabras previas; contiene/prefijo en la última */
      let ok=true,kk=i;for(j=0;j<toks.length;j++){while(kk<nw.length&&nw[kk]==='')kk++;const w=nw[kk];if(w==null){ok=false;break}if(j<toks.length-1?w!==toks[j]:!w.includes(toks[j])){ok=false;break}kk++}
      if(ok){const len=kk-i;const ctx=pw.words.slice(Math.max(0,i-6),i+len+8).map(w=>w[0]).join(' ');V.res.push({doc:d.id,page:pi+1,i,len,ctx})}}})}
  const nm=id=>DOCS.find(d=>d.id===id).name.split(' (')[0];
  status(V.res.length?V.res.length+' resultado(s)':'Sin resultados para «'+q+'»');
  out.innerHTML=V.res.slice(0,300).map((r,i)=>`<button class="pdfhit" data-i="${i}"><b>${esc(nm(r.doc))}</b> · p. ${r.page}<br><span>${esc(r.ctx)}</span></button>`).join('')+(V.res.length>300?'<div class="mut small">Mostrando los 300 primeros…</div>':'');
  if(V.res.length)goHit(0)}
async function goHit(i){if(!V.res.length)return;V.ri=(i+V.res.length)%V.res.length;const r=V.res[V.ri];const d=DOCS.find(x=>x.id===r.doc);
  document.querySelectorAll('.pdfhit').forEach(b=>b.classList.toggle('on',+b.dataset.i===V.ri));
  if(d!==V.cur||!V.pdf)await openDoc(d,r.page);else await show(r.page);
  const b=document.querySelector('.pdfhit.on');if(b)b.scrollIntoView({block:'nearest'});status('Resultado '+(V.ri+1)+'/'+V.res.length+' · p. '+r.page)}
function build(){const o=document.createElement('div');o.id='pdfv';o.className='hidden';
  o.innerHTML=`<div id="pdfTop"><select id="pdfSel">${DOCS.map(d=>`<option value="${d.id}">${esc(d.name)}</option>`).join('')}</select><button id="pdfX" class="b sm">✕</button></div>
  <div id="pdfBar"><input id="pdfQ" type="search" placeholder="Buscar palabra o frase…" autocomplete="off"><button id="pdfGo" class="b sm pri">Buscar</button><button id="pdfPv" class="b sm">◀</button><button id="pdfNx" class="b sm">▶</button><label class="small"><input type="checkbox" id="pdfAll"> todos</label></div>
  <div id="pdfBar2"><button id="pdfP1" class="b sm">⏮</button><button id="pdfP0" class="b sm">‹</button><input id="pdfNum" type="number" min="1" value="1"><button id="pdfP2" class="b sm">›</button><button id="pdfZm" class="b sm">−</button><button id="pdfZp" class="b sm">+</button><button id="pdfLs" class="b sm" title="Lista de resultados">☰</button><span id="pdfSt" class="mut small"></span></div>
  <div id="pdfRes"></div><div id="pdfBody"><div id="pdfPg"><canvas id="pdfCv"></canvas><div id="pdfHl"></div></div></div>`;
  document.body.appendChild(o);
  $('#pdfX').onclick=close;$('#pdfSel').onchange=e=>{const d=DOCS.find(x=>x.id===e.target.value);openDoc(d,1)};
  const go=()=>{status.base='';search($('#pdfQ').value)};$('#pdfGo').onclick=go;$('#pdfQ').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();go();e.target.blur()}};
  $('#pdfAll').onchange=e=>{V.scope=e.target.checked?'all':'doc';if($('#pdfQ').value)go()};
  $('#pdfPv').onclick=()=>goHit(V.ri-1);$('#pdfNx').onclick=()=>goHit(V.ri+1);
  $('#pdfP1').onclick=()=>show(1);$('#pdfP0').onclick=()=>show(V.page-1);$('#pdfP2').onclick=()=>show(V.page+1);$('#pdfNum').onchange=e=>show(+e.target.value||1);
  $('#pdfZm').onclick=()=>{V.zoom=Math.max(0.6,V.zoom/1.25);show(V.page)};$('#pdfZp').onclick=()=>{V.zoom=Math.min(4,V.zoom*1.25);show(V.page)};
  $('#pdfRes').onclick=e=>{const b=e.target.closest('.pdfhit');if(b){goHit(+b.dataset.i);$('#pdfRes').classList.add('min')}};$('#pdfLs').onclick=()=>$('#pdfRes').classList.toggle('min');
  let sx=null;$('#pdfBody').addEventListener('touchstart',e=>{sx=e.touches.length===1?[e.touches[0].clientX,e.touches[0].clientY]:null},{passive:true});
  $('#pdfBody').addEventListener('touchend',e=>{if(!sx||V.zoom>1.05)return;const t=e.changedTouches[0];const dx=t.clientX-sx[0],dy=t.clientY-sx[1];if(Math.abs(dx)>90&&Math.abs(dy)<50){show(V.page+(dx<0?1:-1))}sx=null},{passive:true});
  G.addEventListener('resize',()=>{if(!o.classList.contains('hidden'))show(V.page)})}
function open(id,page,q){if(!$('#pdfv'))build();$('#pdfv').classList.remove('hidden');const d=DOCS.find(x=>x.id===id)||V.cur;
  if(q){$('#pdfQ').value=q}openDoc(d,page||V.page).then(()=>{if(q){status.base='';search(q)}})}
function close(){const o=$('#pdfv');if(o)o.classList.add('hidden')}
status.base='';
G.PDFV={open,close,DOCS};
function init(){const b=document.createElement('button');b.id='btnDocs';b.className='ic';b.title='Documentos PDF (reglas, guías, campaña)';b.textContent='📚';
  const t=$('#btnLog');if(t&&t.parentNode)t.parentNode.insertBefore(b,t);b.onclick=()=>open()}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})(window);
