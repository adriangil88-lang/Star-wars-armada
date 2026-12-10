const {run}=require('./lib.js');
const T=(n,body)=>[n,new Function('return (()=>{'+body+'})()')];
const pre=`const A=Armada;const F=[{name:'R',faction:'rebel',ships:['mc80'],upg:[[]],squads:['rebelxwingluke']},{name:'E',faction:'empire',ships:['isd1'],upg:[[]],squads:['empireyv666moralo']}];
 const S=mk(F[0],F[1],{ai:null});const ans=()=>{let g=0;while(g++<40&&S.ask)A.answer(S,S.ask.opts[0].id)};ans();dials(S);ans();
 const mo=S.sqs.find(q=>q.key==='empireyv666moralo'),lk=S.sqs.find(q=>q.owner===0);
 mo.reserve=false;lk.reserve=false;mo.destroyed=false;lk.destroyed=false;S.obstacles=[];mo.x=300;mo.y=300;lk.x=300+60;lk.y=300;S.obj={id:'t',tokens:[{x:330,y:350}]};
 A.skipAttacks(S);`;
run([
T('retirar ficha',pre+`S.obj.tokens.length=0;A.skipAttacks(S);return {ask:S.ask&&S.ask.kind}`),
T('flujo humano',pre+`S.obj.tokens.length=0;A.skipAttacks(S);const k=[];let g=0;while(S.ask&&g++<6){k.push(S.ask.kind);A.answer(S,S.ask.kind==='moraloYes'?'yes':S.ask.opts[0].id)}
 return {k,atk:!!S.atk,att:S.atk&&S.atk.att===mo.id,tgt:S.atk&&S.atk.tgt===lk.id}`),
T('ia',pre+`S.players[1].ai='normal';S.obj.tokens.length=0;A.skipAttacks(S);const k=[];let g=0;while(S.ask&&g++<6){k.push(S.ask.kind);const r=A.aiAnswer(S);if(r===false)break}return {k,atk:!!S.atk,ask:S.ask&&S.ask.kind}`),
T('mover ficha',pre+`S.obj.tokens[0].x+=50;A.skipAttacks(S);return {ask:S.ask&&S.ask.kind}`),
T('lejos',pre+`S.obj.tokens[0].x=800;S.obj.tokens[0].y=800;S._moTok=null;A.skipAttacks(S);S.obj.tokens.length=0;A.skipAttacks(S);return {ask:S.ask&&S.ask.kind}`),
T('sobre obstaculo',pre+`S.obstacles=[{poly:[[320,340],[340,340],[340,360],[320,360]]}];S.obj.tokens.length=0;A.skipAttacks(S);return {ask:S.ask&&S.ask.kind}`),
]);
