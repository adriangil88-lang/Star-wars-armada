const {run}=require('./lib.js');
const T=(n,body)=>[n,new Function('return (async()=>{'+body+'})()')];
const pre=`const A=Armada;const F0=Object.values(FLEETS).find(f=>f.faction==='rebel'),F1=Object.values(FLEETS).find(f=>f.faction==='empire');
 const S=mk(F0,F1,{ai:'easy'});UI.S=S;UI.paused=false;const sleep=ms=>new Promise(r=>setTimeout(r,ms));`;
run([
T('carga y ajustes',`const ok0=!!window.POL&&!!document.querySelector('#btnOpt')&&!!document.querySelector('#hintBar');document.querySelector('#btnOpt').click();await new Promise(r=>setTimeout(r,50));
 const m=document.querySelector('#polModal');const has=!!m&&m.querySelectorAll('.sw').length>=6;
 m.querySelector('[data-k=cb]').click();const cb=document.body.classList.contains('cb');m.querySelector('[data-seg=q] [data-v=low]').click();const dpr=window.POLDPR===1;
 m.querySelector('[data-k=big]').click();const big=document.body.classList.contains('big');m.querySelector('[data-seg=hand] [data-v=l]').click();const l=document.body.classList.contains('lefty');
 document.querySelector('#polModal .wx').click();POL.o.cb=0;POL.o.big=0;POL.o.hand='r';POL.o.q='auto';POL.save();POL.apply();return {ok:ok0&&has&&cb&&dpr&&big&&l&&!document.querySelector('#polModal'),ok0,has,cb,dpr,big,l}`),
T('sonido sin excepciones',`let err=null;try{POL.o.snd=1;['laser','hit','boom','dice','cmd','move','turn','win','lose','ach'].forEach(k=>POL.sfx(k,3))}catch(e){err=String(e)}return {ok:!err,err}`),
T('barra qué hago',pre+`await sleep(600);const t=document.querySelector('#hintBar').textContent;return {ok:t.length>5,t}`),
T('dados animan',pre+`document.querySelector('#panel').innerHTML='<span class="die r">H</span><span class="die b">C</span>';await sleep(80);const a=document.querySelectorAll('#panel .die.roll').length;
 document.body.classList.add('cb');const lab=document.querySelector('#panel .die').dataset.c;document.body.classList.remove('cb');return {ok:a===2&&lab==='R',a,lab}`),
T('estadisticas y logros',pre+`localStorage.removeItem('armada_stats');UI.humans=[true,false];UI.cfg={ai:'hard',f0:Object.keys(FLEETS)[0],f1:Object.keys(FLEETS)[1]};
 S.phase='over';S.winner=0;S.scores=[300,100];S.round=4;S.ships.filter(x=>x.owner===1).slice(0,5).forEach(x=>x.destroyed=true);await sleep(1300);
 const st=POL.st();const ids=Object.keys(st.ach);POL.openStats();const dom=!!document.querySelector('#polModal .ach.on');document.querySelector('#polModal .wx').click();
 return {ok:st.games===1&&st.wins===1&&ids.includes('first')&&ids.includes('hard')&&ids.includes('clean')&&ids.includes('crush')&&ids.includes('blitz')&&dom,ids,games:st.games}`),
T('no cuenta dos veces',pre+`await sleep(1500);const st=POL.st();return {ok:st.games===1,g:st.games}`)
]);
