// Prueba dirigida (v254): Evadir a alcance extremo y contra nave de clase mayor, escrita desde el RRG «Defense Tokens → Evade»:
// largo: cancela 1 dado; extremo (más allá de la regla): cancela 1 adicional; medio/cerca: relanza 1; atacante de clase mayor: 1 dado adicional (la ficha se descarta).
const fs=require('fs'),path=require('path');process.chdir(path.join(__dirname,'..'));
const A=require('../tools_load.js')(JSON.parse(fs.readFileSync('tools/core.json','utf8')));
const mk=(k0,k1)=>{const S=A.newGame({fleets:[{name:'a',faction:'rebel',ships:[k0],squads:[],upg:[[]],cmdr:null},{name:'b',faction:'empire',ships:[k1],squads:[],upg:[[]],cmdr:null}],seed:5,levels:['easy','easy'],objs:null,wide:false,ai:['x','y']});S.cmdr=[null,null];return S};
let fail=0,n=0;const ok=(c,m)=>{n++;if(!c){fail++;console.log('FAIL',m)}};
const SZ={small:1,medium:2,large:3,huge:4};
const pairs=[['cr90a','vsd1'],['cr90a','vic1'],['mc80c','vic1'],['nebesc','vic1'],['cr90a','gozanti'],['mc80c','gozanti']].filter(([a,b])=>SHIPS[a]&&SHIPS[b]);
for(const [ka,kb] of pairs)for(const band of [1,2,3,4])for(const nd of [1,2,3,5])for(const ex of [true,false]){
  // el defensor es el primero (rebel) y el atacante el segundo
  const S=mk(ka,kb);const tgt=S.ships.find(s=>s.owner===0),att=S.ships.find(s=>s.owner===1);
  const dice=Array.from({length:nd},(_,i)=>({c:'r',f:['H','C','A','H','C'][i%5]}));
  S.atk={att:att.id,tgt:tgt.id,aZone:'front',tZone:'front',band,dband:band,dice:dice.map(d=>({...d})),step:'def',spentTypes:[],brace:false,redirect:{},redirect2:null,evadeDone:false,contain:false,scatter:false,locked:[],viaCmd:false,obstructed:false};
  tgt.def=[{t:'evade',st:'ready'}];tgt.speed=2;
  const big=SZ[A.def(att).size]>SZ[A.def(tgt).size];
  const r=A.atkAction(S,{t:'defSpend',tok:0,extra:ex});if(r&&r.err){ok(false,'error '+r.err);continue}
  const a=S.atk;if(!a){ok(false,'ataque cerrado');continue}
  const extraUsed=big&&nd>=2&&ex;const base=1+(band>=4?1:0)+(extraUsed?1:0);
  if(band>=3){const canc=nd-a.dice.length,exp=Math.min(nd,base);
    ok(canc===exp,`${ka} def vs ${kb} atk banda ${band} dados ${nd} extra ${ex}: canceladas ${canc} esperado ${exp}`)}
  else{ok(a.dice.length===nd,`${ka} vs ${kb} banda ${band}: no debe cancelar (${nd}→${a.dice.length})`)}
  ok(tgt.def[0].st===(extraUsed?'gone':'exh'),`${ka} vs ${kb} banda ${band}: ficha ${tgt.def[0].st} (extra ${extraUsed})`);
}
console.log(n,'comprobaciones',fail?fail+' FALLOS':'PASS evasión extremo/mayor');process.exit(fail?1:0);
