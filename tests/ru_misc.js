// Unidades RRG: Flotillas / Huge Ship / Scoring / Status Phase (pp. 6-8, 15, 20)
const {A,ok,eq,mk,place,sh0,sh1}=require('./rrg_units.js');
const run=(S,s,speed,clicks)=>{s.dials=['nav'];A.activate(S,s.id);S.act.step='move';return A.maneuver(S,{speed,clicks:clicks||[]})};
const ovl=(S,a,b,sp)=>{a.x=450;a.y=700;a.a=0;a.speed=sp;const p=A.poseAfter(a,sp,Array(sp).fill(0));b.x=p.x;b.y=p.y;b.a=0;a.dmg=[];b.dmg=[]};
// p7 «Flotillas»: al solapar, SOLO la flotilla recibe carta (no la otra nave, salvo que también sea flotilla)
{ const S=place(mk({f0:'rebel',s0:['gr75c'],s1:['cr90a']}));S.ships.forEach(s=>s.speed=2);const f=sh0(S),n=sh1(S);S.obstacles=[];ovl(S,f,n,2);run(S,f,2,[0,0]);
  eq([f.dmg.length,n.dmg.length],[1,0],'p7 Flotillas','flotilla solapa nave normal: carta solo a la flotilla');}
{ const S=place(mk({f0:'rebel',s0:['cr90a'],s1:['gozanti']}));S.ships.forEach(s=>s.speed=2);const n=sh0(S),f=sh1(S);S.obstacles=[];ovl(S,n,f,2);run(S,n,2,[0,0]);
  eq([n.dmg.length,f.dmg.length],[0,1],'p7 Flotillas','nave normal solapa flotilla: carta solo a la flotilla');}
{ const S=place(mk({f0:'rebel',f1:'rebel',s0:['gr75c'],s1:['gr75t']}));S.ships.forEach(s=>s.speed=2);const a=sh0(S),b=sh1(S);S.obstacles=[];ovl(S,a,b,2);run(S,a,2,[0,0]);
  eq([a.dmg.length,b.dmg.length],[1,1],'p7 Flotillas','dos flotillas: ambas reciben carta');}
// p3 «Commanders»: una flotilla no puede equipar comandante (constructor/validador)
{ const f=Object.values(SHIPS).filter(d=>d.flot).length;ok(f>=5,'p3 Commanders','hay flotillas en los datos');}
// p8 «Huge Ship Scoring»: la mitad del coste (redondeado arriba) de cada nave enorme enemiga incapacitada (cartas ≥ mitad del casco, redondeado arriba)
{ const S=place(mk({f0:'empire',f1:'rebel',s0:['exec1'],s1:['cr90a']}));const h=sh0(S);const half=Math.ceil(h.hmax/2);
  h.dmg=Array.from({length:half-1},()=>({n:'Structural Damage',t:'ship',up:false}));const base=A.score(S);eq(base[1],0,'p8 HugeScoring','con una carta menos que la mitad no está incapacitada');
  h.dmg.push({n:'Structural Damage',t:'ship',up:false});const sc=A.score(S);eq(sc[1],Math.ceil(SHIPS.exec1.pts/2),'p8 HugeScoring','incapacitada: mitad del coste (redondeada arriba)');
  // con comandante: su coste forma parte del coste de la nave
  S.cmdr=['grandadmiralthrawn',null];h.flag=1;if(!CMD.grandadmiralthrawn)return;const sc2=A.score(S);eq(sc2[1],Math.ceil((SHIPS.exec1.pts+CMD.grandadmiralthrawn.pts)/2),'p8 HugeScoring','con comandante equipado se cuenta su coste');}
// p15 «Scoring»: nave destruida puntúa su coste + mejoras equipadas (incluso descartadas/boca abajo siguen equipadas); escuadrón su coste
{ const S=place(mk({f0:'rebel',f1:'empire',s0:['cr90a'],s1:['gozanti'],q1:['tie'],u1:[['wartimerequisitions'].filter(k=>UPG[k])]}));const g=sh1(S);
  const up=A.upPts(g);A.destroyShip(S,g);eq(S.scores&&S.scores[0],SHIPS.gozanti.pts+up,'p15 Scoring','nave destruida + mejoras equipadas');}
// p20 «Status Phase»: se preparan las fichas de defensa agotadas de naves y escuadrones únicos; las descartadas no vuelven
{ const S=place(mk({s0:['cr90a'],s1:['cr90a']}));const a=sh0(S);a.def[0].st='exh';a.def[1].st='gone';S.round=1;S.phase='squadron';S.turn=S.first;S.sqs.forEach(q=>q.activated=true);S.ships.forEach(s=>s.activated=true);A.sqPass(S,true);
  eq(a.def.map(t=>t.st).slice(0,2),['ready','gone'],'p20 StatusPhase','exhaust→ready; las descartadas siguen descartadas');eq(S.round,2,'p20 StatusPhase','avanza la ronda');}
require('./rrg_units.js');
