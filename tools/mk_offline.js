// Genera offline_manifest.json: lista del núcleo (código, imprescindible para arrancar) y del paquete completo (imágenes, 3D, PDFs).
// Uso: node tools/mk_offline.js   (lee el nombre de caché de sw.js)
const fs=require('fs'),path=require('path');const root=path.join(__dirname,'..');
const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');const cache=(sw.match(/const C='([^']+)'/)||[])[1];
const walk=(d)=>fs.readdirSync(path.join(root,d),{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(d+'/'+e.name):[d+'/'+e.name]);
const core=['./','index.html','manifest.webmanifest',...walk('css'),...walk('js'),...walk('icons'),'assets/spr_pack.js','assets/upg_pack.js'].filter(f=>!/\.map$/.test(f));
const coreSet=new Set(core);
const pack=[...walk('assets'),...walk('docs')].filter(f=>!coreSet.has(f)&&!/\.map$|\.DS_Store/.test(f));
const size=f=>f==='./'?0:fs.statSync(path.join(root,f)).size;
const out={cache,core,pack:pack.map(u=>[u,size(u)]),coreBytes:core.reduce((a,f)=>a+size(f),0),packBytes:pack.reduce((a,f)=>a+size(f),0)};
fs.writeFileSync(path.join(root,'offline_manifest.json'),JSON.stringify(out));
console.log('caché',cache,'núcleo',core.length,'archivos',(out.coreBytes/1e6).toFixed(1)+' MB','· paquete',pack.length,'archivos',(out.packBytes/1e6).toFixed(1)+' MB');
