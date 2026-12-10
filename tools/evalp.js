// node tools/evalp.js candA.json candB.json levelA levelB N seed  -> win% de A (json: {params} o {} para DEFAULT; "easy" etc. = sin params)
const fs=require('fs'),path=require('path');process.chdir(path.join(__dirname,'..'));
const A=require('../tools_load.js')(JSON.parse(fs.readFileSync('tools/core.json','utf8')));
const P=f=>f==='default'?globalThis.AIDEFAULT:f==='sets'?null:JSON.parse(fs.readFileSync(f,'utf8')).params;
const [,,fa,fb,la,lb,N,seed]=process.argv;const pa=P(fa),pb=P(fb);
const REB=Object.keys(FLEETS).filter(k=>['rebel','republic'].includes(FLEETS[k].faction)),EMP=Object.keys(FLEETS).filter(k=>['empire','separatist'].includes(FLEETS[k].faction));
function rs(s){let x=s>>>0||1;return()=>{x^=x<<13;x>>>=0;x^=x>>>17;x^=x<<5;x>>>=0;return x/4294967296}}
if(process.env.RK)globalThis.AIROLL_K=+process.env.RK;if(process.env.RM)globalThis.AIROLL_M=+process.env.RM;let w=0,l=0,d=0;const n=+N||40;
for(let g=0;g<n;g++){const sd=(+seed||9)*1000+g,rn=rs(sd);const a=REB[rn()*REB.length|0],b=EMP[rn()*EMP.length|0];const side=g%2;
 globalThis.AIPS=side===0?[pa,pb]:[pb,pa];
 const S=playAI({fleets:[FLEETS[a],FLEETS[b]],seed:sd,levels:side===0?[la,lb]:[lb,la]},4000);
 if(S.phase!=='over'||S.stuck)d++;else if(S.winner===side)w++;else l++}
console.log(`A(${fa},${la}) vs B(${fb},${lb}): W${w} L${l} D${d}  win%=${(100*(w+d/2)/n).toFixed(1)}`);
