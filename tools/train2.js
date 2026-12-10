// Entrenamiento por autojuego de la IA de Armada (estrategias evolutivas con antitéticos y opositores de un "salón de la fama").
// Uso: node tools/train2.js <nivel:medium|hard> <generaciones> <semilla> [archivo_salida.json]
// Procesos: usa 2 trabajadores (child_process.fork).
const cp=require('child_process'),fs=require('fs'),path=require('path');
const ROOT=path.join(__dirname,'..');
if(process.env.TRAIN_WORKER){ // ---------- trabajador
  process.chdir(ROOT);
  const load=require(path.join(ROOT,'tools_load.js'));
  const A=load(JSON.parse(fs.readFileSync(path.join(ROOT,'tools/core.json'),'utf8')));
  const REB=Object.keys(FLEETS).filter(k=>['rebel','republic'].includes(FLEETS[k].faction)),EMP=Object.keys(FLEETS).filter(k=>['empire','separatist'].includes(FLEETS[k].faction));
  function rs(seed){let x=seed>>>0||1;return()=>{x^=x<<13;x>>>=0;x^=x>>>17;x^=x<<5;x>>>=0;return x/4294967296}}
  process.on('message',m=>{
    const r=[];
    for(const g of m.games){const rn=rs(g.seed);const a=REB[rn()*REB.length|0],b=EMP[rn()*EMP.length|0];
      const side=g.side; // lado del candidato (0 = bando rebelde/república)
      globalThis.AIPS=side===0?[m.cand,m.opp]:[m.opp,m.cand];
      let S;try{S=playAI({fleets:[FLEETS[a],FLEETS[b]],seed:g.seed,levels:side===0?[m.lc,m.lo]:[m.lo,m.lc],objs:(process.env.NOOBJ||rn()>=0.7)?null:[OBJ.pick3(rn),OBJ.pick3(rn)],ai:['x','y']},4000)}catch(e){r.push({err:String(e).slice(0,200)});continue}
      const sc=A.score(S);const diff=(side===0?sc[0]-sc[1]:sc[1]-sc[0]);
      const done=S.phase==='over'&&!S.stuck;const win=done?(S.winner===side?1:0):0.5;
      r.push({win,diff,rounds:S.round})}
    process.send({id:m.id,r})});
  process.send({ready:1});
}else{
  module.exports={};
  const level=process.argv[2]||'medium',GEN=+process.argv[3]||30;let seed=+process.argv[4]||1;const outFile=process.argv[5]||path.join(ROOT,'tools/train_'+level+'.json');
  process.chdir(ROOT);require(path.join(ROOT,'tools_load.js'))(JSON.parse(fs.readFileSync(path.join(ROOT,'tools/core.json'),'utf8')));
  const NW=2;const workers=[];let pend=new Map(),nid=1;
  function mk(){const w=cp.fork(__filename,[],{env:{...process.env,TRAIN_WORKER:'1'}});w.on('message',m=>{if(m.id&&pend.has(m.id)){pend.get(m.id)(m.r);pend.delete(m.id)}});return w}
  for(let i=0;i<NW;i++)workers.push(mk());
  let rr=0;function run(cand,opp,lc,lo,games){return new Promise(res=>{const id=nid++;pend.set(id,res);workers[rr++%NW].send({id,cand,opp,lc,lo,games})})}
  async function fit(cand,opp,lc,lo,seeds){ // devuelve fitness: victoria + pequeña diferencia de puntos
    const half=Math.ceil(seeds.length/2);const g0=seeds.slice(0,half).map((s,i)=>({seed:s,side:i%2})),g1=seeds.slice(half).map((s,i)=>({seed:s,side:i%2}));
    const [r0,r1]=await Promise.all([run(cand,opp,lc,lo,g0),run(cand,opp,lc,lo,g1)]);const r=r0.concat(r1).filter(x=>!x.err);
    if(!r.length)return {f:0,win:0,n:0};const win=r.reduce((a,x)=>a+x.win,0)/r.length,diff=r.reduce((a,x)=>a+Math.max(-1,Math.min(1,x.diff/180)),0)/r.length;
    return {f:win+0.15*diff,win,n:r.length}}
  // ---- vectorización
  const DEF=JSON.parse(JSON.stringify(globalThis.AIDEFAULT));
  const keys=[];(function walk(o,pre){for(const k of Object.keys(o)){const v=o[k];if(Array.isArray(v))v.forEach((x,i)=>keys.push([pre.concat(k,i),x]));else if(typeof v==='object')walk(v,pre.concat(k));else keys.push([pre.concat(k),v])}})(DEF,[]);
  const scale=keys.map(([p,v])=>p[0]==='w'?0.35:p[0]==='hla'?0.1:Math.max(0.15,Math.abs(v)*0.35));
  const frozen=new Set(JSON.parse(process.env.FROZEN||'[]'));
  const get=(o,p)=>p.reduce((a,k)=>a[k],o);
  function toObj(vec){const o=JSON.parse(JSON.stringify(DEF));keys.forEach(([p],i)=>{const par=get(o,p.slice(0,-1));par[p[p.length-1]]=vec[i]});return o}
  function clampV(vec){return vec.map((x,i)=>{const p=keys[i][0];if(p[0]==='hla')return Math.max(0.1,Math.min(0.8,x));if(p[0]==='def'||p[0]==='atk'&&p[1]!=='ptsW'||p[0]==='sq'&&p[1]!=='dist')return x;return x})}
  const rnd=()=>Math.random(),gauss=()=>Math.sqrt(-2*Math.log(rnd()+1e-12))*Math.cos(2*Math.PI*rnd());
  (async()=>{
    let theta=JSON.parse(process.env.START_VEC||'null')||keys.map(([,v])=>v);
    const lc=level,hof=[]; const baseOpp=JSON.parse(process.env.OPP_P||'null')||DEF;let oppLevel=process.env.OPP_LEVEL||'medium';
    const opps=[{p:baseOpp,l:oppLevel}];const LAM=+process.env.LAM||12,NG=+process.env.NG||12;let lr=0.5,best=theta.slice(),bestScore=-1;
    const log=[];const t0=Date.now();
    for(let g=0;g<GEN;g++){
      const seeds=Array.from({length:NG},(_,i)=>seed*100003+g*977+i*131);
      const eps=[],fs=[];
      const op=opps[g%opps.length];
      for(let i=0;i<LAM/2;i++){const e=keys.map((_,j)=>frozen.has(keys[j][0].join('.'))?0:gauss()*scale[j]*lr);
        for(const sg of [1,-1]){const cand=clampV(theta.map((x,j)=>x+sg*e[j]));const r=await fit(toObj(cand),op.p,lc,op.l,seeds);eps.push(sg===1?e:e.map(x=>-x));fs.push(r.f)}}
      const rank=fs.map((f,i)=>[f,i]).sort((a,b)=>b[0]-a[0]);const wts=new Array(LAM).fill(0);rank.forEach(([,i],k)=>{wts[i]=Math.max(0,Math.log(LAM/2+1)-Math.log(k+1))});const ws=wts.reduce((a,b)=>a+b,0)||1;
      const upd=new Array(theta.length).fill(0);for(let i=0;i<LAM;i++)for(let j=0;j<theta.length;j++)upd[j]+=wts[i]/ws*eps[i][j];
      theta=clampV(theta.map((x,j)=>x+upd[j]));
      // evaluación del centro frente a oponente (semillas nuevas)
      const ev=await fit(toObj(theta),op.p,lc,op.l,Array.from({length:16},(_,i)=>seed*7919+g*53+i*17+500000));
      log.push(ev.win);
      console.log(`gen ${g} vs ${op.l}#${g%opps.length} win=${ev.win.toFixed(3)} f=${ev.f.toFixed(3)} maxcand=${rank[0][0].toFixed(2)} t=${((Date.now()-t0)/1000)|0}s`);
      if(ev.f>bestScore){bestScore=ev.f;best=theta.slice()}
      if(!process.env.NOHOF&&(g+1)%10===0){ // salón de la fama: guarda el actual como oponente
        opps.push({p:toObj(best),l:lc});if(opps.length>4)opps.splice(1,1)}
      fs_write(outFile,{level,theta,best,bestScore,log,params:toObj(best)});
    }
    console.log('FIN best',bestScore.toFixed(3));process.exit(0)})();
  function fs_write(f,o){fs.writeFileSync(f,JSON.stringify(o))}
}
