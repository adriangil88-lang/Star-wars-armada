/* Tutorial interactivo + biblioteca de acciones.
   Una partida real y mínima (CR90 + 2 X-wing contra Raider + 2 TIE, mesa 3'×3') guiada por un "coach":
   cada paso espera a que hagas la acción en la interfaz real. Todo salto es posible. */
(function(G){
'use strict';
const $=s=>document.querySelector(s);
const T={on:false,i:0,f:{},seen:{}};
G.TUT=T;

/* ---------- biblioteca de acciones (referencia completa) ---------- */
const GL=[
 {c:'Preparación',items:[
  ['Iniciativa','Quien tiene menos puntos de flota elige si es primer jugador. El primer jugador elige objetivo, despliega primero y activa primero cada fase; el segundo coloca primero los obstáculos y gana los empates.','Menú de partida → aviso inicial.'],
  ['Colocar obstáculos','Se alternan 6 obstáculos (asteroides, escombros, polvo…) en el área de juego, a distancia 1+ de los bordes y 1+ de otros obstáculos (salvo reglas de objetivo).','Elige el tipo en la hoja inferior y toca el tablero.'],
  ['Desplegar naves','Cada jugador, alternando, coloca una nave en su zona de despliegue (distancia 1–3 de su borde) con velocidad inicial y orientación.','Toca el tablero, gira con ⟲⟳ y fija la velocidad; confirma.'],
  ['Elegir objetivo','El primer jugador elige uno de los 3 objetivos del rival. Da reglas especiales y puntos extra.','Selector de objetivo: toca una carta para verla y confírmala.']]},
 {c:'Comandos',items:[
  ['Asignar dials','Cada nave oculta tantos dials como su valor de comando; se revelan de uno en uno, el de arriba primero.','Fase de comandos → toca un icono por dial → Confirmar comandos.'],
  ['Navegar (dial)','Cambia la velocidad en ±1 y/o suma +1 a la articulación de un joint durante esa maniobra.','Al maniobrar: botón «Dial de Navegar».'],
  ['Navegar (ficha)','Cambia la velocidad en ±1 (sin articulación extra).','Al maniobrar: botón de ficha de Navegar.'],
  ['Escuadrón (dial)','Activa hasta tantos escuadrones amigos como el valor de escuadrón de la nave, a alcance cerca–medio. Cada uno puede atacar y mover en cualquier orden.','Tras revelar el dial: «Resolver Escuadrón».'],
  ['Escuadrón (ficha)','Activa 1 escuadrón con las mismas reglas.','Tras revelar: ficha de Escuadrón.'],
  ['Reparar (dial)','Obtienes puntos de ingeniería iguales al valor de ingeniería: 1 punto mueve un escudo, 2 recuperan un escudo, 3 descartan una carta de daño.','Tras revelar: «Resolver Reparar».'],
  ['Reparar (ficha)','La mitad de los puntos de ingeniería, redondeando hacia arriba.','Tras revelar: ficha de Reparar.'],
  ['Concentrar fuego (dial)','Durante el ataque añade 1 dado de un color que ya esté en la reserva.','Fase de modificar dados: botón del dial.'],
  ['Concentrar fuego (ficha)','Relanza 1 dado de la reserva de ataque.','Modificar dados: «Ficha Concentrar fuego» y toca el dado.'],
  ['Convertir dial en ficha','Al revelar el dial puedes gastarlo para recibir la ficha del mismo comando. Si ya tienes esa ficha, se descarta; nunca puedes tener más fichas que tu valor de comando.','Panel de activación: «Convertir el dial en ficha de comando».'],
  ['Dial no usado','Si no gastas el dial revelado, se descarta al terminar la activación.','Automático.']]},
 {c:'Fase de naves',items:[
  ['Activar nave','Por turnos, cada jugador activa una de sus naves sin activar: revela dial, ataca hasta 2 veces, luego maniobra.','Toca la nave en el tablero o elígela en el panel.'],
  ['Pasar turno (ficha de pase)','Si tienes menos naves sin activar que el rival (o el segundo jugador no tiene más), puedes gastar una ficha de pase para no activar. No en turnos consecutivos.','Botón «Pasar» del panel.'],
  ['Revelar dial','El dial de arriba se revela y se coloca junto a la nave. Una nave con un dial boca arriba no puede activarse hasta gastarlo/descartarlo.','Automático al activar.']]},
 {c:'Ataque de nave',items:[
  ['Declarar objetivo','Elige zona de casco atacante, objetivo dentro del arco y alcance, y zona defensora. Se mide línea de visión desde el punto de mira.','Botón de zona (Frontal/Izq./Der./Trasera) y toca el objetivo.'],
  ['Alcance','Cerca: 🔴🔵⚫. Medio: 🔴🔵. Largo: 🔴. Los dados dependen del armamento de la zona y del alcance. Más allá de la regla de alcance: extremo.','Se muestra en el panel de ataque.'],
  ['Obstruido','Si la línea de visión toca un obstáculo (y el atacante o defensor no está en él), se quita 1 dado a elección del atacante.','Panel: «obstruido (−1 dado)».'],
  ['Tirar dados','Se tiran los dados: ✸ impacto (1), ✹ crítico (1 + efecto), ◎ precisión, vacío.','Automático.'],
  ['Precisión (◎)','El atacante gasta ◎ para elegir una ficha de defensa que el defensor no podrá gastar.','Modificar dados: botones de bloqueo.'],
  ['Efecto crítico','Si hay ✹ puedes resolver un efecto crítico: estándar = si el daño supera a los escudos, la primera carta de daño va boca arriba (con efecto).','Automático.'],
  ['Segundo ataque','Hasta 2 ataques por activación, desde zonas de casco distintas, a objetivos distintos o al mismo.','Tras el 1.º ataque elige otra zona.'],
  ['Atacar escuadrones','Una nave puede declarar objetivos adicionales entre escuadrones en arco/alcance con su armamento antiescuadrón, uno por escuadrón.','Se ofrece tras resolver un ataque a un escuadrón.'],
  ['Daño','Se resta primero a los escudos de la zona defensora; el resto da cartas de daño. Si los escudos de la zona llegan a 0, el daño pasa al casco.','Automático.']]},
 {c:'Fichas de defensa',items:[
  ['Reglas generales','Empiezan listas; al gastarlas se agotan; gastar una agotada la descarta. Máx. 1 de cada tipo por ataque. Con velocidad 0 no se pueden gastar. Se reponen en la fase de estado.','Fase de defensa del panel.'],
  ['Redirigir','Pone parte del daño en los escudos de una zona adyacente (hasta los escudos que le queden) antes de dañar la zona defensora.','«Redirigir» y elige zona + cantidad.'],
  ['Evadir','Largo: cancela 1 dado. Medio/cerca: el atacante relanza 1 dado elegido. En extremo: la versión de largo cancela 1 dado más. Contra nave de mayor tamaño: 1 dado extra y se descarta.','Toca los dados a afectar y «Gastar».'],
  ['Contener','El atacante no puede resolver el efecto crítico estándar.','Botón de la ficha.'],
  ['Salva','Tras el daño, el defensor realiza un ataque con su batería trasera (o antiescuadrón) contra el atacante.','Botón de la ficha.'],
  ['Parar','Al sumar el daño total, se reduce a la mitad, redondeando hacia arriba.','Botón de la ficha.'],
  ['Dispersar','Cancela todos los dados del ataque.','Botón de la ficha (solo escuadrones y algunas naves).']]},
 {c:'Movimiento de nave',items:[
  ['Velocidad','Cada nave tiene velocidad actual (0–4 según el modelo). Al maniobrar se puede mantener, o cambiarla con Navegar.','«Velocidad» en el panel de maniobra.'],
  ['Articulaciones (guiñada)','Cada joint de la regla se dobla hasta su valor de guiñada para la velocidad. A mayor velocidad, más joints y menor guiñada.','Botones ◀ ▶ por articulación.'],
  ['Ejecutar maniobra','Se coloca la regla, se mueve la nave. La plantilla fantasma de la pantalla muestra el destino.','«Ejecutar maniobra».'],
  ['Solaparse con naves','Si la nave acabaría sobre otra, se mueve hasta tocarla y cada una sufre 1 de daño al casco.','Automático.'],
  ['Obstáculos','Asteroides: 1 de daño al casco por cada obstáculo atravesado (al acabar sobre uno). Escombros: tiradas de dados. Polvo: escuadrones y daño con dados. Otros efectos según el tipo.','Automático.'],
  ['Borde del tablero','Una nave que sale del área de juego queda destruida (o no puede hacerlo según objetivo/reglas).','Evita salirte con la plantilla fantasma.']]},
 {c:'Escuadrones',items:[
  ['Activar escuadrón','En su fase, cada jugador activa 2 escuadrones por turno, uno a uno; cada uno mueve o ataca (con Escuadrón de nave pueden hacer ambos).','Toca el escuadrón o elígelo en el panel.'],
  ['Mover escuadrón','Hasta su velocidad en distancia; no puede mover si está trabado.','«Mover» y toca el destino.'],
  ['Trabado','Un escuadrón a distancia 1 de un enemigo está trabado: no mueve y debe atacar a escuadrones trabados si puede.','Se muestra en las opciones de ataque.'],
  ['Atacar con escuadrón','Contra escuadrones usa el armamento antiescuadrón; contra naves usa el de batería.','Botón «Atacar a…».'],
  ['Palabras clave','Bomber, Escort, Swarm, Heavy, Grit, Rogue, Cloak, Intel, Strategic, Counter, Scout, Snipe… cada una cambia ataques o movimiento.','Lectura en la carta ampliada.']]},
 {c:'Fase de estado y final',items:[
  ['Fase de estado','1) Se reponen fichas de defensa. 2) Se reponen cartas agotadas. 3) Se voltea la ficha de iniciativa. 4) Avanza la ronda.','Automático.'],
  ['Puntuación','Cada nave/escuadrón destruido da puntos al rival igual a su coste; más bonus por objetivo.','Marcadores arriba.'],
  ['Fin de partida','Tras la ronda 6 gana quien más puntos tenga; antes si un bando pierde todas sus naves. Regla opcional: rondas ilimitadas.','Pantalla final.'],
  ['Retirarse / Menú','☰ permite guardar, cargar, abandonar o empezar otra partida.','Botón ☰.']]},
 {c:'Vista y controles',items:[
  ['Mover y zoom','Arrastra para mover la vista, pellizca para el zoom, ⤢ para encajar.','Tablero.'],
  ['Girar mesa','⟳ gira la mesa 90° en vertical.','Botón ⟳.'],
  ['Vista 3D','«3D» cambia a 3D; 🎥 cambia el ángulo y 🗺 la mesa.','Barra superior.'],
  ['Historial y estado','Líneas plegables en el panel: toca para desplegar la carta de la nave o el historial.','Panel inferior.']]}
];
T.GL=GL;
T.openGlossary=function(){
  const o=$('#overlay');o.classList.remove('hidden');
  const q=T._q||'';
  const sec=GL.map((g,gi)=>{const it=g.items.map(([t,d,w],k)=>({t,d,w})).filter(x=>!q||(x.t+' '+x.d+' '+x.w).toLowerCase().includes(q));if(!it.length)return'';
    return `<h3 class="glh">${g.c}</h3>`+it.map(x=>`<details class="gld"><summary>${x.t}</summary><p>${x.d}</p><p class="mut small"><b>Cómo:</b> ${x.w}</p></details>`).join('')}).join('');
  o.innerHTML=`<div class="box glbox"><div class="glhead"><h2 style="margin:0">Todas las acciones</h2><button class="b sm" id="glX">✕</button></div><input id="glQ" placeholder="Buscar (p. ej. evadir, navegar…)" value="${q.replace(/"/g,'&quot;')}" style="width:100%;margin:8px 0">${sec||'<p class="mut">Sin resultados.</p>'}</div>`;
  $('#glX').onclick=()=>{o.classList.add('hidden');T._q=''};
  const inp=$('#glQ');inp.oninput=()=>{T._q=inp.value.trim().toLowerCase();const p=inp.selectionStart;T.openGlossary();const n=$('#glQ');n.focus();n.setSelectionRange(p,p)};
};

/* ---------- pasos ---------- */
const C=(l)=>`<b>${l}</b>`;
const STEPS=[
 {t:'Bienvenido a Armada',x:`Vas a jugar una <b>ronda real</b> con una flota mínima: una corbeta CR90 y 2 X-wing contra una corbeta Raider y 2 TIE. Cada paso espera a que hagas la acción de verdad. Puedes pulsar <b>Siguiente</b> o <b>Saltar</b> en cualquier momento.`,next:true},
 {t:'El tablero',x:`Es el espacio de juego (mesa de 3′×3′). <b>Arrastra</b> para mover la vista, <b>pellizca</b> para el zoom y ⤢ la encaja. <b>Tus piezas</b> son naranja (Rebeldes), las del rival azules. Las naves se ven con su arco de fuego; los escuadrones son discos.`,next:true,ready:()=>false},
 {t:'La ronda',x:`Cada ronda tiene 4 fases: <b>1 Comandos</b> (eliges dials a ciegas) · <b>2 Naves</b> (activas, atacas y maniobras) · <b>3 Escuadrones</b> · <b>4 Estado</b> (repones fichas). Dura 6 rondas; ganas por puntos.`,next:true},
 {t:'Fase de comandos',x:`Asigna un dial a cada nave. 🧭 <b>Navegar</b>: velocidad/giro. 🛩️ <b>Escuadrón</b>: activa escuadrones. 🔧 <b>Reparar</b>: escudos y daños. 🎯 <b>Concentrar fuego</b>: más o mejores dados. Pulsa un icono en cada dial y luego <b>Confirmar</b>.`,hl:'[data-act="sendDials"],#panel .cmdb',ready:S=>S.phase!=='command'},
 {t:'Fase de naves: activa una',x:`Por turnos, cada jugador activa una nave. <b>Toca tu nave</b> en el tablero (o en el panel). Su dial superior se revela. Si el rival va primero, espera su turno.`,hl:'[data-act="activate"]',ready:(S)=>!!S.act&&S.phase==='ship'&&S.turn===0},
 {t:'Dial revelado',x:`El dial revelado se puede <b>gastar</b> (hacer su efecto en el momento adecuado) o <b>convertir en ficha</b> de comando para usarla más tarde con efecto menor. Si no lo gastas, se descarta. Pulsa <b>«Continuar a los ataques»</b> para ir a los ataques.`,hl:'[data-act="toAttack"],[data-act="dialTok"]',ready:S=>S.turn===0&&S.act&&S.act.step!=='reveal'},
 {t:'Ataque: elige zona y objetivo',x:`Una nave ataca <b>2 veces</b> desde zonas distintas. Pulsa una zona (Frontal, Izquierda…) cuyo número de dados es &gt; 0; luego pulsa el <b>objetivo</b> de la lista: debe estar dentro del arco, a alcance y con línea de visión.`,hl:'[data-act="atkZone"],[data-act="atkGo"]',ready:S=>S.turn===0&&!!S.atk},
 {t:'Dados y modificaciones',x:`🔴 largo/medio/cerca · 🔵 medio/cerca · ⚫ cerca. <b>✸</b> impacto · <b>✹</b> crítico · <b>◎</b> precisión. Aquí puedes gastar <b>Concentrar fuego</b> (dial: +1 dado; ficha: relanzar 1 dado) y usar ◎ para bloquear una ficha defensiva. Pulsa <b>Continuar → defensa y daño</b>.`,hl:'[data-act="lockGo"],[data-act="conDial"],[data-act="pickDie"]',ready:S=>S.turn!==0||!S.atk||S.atk.step==='def'},
 {t:'Fichas de defensa',x:`El defensor puede gastar fichas: <b>Evadir</b> (largo: cancela 1 dado; medio/cerca: relanza 1), <b>Parar</b> (daño a la mitad), <b>Redirigir</b> (daño a escudos de zona adyacente), <b>Contener</b> (sin crítico estándar), <b>Salva</b> (contraataque trasero) y <b>Dispersar</b> (cancela todos los dados). Una ficha lista pasa a agotada; una agotada se descarta.`,next:true,ready:S=>!S.atk},
 {t:'Daño y críticos',x:`El daño total (✸ + ✹) se resta primero a los <b>escudos</b> de la zona defensora; el resto son cartas de daño. Si hay ✹ y el daño supera los escudos, la primera carta va boca arriba con su efecto. Sin cascos, la nave es destruida y puntúa para el rival.`,next:true,ready:S=>!S.atk},
 {t:'Termina los ataques',x:`Puedes hacer un <b>segundo ataque</b> desde otra zona o terminar. Cuando acabes pulsa <b>«Terminar ataques → mover»</b>.`,hl:'[data-act="toMove"],[data-act="atkZone"]',ready:S=>S.turn===0&&S.act&&S.act.step==='move'},
 {t:'Maniobra',x:`Elige la <b>velocidad</b> y las <b>articulaciones</b> (◀ ▶): cada joint dobla hasta su valor de guiñada. El fantasma muestra el destino. Con el dial/ficha de 🧭 <b>Navegar</b> cambias la velocidad ±1 y/o +1 de guiñada. Evita obstáculos, el borde y chocar con otras naves. Pulsa <b>Ejecutar maniobra</b>.`,hl:'[data-act="manGo"],[data-act="manDial"],[data-act="manTok"]',ready:S=>!S.act||S.act.step==='done'||S.phase!=='ship'},
 {t:'Turnos del rival',x:`El rival activa sus naves (la IA). Si te ataca, verás tu <b>fase de defensa</b>: gasta fichas como en el paso anterior. Cuando todas las naves hayan activado empieza la <b>fase de escuadrones</b>.`,next:true,ready:S=>S.phase==='squadron'||S.phase==='status'||S.round>1},
 {t:'Fase de escuadrones',x:`Cada jugador activa <b>2 escuadrones</b> por turno. <b>Toca un escuadrón tuyo</b>. Cada uno puede <b>mover</b> o <b>atacar</b>. Un escuadrón a distancia 1 de un enemigo está <b>trabado</b>: no puede mover y debe atacar a escuadrones trabados.`,hl:'[data-act="sqPick"]',ready:S=>(S.turn===0&&!!S.sqAct)||S.round>1},
 {t:'Mueve o ataca',x:`Elige <b>Mover</b> (y toca el destino en el tablero) o <b>Atacar a…</b> (se muestran los objetivos posibles y los dados). Después pulsa <b>Terminar activación</b>.`,hl:'[data-act="sqMoveMode"],[data-act="sqAtk"],[data-act="sqEnd"]',ready:S=>S.phase!=='squadron'||S.round>1},
 {t:'Fase de estado',x:`Se reponen las fichas de defensa agotadas y las cartas, cambia la iniciativa y empieza la ronda siguiente. Cada ronda repites: comandos → naves → escuadrones → estado.`,next:true},
 {t:'Más acciones',x:`En próximas rondas prueba 🔧 <b>Reparar</b> (mover/recuperar escudos, descartar daño), 🛩️ <b>Escuadrón</b> (activar escuadrones desde la nave), fichas de pase y objetivos. En <b>«Todas las acciones»</b> tienes cada acción explicada.`,next:true},
 {t:'¡Listo!',x:`Ya conoces todas las acciones del juego. Sigue jugando esta partida o empieza una nueva desde ☰. Puedes abrir <b>Todas las acciones</b> cuando quieras.`,done:true}
];

/* ---------- coach ---------- */
function coachEl(){let e=$('#coach');if(!e){e=document.createElement('div');e.id='coach';($('#boardWrap')||document.body).appendChild(e)}return e}
function render(){
  const e=coachEl();if(!T.on){e.remove();return}
  const s=STEPS[T.i];if(!s)return;
  const S=window.UI&&UI.S;
  const waiting=S&&S.phase==='ship'&&!S.act&&!S.atk&&!S.ask&&S.players&&S.players[S.turn]&&S.players[S.turn].ai?'<div class="cw">⏳ Turno del rival…</div>':'';
  e.innerHTML=`<div class="chd"><span id="cT">🎓 ${T.i+1}/${STEPS.length} · ${s.t} ${T.min?'▸':'▾'}</span><button class="b sm" id="cX" title="Salir del tutorial">✕</button></div>${T.min?'':`<div class="cb">${s.x}</div>${waiting}`}
   <div class="cf"><button class="b sm" id="cG">📖 Acciones</button>${s.done?'':`<button class="b sm" id="cS">Saltar</button>`}${s.next||s.done?`<button class="b sm pri" id="cN">${s.done?'Terminar':'Siguiente'}</button>`:''}</div>`;
  $('#cX').onclick=T.stop;$('#cT').onclick=()=>{T.min=!T.min;render()};$('#cG').onclick=T.openGlossary;
  const cs=$('#cS');if(cs)cs.onclick=()=>T.go(T.i+1);
  const cn=$('#cN');if(cn)cn.onclick=()=>s.done?T.stop():T.go(T.i+1);
  hl(s.hl);
}
function hl(sel){document.querySelectorAll('.coach-hl').forEach(x=>x.classList.remove('coach-hl'));if(!sel)return;try{document.querySelectorAll(sel.split(',').map(x=>'#panel '+x.trim().replace(/^#panel\s*/,'')).join(',')).forEach(x=>x.classList.add('coach-hl'))}catch(e){}}
T.go=function(n){T.i=Math.max(0,Math.min(STEPS.length-1,n));T._k=null;render()};
T.tick=function(){if(!T.on)return;const s=STEPS[T.i],S=UI.S;if(!S||!s)return;
  if(S.phase==='squadron'&&T.i<13){T.go(13);return}
  if((S.phase==='status'||S.round>1)&&T.i<15){T.go(15);return}
  if(s.ready&&!s.next&&!s.done){let ok=false;try{ok=s.ready(S)}catch(e){}if(ok){T.go(T.i+1);return}}
  else if(s.ready&&s.next){let ok=false;try{ok=s.ready(S)}catch(e){}if(ok&&s.autoNext){T.go(T.i+1);return}}
  const k=T.i+'|'+S.phase+'|'+(S.act?S.act.step:'')+'|'+(S.atk?S.atk.step:'')+'|'+(S.sqAct?1:0)+'|'+(S.turn);if(k!==T._k){T._k=k;render()}else hl(s.hl)};

/* ---------- arranque ---------- */
T.start=function(){
  const F=window.FLEETS;
  F.tut_r={name:'Tutorial — Rebeldes',faction:'rebel',ships:['cr90a'],squads:['xwing','xwing']};
  F.tut_i={name:'Tutorial — Imperio',faction:'empire',ships:['raider1'],squads:['tie','tie']};
  const o=$('#overlay');o.classList.add('hidden');
  UIdebug.newGame({f0:'tut_r',f1:'tut_i',n0:'Rebeldes',n1:'Imperio (IA)',ai:'easy',seed:7,objOn:false,table:'narrow',manual:false});
  const S=UI.S,A=Armada;S.players[0].ai='easy';
  for(let t=0;t<4000&&S.phase!=='command';t++){if(S.phase==='objective'){if(S.objOpts)A.chooseObjective(S,S.objOpts[0]);continue}if(S.ask)A.answer(S,A.aiAnswer(S));else UIdebug.tick()}
  S.players[0].ai=null;
  /* colocación didáctica: enfrentados a distancia media */
  const me=S.ships.find(s=>s.owner===0),en=S.ships.find(s=>s.owner===1);
  if(me&&en){me.x=457;me.y=640;me.a=0;en.x=457;en.y=430;en.a=Math.PI}
  const sq0=S.sqs.filter(q=>q.owner===0),sq1=S.sqs.filter(q=>q.owner===1);
  const P0=[[250,540],[330,560]],P1=[[250,430],[620,330]];
  sq0.forEach((q,i)=>{if(P0[i]){q.x=P0[i][0];q.y=P0[i][1]}});sq1.forEach((q,i)=>{if(P1[i]){q.x=P1[i][0];q.y=P1[i][1]}});
  T.on=true;T.i=0;T._k=null;UI.dirty=true;UI.touched=0;try{UI.rotPref=false}catch(e){}
  UIdebug.render();render();
};
T.stop=function(){T.on=false;hl(null);const e=$('#coach');if(e)e.remove()};
})(globalThis);
