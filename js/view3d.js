/* Vista 3D (WebGL1 propio, sin librerías). Reutiliza el estado y la lógica del juego:
   - El tablero 2D (arcos, reglas, selección, fichas, obstáculos planos…) se dibuja en un canvas
     fuera de pantalla y se aplica como textura sobre la mesa (UI.h3d oculta los cascos planos).
   - Sobre la mesa se pintan los modelos reales del mod (assets/m3d/*.bin + tex/*.jpg).
   - Un toque se proyecta sobre el plano de la mesa y se entrega a onTap() con coordenadas de mundo. */
(function(){
const V3={on:false,ready:false,yaw:0,pitch:0.95,dist:1500,tx:0,tz:0,disp:{},FZ:{},models:{},texs:{},idx:null,last:0,texAt:0};
window.V3=V3;
let gl,cv3,prog,loc={},quadBuf,texCv,texCtx,overTex,tableTex,grayTex,floorTex,fb=null,ext32=false,boot=null;
const TEXN=1536,FOV=0.75;
/* ---------- matrices (column-major) ---------- */
const mul=(a,b)=>{const o=new Float32Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+j]*b[i*4+k];o[i*4+j]=s}return o};
const persp=(f,a,n,fa)=>{const t=1/Math.tan(f/2),o=new Float32Array(16);o[0]=t/a;o[5]=t;o[10]=(fa+n)/(n-fa);o[11]=-1;o[14]=2*fa*n/(n-fa);return o};
const norm=v=>{const l=Math.hypot(v[0],v[1],v[2])||1;return[v[0]/l,v[1]/l,v[2]/l]};
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const lookAt=(e,t)=>{const f=norm([t[0]-e[0],t[1]-e[1],t[2]-e[2]]),r=norm(cross(f,[0,1,0])),u=cross(r,f);
  return new Float32Array([r[0],u[0],-f[0],0,r[1],u[1],-f[1],0,r[2],u[2],-f[2],0,-(r[0]*e[0]+r[1]*e[1]+r[2]*e[2]),-(u[0]*e[0]+u[1]*e[1]+u[2]*e[2]),(f[0]*e[0]+f[1]*e[1]+f[2]*e[2]),1])};
const modelM=(x,y,z,phi,s,cx,cz)=>{ // T * Ry(phi) * S * T(-c)
  if(typeof phi==='object'){const R=phi.R,o=new Float32Array(16),c=[cx,phi.cy,cz];for(let i=0;i<12;i++)o[i]=R[i]*s;o[15]=1;for(let r=0;r<3;r++)o[12+r]=[x,y,z][r]-(o[r]*c[0]+o[4+r]*c[1]+o[8+r]*c[2]);return o}
  const c=Math.cos(phi),sn=Math.sin(phi),o=new Float32Array(16);
  o[0]=c*s;o[2]=-sn*s;o[5]=s;o[8]=sn*s;o[10]=c*s;o[15]=1;
  o[12]=x+(-cx*o[0]-cz*o[8]);o[13]=y;o[14]=z+(-cx*o[2]-cz*o[10]);return o};
const rotM=phi=>{if(typeof phi==='object')return phi.R;const c=Math.cos(phi),s=Math.sin(phi);return new Float32Array([c,0,-s,0,0,1,0,0,s,0,c,0,0,0,0,1])};
/* ---------- GL ---------- */
const VS=`attribute vec3 aP;attribute vec2 aT;attribute vec3 aN;uniform vec3 uMn,uExt;uniform vec2 uUmn,uUext;uniform mat4 uMVP,uR;varying vec2 vT;varying vec3 vN;varying float vH;
void main(){vec3 t=(aP*32767.0+32768.0)/65535.0;vec3 p=uMn+t*uExt;vT=uUmn+aT*uUext;vN=(uR*vec4(aN,0.0)).xyz;vH=p.y;gl_Position=uMVP*vec4(p,1.0);}`;
const FS=`precision mediump float;uniform sampler2D uTex;uniform vec3 uL;uniform float uDim;uniform vec3 uTint;varying vec2 vT;varying vec3 vN;varying float vH;
void main(){vec4 c=texture2D(uTex,vT);vec3 n=normalize(vN);float d=max(dot(n,uL),0.0);float h=max(dot(n,normalize(vec3(-0.5,0.3,-0.6))),0.0)*0.18;
 vec3 hv=normalize(uL+vec3(0.0,0.85,0.55));float sp=pow(max(dot(n,hv),0.0),28.0)*0.22;vec3 col=(c.rgb*(0.42+0.7*d+h)+sp*c.rgb+sp*0.35)*uDim+uTint*0.10;gl_FragColor=vec4(col,1.0);}`;
const VQ=`attribute vec3 aP;attribute vec2 aT;uniform mat4 uMVP;varying vec2 vT;void main(){vT=aT;gl_Position=uMVP*vec4(aP,1.0);}`;
const FQ=`precision mediump float;uniform sampler2D uTex;uniform vec4 uCol;uniform float uUse;varying vec2 vT;void main(){vec4 c=texture2D(uTex,vT);gl_FragColor=mix(uCol,c,uUse);}`;
function sh(t,src){const s=gl.createShader(t);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));return s}
function mk(vs,fs){const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,vs));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,fs));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));return p}
function initGL(){
  cv3=document.getElementById('board3d');gl=cv3.getContext('webgl',{antialias:true,alpha:!!window.__SPR,premultipliedAlpha:false})||cv3.getContext('experimental-webgl');
  if(!gl)throw new Error('WebGL no disponible');
  ext32=!!gl.getExtension('OES_element_index_uint');
  prog=mk(VS,FS);V3.pm=prog;V3.pq=mk(VQ,FQ);
  const U=(p,names)=>{const o={};for(const n of names)o[n]=gl.getUniformLocation(p,n);return o};
  loc.m=U(prog,['uMn','uExt','uUmn','uUext','uMVP','uR','uTex','uL','uDim','uTint']);loc.q=U(V3.pq,['uMVP','uTex','uCol','uUse']);
  quadBuf=gl.createBuffer();
  texCv=document.createElement('canvas');texCv.width=TEXN;texCv.height=TEXN;texCtx=texCv.getContext('2d');
  overTex=newTex();floorTex=newTex();tableTex=newTex();grayTex=newTex();gl.bindTexture(gl.TEXTURE_2D,grayTex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([120,125,135,255]));
  gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE);gl.cullFace(gl.BACK)}
function newTex(){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return t}
const pot=n=>{let p=1;while(p*2<=n)p*=2;return p};
function texture(name){ // textura de modelo, carga perezosa
  if(!name)return grayTex;let e=V3.texs[name];if(e)return e.t;
  const t=newTex();e={t};V3.texs[name]=e;const im=new Image();im.onload=()=>{
    const c=document.createElement('canvas');c.width=pot(im.width);c.height=pot(im.height);c.getContext('2d').drawImage(im,0,0,c.width,c.height);
    gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);
    gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)};
  im.src='assets/m3d/tex/'+name+'.jpg';return t}
function jget(u){ // JSON por fetch o, si falla (artefacto web), por <script> .js que rellena window.__J
  const J=window.__J=window.__J||{};if(J[u])return Promise.resolve(J[u]);
  const viaScript=()=>new Promise((ok,ko)=>{const sc=document.createElement('script');sc.src=u.replace(/\.json$/,'.js');sc.onload=()=>J[u]?ok(J[u]):ko();sc.onerror=ko;document.head.appendChild(sc)});
  return viaScript().catch(()=>fetch(u).then(r=>{if(!r.ok)throw 0;return r.json()}))}
const PK={};function packGet(f){return PK[f]||(PK[f]=jget('assets/m3d/'+f))}
function model(info){ // geometría, carga perezosa
  if(!info)return null;let m=V3.models[info.m];if(m)return m.ok?m:null;
  m=V3.models[info.m]={ok:false};
  const pk=V3.idx&&V3.idx.packs; // en el artefacto web los modelos van en paquetes JSON base64 (límite de archivos)
  const raw=pk?packGet(pk[info.m]).then(P=>{const b=atob(P[info.m]),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u.buffer}):fetch('assets/m3d/'+info.m+'.bin').then(r=>r.arrayBuffer());
  raw.then(buf=>{
    const h=new Uint32Array(buf,0,4),nv=h[1],ni=h[2],ib=h[3],f=new Float32Array(buf,16,10);let o=56;
    const mkb=(arr,target)=>{const b=gl.createBuffer();gl.bindBuffer(target||gl.ARRAY_BUFFER,b);gl.bufferData(target||gl.ARRAY_BUFFER,arr,gl.STATIC_DRAW);return b};
    const pos=new Int16Array(buf,o,nv*3);o+=nv*6;const uv=new Uint16Array(buf,o,nv*2);o+=nv*4;const nr=new Int8Array(buf,o,nv*4);o+=nv*4;
    const idx=ib===2?new Uint16Array(buf,o,ni):new Uint32Array(buf,o,ni);
    if(ib===4&&!ext32)return;
    Object.assign(m,{ok:true,nv,ni,ib,mn:[f[0],f[1],f[2]],ext:[f[3]-f[0],f[4]-f[1],f[5]-f[2]],umn:[f[6],f[7]],uext:[f[8]-f[6],f[9]-f[7]],cx:(f[0]+f[3])/2,cz:(f[2]+f[5])/2,
      bp:mkb(pos),bu:mkb(uv),bn:mkb(nr),bi:mkb(idx,gl.ELEMENT_ARRAY_BUFFER)})}).catch(()=>{});
  return null}
function drawModel(m,tex,x,y,z,phi,s,dim,tint,VP){
  const M=modelM(x,y,z,phi,s,m.cx,m.cz),mvp=mul(VP,M);
  gl.useProgram(prog);gl.uniformMatrix4fv(loc.m.uMVP,false,mvp);gl.uniformMatrix4fv(loc.m.uR,false,rotM(phi));
  gl.uniform3fv(loc.m.uMn,m.mn);gl.uniform3fv(loc.m.uExt,m.ext);gl.uniform2fv(loc.m.uUmn,m.umn);gl.uniform2fv(loc.m.uUext,m.uext);
  gl.uniform3f(loc.m.uL,-0.35,0.8,0.5);gl.uniform1f(loc.m.uDim,dim);gl.uniform3fv(loc.m.uTint,tint);
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex);gl.uniform1i(loc.m.uTex,0);
  const at=(n,b,sz,ty,nm)=>{const l=gl.getAttribLocation(prog,n);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,sz,ty,nm,0,0);return l};
  const a=[at('aP',m.bp,3,gl.SHORT,true),at('aT',m.bu,2,gl.UNSIGNED_SHORT,true),at('aN',m.bn,3,gl.BYTE,true)];
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,m.bi);gl.drawElements(gl.TRIANGLES,m.ni,m.ib===2?gl.UNSIGNED_SHORT:gl.UNSIGNED_INT,0);a.forEach(l=>gl.disableVertexAttribArray(l))}
function drawQuad(VP,y,tex,col,use,blend,w,h,ox,oz,rot){
  const W2=w/2,H2=h/2,cx=ox||0,cz=oz||0,cr=Math.cos(rot||0),sr=Math.sin(rot||0),P=(u,v)=>[cx+u*cr+v*sr,cz-u*sr+v*cr],A=P(-W2,-H2),B=P(W2,-H2),C=P(W2,H2),D=P(-W2,H2),
    d=new Float32Array([A[0],y,A[1],0,0, B[0],y,B[1],1,0, C[0],y,C[1],1,1, A[0],y,A[1],0,0, C[0],y,C[1],1,1, D[0],y,D[1],0,1]);
  gl.useProgram(V3.pq);gl.uniformMatrix4fv(loc.q.uMVP,false,VP);gl.uniform4fv(loc.q.uCol,col);gl.uniform1f(loc.q.uUse,use);
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex);gl.uniform1i(loc.q.uTex,0);
  gl.bindBuffer(gl.ARRAY_BUFFER,quadBuf);gl.bufferData(gl.ARRAY_BUFFER,d,gl.DYNAMIC_DRAW);
  const lp=gl.getAttribLocation(V3.pq,'aP'),lt=gl.getAttribLocation(V3.pq,'aT');gl.enableVertexAttribArray(lp);gl.enableVertexAttribArray(lt);
  gl.vertexAttribPointer(lp,3,gl.FLOAT,false,20,0);gl.vertexAttribPointer(lt,2,gl.FLOAT,false,20,12);
  if(blend){gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false)}
  gl.disable(gl.CULL_FACE);gl.drawArrays(gl.TRIANGLES,0,6);gl.enable(gl.CULL_FACE);
  if(blend){gl.disable(gl.BLEND);gl.depthMask(true)}gl.disableVertexAttribArray(lp);gl.disableVertexAttribArray(lt)}
/* ---------- cámara ---------- */
function eye(){const p=V3.pitch,c=Math.cos(p);return[V3.tx+V3.dist*Math.sin(V3.yaw)*c,V3.dist*Math.sin(p),V3.tz+V3.dist*Math.cos(V3.yaw)*c]}
V3.fit=function(){const r=cv3?cv3.parentElement.getBoundingClientRect():null;const a=r&&r.height>10?Math.max(0.3,r.width/r.height):1.5;V3.yaw=0;V3.pitch=a<0.9?1.05:0.95;V3.tx=0;V3.tz=a<0.9?40:70;
  const t=Math.tan(FOV/2);const need=Math.max((MM.W/2*1.06)/(t*a),(MM.H/2*1.0)/(t*Math.sin(V3.pitch)*0.9));V3.dist=Math.min(3400,Math.max(500,need*0.76));V3.dirty=true};
V3.camI=0;
V3.cycleCam=function(){const L=[['Mi lado',0,0.95],['Cenital',0,1.5],['Rasante',0,0.55],['Lado rival',Math.PI,0.95]];V3.camI=(V3.camI+1)%L.length;const c=L[V3.camI];V3.fit();V3.yaw=c[1];V3.pitch=c[2];if(c[2]>1.4){V3.dist*=0.95;V3.tz=50}if(c[2]<0.6)V3.dist*=0.9;V3.dirty=true;try{UIx.toast('Cámara: '+c[0])}catch(e){}};
V3.zoom=f=>{V3.dist=Math.max(160,Math.min(3200,V3.dist/f))};
V3.pick=function(sx,sy){const r=cv3.getBoundingClientRect(),w=r.width,h=r.height,e=eye();
  const f=norm([V3.tx-e[0],-e[1],V3.tz-e[2]]),rt=norm(cross(f,[0,1,0])),up=cross(rt,f),t=Math.tan(FOV/2);
  const nx=(sx/w*2-1)*t*(w/h),ny=(1-sy/h*2)*t,d=[f[0]+rt[0]*nx+up[0]*ny,f[1]+rt[1]*nx+up[1]*ny,f[2]+rt[2]*nx+up[2]*ny];
  if(d[1]>=-1e-4)return null;const k=-e[1]/d[1];return[e[0]+d[0]*k+MM.W/2,e[2]+d[2]*k+MM.H/2]};
/* ---------- índice de modelos ---------- */
function loadIdx(){if(V3.idx||boot)return;boot=jget('assets/m3d/index.json').then(j=>{V3.idx=j;V3.ready=true}).catch(()=>{boot=null;UIx.toast('No se pudieron cargar los modelos 3D');try{if(V3.on)V3.toggle()}catch(e2){}});
  V3.setTable(V3.tbl||(function(){try{return localStorage.getItem('armada_tbl')}catch(e){}})()||'frozen')}
V3.setTable=function(k){V3.tbl=k;if(window.UI)UI.dirty=true;try{localStorage.setItem('armada_tbl',k)}catch(e){}
  const im=new Image();im.onload=()=>{if(V3.tbl!==k||!gl)return;const c=document.createElement('canvas');V3.tblWide=(MM.WIDE?1:0)+(MM.SHORT?2:0);c.width=MM.WIDE?2048:1024;c.height=MM.SHORT?2048:1024;const cx=c.getContext('2d');cx.drawImage(im,0,0,1024,1024);if(MM.WIDE){cx.save();cx.translate(2048,0);cx.scale(-1,1);cx.drawImage(im,0,0,1024,1024);cx.restore()}if(MM.SHORT){cx.save();cx.translate(0,2048);cx.scale(1,-1);cx.drawImage(im,0,0,1024,1024);cx.restore()}gl.bindTexture(gl.TEXTURE_2D,tableTex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);V3.tableOk=true};im.src='assets/m3d/tex/table_'+k+'.jpg';
  const fi=new Image();fi.onload=()=>{if(V3.tbl!==k||!gl)return;const c=document.createElement('canvas');c.width=2048;c.height=1024;c.getContext('2d').drawImage(fi,0,0,2048,1024);gl.bindTexture(gl.TEXTURE_2D,floorTex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);V3.floorOk=true};fi.src='assets/m3d/tex/floor_'+k+'.jpg'};
V3.nextTable=function(){const L=['frozen','dockyard','shield'];V3.setTable(L[(L.indexOf(V3.tbl||'frozen')+1)%3]);UIx.toast('Mesa: '+{frozen:'Hielo',dockyard:'Astillero',shield:'Escudo'}[V3.tbl])};
/* ---------- textura 2D de la mesa ---------- */
function renderTex(){
  const wpx=MM.WIDE?TEXN*2:TEXN,hpx=MM.SHORT?TEXN*2:TEXN;if(texCv.width!==wpx||texCv.height!==hpx){texCv.width=wpx;texCv.height=hpx}
  if(V3.tblWide!==((MM.WIDE?1:0)+(MM.SHORT?2:0))&&V3.tbl&&gl)V3.setTable(V3.tbl);
  UIdraw3(texCtx,wpx,hpx);
  gl.bindTexture(gl.TEXTURE_2D,overTex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,texCv);V3.texAt=performance.now()}
/* ---------- escena ---------- */
function smooth(o,x,y,a){let d=V3.disp[o.id];if(!d||Math.hypot(d.x-x,d.y-y)>500){d=V3.disp[o.id]={x,y,a}}
  d.x+=(x-d.x)*0.2;d.y+=(y-d.y)*0.2;if(a!=null){let da=a-d.a;da=Math.atan2(Math.sin(da),Math.cos(da));d.a+=da*0.2}return d}
const ownTint=[[0.9,0.3,0.1],[0.1,0.45,0.95]];
function facing(S,q){let best=null,bd=1e9;for(const o of S.ships.concat(S.sqs)){if(o.owner===q.owner||o.destroyed||o.placed===false)continue;const d=Math.hypot(o.x-q.x,o.y-q.y);if(d<bd){bd=d;best=o}}
  return best?Math.atan2(best.x-q.x,-(best.y-q.y)):(q.owner?0:Math.PI)}
function sheet(VP){if(V3.sheet==='sq'){const I=V3.idx,ks=['xwing','ywing','awing','bwing','ewing','z95','tie','tieadv','tieint','vulture','tri','hyena','delta','v19','arc170','hwk'];ks.forEach((k,i)=>{const inf=I.sqs[k],m=model(inf);if(!m)return;drawModel(m,texture(inf.t),-150+(i%4)*100,2,-150+Math.floor(i/4)*100,Math.atan2(0,-1),50/1.18,1,[0,0,0],VP)});return}
  const I=V3.idx,ks=Object.keys(I.ships);ks.forEach((k,i)=>{const inf=I.ships[k],m=model(inf);if(!m)return;const c=i%8,r=Math.floor(i/8),def=SHIPS[k],d=shipDims(def),sc=d.l/m.ext[2],fz=V3.FZ[k]||inf.fz||1;
    drawModel(m,texture(inf.t),-440+c*125,0,-380+r*115,Math.atan2(0,-fz),sc*0.6,1,[0,0,0],VP)})}
let shadowTex=null;
function drawShadows(VP,S,X,Z){if(!shadowTex){const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,2,32,32,32);r.addColorStop(0,'rgba(0,0,0,.55)');r.addColorStop(.6,'rgba(0,0,0,.28)');r.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=r;g.fillRect(0,0,64,64);
    shadowTex=newTex();gl.bindTexture(gl.TEXTURE_2D,shadowTex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)}
  const q=(x,z,r)=>drawQuad(VP,0.4,shadowTex,[0,0,0,0],1,true,r*2,r*2,x-X+6,z-Z+8);
  for(const o of S.ships){if(o.destroyed||o.placed===false)continue;const d=shipDims(Armada.def(o)),p=smooth(o,o.x,o.y,o.a),n=Math.max(2,Math.round(d.l/d.w*1.2));
    for(let i=0;i<n;i++){const f=(i/(n-1)-0.5)*(d.l-d.w);q(p.x+Math.sin(p.a)*f,p.y-Math.cos(p.a)*f,d.w*0.85)}}
  for(const o of S.sqs){if(o.destroyed||o.placed===false)continue;q(o.x,o.y,MM.SQ_R*1.5)}}
function scene(VP){
  const S=UI.S;if(!V3.idx)return;if(V3.sheet)return sheet(VP);if(!S)return;const X=MM.W/2,Z=MM.H/2,I=V3.idx;
  S.obstacles.forEach((o,i)=>{const L=I.obs[o.type];if(!L||!L.length)return;const inf=L[(Math.abs(Math.round(o.x*7+o.y*3))+i)%L.length],m=model(inf);if(!m)return;
    const s=o.r*1.05/(Math.max(m.ext[0],m.ext[2])/2),ph=((o.x*13+o.y*7)%628)/100;gl.disable(gl.CULL_FACE);drawModel(m,texture(inf.t),o.x-X,(m.ext[1]/2)*s+1,o.y-Z,ph,s,1,[0,0,0],VP);
    const li=((I.obs_in||{})[o.type]||[]).find(x=>x.t===inf.t),mi=li&&model(li);
    if(mi){const k=s*Math.min(m.ext[0]/mi.ext[0],m.ext[2]/mi.ext[2])*0.97;drawModel(mi,texture(li.t),o.x-X,1.2,o.y-Z,ph,k,1,[0,0,0],VP)}gl.enable(gl.CULL_FACE)});
  drawShadows(VP,S,X,Z);
  for(const s of S.ships){if(s.destroyed||s.placed===false)continue;const inf=I.ships[s.key],m=model(inf);if(!m)continue;
    const d=shipDims(Armada.def(s)),sc=d.l/m.ext[2],fz=V3.FZ[s.key]||inf.fz||1,p=smooth(s,s.x,s.y,s.a);
    drawModel(m,texture(inf.t),p.x-X,0,p.y-Z,Math.atan2(fz*Math.sin(p.a),-fz*Math.cos(p.a)),sc,s.activated?0.55:1,ownTint[s.owner],VP)}
  for(const q of S.sqs){if(q.destroyed||q.placed===false)continue;const inf=I.sqs[q.key],m=model(inf);if(!m)continue;
    const p=smooth(q,q.x,q.y,facing(S,q)),sc=MM.SQ_R*2/1.18;
    drawModel(m,texture(inf.t),p.x-X,2,p.y-Z,Math.atan2(Math.sin(p.a),-Math.cos(p.a)),sc,q.activated?0.55:1,ownTint[q.owner],VP)}
  extras(VP,S,X,Z)}
const solids={};function solid(r,g,b){const k=r+','+g+','+b;if(solids[k])return solids[k];const t=newTex();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([r,g,b,255]));return solids[k]=t}
const BASEC=[[92,58,48],[48,74,108]];
function put(VP,key,x,z,phi,sc,lift,dim,tex){const inf=V3.idx.misc&&V3.idx.misc[key],m=model(inf);if(!m)return;
  drawModel(m,tex||texture(inf.t),x,-m.mn[1]*sc+(lift||0),z,phi,sc,dim==null?1:dim,[0,0,0],VP)}
function lcl(o,lx,lf){const c=Math.cos(o.a),s=Math.sin(o.a);return[o.x+lx*c+lf*s,o.y+lx*s-lf*c]}
function drawVictory(VP,S){const M=V3.idx.misc;[0,1].forEach(pl=>{let n=0;for(const o of S.ships.concat(S.sqs)){if(o.owner===pl||!o.destroyed||o.placed===false)continue;
    const f=(Armada.isShip(o)?Armada.def(o):Armada.sdef(o)).faction,k=(f==='republic'||f==='separatist')?'victory_rc':'victory_ri',inf=M[k],m=inf&&model(inf);if(!m)continue;
    const col=n%6,row=Math.floor(n/6),h=(n%2)*0;put(VP,k,MM.W/2+45+col*22,(pl===0?1:-1)*(MM.H/2-30-row*22),(n*1.7)%6.28,22,0.5,1);n++}})}
const CT={};function cardTex(path){if(CT[path])return CT[path].t;const t=newTex();CT[path]={t,ok:false};const im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=c.height=512;c.getContext('2d').drawImage(im,0,0,512,512);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);CT[path].ok=true};im.src=path;return t}
function drawCards(VP,S){ // carta de misión y mazo de daño sobre las casillas del tapete
  if(S.obj&&S.obj.id){const t=cardTex('assets/obj/'+S.obj.id+'.jpg');if(CT['assets/obj/'+S.obj.id+'.jpg'].ok)drawQuad(VP,0.6,t,[0,0,0,1],1,false,63,88,-590,7)}
  const st=(arr,z)=>{const n=arr?arr.length:0;if(!n)return;const L=Math.min(10,Math.ceil(n/6));for(let i=0;i<L;i++)drawQuad(VP,0.5+i*0.9,solid(i===L-1?150:40,i===L-1?60:44,i===L-1?40:60),[0,0,0,1],1,false,62,87,-540,z)};
  st(S.deck,414);st(S.discard,338)}
function drawUnitCards(VP,S,X,Z){
  const u=UI.sel!=null?Armada.byId(S,UI.sel):(S.act?Armada.byId(S,S.act.ship):null);if(!u||u.destroyed||u.placed===false)return;
  const isS=Armada.isShip(u),p=V3.disp[u.id]||u,a=p.a==null?u.a:p.a,q={x:p.x,y:p.y,a},list=[];
  const add=(path,w,h)=>{const t=cardTex(path);if(CT[path].ok)list.push([t,w,h])};
  if(isS){const d=Armada.def(u);add('assets/cards/'+d.card+'.jpg',63,108);
    if(u.flag&&S.cmdr&&S.cmdr[u.owner])add('assets/cmd/'+S.cmdr[u.owner]+'.jpg',63,90);
    for(const g of u.up||[])add('assets/upg/'+g.id+'.jpg',63,89)}
  else add('assets/sq/'+Armada.sdef(u).card+'.jpg',63,88);
  const sw=isS?shipDims(Armada.def(u)).w:35;
  list.forEach((c,i)=>{const[cx,cz]=lcl(q,sw/2+85+i*66,0);drawQuad(VP,0.7+i*0.05,c[0],[0,0,0,1],1,false,c[1],c[2],cx-X,cz-Z,-a)})}
function drawRound(VP,S){const r=Math.max(1,Math.min(6,S.round|0));put(VP,'round'+r,-514,-125+(r-1)*52.5,0,34,0.5,1)}
function extras(VP,S,X,Z){
  if(!V3.idx.misc)return;
  for(const o of S.ships){if(o.destroyed||o.placed===false)continue;const d=shipDims(Armada.def(o)),p=V3.disp[o.id]||o,a=p.a==null?o.a:p.a,q={x:p.x,y:p.y,a},phi=Math.atan2(Math.sin(a),-Math.cos(a)),dim=o.activated?0.6:1;
    const bk='base_'+Armada.def(o).size,bm=V3.idx.misc[bk]&&model(V3.idx.misc[bk]);
    if(bm){const sc=d.l/bm.ext[2],c=BASEC[o.owner];drawModel(bm,solid(c[0],c[1],c[2]),q.x-X,0,q.y-Z,phi,sc,dim,[0,0,0],VP)}
    // fichas de defensa a los lados de la peana
    o.def.forEach((t,i)=>{if(t.st==='discarded'||t.st==='gone')return;const side=i%2?1:-1,row=Math.floor(i/2),[wx,wz]=lcl(q,side*(d.w/2+15),d.l/2-18-row*30);
      put(VP,'def_'+t.t,wx-X,wz-Z,phi,14,0.5,t.st==='ready'?1:0.4)});
    // dials de escudos por zona (como los 'Shield Dials' del mod)
    {const sz=Armada.def(o).size,fx={small:[16,30],medium:[26,47],large:[34,60],huge:[34,d.l*0.3]}[sz]||[20,40];
      for(const z of Object.keys(o.shields||{})){const n=Math.max(0,Math.min(6,o.shields[z]|0)),lx=(/left|^l/.test(z)?-1:/right|^r(?!ear)/.test(z)?1:0)*fx[0]*1.25,lf=z==='front'?fx[1]:z==='rear'?-fx[1]:(z==='laux'||z==='raux')?-fx[1]*0.6:0;
        const[wx,wz]=lcl(q,lx,lf);put(VP,'shield'+n,wx-X,wz-Z,phi,20,3,dim)}}
    // dial de velocidad y de mando, fichas de mando
    const sp=Math.max(0,Math.min(4,o.speed|0)),[sx,sz]=lcl(q,0,-(d.l/2+20));put(VP,'speed'+sp,sx-X,sz-Z,phi,9,0.5,1);
    {const nd=(o.dials&&o.dials.length)|0;for(let j=0;j<nd;j++){const[hx,hz]=lcl(q,-52,-(d.l/2+20));put(VP,'dial_nav',hx-X,hz-Z,phi,9,0.5+j*2.2,0.55,solid(60,64,80))}}
    if(o.rev){const[rx,rz]=lcl(q,-28,-(d.l/2+20));put(VP,'dial_'+o.rev,rx-X,rz-Z,phi,9,0.5,1)}
    {const nd=(o.dmg&&o.dmg.length)|0;for(let j=0;j<nd;j++){const[cx,cz]=lcl(q,-(d.w/2+62)+(j%3)*2,d.l/2-70+(j%2)*3);
      drawQuad(VP,0.5+j*0.9,solid(j===nd-1?170:110,28,32),[0,0,0,1],1,false,63,88,cx-X,cz-Z,phi+(j%3-1)*0.06)}}
    let ti=0;for(const k of ['nav','sq','rep','con']){const n=(o.toks&&o.toks[k])|0;for(let j=0;j<n;j++){const[tx,tz]=lcl(q,24+ti*17,-(d.l/2+14));put(VP,'tok_'+k,tx-X,tz-Z,phi,9,0.5+j*1.8,1)}if(n)ti++}}
  drawDice(VP,S,X,Z);drawRulers(VP,S,X,Z);drawVictory(VP,S);drawRound(VP,S);drawCards(VP,S);drawUnitCards(VP,S,X,Z);
  for(const t of(S.obj&&S.obj.tokens)||[])put(VP,'objective',t.x-X,t.y-Z,0,18,0.5,1);
  for(const g of S.gravTok||[])put(VP,'well',g.x-X,g.y-Z,0,40,0.5,1);
  for(const m of S.mines||[])put(VP,'mine',m.x-X,m.y-Z,0,30,0.5,1);
  if(S.first!=null&&S.phase!=='over'){const ys=S.ships.filter(s=>s.owner===S.first&&!s.destroyed&&s.placed!==false).map(s=>s.y),my=ys.length?ys.reduce((a,b)=>a+b,0)/ys.length:(S.first?0:MM.H);
    put(VP,'initiative',-MM.W/2-60,(my>MM.H/2?MM.H/2-70:-MM.H/2+70),0,18,0.5,1)}}

/* dados: cara de la malla (normal local) por símbolo y color */
const DN=[[.577,-.577,.577],[-.577,.577,.577],[-.577,.577,-.577],[.577,.577,-.577],[.577,-.577,-.577],[-.577,-.577,.577],[.577,.577,.577],[-.577,-.577,-.577]];
const DF={r:{H:[0,6],C:[1,7],A:[2,5],B:[3,4]},b:{H:[0,3,4,6],C:[1,7],A:[2,5]},k:{H:[0,3,4,6],HC:[1,7],B:[2,5]}};
function dieR(n,yaw){const up=[0,1,0],ax=cross(n,up),sn=Math.hypot(ax[0],ax[1],ax[2]),cs=n[0]*0+n[1];let Q;
  if(sn<1e-4)Q=[1,0,0,0,1,0,0,0,1];else{const k=[ax[0]/sn,ax[1]/sn,ax[2]/sn],t=1-cs;
    Q=[cs+k[0]*k[0]*t,k[2]*sn+k[0]*k[1]*t,-k[1]*sn+k[0]*k[2]*t, -k[2]*sn+k[0]*k[1]*t,cs+k[1]*k[1]*t,k[0]*sn+k[1]*k[2]*t, k[1]*sn+k[0]*k[2]*t,-k[0]*sn+k[1]*k[2]*t,cs+k[2]*k[2]*t]}
  const c=Math.cos(yaw),y=Math.sin(yaw),Y=[c,0,-y,0,1,0,y,0,c],R=new Float32Array(16);
  for(let col=0;col<3;col++)for(let r=0;r<3;r++){let v=0;for(let k=0;k<3;k++)v+=Y[k*3+r]*Q[col*3+k];R[col*4+r]=v}R[15]=1;return R}

function drawRulers(VP,S,X,Z){const M=V3.idx.misc;if(S.atk)return;
  if(S.act&&S.act.step==='move'&&UI.man&&UI.man.speed>0&&!S.players[S.act.ship!=null?Armada.byId(S,S.act.ship).owner:0].ai){const sh=Armada.byId(S,S.act.ship),sp=UI.man.speed,cl=UI.man.clicks.slice(0,sp),path=Armada.path(sh,sp,cl,UI.manSide?UI.manSide(sh):1),K=MM.SEG/2.6265;let h=sh.a;
    gl.disable(gl.CULL_FACE);for(let i=0;i<sp;i++){const nm=i===0?'nav_start':i===sp-1?'nav_end':'nav_mid',inf=M[nm],m=inf&&model(inf);if(m){const cz=(m.mn[2]+m.ext[2]/2)*K,sx=Math.sin(h),sz=-Math.cos(h);
        drawModel(m,solid(255,224,102),path[i][0]+sx*cz-X,0.2,path[i][1]+sz*cz-Z,Math.atan2(sx,-Math.cos(h)),K,0.9,[0,0,0],VP)}h+=(cl[i]||0)*MM.CLICK}gl.enable(gl.CULL_FACE);return}
  const u=UI.sel!=null?Armada.byId(S,UI.sel):(S.act?Armada.byId(S,S.act.ship):null);
  if(u&&!u.destroyed&&u.placed!==false&&Armada.isShip(u)){const si=V3.idx.ships[u.key],inf=(si&&si.rl)||M['rl_'+Armada.def(u).size],m=inf&&model(inf);
    if(m){const p=V3.disp[u.id]||u,a=p.a==null?u.a:p.a;gl.disable(gl.CULL_FACE);drawModel(m,solid(110,190,255),p.x-X,0.2,p.y-Z,Math.atan2(Math.sin(a),-Math.cos(a)),25.4,0.8,[0,0,0],VP);gl.enable(gl.CULL_FACE)}}
  const q=S.sqAct?Armada.byId(S,S.sqAct.id):(u&&!Armada.isShip(u)?u:null);
  if(q&&!q.destroyed){const sp=Math.max(1,Math.min(5,(Armada.sdef(q).sp|0)||3)),sa=S.sqAct&&S.sqAct.id===q.id,list=sa&&S.sqAct.moved?[['rs_1',1]]:[['rs_'+sp,0],['rs_1',1]];gl.disable(gl.CULL_FACE);
    for(const[k,red]of list){const inf=M[k],m=inf&&model(inf);if(m)drawModel(m,red?solid(200,40,40):solid(120,255,196),q.x-X,0.2,q.y-Z,0,25.4,0.75,[0,0,0],VP)}gl.enable(gl.CULL_FACE)}}
let diceKey='',diceAt=0;
function drawDice(VP,S,X,Z){const a=S.atk;if(!a||!a.dice||!a.dice.length||!V3.idx.misc)return;
  const A=Armada,at=A.byId(S,a.att),tg=A.byId(S,a.tgt);if(!at||!tg)return;
  const key=a.att+'>'+a.tgt+':'+a.dice.length+':'+a.dice.map(d=>d.f).join('');if(key!==diceKey){diceKey=key;diceAt=performance.now()}
  const age=Math.min(1,(performance.now()-diceAt)/500),lift=(1-age)*(1-age)*60,mx=(at.x+tg.x)/2,mz=(at.y+tg.y)/2,n=a.dice.length,cols=Math.min(n,6);
  a.dice.forEach((d,i)=>{const inf=V3.idx.misc['die_'+({r:'red',b:'blue',k:'black'}[d.c])],m=model(inf);if(!m)return;
    const opts=(DF[d.c]||{})[d.f]||[0],fi=opts[i%opts.length],r=Math.floor(i/cols),c=i%cols,
      rnd=(Math.sin(i*12.9898+a.dice.length*78.233)*43758.5453)%1,yaw=rnd*6.28+(1-age)*8,x=mx+(c-(cols-1)/2)*16-X,z=mz+(r+1.5)*16+20-Z,sc=15/m.ext[1];
    let R=dieR(DN[fi],yaw);const tb=(1-age)*(1-age)*(7+i%3)*Math.PI,ct=Math.cos(tb),st=Math.sin(tb);
      if(age<1){const T=[1,0,0,0, 0,ct,st,0, 0,-st,ct,0, 0,0,0,1],o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++){let v=0;for(let k=0;k<4;k++)v+=T[k*4+r]*R[c*4+k];o[c*4+r]=v}R=o}
    drawModel(m,texture(inf.t),x+(1-age)*(i%2?-1:1)*40,5.5+lift,z,{R,cy:m.mn[1]+m.ext[1]/2},sc,1,[0,0,0],VP)});
  const ri=V3.idx.misc.ruler,rm=ri&&model(ri);if(rm){const dx=tg.x-at.x,dz=tg.y-at.y,phi=Math.atan2(dz,dx)+Math.PI/2*0,sc=MM.DIST[4]/Math.max(rm.ext[0],rm.ext[2]);
    // la regla se alinea con su eje largo sobre la línea atacante→objetivo
    const long=rm.ext[2]>=rm.ext[0],ang=long?Math.atan2(dx,dz):Math.atan2(-dz,dx);
    drawModel(rm,texture(ri.t),at.x-X+dx/Math.hypot(dx,dz)*MM.DIST[4]/2,0.3,at.y-Z+dz/Math.hypot(dx,dz)*MM.DIST[4]/2,ang,sc,0.9,[0,0,0],VP)}}
V3.frame=function(){
  if(!V3.on||!gl)return;const r=cv3.parentElement.getBoundingClientRect(),dpr=Math.min(window.devicePixelRatio||1,window.POLDPR||2);
  const w=Math.round(r.width*dpr),h=Math.round(r.height*dpr);if(cv3.width!==w||cv3.height!==h){cv3.width=w;cv3.height=h}
  if(UI.dirty||UI.fx.length){if(performance.now()-V3.texAt>45)renderTex()}
  gl.viewport(0,0,w,h);gl.clearColor(0.02,0.03,0.07,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  {const S=UI.S,u=S&&(S.act?Armada.byId(S,S.act.ship):S.sqAct?Armada.byId(S,S.sqAct.id):null),k=u?u.id:null;
    if(k!==V3.fk){V3.fk=k;if(u)V3.foc=[u.x-MM.W/2,u.y-MM.H/2]}
    if(V3.foc){const f=V3.foc,dx=f[0]-V3.tx,dz=f[1]-V3.tz;V3.tx+=dx*0.07;V3.tz+=dz*0.07;if(Math.abs(dx)+Math.abs(dz)<2)V3.foc=null}}
  const e=eye(),VP=mul(persp(FOV,w/h,20,6000),lookAt(e,[V3.tx,0,V3.tz]));
  if(V3.spr&&V3.idx){ /* modo generador de sprites cenitales (herramienta offline) */
    gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);const hh=V3.spr.hh,hw=hh*w/h,O=new Float32Array(16);O[0]=1/hw;O[5]=1/hh;O[10]=-2/5980;O[14]=-6020/5980;O[15]=1;
    const P=mul(O,lookAt(e,[V3.tx,0,V3.tz])),u=V3.spr.u,X=MM.W/2,Z=MM.H/2;
    if(Armada.isShip(u)){const inf=V3.idx.ships[u.key],m=model(inf);if(m){const d=shipDims(Armada.def(u)),sc=d.l/m.ext[2],fz=V3.FZ[u.key]||inf.fz||1;drawModel(m,texture(inf.t),u.x-X,0,u.y-Z,Math.atan2(fz*Math.sin(u.a),-fz*Math.cos(u.a)),sc,1,[0,0,0],P);V3.spr.ok=1}}
    else{const inf=V3.idx.sqs[u.key],m=model(inf);if(m){drawModel(m,texture(inf.t),u.x-X,2,u.y-Z,Math.atan2(Math.sin(u.a),-Math.cos(u.a)),MM.SQ_R*2/1.18,1,[0,0,0],P);V3.spr.ok=1}}
    return}
  drawQuad(VP,-1,grayTex,[0.03,0.05,0.12,1],0,false,MM.W*4,MM.H*4);
  if(!V3.sheet&&V3.floorOk)drawQuad(VP,-0.6,floorTex,[0,0,0,1],1,false,2441,1331,540,5.7);
  if(!V3.sheet)drawQuad(VP,0,tableTex,[0.05,0.08,0.18,1],V3.tableOk?1:0,false,MM.W,MM.H);
  scene(VP);
  if(!V3.sheet)drawQuad(VP,12.5,overTex,[0,0,0,0],1,true,MM.W,MM.H)};
/* ---------- entrada ---------- */
function bind(){
  const pts=new Map();let moved=false,start=null,lastD=0,mode='';
  cv3.addEventListener('contextmenu',e=>e.preventDefault());
  cv3.addEventListener('pointerdown',e=>{V3.foc=null;cv3.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);moved=false;start=[e.clientX,e.clientY];mode=(e.pointerType==='touch'||e.button===2||e.shiftKey)?'pan':'orb';
    if(pts.size===2){const a=[...pts.values()];lastD=Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1])}});
  const pan=(dx,dy)=>{const k=V3.dist/Math.max(300,cv3.clientHeight)*0.9,sy=Math.sin(V3.yaw),cy=Math.cos(V3.yaw),sp=Math.max(0.25,Math.sin(V3.pitch));
    V3.tx+=-cy*dx*k-sy*dy*k/sp;V3.tz+=sy*dx*k-cy*dy*k/sp;
    V3.tx=Math.max(-MM.W*0.7,Math.min(MM.W*0.7,V3.tx));V3.tz=Math.max(-MM.H*0.7,Math.min(MM.H*0.7,V3.tz))};
  cv3.addEventListener('pointermove',e=>{if(!pts.has(e.pointerId))return;const pv=pts.get(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);
    const dx=e.clientX-pv[0],dy=e.clientY-pv[1];
    if(pts.size===1){if(Math.hypot(e.clientX-start[0],e.clientY-start[1])>6)moved=true;if(!moved)return;
      if(mode==='pan')pan(dx,dy);else{V3.yaw-=dx*0.006;V3.pitch=Math.max(0.3,Math.min(1.5,V3.pitch+dy*0.005))}}
    else if(pts.size===2){moved=true;const a=[...pts.values()],dd=Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1]);if(lastD)V3.zoom(dd/lastD);lastD=dd;pan(dx/2,dy/2)}});
  cv3.addEventListener('pointerup',e=>{if(Math.abs(Math.atan2(Math.sin(V3.yaw),Math.cos(V3.yaw)))<0.12)V3.yaw=0;const r=cv3.getBoundingClientRect();if(!moved&&pts.size===1){const w=V3.pick(e.clientX-r.left,e.clientY-r.top);if(w)UIx.onTap(0,0,w)}pts.delete(e.pointerId);lastD=0});
  cv3.addEventListener('pointercancel',e=>pts.delete(e.pointerId));
  cv3.addEventListener('wheel',e=>{e.preventDefault();V3.zoom(e.deltaY<0?1.12:0.89)},{passive:false})}
V3.toggle=function(){
  if(!V3.on){try{if(!gl){initGL();bind()}}catch(err){console.error(err);UIx.toast('Tu navegador no admite WebGL: 3D no disponible');return}
    loadIdx();V3.on=true;UI.m3d=true;
    document.getElementById('board3d').classList.remove('hidden');document.getElementById('board').classList.add('hidden');if(!V3.inited){V3.fit();V3.inited=true}UI.dirty=true;texAtReset()}
  else{V3.on=false;UI.m3d=false;document.getElementById('board3d').classList.add('hidden');document.getElementById('board').classList.remove('hidden');UI.dirty=true}
  const zt=document.getElementById('zTbl');if(zt)zt.classList.remove('hidden');const b=document.getElementById('btn3d');if(b)b.classList.toggle('on',V3.on);try{localStorage.setItem('armada_3d',V3.on?'1':'0')}catch(e){}};
function texAtReset(){V3.texAt=0;V3.disp={}}
})();
