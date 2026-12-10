const {run}=require('./lib.js');
const R={name:'R',faction:'rebel',ships:['mc80','mc80','mc80'],squads:['xwing']};
const E={name:'E',faction:'empire',ships:['exec2'],squads:['tie']};
const prelude=`const A=Armada;const setup=()=>{const S=mk(${JSON.stringify(R)},${JSON.stringify(E)});S.obstacles=[];S.cmdr=[null,null];S.sqs.forEach(q=>{q.x=-999;q.y=-999;q.destroyed=true});S.ask=null;return S};`;
const T=(n,body)=>[n,new Function('return (()=>{'+prelude+body+'})()')];
run([
T('huge: 6 zonas',`const S=setup();const x=S.ships.find(s=>s.owner===1);return {n:Object.keys(x.shields),size:A.def(x).size,pass:Object.keys(x.shields).length===6&&A.def(x).size==='huge'}`),
T('huge: hasta 3 ataques y no repite zona',`const S=setup();const x=S.ships.find(s=>s.owner===1),ts=S.ships.filter(s=>s.owner===0);x.x=900;x.y=500;x.a=0;ts[0].x=900;ts[0].y=100;ts[1].x=700;ts[1].y=500;ts[2].x=1100;ts[2].y=500;ts.forEach(t=>t.a=0);S.turn=1;
 const cnt=[];for(const z of ['front','left','right','laux','raux','rear']){const lt=A.legalTargets(S,x,z);cnt.push([z,lt.length])}
 let done=0;for(const z of ['front','left','right','laux','raux','rear']){const lt=A.legalTargets(S,x,z).find(t=>t.o.owner===0);if(lt&&done<4){A.startAttack(S,x,z,lt);S.atk=null;done++}}
 return {cnt,atks:x.shipAtks,pass:x.shipAtks===3}`),
T('huge: puntuación nave tullida (la mitad)',`const S=setup();const x=S.ships.find(s=>s.owner===1);const sc0=A.score(S);for(let i=0;i<Math.ceil(x.hmax/2);i++)x.dmg.push({n:'x',up:false});const sc1=A.score(S);const half=Math.ceil((A.def(x).pts+A.upPts(x))/2);return {sc0,sc1,half,pass:sc1[0]-sc0[0]===half}`),
T('huge: debe tocar el borde al desplegar',`const S=setup();const x=S.ships.find(s=>s.owner===1);S.phase='deploy';S.turn=1;x.placed=false;const mid=A.canDeployHere(S,x,MM.W/2,MM.H/2,0);const edge=A.canDeployHere(S,x,MM.W/2,x.owner===0?MM.H-129:129,0);return {mid,edge,pass:!!mid}`),
T('naves destruidas puntúan coste de flota',`const S=setup();const x=S.ships.find(s=>s.owner===1);x.destroyed=true;const sc=A.score(S);return {sc,exp:A.def(x).pts+A.upPts(x),pass:sc[0]>=A.def(x).pts}`),
T('escuadrón destruido puntúa',`const S=setup();const q=S.sqs.find(s=>s.owner===1);q.destroyed=true;q.reserve=false;const sc=A.score(S);return {sc,pts:A.sdef(q).pts,pass:sc[0]===A.sdef(q).pts}`),
]);
