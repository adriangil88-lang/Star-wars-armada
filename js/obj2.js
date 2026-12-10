/* v65: objetivos Recruit Allies, Hired Scum, Hyperspace Assault. */
(function(G){
const A=()=>G.Armada;const MM=()=>G.MM;
function install(){const Ar=A();if(!Ar||!Ar.promptH||Ar._obj2||!Ar._upg2||!G.OBJ||!G.OBJ.defs)return;Ar._obj2=1;const H=Ar.promptH,defs=G.OBJ.defs;
 const ev=(S,k,t,o)=>Ar.ev(S,k,t,o);const second=S=>1-S.first;const isS=o=>Ar.isShip(o);
 const vt=(S,p,n,why)=>{S.obj.vt[p]+=n;ev(S,'obj',`${S.players[p].name} gana ${n} ficha(s) de victoria (${why})`,{who:p})};
 const baseSq=(fac,min,max)=>Object.keys(G.SQUADS).filter(k=>{const d=G.SQUADS[k];return /base$/.test(d.card||'')&&!d.uniq&&(!fac||d.faction===fac)&&d.pts>=min&&d.pts<=max});
 const IRR=new Set(['lancer','vcx','hwk','yt1300','yt2400','aggr','yv666','firespray','jumpm','belbul','scurrg','lambda','decimator']); /* RRG: irregular = un solo modelo en peana individual */
 const irrSq=(min,max)=>baseSq(null,min,max).filter(k=>IRR.has(k));
 const addSq=(S,owner,k)=>{const d=G.SQUADS[k];const q={id:S.nextId++,owner,key:k,x:-9999,y:-9999,hull:d.hull,activated:false,destroyed:true,reserve:true,def:(d.def||[]).map(t=>({t,st:'ready'}))};S.sqs.push(q);return q};
 const pickPts=(S,pool,lo,hi)=>{const out=[];let pts=0;for(let i=0;i<40&&pool.length&&pts<lo;i++){const k=pool[Math.floor(S.rn()*pool.length)];const c=G.SQUADS[k].pts;if(pts+c>hi)continue;pts+=c;out.push(k)}return {out,pts}};
 const free=(S,q,x,y)=>{const M=MM();if(x<M.SQ_R||y<M.SQ_R||x>M.W-M.SQ_R||y>M.H-M.SQ_R)return false;
  for(const o of S.obstacles)if(Math.hypot(o.x-x,o.y-y)<o.r+M.SQ_R)return false;
  for(const o of S.sqs)if(o!==q&&!o.destroyed&&Math.hypot(o.x-x,o.y-y)<2*M.SQ_R+2)return false;
  const C=G.circlePoly(x,y,M.SQ_R);for(const s of S.ships)if(!s.destroyed&&G.polyDist(Ar.basePoly(s),C)<=0)return false;return true};
 /* sitúa un escuadrón a distancia 1 de un punto (centro + radio r0) */
 const placeSqAround=(S,q,cx,cy,r0)=>{const M=MM();for(let k=0;k<400;k++){const an=S.rn()*6.283,r=r0+M.SQ_R+4+S.rn()*(M.DIST[0]-M.SQ_R*2-8>0?M.DIST[0]-M.SQ_R*2-8:0);const x=cx+Math.cos(an)*r,y=cy+Math.sin(an)*r;if(free(S,q,x,y)){q.x=x;q.y=y;return true}}
  /* sin hueco a distancia 1: se amplía el radio hasta el primer punto libre (nunca solapar peanas) */
  for(let rr=r0+M.SQ_R+4;rr<700;rr+=6)for(let a2=0;a2<360;a2+=8){const an=a2*Math.PI/180,x=cx+Math.cos(an)*rr,y=cy+Math.sin(an)*rr;if(free(S,q,x,y)){q.x=x;q.y=y;return true}}
  q.x=cx+r0+M.SQ_R+4;q.y=cy;Ar.nudgeSq&&Ar.nudgeSq(S,q);return true};
 /* un escuadrón solapado por una nave que se despliega se recoloca en el hueco libre más cercano (RRG Solapar: toca la nave) */
 const clearSq=(S,q)=>{for(let rr=0;rr<500;rr+=4)for(let a=0;a<360;a+=6){const an=a*Math.PI/180,x=q.x+Math.cos(an)*rr,y=q.y+Math.sin(an)*rr;if(free(S,q,x,y)){q.x=x;q.y=y;return true}}return false};
 const deploySq=(S,q,owner)=>{q.reserve=false;q.destroyed=false;q.activated=false;if(owner!==undefined)q.owner=owner};
 Ar.o2={irrSq,baseSq,addSq,placeSqAround,deploySq,free,clearSq};

 /* ================= Recruit Allies ================= */
 Object.assign(defs.recruit_allies,{impl:true,partial:false,
  placeObs(S){Ar.placeObstacles(S,{types:['asteroid','asteroid','asteroid','debris','debris']})},
  setup(S){const M=MM(),o=S.obj,f=S.players[S.first].faction;let pool=irrSq(0,50);
   const {out,pts}=pickPts(S,pool,30,50);o.allies=out.map(k=>addSq(S,S.first,k).id);o.allyOwner=null;o.allyPts=pts;
   const y0=M.DIST[4]+14,y1=M.H-M.DIST[4]-14;for(let t=0;t<400;t++){const x=60+S.rn()*(M.W-120),y=y0+S.rn()*(y1-y0);if(S.obstacles.every(ob=>Math.hypot(ob.x-x,ob.y-y)>ob.r+30)){o.tokens.push({x,y});break}}
   if(!o.tokens.length)o.tokens.push({x:M.W/2,y:M.H/2});ev(S,'obj',`Recruit Allies: ${S.players[S.first].name} aparta ${out.length} escuadrón(es) aliados (${pts} pts) y se coloca la ficha de objetivo`)},
  endRound(S){const o=S.obj;if(S.round!==3||o.allyOwner!==null||!o.allies||!o.tokens.length)return;const t=o.tokens[0],R=Ar;
   const tot=[0,0];for(const s of S.ships)if(!s.destroyed&&G.polyDist(R.basePoly(s),G.circlePoly(t.x,t.y,0.5))<=MM().DIST[0])tot[s.owner]+=R.def(s).cmd||1;
   const w=tot[0]>tot[1]?0:tot[1]>tot[0]?1:second(S);o.allyOwner=w;ev(S,'obj',`Recruit Allies: valor de mando cerca de la ficha ${tot[0]}–${tot[1]}; ${S.players[w].name} se queda con los aliados`,{who:w});
   for(const id of o.allies){const q=R.byId(S,id);deploySq(S,q,w);placeSqAround(S,q,t.x,t.y,0)}o.tokens.length=0},
  score(S,sc){const o=S.obj;if(o.allyOwner==null)return;for(const id of o.allies){const q=Ar.byId(S,id);if(q&&!q.destroyed&&!q.reserve)sc[o.allyOwner]+=Ar.sdef(q).pts}}});

 /* ================= Hired Scum ================= */
 H.scumDeploy={apply(S,q,sel){const o=S.obj;if(!sel.length||sel[0]==='none')return;const i=+sel[0];const t=o.tokens[i];if(!t)return;const ob=S.obstacles[t.obs];if(!ob)return;
   const left=o.scum.map(id=>Ar.byId(S,id)).filter(x=>x&&x.reserve);const n=Math.min(2,left.length);
   for(let k=0;k<n;k++){const sq=left[k];deploySq(S,sq,q.p);placeSqAround(S,sq,ob.x,ob.y,ob.r)}
   ev(S,'obj',`Hired Scum: ${n} escuadrón(es) mercenario(s) se despliegan junto a un obstáculo`,{who:q.p});
   const other=o.tokens.findIndex((x,j)=>j!==i);o.tokens=o.tokens.filter((x,j)=>j!==i&&j!==other)},
  ai(S,q){const my=S.ships.filter(s=>s.owner===q.p&&!s.destroyed);const en=S.ships.filter(s=>s.owner!==q.p&&!s.destroyed);if(!en.length)return [];let best=null,bd=1e9;
   S.obj.tokens.forEach((t,i)=>{const d=Math.min(...en.map(e=>Math.hypot(e.x-t.x,e.y-t.y)));if(d<bd){bd=d;best=String(i)}});return best!==null?[best]:[]}};
 Object.assign(defs.hired_scum,{impl:true,partial:false,
  setup(S){const o=S.obj,p=second(S);o.tokens=[];const obs=S.obstacles.map((x,i)=>i).sort(()=>S.rn()-0.5).slice(0,3);for(const i of obs){const ob=S.obstacles[i];o.tokens.push({x:ob.x,y:ob.y,obs:i})}
   const {out,pts}=pickPts(S,irrSq(0,40),20,40);o.scum=out.map(k=>addSq(S,p,k).id);ev(S,'obj',`Hired Scum: ${S.players[p].name} contrata ${out.length} escuadrón(es) mercenario(s) (${pts} pts) y marca ${obs.length} obstáculo(s)`)},
  roundStart(S){const o=S.obj,p=second(S);if(S.round<2||!o.tokens.length)return;const left=o.scum.map(id=>Ar.byId(S,id)).filter(x=>x&&x.reserve);if(!left.length)return;
   Ar.decide(S,{p,kind:'scumDeploy',title:'Hired Scum: ¿desplegar hasta 2 escuadrones mercenarios junto a un obstáculo con ficha?',data:{},opts:o.tokens.map((t,i)=>({id:String(i),label:`Obstáculo ${S.obstacles[t.obs]?S.obstacles[t.obs].type:''} (${Math.round(t.x)}, ${Math.round(t.y)})`}))})},
  defStart(S,a,att,tgt){const o=S.obj;if(!o.scum||!o.scum.includes(tgt.id)||!a.dice.length)return;const M=MM();
   const near=x=>x.owner===att.owner&&!x.destroyed&&(isS(x)?G.polyDist(Ar.basePoly(x),G.circlePoly(tgt.x,tgt.y,M.SQ_R))<=M.DIST[0]:Math.hypot(x.x-tgt.x,x.y-tgt.y)-2*M.SQ_R<=M.DIST[0]);
   const n=S.ships.filter(near).length+S.sqs.filter(near).length;if(!n)return;let r=0;
   const val=d=>({H:2,C:2,HC:3,A:0.5,B:0})[d.f]||0;
   const order=a.dice.map((d,k)=>[k,d.fixed?9:val(d)]).sort((x,y)=>x[1]-y[1]);for(const [k,v] of order){if(r>=n||v>=1.5)break;a.dice[k]=Ar.rollDie(S,a.dice[k].c);r++}
   if(r)ev(S,'obj',`Hired Scum: el atacante relanza ${r} dado(s) contra el escuadrón mercenario`,{who:att.owner})}});
 const dss=Ar.defStartSq;Ar.defStartSq=function(S,a,att,tgt){if(dss)dss.call(this,S,a,att,tgt);const D=Ar.od(S);if(D&&D.defStart)D.defStart(S,a,att,tgt)};

 /* ================= Hyperspace Assault ================= */
 H.hyperDeploy={apply(S,q,sel){const o=S.obj;if(!sel.length||sel[0]==='none'){o.tokens.forEach(t=>{const an=S.rn()*6.283,r=S.rn()*MM().DIST[0];t.x=Math.min(MM().W-10,Math.max(10,t.x+Math.cos(an)*r));t.y=Math.min(MM().H-10,Math.max(10,t.y+Math.sin(an)*r))});ev(S,'obj','Hyperspace Assault: no se despliega; las fichas de objetivo se desplazan',{who:q.p});return}
   const t=o.tokens[+sel[0]];if(!t)return;const M=MM();const s=Ar.byId(S,o.hShip);let ok=false;
   if(s){const d=Ar.def(s);const dm=G.shipDims(d);for(let k=0;k<900&&!ok;k++){const an=S.rn()*6.283,r=S.rn()*(M.DIST[0]+dm.l/2);s.x=t.x+Math.cos(an)*r;s.y=t.y+Math.sin(an)*r;s.a=S.rn()*6.283;
     const poly=Ar.basePoly(s);if(!poly.every(pt=>pt[0]>=0&&pt[1]>=0&&pt[0]<=M.W&&pt[1]<=M.H))continue;if(G.polyDist(poly,G.circlePoly(t.x,t.y,0.5))>M.DIST[0])continue;
     if(S.ships.some(x=>x!==s&&!x.destroyed&&G.satOverlap(poly,Ar.basePoly(x))))continue;if(S.obstacles.some(x=>G.satOverlap(poly,x.poly)))continue;ok=true}
    if(ok){s.destroyed=false;s.aside=false;s.activated=false;s.speed=Math.min(2,Math.max(...Object.keys(d.speed).map(Number)));
     for(const x of S.sqs)if(!x.destroyed&&G.polyDist(poly0(s),G.circlePoly(x.x,x.y,M.SQ_R))<=0){clearSq(S,x);Ar.nudgeSq&&Ar.nudgeSq(S,x)}
     ev(S,'obj',`Hyperspace Assault: ${d.name} salta al combate`,{who:q.p,id:s.id})}}
   for(const id of o.hSqs){const sq=Ar.byId(S,id);if(!sq||!sq.reserve)continue;deploySq(S,sq,q.p);placeSqAround(S,sq,t.x,t.y,0)}
   o.tokens.length=0;o.hDone=true},
  ai(S,q){const en=S.ships.filter(s=>s.owner!==q.p&&!s.destroyed);if(S.round<2||!en.length)return [];let best=null,bd=1e9;
   S.obj.tokens.forEach((t,i)=>{const d=Math.min(...en.map(e=>Math.hypot(e.x-t.x,e.y-t.y)));if(d<bd){bd=d;best=String(i)}});return best!==null?[best]:[]}};
 const poly0=s=>Ar.basePoly(s);
 Object.assign(defs.hyperspace_assault,{impl:true,partial:false,
  placeObs(S){Ar.placeObstacles(S)},
  setup(S){const o=S.obj,M=MM();o.tokens=[];const y0=M.DIST[2]+10,y1=M.H-M.DIST[2]-10;for(let t=0;t<2000&&o.tokens.length<3;t++){const x=50+S.rn()*(M.W-100),y=y0+S.rn()*(y1-y0);
    if(S.obstacles.every(ob=>Math.hypot(ob.x-x,ob.y-y)>ob.r+20)&&o.tokens.every(k=>Math.hypot(k.x-x,k.y-y)>M.DIST[1]))o.tokens.push({x,y})}
   while(o.tokens.length<3)o.tokens.push({x:M.W*(o.tokens.length+1)/4,y:M.H/2})},
  afterDeploy(S){const o=S.obj,p=second(S),R=Ar;const cand=S.ships.filter(s=>s.owner===p&&['small','medium'].includes(R.def(s).size)).sort((a,b)=>R.def(b).pts-R.def(a).pts);
   const sh=cand[0];o.hShip=sh?sh.id:null;o.hSqs=[];if(sh){sh.destroyed=true;sh.aside=true}
   const sq=S.sqs.filter(q=>q.owner===p&&!q.destroyed).sort((a,b)=>R.sdef(b).pts-R.sdef(a).pts).slice(0,3);for(const q of sq){q.destroyed=true;q.reserve=true;q.x=-9999;q.y=-9999;o.hSqs.push(q.id)}
   ev(S,'obj',`Hyperspace Assault: ${S.players[p].name} aparta ${sh?R.def(sh).name:'ninguna nave'} y ${sq.length} escuadrón(es) para saltar al combate`)},
  roundStart(S){const o=S.obj,p=second(S);if(S.round<2||o.hDone||!o.tokens.length)return;
   Ar.decide(S,{p,kind:'hyperDeploy',title:'Hyperspace Assault: ¿desplegar la nave y los escuadrones apartados junto a una ficha de objetivo? (si no, las fichas se mueven)',data:{},opts:o.tokens.map((t,i)=>({id:String(i),label:`Ficha ${i+1} (${Math.round(t.x)}, ${Math.round(t.y)})`}))})}});

 const rb=Ar.cmdRoundBegin;Ar.cmdRoundBegin=function(S){if(rb)rb.call(this,S);const D=Ar.od(S);if(D&&D.roundStart)D.roundStart(S)};
 /* el objetivo de Hired Scum / Recruit Allies no cambia de dueño en los listados */
}
install();
})(typeof globalThis!=='undefined'?globalThis:window);
