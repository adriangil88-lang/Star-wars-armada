/* Ranuras de la barra de mejoras (RRG "Upgrade Cards"/"Upgrade Icons"): cada icono de la barra equipa 1 carta; los títulos añaden iconos. */
(function(G){
const EXTRA={liberator:{add:['fcmd'],noHave:'fcmd'},chimaera:{add:['fcmd'],noHave:'fcmd'},harrow:{add:['steam']},invincible:{add:['defret']},phoenixhome:{add:['officer']},vanguard:{add:['wteam']},radiantvii:{add:['fsup'],ban:['turbo','ord']},flagbridge:{add:['fcmd'],size:['medium','large'],flag:1},ministertua:{add:['defret'],tua:1}};
const SLOT={EXTRA,
 base(k){return ['title'].concat((G.BAR&&G.BAR[k])||[])},
 // lista de ranuras de la nave k con las cartas ids equipadas
 slots(k,ids){const ex=(ids||[]).map(x=>EXTRA[x]).filter(Boolean);const ban=new Set(ex.flatMap(e=>e.ban||[]));
  const n={},out=[];const push=(t,ext)=>{n[t]=(n[t]||0)+1;out.push({key:t+'.'+n[t],type:t,ext:!!ext})};
  SLOT.base(k).filter(t=>!ban.has(t)).forEach(t=>push(t));ex.forEach(e=>(e.add||[]).forEach(t=>push(t,1)));return out},
 // ¿puede la nave (clase size, barra base de k, es insignia) equipar la carta id?
 ONLY:{amity:['starhawk1'],concord:['starhawk1'],moncalamariexodusfleet:/^mc\d/}, // «MC»: naves cuyo nombre empieza por MC
 // «Solo Mark I» = Starhawk-class Battleship Mark I
 ok(id,k,size,isFlag){{if(id==='strategicadviser'&&size!=='large')return false;if(id==='bailorgana'&&(size==='small'||size==='huge'))return false;const o=SLOT.ONLY[id];if(o&&!(o instanceof RegExp?o.test(k):o.includes(k)))return false}const e=EXTRA[id];if(!e)return true;
  if(e.add&&size==='huge')return false; // RRG: una nave enorme no puede equipar cartas que añadan iconos
  if(e.tua&&(size==='huge'||(size!=='small'&&SLOT.base(k).includes('defret'))))return false;
  if(e.noHave&&SLOT.base(k).includes(e.noHave))return false;
  if(e.size&&!e.size.includes(size))return false;if(e.flag&&!isFlag)return false;return true},
 // cartas que no pueden gastar fichas de comando para resolver su efecto en la nave con ids equipadas
 tokBan(ids,cardType){return (ids.includes('liberator')||ids.includes('flagbridge'))&&cardType==='fcmd'}};
G.SLOT=SLOT})(globalThis);
