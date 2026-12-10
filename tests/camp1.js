const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8769/index.html');await p.waitForTimeout(1500);
const out=await p.evaluate(()=>{const res=[];const rec=(n,ok,x)=>res.push((ok?'PASS ':'FAIL ')+n+' '+JSON.stringify(x));
 const A=Armada;
 FLEETS.camp_h={name:'H',faction:'rebel',ships:['mc80','nebesc'],squads:['xwing','xwing','awing'],upg:[[],[]]};
 FLEETS.camp_a={name:'A',faction:'empire',ships:['isd2','vic1'],squads:['tie','tie','tieint'],upg:[[],[]]};
 const camp={rit:1,loc:'x',bi:0,f:[0,0],fx:{},tk:[{destiny:0,spynet:0},{destiny:0,spynet:0}],nR:[2,2],nQ:[3,3],
  scar:[[1,0],[0,1]],sqScar:[[1,0,0],[0,0,1]],vet:[[0,1],[1,0]],sqVet:[[0,1,0],[0,0,0]],ab:[[],[]],flag:[0,0],xr:[0,0]};
 let err=null;try{UIdebug.newGame({f0:'camp_h',f1:'camp_a',ai:'easy',n0:'H',n1:'A',seed:11,table:'wide',initPick:0,manual:false,objOn:false,camp});}catch(e){err=e.message}
 if(err){rec('crear partida de campaña',false,err);return res}
 const S=UI.S;S.players[0].ai='easy';rec('crear partida de campaña',!!S&&!!S.camp,{phase:S.phase});
 const ships=S.ships;const h=ships.filter(s=>s.owner===0),a=ships.filter(s=>s.owner===1);
 // la IA (jugador 1) cicatriz → ficha descartada; el humano (0) quizá prompt
 const sc1=a[1].def.filter(t=>t.st==='gone').length;rec('nave IA cicatrizada empieza con 1 ficha de defensa descartada',sc1===1,{def:a[1].def.map(t=>t.st)});
 const sc0=h[0].def.filter(t=>t.st==='gone').length;rec('nave humana cicatrizada: ficha descartada o pregunta pendiente',sc0===1||(S.ask&&S.ask.kind==='scarTok'),{sc0,ask:S.ask&&S.ask.kind});
 const sq=S.sqs;const q0=sq.filter(q=>q.owner===0)[0],q1=sq.filter(q=>q.owner===1)[2];rec('escuadrón cicatrizado empieza con 1 de daño',q0.hull===A.sdef(q0).hull-1&&q1.hull===A.sdef(q1).hull-1,{q0:[q0.hull,A.sdef(q0).hull],q1:[q1.hull,A.sdef(q1).hull]});
 rec('veteranos marcados',h[1].vet===1&&a[0].vet===1&&!h[0].vet,{h1:h[1].vet,a0:a[0].vet});
 rec('escuadrón veterano marcado',sq.filter(q=>q.owner===0)[1].vet===1,{});
 // simular hasta el final con IA en ambos
 let steps=0;for(let t=0;t<4000&&S.phase!=='over';t++){try{if(S.ask){A.answer(S,S.ask.opts[0].id)}else UIdebug.tick()}catch(e){rec('EXC en juego',false,e.message);break}steps++}
 rec('la partida de campaña termina',S.phase==='over',{phase:S.phase,steps,round:S.round,scores:S.scores});
 return res});
for(const r of out)console.log(r.slice(0,300));console.log('pageerrors',errs);await b.close()})();
