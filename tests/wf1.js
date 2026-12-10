/* Clone Cmdr. Wolffe: concesión de ASSAULT y gasto de dado (impacto / precisión) para dar ficha de asalto */
const {run}=require('./lib.js');
const R={name:'R',faction:'republic',ships:['accl'],squads:['republicv19axe','republicdeltaahsoka','republicarcoddball'],upg:[['clonecmdrwolffe']]};
const E={name:'E',faction:'empire',ships:['isd2'],squads:['tie']};
const prelude=`const setup=()=>{const S=mk(${JSON.stringify(R)},${JSON.stringify(E)});dials(S);return S};const A=Armada;
 const prep=S=>{const s=S.ships.find(x=>x.owner===0),t=S.ships.find(x=>x.owner===1);S.sqs.forEach(q=>{if(q.owner===1)q.destroyed=true});
  const ax=S.sqs.find(x=>x.key==='republicv19axe'),ah=S.sqs.find(x=>x.key==='republicdeltaahsoka');[ax,ah].forEach((q,i)=>{q.destroyed=false;q.reserve=false;q.x=s.x+50+i*20;q.y=s.y+30});
  S.phase='ship';S.turn=0;S.act={ship:s.id,step:'squadron'};S.cmdSq={ship:s.id,left:3,acted:[],cur:null};return {s,t,ax,ah}};`;
const T=(n,body)=>[n,new Function('return (()=>{'+prelude+body+'})()')];
run([
T('wolffe_concede_assault_sin_adept',`const S=setup();const {s,t,ax,ah}=prep(S);const r=A.sqActivateCmd(S,ax.id);const ask=S.ask&&S.ask.kind;if(ask==='wolffeYes')A.answer(S,'yes');
 const u=s.up&&s.up.find(x=>x.id==='clonecmdrwolffe');return {r:r.ok,ask,assault:!!ax.assault,exhausted:!!(u&&u.ex)}`),
T('wolffe_no_concede_a_adept',`const S=setup();const {s,t,ax,ah}=prep(S);const r=A.sqActivateCmd(S,ah.id);const ask=S.ask&&S.ask.kind;return {r:r.ok,ask,assault:!!ah.assault}`),
T('assault_gasta_impacto',`const S=setup();const {s,t,ax}=prep(S);const r=A.sqActivateCmd(S,ax.id);if(S.ask&&S.ask.kind==='wolffeYes')A.answer(S,'yes');
 const atk={dice:[{c:'b',f:'H'},{c:'b',f:'A'},{c:'b',f:'B'}]};S.atk=atk;A.cmdAtk(S,ax,{o:t},atk);const ask=S.ask&&S.ask.kind;const opts=S.ask?S.ask.opts.map(o=>o.id):[];
 const only=opts.filter(o=>o!=='none').every(o=>o.startsWith('0:'));if(ask==='assault')A.answer(S,opts[0]);
 return {ask,onlyHit:only,dice:atk.dice.length,raid:JSON.stringify(t.raid||t.raids||Object.keys(t).filter(k=>/raid/i.test(k)).map(k=>[k,t[k]]))}`),
T('assault_impreso_con_wolffe_admite_precision',`const S=setup();const {s,t,ax}=prep(S);SQUADS.republicv19axe.kw.assault=1;const r=A.sqActivateCmd(S,ax.id);if(S.ask&&S.ask.kind==='wolffeYes')A.answer(S,'yes');
 const acc=!!ax.wolffeAcc;const atk={dice:[{c:'b',f:'A'},{c:'b',f:'B'}]};A.cmdAtk(S,ax,{o:t},atk);const opts=S.ask?S.ask.opts.map(o=>o.id):[];delete SQUADS.republicv19axe.kw.assault;
 return {acc,ask:S.ask&&S.ask.kind,opts}`),
T('assault_impreso_sin_wolffe_no_admite_precision',`const S=setup();const {s,t,ax}=prep(S);SQUADS.republicv19axe.kw.assault=1;S.cmdSq.wolffeAsk=1;const r=A.sqActivateCmd(S,ax.id);
 const atk={dice:[{c:'b',f:'A'},{c:'b',f:'B'}]};A.cmdAtk(S,ax,{o:t},atk);const ask=S.ask&&S.ask.kind;delete SQUADS.republicv19axe.kw.assault;return {acc:!!ax.wolffeAcc,ask}`),
]);
