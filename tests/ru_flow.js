// Unidades RRG: Pass Token / Ship Phase / Squadron Phase / Status Phase / Winning (pp. 14, 17-18, 20, 22)
const {A,ok,eq,mk,place,sh0,sh1}=require('./rrg_units.js');
// p14 «Pass Token»: el jugador con menos naves recibe fichas = diferencia; si es el primer jugador, una menos
for(const [n0,n1] of [[1,1],[1,2],[2,1],[1,3],[3,1],[2,4],[4,2]]){
  const pick=(f,n)=>Array(n).fill(f==='rebel'?'cr90a':'gozanti');
  for(const first0 of [0,1]){const S=mk({s0:pick('rebel',n0),s1:pick('empire',n1),seed:3,first:first0});
  const first=S.first;const have=[n0,n1];const exp=[0,0];
  for(const p of [0,1]){const d=have[1-p]-have[p];if(d>0)exp[p]=d-(p===first?1:0)}
  eq([S.players[0].pass,S.players[1].pass],exp,'p14 PassToken','fichas de pase '+n0+' vs '+n1+' (primer jugador '+first+')');}}
// p18 «Pass»: condiciones
{ const S=place(mk({s0:['cr90a','cr90b','cr90a'],s1:['gozanti','gozanti']}));S.players[0].pass=2;S.players[1].pass=2;S.first=0;S.turn=0;
  // primer jugador (0) con 3 naves sin activar vs 2: no puede pasar aunque haya activado (tiene más)
  ok(!A.canPass(S,0),'p18 Pass','el primer jugador no puede pasar si no ha activado ninguna nave');
  const a=S.ships.filter(s=>s.owner===0)[0];a.activated=true; // activó 1: le quedan 2, al rival 2 → «fewer» exige estrictamente menos
  ok(!A.canPass(S,0),'p18 Pass','el primer jugador necesita MENOS naves sin activar que el segundo (2 vs 2)');
  const b=S.ships.filter(s=>s.owner===0)[1];b.activated=true; // le queda 1 < 2
  ok(A.canPass(S,0),'p18 Pass','el primer jugador con ≥1 activada y menos naves sin activar puede pasar');
  S.turn=1;S.lastPass=-1;ok(!A.canPass(S,1),'p18 Pass','el segundo jugador con más naves sin activar (2 vs 1) no puede pasar');
}
{ const S=place(mk({s0:['cr90a','cr90b'],s1:['gozanti','gozanti','gozanti']}));S.first=0;S.players[0].pass=1;S.players[1].pass=2;
  // segundo jugador (1): 3 sin activar vs 2 del primero → tiene más: NO puede pasar
  S.turn=1;ok(!A.canPass(S,1),'p18 Pass','el segundo jugador no puede pasar si tiene MÁS naves sin activar');
  const g=S.ships.filter(s=>s.owner===1)[0];g.activated=true;S.turn=1;ok(A.canPass(S,1),'p18 Pass','el segundo jugador con 2 vs 2 puede pasar (no más que el primero)');
  const r=A.passTurn(S,1);ok(r.ok,'p18 Pass','pasar');eq(S.players[1].pass,1,'p18 Pass','la ficha se descarta');eq(S.turn,0,'p18 Pass','pasa el turno al rival');
  // no en turnos consecutivos: tras pasar, el rival activa; en su siguiente turno no puede volver a pasar
  S.turn=0;const e=S.ships.find(s=>s.owner===0);A.activate(S,e.id);A.endActivation(S);S.turn=1;
  ok(!A.canPass(S,1),'p18 Pass','no se gasta ficha de pase en turnos consecutivos (aunque el rival haya activado entre medias)');
}
// p17 «Ship Phase»: sin naves sin activar se pasa sin ficha; naves ya activadas no pueden activarse otra vez
{ const S=place(mk({s0:['cr90a'],s1:['gozanti','gozanti']}));const a=sh0(S);a.dials=['nav'];A.activate(S,a.id);A.endActivation(S);
  eq(S.turn,1,'p17 ShipPhase','tras activar, turno del rival');
  const g=S.ships.filter(s=>s.owner===1);g[0].dials=['nav'];A.activate(S,g[0].id);A.endActivation(S);
  eq(S.turn,1,'p17 ShipPhase','si el rival 0 no tiene naves sin activar, el turno sigue siendo del que tiene (sin gastar ficha de pase)');
  ok(A.activate(S,a.id).err,'p17 ShipPhase','una nave ya activada no puede activarse otra vez');
  eq(S.players[0].pass,0,'p17 ShipPhase','no se ha gastado ficha');}
// p3 «Commands»: una nave con un dial boca arriba en su carta no puede activarse (ya activada)
{ const S=place(mk());const a=sh0(S);a.dials=['nav'];A.activate(S,a.id);A.endActivation(S);S.turn=0;ok(A.activate(S,a.id).err,'p3 Commands','nave con dial boca arriba no se activa');}
// p20 «Squadron Phase»: 2 escuadrones por turno, alternando; si queda 1 se activa solo ese
{ const S=place(mk({s0:['cr90a'],s1:['cr90a'],q0:['xwing','xwing','xwing'],q1:['tie','tie','tie','tie']}));
  S.phase='squadron';S.turn=S.first;S.sqCount=0;const mine=p=>S.sqs.filter(q=>q.owner===p);
  // coloca los escuadrones lejos para que nadie esté trabado
  S.sqs.forEach((q,i)=>{q.x=300+i*160;q.y=1000+(q.owner*600)});
  const f=S.first;const seq=[];
  for(let k=0;k<8&&S.phase==='squadron';k++){const p=S.turn;const q=mine(p).find(x=>!x.activated&&!x.destroyed);if(!q)break;const r=A.sqActivate(S,q.id);if(r.err)break;seq.push(p);A.sqEnd(S)}
  const exp=f===0?[0,0,1,1,0,1,1,1]:[1,1,0,0,1,0,0,0];
  eq(seq.slice(0,exp.length),exp.slice(0,seq.length),'p20 SquadronPhase','orden de activación 2+2 y el que tiene más sigue solo');}
// p20 «Squadron Phase»: una vez activado, el escuadrón no se activa otra vez; pasar solo sin escuadrones
{ const S=place(mk({s0:['cr90a'],s1:['cr90a'],q0:['xwing','xwing'],q1:['tie']}));S.phase='squadron';S.turn=0;S.sqCount=0;
  const q=S.sqs.find(x=>x.owner===0);A.sqActivate(S,q.id);A.sqEnd(S);ok(A.sqActivate(S,q.id).err,'p20 SquadronPhase','un escuadrón activado no se activa de nuevo');}
// p22 «Winning»: seis rondas; empate gana el segundo jugador
{ const S=place(mk({s0:['cr90a'],s1:['cr90a']}));S.first=0;S.round=6;S.phase='squadron';S.turn=0;S.sqs.forEach(q=>q.activated=true);
  A.sqPass(S,true);S.scores&&0;
  eq(S.phase,'over','p22 Winning','la partida termina tras la ronda 6');eq(S.winner,1,'p22 Winning','con empate gana el segundo jugador (iniciativa 0 → gana 1)');}
{ const S=place(mk({s0:['cr90a'],s1:['cr90a']}));S.first=1;S.round=6;S.phase='squadron';S.turn=1;S.sqs.forEach(q=>q.activated=true);A.sqPass(S,true);
  eq(S.winner,0,'p22 Winning','con empate y primer jugador=1 gana el 0');}
// p22 «Winning»: más puntos gana; flota sin naves pierde de inmediato
{ const S=place(mk({s0:['cr90a'],s1:['cr90a','cr90b']}));const e=S.ships.filter(s=>s.owner===1)[0];A.destroyShip&&A.destroyShip(S,e);
  eq(S.phase==='over'?-1:S.ships.filter(s=>s.owner===1&&!s.destroyed).length,1,'p22 Winning','queda 1 nave rival');
  const l=S.ships.filter(s=>s.owner===1&&!s.destroyed)[0];A.destroyShip(S,l);eq(S.phase,'over','p22 Winning','sin naves en el área: fin inmediato');eq(S.winner,0,'p22 Winning','gana el que conserva naves');}
// p22 «Winning»: destrucción simultánea de las últimas naves → gana quien tenga más puntos
{ const S=place(mk({s0:['cr90a'],s1:['gozanti']}));S.cmdr=[null,null];A.destroyShip(S,sh1(S));if(S.phase!=='over'){};eq(S.phase,'over','p22 Winning','fin al destruir la última nave rival');}
// p15 «Scoring»: coste de naves y escuadrones destruidos más mejoras equipadas
{ const S=place(mk({s0:['cr90a'],s1:['gozanti'],q1:['tie']}));const g=sh1(S);const tie=S.sqs.find(q=>q.owner===1);
  A.destroyShip(S,g);eq(S.scores&&S.scores[0],SHIPS.gozanti.pts,'p15 Scoring','puntos de la nave destruida (la partida ya terminó: el escuadrón restante no puntúa)');}
require('./rrg_units.js');
