// ORÁCULO INDEPENDIENTE 2 (v253): resolución de ataque y fichas de defensa, reescrita aparte desde el texto del RRG 1.5.0
// («Dice Icons», «Damage», «Defense Tokens», «Critical Effects», «Shields»). No usa icons(), finishDamage ni defSpend del motor para calcular lo
// esperado: cuenta caras de dado, aplica Brace/Redirect/Scatter/Evade y reparte daño escudo→carta por su cuenta y compara el estado final.
// Solo se comprueban los casos «llanos» (sin mejoras/efectos de cartas en juego); los casos con cartas los cubre audit_sp.js por invariantes.
// Límite: es una segunda implementación; si ambas copian el mismo malentendido del texto, no lo detecta.
module.exports=function(A,viol,wrap,getCTX){
  const D=o=>A.isShip(o)?A.def(o).name:A.sdef(o).name;const st={dmg:0,dmgPlain:0,tok:0,evade:0,redirect:0,crit:0,mism:0};
  const faces=d=>{let H=0,C=0,Ac=0;for(const x of d){const f=x.f||'';H+=(f==='H'||f==='HC')?1:0;C+=(f==='C'||f==='HC')?1:0;Ac+=f==='A'?1:0}return {H,C,Ac}};
  const ORD={small:1,medium:2,large:3,huge:4};
  const ADJ={front:['left','right'],rear:['left','right'],left:['front','rear'],right:['front','rear']};
  const ALL=!!process.env.ORAALL; // ORAALL=1: no se excluyen los casos con cartas; las desviaciones se atribuyen a las cartas activas
  const noUp=o=>ALL||(A.isShip(o)?!(o.up&&o.up.length):!(A.sdef(o).ace||A.sdef(o).uniq));
  const plainCards=o=>!(o.dmg||[]).some(c=>c&&c.up);
  /* ---- fichas de defensa ---- */
  wrap('atkAction',function(f0,S,act){const ctx=getCTX();const a=S.atk;
    if(!ctx||!act||act.t!=='defSpend'||!a||a.step!=='def'||act.kyrsta||act.thermal||act.est||act.reactive)return f0.call(this,S,act);
    const tgt=A.byId(S,a.tgt),att=A.byId(S,a.att),i=act.tok,tk=tgt.def&&tgt.def[i];if(!tk)return f0.call(this,S,act);
    const pre={st:tk.st,t:tk.t,dice:a.dice.map(d=>({c:d.c,f:d.f})),spent:(a.spentTypes||[]).slice(),locked:(a.locked||[]).slice(),speed:tgt.speed,band:a.band,tShip:A.isShip(tgt),aShip:A.isShip(att),
      plain:(ALL||(!(S.obj&&S.obj.id)&&!(S.cmdr&&(S.cmdr[0]||S.cmdr[1]))))&&noUp(tgt)&&noUp(att)&&plainCards(tgt)&&plainCards(att)};
    const r=f0.call(this,S,act);if(!r||r.err)return r;st.tok++;
    const id='ORA-TOK';
    if(pre.plain&&pre.spent.includes(pre.t))viol(id+'2','Oráculo/RRG Defense Tokens: un defensor no puede gastar dos fichas del mismo tipo en un ataque','tipo '+pre.t+' ya gastado '+pre.spent,ctx);
    if(pre.plain&&pre.locked.includes(i))viol(id+'3','Oráculo/RRG Dice Icons (Accuracy): una ficha elegida por un icono de puntería no puede gastarse','ficha '+i+' bloqueada',ctx);
    if(pre.tShip&&pre.speed===0&&pre.plain)viol(id+'4','Oráculo/RRG Speed: una nave a velocidad 0 no puede gastar fichas de defensa','velocidad 0',ctx);
    if(pre.plain){
      const exp=pre.st==='ready'?['exh']:['gone'];if(pre.t==='evade'&&pre.st==='ready')exp.push('gone');
      if(!exp.includes(tk.st))viol(id+'1','Oráculo/RRG Defense Tokens: gastar una ficha lista la agota; gastar una agotada la descarta','antes '+pre.st+' ('+pre.t+') después '+tk.st,ctx);
      const nb=pre.dice.length,na=a.dice.length;
      if(pre.t==='scatter'&&na!==0)viol('ORA-SCA1','Oráculo/RRG Defense Tokens (Scatter): se cancelan todos los dados','quedan '+na,ctx);
      if(['brace','redirect','contain','salvo'].includes(pre.t)&&(na!==nb||JSON.stringify(a.dice.map(d=>[d.c,d.f]))!==JSON.stringify(pre.dice.map(d=>[d.c,d.f]))))viol('ORA-DIC1','Oráculo/RRG Defense Tokens: '+pre.t+' no altera los dados','antes '+nb+' después '+na,ctx);
      if(pre.t==='evade'&&pre.band!=null){st.evade++;st['ev_b'+pre.band]=(st['ev_b'+pre.band]||0)+1;const big=pre.aShip&&pre.tShip&&ORD[A.def(att).size]>ORD[A.def(tgt).size];
        if(pre.band>=3){const canc=nb-na,base=Math.min(nb,1+(pre.band>=4?1:0)),mx=Math.min(nb,1+(pre.band>=4?1:0)+(big?1:0));
          if(canc<base||canc>mx)viol('ORA-EVA1','Oráculo/RRG Defense Tokens (Evade): largo alcance cancela 1 dado (+1 a alcance extremo, +1 si el atacante es de clase mayor)','canceladas '+canc+' esperado '+base+'..'+mx+' banda '+pre.band+(big?' mayor':''),ctx)}
        else{const n=1+(big?1:0);let ch=0;for(let k=0;k<Math.min(na,nb);k++)if(a.dice[k].f!==pre.dice[k].f)ch++;
          if(na!==nb||ch>n||a.dice.some((d,k)=>pre.dice[k]&&d.c!==pre.dice[k].c))viol('ORA-EVA2','Oráculo/RRG Defense Tokens (Evade): medio/corto alcance relanza hasta 1 dado (+1 si el atacante es mayor), sin cancelar','dados '+nb+'→'+na+' cambiados '+ch+' máx '+n,ctx)}}
      if(pre.t==='redirect'){st.redirect++;const z=a.redirect&&a.redirect.zone,adj=ADJ[a.tZone];
        if(z&&adj&&A.def(tgt).size!=='huge'&&!adj.includes(z))viol('ORA-RED1','Oráculo/RRG Defense Tokens (Redirect): solo a una zona adyacente a la zona defensora','zona '+z+' no adyacente a '+a.tZone,ctx)}}
    return r});
  /* ---- daño ---- */
  wrap('finishDamage',function(f0,S){const ctx=getCTX();const a=S.atk;if(!ctx||!a)return f0.call(this,S);
    const tgt=A.byId(S,a.tgt),att=A.byId(S,a.att),tS=A.isShip(tgt),aS=A.isShip(att);
    if(process.env.ODBG2&&!global.__d){global.__d=1;console.error('DBG',JSON.stringify(S.cmdr),noUp(tgt),noUp(att),plainCards(tgt),plainCards(att))}
    const plain=(ALL||!(S.cmdr&&(S.cmdr[0]||S.cmdr[1])))&&noUp(tgt)&&noUp(att)&&plainCards(tgt)&&plainCards(att)&&(ALL||(!a.owReduce&&!a.noShield&&!a.thermal&&!a.redirect2))&&!a.barrissZone&&!a.noCritFx&&(ALL||!(S.obj&&S.obj.id));
    const dice=a.dice.map(d=>({c:d.c,f:d.f}));const pre={sh:tS?Object.assign({},tgt.shields):null,dm:tS?tgt.dmg.length:0,hull:tS?0:tgt.hull,hmax:tgt.hmax,z:a.tZone,brace:!!a.brace,red:a.redirect&&a.redirect.zone?{z:a.redirect.zone,n:a.redirect.amount|0}:null,contain:!!a.contain,stdCrit:a.stdCrit!==false};
    const L0=S.log.length,fu0=S.fu||0;const r=f0.call(this,S);const fuD=(S.fu||0)-fu0;
    if(!plain||!r||r.total==null)return r;
    if(S.log.slice(L0).some(l=>/salva|contraataca|Precision|voltea|choca|se mueve|obstáculo|solapa/i.test(l.text)))return r; // ataques anidados: los cubre audit_sp
    const f=faces(dice);let total;
    if(tS&&aS)total=f.H+f.C;else if(tS&&!aS){if(f.C>0)return r;total=f.H}else{if(!aS&&f.C>0)return r;total=f.H}
    if(pre.brace)total-=Math.floor(total/2);
    st.dmg++;if(r.total!==total){st.mism++;viol('ORA-DMG1','Oráculo/RRG Dice Icons + Defense Tokens: daño total = H + C (nave vs nave; H en el resto), Brace lo reduce a la mitad redondeando hacia arriba','obj '+(S.obj&&S.obj.id)+' att '+D(att)+(aS?' '+a.aZone:'')+' tgt '+D(tgt)+' '+(tS?a.tZone:'')+' motor '+r.total+' oráculo '+total+' dados '+dice.map(d=>d.f||'-').join(',')+(pre.brace?' brace':''),ctx);return r}
    if(tS){const sh=Object.assign({},pre.sh);let rem=total;
      if(pre.red){const t=Math.min(pre.red.n,sh[pre.red.z]||0,rem);sh[pre.red.z]-=t;rem-=t}
      let cards=0,dm=pre.dm;
      for(let k=0;k<rem&&dm<pre.hmax;k++){if(sh[pre.z]>0)sh[pre.z]--;else{cards++;dm++}}
      st.dmgPlain++;const got=tgt.dmg.length-pre.dm;
      if(fuD<=0){ // sin carta boca arriba repartida no hay efectos inmediatos: el reparto debe coincidir exactamente
        const bad=Object.keys(sh).filter(z=>sh[z]!==tgt.shields[z]);
        if(bad.length)viol('ORA-DMG2','Oráculo/RRG Damage + Shields: el daño reduce primero los escudos de la zona defensora (tras Redirect) y luego reparte cartas','pre '+JSON.stringify(pre.sh)+' post '+JSON.stringify(tgt.shields)+' att '+D(att)+' sq? '+!aS+' tgt '+D(tgt)+' zona '+bad[0]+' oráculo '+sh[bad[0]]+' motor '+tgt.shields[bad[0]]+' total '+total+' zona def '+pre.z+(pre.red?' redirect '+pre.red.z+':'+pre.red.n:''),ctx);
        if(got!==cards)viol('ORA-DMG3','Oráculo/RRG Damage: se reparte una carta por cada daño que no absorben los escudos','cartas motor '+got+' oráculo '+cards+' total '+total,ctx)}
      else if(got<cards)viol('ORA-DMG3','Oráculo/RRG Damage: se reparte una carta por cada daño que no absorben los escudos','cartas motor '+got+' < oráculo '+cards+' (con boca arriba)',ctx);
      if((tgt.dmg.length>=pre.hmax)!==!!tgt.destroyed)viol('ORA-DMG4','Oráculo/RRG Damage: la nave se destruye al tener tantas cartas como su casco','cartas '+tgt.dmg.length+'/'+pre.hmax+' destruida '+tgt.destroyed,ctx);
      if(aS&&f.C>0&&!pre.contain&&pre.stdCrit&&cards>0){st.crit++;if(fuD<1&&!tgt.destroyed)viol('ORA-CRI1','Oráculo/RRG Critical Effects: el efecto crítico estándar da boca arriba la primera carta','cartas nuevas '+got+' boca arriba (S.fu) '+fuD,ctx)}
      if(pre.contain&&aS&&cards>0&&fuD>0&&noUp(att))viol('ORA-CON1','Oráculo/RRG Defense Tokens (Contain): el atacante no resuelve el efecto crítico estándar','carta boca arriba con Contain',ctx)}
    else{const h=Math.max(0,pre.hull-total);if(tgt.hull!==h)viol('ORA-DMG5','Oráculo/RRG Damage: un escuadrón pierde casco igual al daño','casco motor '+tgt.hull+' oráculo '+h+' total '+total,ctx);
      if((h===0)!==!!tgt.destroyed)viol('ORA-DMG6','Oráculo/RRG Damage: un escuadrón sin casco se destruye','casco '+tgt.hull+' destruido '+tgt.destroyed,ctx)}
    return r});
  return st};
