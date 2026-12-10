const {run}=require('./lib.js');
const R={name:'R',faction:'republic',ships:['venI'],upg:[['clonecaptainzak','clonecmdrwolffe']],squads:['v19','v19','republicv19kickback']};
const E={name:'E',faction:'separatist',ships:['venI'],squads:['vulture']};
const prelude=`const setup=()=>{const S=mk(${JSON.stringify(R)},${JSON.stringify(E)});dials(S);return S};const shipOf=(S,p)=>S.ships.find(s=>s.owner===p);const A=Armada;`;
const T=(n,body)=>[n,new Function('return (()=>{'+prelude+body+'})()')];
const atk=`const S=setup();const s=shipOf(S,0);const sq=S.sqs.find(x=>x.owner===1);S.atk={att:s.id,tgt:TG,step:'mod',dice:[{c:'r',f:'H'},{c:'r',f:'B'}],band:2,tZone:'front',aZone:'left'};`;
run([
T('zak vs escuadrón',atk.replace('TG','sq.id')+`const m=A.cmdMods(S).map(x=>x.k);const r=A.cmdMod(S,{k:'u4:zak'});return {m,r,dice:S.atk.dice.length}`),
T('zak vs nave',atk.replace('TG','S.ships.find(x=>x.owner===1).id')+`const r=A.cmdMod(S,{k:'u4:zak'});return {r,dice:S.atk.dice.length}`),
T('zak salvo',atk.replace('TG','sq.id')+`S.atk.isSalvo=true;return {r:A.cmdMod(S,{k:'u4:zak'})}`),
T('zak frontal',atk.replace('TG','sq.id').replace("aZone:'left'","aZone:'front'")+`return {r:A.cmdMod(S,{k:'u4:zak'})}`),
T('wolffe',`const S=setup();const sh=shipOf(S,0);const qs=S.sqs.filter(x=>x.owner===0);S.dials=null;sh.dials=['sq','nav','nav'];S.phase='ship';S.turn=0;S.first=0;
 A.activate(S,sh.id);A.cmdSquadron(S,true,false);const r1=A.sqActivateCmd(S,qs[0].id);const ask=S.ask&&S.ask.kind;if(S.ask)A.answer(S,'yes');
 const w=qs[0].assault;const u=sh.up.find(x=>x.id==='clonecmdrwolffe');const ex=u&&u.ex;
 A.sqEnd(S);const r2=A.sqActivateCmd(S,qs[1].id);const w2=qs[1].assault;const w2b=qs[1].assault;A.sqEnd(S);const r3=A.sqActivateCmd(S,qs[2].id);
 return {ok:r1&&r1.ok,ask,w,ex,ask2:S.ask&&S.ask.kind,w2,kb:qs[2].assault,kbAcc:qs[2].wolffeAcc,err:[r1,r2,r3].map(x=>x&&x.err)}`),
]);
