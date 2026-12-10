/* v235: Moralo Eval (YV-666). «Cuando una ficha de objetivo a distancia 1–2 y que no esté sobre un obstáculo se mueve o se retira del área de juego,
   puedes moverte hasta distancia 1 y atacar como si te hubieras activado.» Se detectan los cambios de S.obj.tokens tras cada acción del motor.
   El jugador elige si lo hace, dónde se mueve y a quién ataca (la IA elige la mejor combinación). No cuenta como activación. */
(function(G){
const A=G.Armada;if(!A||!A.promptH||A._moralo)return;A._moralo=1;const M=G.MM,H=A.promptH;
const KEY='empireyv666moralo';
const onObs=(S,x,y)=>(S.obstacles||[]).some(o=>o.poly&&G.polyDist(o.poly,G.circlePoly(x,y,0.5))<=0.01);
const dsq=(q,x,y)=>G.polyDist(G.circlePoly(q.x,q.y,M.SQ_R),G.circlePoly(x,y,0.5));
const snap=S=>((S.obj&&S.obj.tokens)||[]).map(t=>({ref:t,x:t.x,y:t.y}));
const ARW=['→','↘','↓','↙','←','↖','↑','↗'];
const spotsOf=(S,q)=>{const out=[{x:q.x,y:q.y,l:'No moverse'}];
  for(const f of [1/3,2/3,1])for(let k=0;k<8;k++){const an=k*Math.PI/4,x=q.x+Math.cos(an)*M.DIST[0]*f,y=q.y+Math.sin(an)*M.DIST[0]*f;
    if(x<M.SQ_R||y<M.SQ_R||x>M.W-M.SQ_R||y>M.H-M.SQ_R)continue;if(A.sqBlocked(S,q,x,y))continue;
    out.push({x:Math.round(x*10)/10,y:Math.round(y*10)/10,l:`${ARW[k]} ${Math.round(f*100)}% de distancia 1`})}
  return out};
const targetsAt=(S,q,x,y)=>{const o={x:q.x,y:q.y};q.x=x;q.y=y;let t=[];try{t=A.legalTargets(S,q,null,true)}finally{q.x=o.x;q.y=o.y}return t};
const val=t=>t.pool.reduce((s,c)=>s+A.dieEV(c,A.isShip(t.o)),0);
const bestPlan=(S,q)=>{let best=null;for(const sp of spotsOf(S,q))for(const t of targetsAt(S,q,sp.x,sp.y)){const v=val(t)+(A.isShip(t.o)?0:0.01);if(!best||v>best.v)best={sp,id:t.o.id,v}}return best};
const doAttack=(S,q,tid)=>{const t=A.legalTargets(S,q,null,true).find(z=>z.o.id===tid);if(!t)return;A.ev(S,'obj',`${A.sdef(q).name}: ataca como si se hubiera activado (Moralo Eval)`,{who:q.owner});A.startAttack(S,q,null,t,true)};
const run=(S,d)=>{const q=A.byId(S,d.id);if(!q||q.destroyed||q.reserve)return;
  if(S.atk){(S.moPend=S.moPend||[]).push(d);return}
  if(d.sp){const sp=d.sp;if(sp.x!==q.x||sp.y!==q.y){const from={x:q.x,y:q.y};q.x=sp.x;q.y=sp.y;A.ev(S,'move',`${A.sdef(q).name} se mueve (Moralo Eval)`,{who:q.owner,id:q.id,from,to:{x:q.x,y:q.y}})}}
  if(d.tid!=null){doAttack(S,q,d.tid);return}
  const ts=A.legalTargets(S,q,null,true);if(!ts.length)return;
  A.decide(S,{p:q.owner,kind:'moraloTgt',title:`${A.sdef(q).name}: Moralo Eval — elige el objetivo del ataque`,data:{id:q.id},opts:ts.map(t=>({id:String(t.o.id),label:(A.isShip(t.o)?A.def(t.o).name:A.sdef(t.o).name)+' ('+t.pool.join('')+')'}))})};
H.moraloYes={apply(S,q,sel){if(!sel.length||sel[0]!=='yes')return;const sq=A.byId(S,q.data.id);if(!sq||sq.destroyed||sq.reserve)return;
    if(!A.isHuman(S,q.p)){const b=bestPlan(S,sq);if(b)run(S,{id:sq.id,sp:b.sp,tid:b.id});return}
    const sp=spotsOf(S,sq);A.decide(S,{p:q.p,kind:'moraloMove',title:`${A.sdef(sq).name}: Moralo Eval — muévete hasta distancia 1 (o no te muevas)`,data:{id:sq.id,sp},noSkip:true,opts:sp.map((s,i)=>({id:String(i),label:s.l}))})},
  ai(S,q){const sq=A.byId(S,q.data.id);return sq&&bestPlan(S,sq)?['yes']:['no']}};
H.moraloMove={apply(S,q,sel){const s=q.data.sp[+sel[0]||0];run(S,{id:q.data.id,sp:s})},ai(S,q){return ['0']}};
H.moraloTgt={apply(S,q,sel){if(!sel.length)return;run(S,{id:q.data.id,tid:+sel[0]})},ai(S,q){const sq=A.byId(S,q.data.id);const ts=A.legalTargets(S,sq,null,true).sort((a,b)=>val(b)-val(a));return ts.length?[String(ts[0].o.id)]:[]}};
const check=S=>{if(!S||!S.obj||!Array.isArray(S.obj.tokens)){return}
  const prev=S._moTok,cur=S.obj.tokens;S._moTok=snap(S);if(!prev)return;
  const ev=[];for(const p of prev){const now=cur.indexOf(p.ref)>=0?p.ref:null;
    if(!now)ev.push({x:p.x,y:p.y,rm:1});else if(Math.hypot(now.x-p.x,now.y-p.y)>0.5)ev.push({x:p.x,y:p.y,nx:now.x,ny:now.y})}
  if(!ev.length)return;
  for(const q of S.sqs){if(q.key!==KEY||q.destroyed||q.reserve)continue;
    for(const e of ev){const ok=(!onObs(S,e.x,e.y)&&dsq(q,e.x,e.y)<=M.DIST[1])||(e.nx!=null&&!onObs(S,e.nx,e.ny)&&dsq(q,e.nx,e.ny)<=M.DIST[1]);
      if(!ok)continue;A.decide(S,{p:q.owner,kind:'moraloYes',title:`Moralo Eval: una ficha de objetivo a distancia 1–2 se ${e.rm?'ha retirado':'ha movido'} — ¿moverte hasta distancia 1 y atacar?`,data:{id:q.id},opts:[{id:'yes',label:'Sí'},{id:'no',label:'No'}]});break}}};
for(const fn of ['activate','maneuver','endActivation','sqActivate','sqActivateCmd','sqMove','sqEnd','sqPass','answer','aiAnswer','atkAction','skipAttacks','passTurn','cmdSquadron','endCmdSq','sqPhaseEnd','endAttackStep','repair','repairSpend','deployShip','deploySq','dialToToken','setDials','finishDamage'])
  if(typeof A[fn]==='function'){const f0=A[fn];A[fn]=function(S,...a){if(S&&S.sqs&&S.obj&&!S._moTok)S._moTok=snap(S);const r=f0.call(this,S,...a);try{if(S&&S.sqs){check(S);if(S.moPend&&S.moPend.length&&!S.atk&&!S.ask)run(S,S.moPend.shift())}}catch(e){}return r}}
const aa=A.afterAttack;A.afterAttack=function(S,att){const r=aa?aa.apply(this,arguments):undefined;
  if(S&&S.moPend&&S.moPend.length&&!S.atk){run(S,S.moPend.shift())}return r};
G.SQUADS[KEY]&&(G.SQUADS[KEY].impl=true);
})(globalThis);
