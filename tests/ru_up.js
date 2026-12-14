// Unidades RRG: errata de mejoras (pp. 23-28) — comprobaciones de comportamiento
const {A,ok,eq,mk,place,sh0,sh1}=require('./rrg_units.js');
const finish=(S)=>{let g=0;while(S.atk&&g++<20){if(S.atk.step==='mod'){A.atkAction(S,{t:'lock',tokens:[]})}else if(S.atk.step==='def'){A.atkAction(S,{t:'defDone'})}else break}};
// p25 Gunnery Team: solo tras resolver Concentrar fuego el siguiente ataque puede salir de la misma zona; ninguna zona apunta a la misma nave dos veces
for(const useCF of [false,true]){
  const S=place(mk({s0:['mc80c'],s1:['cr90a','cr90a'],u0:[['gunneryteam']]}));S.cmdr=[null,null];
  const a=sh0(S);const [t1,t2]=S.ships.filter(s=>s.owner===1);a.x=450;a.y=800;a.a=0;a.shields.front=a.shields.front;
  t1.x=420;t1.y=600;t1.a=Math.PI;t2.x=500;t2.y=620;t2.a=Math.PI;[t1,t2].forEach(t=>{t.def=[]});
  a.toks={nav:0,sq:0,rep:0,con:useCF?1:0};a.dials=['nav'];A.activate(S,a.id);S.act.step='attack';
  const T1=A.legalTargets(S,a,'front').find(t=>t.o===t1&&t.zone==='rear'||t.o===t1);ok(!!T1,'p25 GunneryTeam','objetivo 1 legal');
  if(!T1)continue;const at=A.startAttack(S,a,'front',T1,false);
  if(useCF){ok(A.atkAction(S,{t:'conTok',die:0}).ok,'p25 GunneryTeam','Concentrar fuego (ficha) en el primer ataque');}
  finish(S);
  const again=A.legalTargets(S,a,'front').filter(t=>t.o===t2);
  eq(again.length>0,useCF,'p25 GunneryTeam','la zona repite solo si se resolvió Concentrar fuego (CF='+useCF+')');
  const same=A.legalTargets(S,a,'front').filter(t=>t.o===t1);eq(same.length,0,'p25 GunneryTeam','no puede apuntar a la misma nave dos veces desde la misma zona');
  if(useCF&&again.length){A.startAttack(S,a,'front',again[0],false);finish(S);eq(A.legalTargets(S,a,'front').length,0,'p25 GunneryTeam','solo el SIGUIENTE ataque: después la zona queda usada');}
}
require('./rrg_units.js');
