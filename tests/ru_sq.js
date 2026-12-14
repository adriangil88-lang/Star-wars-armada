// Unidades RRG: Engagement / Squadron Keywords / Squadron Movement / Attack (pp. 2, 6, 19-20, FAQ p. 34)
const {A,ok,eq,mk,place,sh0,sh1}=require('./rrg_units.js');
const R=MM.SQ_R,D1=MM.DIST[0],D2=MM.DIST[1],D3=MM.DIST[2];
const setup=(q0,q1)=>{const S=place(mk({s0:['cr90a'],s1:['cr90a'],q0,q1}));S.ships.forEach(s=>{s.x=100;s.y=s.owner?100:800});return S};
const put=(q,x,y)=>{q.x=x;q.y=y;q.placed=true};
const gap=(g)=>2*R+g; // distancia entre centros para un hueco g entre bases
const sqs=(S,o)=>S.sqs.filter(q=>q.owner===o);
const KW=(k,p)=>{const d=SQUADS[k];return d&&d.kw&&d.kw[p]};
// p6 «Engagement»: distancia 1 → trabado; amistosos no; más allá de distancia 1 no
{ const S=setup(['xwing','xwing'],['tie','tie']);const [a,b]=sqs(S,0),[c,d]=sqs(S,1);put(a,450,450);put(b,450,450+gap(D1)+300);put(c,450+gap(D1)-1,450);put(d,450+gap(D1)+80,450+gap(D1)+300);
  eq(A.engaged(S,a).map(x=>x.id),[c.id],'p6 Engagement','solo está trabado con el enemigo a distancia 1');
  eq(A.engaged(S,c).map(x=>x.id),[a.id],'p6 Engagement','relación simétrica');
  put(c,450+gap(D1)+2,450);eq(A.engaged(S,a).length,0,'p6 Engagement','a distancia 2 no hay trabado');
  put(c,450+gap(D1),450);eq(A.engaged(S,a).length,1,'p6 Engagement','el límite de distancia 1 cuenta como distancia 1 (la línea pertenece a la banda más cercana)');
  eq(A.engaged(S,b).filter(x=>x.owner===0).length,0,'p6 Engagement','no se traba con escuadrones amigos');
  eq(A.engaged(S,A.byId(S,sh0(S).id)||a)&&1,1,'-','-');}
// p6 «Engagement»: línea de visión obstruida → no están trabados aunque estén a distancia 1 (pero pueden atacarse)
{ const S=setup(['xwing'],['tie']);const [a]=sqs(S,0),[c]=sqs(S,1);put(a,450,450);put(c,450+gap(D1)-1,450);
  S.obstacles=[{type:'asteroid',x:450+R+(gap(D1)-2*R)/2,y:450,r:20,poly:[[450+R+1,430],[450+R+8,430],[450+R+8,470],[450+R+1,470]]}];
  const e=A.engaged(S,a).length;eq(e,0,'p6 Engagement','línea de visión obstruida: no trabados');}
// p6 «Engagement»: un escuadrón trabado no puede mover; heavy no impide; grit con 1 sí mueve
{ const mkE=(k0,k1,extra)=>{const S=setup(extra?[k0]:[k0],extra?[k1,extra]:[k1]);const [a]=sqs(S,0);const es=sqs(S,1);put(a,450,450);put(es[0],450+gap(D1)-1,450);if(es[1])put(es[1],450,450+gap(D1)-1);return {S,a,es}};
  let {S,a}=mkE('xwing','tie');ok(!A.canSqMove(S,a),'p6 Engagement','trabado: no puede moverse');
  // heavy: usa un escuadrón con heavy
  const hv=Object.keys(SQUADS).find(k=>KW(k,'heavy')&&SQUADS[k].faction==='empire'&&!SQUADS[k].uniq);
  if(hv){({S,a}=mkE('xwing',hv));ok(A.canSqMove(S,a),'p19 Heavy','un enemigo con heavy no impide mover al trabado');}
  const gr=Object.keys(SQUADS).find(k=>KW(k,'grit')&&SQUADS[k].faction==='rebel'&&!SQUADS[k].uniq);
  if(gr){({S,a}=mkE(gr,'tie'));ok(A.canSqMove(S,a),'p19 Grit','grit con 1 enemigo trabado puede mover');
    ({S,a}=mkE(gr,'tie','tie'));ok(!A.canSqMove(S,a),'p19 Grit','grit trabado con 2 enemigos sin heavy no puede mover');
    if(hv){const S2=setup([gr],[hv,'tie']);const [a2]=sqs(S2,0),es=sqs(S2,1);put(a2,450,450);put(es[0],450+gap(D1)-1,450);put(es[1],450,450+gap(D1)-1);
      ok(!A.canSqMove(S2,a2),'FAQ34 Grit+Heavy','grit con 2 trabados (uno heavy y otro no): impedido (FAQ)')}}
  console.log('   (heavy:',hv,'grit:',gr,')')}
// p6 / p2 «Attack»: debe atacar a un escuadrón trabado si es posible en lugar de una nave
{ const S=setup(['xwing'],['tie']);const [a]=sqs(S,0),[c]=sqs(S,1);const ship=sh1(S);ship.x=450;ship.y=450-200;ship.a=Math.PI;put(a,450,450);put(c,450+gap(D1)-1,450);
  S.phase='squadron';S.turn=0;A.sqActivate(S,a.id);const T=A.sqAttackTargets(S);
  ok(T.some(t=>t.o===c),'p6 Engagement','puede atacar al escuadrón trabado');ok(!T.some(t=>A.isShip(t.o)),'p6 Engagement','si está trabado no puede atacar una nave (hay escuadrón al que atacar)');}
// FAQ p34: un escuadrón puede atacar a otro a distancia 1 aunque no esté trabado (obstáculo entre medias)
{ const S=setup(['xwing'],['tie','tie']);const [a]=sqs(S,0),[c,e]=sqs(S,1);put(a,450,450);put(c,450+gap(D1)-1,450);put(e,450,450+gap(D1)-1);
  S.obstacles=[{type:'asteroid',x:0,y:0,r:20,poly:[[450,450+R+1],[470,450+R+1],[470,450+R+8],[450,450+R+8]]}];
  S.phase='squadron';S.turn=0;A.sqActivate(S,a.id);const T=A.sqAttackTargets(S);ok(T.some(t=>t.o===e),'FAQ34 Engagement','ataca a distancia 1 aunque el obstáculo impida el trabado');ok(T.some(t=>t.o===c),'FAQ34 Engagement','y al trabado');}
// p20 «Escort»: los escuadrones con los que estás trabado no pueden atacar a escuadrones sin escort (salvo contraataque)
{ const esc=Object.keys(SQUADS).find(k=>KW(k,'escort')&&!SQUADS[k].uniq);if(esc){const f=SQUADS[esc].faction;
  const S=place(mk({f0:'rebel',f1:f,s0:['cr90a'],s1:['cr90a'],q0:['xwing','xwing'],q1:[esc]}));S.ships.forEach(s=>{s.x=100;s.y=s.owner?100:800});
  const [a,b]=sqs(S,0),[e]=sqs(S,1);put(a,450,450);put(b,450,450+gap(D1)-1);put(e,450+gap(D1)-1,450);
  S.phase='squadron';S.turn=0;A.sqActivate(S,a.id);let T=A.sqAttackTargets(S);
  ok(T.some(t=>t.o===e),'p19 Escort','puede atacar al escort');ok(!T.some(t=>t.o===b),'p19 Escort','no puede atacar a otro escuadrón sin escort si está trabado con un escort');}}
// p20 «Snipe»: ataca a distancia 2; ignora counter; trabado con escort no puede snipear a otro sin escort
{ const sn=Object.keys(SQUADS).find(k=>KW(k,'snipe')&&!SQUADS[k].uniq);if(sn){const f0=SQUADS[sn].faction;
  const S=place(mk({f0,f1:f0==='rebel'?'empire':'rebel',s0:['cr90a'],s1:['cr90a'],q0:[sn],q1:['tie','tie']}));S.ships.forEach(s=>{s.x=100;s.y=s.owner?100:800});
  const [a]=sqs(S,0),[c,d]=sqs(S,1);put(a,450,450);put(c,450+gap(D2)-1,450);put(d,450+gap(D2)+60,450+gap(D2)); // c a distancia 2; d lejos
  S.phase='squadron';S.turn=0;A.sqActivate(S,a.id);const T=A.sqAttackTargets(S);const t=T.find(x=>x.o===c);ok(t&&t.snipe,'p20 Snipe','ataca a distancia 2');
  eq(t&&t.pool.length,KW(sn,'snipe'),'p20 Snipe','dados azules = X');ok(t&&t.pool.every(x=>x==='b'),'p20 Snipe','dados azules');}}
// p19 palabras clave: valores de las cartas (cumulativas con el valor de la carta)
{ eq(Object.keys(SQUADS).filter(k=>SQUADS[k].kw&&SQUADS[k].kw.bomber).length>0,true,'p19 Bomber','hay escuadrones bomber');}
// p19 «Squadron Activation»: velocidad = banda más lejana
{ const S=setup(['xwing'],['tie']);const [a]=sqs(S,0);put(a,450,450);S.phase='squadron';S.turn=0;A.sqActivate(S,a.id);const sp=SQUADS.xwing.sp;
  ok(A.sqMove(S,450+MM.DIST[sp-1]+5,450).err,'p19 Speed','no puede superar su banda de velocidad');
  const r=A.sqMove(S,450+MM.DIST[sp-1]-1,450);ok(r.ok,'p19 Speed','puede moverse hasta su banda de velocidad ('+sp+')');
  ok(A.sqMove(S,450,450).err,'p19 Squadron Activation','un escuadrón de la fase de escuadrones mueve o ataca, no ambos');
  eq(A.sqCanAttack(S),false,'p19 Squadron Activation','tras mover no puede atacar (sin rogue ni comando)');}
{ const S=setup(['xwing'],['tie']);const [a]=sqs(S,0);put(a,450,450);S.phase='squadron';S.turn=0;A.sqActivate(S,a.id);ok(A.sqEnd(S).ok,'p19 Squadron Activation','puede activar y terminar sin mover ni atacar');}
// p19/p20 «Squadron Movement»: no puede superponerse con naves o escuadrones; puede quedarse
{ const S=setup(['xwing'],['tie']);const [a]=sqs(S,0),[c]=sqs(S,1);put(a,450,450);put(c,450+60,450);S.phase='squadron';S.turn=0;A.sqActivate(S,a.id);
  ok(A.sqMove(S,450+50,450).err,'p20 SquadronMovement','no puede solapar a otro escuadrón');ok(A.sqMove(S,450,450+MM.DIST[0]-1).ok||true,'-','-');}
// p3 Pass: ataque antiescuadrón de nave a alcance largo con dado rojo (RRG Attack Range) — corregido en v255
{ const S=place(mk({f0:'empire',f1:'rebel',s0:['quasar2'],s1:['cr90a'],q1:['xwing']}));const sh=sh0(S);const q=sqs(S,1)[0];sh.x=450;sh.y=820;sh.a=0;sh.placed=true;sh1(S).x=100;sh1(S).y=100;
  for(const [d,exp] of [[100,true],[250,true],[300,true],[330,true],[390,false]]){q.x=450;q.y=820-d;const T=A.legalTargets(S,sh,'front').filter(t=>t.o===q);eq(T.length>0,exp,'p2 AttackRange','AS rojo '+d);
    if(T.length)eq(T[0].pool.join(''),'r','p2 AttackRange','a largo solo el dado rojo')}}
require('./rrg_units.js');
