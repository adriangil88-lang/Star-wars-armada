/* v184: elecciones de objetivo que las cartas dan al jugador (nave objetivo, 3 objetivos de Volatile Cargo): las decide el jugador humano; la IA mantiene su heurística. */
(function(G){
const Ar=G.Armada,defs=G.OBJ&&G.OBJ.defs;if(!Ar||!defs)return;
const H=Ar.promptH||(Ar.promptH={});const ev=(S,k,t,o)=>Ar.ev(S,k,t,o);
const nm=s=>Ar.def(s).name+' #'+s.id;
const best=(S,p)=>S.ships.filter(s=>s.owner===p&&!s.destroyed).sort((a,b)=>Ar.def(b).pts-Ar.def(a).pts)[0];
const REG={};
/* elegir 1 nave propia: key identifica qué objetivo la usa */
function pickShip(S,p,key,title,cands){const c=(cands||S.ships.filter(s=>s.owner===p&&!s.destroyed));if(!c.length)return;
  Ar.decide(S,{p,kind:'objShip',noSkip:true,title,data:{key,p},opts:c.map(s=>({id:String(s.id),label:nm(s)}))})}
H.objShip={apply(S,q,sel){const s=Ar.byId(S,+sel[0]);if(s&&s.owner===q.data.p&&REG[q.data.key])REG[q.data.key](S,q.data.p,s)},
 ai(S,q){const b=best(S,q.data.p);return b?[String(b.id)]:[]}};
/* Intel Sweep: cada jugador elige 1 de sus naves, empezando por el primer jugador */
REG.is=(S,p,s)=>{S.obj.objShips.push(s.id);ev(S,'obj',`${Ar.def(s).name} es nave objetivo (Intel Sweep)`,{who:p})};
{const st=defs.intel_sweep.setup;defs.intel_sweep.setup=function(S){st.call(this,S);S.obj.objShips=[];for(const p of [S.first,1-S.first])pickShip(S,p,'is','Intel Sweep: elige tu nave objetivo')}}
/* Volatile Cargo: el segundo jugador elige 3 de sus naves o escuadrones (al menos 1 nave) */
H.vcPick={apply(S,q,sel){const o=S.obj;o.otk={};o.sqk={};const ids=sel.map(x=>x.split(':'));
   let ships=ids.filter(x=>x[0]==='s').map(x=>+x[1]);const sqs=ids.filter(x=>x[0]==='q').map(x=>+x[1]);
   if(!ships.length){const b=best(S,q.data.p);if(b){ships=[b.id];sqs.pop()}}
   ships.forEach(id=>o.otk[id]=1);sqs.forEach(id=>o.sqk[id]=1);
   const n=ships.length+sqs.length;if(n<3)S.obj.vt[S.first]+=3-n;
   ev(S,'obj',`Volatile Cargo: ${S.players[q.data.p].name} elige ${n} objetivos`,{who:q.data.p});if(n<3)ev(S,'obj',`${S.players[S.first].name} gana ${3-n} ficha(s) de victoria (fichas de objetivo sin asignar)`,{who:S.first})},
 ai(S,q){const p=q.data.p;const sh=S.ships.filter(s=>s.owner===p&&!s.destroyed).sort((a,b)=>Ar.def(b).pts-Ar.def(a).pts);const sq=S.sqs.filter(x=>x.owner===p&&!x.destroyed).reverse();
   const out=[];if(sh.length)out.push('s:'+sh[0].id);for(const x of sq){if(out.length>=3)break;out.push('q:'+x.id)}for(const s of sh.slice(1)){if(out.length>=3)break;out.push('s:'+s.id)}return out}};
{const st=defs.volatile_cargo.setup;defs.volatile_cargo.setup=function(S){const o=S.obj;o.otk={};o.sqk={};const p=1-S.first;
  const sh=S.ships.filter(s=>s.owner===p&&!s.destroyed),sq=S.sqs.filter(x=>x.owner===p&&!x.destroyed);
  if(!Ar.isHuman(S,p)||sh.length+sq.length<=3||!sh.length)return st.call(this,S);
  Ar.decide(S,{p,kind:'vcPick',noSkip:true,multi:{min:3,max:3},title:'Volatile Cargo: elige 3 de tus naves o escuadrones como objetivos (al menos 1 nave)',data:{p},
   opts:sh.map(s=>({id:'s:'+s.id,label:nm(s)})).concat(sq.map(x=>({id:'q:'+x.id,label:Ar.sdef(x).name+' #'+x.id})))})}}

/* ===== Elección de escuadrones por el jugador (Pilot Defection, Prototype Recovery, Fighter Wing, Hired Scum, Recruit Allies) =====
   RRG/cartas: «el jugador elige». Se pregunta antes de la preparación (hook pre de rules.js); la IA mantiene la elección aleatoria. */
const SQ=G.SQUADS;const IRR=new Set(['lancer','vcx','hwk','yt1300','yt2400','aggr','yv666','firespray','jumpm','belbul','scurrg','lambda','decimator']);
const nonUniq=fac=>Object.keys(SQ).filter(k=>!SQ[k].uniq&&(!fac||SQ[k].faction===fac));
const irr=()=>nonUniq().filter(k=>IRR.has(k));
const mkSq=(S,owner,k,reserve)=>{const d=SQ[k];const q={id:S.nextId++,owner,key:k,x:reserve?-9999:0,y:reserve?-9999:0,hull:d.hull,activated:false,destroyed:!!reserve,def:(d.def||[]).map(t=>({t,st:'ready'}))};if(reserve)q.reserve=true;S.sqs.push(q);return q};
const replace=(S,ids,owner,keys,reserve)=>{S.sqs=S.sqs.filter(q=>!ids.includes(q.id));return keys.map(k=>mkSq(S,owner,k,reserve).id)};
const BUYS={}; /* id del objetivo -> {who(S), pool(S), min,max (pts), n:[min,max], title, done(S,keys)} */
function askBuy(S){const b=S.buy,B=BUYS[b.obj],p=b.p;const used=b.keys.reduce((t,k)=>t+SQ[k].pts,0);
  const left=B.n[1]-b.keys.length;const opts=left>0?b.pool.filter(k=>used+SQ[k].pts<=B.max).map(k=>({id:k,label:`${SQ[k].name} (${SQ[k].pts} pts)`})):[];
  const canEnd=b.keys.length>=B.n[0]&&used>=B.min;
  if(!opts.length||(left<=0)){return finishBuy(S)}
  if(canEnd)opts.push({id:'done',label:'Terminar la selección'});
  Ar.decide(S,{p,kind:'objBuy',noSkip:true,title:`${B.title} — llevas ${b.keys.length} (${used} pts; ${B.min?('mín. '+B.min+', '):''}máx. ${B.max} pts${B.n[1]<9?', '+B.n[1]+' escuadrones':''})`,data:{},opts})}
function finishBuy(S){const b=S.buy;S.buy=null;BUYS[b.obj].done(S,b.keys);Ar.beginSetup(S)}
H.objBuy={apply(S,q,sel){const b=S.buy;if(!b)return;if(sel[0]==='done')return finishBuy(S);b.keys.push(sel[0]);askBuy(S)},ai(S,q){return q.opts.some(o=>o.id==='done')?['done']:[q.opts[0].id]}};
function preBuy(id){return function(S){const B=BUYS[id],p=B.who(S);if(!Ar.isHuman(S,p))return false;const pool=B.pool(S);if(!pool.length)return false;
  S.buy={obj:id,p,keys:[],pool};askBuy(S);return true}}
/* Pilot Defection: el PRIMER jugador elige 3 escuadrones no únicos de la facción contraria al segundo, 40 pts como máximo en total; pasan a la flota del segundo */
BUYS.pilot_defection={who:S=>S.first,min:0,max:40,n:[3,3],title:'Pilot Defection: elige 3 escuadrones no únicos para el segundo jugador',
  pool:S=>{const f=S.players[1-S.first].faction||(S.ships.find(s=>s.owner===1-S.first)&&Ar.def(S.ships.find(s=>s.owner===1-S.first)).faction);return nonUniq(f==='empire'?'rebel':'empire')},
  done:(S,keys)=>{S.obj.pdKeys=keys}};
{const st=defs.pilot_defection.setup;defs.pilot_defection.setup=function(S){st.call(this,S);if(!S.obj.pdKeys)return;S.obj.cand=replace(S,S.obj.cand||[],1-S.first,S.obj.pdKeys,false)};defs.pilot_defection.pre=preBuy('pilot_defection')}
/* Prototype Recovery: el segundo jugador elige 1 escuadrón no único de 8–20 puntos (el prototipo) */
BUYS.prototype_recovery={who:S=>1-S.first,min:8,max:20,n:[1,1],title:'Prototype Recovery: elige el escuadrón prototipo (8–20 pts)',
  pool:S=>{const f=S.players[1-S.first].faction;return nonUniq(f).filter(k=>SQ[k].pts>=8&&SQ[k].pts<=20)},done:(S,keys)=>{S.obj.ptKeys=keys}};
{const st=defs.prototype_recovery.setup;defs.prototype_recovery.setup=function(S){st.call(this,S);if(!S.obj.ptKeys)return;S.obj.proto=replace(S,[S.obj.proto],1-S.first,S.obj.ptKeys,true)[0]};defs.prototype_recovery.pre=preBuy('prototype_recovery')}
/* Base Defense: Fighter Wing: el segundo jugador puede elegir hasta 40 pts de escuadrones no únicos adicionales */
BUYS.base_defense_fighter_wing={who:S=>1-S.first,min:0,max:40,n:[0,12],title:'Base Defense: Fighter Wing: elige escuadrones adicionales no únicos (hasta 40 pts)',
  pool:S=>nonUniq(S.players[1-S.first].faction),done:(S,keys)=>{S.obj.fwKeys=keys}};
{const st=defs.base_defense_fighter_wing.setup;defs.base_defense_fighter_wing.setup=function(S){st.call(this,S);if(!S.obj.fwKeys)return;S.obj.extra=replace(S,S.obj.extra||[],1-S.first,S.obj.fwKeys,false)};defs.base_defense_fighter_wing.pre=preBuy('base_defense_fighter_wing')}
/* Hired Scum: el segundo jugador elige hasta 40 pts de escuadrones no únicos irregulares (mercenarios, apartados) */
BUYS.hired_scum={who:S=>1-S.first,min:0,max:40,n:[0,12],title:'Hired Scum: elige escuadrones irregulares no únicos (hasta 40 pts)',pool:S=>irr(),done:(S,keys)=>{S.obj.hsKeys=keys}};
{const st=defs.hired_scum.setup;defs.hired_scum.setup=function(S){st.call(this,S);if(!S.obj.hsKeys)return;S.obj.scum=replace(S,S.obj.scum||[],1-S.first,S.obj.hsKeys,true)};defs.hired_scum.pre=preBuy('hired_scum')}
/* Recruit Allies: el PRIMER jugador elige 30–50 pts de escuadrones irregulares no únicos (aliados apartados) */
BUYS.recruit_allies={who:S=>S.first,min:30,max:50,n:[1,12],title:'Recruit Allies: elige los aliados (30–50 pts de escuadrones irregulares no únicos)',pool:S=>irr(),done:(S,keys)=>{S.obj.raKeys=keys}};
{const st=defs.recruit_allies.setup;defs.recruit_allies.setup=function(S){st.call(this,S);if(!S.obj.raKeys)return;S.obj.allies=replace(S,S.obj.allies||[],S.first,S.obj.raKeys,true);S.obj.allyPts=S.obj.raKeys.reduce((t,k)=>t+SQ[k].pts,0)};defs.recruit_allies.pre=preBuy('recruit_allies')}
})(typeof globalThis!=='undefined'?globalThis:window);

/* (la colocación de fichas y obstáculos está en place6.js) */
