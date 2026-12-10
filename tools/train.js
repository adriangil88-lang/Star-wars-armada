// Entrenamiento por autojuego (estrategias evolutivas). Uso: node tools/train.js [generaciones] [semilla]
const load=require('../tools_load.js');const A=load(['js/data.js','js/geom.js','js/rules.js','js/ai.js']);
const fs=require('fs');
const GEN=+process.argv[2]||30,POP=8,GAMES=10;let seedBase=+process.argv[3]||1000;
const matchups=[[FLEETS.rebel_core,FLEETS.empire_core],[FLEETS.rebel_alt,FLEETS.empire_alt],[FLEETS.rebel_core,FLEETS.empire_alt],[FLEETS.rebel_alt,FLEETS.empire_core]];
function rnd(){return Math.random()}function gauss(){return Math.sqrt(-2*Math.log(rnd()+1e-12))*Math.cos(2*Math.PI*rnd())}
function duel(wA,wB){ // devuelve puntuación media de A (1 victoria, 0.5 empate-ish) en GAMES partidas, alternando bandos
  let sc=0;for(let g=0;g<GAMES;g++){const m=matchups[g%matchups.length];const aSide=g%2;
    globalThis.AIW=aSide===0?[wA,wB]:[wB,wA];
    const S=playAI({fleets:m,seed:seedBase+g*7919,levels:['medium','medium']},4000);
    const pts=A.score(S);const diff=(aSide===0?pts[0]-pts[1]:pts[1]-pts[0]);
    const win=S.winner===aSide?1:S.winner===null?0.5:0;sc+=win+0.002*Math.max(-200,Math.min(200,diff))}
  globalThis.AIW=null;return sc/GAMES}
let best=(globalThis.AIWEIGHTS).slice();let sigma=0.35;
const log=[];
for(let gen=0;gen<GEN;gen++){
  seedBase+=1;let cand=null,cs=-1;
  for(let i=0;i<POP;i++){const w=best.map(x=>x+gauss()*sigma);const s=duel(w,best);if(s>cs){cs=s;cand=w}}
  if(cs>0.5+0.02){best=cand;console.log('gen',gen,'mejora',cs.toFixed(3));}else{sigma=Math.max(0.1,sigma*0.95)}
  log.push(cs)}
fs.writeFileSync(__dirname+'/../js/weights.js','/* Pesos de la IA entrenados por autojuego (tools/train.js) */\nglobalThis.AIWEIGHTS='+JSON.stringify(best.map(x=>+x.toFixed(3)))+';\n');
console.log('pesos finales',best.map(x=>+x.toFixed(2)).join(','));
