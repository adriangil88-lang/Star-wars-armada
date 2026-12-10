// Aprendizaje de la política de decisiones (js/dpol.js) por autojuego con exploración.
// node tools/train_dec.js <partidas> <semilla> <salida_stats.json> [epsilon]
const fs=require('fs'),path=require('path');process.chdir(path.join(__dirname,'..'));
const A=require('../tools_load.js')(JSON.parse(fs.readFileSync('tools/core.json','utf8')));
const [,,N,SEED,OUT,EPS]=process.argv;const n=+N||200,seed=+SEED||1;
const REB=Object.keys(FLEETS).filter(k=>['rebel','republic'].includes(FLEETS[k].faction)),EMP=Object.keys(FLEETS).filter(k=>['empire','separatist'].includes(FLEETS[k].faction));
function rs(s){let x=s>>>0||1;return()=>{x^=x<<13;x>>>=0;x^=x>>>17;x^=x<<5;x>>>=0;return x/4294967296}}
const st={}; // clave -> [n,suma]
globalThis.DEXP=+EPS||0.2;let ok=0;const t0=Date.now();
for(let g=0;g<n;g++){const sd=seed*100000+g,rn=rs(sd);const a=REB[rn()*REB.length|0],b=EMP[rn()*EMP.length|0];
  globalThis.DREC=[];let S;try{S=playAI({fleets:[FLEETS[a],FLEETS[b]],seed:sd,levels:['medium','medium']},4000)}catch(e){continue}
  if(S.phase!=='over'||S.stuck)continue;ok++;const sc=A.score(S);
  for(const [p,k] of globalThis.DREC){const d=(p===0?sc[0]-sc[1]:sc[1]-sc[0]);const r=(S.winner===p?1:0)+0.15*Math.max(-1,Math.min(1,d/180));
    const e=st[k]||(st[k]=[0,0]);e[0]++;e[1]+=r}
  if(g%100===99)process.stderr.write(`${g+1}/${n} ${((Date.now()-t0)/1000)|0}s claves=${Object.keys(st).length}\n`)}
fs.writeFileSync(OUT,JSON.stringify({ok,st}));console.log('partidas válidas',ok,'claves',Object.keys(st).length);
