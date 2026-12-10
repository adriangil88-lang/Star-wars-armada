const {run}=require('./lib.js');
const R={name:'R',faction:'rebel',ships:['mc80'],squads:['xwing','xwing']};
const E={name:'E',faction:'empire',ships:['isd2'],squads:['tie','tie']};
const prelude=`const A=Armada;const G=globalThis;const setup=()=>{const S=mk(${JSON.stringify(R)},${JSON.stringify(E)});S.obstacles=[];return S};
const sh=(S,p)=>S.ships.find(s=>s.owner===p);const rect=(x,y,w,h,type)=>({type:type||'asteroid',poly:[[x-w/2,y-h/2],[x+w/2,y-h/2],[x+w/2,y+h/2],[x-w/2,y+h/2]],x,y});
const place=(S,a,b,dx,dy,ha,hb)=>{a.x=600;a.y=600;a.a=ha||0;b.x=600+dx;b.y=600+dy;b.a=hb||0;S.sqs.forEach(q=>{q.x=-999;q.y=-999;q.destroyed=true})};
const sqs=(S,p)=>S.sqs.filter(q=>q.owner===p);`;
const T=(n,body)=>[n,new Function('return (()=>{'+prelude+body+'})()')];
const ok=(c)=>c;
run([
T('LOS: no puede atravesar otra zona del defensor',`const S=setup();const a=sh(S,0),b=sh(S,1);place(S,a,b,0,-300,0,0);const m1=A.measure(S,a,'front',b,'rear'),m2=A.measure(S,a,'front',b,'front');return {rear:m1.ok,front:m2.ok,why:m2.reason,pass:m1.ok===true&&m2.ok===false}`),
T('LOS: zonas laterales del defensor desde el frente',`const S=setup();const a=sh(S,0),b=sh(S,1);place(S,a,b,0,-300,0,0);return ['left','right'].map(z=>{const m=A.measure(S,a,'front',b,z);return [z,m.ok,m.reason]})`),
T('Campo de polvo bloquea LOS de nave',`const S=setup();const a=sh(S,0),b=sh(S,1);place(S,a,b,0,-300,0,0);S.obstacles=[rect(600,450,80,20,'dust')];const m=A.measure(S,a,'front',b,'rear');return {ok:m.ok,why:m.reason,pass:m.ok===false}`),
T('Asteroide obstruye',`const S=setup();const a=sh(S,0),b=sh(S,1);place(S,a,b,0,-300,0,0);S.obstacles=[rect(600,450,80,20,'asteroid')];const m=A.measure(S,a,'front',b,'rear');return {ok:m.ok,obs:m.obstructed,pass:m.ok&&!!m.obstructed}`),
T('Sin obstaculo no obstruye',`const S=setup();const a=sh(S,0),b=sh(S,1);place(S,a,b,0,-300,0,0);const m=A.measure(S,a,'front',b,'rear');return {obs:m.obstructed,pass:!m.obstructed}`),
T('Obstruida quita 1 dado (el atacante elige)',`const S=setup();const a=sh(S,0),b=sh(S,1);place(S,a,b,0,-300,0,0);S.obstacles=[rect(600,450,80,20,'asteroid')];const lt=A.legalTargets(S,a,'front').find(t=>t.o===b&&t.zone==='rear');const n0=lt.pool.length;const at=A.startAttack(S,a,'front',lt);return {n0,n1:at.dice.length,obs:at.obstructed,pass:at.dice.length===n0-1&&at.obstructed}`),
T('Distancia fuera de rango extremo',`const S=setup();const a=sh(S,0),b=sh(S,1);place(S,a,b,0,-900,0,0);const lt=A.legalTargets(S,a,'front').filter(t=>t.o===b);return {n:lt.length,pass:lt.length===0}`),
T('Cada zona solo una vez / max 2 ataques',`const S=setup();const a=sh(S,0),b=sh(S,1);place(S,a,b,0,-300,0,0);const lt=A.legalTargets(S,a,'front').find(t=>t.o===b);A.startAttack(S,a,'front',lt);S.atk=null;const again=A.legalTargets(S,a,'front').length;return {again,pass:again===0}`),
]);
