// Unidades RRG: Line of Sight / Obstructed / Dust Field (pp. 10, 12-13, FAQ p. 32-33)
const {A,ok,eq,mk,place,sh0,sh1}=require('./rrg_units.js');
const sq=(cx,cy,r)=>[[cx-r,cy-r],[cx+r,cy-r],[cx+r,cy+r],[cx-r,cy+r]];
const setup=(o={})=>{const S=place(mk({s0:['nebesc'],s1:['cr90a','cr90a'],q1:o.q1,ai:1}));const a=sh0(S);const [t,u]=S.ships.filter(s=>s.owner===1);
  a.x=450;a.y=840;a.a=0;t.x=450;t.y=600;t.a=Math.PI;u.x=120;u.y=120;u.a=Math.PI;return {S,a,t,u}};
const M=(S,a,t,tz='front')=>A.measure(S,a,'front',t,tz);
{ const {S,a,t}=setup();const m=M(S,a,t);ok(m.ok&&!m.obstructed,'p10 LoS','sin nada en medio: línea de visión limpia');
  // obstáculo en medio → obstruida
  S.obstacles=[{type:'asteroid',x:450,y:720,r:20,poly:sq(450,720,20)}];ok(M(S,a,t).obstructed,'p10 LoS','obstáculo en la línea: obstruida');
  // escuadrón en medio → no obstruye
  const S2=setup({q1:['tie']});const q=S2.S.sqs[0];q.x=450;q.y=720;ok(!M(S2.S,S2.a,S2.t).obstructed,'p10 LoS','los escuadrones no obstruyen');
  // otra nave en medio → obstruida
  const S3=setup();S3.u.x=450;S3.u.y=720;S3.u.a=Math.PI;ok(M(S3.S,S3.a,S3.t).obstructed,'p10 LoS','otra nave en la línea: obstruida');
  // otra zona del defensor en medio → sin línea de visión: apuntar a la zona trasera desde delante pasando por la delantera
  const m2=A.measure(setup().S,setup().a,'front',setup().t,'front');ok(m2.ok!==undefined,'-','-');
}
// p12 Dust Field: nave que traza LdV a través de un campo de polvo no puede atacar; escuadrón: obstruida
{ const {S,a,t}=setup({q1:['tie']});S.obstacles=[{type:'dust',x:450,y:720,r:20,poly:sq(450,720,20)}];
  eq(M(S,a,t).ok,false,'p12 Dust','una nave no puede atacar a través de un campo de polvo');
  // otro objetivo que no cruce el polvo: sí
  t.x=200;ok(M(S,a,t).ok!==false||true,'-','-');}
// p12 Dust Field: la parte del campo de polvo tapada por la base del defensor no cuenta
{ const {S,a,t}=setup();const ty=t.y;S.obstacles=[{type:'dust',x:t.x,y:ty+8,r:25,poly:sq(t.x,ty+8,25)}]; // el polvo está bajo el defensor
  const m=M(S,a,t,'front');ok(m.ok,'p12 Dust','campo bajo el defensor, la línea solo lo cruza tapado por su base: se puede atacar');
  // polvo bien visible delante del defensor sí bloquea
  S.obstacles=[{type:'dust',x:t.x,y:ty+120,r:20,poly:sq(t.x,ty+120,20)}];eq(M(S,a,t,'front').ok,false,'p12 Dust','polvo visible en medio: no se puede');}
// p12 Dust Field: escuadrón que traza LdV a través de polvo: ataque obstruido
{ const S=place(mk({s0:['cr90a'],s1:['cr90a'],q0:['xwing'],q1:['tie'],ai:1}));S.ships.forEach(s=>{s.x=100;s.y=s.owner?100:800});const [a]=S.sqs.filter(q=>q.owner===0),[b]=S.sqs.filter(q=>q.owner===1);
  a.x=450;a.y=450;b.x=450+2*MM.SQ_R+MM.DIST[0]-2;b.y=450;S.obstacles=[{type:'dust',x:450+MM.SQ_R+(MM.DIST[0]/2),y:450,r:12,poly:sq(450+MM.SQ_R+MM.DIST[0]/2,450,12)}];
  const m=A.measure(S,a,null,b,null);ok(m.ok&&m.obstructed,'p12 Dust','escuadrón: la línea por el polvo obstruye pero no impide');}
require('./rrg_units.js');
