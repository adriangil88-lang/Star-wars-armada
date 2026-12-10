// Informe de cobertura: uno o varios informes de audit_sp (json) -> cartas del catálogo nunca equipadas / equipadas sin rastro en el registro
const fs=require('fs');process.chdir(require('path').join(__dirname,'..'));
const A=require('../tools_load.js')(JSON.parse(fs.readFileSync('tools/core.json','utf8')));
const files=process.argv.slice(2);const C={};for(const f of files){const r=JSON.parse(fs.readFileSync(f,'utf8'));for(const [k,v] of Object.entries(r.cov))C[k]=(C[k]||0)+v}
const out={never:{up:[],cmd:[],sq:[],obj:[]},silent:{up:[],cmd:[],sq:[],obj:[]}};
const chk=(kind,pre,ids)=>{for(const id of ids){const eq=C[pre+id+':eq']||0,lg=C[pre+id+':log']||0;if(!eq)out.never[kind].push(id);else if(!lg&&kind!=='obj')out.silent[kind].push(id+'('+eq+')')}};
chk('up','up:',Object.keys(UPG));chk('cmd','cmd:',Object.keys(CMD));chk('sq','sq:',Object.keys(SQUADS).filter(k=>SQUADS[k].ace));
chk('obj','obj:',Object.keys(OBJ.defs||{}));
for(const k of Object.keys(out.never))console.log('NUNCA',k,out.never[k].length,out.never[k].join(' ').slice(0,1500));
for(const k of Object.keys(out.silent))console.log('SIN RASTRO',k,out.silent[k].length,out.silent[k].join(' ').slice(0,2500));
