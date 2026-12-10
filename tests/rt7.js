const {run}=require('./lib.js');
const R={name:'R',faction:'rebel',ships:['mc80'],squads:['xwing']};
const E={name:'E',faction:'empire',ships:['isd2'],squads:['tie']};
const prelude=`const A=Armada;const setup=()=>{const S=mk(${JSON.stringify(R)},${JSON.stringify(E)});S.obstacles=[];S.cmdr=[null,null];S.sqs.forEach(q=>{q.x=-999;q.y=-999;q.destroyed=true});
 S.phase='ship';S.turn=0;S.first=0;S.ask=null;const a=S.ships.find(s=>s.owner===0),b=S.ships.find(s=>s.owner===1);a.x=600;a.y=600;a.a=0;a.speed=2;b.x=1400;b.y=100;b.a=0;S.dials=null;a.dials=['nav','nav','nav'];return [S,a,b]};
const rect=(x,y,w,h,type)=>({type,poly:[[x-w/2,y-h/2],[x+w/2,y-h/2],[x+w/2,y+h/2],[x-w/2,y+h/2]],x,y,r:w/2});
const move=(S,a,sp)=>{A.activate(S,a.id);let g=0;while(S.ask&&g++<5)A.answer(S,S.ask.opts[0].id);const r=A.maneuver(S,{speed:sp,clicks:[0,0,0,0].slice(0,sp)});g=0;while(S.ask&&g++<5)A.answer(S,S.ask.opts[0].id);return r};
const total=(s)=>Object.values(s.shields).reduce((x,y)=>x+y,0);
const sqmove=(S,q,x,y)=>{S.phase='squadron';S.turn=q.owner;q.destroyed=false;q.activated=false;const r0=A.sqActivate(S,q.id);return [r0,A.sqMove(S,x,y)]};`;
const T=(n,body)=>[n,new Function('return (()=>{'+prelude+body+'})()')];
run([
T('purrgil: nave sufre daño = velocidad',`const [S,a,b]=setup();S.obstacles=[rect(600,520,120,120,'purrgil')];const t0=total(a)+a.dmg.length;move(S,a,2);const t1=total(a)+a.dmg.length;return {lost:t0-t1,pass:t0-t1===2}`),
T('exogorth: nave sufre 1 de daño',`const [S,a,b]=setup();S.obstacles=[rect(600,520,120,120,'exogorth')];const t0=total(a)+a.dmg.length;move(S,a,2);return {lost:t0-total(a)-a.dmg.length,pass:t0-total(a)-a.dmg.length===1}`),
T('estación: nave descarta 1 carta de daño',`const [S,a,b]=setup();A.dealCard(S,a,false);A.dealCard(S,a,false);S.obstacles=[rect(600,520,120,120,'station')];const n0=a.dmg.length;move(S,a,2);if(S.ask)A.answer(S,S.ask.opts[0].id);return {n0,n1:a.dmg.length,pass:a.dmg.length===n0-1}`),
T('asteroides: escuadrón no sufre',`const [S,a,b]=setup();const q=S.sqs.find(x=>x.owner===0);S.obstacles=[rect(700,600,200,200,'asteroid')];q.x=600;q.y=600;const r=sqmove(S,q,700,600);return {r,hull:q.hull,max:A.sdef(q).hull,pass:q.hull===A.sdef(q).hull}`),
T('purrgil: escuadrón sufre 1 de daño',`const [S,a,b]=setup();const q=S.sqs.find(x=>x.owner===0);S.obstacles=[rect(700,600,200,200,'purrgil')];q.x=600;q.y=600;const r=sqmove(S,q,700,600);return {r,hull:q.hull,max:A.sdef(q).hull,pass:q.hull===A.sdef(q).hull-1}`),
T('estación: escuadrón recupera 1 de casco',`const [S,a,b]=setup();const q=S.sqs.find(x=>x.owner===0);q.hull=2;S.obstacles=[rect(700,600,200,200,'station')];q.x=600;q.y=600;const r=sqmove(S,q,700,600);return {hull:q.hull,pass:q.hull===3}`),
T('polvo: escuadrón atacando a través = obstruido',`const [S,a,b]=setup();const x=S.sqs.find(q=>q.owner===0),t=S.sqs.find(q=>q.owner===1);x.destroyed=false;t.destroyed=false;x.x=600;x.y=600;t.x=600;t.y=600-(2*MM.SQ_R+MM.DIST[0]-10);S.obstacles=[rect(600,600-(MM.SQ_R+MM.DIST[0]/2),40,10,'dust')];const lt=A.legalTargets(S,x,null).find(z=>z.o===t);return {found:!!lt,obs:lt&&lt.m.obstructed,pass:!!lt&&!!lt.m.obstructed}`),
T('Sobrepasar varios obstáculos: ambos efectos',`const [S,a,b]=setup();S.obstacles=[rect(600,520,120,120,'asteroid'),rect(600,520,120,120,'exogorth')];const t0=total(a);move(S,a,2);const l=t0-total(a)+a.dmg.length;return {lost:l,pass:l===2}`),
]);
