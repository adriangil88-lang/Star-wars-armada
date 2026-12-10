const {run}=require('./lib.js');
const R={name:'R',faction:'rebel',ships:['mc80'],squads:['rebelscurrgmalee','xwing']};
const E={name:'E',faction:'empire',ships:['isd2'],squads:['tie','tie','empireaggressorig88']};
const prelude=`const setup=()=>{const S=mk(${JSON.stringify(R)},${JSON.stringify(E)});dials(S);return S};const A=Armada;`;
const T=(n,body)=>[n,new Function('return (()=>{'+prelude+body+'})()')];
run([
T('malee',`const S=setup();const s=S.ships.find(x=>x.owner===0),t=S.ships.find(x=>x.owner===1),m=S.sqs.find(x=>x.key==='rebelscurrgmalee');
 m.destroyed=false;m.reserve=false;S.sqs.forEach(q=>{if(q.owner===1)q.destroyed=true});m.x=t.x+0;m.y=t.y+0;s.x=t.x+60;s.y=t.y;S.phase='ship';S.turn=0;S.act={ship:s.id,step:'attack'};
 S.atk={att:s.id,tgt:t.id,step:'mod',dice:[{c:'r',f:'B'},{c:'r',f:'B'},{c:'r',f:'H'}],band:2,tZone:'front',aZone:'front'};
 let ask=null,off=0;for(off=0;off<400&&!ask;off+=15){m.x=t.x;m.y=t.y-off;A.aceDecideAtk(S,s,{o:t},S.atk);ask=S.ask&&S.ask.kind;if(ask!=='aceMalee'){ask=null;S.ask=null}}
 const n0=S.atk.dice.length;if(S.ask&&S.ask.kind==='aceMalee')A.answer(S,S.ask.opts[0].id);
 return {ask,n0,n1:S.atk.dice.length,crit:S.atk.dice.some(d=>d.f==='C'),used:!!S.act.maleeUsed}`),
T('ig88',`const S=setup();const ig=S.sqs.find(x=>x.key==='empireaggressorig88');const fo=S.sqs.filter(x=>x.owner===0);return {kw:A.sdef(ig).kw}`),
]);
