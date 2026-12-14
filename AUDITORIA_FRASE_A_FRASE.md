# Auditoría frase a frase — digitalización vs. reglas (v255, 14-dic-2026)

**Alcance.** RRG 1.5.0 completo (glosario pp. 2-22, aclaraciones de reglas pp. 23-31, FAQ pp. 32-36, erratas de cartas pp. 23-28) más Learn to Play y Rebellion in the Rim (campaña, ya contrastada en las pasadas 15-17). El texto del RRG se extrajo del PDF y se partió en **741 unidades** (viñetas, subviñetas y pares P/R del FAQ): `tests/rrg_units_extract.json` (se regenera con `tools/rrg_extract.py`).

**Método.** Para cada bloque del glosario se identificó dónde lo implementa el motor y qué lo verifica. Los verificadores, de mayor a menor fuerza:

| Código | Qué es | Independiente del motor |
|---|---|---|
| **OR-REF** | `tests/oracle_ref.js`: geometría (maniobra, arcos, alcance, solapes, trabado, caras de dados) en cada partida IA vs IA | sí |
| **OR-ATK** | `tests/oracle_atk.js`: daño, fichas de defensa, críticos, redirigir, evadir, escudos | sí |
| **EV** | `tests/ev_ext.js`: Evadir por banda/dados/clase (320 comprobaciones) | sí (texto del RRG) |
| **RU** | `tests/rrg_units.js` + `ru_*.js` (v255, **165 comprobaciones dirigidas**, cada una cita su página del RRG) | sí (texto del RRG) |
| **SP** | invariantes de `tests/audit_sp.js` (ACT, ALC, ARM, ATK, DEF, DIAL, DMG, OVL, PAS, SCO, SH, TOK, WIN…) tras cada paso de miles de partidas | parcial |
| **L** | lectura de código contra el texto (sin prueba ejecutable propia) | no |
| **F** | componente físico/no aplicable en digital | — |

Estado: **V** = verificado por prueba ejecutable; **L** = solo lectura de código; **P** = parcial (límite conocido); **F** = no aplicable.

## Resultado en una línea
*(v257: añadida la 5.ª desviación, abajo, y la suite pasa a 174 comprobaciones.)*
Se encontraron **4 desviaciones reales del motor respecto al RRG** (todas corregidas y con prueba que falla sin la corrección) y 1 limitación nueva documentada. Todo lo demás de lo contrastado coincide.

## Desviaciones encontradas y corregidas (v255)
1. **Gunnery Team (errata RRG p. 25)**: el motor implementaba la versión antigua («agotar: atacar otra vez desde la misma zona»). La errata dice «**Concentrar fuego:** el siguiente ataque que realices en esta activación puede hacerse desde esta zona; ninguna zona puede apuntar a la misma nave o escuadrón más de una vez». Ahora la repetición solo se concede al resolver Concentrar fuego (dial o ficha) en un ataque, vale para el siguiente ataque y no agota la carta. Prueba: `ru_up.js`.
2. **Dado rojo antiescuadrón a alcance largo (RRG Attack Range, p. 2)**: el alcance máximo lo da el armamento usado; el motor impedía a toda nave atacar escuadrones a alcance largo. Hay 7 naves con un dado rojo antiescuadrón (Quasar Fire II, Munificent, Recusant Support, Starhawk II, Executor II, Star Dreadnought Assault Prototype…): ahora pueden, y a largo solo se reúne el dado rojo. Prueba: `ru_sq.js`.
3. **Campo de polvo (RRG Obstacles › Dust Field + «Obstructed», p. 12)**: una nave no puede atacar si traza línea de visión a través del polvo, **salvo que la línea no pase por una parte visible** (la tapada por la base del atacante o del defensor no cuenta). El motor negaba el ataque aunque el polvo estuviera solo bajo el defensor. Prueba: `ru_los.js`.
4. **Puntuación de una nave enorme incapacitada (RRG Huge Ship › Scoring, p. 8)**: la mitad del coste **total** (con mejoras y comandante); el motor omitía el comandante (y el oráculo de puntuación `expectedScore` de `audit_sp.js` copiaba el mismo fallo: un malentendido compartido). Prueba: `ru_misc.js`.

5. **G7-X Grav Well Projector y Grav Shift Reroute (texto de las cartas, v257)**: ambas dicen «*Antes de desplegar las flotas*, coloca 1 ficha en cualquier punto del área de juego». El motor colocaba la ficha *después* del despliegue (y la IA la ponía encima de la mayor nave enemiga ya desplegada, sin que el rival pudiera evitarlo), y al jugador humano solo le dejaba 9 posiciones. Ahora la ficha se coloca al empezar el despliegue (primer jugador primero), la persona elige entre una cuadrícula de 9×9 (en vez de 9 puntos), las naves que se despliegan a distancia 1–3 del pozo tienen velocidad 0 (excepción de la carta a «no se puede desplegar a velocidad 0») y los obstáculos de Grav Shift se mueven *después* de desplegar con 16 direcciones × 3 alcances hasta distancia 2. Prueba: `ru_deploy.js`.

Validación: con el `js/rules.js` anterior las pruebas 1-3 fallan (mutación comprobada); tras los cambios, 0 violaciones en las pasadas de autojuego y en la regresión (ver abajo).

## Matriz glosario → motor → verificador
| Entrada del RRG (pág.) | Motor | Verificador | Estado |
|---|---|---|---|
| Activation / Ship Activation / Ship Phase (2, 16-17) | `rules.js` activate/endActivation/nextTurnIfNone | RU-FLOW, SP ACT1-2 | V |
| Armament / Attack / Attack Pool (2) | `legalTargets`, `startAttack` | OR-ATK, SP ALC1-3 ARM1 ATK1-3, RU-SQ | V |
| Attack Range (2) | `gather`, `asPool` | OR-REF, SP ALC, **RU-SQ (corr. v255)** | V |
| Attacking Stations / Armed Station (2-3, 28) | `objatk.js` | pruebas de objetivos (`ob*`), lectura | L |
| Chaff / Focus / Grav / Proximity Mine / Raid tokens (3, 7, 14) | `upg*.js`, `raid.js`, `obj*.js` | lectura + pruebas por carta | L |
| Command Phase / Dials / Tokens / Commands (3-4) | `setDials`, `activate`, `dialToToken`, `cmd*` | **RU-CMD**, SP TOK1-2 DIAL1 | V |
| Navigate / Squadron / Repair / Concentrate Fire (3-4) | `maneuver`, `cmdSquadron`, `repair*`, `atkAction` | **RU-CMD**, OR-REF (maniobra), OR-ATK | V |
| Commanders / Flagship (3, 6) | `commanders.js`, constructor | `bld1`, lectura | L |
| Critical Effects / Damage (4) | `finishDamage`, `dealCard` | OR-ATK (ORA-CRI1, DMG1-6) | V |
| Defense Tokens (4-5) | `defSpend` | OR-ATK, **EV**, SP DEF1-5 | V |
| Deployment Zone / Setup / Setup Area (5, 16) | `canDeployHere`, `canDeploySq`, `beginSetup` | RU-MOVE (obstáculos 3+2+1), SP, lectura | V/L |
| Destroyed Ships and Squadrons (5) | `destroyShip/Sq` | RU-MOVE, SP DEAD1 HUL1 SQH1 | V |
| Dice Icons / Modifying Dice (5, 11) | `rollDie`, `icons` | OR-REF (caras), OR-ATK | V |
| Distance / Range and Distance / Measuring (5, 11, 15) | `measure`, `rangeBand`, `distBand` | OR-REF (435 932+ medidas por lote) | V |
| Effect Use and Timing (5-6) | `A.hook`, `decide`, `group` en prompts.js | orden de efectos del mismo jugador (popup) y primer jugador primero (ru_order.js) | S |
| Firing Arc / Hull Zones / Special Battery (6, 8, 18) | `zonePolys`, `onager.js` | OR-REF, pruebas Onager | V/L |
| First Player / Second Player / Initiative (6, 10, 15) | `newGame`, `initCont` | RU-FLOW (pases), SP | V |
| Engagement (6) | `engaged`, `canSqMove`, `legalTargets` | **RU-SQ**, OR-REF (`engaged`) | V |
| Exhausted / Readied / Ready Cost (6, 15) | `endRound`, `upg4.js` | SP, lectura | L |
| Fleet Building / Faction / Unique Names / Upgrade Cards / Titles (6, 20-21) | constructor `ui.js` | `bld1`, lectura (límite: ver «Abierto») | P |
| Flotillas (6-7) | `maneuver` (solape) | **RU-MISC** | V |
| Huge Ship (7-9) | `rules.js` (3 ataques, 6 zonas, tokens), `geom.js` | **RU-MISC**, SP ATK1, lectura; herramienta/solape con la herramienta: P | V/P |
| ID Tokens / Supply / Targeting Point / Premeasuring (8, 14, 20) | — | — | F |
| Irregular Squadron (10) | datos | lectura | L |
| Line of Sight / Obstructed (10, 13) | `blockers`, `dustBlocks`, `measure` | **RU-LOS**, OR-REF | V |
| Maneuver Tool / Movement / Ship Movement / Speed / Speed Chart / Yaw (11, 17, 19, 22) | `maneuver`, `poseAfter`, `yawList` | OR-REF (maniobra 7 940+ por lote) | V |
| Objective Cards / Tokens / Obstacle and Token Movement (11, 13) | `objectives.js`, `obj*.js` | pruebas por objetivo, lectura | L |
| Obstacles (12) | `maneuver`, `place6.js` | **RU-MOVE**, **RU-LOS** | V |
| Overlapping / Play Area (14) | `maneuver`, `relocateSq` | **RU-MOVE**, SP OVL1-2 AREA1 | V |
| Pass Tokens (14, 18) | `newGame`, `canPass`, `passTurn` | **RU-FLOW**, SP PAS1-2 | V |
| Round / Status Phase (15, 20) | `endRound` | **RU-MISC**, SP RND1 | V |
| Scoring / Victory Tokens / Winning and Losing (15, 22) | `A.score`, `endGame`, `checkEnd` | **RU-FLOW/MISC**, SP SCO1-2 WIN1 | V |
| Set Aside (16) | `cmd2.js` (Raddus, RLB…) | lectura + pruebas | L |
| Shields (16) | `damageShip`, `repairSpend` | RU-CMD, SP SH1 | V |
| Size Class (18) | datos | lectura | L |
| Squadron / Activation / Keywords / Phase / Movement (19-20) | `sq*`, `legalTargets` | **RU-SQ**, OR-ATK, SP SQ*, pruebas de ases | V (todas las palabras clave de los 105 escuadrones: valores contrastados en pasada 6; comportamiento: escort, snipe, heavy, grit, relay, rogue, swarm, counter, bomber, dodge/screen directos o por oráculo; assault, cloak, intel, scout, strategic: lectura + pruebas de ases) |

## FAQ (pp. 32-36): 51 preguntas
Activaciones (1), Ataques (4), Comandos (8), Cartas de daño (1), Fichas de defensa (2), Flotillas (1), Movimiento (9), Obstruido (1), Apartadas (4), Setup/Construcción (7), Escuadrones (13), Mejoras (1): cada pregunta tiene su comprobación en `ru_*.js`, en el oráculo o en el inventario `AUDITORIA_INVENTARIO.md` (152 reglas de la pasada 4). Las de campaña (Corellian, RITR) se contrastaron en las pasadas 15-17.

## Erratas de cartas (pp. 23-28)
- **Costes**: los 12 costes corregidos (Admonition 6, Assault Concussion 5, Assault Proton 4, Brunson 9, External Racks 4, Sato 27, Rieekan 34, Tarkin 28, Leading Shots 6, Leia 28, Mon Karren 6, Mon Mothma 27) coinciden con los datos.
- **Efectos**: los 37 textos de errata se compararon con el texto del motor; 36 coinciden y 1 (**Gunnery Team**) estaba mal (corregido). Relay de Lambda/Jendon (2) y VCX-100 (1) coinciden; Armed Station (antiescuadrón 1 azul; batería 2 rojos + 2 azules) coincide; Konstantine implementado con sus condiciones (≥2 naves no flotilla, una mediana o mayor; velocidad mínima 1).
- **Cartas de daño (p. 36)**: Damaged Controls, Power Failure (mitad redondeada hacia abajo, dos cartas en cascada) y Thrust-Control Malfunction (última articulación ajustable, solo a la velocidad del dial) coinciden; mazo de 52 cartas con los recuentos correctos.

## Regresión tras los cambios
- `tests/rrg_units.js`: 165 comprobaciones, PASS. `ev_ext`: 320, PASS.
- Autojuego (`audit_sp`): 150+150+250+60 partidas en varias configuraciones: 0 violaciones; oráculos: 0 discrepancias (salvo el ruido ya documentado de ases con defensa propia: Axe, Kit Fisto…).
- Navegador: pol1, ml1, wz1, ah1, rpl1, pv2, bld1, camp1, mo1, pv1, ri1, rt1, ts1, wf1, off1: sin fallos ni errores de página.

## Lotes finales de autojuego (v255)
300 partidas fácil/medio (sem. 6101): 0 violaciones. 60 partidas con Gunnery Team (sem. 6103): 0. 200 partidas sin mejoras ni comandos (sem. 6102): solo el ruido ORA-DMG1 conocido (daño de un as por su propia defensa, Delta-7 Aethersprite). Falso positivo del oráculo corregido: DIAL1 no contemplaba el dial extra legítimo del almirante Tarkin (flagship) — es el oráculo el que fallaba, no el motor.

## Cierre de pendientes (v256)
Contrastados con el texto de la errata y el código, conformes: Admiral Raddus (aparta ≤3 de mando, despliega a distancia 1–2, no solapa escuadrones ni naves, no puede activarse la primera), Bomber Command Center (un único relanzado por ataque aunque haya varias cartas), Slicer Tools (empieza agotada; tras maniobrar, nave enemiga a distancia 1–3, elige nuevo comando del dial superior), Major Rhymer (distancia 1 → ataca a corto con toda la batería), Electronic Countermeasures.

## Abierto / límites (no se puede afirmar el 100 %)
1. ~~Tipos de escuadrón en cursiva completa~~ **Cerrado en v256**: se revisaron las imágenes de las 65 cartas únicas. Los únicos tipos repetidos en cursiva completa son *Millennium Falcon* (Han/Lando) y *Slave I* (Boba Fett/Hondo); el constructor solo cubría el primero y ahora cubre ambos. *IG-2000* e *IG-2000b* son tipos distintos; Outrider, Sato's Hammer, Hound's Tooth, Moldy Crow, Havoc… no se repiten.
2. ~~Orden de efectos simultáneos (RRG p. 6)~~ **Cerrado en v259 para decisiones humanas** (ver 9). Límite: efectos automáticos sin popup y decisiones de la IA mantienen orden fijo.
3. ~~Herramienta de maniobra / naves enormes~~ **Cerrado en v259** con el modelo rígido del mod de TTS (ver 8). Límite: las medidas de la muesca y de la anchura de la herramienta vienen del mod y del foro, no de una medición física propia.
4. Textos de cartas: en v257 se leyó por OCR el texto impreso de las 71 mejoras y los 38 comandantes que tienen imagen en el proyecto y se contrastó con el motor (de ahí salió la desviación 5). Las otras ~180 mejoras no tienen imagen en los archivos aportados (lista en `cartas_sin_imagen.txt`), por lo que solo están contrastadas con su texto de errata y con lo que se verificó en pasadas anteriores. Que el texto coincida no prueba que el código haga exactamente lo que dice: eso solo lo comprueban las pruebas dirigidas y el autojuego.
5. Un malentendido compartido entre el motor y mis pruebas (como el del comandante en la puntuación) no se detecta por construcción; por eso las pruebas nuevas citan el texto del RRG.
6. Bonificación «Demonstration of Force» (RITR, OCR de las pp. 23 y 26-27): la climática da «un número de puntos de campaña igual al *victory bonus* de la batalla decisiva elegida (ya fuera asaltante o defensor)»; el *victory bonus value* es una propiedad de cada localización del mapa. Demonstration of Force no elige localización: si gana el asaltante, su bonus es el de las localizaciones donde pone presencia (exactamente lo que su propio texto concede: 2 PC + bonus de cada una); si gana el defensor no hay localización y el libro no lo define: el motor usa la suma de las dos mayores del área (el máximo que el asaltante podía haber ganado), criterio por la filosofía del juego. Comprobado el resto de efectos de Conquest, Demonstration of Force y Evacuation contra el texto OCR: conformes.
7. v258: MM.DIST corregido de [70,124,186,245] a [74.4,123.8,184.2,244.5,304.8] (medidas del mod de TTS y del foro de FFG).
8. v259 — herramienta de maniobra (RRG p.17 y pp.8-9): modelo rígido. Las guías del primer segmento van en un lado del frente de la base (0,78" del frente, semianchura + 0,32" del eje; para naves enormes en la base trasera = centro), la nave conserva su posición respecto a las guías al llegar a la articulación de su velocidad, de modo que la posición final depende del lado; paso de segmento 66,71 mm (2,6265" del mod, antes 62). Si el lado elegido solapa la herramienta se usa el otro; una nave enorme no puede hacer un rumbo que solape por ambos lados. El jugador elige el lado (botones Izquierda/Derecha con vista previa); la IA lo elige con la misma función de valoración. Maniobra de velocidad 0 con guiñada (Rakehell): gira sobre las guías del lado de la guiñada. Oráculo independiente (ORA-MOV con lado, ORA-TOOL) y tests ru_tool.js, tl1.js. Medidas (anchura de la herramienta 15 mm, muesca) tomadas del mod y del foro: sin medición física propia.
9. v259 — orden de efectos simultáneos (RRG p.6): las decisiones de un jugador humano creadas en el mismo paso del motor preguntan el orden («elige cuál resuelves primero»); con efectos de ambos jugadores, el primer jugador resuelve primero. Límite: los efectos totalmente automáticos (sin popup) y los de la IA siguen el orden fijo de los ganchos. Test ru_order.js.
10. Mejoras sin imagen local (182): muestreo de 7 textos contra la wiki de Fandom (Woldar, Rune Haako, SPHA-T, Cham Syndulla, Wulff Yularen, Wing Commander, Commander Vanto): coinciden con el motor. Las demás no se pudieron comprobar (la wiki devuelve errores o parafrasea).

11. v260 — contraste con las definiciones del mod de TTS (`defs/cards`, `defs/*/ships`): 254 cartas de mejora y 41 naves comparadas por nombre, coste, facción, maniobras y fichas. Hallazgos reales corregidos: (a) *Ahsoka Tano* eran DOS cartas fusionadas en un id (Rebelde 2 pts, descarta una ficha de comando; República 6 pts, Snipe): ahora `ahsokatano` y `ahsokatanorep`; (b) faltaban *Admiral Ozzel* (oficial, Imperio, 2 pts: maniobra de velocidad 1 al inicio de la primera ronda) y *Darth Vader* (equipo/retrofit ofensivo, Imperio, 3 pts); ambas con texto de la wiki, sin imagen local (marcadas `unverified`); (c) *Mercy Mission* (República) y *Jedi Hostage* (Separatistas) no tenían restricción de facción (el emblema está en la carta); (d) nombre «Shriv Suurgav». Los demás desacuerdos con el mod (coste de Stronghold 3 vs 5, Providence 95 vs 105, maniobras de Providence/Onager, fichas de defensa del Victory I) son errores del mod: las imágenes de las cartas confirman el motor.
