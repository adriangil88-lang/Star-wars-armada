// Gradiente de política (REINFORCE, autojuego) sobre los pesos de maniobra w. node tools/pg.js <iters> <games/iter> <semilla> <salida.json> [entrada.json]
const fs=require('fs'),path=require('path');process.chdir(path.join(__dirname,'..'));
const A=require('../tools_load.js')(JSON.parse(fs.readFileSync('tools/core.json','utf8')));
const [,,IT,NG,SEED,OUT,IN]=process.argv;
const REB=Object.keys(FLEETS).filter(k=>['rebel','republic'].includes(FLEETS[k].faction)),EMP=Object.keys(FLEETS).filter(k=>['empire','separatist'].includes(FLEETS[k].faction));
function rs(s){let x=s>>>0||1;return()=>{x^=x<<13;x>>>=0;x^=x>>>17;x^=x<<5;x>>>=0;return x/4294967296}}
let P=JSON.parse(JSON.stringify(IN?JSON.parse(fs.readFileSync(IN,'utf8')).params:globalThis.AIDEFAULT));
const NF=P.w.length;const m=new Array(NF).fill(0),v=new Array(NF).fill(0);let t=0;const lr=+process.env.LR||0.03;
for(let it=0;it<+IT;it++){
  const grad=new Array(NF).fill(0);let nd=0,wins=0;
  for(let g=0;g<+NG;g++){const sd=(+SEED)*100000+it*1000+g,rn=rs(sd);const a=REB[rn()*REB.length|0],b=EMP[rn()*EMP.length|0];
    globalThis.AIPS=[P,P];globalThis.AIREC=[];
    let S;try{S=playAI({fleets:[FLEETS[a],FLEETS[b]],seed:sd,levels:['train','train']},4000)}catch(e){continue}
    if(S.phase!=='over'||S.stuck)continue;const sc=A.score(S);
    const R=[0,0];for(const p of [0,1]){const d=(p===0?sc[0]-sc[1]:sc[1]-sc[0]);R[p]=0.7*(S.winner===p?1:-1)+0.3*Math.max(-1,Math.min(1,d/180))}
    for(const r of globalThis.AIREC){for(let k=0;k<NF;k++)grad[k]+=R[r.p]*r.g[k];nd++}}
  if(!nd)continue;for(let k=0;k<NF;k++)grad[k]/=nd;
  t++;for(let k=0;k<NF;k++){m[k]=0.9*m[k]+0.1*grad[k];v[k]=0.999*v[k]+0.001*grad[k]*grad[k];P.w[k]+=lr*(m[k]/(1-Math.pow(0.9,t)))/(Math.sqrt(v[k]/(1-Math.pow(0.999,t)))+1e-8)}
  console.log(`it ${it} dec=${nd} |g|=${Math.sqrt(grad.reduce((a,x)=>a+x*x,0)).toFixed(4)}`);
  fs.writeFileSync(OUT,JSON.stringify({params:P,it}))}
