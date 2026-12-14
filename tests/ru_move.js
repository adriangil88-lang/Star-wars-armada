// Unidades RRG: Overlapping / Ship Movement / Obstacles / Play Area / Setup (pp. 5, 8, 12-14, 16-17, FAQ pp. 33)
const {A,ok,eq,mk,place,sh0,sh1}=require('./rrg_units.js');
const R=MM.SQ_R;const {satOverlap,polyDist}=globalThis;
const run=(S,s,speed,clicks)=>{s.dials=['nav'];A.activate(S,s.id);S.act.step='move';return A.maneuver(S,{speed,clicks:clicks||[]})};
const fresh=(o)=>{const S=place(mk(o));S.ships.forEach(s=>{s.speed=2});return S};
// p14 «Overlapping»: la nave reduce velocidad hasta no solapar; ambas naves reciben 1 carta de daño boca abajo (la más cercana)
{ const S=fresh({s0:['cr90a'],s1:['cr90a']});const a=sh0(S),b=sh1(S);a.x=450;a.y=700;a.a=0;a.speed=2;
  const p=A.poseAfter(a,2,[0,0]);b.x=p.x;b.y=p.y;b.a=0;b.dmg=[];a.dmg=[];
  const r=run(S,a,2,[0,0]);ok(r.ok,'p14 Overlapping','maniobra');ok(r.speed<2,'p14 Overlapping','la velocidad se reduce hasta no solapar ('+r.speed+')');
  eq([a.dmg.length,b.dmg.length],[1,1],'p14 Overlapping','ambas naves reciben una carta de daño');ok(a.dmg.every(c=>!c.up)&&b.dmg.every(c=>!c.up),'p14 Overlapping','cartas boca abajo');
  eq(a.speed,2,'p14 SpeedDial','la velocidad del dial no cambia tras la reducción temporal');}
// p14 «Overlapping»: velocidad 0 — sigue siendo una maniobra y resuelve solapes; FAQ p17: a velocidad 0 no se mueve
{ const S=fresh({s0:['cr90a'],s1:['cr90a']});const a=sh0(S);a.speed=0;const x0=a.x,y0=a.y;const r=run(S,a,0,[]);ok(r.ok,'p14 Speed0','la maniobra a velocidad 0 se ejecuta');eq([a.x,a.y],[x0,y0],'p14 Speed0','no se mueve');}
// p12 «Asteroid Field»: 1 carta boca arriba; escuadrones no afectados; «Debris Field»: 2 daño en una zona; varios obstáculos: efectos de cada uno
{ const S=fresh({s0:['cr90a'],s1:['cr90a']});const a=sh0(S);a.x=450;a.y=700;a.a=0;a.speed=1;const p=A.poseAfter(a,1,[0]);
  const poly=(cx,cy,r)=>[[cx-r,cy-r],[cx+r,cy-r],[cx+r,cy+r],[cx-r,cy+r]];
  S.obstacles=[{type:'asteroid',x:p.x,y:p.y,r:30,poly:poly(p.x,p.y,30)}];a.dmg=[];
  run(S,a,1,[0]);ok(S.log.some(l=>/asteroides: carta de daño boca arriba/.test(l.text)),'p12 Asteroid','se reparte una carta de daño boca arriba (su efecto inmediato puede voltearla después)');eq(S.log.filter(l=>/asteroides/.test(l.text)).length,1,'p12 Asteroid','una sola carta');}
{ const S=fresh({s0:['cr90a'],s1:['cr90a']});const a=sh0(S);a.x=450;a.y=700;a.a=0;a.speed=1;const p=A.poseAfter(a,1,[0]);const poly=(cx,cy,r)=>[[cx-r,cy-r],[cx+r,cy-r],[cx+r,cy+r],[cx-r,cy+r]];
  S.obstacles=[{type:'debris',x:p.x,y:p.y,r:30,poly:poly(p.x,p.y,30)}];a.dmg=[];const sh0_=JSON.stringify(a.shields);const tot=o=>Object.values(o).reduce((x,y)=>x+y,0);const t0=tot(a.shields);
  run(S,a,1,[0]);ok(S.ask&&S.ask.kind,'p12 Debris','el dueño elige la zona que sufre los 2 de daño');if(S.ask)A.answer(S,Object.keys(a.shields).find(z=>a.shields[z]>=2)||'front');eq(t0-tot(a.shields)+a.dmg.length,2,'p12 Debris','2 puntos de daño en total');
  const zonesHit=Object.keys(a.shields).filter(z=>a.shields[z]!==JSON.parse(sh0_)[z]).length;ok(zonesHit<=1,'p12 Debris','todo el daño en una sola zona');}
{ const S=fresh({s0:['cr90a'],s1:['cr90a'],q0:['xwing']});const a=sh0(S);const q=S.sqs.find(x=>x.owner===0);a.x=450;a.y=700;a.a=0;const poly=(cx,cy,r)=>[[cx-r,cy-r],[cx+r,cy-r],[cx+r,cy+r],[cx-r,cy+r]];
  S.obstacles=[{type:'asteroid',x:300,y:300,r:30,poly:poly(300,300,30)},{type:'debris',x:300,y:300,r:30,poly:poly(300,300,30)}];q.x=300;q.y=300;q.hull=SQUADS.xwing.hull-1;S.phase='squadron';S.turn=0;S.sqCount=0;A.sqActivate(S,q.id);
  A.sqMove(S,305,300);eq(q.hull,SQUADS.xwing.hull-1,'p12 Obstacles','un escuadrón no sufre efectos de asteroides/escombros');}
// p12 «Station»: la nave puede descartar 1 carta de daño; el escuadrón recupera 1 punto de casco
{ const S=fresh({s0:['cr90a'],s1:['cr90a'],q0:['xwing']});const q=S.sqs.find(x=>x.owner===0);const poly=(cx,cy,r)=>[[cx-r,cy-r],[cx+r,cy-r],[cx+r,cy+r],[cx-r,cy+r]];
  S.obstacles=[{type:'station',x:300,y:300,r:30,poly:poly(300,300,30)}];q.x=250;q.y=300;q.hull=SQUADS.xwing.hull-2;S.phase='squadron';S.turn=0;S.sqCount=0;A.sqActivate(S,q.id);A.sqMove(S,290,300);
  eq(q.hull,SQUADS.xwing.hull-1,'p12 Station','el escuadrón recupera 1 punto de casco');}
// p14 «Play Area»: si cualquier parte de la base queda fuera, la nave se destruye (FAQ: la herramienta fuera no cuenta)
{ const S=fresh({s0:['cr90a'],s1:['cr90a']});const a=sh0(S);a.x=450;a.y=20;a.a=0;a.speed=2;const r=run(S,a,2,[0,0]);eq(a.destroyed,true,'p14 PlayArea','sale del área de juego: destruida');}
{ const S=fresh({s0:['cr90a'],s1:['cr90a']});const a=sh0(S);a.x=450;a.y=500;a.a=0;a.speed=2;const r=run(S,a,2,[0,0]);ok(!a.destroyed,'p14 PlayArea','dentro del área: viva');}
// p13/p14: escuadrón solapado por una nave: se coloca tocando la nave, no solapando
{ const S=fresh({s0:['cr90a'],s1:['cr90a'],q1:['tie'],ai:1});const a=sh0(S);const q=S.sqs.find(x=>x.owner===1);a.x=450;a.y=700;a.a=0;a.speed=1;const p=A.poseAfter(a,1,[0]);q.x=p.x;q.y=p.y;run(S,a,1,[0]);
  ok(!satOverlap(A.basePoly(a),A.sqPoly(q)),'p14 Overlapping','el escuadrón ya no queda bajo la nave');
  ok(polyDist(A.basePoly(a),A.sqPoly(q))<=1.5,'p14 Overlapping','y queda tocando la nave');}
// p5 «Destroyed»: los escuadrones se destruyen a 0 puntos de casco; naves con cartas ≥ casco
{ const S=fresh({s0:['cr90a'],s1:['cr90a']});const a=sh0(S);a.dmg=[];for(const z of Object.keys(a.shields))a.shields[z]=0;A.damageShipZone(S,a,'front',a.hmax);ok(a.destroyed,'p5 Destroyed','nave con tantas cartas como casco: destruida de inmediato');}
// p16 «Setup»: obstáculos 3 asteroides + 2 escombros + 1 estación; no velocidad 0 al desplegar
{ const S=mk({});S.obsLeft=S.obstacles.map(o=>o.type);const t=['asteroid','asteroid','asteroid','debris','debris','station'];eq((S.obsLeft||[]).slice().sort(),t.slice().sort(),'p16 Setup','seis obstáculos: 3+2+1');}
require('./rrg_units.js');
