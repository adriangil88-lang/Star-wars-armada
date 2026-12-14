// RRG p.6 «Effect Use and Timing»: mismo jugador → elige orden; ambos jugadores → primero el primer jugador
const {A,ok,eq,mk,place}=require('./rrg_units.js');
const H=A.promptH;const log=[];for(const k of ['tA','tB','tC'])H[k]={apply(S,q,sel){log.push(k+':'+sel[0])},ai(){return ['go']}};
const mkS=()=>{const S=place(mk({s0:['cr90a'],s1:['cr90a']}));S.players[0].ai=null;S.players[1].ai=null;S.ask=null;S.askQ=[];log.length=0;return S};
const dec=(S,p,k)=>A.decide(S,{p,kind:k,title:'Efecto '+k,opts:[{id:'go',label:'go'}],noSkip:true});
{ const S=mkS();S.tkN=(S.tkN|0)+1;dec(S,0,'tA');dec(S,0,'tB');dec(S,0,'tC');
  eq(S.ask.kind,'order','p6 Timing','tres efectos del mismo jugador y momento → pregunta el orden');eq(S.ask.opts.length,3,'p6 Timing','tres opciones');
  A.answer(S,'2');eq(S.ask.kind,'tC','p6 Timing','se resuelve primero el elegido');A.answer(S,'go');
  eq(S.ask.kind,'order','p6 Timing','vuelve a preguntar entre los dos restantes');A.answer(S,'1');eq(S.ask.kind,'tB','p6 Timing','segundo elegido');A.answer(S,'go');eq(S.ask.kind,'tA','p6 Timing','el último no pregunta');A.answer(S,'go');
  eq(log,['tC:go','tB:go','tA:go'],'p6 Timing','orden de resolución = orden elegido');ok(!S.ask,'p6 Timing','sin decisiones pendientes');}
// distinto momento: no pregunta
{ const S=mkS();S.tkN=1;dec(S,0,'tA');S.tkN=2;dec(S,0,'tB');eq(S.ask.kind,'tA','p6 Timing','momentos distintos: sin pregunta de orden');}
// dos jugadores: el primer jugador resuelve primero
{ const S=mkS();S.first=1;S.tkN=5;dec(S,0,'tA');dec(S,1,'tB');eq([S.ask.kind,S.ask.p],['tB',1],'p6 Timing','el primer jugador resuelve primero sus efectos');A.answer(S,'go');eq(S.ask.kind,'tA','p6 Timing','luego el otro jugador');}
// IA: sin popup (se resuelve en orden)
{ const S=mkS();S.players[0].ai='easy';S.tkN=9;dec(S,0,'tA');dec(S,0,'tB');ok(!S.ask,'p6 Timing','la IA resuelve sin popup');eq(log.length,2,'p6 Timing','ambos efectos de la IA se resuelven');}
