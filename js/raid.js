/* Fichas de asalto (RRG "Raid tokens") + ASSAULT, Count Dooku, TF-1726, Asajj Ventress. */
(function(G){
const A=()=>G.Armada;const TY=['nav','sq','rep','con'];const NM={nav:'Navegar',sq:'Escuadrón',rep:'Reparar',con:'Concentrar fuego'};
const R=s=>s.raid||(s.raid={nav:false,sq:false,rep:false,con:false});
const flag=(S,p)=>S.ships.find(s=>s.owner===p&&s.flag&&!s.destroyed);
const cmdOf=(S,p)=>S.cmdr&&S.cmdr[p]&&flag(S,p)?S.cmdr[p]:null;
const hasUp=(s,id)=>!!(s.up&&s.up.some(u=>u.id===id));
function install(){const Ar=A();if(!Ar||!Ar.promptH||Ar._raid||!Ar.cmdSquadron)return;Ar._raid=1;
 Ar.raidOf=R;Ar.gainRaid=function(S,s,c){if(R(s)[c])return false;R(s)[c]=true;Ar.ev(S,'cmd',`${Ar.def(s).name} gana una ficha de asalto de ${NM[c]}`,{who:s.owner});return true};
 // bloqueos: con una ficha de asalto no se puede resolver el comando
 const cs=Ar.cmdSquadron;Ar.cmdSquadron=function(S,d,t){const s=Ar.byId(S,S.act&&S.act.ship);if(s&&R(s).sq)return {err:'ficha de asalto: no puede resolver Escuadrón'};return cs.call(this,S,d,t)};
 const rp=Ar.repair;Ar.repair=function(S,d,t){const s=Ar.byId(S,S.act&&S.act.ship);if(s&&R(s).rep)return {err:'ficha de asalto: no puede resolver Reparar'};return rp.call(this,S,d,t)};
 const mv=Ar.maneuver;Ar.maneuver=function(S,o){const s=Ar.byId(S,S.act&&S.act.ship);if(s&&R(s).nav&&o)o=Object.assign({},o,{navDial:false,navTok:false});return mv.call(this,S,o)};
 const aa=Ar.atkAction;Ar.atkAction=function(S,act){if(act&&(act.t==='conDial'||act.t==='conTok')&&S.atk){const at=Ar.byId(S,S.atk.att);if(at&&Ar.isShip(at)&&R(at).con)return {err:'ficha de asalto: no puede resolver Concentrar fuego'}}return aa.call(this,S,act)};
 // limpiar fichas de asalto al revelar
 Ar.promptH.raidClear={apply(S,q,sel){const s=Ar.byId(S,q.data.ship);if(!s||!sel.length)return;const v=sel[0];
   if(v==='dial'){if(!s.rev||s.revUsed)return;s.revUsed=true;s.raid={nav:false,sq:false,rep:false,con:false};Ar.ev(S,'cmd',`${Ar.def(s).name} descarta el dial para quitar todas sus fichas de asalto`,{who:s.owner})}
   else if(v.startsWith('tok:')){const c=v.slice(4);if(!(s.toks[c]>0)||!R(s)[c])return;s.toks[c]--;R(s)[c]=false;Ar.ev(S,'cmd',`${Ar.def(s).name} descarta una ficha de ${NM[c]} para quitar su ficha de asalto`,{who:s.owner})}
   raidAsk(S,s)},
  ai(S,q){const s=Ar.byId(S,q.data.ship);if(!s)return [];
   if(s.rev&&!s.revUsed&&R(s)[s.rev]&&TY.filter(c=>R(s)[c]).length>=1)return ['dial'];
   const c=TY.find(c=>R(s)[c]&&s.toks[c]>0&&(c==='nav'||c==='con'||c==='sq'));return c?['tok:'+c]:[]}};
 function raidAsk(S,s){if(!TY.some(c=>R(s)[c]))return;const opts=[];if(s.rev&&!s.revUsed)opts.push({id:'dial',label:'Descartar el dial: quita todas las fichas de asalto'});
  for(const c of TY)if(R(s)[c]&&s.toks[c]>0)opts.push({id:'tok:'+c,label:'Descartar la ficha de '+NM[c]+': quita su ficha de asalto'});
  if(opts.length)Ar.decide(S,{p:s.owner,kind:'raidClear',title:Ar.def(s).name+': tiene fichas de asalto ('+TY.filter(c=>R(s)[c]).map(c=>NM[c]).join(', ')+')',data:{ship:s.id},opts})}
 const ac=Ar.activate;Ar.activate=function(S,id){const r=ac.call(this,S,id);if(r&&r.ok){const s=Ar.byId(S,id);if(s&&TY.some(c=>R(s)[c]))raidAsk(S,s)}return r};
 // ASSAULT (escuadrón atacando a una nave)
 Ar.promptH.assault={apply(S,q,sel){const a=S.atk;if(!a||!sel.length)return;const [i,c]=sel[0].split(':');const d=a.dice[+i],tg=Ar.byId(S,q.data.tgt);const ap=Ar.byId(S,a.att);if(!d||d.fixed||!tg||R(tg)[c])return;if(!(d.f==='H'||d.f==='HC'||(ap&&ap.wolffeAcc&&d.f==='A')))return;
   a.dice.splice(+i,1);Ar.gainRaid(S,tg,c);Ar.ev(S,'obj','ASSAULT: gasta un dado de impacto',{who:q.p})},
  ai(S,q){const a=S.atk;if(!a)return [];const att=Ar.byId(S,a.att);const asf=(f=>f==='H'||f==='HC'||(att.wolffeAcc&&f==='A'));const hits=a.dice.map((d,i)=>[d,i]).filter(([d])=>!d.fixed&&asf(d.f));if(hits.length<2)return [];
   const c=['con','nav','sq','rep'].find(c=>q.opts.some(o=>o.id.endsWith(':'+c)));return c?[hits[0][1]+':'+c]:[]}};
 // TF-1726
 const pa=Ar.cmdAtk;Ar.cmdAtk=function(S,att,t,atk){if(pa)pa.call(this,S,att,t,atk);
  if(!Ar.isShip(t.o))return;
  if(Ar.isShip(att)&&cmdOf(S,att.owner)==='tf1726'&&att.tfR!==S.round+':'+S.turn+':'+att.id){const n=Math.min(2,TY.filter(c=>R(t.o)[c]).length);
   if(n){att.tfR=S.round+':'+S.turn+':'+att.id;for(let i=0;i<n;i++)atk.dice.push(Ar.rollDie(S,'k'));Ar.ev(S,'cmd',`TF-1726: +${n} dado(s) negro(s)`,{who:att.owner})}}
  if(!Ar.isShip(att)&&(Ar.sdef(att).kw.assault||att.assault)&&atk.dice.length){const opts=[];const asf=(f=>f==='H'||f==='HC'||(att.wolffeAcc&&f==='A'));atk.dice.forEach((d,i)=>{if(d.fixed||!asf(d.f))return;for(const c of TY)if(!R(t.o)[c])opts.push({id:i+':'+c,label:`Dado ${i+1} → ficha de asalto de ${NM[c]}`})});
   if(opts.length)Ar.decide(S,{p:att.owner,kind:'assault',title:Ar.sdef(att).name+': ASSAULT — gasta un dado de impacto para dar una ficha de asalto',data:{tgt:t.o.id},opts})}};
 // Asajj Ventress
 const pd=Ar.upAttackDone;Ar.upAttackDone=function(S,att,tgt,total,a){if(pd)pd.call(this,S,att,tgt,total,a);
  if(!Ar.isShip(att)||!Ar.isShip(tgt)||tgt.destroyed||att.destroyed||total<1||!hasUp(att,'asajjventress'))return;
  const r=TY.find(c=>R(tgt)[c]),k=TY.find(c=>tgt.toks[c]>0);if(!r||!k)return;R(tgt)[r]=false;tgt.toks[k]=0;Ar.gainToken?Ar.gainToken(S,att,k):(att.toks[k]=1);
  Ar.ev(S,'obj',`Asajj Ventress: quita una ficha de asalto y una de ${NM[k]} del defensor y gana una de ${NM[k]}`,{who:att.owner})};
 // Count Dooku
 Ar.promptH.dookuPick={apply(S,q,sel){S.cardTok=S.cardTok||[[],[]];S.cardTok[q.p]=sel.slice(0,3);Ar.ev(S,'cmd','Count Dooku: fichas elegidas en la carta',{who:q.p})},
  ai(){return ['con','nav','sq']}};
 Ar.promptH.dookuUse={apply(S,q,sel){if(!sel.length)return;const c=sel[0],ct=(S.cardTok||[])[q.p];if(!ct||!ct.includes(c))return;ct.splice(ct.indexOf(c),1);
   for(const s of S.ships)if(s.owner!==q.p&&!s.destroyed)Ar.gainRaid(S,s,c);Ar.ev(S,'cmd','Count Dooku: las naves enemigas ganan una ficha de asalto de '+NM[c],{who:q.p})},
  ai(S,q){const en=S.ships.filter(s=>s.owner!==q.p&&!s.destroyed);const best=q.opts.map(o=>o.id).map(c=>[c,en.filter(s=>!R(s)[c]).length]).sort((a,b)=>b[1]-a[1])[0];return best&&best[1]>0?[best[0]]:[]}};
 const ad=Ar.cmdAfterDeploy;Ar.cmdAfterDeploy=function(S){S.cardTok=[[],[]];if(ad)ad.call(this,S);
  for(const p of [S.first,1-S.first])if(cmdOf(S,p)==='countdooku')Ar.decide(S,{p,kind:'dookuPick',title:'Count Dooku: elige 2 o 3 tipos de ficha de mando para la carta',multi:{min:2,max:3},noSkip:true,opts:TY.map(c=>({id:c,label:NM[c]}))})};
 const ss=Ar.cmdShipStart;Ar.cmdShipStart=function(S){if(ss)ss.call(this,S);
  for(const p of [S.first,1-S.first])if(cmdOf(S,p)==='countdooku'&&S.cardTok&&S.cardTok[p]&&S.cardTok[p].length)
   Ar.decide(S,{p,kind:'dookuUse',title:'Count Dooku: ¿descartar 1 ficha de la carta para dar fichas de asalto a las naves enemigas?',opts:[...new Set(S.cardTok[p])].map(c=>({id:c,label:'Descartar '+NM[c]}))})};
 for(const [k,t] of [['countdooku','Dooku'],['tf1726','TF']])if(G.CMD[k])G.CMD[k].impl=true;
 if(G.UPG.asajjventress){G.UPG.asajjventress.impl=true;G.UPG.asajjventress.txt=G.UPG.asajjventress.txt.replace(' (Efecto no implementado)','')}
 for(const k of ['empireguantletsaxon','rebelguantletfenn'])if(G.SQUADS[k])G.SQUADS[k].kw.assault=1;
}
install();
})(typeof globalThis!=='undefined'?globalThis:window);
