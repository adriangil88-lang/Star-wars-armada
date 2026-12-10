const {chromium}=require('playwright');
const seed=+process.argv[2]||1,STEPS=+process.argv[3]||400;
(async()=>{const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.accept().catch(()=>{}));
await p.addInitScript(s=>{let x=s;Math.random=()=>{x=(x*48271)%2147483647;return x/2147483647}},seed);
await p.goto('http://localhost:8769/index.html');await p.waitForTimeout(1200);
await p.evaluate(()=>{try{localStorage.removeItem('armada_ritr')}catch(e){}document.querySelector('#hCamp').click()});await p.waitForTimeout(300);
const seen={},viol=[];let last='',same=0,battles=0;
for(let i=0;i<STEPS;i++){
 const r=await p.evaluate(()=>{
  const A=Armada,S=window.UI&&UI.S,C=RITRC&&RITRC.C;
  // batalla en curso: jugarla con IA
  if(S&&S.camp&&S.camp.rit&&S.phase!=='over'){S.players[0].ai='easy';let n=0;for(let t=0;t<6000&&S.phase!=='over';t++){try{if(S.ask)A.answer(S,S.ask.opts[0].id);else UIdebug.tick()}catch(e){return {err:'batalla '+e.message}}n++}return {battle:1,over:S.phase==='over',n}}
  const o=document.querySelector('#overlay');if(!o||o.classList.contains('hidden'))return {noov:1,ph:C&&C.ph};
  const els=[...o.querySelectorAll('button,[data-loc],[data-n],[data-i],[data-k],.btn,select')].filter(e=>e.offsetParent&&!e.disabled);
  return {txt:o.innerText.slice(0,60),n:els.length,ph:C&&C.ph,mg:C&&C.mg,cp:C&&C.cp,act:C&&C.act}});
 if(r.err){viol.push(r.err);break}
 if(r.battle){battles++;seen.battle=(seen.battle||0)+1;
   // tras la batalla debe haber un settle (la UI lo gestiona en endGame); damos un tick
   await p.waitForTimeout(300);continue}
 const key=JSON.stringify([r.txt,r.ph,r.mg]);seen[r.ph+'/'+r.mg]=1;
 if(key===last)same++;else same=0;last=key;if(same===40){const d=await p.evaluate(()=>{const o=document.querySelector('#overlay');return o?o.innerText.slice(0,500)+' || BTN: '+[...o.querySelectorAll('button')].map(b=>b.innerText.slice(0,18)+(b.disabled?'(dis)':'')).join(',')+' || '+(window.UI&&UI.S?('S.phase='+UI.S.phase+' ask='+(UI.S.ask&&UI.S.ask.kind)):'noS'):'no overlay'});console.log('STUCK',i,d.replace(/\n/g,' | '))}
 const act=await p.evaluate(({same,i})=>{const o=document.querySelector('#overlay');if(!o||o.classList.contains('hidden'))return 'sin overlay';
  // rellenar selects con una opción válida
  o.querySelectorAll('select').forEach(s=>{if(!s.value||same>3){const ops=[...s.options].filter(x=>x.value);if(ops.length){s.value=ops[Math.floor(Math.random()*ops.length)].value;s.dispatchEvent(new Event('change'))}}});
  const vis=e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&!e.disabled};
  const au=o.querySelector('#bAuto');if(au){const ok=o.querySelector('#bOk');if(window.__aut===1&&ok){window.__aut=0;ok.click();return 'bOk'}window.__aut=1;au.click();return 'bAuto'}
  const go=o.querySelector('#mapGo');if(go&&vis(go)&&window.__lg!==1){window.__lg=1;go.click();return 'mapGo'}window.__lg=0;
  const nodes=[...o.querySelectorAll('.mnode')].filter(e=>vis(e)&&e.style.opacity!=='0.35');
  const bs=[...o.querySelectorAll('button,.btn,[data-loc],[data-i],[data-k],[data-n],[data-obj],[data-pick],[data-d],.fleetcard,[data-l]:not(.mnode)')].filter(vis);
  if(nodes.length&&(!bs.length||Math.random()<0.7)){const e=nodes[(i*7+same*3)%nodes.length];e.dispatchEvent(new MouseEvent('click',{bubbles:true}));return 'nodo '+e.dataset.l}
  const bad=/Abandonar|Reiniciar|Cancelar|Salir|Borrar|Cerrar|✕|Nueva campaña/i;
  const pri=bs.filter(e=>/pri/.test(e.className)&&!bad.test(e.innerText));
  const good=bs.filter(e=>!bad.test(e.innerText));
  const pool=(same<2&&pri.length)?pri:(good.length?good:bs);
  const e=pool[Math.floor(Math.random()*pool.length)];const t=(e.innerText||e.dataset.loc||e.dataset.k||'').slice(0,30);e.click();return t},{same,i});
 await p.waitForTimeout(120);
 if(i%25===0){const inv=await p.evaluate(()=>{const C=RITRC.C;if(!C)return null;const v=[];try{for(const F of C.fleets){if(F.dead)continue;const m=RITRC.legalMsg(F,9999,F.team);}
   for(const t of [0,1]){if(RITRC.teamBases(t).length>RITRC.maxBases()+3)v.push('bases>max team'+t+' '+RITRC.teamBases(t).length)}
   if(C.cp&&(isNaN(C.cp[0])||isNaN(C.cp[1])))v.push('cp NaN');}catch(e){v.push('inv EXC '+e.message)}return v});if(inv&&inv.length)viol.push(...inv)}
}
const fin=await p.evaluate(()=>{const C=RITRC.C;return C&&{ph:C.ph,mg:C.mg,act:C.act,cp:C.cp,bi:C.bi,bat:C.battles&&C.battles.length,fl:C.fleets.map(f=>[f.team,f.ships.length,f.squads.length,f.dead])}});
const scr=await p.evaluate(()=>{const o=document.querySelector('#overlay');return o?o.innerText.slice(0,300).replace(/\n/g,' | ')+' BTN:'+[...o.querySelectorAll('button')].map(b=>b.innerText.slice(0,15)).join(','):'no overlay'});console.log('SCREEN',scr);console.log('seed',seed,'battles',battles,'estados',Object.keys(seen).join(','));console.log('final',JSON.stringify(fin));console.log('viol',viol.slice(0,6));console.log('pageerrors',errs.slice(0,6));await b.close()})();
