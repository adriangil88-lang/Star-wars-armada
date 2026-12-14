// v260: cartas del mod de TTS que faltaban o estaban fusionadas (Ahsoka ×2, Admiral Ozzel oficial, Darth Vader equipo, facciones de Mercy Mission / Jedi Hostage)
const {A,ok,eq,mk,place,sh0,sh1}=require('./rrg_units.js');
eq([UPG.ahsokatano.pts,UPG.ahsokatano.fac],[2,['rebel']],'v260 Ahsoka','Ahsoka Tano Rebelde: 2 pts, Rebeldes');
eq([UPG.ahsokatanorep.pts,UPG.ahsokatanorep.fac],[6,['republic']],'v260 Ahsoka','Ahsoka Tano República: 6 pts, República');
ok(/Snipe/.test(UPG.ahsokatanorep.txt)&&/ficha de comando/.test(UPG.ahsokatano.txt),'v260 Ahsoka','cada carta con su texto');
eq(UPG.mercymission.fac,['republic'],'v260 Fac','Mercy Mission es de la República');eq(UPG.jedihostage.fac,['separatist'],'v260 Fac','Jedi Hostage es Separatista');
const f=(fac,ships,up)=>({name:fac,faction:fac,ships,squads:[],upg:ships.map((_,i)=>(up&&up[i])||[]),cmdr:null});
{ const S=A.newGame({fleets:[f('rebel',['cr90a']),f('empire',['vic1'],[['admiralozzelofc']])],seed:5,initPick:0,levels:['easy','easy'],objs:null});
  let g=0;while(S.ask&&S.ask.kind!=='ozzelAsk'&&g++<40)A.answer(S,S.ask.opts[0].id);
  ok(S.ask&&S.ask.kind==='ozzelAsk','v260 Ozzel','tras desplegar, el oficial Ozzel ofrece la maniobra de velocidad 1');
  if(S.ask&&S.ask.kind==='ozzelAsk'){const s=A.byId(S,S.ask.data.ship);const p0=[s.x,s.y];A.answer(S,'yes');ok(S.ask&&S.ask.kind==='ozzelDir','v260 Ozzel','pregunta el rumbo');A.answer(S,'0');
   ok(Math.hypot(s.x-p0[0],s.y-p0[1])>50,'v260 Ozzel','la nave avanza ~1 segmento ('+Math.hypot(s.x-p0[0],s.y-p0[1]).toFixed(1)+')');ok(!S.act||S.act.ship!==s.id||S.act.step!=='move','v260 Ozzel','sin activación abierta')}}
{ const S=place(mk({s0:['cr90a'],s1:['cr90a'],u0:[['darthvaderwt']],u1:[['ionpulse']]}));const a=sh0(S),b=sh1(S);b.up=[{id:'heavyturbolasertowers'}].filter(x=>UPG[x.id]);b.up=[{id:'ioncannonbatteries'}];a.x=450;a.y=600;b.x=450;b.y=500;a.rev='sq';a.revUsed=false;a.up=[{id:'darthvaderwt'}];
  A.upReveal(S,a);ok(S.ask&&S.ask.kind==='vaderWt','v260 Vader','Darth Vader (equipo) ofrece descartar una mejora enemiga');A.answer(S,S.ask.opts[0].id);ok(!b.up.length&&!a.up.length&&a.revUsed,'v260 Vader','descarta la mejora enemiga, su propia carta y el dial de Escuadrón');}
