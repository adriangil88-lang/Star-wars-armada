/* v187: cartas de daño cuyo texto da una elección a un jugador (Injured Crew, Shield Failure, Comm Noise, Projector Misaligned) y Crew Shaken. El humano elige; la IA mantiene su heurística. */
(function(G){
const A=G.Armada;if(!A)return;const H=A.promptH||(A.promptH={});const FX=A.dmgFx=A.dmgFx||{};
const nm=s=>A.def(s).name+' #'+s.id;const znOf=s=>G.zn(G.SHIPS[s.key]);
const ZL={front:'Frontal',left:'Izquierda',right:'Derecha',rear:'Trasera'};
const TL={evade:'Evasión',brace:'Apuntalar',scatter:'Dispersión',redirect:'Redirigir',contain:'Contener',salvo:'Salva'};
const CL={nav:'Navegar',sq:'Escuadrón',rep:'Reparar',con:'Concentrar fuego'};
FX['Injured Crew']=(S,s,c)=>{const avail=s.def.map((t,i)=>[t,i]).filter(([t])=>t.st!=='gone');c.up=false;
 if(avail.length>1&&A.isHuman(S,s.owner)){A.decide(S,{p:s.owner,kind:'dmgIC',noSkip:true,title:`${nm(s)}: Injured Crew — elige y descarta 1 ficha de defensa`,data:{id:s.id},
  opts:avail.map(([t,i])=>({id:String(i),label:(TL[t.t]||t.t)+(t.st==='exh'?' (agotada)':'')}))});return true}
 if(avail.length){const pick=avail.find(([t])=>t.st==='exh')||avail[0];pick[0].st='gone'}return true};
H.dmgIC={apply(S,q,sel){const s=A.byId(S,q.data.id),t=s&&s.def[+sel[0]];if(t&&t.st!=='gone'){t.st='gone';A.ev(S,'damage',`${nm(s)} descarta una ficha de defensa (Injured Crew)`,{who:s.owner})}},
 ai(S,q){const s=A.byId(S,q.data.id);const o=q.opts.find(x=>s.def[+x.id].st==='exh')||q.opts[0];return [o.id]}};
FX['Shield Failure']=(S,s,c)=>{c.up=false;const zs=znOf(s).filter(k=>s.shields[k]>0);const op=1-s.owner;
 if(zs.length>2&&A.isHuman(S,op)){A.decide(S,{p:op,kind:'dmgSF',noSkip:true,multi:{min:0,max:2},title:`Shield Failure en ${nm(s)}: elige hasta 2 zonas; cada una pierde 1 escudo`,data:{id:s.id},opts:zs.map(k=>({id:k,label:`${ZL[k]||k} (${s.shields[k]})`}))});return true}
 zs.sort((a,b)=>s.shields[b]-s.shields[a]).slice(0,2).forEach(k=>s.shields[k]--);return true};
H.dmgSF={apply(S,q,sel){const s=A.byId(S,q.data.id);if(!s)return;sel.slice(0,2).forEach(k=>{if(s.shields[k]>0)s.shields[k]--});A.ev(S,'damage',`Shield Failure: ${nm(s)} pierde escudos en ${sel.map(k=>ZL[k]||k).join(' y ')}`,{who:q.p})},
 ai(S,q){const s=A.byId(S,q.data.id);return q.opts.map(o=>o.id).sort((a,b)=>s.shields[b]-s.shields[a]).slice(0,2)}};
FX['Projector Misaligned']=(S,s,c)=>{c.up=false;let m=-1;const zs=znOf(s);for(const k of zs)m=Math.max(m,s.shields[k]);const tie=zs.filter(k=>s.shields[k]===m&&m>0);
 if(tie.length>1&&A.isHuman(S,s.owner)){A.decide(S,{p:s.owner,kind:'dmgPM',noSkip:true,title:`${nm(s)}: Projector Misaligned — elige la zona con más escudos que los pierde todos`,data:{id:s.id},opts:tie.map(k=>({id:k,label:`${ZL[k]||k} (${m})`}))});return true}
 if(tie.length)s.shields[tie[0]]=0;return true};
H.dmgPM={apply(S,q,sel){const s=A.byId(S,q.data.id);if(s&&sel[0])s.shields[sel[0]]=0},ai(S,q){return [q.opts[0].id]}};
FX['Comm Noise']=(S,s,c)=>{c.up=false;const op=1-s.owner,canSp=s.speed>0,canDial=(s.dials||[]).length>0; /* carta: «Tu oponente puede reducir tu velocidad en 1 o elegir un nuevo comando en tu dial superior. Luego voltea esta carta bocabajo.» */
 if(!canSp&&!canDial)return true;
 if(A.isHuman(S,op)){const opts=[];if(canSp)opts.push({id:'spd',label:'Reducir su velocidad en 1'});if(canDial)opts.push({id:'dial',label:'Elegir un nuevo comando en su dial superior'});opts.push({id:'none',label:'No hacer nada (la carta dice «puede»)'});
  A.decide(S,{p:op,kind:'dmgCN',noSkip:true,title:`Comm Noise en ${nm(s)}: tu oponente… elige un efecto`,data:{id:s.id},opts});return true}
 if(canSp&&s.speed>1)s.speed--;else if(canDial)cnPick(S,s,op);else if(canSp)s.speed--;return true};
function cnPick(S,s,op){if(!(s.dials||[]).length)return;
 if(A.isHuman(S,op)){A.decide(S,{p:op,kind:'dmgCN2',noSkip:true,title:`Comm Noise: elige el nuevo comando para el dial superior de ${nm(s)} (comando actual: ${CL[s.dials[0]]||s.dials[0]})`,data:{id:s.id},opts:Object.keys(CL).map(k=>({id:k,label:CL[k]}))});return}
 s.dials[0]=s.dials[0]==='sq'?'rep':'sq'; /* la IA elige el comando menos útil */}
H.dmgCN={apply(S,q,sel){const s=A.byId(S,q.data.id);if(!s)return;if(sel[0]==='none')return;if(sel[0]==='spd'&&s.speed>0){s.speed--;A.ev(S,'damage',`Comm Noise: ${nm(s)} reduce su velocidad`,{who:q.p})}else cnPick(S,s,q.p)},
 ai(S,q){const s=A.byId(S,q.data.id);return [s&&s.speed>1?'spd':q.opts[0].id]}};
H.dmgCN2={apply(S,q,sel){const s=A.byId(S,q.data.id);if(s&&s.dials.length&&CL[sel[0]]){s.dials[0]=sel[0];A.ev(S,'damage',`Comm Noise: el oponente cambia el dial superior de ${nm(s)}`,{who:q.p})}},ai(S,q){const s=A.byId(S,q.data.id);return [s.dials[0]==='sq'?'rep':'sq']}};
/* Crew Shaken: antes de revelar el dial, o lo descartas sin efecto o lo reveló y sufres 1 daño */
const act=A.activate;A.activate=function(S,id){const s=A.byId(S,id);const pre=s&&!s.activated&&!s.destroyed&&S.phase==='ship'&&!S.act&&!S.ask&&A.faceup(s,'Crew Shaken')&&(s.dials||[]).length>0&&s.owner===S.turn;
 const r=act.apply(this,arguments);if(!pre||!r||r.err||!s.rev)return r;
 const ask=()=>A.decide(S,{p:s.owner,kind:'dmgCS',noSkip:true,title:`${nm(s)}: Crew Shaken — ¿descartas el dial sin efecto o lo revelas y sufres 1 daño?`,data:{id:s.id},
  opts:[{id:'reveal',label:'Revelar y sufrir 1 daño'},{id:'discard',label:'Descartar sin efecto'}]});ask();return r};
H.dmgCS={apply(S,q,sel){const s=A.byId(S,q.data.id);if(!s||!S.act||S.act.ship!==s.id)return;
  if(sel[0]==='discard'){s.rev=null;S.act.dialSpent=true;S.act.navDial=false;A.ev(S,'damage',`${nm(s)} descarta el dial sin efecto (Crew Shaken)`,{who:s.owner})}
  else{A.ev(S,'damage',`${nm(s)} sufre 1 daño al revelar (Crew Shaken)`,{who:s.owner});A.damageSimple(S,s,1)}},
 ai(S,q){const s=A.byId(S,q.data.id);return [(s.hmax-s.dmg.length)<=2?'discard':'reveal']}};
/* Precision Strike (carta): el atacante PUEDE gastar 1 dado con icono de impacto (hit) para voltear 1 carta de daño boca abajo al azar del defensor. El jugador humano decide. */
{const fd=A.finishDamage;A.finishDamage=function(S){const a=S.atk,o=S.obj;
  if(a&&!a.psAsked&&o&&o.id==='precision_strike'){const att=A.byId(S,a.att),tgt=A.byId(S,a.tgt);
   if(att&&tgt&&A.isShip(tgt)&&!tgt.destroyed&&(A.isShip(att)||A.hasKw(S,att,'bomber'))&&tgt.dmg.some(c=>!c.up)&&a.dice.some(d=>(d.f==='H'||d.f==='HC')&&!d.fixed)&&A.isHuman(S,att.owner)){
    a.psAsked=true;A.decide(S,{p:att.owner,kind:'psPick',noSkip:true,title:`Precision Strike: ¿gastas 1 dado con icono de impacto para voltear 1 carta de daño boca abajo (al azar) de ${nm(tgt)}?`,data:{},opts:[{id:'y',label:'Sí, gastar el dado'},{id:'n',label:'No'}]});return {ok:1,pending:1}}}
  return fd.apply(this,arguments)};
 H.psPick={apply(S,q,sel){const a=S.atk;if(!a)return;a.psYes=sel[0]==='y';A.finishDamage(S)},ai(S,q){return ['y']}}}
})(typeof globalThis!=='undefined'?globalThis:window);
