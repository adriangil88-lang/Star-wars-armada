/* Política de decisiones aprendida por autojuego (v248).
   Todas las decisiones opcionales de la IA (respuestas a decisiones de cartas/objetivos/comandantes, uso de efectos opcionales, elección de objetivo…)
   pasan por aquí: puntuación = bonus de la heurística (prior) + valor aprendido DECV[tipo][opción] (+ ruido según nivel).
   DECV se entrena con tools/train_dec.js (bandido contextual con ventaja respecto a la media del tipo, resultado de la partida).
   Movimiento, ataque, dial, defensa y escuadrones siguen aprendidos por estrategias evolutivas (weights.js). */
(function(G){const A=G.Armada;if(!A||A._dpol)return;A._dpol=1;
const DV=()=>G.DECSET||{};
const kid=(id,i)=>typeof id==='string'&&!/\d/.test(id)?id:'#'+Math.min(i,5);
const PRIOR={easy:99,train:0.6,medium:0.6,hard:0.6};
/* elige entre ids de opciones; prior = ids que prefiere la heurística; devuelve el id elegido */
A.dpPick=function(S,p,kind,ids,prior){
  if(!ids.length)return null;if(ids.length===1)return ids[0];
  const lvl=(S.aiLv&&S.aiLv[p])||(S.players[p]&&S.players[p].ai)||'medium';const isA=!!((S.aiLv&&S.aiLv[p])||(S.players[p]&&S.players[p].ai));const tab=(G.AIPS&&G.AIPS[p]&&G.AIPS[p].nodec)?{}:(DV()[kind])||{};
  let ex=G.DEXP||0;const rec=G.DREC;
  let best=null,bs=-1e9,bi=0;
  if(ex&&S.rn()<ex){bi=Math.floor(S.rn()*ids.length)}
  else{const pb=PRIOR[lvl]!=null?PRIOR[lvl]:0.6;const nz=lvl==='easy'?1.5:lvl==='hard'?0.05:0.25;
    for(let i=0;i<ids.length;i++){const k=kid(ids[i],i);let sc=((prior||[]).includes(ids[i])?pb:0)+(lvl==='easy'?0:(tab[k]||0))+(S.rn()-0.5)*nz;if(sc>bs){bs=sc;bi=i}}}
  best=ids[bi];if(rec&&isA)rec.push([p,kind+'|'+kid(best,bi)]);return best};
/* decisiones sí/no de la IA: prob. aprendida frente a la heurística */
A.dpYes=function(S,p,kind,heurYes){return A.dpPick(S,p,kind,['y','n'],[heurYes?'y':'n'])==='y'};
/* elección de objetivo inicial */
A.dpObjective=function(S,p,opts){return A.dpPick(S,p,'objective',opts.slice(),[])};
/* respuesta a una decisión: sustituye a la heurística en las preguntas de selección única */
A.dpAnswer=function(S,q,heur){
  const p=q.p;if(!((S.aiLv&&S.aiLv[p])||(S.players[p]&&S.players[p].ai)))return heur;
  if(q.multi||!q.opts||q.opts.length<2)return heur;
  const h=Array.isArray(heur)?heur:(heur==null||heur==='none'?[]:[heur]);if(h.length>1)return heur;
  const ids=q.opts.map(o=>o.id);const pick=A.dpPick(S,p,q.kind,ids,h);
  return Array.isArray(heur)?[pick]:pick};
})(globalThis);
