// Unidades RRG/cartas: despliegue — G7-X Grav Well Projector y Grav Shift Reroute («antes de desplegar las flotas…»)
const {A,ok,eq}=require('./rrg_units.js');
const f=(fac,ships,up)=>({name:fac,faction:fac,ships,squads:[],upg:ships.map((_,i)=>(up&&up[i])||[]),cmdr:null});
function mkM(u0,u1,ai){const S=A.newGame({fleets:[f('rebel',['cr90a','nebesc'],u0),f('empire',['vic1'],u1)],seed:11,initPick:0,levels:['easy','easy'],ai:ai?['x','y']:undefined,objs:null,manual:true});return S}
let S=mkM([['g7xgravwellprojector'],[]],[[]]);
const toDeploy=S=>{S.obsDone=true;S.obsLeft=[];S.obstacles=[];A.beginSetup(S);return S};
S=toDeploy(S);
console.log('fase',S.phase,'ask',S.ask&&S.ask.kind,'turn',S.turn,'wellTok',JSON.stringify(S.wellTok));
ok(S.ask&&S.ask.kind==='spotX','G7X-1','la ficha se pide ANTES de desplegar (fase deploy, sin naves colocadas)');
ok(S.ships.every(s=>s.placed===false),'G7X-2','ninguna nave desplegada cuando se coloca la ficha');
A.answer(S,'x4');ok(S.ask&&S.ask.kind==='spotY','G7X-3','segundo paso: fila');
A.answer(S,'y8');
ok(!S.ask&&S.wellTok.length===1,'G7X-4','ficha colocada: '+JSON.stringify(S.wellTok));
const w=S.wellTok[0];ok(Math.abs(w.x-457.2)<1&&Math.abs(w.y-(914.4*8.5/9))<1,'G7X-5','coordenadas de la ficha');
const cr=S.ships.find(s=>s.key==='cr90a'),ne=S.ships.find(s=>s.key==='nebesc');
let r=A.deployShip(S,cr.id,w.x,w.y-10,0,2);console.log('deploy cr90a ->',JSON.stringify(r),cr.speed,S.log&&S.log.slice(-1)[0]&&S.log.slice(-1)[0].t);
ok(r.ok&&cr.speed===0,'G7X-6','nave desplegada a distancia 1–3 de la ficha: velocidad 0 aunque se pida 2');
S.turn=0;S.dep.sq=0;
r=A.deployShip(S,ne.id,w.x-300,w.y-10,0,2);ok(r.ok&&ne.speed===2,'G7X-7','nave fuera de rango: velocidad normal '+JSON.stringify(r)+' '+ne.speed);
// sin pozo, velocidad 0 sigue prohibida (FAQ)
let S2=toDeploy(mkM([[]],[[]]));const c2=S2.ships.find(s=>s.key==='cr90a');r=A.deployShip(S2,c2.id,300,870,0,0);ok(!!r.err,'FAQ-dep0','sin pozo: no se puede desplegar a velocidad 0');
// Grav Shift: ficha antes, obstáculos después
let S3=mkM([['gravshiftreroute'],[]],[[]]);S3.obsDone=true;S3.obsLeft=[];S3.obstacles=[];A.beginSetup(S3);
ok(S3.ask&&S3.ask.kind==='spotX'&&S3.phase==='deploy','GRAV-1','Grav Shift: ficha pedida antes del despliegue');
A.answer(S3,'x4');A.answer(S3,'y4');ok(S3.gravTok.length===1&&!S3.ask,'GRAV-2','ficha colocada y despliegue continúa');
// IA: las fichas se colocan solas antes de desplegar
let S4=mkM([['g7xgravwellprojector','gravshiftreroute'],[]].slice(0,1),[[]],true);
