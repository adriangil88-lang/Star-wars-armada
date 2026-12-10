/* v232: batería especial e ignition [cercano] nativos (RRG: Ignition [Range] Keyword, Special Battery Armament and Firing Arc, Targeting Tokens).
   Onager-class: arco especial = franja central hacia proa; al final de la activación el jugador puede colocar la ficha de objetivo en el arco y a alcance cercano;
   al inicio del paso de ataque de su siguiente activación el primer ataque debe ser de ignición (si es posible); los dados salen de la batería especial según
   el alcance medido desde la ficha hasta el token del defensor. La ficha se retira al terminar el paso de ataque o tras el ataque de ignición. */
(function(G){
const Ar=G.Armada;if(!Ar||!Ar.promptH||Ar._onager)return;Ar._onager=1;
const MM=G.MM,V=G.V,H=Ar.promptH;
const SB=s=>{const d=G.SHIPS[s.key];return d&&d.sb};
const HW=0.2; /* semiancho de la franja (fracción del ancho de la peana), medido sobre la carta */
const strip=s=>{const d=G.shipDims(Ar.def(s));const hw=d.w*HW;return [G.loc(s,-hw,0),G.loc(s,hw,0),G.loc(s,hw,2400),G.loc(s,-hw,2400)]};
const inStrip=(s,p)=>{const d=G.shipDims(Ar.def(s));const F=G.fwd(s.a),R=G.rgt(s.a);const dx=p[0]-s.x,dy=p[1]-s.y;return dx*F[0]+dy*F[1]>=0&&Math.abs(dx*R[0]+dy*R[1])<=d.w*HW+0.01};
const gatherSB=(sb,band)=>{const p=[];if(band>3)return p;for(let i=0;i<(sb.r||0);i++)p.push('r');if(band<=2)for(let i=0;i<(sb.b||0);i++)p.push('b');if(band<=1)for(let i=0;i<(sb.k||0);i++)p.push('k');return p};
Ar.ignTargets=function(S,att){const sb=SB(att),tok=att.ignTok;if(!sb||!tok||!inStrip(att,tok))return [];const out=[],sp=strip(att);
  for(const t of S.ships){if(t.destroyed||t.owner===att.owner)continue;const bp=Ar.basePoly(t);if(G.polyDist(sp,bp)>0)continue;
    const cp=G.closestOnPoly(tok,bp),dist=V.dist(tok,cp),band=G.rangeBand(dist);const pool=gatherSB(sb,band);if(!pool.length)continue;
    for(const tz of G.zn(G.SHIPS[t.key])){const m=Ar.measure(S,att,'front',t,tz);if(!m.ok)continue;out.push({o:t,zone:tz,m:Object.assign({},m,{band,dist}),pool:pool.slice(),ign:true})}}
  return out};
const lt=Ar.legalTargets;
Ar.legalTargets=function(S,att,zone,viaCmd){
  if(att&&att.ignTok&&Ar.isShip(att)&&S.act&&S.act.ship===att.id&&S.act.step==='attack'&&att.shipAtks===0){
    const ig=Ar.ignTargets(S,att);
    if(ig.length)return zone==='front'?ig:[]; /* el primer ataque debe ser de ignición */}
  return lt.call(this,S,att,zone,viaCmd)};
const sa=Ar.startAttack;
Ar.startAttack=function(S,att,zone,t,viaCmd){const r=sa.call(this,S,att,zone,t,viaCmd);
  if(t&&t.ign&&Ar.isShip(att)){att.ignTok=null;Ar.ev(S,'attack',`${Ar.def(att).name}: ataque de ignición (batería especial)`,{who:att.owner})}return r};
const clear=s=>{if(s&&s.ignTok){s.ignTok=null}};
const sk=Ar.skipAttacks;Ar.skipAttacks=function(S){if(S.act){const s=Ar.byId(S,S.act.ship);if(s&&s.ignTok&&s.shipAtks===0&&Ar.ignTargets(S,s).length&&S.act.step==='attack')return {err:'RRG Ignición: el primer ataque de esta activación debe ser un ataque de ignición'};clear(s)}return sk.call(this,S)};
const ea=Ar.endActivation;
Ar.endActivation=function(S){const s=S.act&&Ar.byId(S,S.act.ship);if(s&&SB(s)&&!s.destroyed&&!S.cmdSq&&!S.act.rep){clear(s);const r=ea.call(this,S);if(r&&r.ok)place(S,s);return r}return ea.call(this,S)};
const OPTS=[['n','Cerca de la proa'],['m','A media distancia cercana'],['f','Al límite del alcance cercano']],FR={n:0.3,m:0.65,f:0.97};
const pos=(s,k)=>{const d=G.shipDims(Ar.def(s));return G.loc(s,0,d.l/2+MM.RANGE[0]*FR[k])};
function place(S,s){Ar.decide(S,{p:s.owner,kind:'ignPlace',title:`${Ar.def(s).name}: Ignición [cercano] — ¿colocas la ficha de objetivo en el arco especial?`,data:{ship:s.id},
  opts:OPTS.map(([id,l])=>({id,label:l})).concat([{id:'none',label:'No colocar'}]),noSkip:false})}
H.ignPlace={apply(S,q,sel){const s=Ar.byId(S,q.data.ship);if(!s||s.destroyed)return;const k=sel[0];if(!k||k==='none')return;s.ignTok=pos(s,k);
  Ar.ev(S,'attack',`${Ar.def(s).name} coloca su ficha de objetivo en el arco especial (ignición)`,{who:s.owner})},
 ai(S,q){return ['f']}};
})(typeof globalThis!=='undefined'?globalThis:window);
