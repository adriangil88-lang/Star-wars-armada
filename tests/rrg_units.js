// PRUEBAS DIRIGIDAS «frase a frase» (v255). Cada comprobación cita la unidad del RRG 1.5.0 (página/glosario/FAQ) de la que sale.
// Se escriben desde el TEXTO del reglamento, no desde el código del motor. Uso: node tests/rrg_units.js
const fs=require('fs'),path=require('path');process.chdir(path.join(__dirname,'..'));
const A=require('../tools_load.js')(JSON.parse(fs.readFileSync('tools/core.json','utf8')));
let n=0,fail=0;const FAILS=[];
const ok=(c,id,m)=>{n++;if(!c){fail++;FAILS.push(id+' '+m);console.log('FAIL',id,m)}};
const eq=(a,b,id,m)=>ok(JSON.stringify(a)===JSON.stringify(b),id,`${m}: obtenido ${JSON.stringify(a)} esperado ${JSON.stringify(b)}`);
/* partida mínima: flota 0 (naves k0.., escuadrones sq0), flota 1; todo colocado a mano */
function mk(o={}){const f=(fac,ships,sqs,up)=>({name:fac,faction:fac,ships,squads:sqs||[],upg:ships.map((_,i)=>(up&&up[i])||[]),cmdr:null});
  const S=A.newGame({fleets:[f(o.f0||'rebel',o.s0||['cr90a'],o.q0,o.u0),f(o.f1||'empire',o.s1||['vic1'],o.q1,o.u1)],seed:o.seed||7,initPick:o.first==null?0:o.first,levels:['easy','easy'],ai:o.ai?['x','y']:undefined,objs:null});
  S.cmdr=[null,null];S.ships.forEach(s=>{s.flag=0});return S}
function place(S){ // coloca todo en reposo, fase de naves, turno del jugador 0
  let x=300;for(const s of S.ships){s.placed=true;s.x=x;s.y=s.owner?200:800;s.a=s.owner?Math.PI:0;s.speed=s.speed||1;s.activated=false;x+=500}
  let i=0;for(const q of S.sqs){q.placed=true;q.x=1500+i*20;q.y=1500;i++}
  S.phase='ship';S.turn=0;S.act=null;S.atk=null;S.obstacles=[];S.lastPass=-1;S.ask=null;return S}
const sh0=S=>S.ships.find(s=>s.owner===0),sh1=S=>S.ships.find(s=>s.owner===1);
module.exports={A,ok,eq,mk,place,sh0,sh1,done:()=>{console.log(n,'comprobaciones',fail?fail+' FALLOS':'PASS rrg_units');return fail}};
if(require.main===module){
  for(const f of fs.readdirSync(__dirname).filter(x=>/^ru_.*\.js$/.test(x)).sort())require('./'+f);
  const r=module.exports.done();process.exit(r?1:0)}
