/* RITR — mapa esquemático del Borde Exterior (pentágono de 5 áreas) con localizaciones pulsables */
(function(G){
'use strict';
const R=G.RITR,K=G.RITRC,U=G.RITRUI;const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const stk=n=>K.C&&K.C.map?K.C.map[n]:null;
const RN=['I','II','III','IV','V'];
const CX=240,CY=245,RAD=138,AR=100;
const ac=a=>{const t=(-90+72*(a-1))*Math.PI/180;return [CX+RAD*Math.cos(t),CY+RAD*Math.sin(t)]};
const short=n=>n.replace(/^(Ring of |Smuggler's )/,'').slice(0,9);
function layout(){const pos={};
  for(let a=1;a<=5;a++){const mine=R.LOCS.filter(l=>l.ar.length===1&&l.ar[0]===a),[x,y]=ac(a),k=mine.length,out=(-90+72*(a-1))*Math.PI/180;
    mine.forEach((l,i)=>{const t=out+Math.PI/2*0+2*Math.PI*i/k+Math.PI/k,r=k>1?60:0;pos[l.n]=[x+r*Math.cos(t),y+r*Math.sin(t)]})}
  R.LOCS.filter(l=>l.ar.length>1).forEach(l=>{const [a,b]=l.ar,A=ac(a),B=ac(b);pos[l.n]=[(A[0]+B[0])/2,(A[1]+B[1])/2]});
  /* separar nodos que quedaron muy cerca */
  const ns=Object.keys(pos);for(let it=0;it<60;it++)for(let i=0;i<ns.length;i++)for(let j=i+1;j<ns.length;j++){const p=pos[ns[i]],q=pos[ns[j]],dx=q[0]-p[0],dy=q[1]-p[1],d=Math.hypot(dx,dy)||0.1;if(d<52){const m=(52-d)/2,ux=dx/d,uy=dy/d;p[0]-=ux*m;p[1]-=uy*m;q[0]+=ux*m;q[1]+=uy*m}}
  return pos}
let POS=null;
U.mapSvg=function(cfg){cfg=cfg||{};POS=POS||layout();const hi=cfg.targets?new Set(cfg.targets):null;
  const blobs=[1,2,3,4,5].map(a=>{const [x,y]=ac(a);const bases=['tu','IA'].map((n,t)=>R.LOCS.some(l=>l.ar.includes(a)&&stk(l.n)&&stk(l.n).t===t&&stk(l.n).k==='base')?n:'').filter(Boolean);
    return `<circle cx="${x}" cy="${y}" r="${AR}" fill="hsla(${210+a*28},60%,40%,.13)" stroke="hsla(${210+a*28},70%,60%,.35)" stroke-width="1.5"/><text x="${x}" y="${y+6}" text-anchor="middle" font-size="34" font-weight="800" fill="hsla(${210+a*28},60%,70%,.16)">${RN[a-1]}</text>`}).join('');
  let ring='';for(let a=1;a<=5;a++){const A=ac(a),B=ac(a%5+1);ring+=`<line x1="${A[0]}" y1="${A[1]}" x2="${B[0]}" y2="${B[1]}" stroke="#4a5a8a" stroke-width="1" stroke-dasharray="3 4" opacity=".6"/>`}
  const nodes=R.LOCS.map(l=>{const [x,y]=POS[l.n],s=stk(l.n),sel=!hi||hi.has(l.n);
    const col=s?(s.t===0?'#7cffc4':'#ff8a8a'):'#9db4ff';const fill=s&&s.k==='base'?col:'#101a38';
    const ico=s&&s.k==='base'?'▣':'';
    return `<g class="mnode" data-l="${esc(l.n)}" style="cursor:pointer;opacity:${sel?1:.35}"><circle cx="${x}" cy="${y}" r="26" fill="transparent"/><circle cx="${x}" cy="${y}" r="9.5" fill="${fill}" stroke="${col}" stroke-width="${s?2.5:1.6}"/>${s&&s.k!=='base'?`<circle cx="${x}" cy="${y}" r="3.6" fill="${col}"/>`:''}<text x="${x}" y="${y+3.4}" text-anchor="middle" font-size="9" font-weight="800" fill="#06101e">${l.b?'+'+l.b:''}</text><text x="${x}" y="${y+23}" text-anchor="middle" font-size="10" fill="#d6e2ff" paint-order="stroke" stroke="#050914" stroke-width="2.6">${esc(short(l.n))}</text>${l.ar.length>1?`<text x="${x}" y="${y-13}" text-anchor="middle" font-size="9" fill="#ffd24a">⇄</text>`:''}</g>`}).join('');
  return `<svg class="rmap" viewBox="0 0 480 490" width="100%" style="max-height:62dvh;touch-action:manipulation">${blobs}${ring}${nodes}</svg><div class="small mut" style="text-align:center">▣ base · ● presencia · tuya en verde, IA en rojo · número = bonus · ⇄ frontera entre áreas</div><div id="mapDet"></div>`};
U.mapBind=function(root,cfg){cfg=cfg||{};const det=root.querySelector('#mapDet');if(!det)return;
  root.querySelectorAll('.mnode').forEach(g=>g.onclick=()=>{const n=g.dataset.l,l=K.loc?K.loc(n):R.LOCS.find(x=>x.n===n);if(!l)return;try{navigator.vibrate&&navigator.vibrate(8)}catch(e){}
    root.querySelectorAll('.mnode circle:nth-child(2)').forEach(c=>c.setAttribute('r','9.5'));g.querySelector('circle:nth-child(2)').setAttribute('r','12');
    const s=stk(n),can=!cfg.targets||cfg.targets.includes(n);
    det.innerHTML=`<div class="loc" style="cursor:default"><div class="lh"><b>${esc(n)}</b>${s?(s.k==='base'?`<span class="bd ${s.t===0?'ok':'bad'}">Base ${s.t===0?'tuya':'enemiga'}</span>`:`<span class="bd ${s.t===0?'ok':'warn'}">Presencia ${s.t===0?'tuya':'enemiga'}</span>`):'<span class="bd ok">Libre</span>'}<span class="bd star">★ +${l.b}</span><span class="bd">Área ${l.ar.map(a=>RN[a-1]).join('/')}</span></div><div class="chips">${(U.rewTxt?U.rewTxt(l):'').split(' · ').filter(Boolean).map(x=>`<span class="ch">${x}</span>`).join('')}${(U.effTxt?U.effTxt(l):'').split(', ').filter(x=>x&&x!=='—').map(x=>`<span class="ch ef">${x}</span>`).join('')}</div>${cfg.onPick&&can?`<button class="b pri" id="mapGo" style="margin-top:8px;width:100%;min-height:44px">${esc(cfg.label||'Elegir')} ${esc(n)}</button>`:(cfg.onPick?'<div class="small mut" style="margin-top:6px">No disponible como objetivo.</div>':'')}</div>`;
    const go=det.querySelector('#mapGo');if(go)go.onclick=()=>cfg.onPick(n);det.scrollIntoView&&det.scrollIntoView({block:'nearest',behavior:'smooth'})})};
})(window);
