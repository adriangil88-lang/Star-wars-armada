const {run}=require('./lib.js');
const R={name:'R',faction:'rebel',ships:['mc80'],squads:['xwing','xwing','ywing','awing']};
const E={name:'E',faction:'empire',ships:['isd2'],squads:['tie','tie','tiebomb','tieint']};
const prelude=`const A=Armada;const setup=()=>{const S=mk(${JSON.stringify(R)},${JSON.stringify(E)});S.obstacles=[];S.cmdr=[null,null];return S};
const sh=(S,p)=>S.ships.find(s=>s.owner===p);const sq=(S,p,key)=>S.sqs.filter(q=>q.owner===p&&(!key||q.key===key));
const clear=(S)=>S.sqs.forEach(q=>{q.x=-999;q.y=-999;q.destroyed=true;q.activated=false});
const put=(q,x,y)=>{q.x=x;q.y=y;q.destroyed=false;q.activated=false;q.hull=A.sdef(q).hull};
const R1=2*MM.SQ_R+MM.DIST[0]-5; /* separación centro-centro con distancia 1 */
const sqAtk=(S,att,tgt,faces)=>{const lt=A.legalTargets(S,att,null).find(t=>t.o===tgt);if(!lt)return null;const at=A.startAttack(S,att,null,lt,false);at.dice=faces.map(f=>({c:'b',f}));return at};`;
const T=(n,body)=>[n,new Function('return (()=>{'+prelude+body+'})()')];
run([
T('trabado: no puede mover',`const S=setup();clear(S);const [a]=sq(S,0,'xwing'),[b]=sq(S,1,'tie');put(a,600,600);put(b,600+R1,600);return {eng:A.engaged(S,a).length,can:A.canSqMove(S,a),pass:A.engaged(S,a).length===1&&A.canSqMove(S,a)===false}`),
T('no trabado a distancia 2',`const S=setup();clear(S);const [a]=sq(S,0,'xwing'),[b]=sq(S,1,'tie');put(a,600,600);put(b,600+R1+MM.DIST[1],600);return {eng:A.engaged(S,a).length,pass:A.engaged(S,a).length===0}`),
T('heavy no traba',`const S=setup();clear(S);const [a]=sq(S,0,'xwing'),[b]=sq(S,1,'tiebomb');put(a,600,600);put(b,600+R1,600);const hv=A.sdef(b).kw.heavy;return {heavy:hv,can:A.canSqMove(S,a)}`),
T('trabado: solo puede atacar escuadrones',`const S=setup();clear(S);const [a]=sq(S,0,'xwing'),[b]=sq(S,1,'tie');put(a,600,600);put(b,600+R1,600);const e=sh(S,1);e.x=600;e.y=480;e.a=0;const lt=A.legalTargets(S,a,null);return {tg:lt.map(t=>t.o===b?'sq':'ship'),pass:lt.every(t=>t.o===b)}`),
T('escuadrón vs escuadrón: solo impactos',`const S=setup();clear(S);const [a]=sq(S,0,'xwing'),[b]=sq(S,1,'tie');put(a,600,600);put(b,600+R1,600);const at=sqAtk(S,a,b,['H','C','A','H']);A.atkAction(S,{t:'lock',tokens:[]});if(S.atk)A.atkAction(S,{t:'defDone'});return {hull:b.hull,max:A.sdef(b).hull,pass:b.hull===A.sdef(b).hull-2||b.destroyed}`),
T('Counter: el defensor contraataca con N dados azules',`const S=setup();clear(S);const [a]=sq(S,1,'tie'),[b]=sq(S,0,'awing');put(a,600,600);put(b,600+R1,600);a.def=[];b.def=[];S.turn=1;const lt=A.legalTargets(S,a,null).find(t=>t.o===b);const at=A.startAttack(S,a,null,lt,false);at.dice=[{c:'b',f:'B'}];A.atkAction(S,{t:'lock',tokens:[]});if(S.atk&&S.atk.step==='def')A.atkAction(S,{t:'defDone'});return {atk:!!S.atk,isC:S.atk&&S.atk.isCounter,n:S.atk&&S.atk.dice.length,att:S.atk&&S.atk.att===b.id,pass:!!S.atk&&S.atk.isCounter===true&&S.atk.dice.length===2&&S.atk.att===b.id}`),
T('Escort: el trabado solo ataca al escolta',`const S=setup();clear(S);const [a]=sq(S,1,'tie'),[b]=sq(S,0,'xwing'),[c]=sq(S,0,'awing');put(a,600,600);put(b,600+R1,600);put(c,600,600+R1);const lt=A.legalTargets(S,a,null);return {tg:lt.map(t=>t.o.key),pass:lt.length>0&&lt.every(t=>t.o===b)}`),
T('Escort: sin escolta puede atacar a cualquiera trabado',`const S=setup();clear(S);const [a]=sq(S,1,'tie'),[c]=sq(S,0,'awing'),[d]=sq(S,0,'ywing');put(a,600,600);put(c,600,600+R1);put(d,600+R1,600);const lt=A.legalTargets(S,a,null);return {tg:lt.map(t=>t.o.key),pass:lt.length===2}`),
T('Snipe: ataca a distancia 2 estando trabado',`const S=setup();clear(S);const e=S.sqs.find(q=>q.owner===0&&q.key==='ewing');return {e:!!e}`),
T('Swarm Z-95 / Heavy / dados Anti-escuadrón de nave',`const S=setup();clear(S);const b=sh(S,0),e=sh(S,1);b.x=600;b.y=600;b.a=0;e.x=600;e.y=300;e.a=0;const [t]=sq(S,1,'tie');put(t,600,600-190);const lt=A.legalTargets(S,b,'front').filter(x=>x.o===t);return {n:lt.length,pool:lt[0]&&lt[0].pool.join('')}`),
]);