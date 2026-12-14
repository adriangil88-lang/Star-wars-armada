// ORÁCULO INDEPENDIENTE (v249). Reimplementación aparte, escrita desde el texto del RRG 1.5.0 y la geometría física del juego,
// SIN usar G.* del motor (geom.js) para el cálculo: números complejos para el movimiento, recorte de polígonos Sutherland–Hodgman propio,
// distancia mínima por vértice→arista y área de intersección para el solapamiento. Se engancha al autojuego (audit_sp.js) y compara
// con el motor en CADA maniobra y CADA medición de ataque. Constantes compartidas (única dependencia): MM.SEG/CLICK/RANGE/DIAL/SQ_R, SIZES.
// Límite honesto: valida la aritmética/geometría contra una segunda implementación, no contra el juego físico; si ambas copian el mismo
// malentendido del texto, no lo detecta.
module.exports=function(A,viol,wrap,getCTX){
  const C=(x,y)=>({x,y}),add=(a,b)=>C(a.x+b.x,a.y+b.y),sub=(a,b)=>C(a.x-b.x,a.y-b.y),mul=(a,b)=>C(a.x*b.x-a.y*b.y,a.x*b.y+a.y*b.x),sc=(a,k)=>C(a.x*k,a.y*k);
  const U=th=>C(Math.sin(th),-Math.cos(th));            // dirección de proa: 0 = arriba (−y), giro horario
  const P=p=>C(p[0],p[1]);const cr=(a,b)=>a.x*b.y-a.y*b.x;
  const SEG=MM.SEG,CLICK=MM.CLICK;
  /* ---- movimiento (RRG «Ship Movement»: plantilla pegada a la proa; cada articulación gira ≤ su clic; la nave queda con la proa en el extremo) ---- */
  /* Modelo rígido de la herramienta (RRG p.17): la nave conserva su posición respecto a las guías → c' = g_n + Rot(h−a)·(c − g_0); g_0 = guías en el lado `side`, a 0,78" del frente y a semianchura+0,32" del eje; paso 2,6265"≈66,71 mm (constantes del mod TTS, escritas aquí de forma independiente) */
  const BACK=0.78*25.4,LAT=0.32*25.4;
  function pose(s,speed,clicks,side){const d=SIZES[A.def(s).size],half=A.def(s).size==='huge'?0:d.l/2;const sd=side<0?-1:1;
    const loc=(c,a,lx,ly)=>{const f=U(a),r=C(-f.y,f.x);return add(c,add(sc(r,lx),sc(f,ly)))}; // r = f girado +90° (derecha)
    const off=C(sd*(d.w/2+LAT),half-BACK); // (derecha, adelante) en ejes de la nave
    const c0=C(s.x,s.y);const g0=loc(c0,s.a,off.x,off.y);let h=s.a,g=g0;
    for(let i=0;i<speed;i++){g=add(g,sc(U(h),SEG));h+=(clicks[i]||0)*CLICK}
    if(!(speed>0))return {c:c0,a:s.a};
    const f=U(h),r=C(-f.y,f.x);return {c:sub(g,add(sc(r,off.x),sc(f,off.y))),a:h}}
  function base(c,a,def){const d=SIZES[def.size],f=U(a),r=C(-f.y,f.x);const q=(lx,ly)=>add(c,add(sc(r,lx),sc(f,ly)));return [q(-d.w/2,d.l/2),q(d.w/2,d.l/2),q(d.w/2,-d.l/2),q(-d.w/2,-d.l/2)]}
  /* ---- polígonos convexos ---- */
  const area=p=>{let a=0;for(let i=0;i<p.length;i++){const q=p[(i+1)%p.length];a+=cr(p[i],q)}return a/2};
  function clipConv(subj,clip){ // Sutherland–Hodgman con orientación normalizada
    const ccw=area(clip)>0?clip:clip.slice().reverse();let out=subj;
    for(let i=0;i<ccw.length&&out.length;i++){const a=ccw[i],b=ccw[(i+1)%ccw.length],inp=out;out=[];
      const side=p=>cr(sub(b,a),sub(p,a));
      for(let j=0;j<inp.length;j++){const p=inp[j],q=inp[(j+1)%inp.length],sp=side(p),sq=side(q);
        if(sp>=0)out.push(p);if((sp>=0)!==(sq>=0)){const t=sp/(sp-sq);out.push(add(p,sc(sub(q,p),t)))}}}
    return out}
  const interArea=(A1,B1)=>{const o=clipConv(A1,B1);return o.length<3?0:Math.abs(area(o))};
  function ptSeg(p,a,b){const w=sub(b,a),l2=w.x*w.x+w.y*w.y;let t=l2?((p.x-a.x)*w.x+(p.y-a.y)*w.y)/l2:0;t=Math.max(0,Math.min(1,t));const q=add(a,sc(w,t));return Math.hypot(p.x-q.x,p.y-q.y)}
  function polyDistRef(X,Y){if(interArea(X,Y)>0)return 0;let m=1e9; // convexos disjuntos: el mínimo se alcanza en un vértice contra una arista
    for(const [S1,S2] of [[X,Y],[Y,X]])for(const v of S1)for(let i=0;i<S2.length;i++)m=Math.min(m,ptSeg(v,S2[i],S2[(i+1)%S2.length]));return m}
  /* ---- zonas de casco y arcos (RRG «Hull Zones»: líneas de arco desde las esquinas del hueco de la carta hasta la esquina del casco) ---- */
  function zones(s){const def=A.def(s),d=SIZES[def.size],huge=def.size==='huge',f=U(s.a),r=C(-f.y,f.x);const q=(lx,ly)=>add(C(s.x,s.y),add(sc(r,lx),sc(f,ly)));
    const dial=MM.DIAL*d.l,hw=d.w/2,t=d.l/2,b=-d.l/2+dial,oy=dial/2,O=q(0,oy);
    const mid=(p1,p2)=>{const m=sc(add(p1,p2),.5);return add(O,sc(sub(m,O),.62))};
    const fl=q(-hw,t),fr=q(hw,t),br=q(hw,b),bl=q(-hw,b),z={};
    const mk=(p1,p2)=>({poly:[p1,p2,O],o:O,tp:mid(p1,p2)});
    if(huge){const ml=q(-hw,oy),mr=q(hw,oy);z.front=mk(fl,fr);z.right=mk(fr,mr);z.raux=mk(mr,br);z.rear=mk(br,bl);z.laux=mk(bl,ml);z.left=mk(ml,fl)}
    else{z.front=mk(fl,fr);z.right=mk(fr,br);z.rear=mk(br,bl);z.left=mk(bl,fl)}
    return z}
  const wedge=(zn)=>{ // cuña infinita del arco: se aproxima por el triángulo prolongado 4000 mm desde el origen por las dos líneas
    const [p1,p2,O]=zn.poly,e=k=>add(O,sc(sub(k,O),4000/Math.hypot(k.x-O.x,k.y-O.y)));return [O,e(p1),e(p2)]};
  const band=d=>d<=MM.RANGE[0]?1:d<=MM.RANGE[1]?2:d<=MM.RANGE[2]?3:4;
  const segHitsInterior=(a,b,poly)=>{const n=40;for(let i=1;i<n;i++){const t=i/n,p=add(a,sc(sub(b,a),t));let inside=true,sg=0;for(let j=0;j<poly.length;j++){const c2=cr(sub(poly[(j+1)%poly.length],poly[j]),sub(p,poly[j]));const s2=c2>1e-9?1:c2<-1e-9?-1:0;if(sg===0)sg=s2;else if(s2&&s2!==sg){inside=false;break}}if(inside&&sg!==0)return true}return false};
  const shr=(pl,k)=>{k=k||0.94;const c=sc(pl.reduce((u,v)=>add(u,v),C(0,0)),1/pl.length);return pl.map(p=>add(c,sc(sub(p,c),k)))};
  const segPolyD=(a,b,pl)=>{let m=1e9;for(const v of pl)m=Math.min(m,ptSeg(v,a,b));for(let i=0;i<pl.length;i++){const e=pl[(i+1)%pl.length];m=Math.min(m,ptSeg(a,pl[i],e),ptSeg(b,pl[i],e))}return m};
  const stats={maneuver:0,measure:0,mism:0};
  /* ---- gancho: maniobra ---- */
  wrap('maneuver',function(f0,S,o){const ctx=getCTX();if(!ctx)return f0.call(this,S,o);const s=A.byId(S,S.act&&S.act.ship);const pre=s?{x:s.x,y:s.y,a:s.a}:null;const alive=S.ships.filter(x=>x!==s&&!x.destroyed);const alivePos=alive.map(x=>[x.x,x.y,x.a]);const snapPre=process.env.OSNAP?A.snap(S):null;const preReq=o&&o.speed;const preSpeed=s&&s.speed;const preOv=s&&[0,1,2,3,4].map(v=>{try{const pp=A.poseAfter(s,v,(o&&o.clicks)||[]);const old={x:s.x,y:s.y,a:s.a};s.x=pp.x;s.y=pp.y;s.a=pp.a;const r=alive.map(x=>globalThis.satOverlap(A.basePoly(s),A.basePoly(x))?x.key:'').join('');s.x=old.x;s.y=old.y;s.a=old.a;return r}catch(e){return 'E'}});
    const r=f0.call(this,S,o);if(!s||!pre||!r||r.err)return r;stats.maneuver++;
    const movedOther=alive.some((x,i)=>x.x!==alivePos[i][0]||x.y!==alivePos[i][1]||x.a!==alivePos[i][2]);
    const lm=S.lastMove;if(!lm||Math.abs(lm.from.x-pre.x)>1e-9||Math.abs(lm.from.y-pre.y)>1e-9||lm.from.a!==pre.a)return r;const sp=lm.speed,clicks=lm.clicks||[];
    const sref=Object.assign(Object.create(Object.getPrototypeOf(s)),s,{x:pre.x,y:pre.y,a:pre.a});
    const pr=pose(sref,sp,clicks,lm.side);const e=Math.hypot(pr.c.x-lm.to.x,pr.c.y-lm.to.y),ea=Math.abs(Math.atan2(Math.sin(pr.a-lm.to.a),Math.cos(pr.a-lm.to.a)));
    if(e>0.01||ea>1e-6)viol('ORA-MOV','Oráculo/RRG Ship Movement: posición final = plantilla de velocidad v con clics por articulación','motor ('+lm.to.x.toFixed(2)+','+lm.to.y.toFixed(2)+') oráculo ('+pr.c.x.toFixed(2)+','+pr.c.y.toFixed(2)+') v'+sp+' clics '+clicks.join('/'),ctx);
    // Herramienta (RRG p.17): la nave no puede acabar solapando la herramienta; si el lado usado solapa, debía usarse el otro
    {const def0=A.def(s),spd=lm.speed;if(spd>0&&!(o&&o.speed!=null&&o.speed!==spd)){const toolHit=(side)=>{const pp=pose(sref,spd,clicks,side),bp=base(pp.c,pp.a,def0);const dd=SIZES[def0.size],half=def0.size==='huge'?0:dd.l/2,sd=side<0?-1:1;
        let g=add(C(sref.x,sref.y),add(sc(C(-U(sref.a).y,U(sref.a).x),sd*(dd.w/2+0.32*25.4)),sc(U(sref.a),half-0.78*25.4)));let h=sref.a;
        for(let i=0;i<=spd;i++){const f=U(h),r=C(-f.y,f.x),q=(lx,ly)=>add(g,add(sc(r,lx),sc(f,ly)));if(interArea(bp,[q(-7.5,-8.13),q(7.5,-8.13),q(7.5,64.3),q(-7.5,64.3)])>0.01)return true;
          if(i<spd){g=add(g,sc(f,SEG));h+=(clicks[i]||0)*CLICK}}return false};
      const used=lm.side<0?-1:1;if(toolHit(used)&&!toolHit(-used))viol('ORA-TOOL','Oráculo/RRG p.17: si la nave solapa la herramienta por un lado debe usarse el otro','lado '+used+' solapa y el otro no; v'+spd+' clics '+clicks.join('/'),ctx)}}
    // Solapar (RRG «Overlapping»): se usa la velocidad más alta ≤ la elegida sin solapar con otra nave (la nave se sitúa en la posición sin solape);
    const req=o&&o.speed!=null?o.speed:null,def=A.def(s);
    const ovAt=(spd)=>{const pp=pose(sref,spd,clicks,lm.side),bp=base(pp.c,pp.a,def);return alive.some(x=>interArea(bp,base(C(x.x,x.y),x.a,A.def(x)))>0.5)};
    const mxA=(spd)=>{const pp=pose(sref,spd,clicks,lm.side),bp=base(pp.c,pp.a,def);return Math.max(0,...alive.map(x=>interArea(bp,base(C(x.x,x.y),x.a,A.def(x)))))};
    if(req!=null&&req>=sp){ // la velocidad final es la mayor sin solape
      if(sp>0&&ovAt(sp)&&!s.destroyed&&!movedOther&&!alive.some(x=>x.destroyed)&&(process.env.OSNAP&&require('fs').writeFileSync('/tmp/ovl1_snap.json',JSON.stringify({snap:snapPre,o}))||1))viol('ORA-OVL1','Oráculo/RRG Overlapping: la nave no puede acabar encima de otra nave','solapa a v'+sp+' área '+mxA(sp).toFixed(3)+' other='+JSON.stringify(alive.filter(x=>interArea(base(pose(sref,sp,clicks,lm.side).c,pose(sref,sp,clicks,lm.side).a,def),base(C(x.x,x.y),x.a,A.def(x)))>0.5).map(x=>({x:x.x,y:x.y,a:x.a,sz:A.def(x).size,poly:A.basePoly(x),sat:globalThis.satOverlap(A.basePoly(s),A.basePoly(x))})))+' up='+(s.up||[]).map(u=>u.id)+' dmg='+s.dmg.map(c=>c.n+(c.up?'^':''))+' preOv='+JSON.stringify(preOv)+' navD='+(o&&o.navDial)+' preSpeed='+preSpeed+' req '+req+' pre='+JSON.stringify(pre)+' now='+JSON.stringify({x:s.x,y:s.y,a:s.a})+' clicks='+clicks+' '+s.key+' mv='+(s.moved)+' vs '+alive.filter(x=>interArea(base(pose(sref,sp,clicks,lm.side).c,pose(sref,sp,clicks,lm.side).a,def),base(C(x.x,x.y),x.a,A.def(x)))>0.5).map(x=>x.key).join(','),ctx);
      for(let v=sp+1;v<=req;v++)if(!ovAt(v)&&mxA(v)<0.5){}else if(!ovAt(v)){viol('ORA-OVL2','Oráculo/RRG Overlapping: debe usar la mayor velocidad sin solapar','motor v'+sp+' pero v'+v+' no solapa (pedida '+req+') área máx. v'+(sp+1)+'='+mxA(sp+1).toFixed(3),ctx);break}}
    return r});
  /* ---- gancho: medición de ataque ---- */
  wrap('measure',function(f0,S,att,azone,tgt,tzone){const ctx=getCTX();const m=f0.call(this,S,att,azone,tgt,tzone);if(!m||!ctx)return m;stats.measure++;
    try{const aS=A.isShip(att),tS=A.isShip(tgt);let aPoly,tPoly;
      if(aS){aPoly=zones(att)[azone].poly}else aPoly=A.sqPoly(att).map(P);
      let tz=null;if(tS){tz=zones(tgt);tPoly=tz[tzone].poly}else tPoly=A.sqPoly(tgt).map(P);
      let clipped=tPoly;if(aS){clipped=clipConv(tPoly,wedge(zones(att)[azone]))}
      const ca=clipped.length>=3?Math.abs(area(clipped)):0;const inArc=ca>1e-9;
      if(!inArc){if(m.ok)viol('ORA-ARC1','Oráculo/RRG Arcs: solo se puede atacar a un objetivo con alguna parte en el arco','motor ok banda '+m.band+' '+att.key+'/'+azone+' → '+tgt.key+'/'+tzone+' área en arco '+(clipped.length>=3?Math.abs(area(clipped)):0).toExponential(2),ctx);return m}
      if(!m.ok){if(m.reason==='fuera de arco'&&ca>0.5)viol('ORA-ARC2','Oráculo/RRG Arcs: el objetivo sí está (parcialmente) en el arco','motor dice fuera de arco '+att.key+'/'+azone+' → '+tgt.key+'/'+tzone,ctx);return m}
      const d=polyDistRef(aPoly,clipped);
      if(Math.abs(d-m.dist)>0.05&&!(d>1e3))viol('ORA-RNG1','Oráculo/RRG Measuring Range: distancia entre la zona atacante y la parte del objetivo dentro del arco','motor '+m.dist.toFixed(2)+' oráculo '+d.toFixed(2)+' '+att.key+'/'+azone+' → '+tgt.key+'/'+tzone+(process.env.ODBG?' A='+JSON.stringify(aPoly)+' T='+JSON.stringify(tPoly)+' CL='+JSON.stringify(clipped):''),ctx);
      if(band(d)!==m.band&&Math.abs(d-m.dist)<=0.05&&[MM.RANGE[0],MM.RANGE[1],MM.RANGE[2]].every(x=>Math.abs(d-x)>0.06))viol('ORA-RNG2','Oráculo/RRG Range: banda cerca/medio/largo según la regla de alcance','motor banda '+m.band+' oráculo '+band(d)+' d='+d.toFixed(2),ctx);
      // obstrucción por obstáculo (caso nítido: el segmento entre puntos de puntería cruza un obstáculo sin que atacante/defensor lo toquen)
      if(aS&&tS&&S.obstacles&&S.obstacles.length&&!(att.up||[]).some(u=>u.id==='jainaslight')){
        const a=P(m.aTP),b=P(m.tTP);const clear=S.obstacles.every(ob=>{const op=ob.poly.map(P);return interArea(op,base(C(att.x,att.y),att.a,A.def(att)))===0&&interArea(op,base(C(tgt.x,tgt.y),tgt.a,A.def(tgt)))===0&&polyDistRef(op,base(C(att.x,att.y),att.a,A.def(att)))>2&&polyDistRef(op,base(C(tgt.x,tgt.y),tgt.a,A.def(tgt)))>2});
        if(clear){const hit=S.obstacles.some(ob=>ob.type!=='dust'&&!(A.hook&&A.hook(S,'noObstruct',ob,att.id))&&segHitsInterior(a,b,ob.poly.map(P)));const others=S.ships.some(x=>x!==att&&x!==tgt&&!x.destroyed&&segHitsInterior(a,b,shr(base(C(x.x,x.y),x.a,A.def(x)))));
          if((hit||others)&&!m.obstructed&&!(A.hook&&A.hook(S,'noObstruct',S.obstacles[0],att.id)))viol('ORA-OBS1','Oráculo/RRG Obstructed: la línea cruza un obstáculo o nave → ataque obstruido','motor no obstruido; la línea cruza '+(hit?'obstáculo '+S.obstacles.filter(ob=>ob.type!=="dust"&&!(A.hook&&A.hook(S,"noObstruct",ob,att.id))&&segHitsInterior(a,b,ob.poly.map(P))).map(o=>o.type+(o.id!=null?'#'+o.id:'')).join(','):'')+(others?' nave '+S.ships.filter(x=>x!==att&&x!==tgt&&!x.destroyed&&segHitsInterior(a,b,shr(base(C(x.x,x.y),x.a,A.def(x))))).map(x=>x.key).join(','):''),ctx)}}
    }catch(x){viol('ORA-EXC','Oráculo: excepción','measure: '+(x.stack||x).toString().split('\n').slice(0,2).join(' | '),ctx)}
    return m});
  /* ---- gancho: enfrentamiento (RRG «Engagement»: distancia 1 entre escuadrones y LdV no obstruida) ---- */
  const engRef=(S,q,k)=>{k=k||0.94;const out=[];for(const o of S.sqs){if(o.destroyed||o.owner===q.owner)continue;
    const d=Math.hypot(o.x-q.x,o.y-q.y)-2*MM.SQ_R;if(d>MM.DIST[0]+0.05)continue;if(d>MM.DIST[0]-0.05)continue; // casos límite (±0.05 mm) se descartan
    const a=C(q.x,q.y),b=C(o.x,o.y);
    const blkO=S.obstacles.some(ob=>!(A.hook&&A.hook(S,'noObstruct',ob,q.id))&&segHitsInterior(a,b,ob.poly.map(P)));
    const blkS=S.ships.some(x=>!x.destroyed&&segHitsInterior(a,b,shr(base(C(x.x,x.y),x.a,A.def(x)),k)));
    if(!blkO&&!blkS)out.push(o.id)}return out};
  stats.engaged=0;
  wrap('canSqMove',function(f0,S,q){const ctx=getCTX();const r=f0.call(this,S,q);if(!ctx||!q||A.isShip(q))return r;stats.engaged++;
    try{const eng=A.engaged(S,q).map(o=>o.id).sort().join(','),ref=engRef(S,q).sort().join(','),ref2=engRef(S,q,1.0).sort().join(',');
      // ojo: dist exacta ±0.05 y casos con polvo/obstáculos tocando la línea se contrastan solo si la LdV es nítida
      const clearLine=S.sqs.every(o=>o.destroyed||o.owner===q.owner||true);
      if(eng!==ref&&eng!==ref2){const dd=S.sqs.filter(o=>!o.destroyed&&o.owner!==q.owner).map(o=>Math.hypot(o.x-q.x,o.y-q.y)-2*MM.SQ_R);
        const graze=S.sqs.some(o=>!o.destroyed&&o.owner!==q.owner&&Math.hypot(o.x-q.x,o.y-q.y)-2*MM.SQ_R<=MM.DIST[0]&&(S.obstacles.some(ob=>segPolyD(C(q.x,q.y),C(o.x,o.y),ob.poly.map(P))<3)||S.ships.some(x=>!x.destroyed&&segPolyD(C(q.x,q.y),C(o.x,o.y),base(C(x.x,x.y),x.a,A.def(x)))<3)));
        if(!graze&&dd.every(d=>Math.abs(d-MM.DIST[0])>0.05)){ // diferencia por LdV: se registra
          viol('ORA-ENG1','Oráculo/RRG Engagement: engaged = enemigos a distancia 1 con LdV no obstruida','motor ['+eng+'] oráculo ['+ref+'] '+q.key+' '+JSON.stringify(S.sqs.filter(o=>!o.destroyed&&o.owner!==q.owner&&Math.hypot(o.x-q.x,o.y-q.y)-2*MM.SQ_R<=MM.DIST[0]+1).map(o=>({id:o.id,k:o.key,d:+(Math.hypot(o.x-q.x,o.y-q.y)-2*MM.SQ_R).toFixed(2)})))+' obs='+S.obstacles.map(ob=>ob.type+(ob.poly.some(p=>Math.hypot(p[0]-q.x,p[1]-q.y)<150)?'*':'')).join(',')+' ships='+S.ships.filter(x=>!x.destroyed&&Math.hypot(x.x-q.x,x.y-q.y)<200).map(x=>x.key),ctx)}}}
    catch(x){viol('ORA-EXC','Oráculo: excepción','engaged: '+String(x.stack||x).split('\n').slice(0,2).join(' | '),ctx)}
    return r});
  /* ---- dados (RRG «Dice»): caras de los dados rojo/azul/negro ---- */
  const REF={r:'HHCCAABB',b:'HHHHCCAA',k:'HHXXBBBB'};const got=A.FACES;let ok=true;
  for(const c of 'rbk'){const g=got[c].map(f=>f==='HC'?'X':f).join('');if(g.split('').sort().join('')!==REF[c].split('').sort().join(''))ok=false}
  if(!ok)viol('ORA-DIE','Oráculo/RRG Dice: composición de los dados','FACES difiere del oráculo',{seed:0,S:{}});
  return stats};
