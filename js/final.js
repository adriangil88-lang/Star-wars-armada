/* v66: Admiral Tarkin (comandante de la República). */
(function(G){
const A=()=>G.Armada;const TY=['nav','sq','rep','con'];const NM={nav:'Navegar',sq:'Escuadrón',rep:'Reparar',con:'Concentrar fuego'};
const flag=(S,p)=>S.ships.find(s=>s.owner===p&&s.flag&&!s.destroyed);
const isT=(S,p)=>S.cmdr&&S.cmdr[p]==='admiraltarkin'&&flag(S,p);
function install(){const Ar=A();if(!Ar||!Ar.promptH||Ar._final||!Ar._obj2)return;Ar._final=1;const H=Ar.promptH;
 H.tarkPick={apply(S,q,sel){S.tarkTok=S.tarkTok||[[],[]];S.tarkTok[q.p]=sel.slice(0,3);Ar.ev(S,'cmd','Admiral Tarkin: fichas de mando elegidas para la carta',{who:q.p})},ai(){return ['con','nav','sq']}};
 H.tarkUse={apply(S,q,sel){if(!sel.length)return;const [m,c]=sel[0].split(':');const t=(S.tarkTok||[])[q.p];if(!t||!t.includes(c))return;t.splice(t.indexOf(c),1);
   if(m==='dial'){const f=flag(S,q.p);if(f){f.dials.push(c);Ar.ev(S,'cmd','Admiral Tarkin: descarta una ficha de '+NM[c]+' y gana un dial de '+NM[c],{who:q.p})}}
   else{let n=0;for(const s of S.ships)if(s.owner===q.p&&!s.destroyed&&!(s.toks[c]>0)){Ar.gainToken?Ar.gainToken(S,s,c):(s.toks[c]=1);n++}Ar.ev(S,'cmd','Admiral Tarkin: descarta una ficha de '+NM[c]+'; '+n+' nave(s) ganan una ficha',{who:q.p})}},
  ai(S,q){let best=null,bv=0;for(const o of q.opts){const [m,c]=o.id.split(':');if(m!=='tok')continue;const n=S.ships.filter(s=>s.owner===q.p&&!s.destroyed&&!(s.toks[c]>0)).length;if(n>bv){bv=n;best=o.id}}return best&&bv>=2?[best]:[]}};
 const ad=Ar.cmdAfterDeploy;Ar.cmdAfterDeploy=function(S){S.tarkTok=[[],[]];if(ad)ad.call(this,S);
  for(const p of [S.first,1-S.first])if(isT(S,p))Ar.decide(S,{p,kind:'tarkPick',title:'Admiral Tarkin: elige 3 tipos de ficha de mando para la carta',multi:{min:3,max:3},noSkip:true,opts:TY.map(c=>({id:c,label:NM[c]}))})};
 const ss=Ar.cmdShipStart;Ar.cmdShipStart=function(S){if(ss)ss.call(this,S);
  for(const p of [S.first,1-S.first]){const t=(S.tarkTok||[])[p];if(!isT(S,p)||!t||!t.length)continue;const opts=[];for(const c of new Set(t)){opts.push({id:'tok:'+c,label:'Descartar '+NM[c]+' → cada nave amiga gana una ficha de '+NM[c]});opts.push({id:'dial:'+c,label:'Descartar '+NM[c]+' → el buque insignia gana un dial de '+NM[c]})}
   Ar.decide(S,{p,kind:'tarkUse',title:'Admiral Tarkin: ¿descartar 1 ficha de la carta?',opts})}};
 if(G.CMD.admiraltarkin){G.CMD.admiraltarkin.impl=true;G.CMD.admiraltarkin.txt=G.CMD.admiraltarkin.txt.replace(' (Efecto no implementado)','')}
}
install();
})(typeof globalThis!=='undefined'?globalThis:window);
