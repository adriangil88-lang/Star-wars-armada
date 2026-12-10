const {chromium}=require('playwright');
exports.run=async(tests)=>{const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message+' @ '+String(e.stack||'').split('\n').slice(1,4).join('|')));
await p.goto('http://localhost:8769/index.html');await p.waitForTimeout(1500);
await p.evaluate(()=>{
 window.mk=function(f0,f1,o){o=o||{};FLEETS.a0=f0;FLEETS.a1=f1;UIdebug.newGame(Object.assign({f0:'a0',f1:'a1',n0:'A',n1:'B',ai:null,seed:5,manual:false,objOn:false,table:'wide',initPick:0},o));const S=UI.S;UI.paused=true;
  let g=0;while(g++<400&&S.phase!=='command'&&S.phase!=='over'){const A=Armada;if(S.ask){A.answer(S,S.ask.opts[0].id);continue}
   if(S.phase==='obs'){A.obsAuto(S,S.turn);continue}if(S.phase==='deploy'){A.deployAuto(S,S.turn);continue}if(S.phase==='objective'){break}break}
  return S};
 window.dials=function(S,map){const A=Armada;for(const p of [0,1]){const m={};S.ships.filter(s=>s.owner===p&&!s.destroyed).forEach(s=>{m[s.id]=(map&&map[s.id])||Array(A.def(s).cmd||1).fill('nav')});const r=A.setDials(S,p,m);if(r&&r.err)throw new Error('setDials '+r.err)}};
});
const res=[];for(const [name,fn] of tests){try{const r=await p.evaluate(fn);res.push([name,r])}catch(e){res.push([name,'EXC '+e.message.slice(0,200)])}}
for(const [n,r] of res)console.log((r===true||r&&r.ok===true?'PASS ':'INFO ')+n+' → '+(typeof r==='object'?JSON.stringify(r):r));
console.log('pageerrors',errs);await b.close()}
