/* Panel de decisiones: sistema genérico de preguntas al jugador (humano) con respuesta automática para la IA.
   A.prompt(S,{p,kind,title,sub,opts:[{id,label}],multi:{min,max},data})  -> pone la pregunta en cola (S.ask / S.askQ)
   A.promptH[kind]={apply(S,q,sel[]), ai(S,q)->sel[]}   (sel = ids elegidos; [] = omitir)
   Si el jugador es la IA se responde de inmediato con ai(); si no, el panel (ui.js: openAsk) muestra las opciones. */
(function(G){
const A=()=>G.Armada;
const H={};
function isAI(S,p){return !!(S.players[p]&&S.players[p].ai)}
/* RRG p.6 «Effect Use and Timing»: si dos o más efectos de un mismo jugador tienen el mismo momento, ese jugador los resuelve en el orden que quiera;
   si ambos jugadores tienen efectos con el mismo momento, el primer jugador resuelve primero los suyos.
   «Mismo momento» = decisiones creadas en el mismo paso del motor (q.tk). Con varias de un jugador humano se pregunta el orden. */
function human(S,p){return !isAI(S,p)}
function group(S){const h=S.ask;if(!h||h.kind==='order'||h.ordered||!H[h.kind]||h.tk==null||!human(S,h.p))return;
  const q=S.askQ||[];const sib=q.filter(x=>x.tk===h.tk&&x.p===h.p&&x.kind!=='order'&&H[x.kind]&&!x.ordered);if(!sib.length)return;
  S.askQ=q.filter(x=>!sib.includes(x));const grp=[h,...sib];
  S.ask={kind:'order',p:h.p,tk:h.tk,ordered:true,noSkip:true,id:(S.nextPromptId=(S.nextPromptId||0)+1),title:'Varios efectos con el mismo momento (RRG p.6): elige cuál resuelves primero',data:{grp},opts:grp.map((x,i)=>({id:String(i),label:x.title}))}}
function push(S,q){S.askQ=S.askQ||[];q.tk=S.tkN|0;
  if(!S.ask){S.ask=q;return}
  if(S.ask.kind==='order'&&S.ask.tk===q.tk&&S.ask.p===q.p&&H[q.kind]){S.ask.data.grp.push(q);S.ask.opts.push({id:String(S.ask.data.grp.length-1),label:q.title});return}
  /* primer jugador primero: sus efectos del mismo momento pasan delante de los del otro jugador */
  if(S.ask.tk===q.tk&&S.ask.kind!=='order'&&S.first!=null&&q.p===S.first&&S.ask.p!==S.first&&!S.ask.ordered){S.askQ.unshift(S.ask);S.ask=q;group(S);return}
  S.askQ.push(q);group(S)}
function prompt(S,q){
  q.opts=(q.opts||[]).slice();q.id=(S.nextPromptId=(S.nextPromptId||0)+1);
  if(!q.multi&&!q.noSkip&&!q.opts.some(o=>o.id==='none'))q.opts.push({id:'none',label:'No usar'});
  push(S,q);return q}
function resolve(S,q,sel){const h=H[q.kind];if(h&&h.apply)h.apply(S,q,sel.filter(x=>x!=='none'))}
function install(){const Ar=A();if(Ar._prompts)return;Ar._prompts=1;Ar.promptH=H;Ar.prompt=prompt;
  H.order={apply(S,q,sel){const g=q.data.grp,i=+sel[0]||0,ch=g[i];if(!ch)return;ch.ordered=true;S.askQ=[ch,...g.filter((_,k)=>k!==i),...(S.askQ||[])]},ai(S,q){return ['0']}};
  const na0=Ar.nextAsk;Ar.nextAsk=function(S){na0.call(this,S);group(S)};
  const ans=Ar.answer,aia=Ar.aiAnswer;
  Ar.answer=function(S,id){S.tkN=(S.tkN|0)+1;const q=S.ask;if(!q||!H[q.kind])return ans.call(this,S,id);
    const sel=String(id==null?'':id).split(',').filter(x=>x!==''&&!(q.multi&&x==='none'));const ok=new Set(q.opts.map(o=>o.id));
    if(!sel.length&&!(q.multi&&!q.multi.min))return {err:'respuesta no válida'};
    if(sel.some(x=>!ok.has(x)))return {err:'respuesta no válida'};
    if(q.multi){if(sel.length>(q.multi.max||sel.length)||sel.length<(q.multi.min||0))return {err:'número de opciones no válido'}}
    S.ask=null;resolve(S,q,sel);if(!S.ask)Ar.nextAsk(S);return {ok:1}};
  Ar.aiAnswer=function(S){const q=S.ask;if(!q||!H[q.kind])return aia.call(this,S);let r=H[q.kind].ai?H[q.kind].ai(S,q):'none';if(Ar.dpAnswer)r=Ar.dpAnswer(S,q,r);const okIds=new Set(q.opts.map(o=>o.id));if(Array.isArray(r)){r=r.filter(x=>okIds.has(x));if(q.multi&&r.length<(q.multi.min||0))for(const o of q.opts){if(r.length>=q.multi.min)break;if(!r.includes(o.id))r.push(o.id)}}else if(r!=null&&!okIds.has(r))r='none';return Array.isArray(r)?(r.length?r.join(','):'none'):(r==null?'none':r)};
  // mientras haya una decisión pendiente no se puede avanzar la partida
  for(const f of ['atkAction','sqMove','sqEnd','sqPass','sqActivate','sqActivateCmd','passTurn','maneuver','repair','cmdSquadron','startAttackPhase','dialToToken']){const o=Ar[f];if(typeof o!=='function')continue;
    Ar[f]=function(S,...a){if(S&&S.ask)return {err:'hay una decisión pendiente'};if(S)S.tkN=(S.tkN|0)+1;return o.call(this,S,...a)}}
  for(const f of ['endActivation','activate','startAttack','skipAttacks','setDials','nextDial']){const o=Ar[f];if(typeof o!=='function')continue;Ar[f]=function(S,...a){if(S)S.tkN=(S.tkN|0)+1;return o.apply(this,[S,...a])}}
  // pregunta a una persona, o respuesta inmediata si juega la IA. Devuelve true si se ha creado una pregunta humana.
  Ar.decide=function(S,q){if(isAI(S,q.p)){const h=H[q.kind];let sel=h&&h.ai?h.ai(S,q):[];if(Ar.dpAnswer)sel=Ar.dpAnswer(S,q,sel);resolve(S,q,Array.isArray(sel)?sel:(sel&&sel!=='none'?[sel]:[]));return false}
    prompt(S,q);return true};
  Ar.isHuman=(S,p)=>!isAI(S,p);
  /* RRG "Damage": si no se especifica zona, el dueño de la nave elige la zona que sufre TODO el daño (también escombros, purrgil, exogorth...).
     Humano: pregunta (si las zonas no son equivalentes); IA: la zona con más escudos. */
  const zones=s=>Object.keys(s.shields).filter(z=>s.shields[z]!==undefined);
  const bestZone=s=>zones(s).slice().sort((a,b)=>s.shields[b]-s.shields[a])[0];
  Ar.zoneDamage=function(S,s,n,why){if(!n||s.destroyed)return;const zs=zones(s);const vals=new Set(zs.map(z=>s.shields[z]));
    if(!Ar.isHuman(S,s.owner)||vals.size<2)return Ar.dmgZoneApply(S,s,bestZone(s),n,why);
    Ar.decide(S,{p:s.owner,kind:'zoneDmg',title:`${Ar.def(s).name}: ${n} de daño (${why||''}). Elige la zona que lo sufre`,data:{ship:s.id,n,why:why||''},opts:zs.map(z=>({id:z,label:`${z} (escudos ${s.shields[z]})`})),noSkip:true})};
  Ar.dmgZoneApply=function(S,s,z,n,why){if(!s||s.destroyed)return;Ar.ev(S,'damage',`${Ar.def(s).name} sufre ${n} de daño en ${z}${why?' ('+why+')':''}`,{who:s.owner});Ar.damageShipZone(S,s,z,n)};
  H.initiative={apply(S,q,sel){const c=S.initChooser;const f=sel[0]==='opp'?1-c:c;Ar.ev(S,'sys',`${S.players[c].name} elige iniciativa: ${S.players[f].name} es el primer jugador`);Ar.initCont(S,f)},ai(S,q){return ['me']}};
  /* RRG Solapar: posiciones legales (tocando la nave) entre las que el jugador que no la mueve coloca cada escuadrón */
  Ar.sqSpots=function(S,q,ship){const poly=Ar.basePoly(ship),d=G.shipDims(Ar.def(ship));const c=[ship.x,ship.y];const Rm=Math.hypot(d.w,d.l)/2+G.MM.SQ_R+10;
    const dseg=(pt,a,b)=>{const vx=b[0]-a[0],vy=b[1]-a[1];let t=((pt[0]-a[0])*vx+(pt[1]-a[1])*vy)/(vx*vx+vy*vy||1);t=Math.max(0,Math.min(1,t));return Math.hypot(pt[0]-a[0]-t*vx,pt[1]-a[1]-t*vy)};
    const dpoly=pt=>{let m=1e9;for(let i=0;i<poly.length;i++)m=Math.min(m,dseg(pt,poly[i],poly[(i+1)%poly.length]));return m};
    const out=[];for(let i=0;i<120;i++){const ang=i/120*6.2832,ux=Math.cos(ang),uy=Math.sin(ang);
      for(let r=Rm;r>0;r-=1.5){const pt=[c[0]+ux*r,c[1]+uy*r];if(dpoly(pt)>G.MM.SQ_R+1.0)continue;
        if(pt[0]<G.MM.SQ_R||pt[1]<G.MM.SQ_R||pt[0]>G.MM.W-G.MM.SQ_R||pt[1]>G.MM.H-G.MM.SQ_R)break;
        if(Ar.sqBlocked(S,q,pt[0],pt[1],ship))break;out.push({x:pt[0],y:pt[1],ang});break}}
    const keep=[];for(const o of out)if(keep.every(k=>Math.hypot(k.x-o.x,k.y-o.y)>=G.MM.SQ_R*1.6))keep.push(o);return keep};
  const SEC=['proa','proa-estribor','estribor','popa-estribor','popa','popa-babor','babor','proa-babor'];
  Ar.sqPlaceAsk=function(S,ship){const id=(S.sqPend||[])[0];if(id==null)return;const q=Ar.byId(S,id);if(!q){S.sqPend.shift();return Ar.sqPlaceAsk(S,ship)}
    const spots=Ar.sqSpots(S,q,ship);if(!spots.length){S.sqPend.shift();Ar.destroySq(S,q);return Ar.sqPlaceAsk(S,ship)}
    const cnt={};const opts=spots.map((s,i)=>{let rel=Math.atan2(s.y-ship.y,s.x-ship.x)-(ship.a-Math.PI/2);rel=((rel%6.2832)+6.2832)%6.2832;const sec=SEC[Math.round(rel/(Math.PI/4))%8];cnt[sec]=(cnt[sec]||0)+1;return {id:'p'+i,label:`${sec} ${cnt[sec]}`,x:s.x,y:s.y}});
    S.sqSpotCache={ship:ship.id,q:q.id,spots:opts.map(o=>[o.x,o.y])};
    Ar.decide(S,{p:1-ship.owner,kind:'sqPlace',title:`Coloca ${Ar.sdef(q).name} tocando a ${Ar.def(ship).name} (quedan ${S.sqPend.length})`,data:{ship:ship.id,q:q.id},opts:opts.map(o=>({id:o.id,label:o.label})),noSkip:true})};
  H.sqPlace={apply(S,qq,sel){const ship=Ar.byId(S,qq.data.ship),q=Ar.byId(S,qq.data.q);const c=S.sqSpotCache&&S.sqSpotCache.spots[+String(sel[0]||'p0').slice(1)];
      if(q){if(c){q.x=c[0];q.y=c[1]}else Ar.relocateSq(S,q,ship)}
      S.sqPend=(S.sqPend||[]).filter(x=>x!==qq.data.q);S.sqSpotCache=null;if(S.sqPend.length)Ar.sqPlaceAsk(S,ship)},
    ai(S,qq){return ['p0']}};
  H.tokOver={apply(S,q,sel){const s=Ar.byId(S,q.data.ship);if(!s)return;const k=sel[0]||q.data.def;s.toks[k]=0;Ar.ev(S,'cmd',`${Ar.def(s).name} descarta su ficha de ${Ar.cmdName(k)}`,{who:s.owner})},ai(S,q){return [q.data.def]}};
  H.zoneDmg={apply(S,q,sel){const s=Ar.byId(S,q.data.ship);if(!s)return;Ar.dmgZoneApply(S,s,sel[0]||bestZone(s),q.data.n,q.data.why)},ai(S,q){return [bestZone(Ar.byId(S,q.data.ship))]}};
  /* Estación (obstáculo): la nave puede descartar una de sus cartas de daño (a elección); el escuadrón recupera 1 punto de casco. */
  Ar.stationDiscard=function(S,s){if(!s.dmg.length)return;
    if(!Ar.isHuman(S,s.owner)||s.dmg.length===1&&false){const i=Math.max(0,s.dmg.findIndex(c=>c.up));const c=s.dmg.splice(i,1)[0];S.discard.push({n:c.n,t:c.t});Ar.ev(S,'damage',`${Ar.def(s).name} descarta una carta de daño (estación)`,{who:s.owner});return}
    Ar.decide(S,{p:s.owner,kind:'stationDisc',title:`${Ar.def(s).name} solapa una estación: puedes descartar una carta de daño`,data:{ship:s.id},opts:s.dmg.map((c,i)=>({id:String(i),label:c.up?`Carta boca arriba: ${c.n}`:`Carta boca abajo #${i+1}`}))})};
  H.stationDisc={apply(S,q,sel){const s=Ar.byId(S,q.data.ship);if(!s||!sel.length)return;const c=s.dmg.splice(+sel[0],1)[0];if(!c)return;S.discard.push({n:c.n,t:c.t});Ar.ev(S,'damage',`${Ar.def(s).name} descarta una carta de daño (estación)`,{who:s.owner})},ai(S,q){const s=Ar.byId(S,q.data.ship);const i=Math.max(0,s.dmg.findIndex(c=>c.up));return [String(i)]}}}
G.PROMPTS={H,install};
install();
})(globalThis);
