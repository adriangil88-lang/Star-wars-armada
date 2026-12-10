const {run}=require('./lib.js');
const R={name:'R',faction:'rebel',ships:['mc80'],squads:['xwing']};
const E={name:'E',faction:'empire',ships:['isd2'],squads:['tie']};
const prelude=`const A=Armada;const setup=()=>{const S=mk(${JSON.stringify(R)},${JSON.stringify(E)});S.obstacles=[];S.cmdr=[null,null];S.sqs.forEach(q=>{q.x=-999;q.y=-999;q.destroyed=true});
 S.phase='ship';S.turn=0;S.first=0;S.ask=null;const a=S.ships.find(s=>s.owner===0),b=S.ships.find(s=>s.owner===1);a.x=600;a.y=600;a.a=0;a.speed=2;b.x=900;b.y=100;b.a=0;S.dials=null;a.dials=['nav','nav','nav'];return [S,a,b]};
const rect=(x,y,w,h,type)=>({type,poly:[[x-w/2,y-h/2],[x+w/2,y-h/2],[x+w/2,y+h/2],[x-w/2,y+h/2]],x,y});
const move=(S,a,sp)=>{A.activate(S,a.id);let g=0;while(S.ask&&g++<5)A.answer(S,S.ask.opts[0].id);return A.maneuver(S,{speed:sp,clicks:[0,0,0,0].slice(0,sp)})};`;
const T=(n,body)=>[n,new Function('return (()=>{'+prelude+body+'})()')];
run([
T('asteroides: carta boca arriba al solapar',`const [S,a,b]=setup();S.obstacles=[rect(600,520,100,100,'asteroid')];const r=move(S,a,2);return {r,dmg:a.dmg.map(c=>!!c.up),pass:a.dmg.length>=1&&a.dmg[0].up===true}`),
T('escombros: 2 de daño',`const [S,a,b]=setup();S.obstacles=[rect(600,520,100,100,'debris')];const sh0=Object.values(a.shields).reduce((x,y)=>x+y,0);let g=0;const r0=move(S,a,2);const r=r0;g=0;while(S.ask&&g++<5)A.answer(S,S.ask.opts[0].id);const sh1=Object.values(a.shields).reduce((x,y)=>x+y,0);return {r,lost:sh0-sh1+a.dmg.length,pass:sh0-sh1+a.dmg.length===2}`),
T('solapar nave: velocidad reducida y 1 carta bocabajo a cada nave',`const [S,a,b]=setup();b.x=600;b.y=455;b.a=0;const r=move(S,a,2);return {r,da:a.dmg.map(c=>!!c.up),db:b.dmg.map(c=>!!c.up),pass:a.dmg.length===1&&b.dmg.length===1&&!a.dmg[0].up&&!b.dmg[0].up&&r.speed<2}`),
T('salir del tablero: destruida',`const [S,a,b]=setup();a.x=600;a.y=40;a.a=0;const r=move(S,a,2);return {r,dest:a.destroyed,pass:a.destroyed===true}`),
T('escuadrón solapado se recoloca tocando',`const [S,a,b]=setup();const q=S.sqs.find(x=>x.owner===1);q.destroyed=false;q.x=600;q.y=490;const r=move(S,a,2);return {r,ov:A.basePoly&&satOverlap(A.basePoly(a),A.sqPoly(q)),pass:!satOverlap(A.basePoly(a),A.sqPoly(q))}`),
T('maniobra: velocidad no permitida rechazada',`const [S,a,b]=setup();A.activate(S,a.id);const r=A.maneuver(S,{speed:4,clicks:[0,0,0,0]});return {r,pass:!!r.err}`),
T('no se mueve dos veces',`const [S,a,b]=setup();const r1=move(S,a,1);const r2=A.maneuver(S,{speed:1,clicks:[0]});return {r1:!!r1.ok,r2,pass:!!r2.err}`),
]);
