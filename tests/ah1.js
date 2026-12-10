const {run}=require('./lib.js');
const R={name:'R',faction:'republic',ships:['venI'],upg:[['ahsokatano']],squads:['v19','v19','republicv19kickback']};
const E={name:'E',faction:'separatist',ships:['venI'],squads:['vulture']};
const prelude=`const setup=(f0,f1)=>{const S=mk(f0,f1);dials(S);return S};const shipOf=(S,p)=>S.ships.find(s=>s.owner===p);`;
const T=(n,body)=>[n,new Function('return (()=>{'+prelude+body+'})()')];
run([
T('ahsoka snipe',`const S=setup(${JSON.stringify(R)},${JSON.stringify(E)});const A=Armada;const sh=shipOf(S,0);const qs=S.sqs.filter(x=>x.owner===0);
 const q=qs[0],k=qs.find(x=>x.key==='republicv19kickback');S.dials=null;sh.dials=['sq','nav','nav'];S.phase='ship';S.turn=0;S.first=0;
 A.activate(S,sh.id);const r0=A.cmdSquadron(S,true,false);const r1=A.sqActivateCmd(S,q.id);const a=q.snipeAdd;A.sqEnd(S);const after=q.snipeAdd;
 const r2=A.sqActivateCmd(S,k.id);const u=k.snipeAdd;A.sqEnd(S);
 return {r0:r0&&r0.ok,r1:r1&&r1.ok,a,after,uniqueNoSnipe:u||0,err:[r0,r1,r2].map(x=>x&&x.err)}`),
]);
