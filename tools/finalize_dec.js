// node tools/finalize_dec.js stats1.json stats2.json ... -> js/weights_dec.js
const fs=require('fs');const st={};let ok=0;
for(const f of process.argv.slice(2)){const j=JSON.parse(fs.readFileSync(f));ok+=j.ok;for(const [k,[n,s]] of Object.entries(j.st)){const e=st[k]||(st[k]=[0,0]);e[0]+=n;e[1]+=s}}
const kinds={};for(const [k,[n,s]] of Object.entries(st)){const [kd,ky]=k.split('|');const e=kinds[kd]||(kinds[kd]={n:0,s:0,keys:{}});e.n+=n;e.s+=s;e.keys[ky]=[n,s]}
const out={};let tot=0,kept=0;
for(const [kd,e] of Object.entries(kinds)){const base=e.s/e.n;const t={};
  for(const [ky,[n,s]] of Object.entries(e.keys)){tot++;if(n<30)continue;const adv=(s/n-base)*n/(n+60); // reducción hacia 0 con pocas muestras
    const v=Math.max(-1.2,Math.min(1.2,adv*(+process.env.SCALE||6)));if(Math.abs(v)>=0.05){t[ky]=+v.toFixed(3);kept++}}
  if(Object.keys(t).length)out[kd]=t}
fs.writeFileSync('js/weights_dec.js','/* Política de decisiones aprendida (tools/train_dec.js + finalize_dec.js). '+ok+' partidas con exploración. */\nglobalThis.DECSET='+JSON.stringify(out)+';\n');
console.log('tipos',Object.keys(kinds).length,'claves',tot,'con valor',kept,'partidas',ok);
