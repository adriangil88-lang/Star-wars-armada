const {run}=require('./lib.js');
const T=(n,body)=>[n,new Function('return (async()=>{'+body+'})()')];
const pre=`const A=Armada;const F0=Object.values(FLEETS).find(f=>f.faction==='rebel'),F1=Object.values(FLEETS).find(f=>f.faction==='empire');
 const S=mk(F0,F1,{ai:'medium'});UI.S=S;UI.paused=false;const sleep=ms=>new Promise(r=>setTimeout(r,ms));
 dials(S);let n=0;while(n++<600&&!(S.phase==='ship'&&S.turn===0&&!S.act)){if(S.ask){A.answer(S,S.ask.opts[0].id);continue}UIdebug.tick();await sleep(2)}`;
run([
T('lado en el motor',`const A=Armada;const s={x:400,y:700,a:0,key:'cr90a',speed:1,shields:{},dmg:[],up:[],cu:{}};const L=A.poseAfter(s,2,[1,0],-1),R=A.poseAfter(s,2,[1,0],1);return {d:Math.hypot(L.x-R.x,L.y-R.y)>5,sides:A.legalSides(s,2,[1,0])}`),
T('panel y ejecución humana',pre+`const s=S.ships.find(x=>x.owner===0&&!x.destroyed);const r0=A.activate(S,s.id);UI.sel=s.id;S.act.step='move';UI.man={speed:s.speed,clicks:[],navDial:false,navTok:false,boost:null};
 const yl=A.yawList(s,s.speed,null);const i=yl.findIndex(y=>y>0);if(i<0)return {skip:'sin guiñada'};UI.man.clicks[i]=1;UI.dirty=true;UIdebug.render();await sleep(50);
 const has=document.body.innerHTML.includes('data-act="manSide"');const hasNote=document.body.innerHTML.includes('solaparía la herramienta');
 const x0=s.x,y0=s.y;UIdebug.act('manSide',{dataset:{v:'-1'}});UIdebug.act('manGo',{dataset:{}});await sleep(30);return {has,hasNote,moved:Math.hypot(s.x-x0,s.y-y0)>1,side:S.lastMove&&S.lastMove.side,r0:r0.ok}`),
]);
