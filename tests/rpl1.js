const {run}=require('./lib.js');
const T=(n,body)=>[n,new Function('return (async()=>{'+body+'})()')];
const pre=`const A=Armada;const F0=Object.values(FLEETS).find(f=>f.faction==='rebel'),F1=Object.values(FLEETS).find(f=>f.faction==='empire');
 const S=mk(F0,F1,{ai:'medium'});UI.S=S;UI.paused=false;const sleep=ms=>new Promise(r=>setTimeout(r,ms));
 const humanStep=()=>{const p=S.ask?S.ask.p:S.turn;if(S.phase==='command'&&!S.cmdDone[0]){dials(S);return true}return aiStep(S,0,'easy')};`;
run([
T('undo+azar',pre+`let log=[];dials(S);let n=0;while(n++<400&&!(S.phase==='ship'&&S.turn===0&&!S.act)){UIdebug.tick();await sleep(5)}
 const k0=RPL.stack.length;const snap0=A.snap(S);const id=A.unactivated(S,0)[0].id;A.activate(S,id);const k1=RPL.stack.length;
 RPL.undoTo(RPL.stack.length-1);const strip=x=>x.replace(/"__rng":-?\\d+/,'');const same=strip(A.snap(UI.S))===strip(snap0);return {ok:same&&k1===k0+1&&RPL.stack.length===k0,k0,k1,same}`),
T('azar bloquea',pre+`dials(S);let n=0;while(n++<400&&!(S.phase==='ship'&&S.turn===0&&!S.act)){UIdebug.tick();await sleep(5)}
 let g=0,got=false,maxLen=0,saw=false;while(g++<900&&!got){const a=S.ask?S.ask.p:S.atk?(A.byId(S,S.atk.step==='def'?S.atk.tgt:S.atk.att).owner):S.turn;if(a===0)humanStep();else{UIdebug.tick();await sleep(2)}maxLen=Math.max(maxLen,RPL.stack.length);if(S.atk)saw=true;if(saw&&RPL.blocked)got=true}
 return {ok:got&&RPL.stack.length===0&&RPL.blocked===true,got,len:RPL.stack.length,bl:RPL.blocked,maxLen}`),
T('repeticion',pre+`dials(S);let n=0;while(n++<2500&&!RPL.last){const a=S.ask?S.ask.p:S.atk?(A.byId(S,S.atk.step==='def'?S.atk.tgt:S.atk.att).owner):S.turn;if(a===0)humanStep();else UIdebug.tick();await sleep(2)}
 if(!RPL.last)return {ok:false,why:'sin grabación'};const real=UI.S;const fr=RPL.last.frames.length;RPL.play(1);const t0=Date.now();while(UI.replaying&&Date.now()-t0<60000)await sleep(100);
 return {ok:UI.S===real&&!UI.replaying&&fr>1,fr,ms:Date.now()-t0}`),
T('camara',pre+`dials(S);RPL.cam=true;const v0={...UI.v};let n=0,moved=false;while(n++<2500){const a=S.ask?S.ask.p:S.atk?(A.byId(S,S.atk.step==='def'?S.atk.tgt:S.atk.att).owner):S.turn;if(a===0)humanStep();else UIdebug.tick();await sleep(30);if(Math.abs(UI.v.cx-v0.cx)>5||Math.abs(UI.v.k-v0.k)>0.02){moved=true;break}}
 return {ok:moved,v0,v1:UI.v}`)
]);
