// Genera js/weights.js a partir de tools/train_medium.json y tools/train_hard.json
const fs=require('fs'),path=require('path');const R=p=>path.join(__dirname,'..',p);
const rd=f=>fs.existsSync(R(f))?JSON.parse(fs.readFileSync(R(f),'utf8')).params:null;
const round=o=>JSON.parse(JSON.stringify(o,(k,v)=>typeof v==='number'?+v.toFixed(3):v));
const med=rd('tools/train_medium.json'),hard=rd('tools/train_hard.json')||med;
const sets={easy:null,medium:round(med),hard:round(hard)};
fs.writeFileSync(R('js/weights.js'),'/* Parámetros de la IA entrenados por autojuego (tools/train2.js + tools/finalize.js). easy = valores base (ai.js DEFAULT_P) + mucho ruido. */\nglobalThis.AIPSETS='+JSON.stringify(sets)+';\n');
console.log('weights.js escrito');
