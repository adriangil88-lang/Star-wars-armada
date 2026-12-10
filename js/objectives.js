/* Objetivos (cartas del mod). cat: assault/defense/navigation/special; val = valor del token de victoria (0 si la carta pone "--") */
(function(G){
const A=()=>G.Armada;
const C=(id,name,cat,val)=>({id,name,cat,val,impl:false,img:'assets/obj/'+id+'.jpg'});
const defs={};
const list=[
 C('advanced_gunnery','Advanced Gunnery','assault',0),C('steal_supplies','Steal Supplies','special',15),C('volatile_cargo','Volatile Cargo','special',15),
 C('recruit_allies','Recruit Allies','special',0),C('prototype_recovery','Prototype Recovery','special',0),C('pilot_defection','Pilot Defection','special',0),
 C('holonet_override','HoloNet Override','special',10),C('hired_scum','Hired Scum','special',0),C('double_agent','Double Agent','special',20),
 C('nebula_outskirts','Nebula Outskirts','special',0),C('independent_station','Independent Station','special',0),C('asteroids','Asteroids','special',0),
 C('show_of_force','Show of Force','special',20),C('hyperlane_raid','Hyperlane Raid','special',15),C('base_defense_ion_cannon','Base Defense: Ion Cannon','special',0),
 C('base_defense_fighter_wing','Base Defense: Fighter Wing','special',0),C('base_defense_armed_station','Base Defense: Armed Station','special',0),
 C('volatile_deposits','Volatile Deposits','navigation',15),C('superior_positions','Superior Positions','navigation',15),C('solar_corona','Solar Corona','navigation',0),
 C('sensor_net','Sensor Net','navigation',15),C('salvage_run','Salvage Run','navigation',20),C('navigational_hazards','Navigational Hazards','navigation',15),
 C('minefields','Minefields','navigation',0),C('intel_sweep','Intel Sweep','navigation',0),C('infested_fields','Infested Fields','navigation',15),
 C('hyperspace_migration','Hyperspace Migration','navigation',20),C('doomed_station','Doomed Station','navigation',20),C('dangerous_territory','Dangerous Territory','navigation',15),
 C('rift_ambush','Rift Ambush','defense',0),C('planetary_ion_cannon','Planetary Ion Cannon','defense',0),C('jamming_barrier','Jamming Barrier','defense',0),
 C('hyperspace_assault','Hyperspace Assault','defense',0),C('fleet_in_being','Fleet in Being','defense',15),C('fleet_ambush','Fleet Ambush','defense',0),
 C('fire_lanes','Fire Lanes','defense',15),C('fighter_ambush','Fighter Ambush','defense',15),C('contested_outpost','Contested Outpost','defense',20),
 C('capture_the_vip','Capture the VIP','defense',50),C('asteroid_tactics','Asteroid Tactics','defense',0),C('abandoned_mining_facility','Abandoned Mining Facility','defense',10),
 C('targeting_beacons','Targeting Beacons','assault',0),C('surprise_attack','Surprise Attack','assault',0),C('station_assault','Station Assault','assault',40),
 C('rift_assault','Rift Assault','assault',10),C('opening_salvo','Opening Salvo','assault',0),C('precision_strike','Precision Strike','assault',15),
 C('most_wanted','Most Wanted','assault',0),C('marked_for_destruction','Marked for Destruction','assault',15),C('ion_storm','Ion Storm','assault',15),
 C('close_range_intel_scan','Close-Range Intel Scan','assault',10),C('blockade_run','Blockade Run','assault',20)];
for(const o of list)defs[o.id]=o;

const nearTok=(s,t,d)=>G.polyDist(A().basePoly(s),G.circlePoly(t.x,t.y,0.5))<=(d||G.MM.DIST[0]);
const vt=(S,p,n,why)=>{S.obj.vt[p]+=n||1;A().ev(S,'obj',`${S.players[p].name} gana ${n||1} ficha de victoria (${why})`,{who:p})};
const second=S=>1-S.first;

/* --- Superior Positions --- */
Object.assign(defs.superior_positions,{impl:true,firstAllFirst:true,
 attackDone(S,att,tgt,total,a){if(A().isShip(tgt)&&a.tZone==='rear'&&total>0)vt(S,att.owner,1,'ataque a la zona trasera')}});

/* --- Dangerous Territory --- */
Object.assign(defs.dangerous_territory,{impl:true,
 placeObs(S){A().placeObstacles(S,{edge:G.MM.DIST[4]});for(const o of S.obstacles)o.tok=1},
 noEffect(S,s,o){return s.owner===second(S)&&(o.type==='asteroid'||o.type==='debris')},
 overlap(S,s,o){if(o.tok){o.tok=0;vt(S,s.owner,1,'solapa un obstáculo con ficha')}}});

/* --- Minefields --- */
Object.assign(defs.minefields,{impl:true,
 placeObs(S){A().placeObstacles(S,{anywhere:true,gap:G.MM.DIST[4]});if(S.obstacles.length<6)A().placeObstacles(S,{anywhere:true,gap:G.MM.DIST[3]})},
 setup(S){const T=S.obj.tokens;let n=0;for(let t=0;t<600&&T.length<6;t++){const o=S.obstacles[t%S.obstacles.length];const ang=S.rn()*6.283,rr=o.r+G.MM.DIST[0]*0.6;
   const x=o.x+Math.cos(ang)*rr,y=o.y+Math.sin(ang)*rr;if(x<10||y<10||x>G.MM.W-10||y>G.MM.H-10)continue;
   if(S.obstacles.some(q=>q!==o&&G.polyDist(G.circlePoly(x,y,0.5),q.poly)<=G.MM.DIST[0]*0.2))continue;
   if(T.every(k=>Math.hypot(k.x-x,k.y-y)>G.MM.DIST[0]+4))T.push({x,y})}},
 afterMove(S,s){const T=S.obj.tokens;for(let i=T.length-1;i>=0;i--){const t=T[i];if(!nearTok(s,t))continue;T.splice(i,1);
   const d=[A().rollDie(S,'b'),A().rollDie(S,'b')];const ic=A().icons(d);const n=ic.H+ic.C;
   A().ev(S,'damage',`${A().def(s).name} detona una mina: ${n} carta(s) de daño`,{who:s.owner});
   for(let k=0;k<n&&!s.destroyed;k++){const c=A().dealCard(S,s,k===0&&ic.C>0);A().resolveFaceUp(S,s,c);if(s.destroyed)break;
     if(s.dmg.length>=s.hmax)A().destroyShip(S,s)}}}});



/* --- Advanced Gunnery: nave objetivo por jugador; puede repetir zona de casco; coste doble si es destruida --- */
Object.assign(defs.advanced_gunnery,{impl:true,
 afterDeploy(S){const pick=p=>S.ships.filter(s=>s.owner===p).sort((a,b)=>A().def(b).pts-A().def(a).pts)[0];
  S.obj.objShips=[pick(0),pick(1)].filter(Boolean).map(s=>s.id);
  for(const id of S.obj.objShips)A().ev(S,'obj',`${A().def(A().byId(S,id)).name} es nave objetivo (Advanced Gunnery)`,{who:A().byId(S,id).owner})},
 zoneReuse(S,att,zone){return !!(S.obj.objShips&&S.obj.objShips.includes(att.id))},
 endRound(S){for(const s of S.ships)s.agT=null},
 score(S,sc){for(const id of S.obj.objShips||[]){const s=A().byId(S,id);if(s&&s.destroyed)sc[1-s.owner]+=A().def(s).pts}}});
{const R=A();const lt=R.legalTargets,sa=R.startAttack;
 R.legalTargets=function(S,att,zone,viaCmd){let r=lt.call(this,S,att,zone,viaCmd);
  if(S.obj&&S.obj.id==='advanced_gunnery'&&zone&&att.owner===S.first&&att.agT&&S.obj.objShips&&S.obj.objShips.includes(att.id))r=r.filter(t=>!att.agT.includes(zone+':'+t.o.id+':'+(t.zone||'')));return r};
 R.startAttack=function(S,att,zone,t,...rest){const r=sa.call(this,S,att,zone,t,...rest);
  if(S.obj&&S.obj.id==='advanced_gunnery'&&zone&&t&&t.o&&!(r&&r.err)&&S.obj.objShips&&S.obj.objShips.includes(att.id)){att.agT=att.agT||[];att.agT.push(zone+':'+t.o.id+':'+(t.zone||''))}return r}}

/* --- Precision Strike: gastar un dado con crítico para voltear una carta boca abajo; VT por cartas boca arriba --- */
Object.assign(defs.precision_strike,{impl:true,
 afterDeploy(S){S.obj.otk={};for(const s of S.ships)if(s.owner===second(S))S.obj.otk[s.id]=1},
 preDamage(S,att,tgt,a){if(!A().isShip(tgt)||tgt.destroyed)return;if(!A().isShip(att)&&!A().hasKw(S,att,'bomber'))return;
  const down=tgt.dmg.filter(c=>!c.up);if(!down.length)return;if(a.psAsked&&!a.psYes)return;let i=a.dice.findIndex(d=>d.f==='H'&&!d.fixed);if(i<0)i=a.dice.findIndex(d=>d.f==='HC'&&!d.fixed);if(i<0)return;
  a.dice.splice(i,1);const c=down[Math.floor(S.rn()*down.length)];c.up=true;S.fu=(S.fu||0)+1;
  A().ev(S,'obj',`Precision Strike: ${A().isShip(att)?A().def(att).name:A().sdef(att).name} gasta un crítico y voltea «${c.n}»`,{who:att.owner});A().resolveFaceUp(S,tgt,c)},
 attackDone(S,att,tgt,total,a){if(!A().isShip(tgt))return;if(!A().isShip(att)&&!A().hasKw(S,att,'bomber'))return;const n=(S.fu||0)-(a.fu0||0);if(n>0)vt(S,att.owner,n,'cartas de daño boca arriba')}});

/* --- Fire Lanes: 3 fichas; al final de ronda las controla quien apunte más dados de batería --- */
Object.assign(defs.fire_lanes,{impl:true,
 setup(S){const T=S.obj.tokens,M=G.MM,y0=M.DIST[3]+6,y1=M.H-M.DIST[3]-6;
  for(let t=0;t<3000&&T.length<3;t++){const x=40+S.rn()*(M.W-80),y=y0+S.rn()*(y1-y0);
   if(S.obstacles.some(q=>G.polyDist(G.circlePoly(x,y,0.5),q.poly)<=4))continue;
   if(T.every(k=>Math.hypot(k.x-x,k.y-y)>M.DIST[2]))T.push({x,y})}},
 endRound(S){const R=A(),M=G.MM;for(const t of S.obj.tokens){const fake={x:t.x,y:t.y,key:Object.keys(G.SQUADS)[0],id:-99,owner:-1};const tot=[0,0];
   const tp=G.circlePoly(t.x,t.y,6);const ov=[0,1].map(p=>S.ships.some(s=>s.owner===p&&!s.destroyed&&G.satOverlap(R.basePoly(s),tp))||S.sqs.some(q=>q.owner===p&&!q.destroyed&&Math.hypot(q.x-t.x,q.y-t.y)<=M.SQ_R+6));
   for(const s of S.ships){if(s.destroyed)continue;const d=R.def(s);for(const z of G.zn(d)){const m=R.measure(S,s,z,fake,null);if(!m.ok||m.band>3)continue;
     const zz=d.zones[z];tot[s.owner]+=(zz.r||0)+(m.band<=2?(zz.b||0):0)+(m.band<=1?(zz.k||0):0)}}
   let w=-1;if(ov[0]&&ov[1])w=-1;else if(ov[0])w=1;else if(ov[1])w=0;else if(tot[0]>tot[1])w=0;else if(tot[1]>tot[0])w=1;
   if(w>=0)vt(S,w,1,'controla una ficha de Fire Lanes')}}});

/* --- Contested Outpost: la estación al centro; VT por más valor de mando a distancia 1 --- */
Object.assign(defs.contested_outpost,{impl:true,
 placeObs(S){A().placeObstacles(S);const M=G.MM;const st=S.obstacles.find(o=>o.type==='station');if(!st)return;
  for(let t=0;t<400;t++){const x=M.W*0.25+S.rn()*M.W*0.5,y=M.DIST[4]+st.r+S.rn()*(M.H-2*M.DIST[4]-2*st.r);
   if(S.obstacles.every(o=>o===st||Math.hypot(o.x-x,o.y-y)>o.r+st.r+M.DIST[0])){const dx=x-st.x,dy=y-st.y;st.x=x;st.y=y;st.poly=st.poly.map(p=>[p[0]+dx,p[1]+dy]);break}}},
 noEffect(S,s,o){return o.type==='station'},noObstruct(S,o){return o.type==='station'},
 endRound(S){const st=S.obstacles.find(o=>o.type==='station');if(!st)return;const c=[0,0];
  for(const s of S.ships)if(!s.destroyed&&G.polyDist(A().basePoly(s),st.poly)<=G.MM.DIST[0])c[s.owner]+=A().def(s).cmd;
  if(c[0]>c[1])vt(S,0,1,'controla el puesto');else if(c[1]>c[0])vt(S,1,1,'controla el puesto')}});

/* --- Fighter Ambush: los escuadrones del 2º jugador se despliegan después (junto a obstáculos); VT por dañar naves con escuadrones --- */
Object.assign(defs.fighter_ambush,{impl:true,
 afterDeploy(S){const p=second(S),M=G.MM,R=A();if(!S.players[p].ai)return; // un humano despliega de forma normal
  const edgeY=S.first===0?M.H:0;const obs=S.obstacles.filter(o=>Math.abs(o.y-edgeY)>M.DIST[4]+o.r+M.DIST[0]);if(!obs.length)return;
  for(const q of S.sqs){if(q.owner!==p)continue;for(let t=0;t<60;t++){const o=obs[Math.floor(S.rn()*obs.length)];const ang=S.rn()*6.283,rr=o.r+M.SQ_R+4+S.rn()*(M.DIST[0]-8);
    const x=o.x+Math.cos(ang)*rr,y=o.y+Math.sin(ang)*rr;if(x<M.SQ_R||y<M.SQ_R||x>M.W-M.SQ_R||y>M.H-M.SQ_R||Math.abs(y-edgeY)<=M.DIST[4]+M.SQ_R)continue;
    if(S.sqs.some(k=>k!==q&&Math.hypot(k.x-x,k.y-y)<2*M.SQ_R+1))continue;if(S.ships.some(sh=>G.polyDist(R.basePoly(sh),G.circlePoly(x,y,M.SQ_R))<=1))continue;
    if(S.obstacles.some(ob=>G.polyDist(ob.poly,G.circlePoly(x,y,M.SQ_R))<=0))continue;q.x=x;q.y=y;break}}
  R.ev(S,'obj','Fighter Ambush: los escuadrones del segundo jugador se despliegan junto a obstáculos',{who:p})},
 attackDone(S,att,tgt,total,a){if(A().isShip(att)||!A().isShip(tgt))return;if((S.cc||0)-(a.cc0||0)>=1)vt(S,att.owner,1,'escuadrón daña una nave')}});


/* --- Close-Range Intel Scan: +2 campos de polvo; gastar dados de precisión para ganar VT --- */
Object.assign(defs.close_range_intel_scan,{impl:true,
 placeObs(S){A().placeObstacles(S,{types:['asteroid','asteroid','asteroid','debris','debris','station','dust','dust']})},
 preDamage(S,att,tgt,a){if(!A().isShip(att)||!A().isShip(tgt))return;const need=att.owner===second(S)?1:2;
  const idx=[];a.dice.forEach((d,i)=>{if(d.f==='A')idx.push(i)});const spare=idx.length-(a.accUsed||0);if(spare<need)return;
  idx.slice(-need).reverse().forEach(i=>a.dice.splice(i,1));vt(S,att.owner,1,'escaneo a corta distancia')}});

/* --- Salvage Run: estación al centro, 4 fichas a distancia 1; se recogen al revelar dial --- */
Object.assign(defs.salvage_run,{impl:true,
 placeObs(S){const M=G.MM,R=A();R.placeObstacles(S,{types:['station']});const st=S.obstacles[0];if(st){const dx=M.W/2-st.x,dy=M.H/2-st.y;st.x+=dx;st.y+=dy;st.poly=st.poly.map(p=>[p[0]+dx,p[1]+dy])}
  const sz={asteroid:46,debris:42,dust:44};
  for(const t of ['asteroid','asteroid','asteroid','debris','debris','dust','dust'])for(let k=0;k<300;k++){const ang=S.rn()*6.283,rr=st.r+sz[t]+M.DIST[0]*0.8+S.rn()*(M.DIST[4]-M.DIST[0]),x=st.x+Math.cos(ang)*rr,y=st.y+Math.sin(ang)*rr*0.75,r=sz[t];
   if(x<r+20||x>M.W-r-20||y<M.DIST[2]+r||y>M.H-M.DIST[2]-r)continue;
   if(!S.obstacles.every(o=>Math.hypot(o.x-x,o.y-y)>o.r+r+M.DIST[0]*0.6))continue;const a0=S.rn()*6.28,poly=[];for(let i=0;i<7;i++){const an=a0+i/7*6.283,q=r*(0.8+0.35*S.rn());poly.push([x+q*Math.cos(an),y+q*Math.sin(an)])}
   S.obstacles.push({type:t,x,y,r,poly});break}},
 setup(S){const st=S.obstacles.find(o=>o.type==='station');if(!st)return;const a0=S.rn()*6.283;for(let i=0;i<4;i++){const an=a0+i*Math.PI/2,rr=st.r+G.MM.DIST[0]*0.75;S.obj.tokens.push({x:st.x+Math.cos(an)*rr,y:st.y+Math.sin(an)*rr})}},
 reveal(S,s){const T=S.obj.tokens;const i=T.findIndex(t=>nearTok(s,t));if(i<0)return;T.splice(i,1);vt(S,s.owner,1,'recupera una ficha de salvamento')}});

/* --- Solar Corona: un borde es la corona; si está en el arco de la zona atacante se descarta un dado de precisión --- */
Object.assign(defs.solar_corona,{impl:true,
 afterDeploy(S){S.obj.corona=second(S)===0?'B':'T';A().ev(S,'obj','Solar Corona: la corona está en el borde del segundo jugador',{who:second(S)})},
 afterRoll(S,att,t,atk){if(!A().isShip(att)||!atk.aZone||!S.obj.corona)return;const M=G.MM,c=S.obj.corona,zp=A().zonePolys(att)[atk.aZone];let inArc=false;
  for(let k=0;k<=40&&!inArc;k++){const u=k/40;const x=c==='L'?0:c==='R'?M.W:u*M.W,y=c==='T'?0:c==='B'?M.H:u*M.H;
   if(G.clipWedge([[x-2,y-2],[x+2,y-2],[x+2,y+2],[x-2,y+2]],zp).length>=3)inArc=true}
  if(!inArc)return;const i=atk.dice.findIndex(d=>d.f==='A');if(i<0)return;atk.dice.splice(i,1);A().ev(S,'obj','Solar Corona: el atacante descarta un dado de precisión',{who:att.owner})}});

/* --- Jamming Barrier: sin estación, polvo en vez de escombros; la línea entre 2 fichas reduce a la mitad la reserva --- */
Object.assign(defs.jamming_barrier,{impl:true,
 placeObs(S){A().placeObstacles(S,{types:['asteroid','asteroid','asteroid','dust','dust']})},
 afterDeploy(S){const M=G.MM,T=S.obj.tokens;const y=M.H/2+(S.rn()-0.5)*M.DIST[2],x=M.W/2+(S.rn()-0.5)*M.DIST[4];const L=M.DIST[4]*0.48,an=(S.rn()-0.5)*0.5;
  T.push({x:x-Math.cos(an)*L,y:y-Math.sin(an)*L},{x:x+Math.cos(an)*L,y:y+Math.sin(an)*L})},
 poolAny(S,att,t,pool){const T=S.obj.tokens;if(T.length<2||!t.m||!t.m.aTP||pool.length<2)return;const R=A();
  const on=o=>T.some(k=>R.isShip(o)?G.polyDist(R.basePoly(o),G.circlePoly(k.x,k.y,6))<=0:Math.hypot(o.x-k.x,o.y-k.y)<=G.MM.SQ_R+6);if(on(att)||on(t.o))return;
  const a=t.m.aTP,b=t.m.tTP,c=[T[0].x,T[0].y],d=[T[1].x,T[1].y];const cr=(p,q,r)=>(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]);
  if(!(cr(a,b,c)*cr(a,b,d)<0&&cr(c,d,a)*cr(c,d,b)<0))return;const n=Math.floor(pool.length/2);
  const vs=R.isShip(t.o);for(let i=0;i<n;i++){let bi=0;pool.forEach((x,j)=>{if(R.dieEV(x,vs)<R.dieEV(pool[bi],vs))bi=j});pool.splice(bi,1)} /* el atacante elige: quita los dados de menor valor */
  R.ev(S,'obj',`Jamming Barrier: se retiran ${n} dado(s) de la reserva`,{who:att.owner})}});

/* --- Marked for Destruction: polvo + 2 purrgil; crítico a corta-media marca al defensor; los purrgil dañan a naves marcadas --- */
Object.assign(defs.marked_for_destruction,{impl:true,
 placeObs(S){A().placeObstacles(S,{types:['debris','debris','dust','dust']});A().placeObstacles(S,{types:['purrgil','purrgil'],edge:G.MM.DIST[4]})},
 setup(S){S.obj.otk={}},
 attackDone(S,att,tgt,total,a){if(!A().isShip(att)||!A().isShip(tgt)||tgt.destroyed||a.band>2)return;if(!a.dice.some(d=>d.f==='C'||d.f==='HC'))return;
  for(const s of S.ships)if(s.owner===tgt.owner)delete S.obj.otk[s.id];S.obj.otk[tgt.id]=1;A().ev(S,'obj',`${A().def(tgt).name} queda marcada para destrucción`,{who:att.owner})},
 endRound(S){const M=G.MM,R=A();const pur=S.obstacles.filter(o=>o.type==='purrgil');const used=new Set();
  for(const p of [second(S),S.first]){const o=pur.find(q=>!used.has(q));if(!o)break;used.add(o);
   const tg=S.ships.filter(s=>!s.destroyed&&s.owner!==p&&S.obj.otk[s.id])[0]||S.ships.filter(s=>!s.destroyed&&s.owner!==p)[0];if(!tg)continue;
   let dx=tg.x-o.x,dy=tg.y-o.y;const l=Math.hypot(dx,dy)||1;const st=Math.min(M.DIST[1],Math.max(0,l-o.r-20));dx=dx/l*st;dy=dy/l*st;
   const np=o.poly.map(q=>[q[0]+dx,q[1]+dy]);if(S.obstacles.some(q=>q!==o&&G.satOverlap(np,q.poly))||S.ships.some(s=>!s.destroyed&&G.satOverlap(np,R.basePoly(s))))continue;
   o.x+=dx;o.y+=dy;o.poly=np;
   const hit=S.ships.find(s=>!s.destroyed&&S.obj.otk[s.id]&&G.polyDist(R.basePoly(s),o.poly)<=M.DIST[0]);
   if(hit){delete S.obj.otk[hit.id];R.dealCard(S,hit,false);vt(S,1-hit.owner,1,'un purrgil alcanza a una nave marcada');if(hit.dmg.length>=hit.hmax)R.destroyShip(S,hit)}}}});


/* --- Volatile Deposits: +polvo, sin estación; crítico alternativo que daña alrededor de un obstáculo; VT por controlar asteroides --- */
Object.assign(defs.volatile_deposits,{impl:true,
 placeObs(S){A().placeObstacles(S,{types:['asteroid','asteroid','asteroid','debris','debris','dust','dust']})},
 preDamage(S,att,tgt,a){const R=A(),M=G.MM;if(!R.isShip(att)||!R.isShip(tgt))return;const any=tgt.owner===S.first;
  const crit=a.dice.filter(d=>(d.f==='C'||d.f==='HC'));if(!crit.length||(!any&&!crit.some(d=>d.c==='b')))return;const dmg=Math.ceil(crit.length/2);
  let best=null,bv=0;for(const o of S.obstacles){if(G.polyDist(R.basePoly(tgt),o.poly)>M.DIST[0])continue;let v=0;
   for(const s of S.ships)if(!s.destroyed&&G.polyDist(R.basePoly(s),o.poly)<=M.DIST[0])v+=(s.owner===att.owner?-1:1)*dmg;
   for(const q of S.sqs)if(!q.destroyed&&G.polyDist(G.circlePoly(q.x,q.y,M.SQ_R),o.poly)<=M.DIST[0])v+=(q.owner===att.owner?-1:1)*Math.min(dmg,q.hull)*0.6;
   if(v>bv){bv=v;best=o}}
  if(!best||bv<2)return;a.stdCrit=false;R.ev(S,'obj',`Volatile Deposits: explosión junto a un obstáculo (${dmg} de daño a distancia 1)`,{who:att.owner});
  for(const s of S.ships.slice())if(!s.destroyed&&G.polyDist(R.basePoly(s),best.poly)<=M.DIST[0])R.damageSimple(S,s,dmg);
  for(const q of S.sqs.slice())if(!q.destroyed&&G.polyDist(G.circlePoly(q.x,q.y,M.SQ_R),best.poly)<=M.DIST[0]){q.hull-=dmg;if(q.hull<=0){q.hull=0;R.destroySq(S,q)}}},
 endRound(S){for(const o of S.obstacles){if(o.type!=='asteroid')continue;const c=[0,0];for(const s of S.ships)if(!s.destroyed&&G.polyDist(A().basePoly(s),o.poly)<=G.MM.DIST[0])c[s.owner]+=A().def(s).cmd;
   if(c[0]>c[1])vt(S,0,1,'controla un campo de asteroides');else if(c[1]>c[0])vt(S,1,1,'controla un campo de asteroides')}}});

/* --- Ion Storm: naves lejos de obstáculos reciben ficha; crítico contra nave con ficha = VT + pierde ficha de mando/escudo --- */
Object.assign(defs.ion_storm,{impl:true,
 placeObs(S){A().placeObstacles(S,{types:['asteroid','asteroid','asteroid','debris','debris'],edge:G.MM.DIST[4]})},
 setup(S){S.obj.otk={}},
 afterMove(S,s){if(S.obj.otk[s.id])return;const lim=G.MM.DIST[s.owner===S.first?0:1];if(S.obstacles.every(o=>G.polyDist(A().basePoly(s),o.poly)>lim)){S.obj.otk[s.id]=1;A().ev(S,'obj',`${A().def(s).name} recibe una ficha de objetivo (tormenta de iones)`,{who:s.owner})}},
 preDamage(S,att,tgt,a){const R=A();if(!R.isShip(att)||!R.isShip(tgt)||!S.obj.otk[tgt.id])return;if(!a.dice.some(d=>d.f==='C'||d.f==='HC'))return;
  a.stdCrit=false;vt(S,att.owner,1,'crítico sobre nave con ficha de objetivo');const k=['nav','sq','con','rep'].find(c=>tgt.toks[c]>0);
  if(k)tgt.toks[k]=0;else if(a.tZone&&tgt.shields[a.tZone]>0)tgt.shields[a.tZone]--}});
{const R=A();const rp=R.repair;R.repair=function(S,...x){const r=rp.call(this,S,...x);if(S.obj&&S.obj.id==='ion_storm'&&S.act&&!(r&&r.err)&&S.obj.otk){const id=S.act.ship;if(S.obj.otk[id]){delete S.obj.otk[id];R.ev(S,'obj','La nave descarta su ficha de objetivo al reparar',{})}}return r}}

/* --- Targeting Beacons: 4 fichas; las naves del 2º jugador relanzan hasta 2 dados contra naves a distancia 1–2 de una ficha --- */
Object.assign(defs.targeting_beacons,{impl:true,
 setup(S){const T=S.obj.tokens,M=G.MM,y0=M.DIST[2],y1=M.H-M.DIST[2];for(let t=0;t<3000&&T.length<4;t++){const x=30+S.rn()*(M.W-60),y=y0+S.rn()*(y1-y0);
   if(S.obstacles.some(q=>G.polyDist(G.circlePoly(x,y,0.5),q.poly)<=4))continue;if(T.every(k=>Math.hypot(k.x-x,k.y-y)>M.DIST[2]))T.push({x,y})}},
 afterRoll(S,att,t,atk){const R=A();if(!R.isShip(att)||!R.isShip(t.o)||att.owner!==second(S))return;
  if(!S.obj.tokens.some(k=>G.polyDist(R.basePoly(t.o),G.circlePoly(k.x,k.y,0.5))<=G.MM.DIST[1]))return;let n=0;
  for(let i=0;i<atk.dice.length&&n<2;i++){const d=atk.dice[i];if(d.fixed)continue;if(d.f==='B'||(d.f==='A'&&atk.dice.filter(x=>x.f==='A').length>1)){atk.dice[i]=R.rollDie(S,d.c);n++}}
  if(n)R.ev(S,'obj',`Targeting Beacons: relanza ${n} dado(s)`,{who:att.owner})}});

/* --- Infested Fields (parcial: sin exogorths): ficha en cada obstáculo; quien lo solapa la retira y gana 1 VT --- */
Object.assign(defs.infested_fields,{impl:true,partial:true,
 placeObs(S){A().placeObstacles(S,{types:['asteroid','asteroid','asteroid','debris','debris']});for(const o of S.obstacles)o.tok=1},
 overlap(S,s,o){if(o.tok){o.tok=0;vt(S,s.owner,1,'retira la ficha de un obstáculo')}}});

/* --- Doomed Station: grieta gravitatoria al centro; los obstáculos derivan hacia ella; VT por controlar la estación --- */
Object.assign(defs.doomed_station,{impl:true,
 placeObs(S){const M=G.MM,R=A();R.placeObstacles(S,{types:['rift']});const rf=S.obstacles[0];if(rf){const dx=M.W/2-rf.x,dy=M.H/2-rf.y;rf.x+=dx;rf.y+=dy;rf.poly=rf.poly.map(p=>[p[0]+dx,p[1]+dy])}
  R.placeObstacles(S,{types:['asteroid','asteroid','asteroid','debris','debris']});R.placeObstacles(S,{types:['station'],edge:M.DIST[4]})},
 overlap(S,s,o){if(o.type==='rift'){s.speed=0;A().ev(S,'obj',`${A().def(s).name} solapa la grieta gravitatoria: velocidad 0`,{who:s.owner})}},
 endRound(S){const R=A(),M=G.MM;const rf=S.obstacles.find(o=>o.type==='rift');if(rf){const moved=new Set();
   for(const p of [second(S),S.first]){const c=S.obstacles.filter(o=>o!==rf&&!moved.has(o));if(!c.length)break;
    const o=c.sort((a,b)=>Math.hypot(a.x-rf.x,a.y-rf.y)-Math.hypot(b.x-rf.x,b.y-rf.y))[p===second(S)?c.length-1:0];moved.add(o);
    let dx=rf.x-o.x,dy=rf.y-o.y;const l=Math.hypot(dx,dy)||1,st=Math.min(M.DIST[1],l);dx=dx/l*st;dy=dy/l*st;o.x+=dx;o.y+=dy;o.poly=o.poly.map(q=>[q[0]+dx,q[1]+dy]);
    if(G.polyDist(o.poly,rf.poly)<=0){S.obstacles.splice(S.obstacles.indexOf(o),1);R.ev(S,'obj',`Un obstáculo (${o.type}) es engullido por la grieta gravitatoria`,{})}}}
  const st=S.obstacles.find(o=>o.type==='station');if(!st)return;const c=[0,0];for(const s of S.ships)if(!s.destroyed&&G.polyDist(R.basePoly(s),st.poly)<=M.DIST[0])c[s.owner]+=R.def(s).cmd;
  if(c[0]>c[1])vt(S,0,1,'controla la estación');else if(c[1]>c[0])vt(S,1,1,'controla la estación')}});


/* --- Rift Assault: grieta gravitatoria; fichas sobre naves lejos de obstáculos que luego dan VT y cambian un dado --- */
Object.assign(defs.rift_assault,{impl:true,
 placeObs(S){A().placeObstacles(S,{types:['asteroid','asteroid','asteroid','debris','debris','rift']})},
 setup(S){S.obj.otk={}},
 overlap(S,s,o){if(o.type==='rift'){s.speed=0;A().ev(S,'obj',`${A().def(s).name} solapa la grieta gravitatoria: velocidad 0`,{who:s.owner})}},
 preDamage(S,att,tgt,a){const R=A();if(!R.isShip(att)||!R.isShip(tgt)||!a.dice.length)return;
  if(S.obj.otk[tgt.id]){delete S.obj.otk[tgt.id];let i=a.dice.findIndex(d=>d.f==='B'&&!d.fixed);if(i<0)i=a.dice.findIndex(d=>d.f==='A'&&!d.fixed);
   if(i>=0){const d=a.dice[i];d.f=(att.owner===second(S)&&d.c!=='b')?'HC':'H'}
   vt(S,att.owner,1,'descarta la ficha de objetivo del defensor');return}
  if(S.obstacles.some(o=>G.polyDist(R.basePoly(tgt),o.poly)<=G.MM.DIST[0]))return;const i=a.dice.findIndex(d=>d.f==='B');if(i<0)return;
  a.dice.splice(i,1);S.obj.otk[tgt.id]=1;R.ev(S,'obj',`${R.def(tgt).name} recibe una ficha de objetivo (Rift Assault)`,{who:att.owner})},
 endRound(S){const R=A(),rf=S.obstacles.find(o=>o.type==='rift');if(!rf)return;for(const s of S.ships.slice()){if(s.destroyed||s.speed>1)continue;
   if(G.polyDist(R.basePoly(s),rf.poly)<=G.MM.DIST[1]){R.dealCard(S,s,false);R.ev(S,'damage',`${R.def(s).name} sufre 1 carta de daño por la grieta gravitatoria`,{who:s.owner});if(s.dmg.length>=s.hmax)R.destroyShip(S,s)}}}});

/* --- Hyperspace Migration: purrgil que cruzan el tablero; fichas sobre naves cercanas que dan VT --- */
Object.assign(defs.hyperspace_migration,{impl:true,
 placeObs(S){A().placeObstacles(S,{types:['asteroid','asteroid','asteroid','debris','debris']})},
 setup(S){const M=G.MM,y=M.H/2+(S.rn()-0.5)*M.DIST[3];S.obj.tokens.push({x:M.DIST[0]*0.6,y},{x:M.W-M.DIST[0]*0.6,y:M.H-y});S.obj.otk={};S.obj.pur=0},
 afterDeploy(S){this.spawn(S)},
 spawn(S){const t=S.obj.tokens[S.obj.purTok||0],M=G.MM;if(!t||S.obj.pur>=2)return;S.obj.pur++;const r=30,x=t.x+r+10,y=t.y+(S.obj.pur===1?-1:1)*20,poly=[];for(let i=0;i<7;i++){const an=i/7*6.283,q=r*(0.85+0.3*S.rn());poly.push([x+q*Math.cos(an),y+q*Math.sin(an)])}
  S.obstacles.push({type:'purrgil',x,y,r,poly});A().ev(S,'obj','Aparece un purrgil en migración',{})},
 endRound(S){const R=A(),M=G.MM,pur=()=>S.obstacles.filter(o=>o.type==='purrgil');
  for(const s of S.ships){if(s.destroyed)continue;if(S.obj.otk[s.id]){delete S.obj.otk[s.id];vt(S,s.owner,1,'ficha de migración')}
   else if(pur().some(o=>G.polyDist(R.basePoly(s),o.poly)<=M.DIST[0]))S.obj.otk[s.id]=1}
  const g=S.obj.tokens[1-(S.obj.purTok||0)];if(g)for(const o of pur()){let dx=g.x-o.x,dy=g.y-o.y;const l=Math.hypot(dx,dy)||1,st=Math.min(M.DIST[1],l);dx=dx/l*st;dy=dy/l*st;o.x+=dx;o.y+=dy;o.poly=o.poly.map(q=>[q[0]+dx,q[1]+dy]);
   if(Math.hypot(g.x-o.x,g.y-o.y)<=o.r+6)S.obstacles.splice(S.obstacles.indexOf(o),1)}
  if(S.round===2)this.spawn(S)}});


/* --- v42: Asteroid Tactics (parcial: sin exogorths) --- */
Object.assign(defs.asteroid_tactics,{impl:true,partial:true,
 placeObs(S){A().placeObstacles(S,{types:['asteroid','asteroid','asteroid','debris','debris']})},
 noEffect(S,s,o){return s.owner===second(S)&&o.type==='asteroid'},
 overlap(S,s,o){if(o.type!=='asteroid')return;const t=(s.def||[]).find(t=>t.st==='exh'&&(s.owner===second(S)||t.t!=='brace'));
  if(t){t.st='ready';A().ev(S,'obj',`${A().def(s).name} recupera una ficha de defensa en el campo de asteroides`,{who:s.owner})}}});

/* --- Blockade Run: fichas en las naves del 2º jugador; VT final si están en la zona de despliegue del 1º --- */
const inZone=(S,s,p)=>{const M=G.MM,y=s.y;return p===0?y>=M.H-M.DZ():y<=M.DZ()};
Object.assign(defs.blockade_run,{impl:true,
 placeObs(S){A().placeObstacles(S,{edge:G.MM.DIST[1]*1})},
 setup(S){S.obj.otk={};for(const s of S.ships)if(s.owner===second(S))S.obj.otk[s.id]=1},
 afterDeploy(S){for(const s of S.ships)if(s.owner===second(S))S.obj.otk[s.id]=1},
 onDestroyed(S,s){},
 endGame(S){for(const s of S.ships){if(!s.destroyed&&S.obj.otk[s.id]&&inZone(S,s,S.first))vt(S,second(S),1,'nave con ficha en la zona de despliegue enemiga')}}});
{const R=A();const dsh=R.destroyShip;R.destroyShip=function(S,s){const w=!s.destroyed&&S.obj&&S.obj.id==='blockade_run'&&S.obj.otk&&S.obj.otk[s.id];const r=dsh.call(this,S,s);if(w)vt(S,S.first,1,'destruye una nave con ficha de objetivo');return r}}

/* --- Planetary Ion Cannon: 3 fichas; al final de la fase de mando el 2º jugador dispara a una nave a distancia 1-3 de una ficha --- */
Object.assign(defs.planetary_ion_cannon,{impl:true,
 setup(S){const T=S.obj.tokens,M=G.MM;for(let t=0;t<4000&&T.length<3;t++){const x=40+S.rn()*(M.W-80),y=M.DIST[4]+S.rn()*(M.H-2*M.DIST[4]);
   if(S.obstacles.some(q=>G.polyDist(G.circlePoly(x,y,0.5),q.poly)<=2))continue;if(T.every(k=>Math.hypot(k.x-x,k.y-y)>M.DIST[1]))T.push({x,y})}},
 cmdEnd(S){const R=A(),M=G.MM,T=S.obj.tokens;if(!T.length)return;let best=null,bs=-1;
  for(const k of T)for(const s of S.ships){if(s.destroyed||s.owner===second(S))continue;const d=G.polyDist(R.basePoly(s),G.circlePoly(k.x,k.y,0.5));
   if(d>M.DIST[2]||d<M.DIST[0]*0)continue;const sc=s.hmax-s.dmg.length+R.def(s).pts/20;if(sc>bs){bs=sc;best=[k,s]}}
  if(!best)return;const [k,s]=best;T.splice(T.indexOf(k),1);
  const dice=[0,1,2,3].map(()=>R.rollDie(S,'b'));let n=0,crit=false;for(const d of dice){if(d.f==='H')n++;else if(d.f==='HC'||d.f==='C'){n++;crit=true}}
  R.ev(S,'obj',`Cañón de iones planetario dispara a ${R.def(s).name}: ${n} de daño`,{who:second(S)});
  if(n)R.damageSimple(S,s,n);if(crit){const t=(s.def||[]).find(t=>t.st==='ready');if(t){t.st='exh';R.ev(S,'obj','El impacto crítico agota una ficha de defensa',{who:s.owner})}}
  if(s.dmg.length>=s.hmax)R.destroyShip(S,s)}});

/* --- Station Assault (parcial: estaciones sin armas, indestructibles hasta que haya reglas de ataque a estaciones) --- */
Object.assign(defs.station_assault,{impl:true,partial:true,
 placeObs(S){const R=A();R.placeObstacles(S,{types:['asteroid','asteroid','asteroid','debris','debris']});R.placeObstacles(S,{types:['station','station'],edge:G.MM.DIST[2]})},
 noEffect(S,s,o){return s.owner===S.first&&o.type==='station'},
 endGame(S){const n=S.obstacles.filter(o=>o.type==='station'&&!o.destroyed).length;const d=S.obstacles.filter(o=>o.type==='station'&&o.destroyed).length;
  if(n)vt(S,second(S),n,'estaciones no destruidas');if(d)vt(S,S.first,d,'estaciones destruidas')}});


/* --- Surprise Attack (parcial: sin restricciones de despliegue): 3 diales; fichas de incursión sobre las naves del 1º --- */
Object.assign(defs.surprise_attack,{impl:true,partial:true,
 setup(S){const C=['nav','sq','con','rep'];S.obj.stack=[0,1,2].map(()=>C[Math.floor(S.rn()*4)]);S.obj.raid={}},
 cmdEnd(S){if(S.round>3||!S.obj.stack.length)return;const c=S.obj.stack.shift();A().ev(S,'obj',`Ataque sorpresa: el 2º jugador revela ${c}; las naves del 1º ganan ficha de incursión`,{who:second(S)});
  for(const s of S.ships)if(!s.destroyed&&s.owner===S.first)(S.obj.raid[s.id]=S.obj.raid[s.id]||[]).push(c)},
 reveal(S,s){const r=S.obj.raid&&S.obj.raid[s.id];if(!r||!s.rev)return;const i=r.indexOf(s.rev);if(i<0)return;r.splice(i,1);
  A().ev(S,'obj',`${A().def(s).name} descarta una ficha de incursión: el dial revelado no tiene efecto`,{who:s.owner});s.rev=null}});

/* --- Fleet Ambush / Rift Ambush / Hyperspace Assault: sólo preparación de obstáculos (reglas de despliegue aún no modeladas) --- */
Object.assign(defs.fleet_ambush,{impl:true,partial:true});
Object.assign(defs.rift_ambush,{impl:true,partial:true,
 placeObs(S){A().placeObstacles(S,{types:['asteroid','asteroid','asteroid','debris','debris','rift','dust','dust']})},
 overlap(S,s,o){if(o.type==='rift'){s.speed=0;A().ev(S,'obj',`${A().def(s).name} solapa la grieta gravitatoria: velocidad 0`,{who:s.owner})}}});


/* --- Volatile Cargo --- */
Object.assign(defs.volatile_cargo,{impl:true,
 placeObs(S){A().placeObstacles(S,{types:['asteroid','asteroid','asteroid','debris','debris']})},
 setup(S){const o=S.obj;o.otk={};o.sqk={};const p=second(S);const sh=S.ships.filter(s=>s.owner===p).sort((a,b)=>A().def(b).pts-A().def(a).pts);
  const sq=S.sqs.filter(q=>q.owner===p);let n=0;if(sh.length){o.otk[sh[0].id]=1;n++}
  for(const q of sq.slice().reverse()){if(n>=3)break;o.sqk[q.id]=1;n++}for(const s of sh.slice(1)){if(n>=3)break;o.otk[s.id]=1;n++}
  if(n<3)vt(S,S.first,3-n,'fichas de objetivo sin asignar')},
 preDamage(S,att,tgt,a){const R=A(),o=S.obj;const k=R.isShip(tgt)?o.otk[tgt.id]:o.sqk[tgt.id];if(!k)return;
  o.hits=a.dice.filter(d=>d.f==='H'||d.f==='HC').length;o.dfd=tgt.id;if(R.isShip(tgt))a.owReduce=1;else if(a.sqReduce!==undefined)a.sqReduce=1},
 endGame(S){const M=G.MM,p=second(S),R=A();for(const s of S.ships)if(!s.destroyed&&S.obj.otk[s.id]&&(S.first===0?s.y>=M.H-M.DIST[2]:s.y<=M.DIST[2]))vt(S,p,2,'nave objetivo cerca del borde enemigo');
  for(const q of S.sqs)if(!q.destroyed&&S.obj.sqk[q.id]&&(S.first===0?q.y>=M.H-M.DIST[2]:q.y<=M.DIST[2]))vt(S,p,2,'escuadrón objetivo cerca del borde enemigo')}});
{const R=A();const boom=(S,x,isShip)=>{const o=S.obj;if(!o||o.id!=='volatile_cargo')return;const k=isShip?o.otk[x.id]:o.sqk[x.id];if(!k||o.dfd!==x.id)return;o.dfd=null;
  const dmg=Math.ceil((o.hits||0)/2);R.ev(S,'obj',`Carga volátil: explosión (${dmg} de daño alrededor)`,{});
  for(const s of S.ships.slice())if(!s.destroyed&&s!==x&&G.polyDist(R.basePoly(s),isShip?R.basePoly(x):G.circlePoly(x.x,x.y,G.MM.SQ_R))<=G.MM.DIST[1]&&dmg){R.damageSimple(S,s,dmg);if(s.dmg.length>=s.hmax)R.destroyShip(S,s)}
  for(const q of S.sqs.slice())if(!q.destroyed&&q!==x&&G.polyDist(G.circlePoly(q.x,q.y,G.MM.SQ_R),isShip?R.basePoly(x):G.circlePoly(x.x,x.y,G.MM.SQ_R))<=G.MM.DIST[1]&&dmg){q.hull-=dmg;if(q.hull<=0){q.hull=0;R.destroySq(S,q)}}
  vt(S,S.first,1,'destruye un objetivo de carga volátil')};
 const ds=R.destroyShip,dq=R.destroySq;
 R.destroyShip=function(S,s){const w=!s.destroyed;const r=ds.call(this,S,s);if(w)boom(S,s,true);return r};
 R.destroySq=function(S,q){const w=!q.destroyed;const r=dq.call(this,S,q);if(w)boom(S,q,false);return r}}

/* --- Abandoned Mining Facility (parcial: sin gasto de ingeniería para ganar fichas de victoria) --- */
Object.assign(defs.abandoned_mining_facility,{impl:true,partial:true,
 placeObs(S){const M=G.MM,R=A();R.placeObstacles(S,{types:['station']});const st=S.obstacles[0];if(st){const dx=M.W/2-st.x,dy=M.H/2-st.y;st.x+=dx;st.y+=dy;st.poly=st.poly.map(p=>[p[0]+dx,p[1]+dy])}
  R.placeObstacles(S,{types:['purrgil','purrgil','dust','dust']})}});

/* --- Steal Supplies (parcial: sólo naves, no escuadrones) --- */
Object.assign(defs.steal_supplies,{impl:true,partial:true,
 placeObs(S){const R=A();R.placeObstacles(S,{types:['asteroid','asteroid','asteroid','debris','debris']});R.placeObstacles(S,{types:['station'],edge:G.MM.DIST[4]})},
 setup(S){S.obj.pool=6;S.obj.otk={}},
 reveal(S,s){const o=S.obj;if(s.owner!==S.first||!o.pool)return;const st=S.obstacles.find(x=>x.type==='station');if(!st||G.polyDist(A().basePoly(s),st.poly)>G.MM.DIST[0])return;
  const cap=A().def(s).cmd-(o.otk[s.id]||0);const n=Math.min(cap,o.pool,1);if(n>0){o.pool-=n;o.otk[s.id]=(o.otk[s.id]||0)+n;A().ev(S,'obj',`${A().def(s).name} roba suministros`,{who:s.owner})}},
 endGame(S){const o=S.obj;let a=0;for(const s of S.ships){if(s.destroyed||s.owner!==S.first||!o.otk[s.id])continue;
   if(S.ships.every(e=>e.destroyed||e.owner===S.first||G.polyDist(A().basePoly(s),A().basePoly(e))>G.MM.DIST[1]))a+=o.otk[s.id]}
  if(a)vt(S,S.first,a,'suministros lejos de naves enemigas');if(o.pool)vt(S,second(S),o.pool,'suministros en la carta')}});
{const R=A();const ds=R.destroyShip;const prev=R.destroyShip;R.destroyShip=function(S,s){const k=!s.destroyed&&S.obj&&S.obj.id==='steal_supplies'&&S.obj.otk&&S.obj.otk[s.id];const r=prev.call(this,S,s);if(k)vt(S,second(S),1,'destruye una nave con suministros');return r}}


/* --- v45: escuadrones extra / reserva --- */
const baseSqs=(fac,min,max)=>Object.keys(G.SQUADS).filter(k=>{const d=G.SQUADS[k];return /base$/.test(d.card||'')&&(!fac||d.faction===fac)&&d.pts>=min&&d.pts<=max});
const addSq=(S,owner,k,reserve)=>{const d=G.SQUADS[k];const q={id:S.nextId++,owner,key:k,x:0,y:0,hull:d.hull,activated:false,destroyed:false,def:(d.def||[]).map(t=>({t,st:'ready'}))};if(reserve){q.destroyed=true;q.reserve=true;q.x=-9999;q.y=-9999}S.sqs.push(q);return q};
{const R=A();const sc=R.score;R.score=function(S){const keep=S.sqs.filter(q=>q.reserve&&q.destroyed);keep.forEach(q=>q.destroyed=false);const r=sc.call(this,S);keep.forEach(q=>q.destroyed=true);return r}}
const deployRes=(S,q,x,y,owner)=>{q.reserve=false;q.destroyed=false;if(owner!==undefined)q.owner=owner;q.x=x;q.y=y;q.activated=false;A().ev(S,'obj',`${A().sdef(q).name} se despliega`,{who:q.owner})};

/* --- Pilot Defection: 3 escuadrones enemigos para el 2º jugador; uno cambia de bando --- */
Object.assign(defs.pilot_defection,{impl:true,
 placeObs(S){A().placeObstacles(S,{types:['asteroid','asteroid','asteroid','debris','debris']})},
 setup(S){const f=S.players[second(S)].faction||(S.ships.find(s=>s.owner===second(S))&&A().def(S.ships.find(s=>s.owner===second(S))).faction);
  const opp=f==='empire'?'rebel':'empire';const c=baseSqs(opp,0,15);S.obj.def=null;S.obj.cand=[];
  for(let i=0,pts=0;i<3&&c.length;i++){const k=c[Math.floor(S.rn()*c.length)];if(pts+G.SQUADS[k].pts>40)continue;pts+=G.SQUADS[k].pts;S.obj.cand.push(addSq(S,second(S),k).id)}},
 cmdEnd(S){const o=S.obj;if(o.def||S.round<2)return;const c=o.cand.map(id=>A().byId(S,id)).filter(q=>q&&!q.destroyed);if(!c.length)return;
  const sh=S.ships.filter(s=>!s.destroyed&&s.owner===S.first);const q=c.sort((a,b)=>Math.min(...sh.map(s=>Math.hypot(s.x-a.x,s.y-a.y)))-Math.min(...sh.map(s=>Math.hypot(s.x-b.x,s.y-b.y))))[0];
  q.owner=S.first;o.def=q.id;A().ev(S,'obj',`${A().sdef(q).name} deserta y se une al primer jugador`,{who:S.first})},
 endGame(S){const o=S.obj,R=A();const q=o.def&&R.byId(S,o.def);if(!q||q.destroyed)return;const near=(a,b,d)=>G.polyDist(G.circlePoly(a.x,a.y,G.MM.SQ_R),b)<=d;
  const ok=S.ships.some(s=>!s.destroyed&&s.owner===S.first&&near(q,R.basePoly(s),G.MM.DIST[0]));
  const bad=S.ships.some(s=>!s.destroyed&&s.owner!==S.first&&near(q,R.basePoly(s),G.MM.DIST[0]))||S.sqs.some(e=>!e.destroyed&&e.owner!==S.first&&e!==q&&Math.hypot(e.x-q.x,e.y-q.y)<=G.MM.DIST[0]+2*G.MM.SQ_R);
  if(ok&&!bad)vt(S,S.first,1,'el desertor está a salvo con la flota')}});
{const R=A();const dq=R.destroySq;R.destroySq=function(S,q){const w=!q.destroyed&&S.obj&&S.obj.id==='pilot_defection'&&S.obj.def===q.id;const r=dq.call(this,S,q);if(w)vt(S,second(S),1,'destruye al desertor');return r}}

/* --- Prototype Recovery (parcial: la tirada se hace al revelar Escuadrones junto a la ficha; sin bonus de daño del prototipo) --- */
Object.assign(defs.prototype_recovery,{impl:true,partial:true,
 setup(S){const M=G.MM,o=S.obj;o.tokens.push({x:M.W/2,y:M.H/2});const c=baseSqs(null,8,20).filter(k=>G.SQUADS[k].faction===(S.players[second(S)].faction||G.SQUADS[k].faction));
  const k=c.length?c[Math.floor(S.rn()*c.length)]:baseSqs(null,8,20)[0];o.proto=addSq(S,second(S),k,true).id;o.protoOwner=null},
 reveal(S,s){const o=S.obj,R=A();if(o.protoOwner!==null||s.rev!=='sq')return;const t=o.tokens[0];if(!t||G.polyDist(R.basePoly(s),G.circlePoly(t.x,t.y,0.5))>G.MM.DIST[0])return;
  const d=R.rollDie(S,'b');const win=s.owner===S.first?(d.f==='H'||d.f==='HC'||d.f==='C'):(d.f==='A');
  R.ev(S,'obj',`${R.def(s).name} intenta recuperar el prototipo (${win?'éxito':'fallo'})`,{who:s.owner});if(!win)return;
  const q=R.byId(S,o.proto);o.protoOwner=s.owner;deployRes(S,q,t.x+G.MM.SQ_R*2,t.y,s.owner);o.tokens.length=0},
 endGame(S){const o=S.obj,q=o.proto&&A().byId(S,o.proto);if(q&&!q.destroyed&&!q.reserve&&o.protoOwner!==null)vt(S,o.protoOwner,1,'el prototipo sigue en juego')}});


/* --- v46 --- */
Object.assign(defs.asteroids,{impl:true,
 placeObs(S){A().placeObstacles(S,{types:['asteroid','asteroid','asteroid','asteroid','asteroid','asteroid','debris','debris']})},
 noEffect(S,s,o){return s.owner===second(S)&&o.type==='asteroid'}});
Object.assign(defs.nebula_outskirts,{impl:true,
 placeObs(S){A().placeObstacles(S,{types:['debris','debris','station','dust','dust']})},
 dialMod(S,s){return s.owner===S.first?1:-1}});
Object.assign(defs.double_agent,{impl:true,partial:false,
 placeObs(S){A().placeObstacles(S,{types:['asteroid','asteroid','asteroid','debris','debris']})},
 afterDeploy(S){const sh=S.ships.filter(s=>s.owner===second(S)).sort((a,b)=>A().def(b).pts-A().def(a).pts)[0];S.obj.otk={};if(sh){S.obj.ag=sh.id;A().ev(S,'obj',`${A().def(sh).name} es la nave objetivo (agente doble)`,{who:sh.owner})}},
 reveal(S,s){if(S.obj.ag!==s.id||!s.rev||s.toks[s.rev]>0)return;s.toks[s.rev]=1;A().ev(S,'obj',`${A().def(s).name} gana una ficha ${s.rev} sin gastar el dial`,{who:s.owner});A().tokOver(S,s,s.rev)},
 afterMove(S,s){const o=S.obj,t=o.tokens[0];if(!t||s.id===o.ag)return;if(G.polyDist(A().basePoly(s),G.circlePoly(t.x,t.y,0.5))>0)return;o.tokens.length=0;o.ag=s.id;vt(S,s.owner,1,'recoge el agente doble')}});
{const R=A();const ds=R.destroyShip;R.destroyShip=function(S,s){const w=!s.destroyed&&S.obj&&S.obj.id==='double_agent'&&S.obj.ag===s.id;const r=ds.call(this,S,s);
  if(w){vt(S,1-s.owner,1,'destruye la nave objetivo');S.obj.ag=null;S.obj.tokens.push({x:s.x+(s.owner?-1:1)*30,y:s.y})}return r}}
Object.assign(defs.independent_station,{impl:true,partial:true,
 placeObs(S){const R=A();R.placeObstacles(S,{types:['asteroid','asteroid','asteroid','dust','dust']});R.placeObstacles(S,{types:['station'],edge:G.MM.DIST[4]})},
 noEffect(S,s,o){return o.type==='station'},
 cmdEnd(S){const R=A(),M=G.MM,st=S.obstacles.find(o=>o.type==='station');if(!st)return;
  const tg=S.ships.filter(s=>!s.destroyed&&s.owner===S.first).map(s=>[s,G.polyDist(R.basePoly(s),st.poly)]).sort((a,b)=>a[1]-b[1])[0];
  if(tg&&tg[1]<=M.DIST[2]){const d=[...[0,1,2,3].map(()=>R.rollDie(S,'r')),...[0,1].map(()=>R.rollDie(S,'b'))];let n=0;for(const x of d){if(x.f==='H'||x.f==='C')n++;else if(x.f==='HC')n+=2}
   R.ev(S,'obj',`La estación armada dispara a ${R.def(tg[0]).name}: ${n} de daño`,{who:second(S)});if(n)R.damageSimple(S,tg[0],n);if(tg[0].dmg.length>=tg[0].hmax)R.destroyShip(S,tg[0]);return}
  for(const q of S.sqs.slice())if(!q.destroyed&&q.owner===S.first&&G.polyDist(G.circlePoly(q.x,q.y,M.SQ_R),st.poly)<=M.DIST[1]){const x=R.rollDie(S,'b');const n=(x.f==='H'||x.f==='C'||x.f==='HC')?1:0;if(n){q.hull-=n;if(q.hull<=0){q.hull=0;R.destroySq(S,q)}}}}});


/* --- v47 --- */
Object.assign(defs.show_of_force,{impl:true,partial:true,
 placeObs:defs.station_assault.placeObs,noEffect:defs.station_assault.noEffect,endGame:defs.station_assault.endGame});
Object.assign(defs.hyperlane_raid,{impl:true,
 placeObs(S){A().placeObstacles(S,{edge:G.MM.DIST[1]})},
 setup(S){S.obj.otk={};S.obj.sqk={}},
 afterDeploy(S){const o=S.obj,p=second(S);let n=0;for(const s of S.ships.filter(s=>s.owner===p)){if(n>=4)break;o.otk[s.id]=1;n++}
  for(const q of S.sqs.filter(q=>q.owner===p)){if(n>=4)break;o.sqk[q.id]=1;n++}if(n<4)vt(S,S.first,4-n,'fichas sin asignar')},
 endGame(S){for(const s of S.ships)if(!s.destroyed&&S.obj.otk[s.id]&&inZone(S,s,S.first))vt(S,second(S),1,'nave con ficha cerca del borde enemigo')}});
{const R=A();const ds=R.destroyShip,dq=R.destroySq;
 R.destroyShip=function(S,s){const w=!s.destroyed&&S.obj&&S.obj.id==='hyperlane_raid'&&S.obj.otk&&S.obj.otk[s.id];const r=ds.call(this,S,s);if(w)vt(S,S.first,1,'destruye una nave con ficha');return r};
 R.destroySq=function(S,q){const w=!q.destroyed&&S.obj&&S.obj.id==='hyperlane_raid'&&S.obj.sqk&&S.obj.sqk[q.id];const r=dq.call(this,S,q);if(w)vt(S,S.first,1,'destruye un escuadrón con ficha');return r}}
Object.assign(defs.base_defense_ion_cannon,{impl:true,partial:true,
 setup(S){const T=S.obj.tokens,M=G.MM;for(let t=0;t<3000&&T.length<3;t++)T.push({x:20+S.rn()*(M.W-40),y:20+S.rn()*(M.H-40)})},
 cmdEnd:defs.planetary_ion_cannon.cmdEnd});
Object.assign(defs.base_defense_fighter_wing,{impl:true,
 setup(S){const p=second(S),f=S.players[p].faction;const c=baseSqs(f,0,40);let pts=0;S.obj.extra=[];
  for(let i=0;i<12&&c.length;i++){const k=c[Math.floor(S.rn()*c.length)];if(pts+G.SQUADS[k].pts>40)continue;pts+=G.SQUADS[k].pts;S.obj.extra.push(addSq(S,p,k).id)}}});


/* --- v48 --- */
Object.assign(defs.base_defense_armed_station,{impl:true,partial:true,
 placeObs:defs.independent_station.placeObs,noEffect:(S,s,o)=>s.owner===S.first&&o.type==='station',cmdEnd:defs.independent_station.cmdEnd});
Object.assign(defs.holonet_override,{impl:true,partial:true,
 placeObs(S){const R=A();R.placeObstacles(S,{types:['asteroid','asteroid','asteroid','debris','debris']});R.placeObstacles(S,{types:['station'],edge:G.MM.DIST[4]})},
 noEffect(S,s,o){return o.type==='station'},
 setup(S){S.obj.pool=0},
 reveal(S,s){const o=S.obj,R=A(),st=S.obstacles.find(x=>x.type==='station');if(!st||s.rev!=='rep'||G.polyDist(R.basePoly(s),st.poly)>G.MM.DIST[1])return;
  const n=Math.max(1,Math.floor((R.def(s).eng||1)/2));
  if(s.owner===S.first){o.pool+=n;R.ev(S,'obj',`${R.def(s).name} coloca ${n} ficha(s) de objetivo (HoloNet)`,{who:s.owner})}
  else{const m=Math.min(n,o.pool);if(m){o.pool-=m;vt(S,s.owner,m,'retira fichas de HoloNet')}}},
 endGame(S){if(S.obj.pool)vt(S,S.first,S.obj.pool,'fichas de HoloNet en la carta')}});
/* Hired Scum / Recruit Allies / Hyperspace Assault: requieren escuadrones irregulares (sin datos en los archivos) o reserva de naves: no implementados */

/* helpers de dados */
const bestCol=pool=>pool.includes('r')?'r':pool.includes('k')?'k':pool.includes('b')?'b':null;
const shipsOf=(S,p)=>S.ships.filter(s=>s.owner===p);

/* --- Opening Salvo: cada nave tiene ficha; en su primer ataque contra nave la descarta y añade 2 dados --- */
Object.assign(defs.opening_salvo,{impl:true,
 setup(S){S.obj.used={}},
 poolMod(S,att,tgt,pool){if(S.obj.used[att.id])return;S.obj.used[att.id]=1;
  if(att.owner===S.first){pool.push('r','r')}else{const R=A(),sh=!!(tgt&&tgt.shields&&Object.values(tgt.shields).some(v=>v>0));const c=['k','r','b'].sort((x,y)=>(R.dieEV?R.dieEV(y,sh)-R.dieEV(x,sh):0))[0]||'r';pool.push(c,c)} /* RRG aclaración: los dados del segundo jugador pueden ser de cualquier color, sin importar el alcance */
  A().ev(S,'obj',`${A().def(att).name} descarta su ficha de objetivo: +2 dados`,{who:att.owner})},
 score(S,sc){for(const p of [0,1])for(const s of shipsOf(S,1-p))if(!s.destroyed&&s.dmg.length>0)sc[p]+=Math.ceil(A().def(s).pts/2)}});

/* --- Most Wanted: naves objetivo (la más cara de cada flota); +1 dado contra ellas; coste doble al destruirlas --- */
Object.assign(defs.most_wanted,{impl:true,
 setup(S){const sec=1-S.first; // RRG (errata): el segundo jugador elige 1 nave suya y 1 del primer jugador; elige la suya más barata y la rival más cara
  const pick=(p,asc)=>shipsOf(S,p).sort((a,b)=>asc?A().def(a).pts-A().def(b).pts:A().def(b).pts-A().def(a).pts)[0];
  S.obj.objShips=[pick(sec,true),pick(S.first,false)].filter(Boolean).map(s=>s.id);
  for(const id of S.obj.objShips)A().ev(S,'obj',`${A().def(A().byId(S,id)).name} es nave objetivo`,{who:A().byId(S,id).owner})},
 poolMod(S,att,tgt,pool){if(!S.obj.objShips.includes(tgt.id))return;const c=bestCol(pool);if(c)pool.push(c)},
 score(S,sc){for(const id of S.obj.objShips){const s=A().byId(S,id);if(s&&s.destroyed)sc[1-s.owner]+=A().def(s).pts}}});


/* --- Intel Sweep: 5 fichas en el centro; la nave objetivo de cada jugador las recoge al revelar dial; +75 al que tenga más VT --- */
Object.assign(defs.intel_sweep,{impl:true,
 setup(S){const T=S.obj.tokens,M=G.MM,y0=M.DIST[4]+8,y1=M.H-M.DIST[4]-8;
  for(let t=0;t<2000&&T.length<5;t++){const x=20+S.rn()*(M.W-40),y=y0+S.rn()*(y1-y0);
   if(S.obstacles.some(q=>G.polyDist(G.circlePoly(x,y,0.5),q.poly)<=6))continue;
   if(T.every(k=>Math.hypot(k.x-x,k.y-y)>M.DIST[2]+4))T.push({x,y})}
  S.obj.objShips=[0,1].map(p=>S.ships.filter(s=>s.owner===p).sort((a,b)=>A().def(b).pts-A().def(a).pts)[0]).filter(Boolean).map(s=>s.id)},
 reveal(S,s){if(!S.obj.objShips.includes(s.id))return;const T=S.obj.tokens;
  const i=T.findIndex(t=>nearTok(s,t));if(i<0)return;T.splice(i,1);vt(S,s.owner,1,'recoge una ficha de inteligencia')},
 score(S,sc){const v=S.obj.vt;if(v[0]>v[1])sc[0]+=75;else if(v[1]>v[0])sc[1]+=75}});


/* --- Sensor Net: 4 fichas; quien revela dial a distancia 1 de alguna gana 1 VT y el rival aleja una ficha --- */
Object.assign(defs.sensor_net,{impl:true,
 setup(S){const T=S.obj.tokens,M=G.MM,y0=M.DIST[4]+8,y1=M.H-M.DIST[4]-8;
  for(let t=0;t<2000&&T.length<4;t++){const x=20+S.rn()*(M.W-40),y=y0+S.rn()*(y1-y0);
   if(S.obstacles.some(q=>G.polyDist(G.circlePoly(x,y,0.5),q.poly)<=6))continue;
   if(T.every(k=>Math.hypot(k.x-x,k.y-y)>M.DIST[2]+4))T.push({x,y})}},
 reveal(S,s){const near=S.obj.tokens.filter(t=>nearTok(s,t));if(!near.length)return;
  vt(S,s.owner,1,'sensor net');const t=near[0],M=G.MM;
  const reach=(1-s.owner===S.first)?M.DIST[1]:M.DIST[3]; // el rival mueve la ficha: 1º hasta dist 2, 2º hasta dist 4
  let dx=t.x-s.x,dy=t.y-s.y;const l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;
  t.x=Math.min(M.W-10,Math.max(10,t.x+dx*reach));t.y=Math.min(M.H-10,Math.max(10,t.y+dy*reach))}});


/* --- Fleet in Being: fichas por nave; al ser objetivo de un ataque se gasta una para recuperar una ficha de defensa agotada --- */
Object.assign(defs.fleet_in_being,{impl:true,
 setup(S){S.obj.otk={};const f=S.first;for(const s of S.ships)S.obj.otk[s.id]=s.owner===f?1:(A().def(s).cmd||1)},
 poolMod(S,att,tgt,pool){const n=S.obj.otk[tgt.id];if(!n)return;const t=tgt.def.find(d=>d.st==='exh');if(!t)return;
  t.st='ready';S.obj.otk[tgt.id]--;A().ev(S,'obj',`${A().def(tgt).name} descarta una ficha de objetivo y recupera una ficha de defensa`,{who:tgt.owner})},
 endRound(S){const M=G.MM;for(const s of S.ships){if(s.destroyed||!S.obj.otk[s.id])continue;
  const P=A().basePoly(s);const xs=P.map(p=>p[0]),ys=P.map(p=>p[1]);
  const side=Math.min(Math.min(...xs),M.W-Math.max(...xs)),pe=Math.min(Math.min(...ys),M.H-Math.max(...ys));
  if(side<=M.DIST[4]||pe<=M.DIST[2]){S.obj.otk[s.id]--;A().ev(S,'obj',`${A().def(s).name} pierde una ficha de objetivo por estar cerca del borde`,{who:s.owner})}}},
 endGame(S){for(const p of [0,1]){const n=S.ships.filter(s=>s.owner===1-p&&!s.destroyed&&!S.obj.otk[s.id]).length;
  if(n)vt(S,p,n,'naves enemigas sin ficha de objetivo')}}});


/* --- Navigational Hazards: VT al rival cuando una nave sufre daño por un obstáculo; los jugadores mueven obstáculos al final de ronda --- */
Object.assign(defs.navigational_hazards,{impl:true,
 overlap(S,s,o){if(o.type==='station')return;vt(S,1-s.owner,1,'obstáculo dañó a una nave')},
 endRound(S){const M=G.MM;const blocked=(ob,poly,x,y)=>{
   if(x<ob.r+4||y<ob.r+4||x>M.W-ob.r-4||y>M.H-ob.r-4)return true;
   for(const sh of S.ships)if(!sh.destroyed&&sh.placed!==false&&G.satOverlap(poly,A().basePoly(sh)))return true;
   for(const q of S.sqs)if(!q.destroyed&&G.polyDist(poly,G.circlePoly(q.x,q.y,M.SQ_R||17.5))<=0)return true;
   for(const q of S.obstacles)if(q!==ob&&G.satOverlap(poly,q.poly))return true;return false};
  for(const p of [second(S),S.first]){
   const cand=S.obstacles.filter(q=>(q.type==='asteroid'||q.type==='debris')&&!q.tok);if(!cand.length)continue;
   const en=S.ships.filter(s=>s.owner===1-p&&!s.destroyed);if(!en.length)continue;
   const cx=en.reduce((a,s)=>a+s.x,0)/en.length,cy=en.reduce((a,s)=>a+s.y,0)/en.length;
   cand.sort((a,b)=>Math.hypot(a.x-cx,a.y-cy)-Math.hypot(b.x-cx,b.y-cy));
   const ob=cand[0];let dx=cx-ob.x,dy=cy-ob.y;const l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;
   for(const f of [0.9,0.7,0.5,0.3]){const mx=dx*M.DIST[1]*f,my=dy*M.DIST[1]*f;const poly=ob.poly.map(q=>[q[0]+mx,q[1]+my]);
    if(blocked(ob,poly,ob.x+mx,ob.y+my))continue;ob.x+=mx;ob.y+=my;ob.poly=poly;A().ev(S,'obj',`${S.players[p].name} mueve un campo de ${ob.type==='asteroid'?'asteroides':'escombros'}`,{who:p});break}
   ob.tok=1}
  for(const q of S.obstacles)q.tok=0}});


/* --- Capture the VIP: una ficha junto a un obstáculo central; la nave que revela dial a distancia 1 la recoge; +1 VT final si la lleva --- */
const vipCheck=S=>{const c=S.obj.carrier;if(c==null)return;const s=A().byId(S,c);if(s&&s.destroyed){S.obj.carrier=null;S.obj.tokens.push({x:s.x,y:s.y});
  A().ev(S,'obj',`${A().def(s).name} destruida: la ficha VIP queda en el tablero`,{who:s.owner})}};
Object.assign(defs.capture_the_vip,{impl:true,
 setup(S){const M=G.MM;S.obj.carrier=null;
  const c=S.obstacles.filter(o=>o.y>M.DIST[4]+o.r&&o.y<M.H-M.DIST[4]-o.r&&o.x>M.DIST[4]+o.r+M.DIST[0]&&o.x<M.W-M.DIST[4]-o.r-M.DIST[0]);const o=(c.length?c:S.obstacles)[Math.floor(S.rn()*(c.length||S.obstacles.length))];
  if(!o)return;const a=S.rn()*6.283,r=o.r+M.DIST[0]*0.5;S.obj.tokens=[{x:Math.max(M.DIST[4]+4,Math.min(M.W-M.DIST[4]-4,o.x+Math.cos(a)*r)),y:Math.max(M.DIST[4]+4,Math.min(M.H-M.DIST[4]-4,o.y+Math.sin(a)*r))}]},
 reveal(S,s){vipCheck(S);if(S.obj.carrier!=null)return;const T=S.obj.tokens;const i=T.findIndex(t=>nearTok(s,t));if(i<0)return;
  T.splice(i,1);S.obj.carrier=s.id;A().ev(S,'obj',`${A().def(s).name} recoge la ficha VIP`,{who:s.owner})},
 attackDone(S){vipCheck(S)},afterMove(S){vipCheck(S)},endRound(S){vipCheck(S)},
 endGame(S){vipCheck(S);const c=S.obj.carrier;if(c!=null){const s=A().byId(S,c);if(s&&!s.destroyed)vt(S,s.owner,1,'su nave lleva la ficha VIP')}}});

G.OBJ={defs,list,impl:()=>list.filter(o=>o.impl),
 pick3(rnd){const im=list.filter(o=>o.impl);const a=im.slice();const out=[];while(out.length<3&&a.length){out.push(a.splice(Math.floor(rnd()*a.length),1)[0].id)}return out}};
})(typeof globalThis!=='undefined'?globalThis:window);
