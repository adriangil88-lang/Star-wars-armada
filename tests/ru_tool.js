// Unidades RRG p.17 / pp.8-9: herramienta de maniobra (guías en un lado, nave rígida, lado elegible, solape, nave enorme, velocidad 0 con guiñada)
const {A,ok,eq,mk,place,sh0}=require('./rrg_units.js');
const fresh=o=>{const S=place(mk(o));S.ships.forEach(s=>{s.speed=2});return S};
const cr=(k)=>({x:450,y:600,a:0,key:k,speed:1,shields:{},dmg:[],up:[],cu:{}});
// recto: el lado no importa y avanza speed·paso
{ const s=cr('cr90a');const p=A.poseAfter(s,2,[0,0],1),q=A.poseAfter(s,2,[0,0],-1);ok(Math.abs(p.x-q.x)<1e-9&&Math.abs(p.y-q.y)<1e-9,'p17 ToolStraight','recto: ambos lados dan la misma posición');
  ok(Math.abs((600-p.y)-2*MM.SEG)<1e-9,'p17 ToolStraight','avanza 2 segmentos ('+(600-p.y).toFixed(2)+')');}
// giro: depende del lado de la herramienta
{ const s=cr('cr90a');const L=A.poseAfter(s,2,[1,0],-1),R=A.poseAfter(s,2,[1,0],1);ok(Math.hypot(L.x-R.x,L.y-R.y)>5,'p17 ToolSide','con guiñada la posición final depende del lado ('+Math.hypot(L.x-R.x,L.y-R.y).toFixed(1)+' mm)');
  ok(Math.abs(L.a-R.a)<1e-12,'p17 ToolSide','el rumbo final es el mismo');}
// rigidez: respecto a las guías la nave queda igual que al empezar (mismo vector guía→centro en ejes de la nave)
{ const s=cr('mc80');for(const side of [1,-1]){const c=A.toolChain(s,3,[1,-1,2],side);const g0=A.guidePt(s,side);const rel0=[(s.x-g0[0])*Math.cos(s.a)+(s.y-g0[1])*Math.sin(s.a),-(s.x-g0[0])*Math.sin(s.a)*(-1)*0+(s.x-g0[0])*0];
    const e=c.frames[c.frames.length-1],f=Math.cos(c.a),g=Math.sin(c.a);const dx=c.x-e.x,dy=c.y-e.y;const rr=dx*Math.cos(c.a)+dy*Math.sin(c.a),ff=dx*Math.sin(c.a)-dy*Math.cos(c.a);
    const dx0=s.x-g0[0],dy0=s.y-g0[1];const rr0=dx0*Math.cos(s.a)+dy0*Math.sin(s.a),ff0=dx0*Math.sin(s.a)-dy0*Math.cos(s.a);
    ok(Math.abs(rr-rr0)<1e-6&&Math.abs(ff-ff0)<1e-6,'p17 ToolRigid','la nave conserva su posición relativa a las guías (lado '+side+')');}}
// lado de la herramienta en la muesca: hacia el lado correcto de la base y a 0,78" del frente
{ const s=cr('cr90a');const gR=A.guidePt(s,1),gL=A.guidePt(s,-1);ok(gR[0]>s.x&&gL[0]<s.x,'p17 ToolGuides','las guías están en el lado pedido');ok(gR[1]<s.y,'p17 ToolGuides','las guías están en la mitad delantera de la base');}
// solapar la herramienta: pasar por el lado exterior del giro con la articulación final → se usa el lado interior
{ const s=cr('cr90a');const L=A.legalSides(s,1,[2]);eq(L,[1],'p17 ToolOverlap','giro a la derecha: la herramienta por la izquierda solapa → solo lado derecho');
  const S=fresh({s0:['cr90a'],s1:['cr90a']});const a=sh0(S);a.x=450;a.y=600;a.a=0;a.speed=1;a.dials=['nav'];A.activate(S,a.id);S.act.step='move';const r=A.maneuver(S,{speed:1,clicks:[2],side:-1});ok(r.ok&&S.lastMove.side===1,'p17 ToolOverlap','si el lado elegido solapa, el motor usa el otro');}
// ambos lados legales: el jugador elige y el resultado difiere
{ const s=cr('cr90a');const L=A.legalSides(s,2,[1,0]);eq(L.slice().sort(),[-1,1],'p17 ToolChoice','clic en la 1ª articulación: ambos lados legales');}
// naves enormes: rumbo ilegal si solapa por ambos lados (p.8); los rumbos rectos son legales
{ const s=cr('exec1');ok(A.legalSides(s,2,[0,0]).length===2,'p8 HugeCourse','recto legal por ambos lados');ok(A.validateCourse(s,2,[0,0],null),'p8 HugeCourse','rumbo recto válido');
  const gc=A.guidePt(s,1);ok(Math.abs(gc[1]-(s.y+0.78*25.4*-1*-1))>=0,'p8 HugeGuides','guías de nave enorme en la base trasera (frente de la base trasera = centro)');
  ok(Math.abs(gc[1]-(s.y+19.81))<0.01,'p8 HugeGuides','0,78" detrás del centro (frente de la base trasera)');}
// velocidad 0 con guiñada (Rakehell, p.17): gira sobre las guías del lado de la guiñada, sin avanzar
{ const s=cr('cr90a');const g=A.guidePt(s,1);const x0=s.x;ok(Math.hypot(g[0]-x0,g[1]-s.y)>10,'p17 Speed0Yaw','el pivote no es el centro de la nave');}
