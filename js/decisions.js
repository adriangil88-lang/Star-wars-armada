/* Decisiones opcionales de ases, comandantes y mejoras, resueltas por el panel de decisiones (js/prompts.js).
   La IA responde automáticamente con la heurística `ai`; las personas ven el panel. */
(function(G){
const A=()=>G.Armada,M=()=>G.MM,H=()=>A().promptH;
const R=A;
const isSh=o=>A().isShip(o);
const poly=o=>isSh(o)?A().basePoly(o):G.circlePoly(o.x,o.y,M().SQ_R);
const dist=(a,b)=>G.polyDist(poly(a),poly(b));
const d1=(a,b)=>a!==b&&dist(a,b)<=M().DIST[0];
const alive=S=>S.sqs.filter(q=>!q.destroyed&&!q.reserve);
const FN={H:'Impacto',C:'Crítico',A:'Precisión',B:'Vacío',HC:'Impacto+Crítico'},CL={r:'🔴',b:'🔵',k:'⚫'};
const CMDN={nav:'Navegar',sq:'Escuadrón',rep:'Reparar',con:'Concentrar'};
const dieLbl=(d,i)=>`${i+1}. ${CL[d.c]||''} ${FN[d.f]||d.f}`;
const sqName=q=>A().sdef(q).name;
const hasAce=(S,owner,k,from,fn)=>alive(S).filter(o=>o.owner===owner&&o.key===k&&(!from||fn(from,o)));
const hurtSq=(S,q,n,why)=>{if(!q||q.destroyed||n<=0)return;q.hull-=n;A().ev(S,'obj',`${sqName(q)} sufre ${n} de daño (${why})`,{who:q.owner});if(q.hull<=0){q.hull=0;A().destroySq(S,q)}};
const hurtAny=(S,o,n,why)=>{if(isSh(o)){if(o.destroyed)return;A().damageSimple(S,o,n);A().ev(S,'obj',`${A().def(o).name} sufre ${n} de daño (${why})`,{who:o.owner});if(o.dmg.length>=o.hmax)A().destroyShip(S,o)}else hurtSq(S,o,n,why)};
const curAtk=(S,q)=>S.atk&&S.atk.att===q.data.att&&S.atk.step==='mod'?S.atk:null;
const reg=(k,h)=>{H()[k]=h};

/* ---- cambiar un dado a una cara concreta (Jonus, Malee) ---- */
reg('aceMalee',{apply(S,q,sel){const a=curAtk(S,q);if(!a||!sel.length)return;const[i,j]=sel[0].split(':').map(Number);const d=a.dice[i],e=a.dice[j];if(!d||!e||d.fixed||i===j||!S.act)return;S.act.maleeUsed=true;a.dice[i]={c:d.c,f:'C',fixed:true};a.dice.splice(j,1);A().ev(S,'obj',`Malee Hurra: gasta el dado ${j+1} y el dado ${i<j?i+1:i} pasa a Crítico`,{who:q.p})},
  ai(S,q){const a=curAtk(S,q);if(!a)return [];const bl=a.dice.map((d,i)=>d.f==='B'&&!d.fixed?i:-1).filter(i=>i>=0);return bl.length>1?[bl[0]+':'+bl[1]]:[]}});
reg('aceDieSet',{apply(S,q,sel){const a=curAtk(S,q);if(!a||!sel.length)return;const i=+sel[0],d=a.dice[i];if(!d||d.fixed)return;a.dice[i]={c:d.c,f:q.data.face,fixed:true};
    A().ev(S,'obj',`${q.data.who}: el dado ${i+1} pasa a ${FN[q.data.face]}`,{who:q.p})},
  ai(S,q){const a=curAtk(S,q);if(!a)return [];const i=a.dice.findIndex(d=>!d.fixed&&d.f==='B');return i<0?[]:[String(i)]}});
/* ---- relanzar dados (Dash, Odd Ball, Keyan) ---- */
reg('aceReroll',{apply(S,q,sel){const a=curAtk(S,q);if(!a)return;let n=0;for(const x of sel){const i=+x,d=a.dice[i];if(!d||d.fixed)continue;a.dice[i]=A().rollDie(S,d.c);n++}
    if(n)A().ev(S,'obj',`${q.data.who}: relanza ${n} dado(s)`,{who:q.p})},
  ai(S,q){const a=curAtk(S,q);if(!a)return [];return a.dice.map((d,i)=>[d,i]).filter(([d])=>!d.fixed&&d.f==='B').slice(0,q.multi.max).map(([,i])=>String(i))}});
/* ---- Zertik: un aliado sufre 1 para relanzar dados vacíos ---- */
reg('aceZertik',{apply(S,q,sel){const a=curAtk(S,q);if(!a||!sel.length)return;const f=A().byId(S,+sel[0]);if(!f||f.destroyed)return;hurtSq(S,f,1,'Zertik Strom');
    let n=0;a.dice.forEach((d,i)=>{if(!d.fixed&&(d.f==='B'||(d.f==='A'&&q.data.vsSq))){a.dice[i]=A().rollDie(S,d.c);n++}});A().ev(S,'obj',`Zertik Strom: relanza ${n} dado(s)`,{who:q.p})},
  ai(S,q){const a=curAtk(S,q);if(!a)return [];const bl=a.dice.filter(d=>!d.fixed&&d.f==='B').length;const al=q.opts.map(o=>A().byId(S,+o.id)).filter(x=>x&&x.hull>1)[0];return bl>=1&&al?[String(al.id)]:[]}});
/* ---- DBS-404: sufrir 1 para añadir 1 dado ---- */
reg('aceDBS',{apply(S,q,sel){const a=curAtk(S,q);if(!a||!sel.length||!a.dice.length)return;const att=A().byId(S,a.att);if(att.hull<=1)return;hurtSq(S,att,1,'DBS-404');a.dice.push(A().rollDie(S,a.dice[0].c));A().ev(S,'obj','DBS-404: +1 dado',{who:q.p})},
  ai(S,q){const a=curAtk(S,q);return a&&A().byId(S,a.att).hull>2?['yes']:[]}});

function decideAtk(S,att,t,atk){const Ar=A(),k=att.key,tg=t.o;const mine=Ar.isHuman(S,att.owner);
  const dicePrompt=(kind,title,extra)=>Ar.decide(S,Object.assign({p:att.owner,kind,title,data:{att:att.id,who:extra.who,face:extra.face}},extra.q||{}));
  if(isSh(att)){
    if(!isSh(tg))return;const opts=atk.dice.map((d,i)=>({id:String(i),label:dieLbl(d,i),f:d.f})).filter((o,i)=>!atk.dice[i].fixed);
    if(hasAce(S,att.owner,'empirebomjonus',tg,d1).length)Ar.decide(S,{p:att.owner,kind:'aceDieSet',title:'Captain Jonus: cambia 1 dado a Precisión',data:{att:att.id,who:'Captain Jonus',face:'A'},opts:opts.filter(o=>o.f!=='A')});
    {const ml=hasAce(S,att.owner,'rebelscurrgmalee',tg,d1)[0];const ac=S.act;
     if(ml&&ac&&!ac.maleeUsed&&Ar.engaged(S,ml).length<=1&&atk.dice.length>1){const po=[];atk.dice.forEach((d,i)=>{if(d.fixed||d.f==='C'||d.f==='HC')return;atk.dice.forEach((e,j)=>{if(j!==i)po.push({id:i+':'+j,label:`Gastar el dado ${j+1} (${e.f}) → el dado ${i+1} pasa a Crítico`})})});
      if(po.length)Ar.decide(S,{p:att.owner,kind:'aceMalee',title:'Malee Hurra: gasta 1 dado para cambiar 1 dado a Crítico (1 vez por activación)',data:{att:att.id},opts:po})}}
    return}
  const tShip=isSh(tg),opts=atk.dice.map((d,i)=>({id:String(i),label:dieLbl(d,i)})).filter((o,i)=>!atk.dice[i].fixed);if(!opts.length&&k!=='separatisthyenadbs')return;
  const rr=(who,n)=>{if(n>0&&opts.length)Ar.decide(S,{p:att.owner,kind:'aceReroll',title:`${who}: relanza hasta ${n} dado(s)`,data:{att:att.id,who},opts,multi:{min:0,max:n}})};
  if(k==='rebelyt2400dash'){const n=alive(S).filter(o=>o.owner!==att.owner&&d1(att,o)).length+S.ships.filter(s=>!s.destroyed&&s.owner!==att.owner&&d1(att,s)).length;rr('Dash Rendar',n)}
  if(k==='republicarcoddball'&&S.sqAct&&S.sqAct.moved)rr('"Odd Ball"',2);
  if(k==='rebelbwingkeyan'&&tShip&&t.zone&&tg.shields[t.zone]<=0)rr('Keyan Farlander',opts.length);
  if(k==='empireadvzertik'){const al=alive(S).filter(o=>o.owner===att.owner&&o!==att&&d1(att,o)&&o.hull>1);
    if(al.length)Ar.decide(S,{p:att.owner,kind:'aceZertik',title:'Zertik Strom: un escuadrón aliado a distancia 1 sufre 1 de daño y relanzas dados vacíos',data:{att:att.id,vsSq:!tShip},opts:al.map(o=>({id:String(o.id),label:`${sqName(o)} (casco ${o.hull})`}))})}
  if(k==='separatisthyenadbs'&&dist(att,tg)<=0&&att.hull>1&&atk.dice.length)Ar.decide(S,{p:att.owner,kind:'aceDBS',title:'DBS-404: sufre 1 de daño para añadir 1 dado a la reserva',data:{att:att.id},opts:[{id:'yes',label:'Sufrir 1 y añadir dado'}]})}

/* ---- Boba Fett al activarse: 1 enemigo a distancia 1 sufre 1 ---- */
reg('aceFett',{apply(S,q,sel){const id=+sel[0];const o=A().byId(S,id);if(o&&!o.destroyed)hurtAny(S,o,1,'Boba Fett')},
  ai(S,q){const o=q.opts.map(x=>A().byId(S,+x.id)).filter(Boolean).sort((a,b)=>(a.hull||99)-(b.hull||99))[0];return o?[String(o.id)]:[]}});
/* ---- Hondo: alternar la activación de un escuadrón a distancia 1 en lugar de atacar ---- */
reg('aceHondo',{apply(S,q,sel){const o=A().byId(S,+sel[0]);if(!o||o.destroyed)return;
   if(o.activated){const h=A().byId(S,q.data.q),MM=G.MM;let ok=false;const ox=o.x,oy=o.y;
     for(let k=0;k<200&&!ok;k++){const r=2*MM.SQ_R+1+S.rn()*(MM.DIST[0]-2),an=S.rn()*Math.PI*2,x=h.x+Math.cos(an)*r,y=h.y+Math.sin(an)*r;
       if(x<MM.SQ_R||y<MM.SQ_R||x>MM.W-MM.SQ_R||y>MM.H-MM.SQ_R)continue;o.x=ox;o.y=oy;if(A().sqBlocked(S,o,x,y))continue;o.x=x;o.y=y;ok=true}
     if(!ok){o.x=ox;o.y=oy}else{if(S.sqAct)S.sqAct.attacked=true;A().ev(S,'obj',`Hondo Ohnaka: coloca a ${sqName(o)} a distancia 1 de él`,{who:q.p,id:o.id,from:{x:ox,y:oy},to:{x:o.x,y:o.y}})}return}
   o.activated=true;if(S.sqAct)S.sqAct.attacked=true;A().ev(S,'obj',`Hondo Ohnaka: ${sqName(o)} queda activado`,{who:q.p})},
  ai(S,q){const o=q.opts.map(x=>A().byId(S,+x.id)).filter(o=>o&&!o.activated).sort((a,b)=>A().sdef(b).pts-A().sdef(a).pts)[0];return o?[String(o.id)]:[]}});
function decideActivate(S,q){const Ar=A();
  if(q.key==='empirefiresprayfett'){const c=[...alive(S).filter(o=>o.owner!==q.owner&&d1(q,o)),...S.ships.filter(s=>!s.destroyed&&s.owner!==q.owner&&d1(q,s))];
    if(c.length)Ar.decide(S,{p:q.owner,kind:'aceFett',title:'Boba Fett: elige un enemigo a distancia 1 (sufre 1 de daño)',noSkip:true,data:{q:q.id},opts:c.map(o=>({id:String(o.id),label:isSh(o)?`${Ar.def(o).name} (nave)`:`${sqName(o)} (casco ${o.hull})`}))})}
  if(q.key==='empirefiresprayhondo'&&!S.sqAct.byCmd){const c=alive(S).filter(o=>d1(q,o));
    if(c.length)Ar.decide(S,{p:q.owner,kind:'aceHondo',title:'Hondo Ohnaka: en lugar de atacar, activa un escuadrón a distancia 1, o recoloca a distancia 1 de él uno ya activado',data:{q:q.id},opts:c.map(o=>({id:String(o.id),label:`${sqName(o)} — ${o.owner===q.owner?'aliado':'enemigo'}${o.activated?' (activado: recolocar)':''}`}))})}}

/* ---- Ahsoka: tras moverse, un aliado a distancia 1 ataca (2 dados azules) a un enemigo a distancia 1 de él ---- */
reg('aceAhsoka',{apply(S,q,sel){const [aid,tid]=sel[0].split(':').map(Number);const al=A().byId(S,aid),tg=A().byId(S,tid);if(!al||!tg||al.destroyed||tg.destroyed)return;
    const dice=[A().rollDie(S,'b'),A().rollDie(S,'b')];const n=A().icons(dice).H;A().ev(S,'attack',`Ahsoka Tano: ${sqName(al)} ataca a ${sqName(tg)}: ${n} de daño`,{who:q.p});hurtSq(S,tg,n,'Ahsoka')},
  ai(S,q){const o=q.opts.map(x=>[x,x.id.split(':').map(Number)]).map(([x,[a,t]])=>[x.id,A().byId(S,t)]).filter(([,t])=>t).sort((a,b)=>a[1].hull-b[1].hull)[0];return o?[o[0]]:[]}});
function decideMoved(S,q){const Ar=A();if(q.key!=='republicdeltaahsoka')return;const opts=[];
  for(const al of alive(S).filter(o=>o.owner===q.owner&&o!==q&&d1(q,o)))for(const f of alive(S).filter(o=>o.owner!==q.owner&&d1(al,o)))opts.push({id:`${al.id}:${f.id}`,label:`${sqName(al)} → ${sqName(f)} (casco ${f.hull})`});
  if(opts.length)Ar.decide(S,{p:q.owner,kind:'aceAhsoka',title:'Ahsoka Tano: un escuadrón aliado ataca (2 dados azules)',data:{q:q.id},opts})}

/* ---- IG-88B: al inicio de la fase de escuadrones ---- */
reg('aceIG88B',{apply(S,q,sel){const q0=A().byId(S,q.data.q);if(!q0||q0.destroyed||q0.activated)return;const foes=alive(S).filter(o=>o.owner!==q0.owner&&d1(q0,o));if(!foes.length)return;q0.activated=true;
    for(const f of foes){if(q0.destroyed||f.destroyed)continue;const dice=[A().rollDie(S,'b'),A().rollDie(S,'b')];const n=A().icons(dice).H;A().ev(S,'attack',`IG-88B ataca a ${sqName(f)} (obstruido): ${n} de daño`,{who:q0.owner});hurtSq(S,f,n,'IG-88B')}},
  ai(S,q){const q0=A().byId(S,q.data.q);const n=q0?alive(S).filter(o=>o.owner!==q0.owner&&d1(q0,o)).length:0;return n?['yes']:[]}});
function decideSqStart(S){for(const q of alive(S).filter(o=>o.key==='empireaggressorig88b'&&!o.activated)){
  const n=alive(S).filter(o=>o.owner!==q.owner&&d1(q,o)).length;if(!n)continue;
  A().decide(S,{p:q.owner,kind:'aceIG88B',title:`IG-88B: activarse ahora y atacar a ${n} escuadrón(es) a distancia 1 (obstruido)`,data:{q:q.id},opts:[{id:'yes',label:'Activar y atacar'}]})}}

/* ---- Slicer Tools: tras una maniobra, cambia el dial superior de una nave enemiga a distancia 1–3 ---- */
reg('aceSlicer',{apply(S,q,sel){const [sid,c]=sel[0].split(':');const s=A().byId(S,+sid),me=A().byId(S,q.data.s);const u=me&&(me.up||[]).find(x=>x.id==='slicertools');if(!s||s.destroyed||!s.dials.length||!u||u.ex)return;u.ex=1;
    s.dials[0]=c;A().ev(S,'upg',`Slicer Tools: el dial superior de ${A().def(s).name} pasa a ${CMDN[c]}`,{who:q.p})},
  ai(S,q){const o=q.opts.find(x=>x.id.endsWith(':sq'))||q.opts[0];return o?[o.id]:[]}});
function shipMoved(S,s){const Ar=A();const u=(s.up||[]).find(x=>x.id==='slicertools');if(!u||u.ex)return;
  const tg=S.ships.filter(o=>!o.destroyed&&o.owner!==s.owner&&o.dials.length&&G.polyDist(Ar.basePoly(s),Ar.basePoly(o))<=M().DIST[2]);if(!tg.length)return;
  const opts=[];for(const o of tg)for(const c of ['nav','sq','rep','con'])if(o.dials[0]!==c)opts.push({id:`${o.id}:${c}`,label:`${Ar.def(o).name} → ${CMDN[c]} (ahora ${CMDN[o.dials[0]]})`});
  Ar.decide(S,{p:s.owner,kind:'aceSlicer',title:'Slicer Tools: cambia el comando superior de un dial enemigo',data:{s:s.id},opts})}

/* ---- Konstantine: al final de la ronda ---- */
function konstOpts(S,p,done){const Ar=A();const mine=S.ships.filter(s=>s.owner===p&&!s.destroyed&&!Ar.def(s).flot);const opts=[];
  for(const e of S.ships.filter(s=>s.owner!==p&&!s.destroyed&&!done.includes(s.id))){
    const near=mine.filter(m=>G.polyDist(Ar.basePoly(m),Ar.basePoly(e))<=M().DIST[4]);
    if(near.length<2||!near.some(m=>Ar.def(m).size!=='small'))continue; // >=2 naves no flotilla, 1 de tamaño mediano o mayor
    const mx=Math.max(...Object.keys(Ar.def(e).speed).map(Number));const n=Ar.def(e).name;
    if(e.speed>1)opts.push({id:`${e.id}:s-`,label:`${n}: velocidad −1`});if(e.speed<mx)opts.push({id:`${e.id}:s+`,label:`${n}: velocidad +1`});if(e.toks.nav>0)opts.push({id:`${e.id}:nav`,label:`${n}: descartar ficha de Navegar`})}
  return opts}
function konstAsk(S,p,done){const opts=konstOpts(S,p,done);if(!opts.length)return;opts.push({id:'end',label:'Terminar'});
  A().decide(S,{p,kind:'cmdKonst',title:'Admiral Konstantine: elige un efecto sobre una nave enemiga (cualquier número de naves)',data:{done},opts})}
reg('cmdKonst',{apply(S,q,sel){if(sel[0]==='end')return;const [id,k]=sel[0].split(':');const s=A().byId(S,+id);if(!s||s.destroyed)return;const sp=Object.keys(A().def(s).speed).map(Number);const mx=Math.max(...sp);
    if(k==='nav'){s.toks.nav=0}else{const ns=Math.max(1,Math.min(mx,s.speed+(k==='s+'?1:-1)));s.speed=ns}A().ev(S,'cmd',`Konstantine: ${A().def(s).name} ${k==='nav'?'descarta su ficha de Navegar':'cambia su velocidad a '+s.speed}`,{who:q.p});
    konstAsk(S,q.p,((q.data&&q.data.done)||[]).concat([s.id]))},
  ai(S,q){const o=q.opts.find(x=>x.id.endsWith(':nav'))||q.opts.find(x=>x.id.endsWith(':s-'))||q.opts.find(x=>x.id==='end');return o?[o.id]:[]}});
function cmdEndRound(S){const Ar=A();for(const p of [0,1]){if(!Ar.cmdIs(S,p,'admiralkonstantine'))continue;konstAsk(S,p,[])}}

/* ---- Thrawn: 3 diales en la carta y uso al inicio de la fase de naves ---- */
reg('thrawnPick',{apply(S,q,sel){S.thrawn=S.thrawn||[[],[]];const got=((q.data&&q.data.got)||[]).concat(sel.slice(0,1));
    if(got.length<3){A().decide(S,{p:q.p,kind:'thrawnPick',title:`Grand Admiral Thrawn: dial ${got.length+1} de 3 para la carta (puedes repetir tipos)`,noSkip:true,data:{got},opts:Object.entries(CMDN).map(([id,label])=>({id,label}))});return}
    S.thrawn[q.p]=got;A().ev(S,'cmd',`Grand Admiral Thrawn: diales en la carta — ${got.map(c=>CMDN[c]).join(', ')}`,{who:q.p})},
  ai(S,q){const g=(q.data&&q.data.got)||[];return [['con','nav','sq'][g.length]||'con']}});
reg('thrawnUse',{apply(S,q,sel){S.thrawn=S.thrawn||[[],[]];const c=sel[0];S.thrawn[q.p]=(S.thrawn[q.p]||[]).filter((x,i,a)=>!(x===c&&a.indexOf(c)===i));
    for(const s of S.ships)if(s.owner===q.p&&!s.destroyed&&!s.activated&&!s.passelDial)s.passelDial=c;A().ev(S,'cmd',`Grand Admiral Thrawn: cada nave amiga revela un dial adicional de ${CMDN[c]} al activarse (hasta fin de ronda)`,{who:q.p})},
  ai(S,q){return q.opts.find(o=>o.id==='con')?['con']:q.opts.length?[q.opts[0].id]:[]}});

/* ---- Thrawn / hooks ---- */
function install(){const Ar=A();if(Ar._dec)return;Ar._dec=1;
  const cad=Ar.cmdAfterDeploy;Ar.cmdAfterDeploy=function(S){const r=cad?cad.call(this,S):undefined;S.thrawn=[[],[]];
    for(const p of [S.first,1-S.first])if(Ar.cmdIs(S,p,'grandadmiralthrawn'))Ar.decide(S,{p,kind:'thrawnPick',title:'Grand Admiral Thrawn: dial 1 de 3 para la carta (puedes repetir tipos)',noSkip:true,data:{got:[]},opts:Object.entries(CMDN).map(([id,label])=>({id,label}))});
    return r};
  const css=Ar.cmdShipStart;Ar.cmdShipStart=function(S){const r=css?css.call(this,S):undefined;
    for(const p of [S.first,1-S.first])if(Ar.cmdIs(S,p,'grandadmiralthrawn')&&S.thrawn&&S.thrawn[p]&&S.thrawn[p].length){
      const seen=new Set(),opts=[];for(const c of S.thrawn[p])if(!seen.has(c)){seen.add(c);opts.push({id:c,label:CMDN[c]})}
      Ar.decide(S,{p,kind:'thrawnUse',title:'Grand Admiral Thrawn: revela y descarta un dial de la carta (cada nave amiga gana ese dial adicional al activarse)',data:{},opts})}
    return r};
  const nw=Ar.newGame;Ar.newGame=function(cfg){const S=nw.call(this,cfg);for(const s of S.ships)for(const u of (s.up||[]))if(u.id==='slicertools')u.ex=1;return S};
  Object.assign(Ar,{aceDecideAtk:decideAtk,aceDecideActivate:decideActivate,aceDecideMoved:decideMoved,aceDecideSqStart:decideSqStart,aceShipMoved:shipMoved,cmdEndRound});
  if(G.UPG&&G.UPG.slicertools)G.UPG.slicertools.impl=true;
  if(G.CMD){for(const k of ['admiralkonstantine','grandadmiralthrawn']){G.CMD[k].impl=true;G.CMD[k].partial=true}}}
install();
})(globalThis);
