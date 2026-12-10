const {run}=require('./lib.js');
const R={name:'R',faction:'rebel',ships:['mc80'],squads:['xwing','xwing']};
const E={name:'E',faction:'empire',ships:['isd2'],squads:['tie','tie']};
const prelude=`const A=Armada;const setup=()=>{const S=mk(${JSON.stringify(R)},${JSON.stringify(E)});S.obstacles=[];S.cmdr=[null,null];S.sqs.forEach(q=>{q.x=-999;q.y=-999;q.destroyed=true});return S};
const sh=(S,p)=>S.ships.find(s=>s.owner===p);
const prep=(S)=>{const a=sh(S,0),b=sh(S,1);a.x=600;a.y=600;a.a=0;b.x=600;b.y=300;b.a=0;return [a,b]};
const go=(S,a,b,faces,tz)=>{const lt=A.legalTargets(S,a,'front').find(t=>t.o===b&&t.zone===(tz||'rear'));const at=A.startAttack(S,a,'front',lt);at.dice=faces.map(f=>({c:'r',f}));return at};
const toDef=(S)=>A.atkAction(S,{t:'lock',tokens:[]});`;
const T=(n,body)=>[n,new Function('return (()=>{'+prelude+body+'})()')];
run([
T('daño: escudos primero',`const S=setup();const [a,b]=prep(S);const sh0=b.shields.rear;go(S,a,b,['H','H','C']);toDef(S);if(S.atk)A.atkAction(S,{t:'defDone'});return {sh0,sh1:b.shields.rear,cards:b.dmg.length,pass:b.shields.rear===Math.max(0,sh0-3)&&b.dmg.length===Math.max(0,3-sh0)}`),
T('crítico: 1ª carta boca arriba solo si critico',`const S=setup();const [a,b]=prep(S);b.shields.rear=0;go(S,a,b,['H','H','C']);toDef(S);if(S.atk)A.atkAction(S,{t:'defDone'});return {n:b.dmg.length,up:b.dmg.map(c=>!!c.up),pass:b.dmg.length===3&&b.dmg[0].up===true}`),
T('sin crítico: todas boca abajo',`const S=setup();const [a,b]=prep(S);b.shields.rear=0;go(S,a,b,['H','H','H']);toDef(S);if(S.atk)A.atkAction(S,{t:'defDone'});return {up:b.dmg.map(c=>!!c.up),pass:b.dmg.length===3&&b.dmg.every(c=>!c.up)}`),
T('parar: mitad redondeando hacia arriba',`const S=setup();const [a,b]=prep(S);b.shields.rear=0;const i=b.def.findIndex(t=>t.t==='brace');if(i<0)return 'sin brace';go(S,a,b,['H','H','H']);toDef(S);const r=A.atkAction(S,{t:'defSpend',tok:i});A.atkAction(S,{t:'defDone'});return {r,cards:b.dmg.length,st:b.def[i].st,pass:b.dmg.length===2&&b.def[i].st==='exh'}`),
T('dispersar: cancela todos los dados',`const S=setup();const [a,b]=prep(S);b.shields.rear=0;b.def.push({t:'scatter',st:'ready'});const i=b.def.length-1;go(S,a,b,['H','H','C']);toDef(S);A.atkAction(S,{t:'defSpend',tok:i});A.atkAction(S,{t:'defDone'});return {cards:b.dmg.length,pass:b.dmg.length===0}`),
T('contener: sin crítico estándar',`const S=setup();const [a,b]=prep(S);b.shields.rear=0;b.def.push({t:'contain',st:'ready'});const i=b.def.length-1;go(S,a,b,['H','H','C']);toDef(S);A.atkAction(S,{t:'defSpend',tok:i});A.atkAction(S,{t:'defDone'});return {up:b.dmg.map(c=>!!c.up),pass:b.dmg.length===3&&b.dmg.every(c=>!c.up)}`),
T('redirigir: daño a escudos de zona adyacente',`const S=setup();const [a,b]=prep(S);b.shields.rear=0;b.def.push({t:'redirect',st:'ready'});const i=b.def.length-1;const adj=Object.keys(b.shields).filter(z=>z!=='rear'&&z!=='front');const z=adj[0];const s0=b.shields[z];go(S,a,b,['H','H','H']);toDef(S);const r=A.atkAction(S,{t:'defSpend',tok:i,zone:z,amount:2});A.atkAction(S,{t:'defDone'});return {r,z,s0,s1:b.shields[z],cards:b.dmg.length,pass:b.shields[z]===s0-2&&b.dmg.length===1}`),
T('ficha agotada se descarta al volver a gastarla (una por tipo)',`const S=setup();const [a,b]=prep(S);const i=b.def.findIndex(t=>t.t==='brace');b.def[i].st='exh';go(S,a,b,['H']);toDef(S);const r=A.atkAction(S,{t:'defSpend',tok:i});return {r,st:b.def[i].st,pass:b.def[i].st==='gone'}`),
T('dos fichas del mismo tipo no',`const S=setup();const [a,b]=prep(S);b.def.push({t:'brace',st:'ready'});const i=b.def.findIndex(t=>t.t==='brace');go(S,a,b,['H','H']);toDef(S);const r1=A.atkAction(S,{t:'defSpend',tok:i});const r2=A.atkAction(S,{t:'defSpend',tok:b.def.length-1});return {r1:!!r1.ok,r2,pass:!!r1.ok&&!!r2.err}`),
T('precisión bloquea ficha',`const S=setup();const [a,b]=prep(S);const i=b.def.findIndex(t=>t.t==='brace');go(S,a,b,['A','H']);const r=A.atkAction(S,{t:'lock',tokens:[i]});const r2=A.atkAction(S,{t:'defSpend',tok:i});return {r2,pass:!!r2.err}`),
T('velocidad 0: no puede gastar fichas',`const S=setup();const [a,b]=prep(S);b.speed=0;go(S,a,b,['H']);toDef(S);return {av:A.defTokensAvail(S).length,pass:A.defTokensAvail(S).length===0}`),
T('nave destruida al llenar casco',`const S=setup();const [a,b]=prep(S);b.shields.rear=0;const hm=b.hmax;go(S,a,b,['H','H','H']);toDef(S);b.dmg=Array.from({length:hm-1},()=>({n:'x',up:false,name:'Blast Damage'}));A.atkAction(S,{t:'defDone'});return {hm,dest:b.destroyed,pass:b.destroyed===true}`),
]);
