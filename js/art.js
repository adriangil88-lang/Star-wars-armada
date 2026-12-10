/* Arte procedural en caché: fondo de mesa y texturas de obstáculos (se genera una vez en un canvas fuera de pantalla) */
(function(){
  let bgC=null,bgKey='';const pats={};
  function rng(seed){let r=seed>>>0;return()=>(r=(r*1664525+1013904223)>>>0)/4294967296}
  const T={};
  function tblName(){try{return (window.V3&&V3.tbl)||localStorage.getItem('armada_tbl')||'frozen'}catch(e){return 'frozen'}}
  function realTable(){const MM=window.MM,k=tblName(),key=k+MM.W+'x'+MM.H;const t=T[key];if(t&&t.c)return t.c;if(t)return null;T[key]={c:null};
    const im=new Image();im.onload=()=>{try{const c=document.createElement('canvas');c.width=MM.WIDE?2048:1024;c.height=MM.SHORT?2048:1024;const x=c.getContext('2d');
      x.drawImage(im,0,0,1024,1024);if(MM.WIDE){x.save();x.translate(2048,0);x.scale(-1,1);x.drawImage(im,0,0,1024,1024);x.restore()}
      if(MM.SHORT){x.save();x.translate(0,2048);x.scale(1,-1);x.drawImage(im,0,0,1024,1024);x.restore()}
      x.fillStyle='rgba(2,4,12,.28)';x.fillRect(0,0,c.width,c.height);T[key].c=c;if(window.UI)UI.dirty=true}catch(e){}};
    im.onerror=()=>{};im.src='assets/m3d/tex/table_'+k+'.jpg';return null}
  window.boardTex=function(){
    const MM=window.MM;if(!MM||!document.createElement)return null;
    const rt=realTable();if(rt)return rt;
    const key=MM.W+'x'+MM.H;if(bgC&&bgKey===key)return bgC;
    try{
      const sc=0.5,w=Math.max(64,Math.round(MM.W*sc)),h=Math.max(64,Math.round(MM.H*sc));
      const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');
      let g=x.createRadialGradient(w/2,h/2,10,w/2,h/2,Math.max(w,h)*0.75);g.addColorStop(0,'#101c3e');g.addColorStop(.6,'#0a1230');g.addColorStop(1,'#04060f');x.fillStyle=g;x.fillRect(0,0,w,h);
      const r=rng(4242);
      // nebulosas suaves
      for(let i=0;i<7;i++){const cx=r()*w,cy=r()*h,rad=(0.18+r()*0.28)*Math.max(w,h);const hue=[220,265,200,300][i%4];
        const n=x.createRadialGradient(cx,cy,0,cx,cy,rad);n.addColorStop(0,`hsla(${hue},70%,45%,.13)`);n.addColorStop(1,`hsla(${hue},70%,30%,0)`);x.fillStyle=n;x.fillRect(0,0,w,h)}
      // estrellas
      for(let i=0;i<420;i++){const a=r(),s=a>0.97?1.8:a>0.85?1.1:0.6;x.fillStyle=`rgba(${200+r()*55|0},${210+r()*45|0},255,${0.25+r()*0.6})`;x.beginPath();x.arc(r()*w,r()*h,s,0,6.283);x.fill()}
      // rejilla táctica muy tenue
      x.strokeStyle='rgba(120,160,255,.05)';x.lineWidth=1;const st=w/12;for(let i=1;i<12;i++){x.beginPath();x.moveTo(i*st,0);x.lineTo(i*st,h);x.stroke()}for(let j=1;j<h/st;j++){x.beginPath();x.moveTo(0,j*st);x.lineTo(w,j*st);x.stroke()}
      // viñeta
      const v=x.createRadialGradient(w/2,h/2,Math.min(w,h)*0.45,w/2,h/2,Math.max(w,h)*0.8);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.45)');x.fillStyle=v;x.fillRect(0,0,w,h);
      bgC=c;bgKey=key;return c}catch(e){return null}
  };
  const BASE={asteroid:['#6b5d50','#3f352d','#8a7a68'],debris:['#4a5263','#262c38','#7f8aa0'],station:['#2a8a82','#124a46','#6fd6cc'],dust:['#7a6a3a','#4a3e1a','#b8a35a'],purrgil:['#6a4690','#32204a','#a07ad0'],rift:['#0a0a2a','#000010','#3a2a90'],exogorth:['#8a3a3a','#3a1212','#c06a5a']};
  const OT={asteroid:'ob_asteroid1',debris:'ob_debris2',station:'ob_station'};const real={};
  window.obsFill=function(ctx,type){
    if(OT[type]&&real[type]===undefined){real[type]=null;const im=new Image();im.onload=()=>{try{const c=document.createElement('canvas');c.width=c.height=256;c.getContext('2d').drawImage(im,0,0,256,256);real[type]=c;pats[type]=undefined;if(window.UI)UI.dirty=true}catch(e){}};im.src='assets/m3d/tex/'+OT[type]+'.jpg'}
    if(real[type])return ctx.createPattern(real[type],'repeat');
    if(pats[type]!==undefined)return pats[type];
    try{const b=BASE[type];if(!b){return pats[type]=null}
      const n=128,c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d');x.fillStyle=b[0];x.fillRect(0,0,n,n);const r=rng(type.length*977+type.charCodeAt(0));
      const blob=(cx,cy,rad,col,al)=>{x.globalAlpha=al;x.fillStyle=col;x.beginPath();x.arc(cx,cy,rad,0,6.283);x.fill()};
      for(let i=0;i<90;i++){const cx=r()*n,cy=r()*n,rad=2+r()*12,col=r()<.5?b[1]:b[2];for(const dx of[-n,0,n])for(const dy of[-n,0,n])blob(cx+dx,cy+dy,rad,col,.12+r()*.2)}
      if(type==='station'){x.globalAlpha=.35;x.strokeStyle=b[2];x.lineWidth=1;for(let i=0;i<n;i+=16){x.beginPath();x.moveTo(i,0);x.lineTo(i,n);x.moveTo(0,i);x.lineTo(n,i);x.stroke()}}
      x.globalAlpha=1;
      return pats[type]=ctx.createPattern(c,'repeat')}catch(e){return pats[type]=null}
  };

  /* sprites cenitales de naves y escuadrones (renderizados de los modelos 3D del mod), cargados bajo demanda */
  let packState=0;const imgs={};
  function loadPack(){if(packState)return;packState=1;try{const sc=document.createElement('script');sc.src='assets/spr_pack.js';sc.onload=()=>{packState=2;if(window.UI)UI.dirty=true;try{document.dispatchEvent(new Event('armspr'))}catch(e){}};sc.onerror=()=>{packState=3};document.head.appendChild(sc)}catch(e){packState=3}}
  window.sprSrc=function(kind,key){const P=window.__ARM_SPR;if(!P){loadPack();return null}return (P[kind]&&P[kind][key])||null};
  window.sprImg=function(kind,key){
    const P=window.__ARM_SPR;if(!P){loadPack();return null}
    const k=kind+':'+key;let e=imgs[k];if(e===undefined){const src=P[kind]&&P[kind][key];if(!src){imgs[k]=null;return null}
      e=imgs[k]={img:new Image(),hh:P.m[kind][key],ok:false};e.img.onload=()=>{e.ok=true;if(window.UI)UI.dirty=true};e.img.src=src}
    return e&&e.ok?e:null};

  /* háptica: vibración (Android) o conmutador háptico (iOS 17.4+ dentro de un gesto del usuario) */
  let lastHap=0;
  window.hap=function(kind){try{const now=Date.now();if(now-lastHap<35)return;lastHap=now;
    const pat={light:8,med:18,heavy:[30,40,30],ok:[10,30,10]}[kind||'light'];
    if(navigator.vibrate){navigator.vibrate(pat);return}
    const l=document.createElement('label');l.style.cssText='position:fixed;left:-99px;top:-99px;opacity:0;pointer-events:none';const i=document.createElement('input');i.type='checkbox';i.setAttribute('switch','');l.appendChild(i);document.body.appendChild(l);l.click();setTimeout(()=>l.remove(),60)}catch(e){}};
  document.addEventListener('pointerdown',e=>{const t=e.target&&e.target.closest&&e.target.closest('button,.fleetcard,.loc,.mnode,[data-i],[data-l]');if(t&&!t.disabled)window.hap('light')},{passive:true});
})();
