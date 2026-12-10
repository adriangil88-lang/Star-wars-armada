/* v217: ataques de objetivo como ATAQUES REALES (RRG): estación armada (Independent Station / Base Defense: Armed Station)
   y cañón de iones (Planetary Ion Cannon / Base Defense: Ion Cannon).
   El atacante es un "pseudo-atacante" (no está en S.ships): el defensor puede gastar fichas de defensa, los escudos absorben,
   las precisiones bloquean fichas y los críticos se resuelven como dice la carta. */
(function(G){
function install(){
  const A=G.Armada,M=G.MM,OBJ=G.OBJ;if(!A||!M||!OBJ||!A.promptH||A._oa)return;A._oa=1;
  const H=A.promptH,defs=OBJ.defs,ev=(S,k,t,o)=>A.ev(S,k,t,o),second=S=>1-S.first;
  const TOKN={evade:'Evadir',brace:'Prepararse',scatter:'Dispersar',redirect:'Redirigir',contain:'Contener',salvo:'Salva'};
  const PRIO=['evade','brace','scatter','redirect','contain','salvo'];
  const mkDef=name=>({name,faction:'none',size:'small',hull:99,eng:0,speed:{},pts:0,card:'',kw:{},def:[],zones:{front:{r:0,b:0,k:0,sh:0}},as:{},bat:{}});
  /* definiciones ocultas (no enumerables): no aparecen en listas de naves, aliados, constructor, etc. */
  Object.defineProperty(G.SHIPS,'__ion',{value:mkDef('Cañón de iones planetario'),enumerable:false});
  Object.defineProperty(G.SHIPS,'__station',{value:mkDef('Estación armada'),enumerable:false});
  const by0=A.byId;A.byId=(S,id)=>by0(S,id)||(S.pseudo&&S.pseudo.find(p=>p.id===id))||undefined;
  const mkPseudo=(S,kind,owner,x,y,extra)=>{S.pseudoN=(S.pseudoN||0)+1;
    const p=Object.assign({id:-1000-S.pseudoN,owner,key:kind==='ion'?'__ion':'__station',x,y,a:0,speed:0,shields:{},dmg:[],hmax:99,toks:{nav:0,sq:0,rep:0,con:0},dials:[],rev:null,
      activated:true,destroyed:false,flag:false,up:[],def:[],pseudo:1,kind,conUsed:false,shipAtks:0,zonesUsed:[]},extra||{});
    S.pseudo=[p];return p};  // solo se conserva el último (el anterior ya terminó)
  const cnt=(S,id)=>A.byId(S,id);
  const lockPick=(tgt,n)=>{if(!A.isShip(tgt)||!tgt.def)return [];const c=tgt.def.map((t,i)=>[t,i]).filter(([t])=>t.st!=='gone').sort((x,y)=>PRIO.indexOf(x[0].t)-PRIO.indexOf(y[0].t)||(x[0].st==='exh')-(y[0].st==='exh'));return c.slice(0,n).map(x=>x[1])};
  const tokOpts=tgt=>tgt.def.map((t,i)=>[t,i]).filter(([t])=>t.st!=='gone');

  /* ---- ataque: dados, obstrucción, y fases de efectos (precisión, crítico) antes de las fichas del defensor ---- */
  A.objAttack=function(S,c){
    const tgt=A.byId(S,c.tgt);if(!tgt||tgt.destroyed)return {err:'sin objetivo'};
    const tShip=A.isShip(tgt);const ps=mkPseudo(S,c.kind,c.owner,c.x,c.y,{queue:c.queue||[],after:c.after||null,mode:c.mode||null});
    const pool=(c.pool||[]).slice();
    if(c.obstructed&&pool.length){let bi=0,bv=1e9;pool.forEach((k,i)=>{const v=A.dieEV(k,tShip);if(v<bv){bv=v;bi=i}});pool.splice(bi,1)} // RRG Obstruida: se quita 1 dado
    const atk={att:ps.id,aZone:null,tgt:tgt.id,tZone:tShip?c.zone:null,band:c.band,dband:c.dband||c.band,obstructed:!!c.obstructed,viaCmd:false,cc0:S.cc||0,fu0:S.fu||0,
      dice:pool.map(k=>A.rollDie(S,k)),step:'mod',locked:[],spent:{},conTouched:false,counter:false,vsShip:tShip,extraAdd:0,swarmUsed:false,adeptLeft:0,stdCrit:true,salvo:false,
      isSalvo:true /* no hay nave atacante a la que responder con Salva */,snipe:false,log:[],obj:{kind:c.kind,stage:0}};
    S.atk=atk;
    ev(S,'attack',`${c.kind==='ion'?'El cañón de iones planetario':'La estación armada'} ataca a ${A.name(S,tgt)}${tShip&&c.zone?' ('+c.zone+')':''}: ${atk.dice.length} dado(s)`,{who:c.owner,att:ps.id,tgt:tgt.id,aZone:null,tZone:tShip?c.zone:null,dice:atk.dice.map(d=>d.f)});
    return A.objStep(S)};

  /* etapas: 0 precisiones → 1 crítico → 2 (defensor agota ficha) → fichas de defensa */
  A.objStep=function(S){
    const a=S.atk;if(!a||!a.obj)return {ok:1};const o=a.obj,att=A.byId(S,a.att),tgt=A.byId(S,a.tgt),own=att.owner,tShip=A.isShip(tgt);
    const ic=A.icons(a.dice);
    if(o.stage===0){o.stage=1;
      const toks=tShip&&tgt.def?tokOpts(tgt):[];const n=Math.min(ic.A,toks.length);
      if(n>0){
        if(A.isHuman(S,own)){A.decide(S,{p:own,kind:'objLock',title:`${att.key==='__ion'?'Cañón de iones':'Estación armada'}: gasta precisiones para bloquear fichas de defensa de ${A.name(S,tgt)}`,sub:`Puedes bloquear hasta ${n}. Cada una gasta un dado con precisión.`,data:{},multi:{min:0,max:n},opts:toks.map(([t,i])=>({id:String(i),label:TOKN[t.t]+(t.st==='exh'?' (agotada)':'')}))});return {ok:1,pending:1}}
        o.lock=lockPick(tgt,n)}}
    if(o.stage===1){o.stage=2;
      // PIC: crítico AZUL (solo dados azules) → la carta sustituye al crítico estándar; el estándar solo si la zona defensora no tiene escudos
      if(att.key==='__ion'&&tShip){const blueCrit=a.dice.some(d=>d.c==='b'&&(d.f==='C'||d.f==='HC'));
        if(blueCrit){const noSh=(tgt.shields[a.tZone]||0)===0;
          if(A.isHuman(S,own)&&noSh){A.decide(S,{p:own,kind:'objCrit',title:'Cañón de iones: elige el efecto crítico',data:{},noSkip:true,opts:[{id:'ion',label:'Efecto de la carta: el defensor agota 1 ficha de defensa'},{id:'std',label:'Efecto crítico estándar (la zona no tiene escudos)'}]});return {ok:1,pending:1}}
          o.crit=noSh?(tgt.def&&tokOpts(tgt).some(([t])=>t.st==='ready')?'ion':'std'):'ion'}}}
    if(o.stage===2){o.stage=3;
      if(o.crit==='ion'){a.stdCrit=false;
        const rdy=tgt.def?tokOpts(tgt).filter(([t])=>t.st==='ready'):[];
        if(rdy.length){
          if(A.isHuman(S,tgt.owner)&&rdy.length>1){A.decide(S,{p:tgt.owner,kind:'objExh',title:`${A.name(S,tgt)}: el cañón de iones te obliga a agotar 1 ficha de defensa`,data:{},noSkip:true,opts:rdy.map(([t,i])=>({id:String(i),label:TOKN[t.t]}))});return {ok:1,pending:1}}
          // IA / única ficha: agota la menos valiosa para el defensor
          const pick=rdy.slice().sort((x,y)=>PRIO.indexOf(y[0].t)-PRIO.indexOf(x[0].t))[0];o.exh=pick[1]}}
      else if(o.crit==='std'){a.stdCrit=true}
      else if(att.key==='__ion')a.stdCrit=false}
    if(o.stage===3){o.stage=4;
      if(o.exh!=null&&tgt.def&&tgt.def[o.exh]&&tgt.def[o.exh].st==='ready'){tgt.def[o.exh].st='exh';ev(S,'obj',`Crítico del cañón de iones: ${A.name(S,tgt)} agota ${TOKN[tgt.def[o.exh].t]}`,{who:tgt.owner})}}
    if(o.stage===4){o.stage=5;return A.atkAction(S,{t:'lock',tokens:o.lock||[]})}
    return {ok:1}};
  const cont=S=>{const r=A.objStep(S);return r};
  H.objLock={apply(S,q,sel){const a=S.atk;if(!a||!a.obj)return;a.obj.lock=sel.map(Number);cont(S)},ai(S,q){const a=S.atk;return lockPick(A.byId(S,a.tgt),q.multi.max).map(String)}};
  H.objCrit={apply(S,q,sel){const a=S.atk;if(!a||!a.obj)return;a.obj.crit=sel[0]==='std'?'std':'ion';cont(S)},ai(S,q){return ['ion']}};
  H.objExh={apply(S,q,sel){const a=S.atk;if(!a||!a.obj)return;a.obj.exh=+sel[0];cont(S)},ai(S,q){return [q.opts[q.opts.length-1].id]}};

  /* ---- fin del ataque: continuar con la cola (varios escuadrones) o devolver el turno ---- */
  const aa0=A.afterAttack;
  A.afterAttack=function(S,att){if(aa0)aa0.call(this,S,att);
    if(!att||!att.pseudo)return;
    if(att.queue&&att.queue.length){const next=att.queue.slice();const id=next.shift();const r=sqAim(S,att.kind,att.owner,id);if(r){r.queue=next;r.mode=att.mode;A.objAttack(S,r);return}
      // el escuadrón ya no está a alcance: siguiente
      if(next.length){att.queue=next;return A.afterAttack(S,att)}}
    if(att.after==='turn'){S.turn=1-S.turn;S.lastPass=-1;A.nextTurnIfNone(S)}};

  /* ================= estación armada ================= */
  const stn=S=>S.obstacles.find(o=>o.type==='station'&&!o.destroyed);
  const DONT=(S,from,to,ign)=>S.obstacles.some(o=>o!==ign&&G.segHitsPoly(from,to,o.poly,0));
  const shipAims=(S,st,owner)=>{const out=[];
    for(const s of S.ships){if(s.destroyed||s.owner===owner)continue;const zps=A.zonePolys(s);
      for(const z of Object.keys(zps)){const zp=zps[z];const d=G.polyDist(st.poly,zp.poly);const band=G.rangeBand(d);if(band>3)continue;
        const aTP=G.closestOnPoly(zp.tp,st.poly);
        // LdV: no atravesar otra zona del defensor
        if(Object.keys(zps).some(k=>k!==z&&G.segHitsPoly(aTP,zp.tp,zps[k].poly,0.08)))continue;
        const obstructed=DONT(S,aTP,zp.tp,st);
        const pool=['r','r'].concat(band<=2?['b','b']:[]); // batería: 2 rojos + 2 azules (azules hasta alcance medio)
        out.push({kind:'station',tgt:s.id,zone:z,band,dband:G.distBand(d),obstructed,pool,x:st.x!=null?st.x:G.centroid(st.poly)[0],y:st.y!=null?st.y:G.centroid(st.poly)[1],d})}}
    return out};
  const sqAimsAll=(S,st,owner)=>{const out=[];
    for(const q of S.sqs){if(q.destroyed||q.owner===owner)continue;const poly=A.sqPoly(q);const d=G.polyDist(st.poly,poly);const band=G.rangeBand(d);if(band>2)continue; // antiescuadrón: alcance cercano–medio
      const aTP=G.closestOnPoly([q.x,q.y],st.poly);const obstructed=DONT(S,aTP,[q.x,q.y],st);
      out.push({kind:'station',tgt:q.id,zone:null,band,dband:G.distBand(d),obstructed,pool:['b'],x:G.centroid(st.poly)[0],y:G.centroid(st.poly)[1],d})}
    return out};
  const sqAim=(S,kind,owner,id)=>{const st=stn(S);const q=A.byId(S,id);if(!st||!q||q.destroyed)return null;const r=sqAimsAll(S,st,owner).find(x=>x.tgt===id);if(!r)return null;r.owner=owner;return r};
  A.armedAims=function(S,owner){const st=stn(S);if(!st)return {ships:[],sqs:[]};return {ships:shipAims(S,st,owner),sqs:sqAimsAll(S,st,owner)}};
  A.armedTargets=function(S){const t=A.armedAims(S,second(S));const seen=new Set();const ships=t.ships.filter(x=>!seen.has(x.tgt)&&seen.add(x.tgt)).map(x=>({s:A.byId(S,x.tgt),b:x.band}));return {ships,sqs:t.sqs.map(x=>A.byId(S,x.tgt))}};
  /* Independent Station: tras la fase de órdenes realiza 1 ataque contra la nave enemiga más cercana; si no hay naves a alcance, contra todos los escuadrones a alcance */
  A.independentStationAttack=function(S){const own=second(S),st=stn(S);if(!st)return;const t=A.armedAims(S,own);
    if(t.ships.length){const best=t.ships.slice().sort((x,y)=>x.d-y.d)[0];const ship=best.tgt;
      const mine=t.ships.filter(x=>x.tgt===ship).sort((x,y)=>x.d-y.d)[0];mine.owner=own;return A.objAttack(S,mine)}
    if(t.sqs.length){const ids=t.sqs.map(x=>x.tgt);const first=t.sqs[0];first.owner=own;first.queue=ids.slice(1);return A.objAttack(S,first)}};
  defs.independent_station.cmdEnd=function(S){A.independentStationAttack(S)};
  /* Base Defense: Armed Station — 1 ataque por ronda, en lugar de activar una nave; el 2º jugador elige el objetivo */
  A.armedStationCan=(S,p)=>!!(S.obj&&S.obj.id==='base_defense_armed_station'&&S.phase==='ship'&&!S.act&&!S.atk&&!S.ask&&!(S.bailForce!=null&&(f=>f&&!f.destroyed&&!f.activated)(A.byId(S,S.bailForce)))&&S.turn===p&&p===second(S)&&S.obj.stRound!==S.round&&A.unactivated(S,p).length&&(()=>{const t=A.armedAims(S,p);return t.ships.length||t.sqs.length})());
  A.armedStationAct=function(S,p,pick){if(!A.armedStationCan(S,p))return {err:'no disponible'};
    const t=A.armedAims(S,p);const all=t.ships.concat(t.sqs);S.obj.stRound=S.round;
    const go=r=>{r.owner=p;r.after='turn';return A.objAttack(S,r)};
    if(A.isHuman(S,p)&&all.length>1&&pick==null){const opts=all.map((r,i)=>({id:String(i),label:`${A.name(S,A.byId(S,r.tgt))}${r.zone?' — '+r.zone:''} (${['','cerca','medio','largo'][r.band]}${r.obstructed?', obstruido':''})`}));
      A.decide(S,{p,kind:'objStTgt',title:'Estación armada: elige el objetivo del ataque',data:{list:all.map(r=>({tgt:r.tgt,zone:r.zone}))},noSkip:true,opts});return {ok:1,pending:1}}
    const r=(pick!=null&&all.find(x=>x.tgt===pick))||all.slice().sort((x,y)=>(A.isShip(A.byId(S,x.tgt))?0:1)-(A.isShip(A.byId(S,y.tgt))?0:1)||x.d-y.d)[0];
    return go(r)};
  H.objStTgt={apply(S,q,sel){const p=q.p,t=A.armedAims(S,p),all=t.ships.concat(t.sqs);const d=q.data.list[+sel[0]];const r=all.find(x=>x.tgt===d.tgt&&x.zone===d.zone);if(!r)return;r.owner=p;r.after='turn';A.objAttack(S,r)},ai(S,q){return ['0']}};

  /* ================= cañón de iones ================= */
  const tokNear=(S,s,k)=>G.polyDist(A.basePoly(s),G.circlePoly(k.x,k.y,0.5))<=M.DIST[2];
  const ionPairs=(S,own)=>{const out=[];for(const k of (S.obj.tokens||[]))for(const s of S.ships)if(!s.destroyed&&s.owner!==own&&tokNear(S,s,k))out.push({k,s});return out};
  const ionGo=(S,own,k,s,zone,remove)=>{if(remove){const i=S.obj.tokens.indexOf(k);if(i>=0)S.obj.tokens.splice(i,1)}
    return A.objAttack(S,{kind:'ion',owner:own,x:k.x,y:k.y,tgt:s.id,zone,band:2,dband:2,obstructed:false,pool:['b','b','b','b']})};
  A.ionCannon=function(S,remove){const own=second(S),pr=ionPairs(S,own);if(!pr.length)return;
    if(A.isHuman(S,own)){const opts=pr.map((x,i)=>({id:String(i),label:`${A.def(x.s).name} (${x.s.dmg.length}/${x.s.hmax} daño)`}));
      A.decide(S,{p:own,kind:'objIonTgt',title:remove?'Cañón de iones planetario: elige una nave enemiga a distancia 1–3 de una ficha (se retira la ficha)':'Cañón de iones: elige una nave enemiga a distancia 1–3 de una ficha de objetivo',data:{remove:!!remove,list:pr.map(x=>({s:x.s.id,k:S.obj.tokens.indexOf(x.k)}))},opts});return}
    // IA: la nave más dañada/valiosa; zona: la que no tiene escudos o la de menos escudos
    let best=null,bs=-1;for(const x of pr){const sc=x.s.hmax-x.s.dmg.length>0?x.s.dmg.length+A.def(x.s).pts/20:0;if(sc>bs){bs=sc;best=x}}
    const z=Object.keys(best.s.shields).slice().sort((a,b)=>best.s.shields[a]-best.s.shields[b])[0];return ionGo(S,own,best.k,best.s,z,remove)};
  H.objIonTgt={apply(S,q,sel){const own=q.p;const d=q.data.list[+sel[0]];const s=A.byId(S,d.s),k=S.obj.tokens[d.k];if(!s||!k)return;
      const zs=Object.keys(s.shields);
      A.decide(S,{p:own,kind:'objIonZone',title:`Cañón de iones: elige la zona de casco de ${A.def(s).name} que recibe el ataque`,data:{s:s.id,k:d.k,remove:q.data.remove},noSkip:true,opts:zs.map(z=>({id:z,label:`${z} (escudos ${s.shields[z]})`}))})},ai(S,q){return ['0']}};
  H.objIonZone={apply(S,q,sel){const s=A.byId(S,q.data.s),k=S.obj.tokens[q.data.k];if(!s||!k)return;ionGo(S,q.p,k,s,sel[0],q.data.remove)},ai(S,q){return [q.opts.slice().sort((x,y)=>+x.label.match(/\d+/)-+y.label.match(/\d+/))[0].id]}};
  defs.planetary_ion_cannon.cmdEnd=function(S){A.ionCannon(S,true)};
  defs.base_defense_ion_cannon.cmdEnd=function(S){A.ionCannon(S,false)};
  defs.planetary_ion_cannon.partial=false;defs.base_defense_ion_cannon.partial=false;

  /* ================= Cloak (RRG): "al final de la fase de escuadrones puedes mover hasta distancia 1, aunque estés trabado" =================
     El humano elige la posición (o no mover); la IA mantiene el desplazamiento automático para librarse del combate. */
  const ARW=['→','↘','↓','↙','←','↖','↑','↗'];
  const nd0=A.nudgeSq;
  A.nudgeSq=function(S,q,why){if(why==='CLOAK'&&A.isHuman(S,q.owner)&&!q.destroyed){A.cloakAsk(S,q);return false}return nd0.apply(this,arguments)};
  A.cloakAsk=function(S,q){const spots=[],R=M.DIST[0];
    for(const f of [1/3,2/3,1])for(let k=0;k<8;k++){const an=k*Math.PI/4,x=q.x+Math.cos(an)*R*f,y=q.y+Math.sin(an)*R*f;
      if(x<M.SQ_R||y<M.SQ_R||x>M.W-M.SQ_R||y>M.H-M.SQ_R)continue;if(A.sqBlocked(S,q,x,y))continue;
      spots.push({x:Math.round(x*10)/10,y:Math.round(y*10)/10,l:`${ARW[k]} ${Math.round(f*100)}% de distancia 1`})}
    if(!spots.length)return;
    A.decide(S,{p:q.owner,kind:'cloakMove',title:`${A.sdef(q).name}: CLOAK — puedes mover hasta distancia 1 (aunque estés trabado)`,data:{id:q.id,spots},opts:spots.map((s,i)=>({id:String(i),label:s.l}))})};
  H.cloakMove={apply(S,q,sel){if(!sel.length)return;const sq=A.byId(S,q.data.id),s=q.data.spots[+sel[0]];if(!sq||sq.destroyed||!s||A.sqBlocked(S,sq,s.x,s.y))return;
      const from={x:sq.x,y:sq.y};sq.x=s.x;sq.y=s.y;A.ev(S,'move',`${A.sdef(sq).name} se mueve (CLOAK)`,{who:sq.owner,id:sq.id,from,to:{x:sq.x,y:sq.y}})},ai(S,q){return []}};
}
G.__installObjAtk=install;
install();
})(typeof globalThis!=='undefined'?globalThis:window);
