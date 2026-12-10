const {run}=require('./lib.js');
const T=(n,body)=>[n,new Function('return (()=>{'+body+'})()')];
const pre=`const A=Armada;const F=[{name:'S',faction:'separatist',ships:['venI'],upg:[['tseriestacticaldroid']],squads:[]},{name:'R',faction:'republic',ships:['venI'],upg:[[]],squads:[]}];
 const S=mk(F[0],F[1],{ai:null});const ans=()=>{let g=0;while(g++<40&&S.ask)A.answer(S,S.ask.opts[0].id)};ans();dials(S);ans();
 const s=S.ships.find(x=>x.owner===0),t=S.ships.find(x=>x.owner===1);s.toks.con=1;s.rev=null;
 S.atk={att:s.id,tgt:t.id,step:'mod',dice:[{c:'r',f:'H'},{c:'r',f:'B'}],band:2,tZone:'front',aZone:'front'};`;
run([
T('ts con',pre+`const u=s.up.find(x=>x.id==='tseriestacticaldroid');const r=A.atkAction(S,{t:'conTokTS',color:'r'});return {r,dice:S.atk.dice.length,tok:s.toks.con,ex:u&&u.ex}`),
T('ts sin ficha',pre+`s.toks.con=0;return A.atkAction(S,{t:'conTokTS',color:'r'})`),
T('ts agotada',pre+`s.up.find(x=>x.id==='tseriestacticaldroid').ex=1;return A.atkAction(S,{t:'conTokTS',color:'r'})`),
]);
