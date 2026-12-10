/* v190: objetivos con purrgil según el RRG 1.5 (errata de Hyperspace Migration, movimiento de purrgil de Marked for Destruction y Abandoned Mining Facility). */
(function(G){
const A=G.Armada,MM=G.MM,OBJ=G.OBJ;if(!A||!OBJ||!A.PL)return;const defs=OBJ.defs,H=A.promptH;
const vt=(S,p,n,why)=>{S.obj.vt[p]+=n||1;A.ev(S,'obj',`${S.players[p].name} gana ${n||1} ficha de victoria (${why})`,{who:p})};
const nm=s=>A.def(s).name+' #'+s.id;
/* ---------- Hyperspace Migration (errata) ----------
   Ronda 1 y 3, inicio de la Fase de Naves: el segundo jugador coloca 1 purrgil FUERA del área de juego a distancia 1 de 1 ficha de objetivo (la misma ficha las dos rondas).
   Al moverse, un purrgil debe moverse hacia la ficha del borde de 3' opuesto (distancia 1–2); al tocarla, se retira.
   Fin de ronda: cada nave con ficha la retira y su dueño gana 1 VT; sin ficha y a distancia 1 de un purrgil, recibe 1 ficha. Después los jugadores mueven cada purrgil. */
{const d=defs.hyperspace_migration;
 d.setup=function(S){S.obj.otk={};S.obj.pur=0;S.obj.purTok=null};
 d.afterDeploy=function(){};
 const spawn=S=>{const o=S.obj,p=1-S.first;A.PL.queue(S,[{kind:'opl',p,type:'purrgil',tok:o.purTok}],false);A.PL.drain(S)};
 d.cmdEnd=function(S){if(S.round!==1&&S.round!==3)return;const o=S.obj,p=1-S.first;
  if(o.purTok==null){if(A.isHuman(S,p)){A.decide(S,{p,kind:'hmPur',noSkip:true,title:'Hyperspace Migration: elige la ficha de objetivo junto a la que aparecerán los purrgil (la misma las rondas 1 y 3)',data:{},opts:[{id:'0',label:'Ficha del borde izquierdo'},{id:'1',label:'Ficha del borde derecho'}]});return}
   o.purTok=0}
  spawn(S)};
 H.hmPur={apply(S,q,sel){S.obj.purTok=+sel[0]||0;A.ev(S,'obj','Hyperspace Migration: los purrgil aparecerán junto a la ficha elegida',{who:q.p});spawn(S)},ai(S,q){return ['0']}};
 A.PLAFTER.hm=function(S,t,ob){const o=S.obj,g=o.tokens[1-o.purTok];if(g&&G.polyDist(ob.poly,G.circlePoly(g.x,g.y,0.5))<=1){const i=S.obstacles.indexOf(ob);if(i>=0)S.obstacles.splice(i,1);A.ev(S,'obj','Un purrgil toca la ficha de objetivo y se retira',{})}};
 d.endRound=function(S){const o=S.obj,pur=()=>S.obstacles.filter(z=>z.type==='purrgil');
  for(const s of S.ships){if(s.destroyed)continue;if(o.otk[s.id]){delete o.otk[s.id];vt(S,s.owner,1,'ficha de migración')}
   else if(pur().some(z=>G.polyDist(A.basePoly(s),z.poly)<=MM.DIST[0]))o.otk[s.id]=1}
  if(o.purTok==null||!pur().length)return;const g=o.tokens[1-o.purTok];if(!g)return;
  A.PL.pgRound(S,{toward:{x:g.x,y:g.y},min:1,after:'hm'})}}
/* ---------- Marked for Destruction: tras mover un purrgil, si queda a distancia 1 de una nave con ficha, quien lo movió puede descartarla: la nave sufre 1 daño bocabajo y el dueño de la flota contraria gana 1 VT ---------- */
{const d=defs.marked_for_destruction;
 d.endRound=function(S){A.PL.pgRound(S,{goal:'mfd',after:'mfd'})};
 A.PLGOAL.mfd=function(S,t,o){const tg=S.ships.find(s=>!s.destroyed&&s.owner!==t.p&&S.obj.otk&&S.obj.otk[s.id]);return tg?{x:tg.x,y:tg.y}:null};
 A.PLAFTER.mfd=function(S,t,o){const hit=S.ships.find(s=>!s.destroyed&&S.obj.otk&&S.obj.otk[s.id]&&G.polyDist(A.basePoly(s),o.poly)<=MM.DIST[0]);if(!hit)return;
  A.decide(S,{p:t.p,kind:'mfdHit',noSkip:true,title:`Marked for Destruction: el purrgil queda a distancia 1 de ${nm(hit)} (con ficha). ¿Descartas la ficha? (sufre 1 daño bocabajo y ${S.players[1-hit.owner].name} gana 1 ficha de victoria)`,data:{sid:hit.id},opts:[{id:'y',label:'Sí, descartar la ficha'},{id:'n',label:'No'}]})};
 H.mfdHit={apply(S,q,sel){if(sel[0]!=='y')return;const s=A.byId(S,q.data.sid);if(!s||s.destroyed||!S.obj.otk[s.id])return;delete S.obj.otk[s.id];A.dealCard(S,s,false);vt(S,1-s.owner,1,'un purrgil alcanza a una nave marcada');if(s.dmg.length>=s.hmax)A.destroyShip(S,s)},
  ai(S,q){const s=A.byId(S,q.data.sid);return [s&&s.owner!==q.p?'y':'n']}}}
/* ---------- Abandoned Mining Facility: movimiento de purrgil al final de cada ronda (RRG, Obstáculos) ---------- */
{const d=defs.abandoned_mining_facility,prev=d.endRound;d.endRound=function(S){if(prev)prev.apply(this,arguments);A.PL.pgRound(S,{})}}

/* ---------- Most Wanted (carta + errata RRG) ----------
   Preparación (DESPUÉS de desplegar las flotillas): el segundo jugador elige 1 nave propia y 1 del primer jugador como naves objetivo.
   Regla especial: al atacar a una nave objetivo, el atacante PUEDE añadir 1 dado de un color que ya esté en su reserva (elige el jugador). */
{const d=defs.most_wanted;const R=A;
 d.setup=function(S){S.obj.objShips=[]};
 const aiPick=S=>{const sec=1-S.first,live=p=>S.ships.filter(s=>s.owner===p&&!s.destroyed);
  const mine=live(sec).sort((a,b)=>A.def(a).pts-A.def(b).pts)[0],foe=live(S.first).sort((a,b)=>A.def(b).pts-A.def(a).pts)[0];
  S.obj.objShips=[mine,foe].filter(Boolean).map(s=>s.id);for(const id of S.obj.objShips)A.ev(S,'obj',`${A.def(A.byId(S,id)).name} es nave objetivo`,{who:A.byId(S,id).owner})};
 const prevAD=d.afterDeploy;d.afterDeploy=function(S){if(prevAD)prevAD.call(this,S);const sec=1-S.first;
  if(A.isHuman&&A.isHuman(S,sec))return; /* el segundo jugador humano elige mediante los prompts mwOwn/mwEnemy (audit2) */
  if(!(S.obj.objShips&&S.obj.objShips.length))aiPick(S)};
 d.poolMod=function(S,att,tgt,pool){if(!(S.obj.objShips||[]).includes(tgt.id))return;if(A.isHuman(S,att.owner))return; /* el humano decide tras la tirada (afterRoll) */
  let bc=null,bv=-1;for(const c of new Set(pool)){const v=A.dieEV(c,true);if(v>bv){bv=v;bc=c}}if(bc)pool.push(bc)};
 d.afterRoll=function(S,att,t,atk){if(!A.isShip(att)||!A.isShip(t.o)||!(S.obj.objShips||[]).includes(t.o.id)||!A.isHuman(S,att.owner))return;
  const cols=[...new Set(atk.dice.map(x=>x.c))];if(!cols.length)return;const N={r:'rojo',b:'azul',k:'negro'};
  A.decide(S,{p:att.owner,kind:'mwDie',title:'Most Wanted: atacas a una nave objetivo — puedes añadir 1 dado de un color que ya tengas en la reserva',data:{},noSkip:true,
   opts:cols.map(c=>({id:c,label:'Añadir 1 dado '+(N[c]||c)})).concat([{id:'none',label:'No añadir dado'}])})};
 H.mwDie={apply(S,q,sel){const a=S.atk;if(!a||!sel.length||sel[0]==='none')return;const c=sel[0];if(!a.dice.some(x=>x.c===c))return;
   a.dice.push(A.rollDie(S,c));A.ev(S,'obj','Most Wanted: se añade 1 dado '+c+' a la reserva de ataque',{who:q.p})},
  ai(S,q){return ['none']}};
}
})(typeof globalThis!=='undefined'?globalThis:window);
