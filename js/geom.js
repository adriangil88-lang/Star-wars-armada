/* Geometría en mm. Ángulo 0 = hacia arriba (−y). Giro positivo = horario (derecha). */
const MM = { W:914.4, H:914.4, RANGE:[123.7,185.9,304.8], DIST:[74.4,123.8,184.2,244.5,304.8], SEG:66.71, CLICK:22.5*Math.PI/180, SQ_R:17.5, DIAL:0.16 };
MM.setWide=function(b){MM.W=b?1828.8:914.4;MM.H=914.4;MM.WIDE=!!b;MM.SHORT=false};MM.WIDE=false;MM.SHORT=false;
/* RRG «Short Player Edges Setup»: los bordes de 3' pasan a ser los bordes de los jugadores; el área de preparación es TODA el área de juego y la zona de despliegue está a 2 reglas de rango (2×304.8 mm) del borde. Se modela con la mesa girada 90° (jugadores arriba/abajo). */
MM.setShort=function(b){if(b){MM.W=914.4;MM.H=1828.8;MM.WIDE=false;MM.SHORT=true}else{MM.H=914.4;MM.SHORT=false}};
MM.DZ=function(){return MM.SHORT?609.6:MM.DIST[2]}; /* RRG Setup: 3'x6' (estándar, 300+ pts) o 3'x3' (Core Set, ~180 pts) */
MM.setupX=function(){return MM.WIDE?[MM.W/6,MM.W*5/6]:[0,MM.W]}; /* área de preparación: 3'x4' (marcadores a 1' de los bordes cortos) o todo el área en 3'x3' */
const V = {
  add:(a,b)=>[a[0]+b[0],a[1]+b[1]], sub:(a,b)=>[a[0]-b[0],a[1]-b[1]], mul:(a,k)=>[a[0]*k,a[1]*k],
  dot:(a,b)=>a[0]*b[0]+a[1]*b[1], cross:(a,b)=>a[0]*b[1]-a[1]*b[0], len:a=>Math.hypot(a[0],a[1]),
  dist:(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
};
function fwd(a){return [Math.sin(a),-Math.cos(a)]}
function rgt(a){return [Math.cos(a),Math.sin(a)]}
function loc(o,lx,ly){const F=fwd(o.a),R=rgt(o.a);return [o.x+lx*R[0]+ly*F[0],o.y+lx*R[1]+ly*F[1]]}
function shipDims(def){const d=SIZES[def.size];const dial=MM.DIAL*d.l;return {w:d.w,l:d.l,dial,yb:-d.l/2+dial,oy:dial/2,huge:def.size==='huge',mo:def.size==='huge'?0:d.l/2}}
function basePoly(s,def){const d=shipDims(def);return [loc(s,-d.w/2,d.l/2),loc(s,d.w/2,d.l/2),loc(s,d.w/2,-d.l/2),loc(s,-d.w/2,-d.l/2)]}
/* Zonas del casco (triángulos desde el centro del token) y su cuña de arco de fuego */
function zonePolys(s,def){
  const d=shipDims(def),hw=d.w/2,t=d.l/2,b=d.yb,O=loc(s,0,d.oy);
  const c={fl:loc(s,-hw,t),fr:loc(s,hw,t),br:loc(s,hw,b),bl:loc(s,-hw,b)};
  const tp=(k,e)=>loc(s,0,d.oy+0)&&null;
  const mk=(p1,p2,mid)=>({poly:[p1,p2,O],o:O,c1:p1,c2:p2,tp:mid});
  const mid=(p1,p2)=>{const m=[(p1[0]+p2[0])/2,(p1[1]+p2[1])/2];return [O[0]+(m[0]-O[0])*0.62,O[1]+(m[1]-O[1])*0.62]};
  if(d.huge){const ml=loc(s,-hw,d.oy),mr=loc(s,hw,d.oy);
    return {front:mk(c.fl,c.fr,mid(c.fl,c.fr)),right:mk(c.fr,mr,mid(c.fr,mr)),raux:mk(mr,c.br,mid(mr,c.br)),rear:mk(c.br,c.bl,mid(c.br,c.bl)),laux:mk(c.bl,ml,mid(c.bl,ml)),left:mk(ml,c.fl,mid(ml,c.fl))}}
  return {front:mk(c.fl,c.fr,mid(c.fl,c.fr)),right:mk(c.fr,c.br,mid(c.fr,c.br)),rear:mk(c.br,c.bl,mid(c.br,c.bl)),left:mk(c.bl,c.fl,mid(c.bl,c.fl))};
}
const ADJ={front:['left','right'],rear:['left','right'],left:['front','rear'],right:['front','rear']};
const ADJ6={front:['left','right'],left:['front','laux'],right:['front','raux'],laux:['left','rear'],raux:['right','rear'],rear:['laux','raux']};
const ZN4=['front','left','right','rear'],ZN6=['front','left','right','laux','raux','rear'];
const zn=def=>def&&def.size==='huge'?ZN6:ZN4;const adjOf=(def,z)=>(def&&def.size==='huge'?ADJ6:ADJ)[z];
function circlePoly(x,y,r,n=14){const p=[];for(let i=0;i<n;i++){const t=i/n*2*Math.PI;p.push([x+r*Math.cos(t),y+r*Math.sin(t)])}return p}
function centroid(p){let x=0,y=0;for(const q of p){x+=q[0];y+=q[1]}return [x/p.length,y/p.length]}
function segSegDist(a,b,c,d){
  const inter=(()=>{const r=V.sub(b,a),s=V.sub(d,c),den=V.cross(r,s);if(Math.abs(den)<1e-9*V.len(r)*V.len(s)||Math.abs(den)<1e-12)return false; /* v249 (oráculo): aristas casi colineales daban falsos cruces → distancia 0 */
    const t=V.cross(V.sub(c,a),s)/den,u=V.cross(V.sub(c,a),r)/den;return t>=0&&t<=1&&u>=0&&u<=1})();
  if(inter)return 0;
  const pd=(p,u,v)=>{const w=V.sub(v,u),l2=V.dot(w,w);let t=l2?V.dot(V.sub(p,u),w)/l2:0;t=Math.max(0,Math.min(1,t));return V.dist(p,[u[0]+w[0]*t,u[1]+w[1]*t])};
  return Math.min(pd(a,c,d),pd(b,c,d),pd(c,a,b),pd(d,a,b));
}
function pointInPoly(p,poly){let c=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];
  if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])c=!c}return c}
function polyDist(A,B){
  if(pointInPoly(A[0],B)||pointInPoly(B[0],A))return 0;
  let m=1e9;for(let i=0;i<A.length;i++){const a1=A[i],a2=A[(i+1)%A.length];
    for(let j=0;j<B.length;j++){const d=segSegDist(a1,a2,B[j],B[(j+1)%B.length]);if(d<m)m=d;if(m===0)return 0}}return m}
function clipHalf(poly,a,b,ref){ // conserva el lado de la recta a-b donde está ref
  const side=p=>V.cross(V.sub(b,a),V.sub(p,a));const rs=Math.sign(side(ref))||1;const out=[];
  for(let i=0;i<poly.length;i++){const p=poly[i],q=poly[(i+1)%poly.length];const sp=side(p)*rs,sq=side(q)*rs;
    if(sp>=0)out.push(p);if((sp>=0)!==(sq>=0)){const t=sp/(sp-sq);out.push([p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t])}}
  return out}
function clipWedge(poly,zone){ // zona: o,c1,c2,poly
  const ref=centroid(zone.poly);let p=clipHalf(poly,zone.o,zone.c1,zone.c2);if(p.length<3)return [];
  p=clipHalf(p,zone.o,zone.c2,zone.c1);return p.length<3?[]:p}
function satOverlap(A,B){ // convexos; true si se solapan con área (>0.01)
  for(const P of [A,B])for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];const n=[-(b[1]-a[1]),b[0]-a[0]];const l=V.len(n);if(!l)continue;
    let mn1=1e9,mx1=-1e9,mn2=1e9,mx2=-1e9;for(const p of A){const d=V.dot(p,n)/l;mn1=Math.min(mn1,d);mx1=Math.max(mx1,d)}
    for(const p of B){const d=V.dot(p,n)/l;mn2=Math.min(mn2,d);mx2=Math.max(mx2,d)}
    if(mx1<=mn2+0.01||mx2<=mn1+0.01)return false}return true}
function segHitsPoly(a,b,poly,shrink){ // segmento atraviesa el interior del polígono
  let P=poly;if(shrink){const c=centroid(poly);P=poly.map(p=>[p[0]+(c[0]-p[0])*shrink,p[1]+(c[1]-p[1])*shrink])}
  if(pointInPoly(a,P)||pointInPoly(b,P))return true;
  for(let i=0;i<P.length;i++)if(segSegDist(a,b,P[i],P[(i+1)%P.length])===0)return true;return false}
function closestOnPoly(p,poly){let best=null,bd=1e9;for(let i=0;i<poly.length;i++){const u=poly[i],v=poly[(i+1)%poly.length];const w=V.sub(v,u),l2=V.dot(w,w);
  let t=l2?V.dot(V.sub(p,u),w)/l2:0;t=Math.max(0,Math.min(1,t));const q=[u[0]+w[0]*t,u[1]+w[1]*t];const d=V.dist(p,q);if(d<bd){bd=d;best=q}}return best}
function rangeBand(d){return d<=MM.RANGE[0]?1:d<=MM.RANGE[1]?2:d<=MM.RANGE[2]?3:4} // 1 cerca,2 medio,3 largo,4 extremo
function distBand(d){for(let i=0;i<5;i++)if(d<=MM.DIST[i])return i+1;return 6}
Object.assign(globalThis,{MM,V,fwd,rgt,loc,shipDims,basePoly,zonePolys,ADJ,ADJ6,ZN4,ZN6,zn,adjOf,circlePoly,centroid,polyDist,clipWedge,satOverlap,segHitsPoly,closestOnPoly,rangeBand,distBand,pointInPoly,segSegDist});
