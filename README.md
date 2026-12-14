# Armada Digital
Star Wars: Armada digitalizado (reglas RRG 1.5): humano vs humano (mismo dispositivo o por código) y vs IA (fácil/media/difícil), con IA entrenada por autojuego.
## Usar
Servir la carpeta por HTTP(S) (`python3 -m http.server 8000`) y abrir `index.html`. En iPhone: Safari → Compartir → "Añadir a pantalla de inicio" (necesita https; p.ej. GitHub Pages/Netlify).
## Entrenar la IA
`node tools/train.js 45 5000` (genera js/weights.js) o desde el menú del juego.

## Estado de la digitalización
**Completo:** secuencia de ronda (comandos, naves, escuadrones, estado), movimiento con herramienta, ataques con dados/ficha/crítico, fichas de defensa, escuadrones (palabras clave), obstáculos, cartas de daño, despliegue manual, puntuación, flotas de ejemplo (Rebeldes, Imperio, República, Separatistas), naves enormes (Executor I/II, Star Dreadnought Assault/Command: 6 zonas, 3 ataques, movimiento desde la base trasera, puntuación por nave tullida), Starhawk I/II y Onager.
**Objetivos:** 10 implementados (Superior Positions, Dangerous Territory, Minefields, Opening Salvo, Most Wanted, Intel Sweep, Sensor Net, Fleet in Being, Navigational Hazards, Capture the VIP).
**Comandantes con efecto (18/36):** Motti, Romodi, Cracken, Mar Tuuk, Tarkin (Gran Moff), Sato, Garm Bel Iblis, Tagge, Dodonna, Screed, Kraken, Vader, Ozzel, Grievous, Obi-Wan, y parciales: Plo Koon, Ackbar (sin restricción de zonas), Agate (solo la ficha inicial).
**Mejoras con efecto (17/27):** Redundant Shields, Reinforced Blast Doors, Early Warning, Cluster Bombs, Jamming Field, Take Evasive Action, Shields to Maximum, Intensify Firepower, Entrapment, All Fighters Follow Me, Bomber Command Center, Thermal Shields, Advanced Projectors (una zona), Comms Net, Munitions/Parts Resupply, Targeting Scrambler.
**Pendiente / simplificaciones:** resto de comandantes y mejoras (se pueden equipar pero sin efecto; el panel los marca), objetivos que requieren estaciones/campos de polvo/purrgil, habilidades únicas de ases, un solo upgrade por tipo y nave, legalidad de maniobra de naves enormes respecto a la herramienta, arco central especial del Onager, dados de algunas naves enormes leídos de imágenes pequeñas (revisar).

## Datos extraídos del script Lua del mod (v39)
El JSON del mod contiene el script de TTS con el catálogo completo: stats de naves (casco, escudos, fichas de defensa, maniobras, coste), escuadrones (coste, casco, velocidad, fichas) y las 295 cartas de mejora con tipo, facción y coste. Con él se corrigieron fichas de defensa y costes (Executor/Star Dreadnought: contención; Starhawk: contención; Onager 116/120; Interdictor) y se añadió el catálogo completo de mejoras (≈227 cartas: Títulos, Oficiales, Turboláseres, Iones, Equipos, Munición, Superarmas, Retrofits) y los comandantes General Draven y Anakin Skywalker, además del Z-95 Headhunter.
**Lo que NO está en los archivos:** las imágenes (imgur) de esas ~221 cartas y de los escuadrones E-wing, Corran Horn, VCX-100, Hera (VCX), Lancer, Ketsu Onyo y Lt. Blount; por eso esas cartas se pueden equipar (con su coste) pero no muestran texto ni tienen efecto, y esos escuadrones no están. Si aportas esas imágenes se añaden directamente.

## v40
Objetivos nuevos (20 en total): Advanced Gunnery, Precision Strike, Fire Lanes, Contested Outpost, Fighter Ambush, Close-Range Intel Scan, Salvage Run, Solar Corona, Jamming Barrier, Marked for Destruction. Obstáculos nuevos según el RRG: campos de polvo (bloquean ataques de naves, obstruyen los de escuadrones) y purrgil (daño = velocidad al solapar; se mueven al final de ronda).
Simplificaciones: las decisiones «may» de estos objetivos se resuelven automáticamente (gastar dados, recoger fichas); la colocación de fichas/estación/corona del segundo jugador es automática; los purrgil los mueve el motor hacia la nave enemiga marcada.

## v41
Objetivos añadidos (27 en total): Volatile Deposits, Ion Storm, Targeting Beacons, Infested Fields (sin exogorths), Doomed Station, Rift Assault, Hyperspace Migration. Nuevo obstáculo: grieta gravitatoria (solaparla pone la velocidad a 0; falta la reducción temporal a distancia 1–2).

## v42
Objetivos nuevos: Asteroid Tactics (sin exogorths), Blockade Run (geometría de bordes simplificada), Planetary Ion Cannon, Station Assault (estaciones indestructibles). Total 31/52. Nuevo hook `cmdEnd`.

## v43
Surprise Attack (diales e incursión; sin restricciones de despliegue), Fleet Ambush y Rift Ambush (parciales: sólo obstáculos; faltan reglas de despliegue/maniobra forzada). Hyperspace Assault pendiente (reserva de despliegue). 34/52 marcados, 3 parciales nuevos.

## v44
Volatile Cargo (sin reducción de daño en escuadrones objetivo), Abandoned Mining Facility (parcial: sólo obstáculos), Steal Supplies (parcial: sólo naves). 37/52 marcados. Pendientes: Hyperspace Assault, Recruit Allies y los demás 'special'.

## v45
Infraestructura de escuadrones de reserva (`addSq`, `deployRes`; no cuentan en la puntuación hasta desplegarse). Pilot Defection (completo salvo elegir flota libre del jugador: se eligen 3 escuadrones base automáticamente) y Prototype Recovery (parcial). 39/52.

## v46
Asteroids, Nebula Outskirts (nuevo hook `dialMod`: ±1 dial por nave), Double Agent (parcial: sin la opción del 1º de mover la ficha), Independent Station (parcial: los dados de la estación armada son una aproximación; la carta no está en los archivos). 43/52.

## v47
Show of Force (parcial: estaciones indestructibles), Hyperlane Raid, Base Defense: Ion Cannon (parcial: sin orden de despliegue) y Fighter Wing. Sin puntos de recursos de campaña. 47/52. Pendientes: Holonet Override, Hired Scum, Recruit Allies, Hyperspace Assault, Base Defense: Armed Station.

## v48
Base Defense: Armed Station y Holonet Override (parciales). 49/52 objetivos. Sin implementar: Recruit Allies, Hired Scum (necesitan escuadrones irregulares/mercenarios: no existen en los archivos) y Hyperspace Assault (reserva de naves).

## v49 — habilidades de ases (js/aces.js)
Leídas de assets/sq: Wedge, Bossk, Luke (sin escudos), Dash, Odd Ball, Keyan, Zertik, DBS-404, Howlrunner, Jonus, Malee, Grievous (crítico +1 sin fichas), DIS-T81 (sin obstrucción), Ciena, Luminara (obstrucción), Vult, Valen (objetivos legales), Biggs, Shara (contraataque), Ten Numb, Anakin (Delta), Dutch, Nym, Norra, Soontir, Fett, Mauler, Phlac-Arphocc. Las decisiones opcionales se resuelven automáticamente.
Sin implementar aún: IG-88B, Hondo, Dengar/Plo/Hera (auras), Tel Trevura, Tycho/Kickback/Anakin Y-wing (movimiento trabado), Lando, Han, Mart, Kanan (fichas de incursión), Jan Ors, Ahsoka, Kit Fisto, Axe, Matchstick, Rhymer, Moralo, DFS-311, Haor Chall, Baktoid.

## v50
Más ases: auras de Dengar (contraataque), Plo Koon, Hera (Pericia), IG-88B (ataque al inicio de la fase de escuadrones), Ahsoka, DFS-311, Baktoid, Tycho (no trabado). Corrección de regla: un escuadrón con Heavy ya no impide a los trabados atacar naves.
Sin implementar: Hondo, Tel Trevura, Kickback, Anakin (Y-wing), Lando, Han, Mart, Kanan, Jan Ors, Kit Fisto, Axe, Matchstick, Rhymer, Moralo, Haor Chall.

## v51
Mejoras: Repair Crews (al revelar Reparar descarta 1 carta de daño de una nave amiga a distancia 1–2; sin comprobar el gasto de ingeniería), G-7X Grav Well (naves enemigas desplegadas junto a la ficha empiezan a velocidad 0), Electronic Countermeasures (desbloquea una ficha bloqueada por precisión). Pendientes con imagen: Reactive Gunnery, Slicer Tools, Grav Shift Reroute, Hot Landing, Jedi Hostage, Mercy Mission (requieren fichas de asalto/despliegue/interfaz).
Comandantes sin efecto: requieren decisiones interactivas (dials/fichas en carta); pendientes.

## v52
Comandante Luminara Unduli (parcial: recupera una ficha de defensa de la nave defensora tras gastar fichas).

## v53
Mon Mothma (parcial: relanza un dado adicional a corto alcance al gastar Concentrar fuego con ficha).

## v54 — Panel de decisiones (js/prompts.js + js/decisions.js)
Sistema genérico: `A.prompt/A.decide` + `A.promptH[kind]={apply,ai}`; el panel (ui.js `openAsk`) admite elección única y selección múltiple (mín/máx). Si juega la IA se responde sola; si juega una persona aparece el panel. Mientras haya una decisión pendiente el motor bloquea las acciones (ataque, movimiento, pasar…).
Ahora con decisión del jugador: Jonus, Malee (qué dado cambiar), Dash, Odd Ball, Keyan (qué dados relanzar), Zertik (qué aliado sufre), DBS-404, Boba Fett (objetivo), Hondo (escuadrón a activar), Ahsoka (aliado→objetivo), IG-88B (activarse y atacar), Slicer Tools (nave y comando; nueva mejora), Admiral Konstantine (nave y efecto; nuevo comandante, parcial) y Grand Admiral Thrawn (3 diales en la carta y uso al inicio de la fase de naves; parcial: la nave gana la ficha).
Con la misma infraestructura se pueden añadir ahora Raddus, Leia, Bail, Palpatine, etc.

## v55 — Escuadrones nuevos (búsqueda profunda en el repo TTS)
Añadidos con carta: Morna Kee (Decimator), Maarek Stele (TIE Defender), Gar Saxon (Gauntlet), "Whisper" (TIE Phantom), Corran Horn (E-wing), Ketsu Onyo (Shadow Caster), Hera Syndulla (Ghost), Lt. Blount (Z-95). Palabras clave soportadas (counter, bomber, rogue, snipe, swarm) ya funcionan; las habilidades propias (Whisper, Saxon, Ketsu, Hera Ghost, Blount, Corran) quedan pendientes. Vader (TIE Defender), Jendon y Fenn Rau: imagen no legible, pendientes.

## v56 — Cartas recuperadas del repo (js/extra.js)
Imágenes y texto de General Draven, Anakin Skywalker (comandante), Governor Pryce, Asajj Ventress, Wat Tambor y Tranquility. Implementados: Anakin (dado extra en SALVO + salva tras atacar gastando ficha SALVO; el ataque salvo es ahora `A.salvoAttack`) y Governor Pryce (cambia 1 dado gastando 1 escudo, con panel de decisión). Pendientes: Draven, Asajj, Wat Tambor, Tranquility.

## v57 — Vader (TIE Defender), Colonel Jendon, Fenn Rau añadidos (11 escuadrones nuevos en total desde el repo). Sus habilidades propias siguen pendientes.

## v58 — Habilidades de escuadrones nuevos (extra.js)
Ketsu Onyo (escuadrones enemigos a distancia 1: velocidad −2, mín. 1), Hera Syndulla Ghost (al inicio de la fase de escuadrones, hasta 2 amigos a distancia 1–2 ganan ROGUE; elige automáticamente los primeros 2), Gar Saxon (escuadrón enemigo con INTEL/RELAY a distancia 1 que se activa sufre 1 de daño). Pendientes: Whisper, Blount, Corran (snipe ya activo), Maarek, Morna, ASSAULT/CLOAK/GRIT, Draven, Asajj, Wat Tambor, Tranquility y los 15 comandantes sin efecto.

## v59 — Lt. Blount: un escuadrón amigo con SWARM a distancia 1 puede relanzar un dado extra de SWARM (UI, IA y reglas).

## v60 — Fichas de asalto (RRG "Raid tokens") — js/raid.js
Nuevo sistema: una nave con ficha de asalto no puede resolver el comando correspondiente; al activarse puede descartar el dial (quita todas) o una ficha de mando (quita la equivalente) mediante el panel de decisiones. Se muestran como ⛔ en la ficha de la nave. Implementados sobre él: palabra clave ASSAULT (Saxon, Fenn Rau: gastan un dado de impacto), Count Dooku (elige 2–3 fichas en la carta, descarta 1 cada fase de naves → fichas de asalto enemigas), TF-1726 (+1 dado negro por ficha de asalto, máx. 2, una vez por activación) y Asajj Ventress (oficial). Pendientes: Draven, Wat Tambor, Tranquility, Whisper/Maarek/Morna, y comandantes Piett, Leia, Yularen, Bail Organa, Madine, Jerjerrod, Rieekan, Raddus, Palpatine, Trench, Sloane.

## v61 — Yularen (dial+ficha de Escuadrón: +1 escuadrón), Piett (ficha de Escuadrón/Reparar se resuelve como dial, 1 vez por ronda) y Leia (dial de Reparar suma también el efecto de ficha) — parciales, en extra.js. En simulación no llegaron a dispararse (la IA rara vez crea la situación); sin errores.

## v62 — General Madine (parcial): con dial de Navegar, +1 valor de giro. Estado: quedan sin efecto Bail Organa, Jerjerrod, Rieekan, Raddus, Palpatine, Trench, Sloane, Draven, Wat Tambor, Tranquility, Whisper, Maarek y Morna (requieren rehacer partes del motor: despliegue especial, diales de carta, fichas de defensa de escuadrón, supervivencia de naves destruidas).

## v63 — Fichas de defensa de escuadrones únicos + comandantes restantes (js/cmd2.js)
- **Regla base añadida (RRG "Defense tokens")**: los escuadrones únicos (ases) tienen fichas de defensa (Brace/Scatter/Evade) tomadas de los scripts del mod (`SQDEF` en data.js, 59 escuadrones). Se pueden gastar al defender, la precisión las bloquea, se recuperan en la fase de estado y se muestran en la ficha del escuadrón. IA y UI las usan.
- Whisper (Cloak y movimiento tras defender con ficha; movimiento automático ≤ distancia 1), Morna Kee (relanzar dados gastando ficha; recupera una al activarse), Maarek Stele (cambia un dado a crítico).
- Comandantes: Sloane, Trench (diales en la carta; token solo = dial+token en Escuadrón/Reparar), Palpatine (6 fichas de defensa en la carta), Draven (2 diales; dial enemigo = ficha en Escuadrón/Reparar), Bail Organa (dials adicionales), Jerjerrod (1 daño → primer giro II), Rieekan (nave/único destruido permanece hasta el fin de la fase de estado), Raddus (nave apartada; se despliega a distancia 1–2 desde la ronda 2, no puede activarse la primera).
- Mejoras: Tranquility (mover hasta 2 escudos a la zona defensora), Wat Tambor (gastar escudos → +2 puntos de ingeniería cada uno, máx. 2; solo propios).
- Simplificaciones: Trench/Draven solo afectan a Escuadrón y Reparar; Wat Tambor no usa escudos de otras naves; Tranquility no impide recuperar escudos si una zona excede su máximo.

## v64
- Nuevo `js/aces2.js`: Tel Trevura (Escolta con ficha lista, cura 3 al descartar ficha), Kickback (mueve tras atacar), Anakin Y-wing (ficha → ignora enganche), Lando (fija un dado al atacar; relanza dados enemigos al defender), Han Solo (se activa al inicio de la fase de naves), Eaden Vrill (minas de proximidad), Jan Ors (fichas prestadas), Kit Fisto (−3 daño), Axe (−1 daño), Rhymer (ayuda), Haor Chall (ataca antes de mover), Vader TIE Defender (daño crítico vs. únicos), Jendon (ataque por otro escuadrón), Fenn Rau (activa hasta 2 escuadrones más).
- Caché del service worker: armada-v33.

## v65
- Nuevo `js/upg2.js`: Reactive Gunnery (gasta una ficha lista para resolver Evadir; Evadir una vez por ataque), Jedi Hostage (el atacante gana ficha de asalto; descartar dial para agotarla; máx. 1 ficha de defensa si está agotada), Hot Landing (GRIT a ADEPT en fase de escuadrones; ficha de asalto al destruir un ADEPT), Mercy Mission (se equipa a una nave pequeña no insignia; +40 si está en la zona enemiga, +20 si es destruida), Grav Shift Reroute (ficha y desplazamiento de obstáculos tras el despliegue; la ficha se coloca automáticamente).
- Nuevo `js/obj2.js`: objetivos Recruit Allies, Hired Scum e Hyperspace Assault (parciales: sólo escuadrones como aliados/mercenarios; selección automática en la preparación).
- Arreglos: la IA no elige Navegar con ficha de asalto de Navegar; las reservas ya no puntúan como destruidas.
- Caché del service worker: armada-v35.

## v66
- Nuevo `js/final.js`: Admiral Tarkin (3 fichas de mando en la carta; al inicio de cada fase de naves se descarta una para dar un dial al buque insignia o una ficha a cada nave amiga). Caché del service worker: armada-v36.
- Estado: las 223 mejoras restantes del catálogo no tienen imagen ni texto en los archivos del mod, por lo que no pueden implementarse con exactitud.

## v66b
- Nuevo `js/final2.js`: Trench, Draven, Piett y Leia ahora también en Navegar y Concentrar fuego (ficha sola = dial+ficha; dial enemigo = ficha; Leia: dial + efecto de ficha y bloqueo de más comandos); Yularen: Reparar escuadrón (2 pts, distancia 1–3, +1 casco). Caché armada-v37.
- Revisión de archivos: las 223 mejoras restantes del catálogo sólo existen como nombre/coste en los scripts Lua; sus imágenes son enlaces remotos que no están en los archivos entregados.

## v67
- Comparación completa con los scripts del mod: faltaban 3 escuadrones base (E-wing, Lancer-class Pursuit Craft, VCX-100 Freighter). Añadidos con su carta (Strategic del VCX no modelado). Caché armada-v38.

## v68
- Nuevo `js/obj3.js` (objetivos completados): Rift Ambush (nave enemiga forzada tras el despliegue + maniobra obligatoria cerca de la grieta), Fleet Ambush (zona de emboscada y turnos impares del primer jugador), Surprise Attack (estación junto al borde, insignia sobre la estación, velocidad de despliegue limitada), Abandoned Mining Facility (gasto de ingeniería: estación 3 pts / polvo 2 pts → ficha de victoria), Steal Supplies (también escuadrones), Prototype Recovery (los impactos suman al daño del prototipo).
- rules.js: hooks `deployZone`, `deployOverlapOk`, `deploySpeedCap`, `autoShipPos`, `deployPick`. Caché armada-v39.

## v69
- Exogorths (Infested Fields / Asteroid Tactics): colocación, ataques a escuadrones a distancia 1 (3 dados azules) y retirada.
- HoloNet Override: colocar/retirar fichas gastando 2 puntos de ingeniería cerca de la estación (+1 VT por ficha retirada).
- Double Agent: a partir de la ronda 3, si nadie tiene VT, el primer jugador puede mover la ficha de la nave objetivo a distancia 1.

## v70
- Station Assault / Show of Force: las estaciones sin armas pueden ser atacadas por las naves del primer jugador (casco 10 supuesto: la carta no está disponible), VT por estaciones destruidas / no destruidas al final.

## v71
- Admiral Ackbar completo: decisión antes del ataque (solo zonas izquierda/derecha → +2 dados rojos por ataque contra naves).
- Mon Mothma corregida: afecta al efecto de Evadir (alcance medio cancela 1 dado; cerca/distancia 1 relanza 1 dado más), no a Concentrar fuego.
- Luminara Unduli según carta (si gastó <2 fichas: prepara una propia no gastada o de otra nave amiga a distancia 1–5; también escuadrones únicos).
- Plo Koon: dado solo contra naves y Grit a escuadrones sin Adept cerca de uno con Adept. General Madine: la ficha de Navegar da un cambio de velocidad extra.
- Base Defense: Ion Cannon: el 2º jugador despliega primero y todo, coloca 3 fichas tras desplegar, las fichas no se retiran, el crítico azul agota una ficha del defensor.
- Pendiente: Thrawn (dial extra se da como ficha), Kyrsta Agate (sin mecánica adicional clara), estaciones armadas (sin estadísticas).

## v72
- Wat Tambor completo: también puede gastar hasta 2 escudos de una zona de otra nave amiga a distancia 1–5 (botones por nave en el panel de Reparar).

## v73 (datos hallados en los .7z subidos)
- Cartas de estación encontradas (imgur): Unarmed Station casco 10 (sin armas); Armed Station casco 13, antiescuadrón 2 rojos + 2 azules, batería 1 azul, sin efectos críticos (versión de la carta del mod; la carta de la campaña tiene los dados intercambiados).
- Independent Station: tras la fase de mando ataca a la nave enemiga más cercana (batería, 1 dado azul, alcance medio); si no hay, ataca a todos los escuadrones a alcance (2 rojos + 2 azules).
- Base Defense: Armed Station: una vez por ronda el segundo jugador puede atacar con la estación en lugar de activar una nave (botón / IA).
- Nuevos escuadrones base con su carta: TIE Phantom (Cloak generalizado), TIE Defender, Lambda-class Shuttle (Strategic no modelado), VT-49 Decimator.

## v74 — Mejoras con texto oficial (apéndice de mejoras del RRG)
- Nuevo `js/upg3.js`: ~70 mejoras del catálogo que antes sólo tenían nombre ahora tienen efecto: modificadores de ataque (Turbolasers, Leading Shots, Ordnance Experts, Veteran Gunners, Linked Turbolaser Towers, Warlord, Dominator, Devastator, External Racks, Avenger, Flechette Torpedoes, Intel Officer…), efectos de crítico (Assault Concussion/Proton, Heavy Ion, NK-7, MS-1), defensivas (Admonition, Brunson, Gallant Haven, Xi7, Quad Laser Turrets, Montferrat, TL Reroute Circuits, Slaved Turrets, Insidious).
- Activación/revelado: Taskmaster Grint, Walex Blissex, Phylon Q7 Tractor Beams, Flight Controllers, Boarding Engineers/Troopers, Cham Syndulla.
- Cada mejora implementada lleva texto en español y `impl=true`. Quedan ~180 mejoras del catálogo sin texto oficial disponible.
- v75: Executor (sin límite de fichas de comando). Instigator, Impetuous, Ordnance Pods, Fire Control Team, Squall, Yavaris, Rapid Launch Bays, Grand Inquisitor, Hondo, Chimaera, Minister Tua, Commander Beck quedan pendientes (requieren ganchos de motor nuevos).
- v75b: Impetuous y Ordnance Pods (ataque extra contra escuadrones al final del paso de ataque; nuevo gancho A.endAttackStep usado por IA y UI).
- v76: Hondo Ohnaka (inicio de fase de naves). Pendientes: Fire Control Team, Grand Inquisitor, Commander Beck, Squall, Yavaris, Instigator, Rapid Launch Bays.
- v77: Fire-Control Team. Pendientes: Grand Inquisitor, Commander Beck, Squall, Yavaris, Instigator, Rapid Launch Bays.
- v78: Yavaris. Pendientes (requieren motor nuevo): Commander Beck, Grand Inquisitor, Squall, Instigator, Rapid Launch Bays, Chimaera, Minister Tua.

## v79 — Cambios profundos de motor
- Instigator (`A.instig`: escuadrones enemigos a distancia 1 cuentan como enzarzados con 2 extra; bloquea movimiento y limita ataques a escuadrones), Commander Beck (fichas temporales + ficha de asalto), The Grand Inquisitor (reacción a cambios de velocidad enemigos a dist. 1–5), Squall (mueve hasta 3 escuadrones, automático), Rapid Launch Bays (aparta escuadrones tras el despliegue y los coloca con el comando Escuadrón; la IA lo tiene en cuenta).
- Chimaera y Minister Tua dependen de barras de mejoras por tipo, que el juego no modela: sin efecto (marcados así).
- Simplificaciones: Squall mueve de forma automática (heurística hacia el enemigo más cercano); Beck concede fichas que se retiran al terminar la activación.

## v80 — Auditoría con OCR de las cartas del mod
- Se leyó con OCR (tesseract) el texto de 427 imágenes de cartas incluidas en los .7z (barcos, escuadrones, comandantes, objetivos y 18 mejoras). Resultado: las mejoras con imagen ya estaban implementadas; los textos de comandantes (Leia, Vader, Palpatine, Kyrsta, Ahsoka) se actualizaron en el catálogo con el texto oficial y se marcaron como implementados.
- Los ~170 elementos del catálogo restantes no tienen ni imagen ni texto en ningún archivo entregado, por lo que no se pueden implementar sin inventar reglas.
- Cartas de otros juegos (Blood Bowl, tokens de DeviantArt) mezcladas en los adjuntos se ignoran.

## v81 — Regla opcional «Rondas ilimitadas» (RRG p. 51)
- Casilla en el menú: la partida no termina tras la ronda 6, sólo cuando todas las naves de un jugador están destruidas; sin objetivos (obstáculos normales) y al final de cada ronda la iniciativa pasa al oponente (`S.unlimited`).
- Pendiente de las reglas opcionales: Juego por equipos (más de 2 jugadores) no aplicable a la versión de 2 jugadores.
- Barras de mejoras por nave: las imágenes de carta de nave las contienen, pero extraerlas de forma fiable no fue posible sin referencias de cada icono; sin aplicar restricción de tipos al equipar.

## v82 — Vista 3D (botón «3D» de la cabecera)
- `js/view3d.js`: visor WebGL propio (sin librerías). El tablero 2D (arcos, reglas, selección, fichas, obstáculos) se pinta en un canvas fuera de pantalla y se usa como textura de la mesa (sobre el tapete real `rob_frozen` del mod); encima se dibujan los modelos 3D reales.
- Modelos: las 65 naves (62 mallas/variantes con su textura), los 105 escuadrones (grupos de cazas sobre su peana; el modelo se elige por palabras clave: bo=bombardero, es=escolta, co=contraataque…) y los obstáculos (asteroides, escombros, estación, nubes, purrgil, grieta, exogorth).
- Cámara: un dedo/ratón orbita, pellizco o rueda = zoom, dos dedos o botón derecho = desplazar; los botones +/−/⤢ funcionan igual. Un toque se proyecta sobre la mesa y entra en la misma lógica de juego (`onTap` con coordenadas de mundo), así que se juega igual que en 2D.
- Conversión: `tools/mk3d.py <assets TTS> <gd.json> assets/m3d` (OBJ → binario cuantizado + texturas ≤1024) y `tools/orient.py` (decide la proa comparando la silueta de la carta con el perfil de la malla).
- En el artefacto web los binarios van en paquetes JSON base64 (`packs` en `index.json`) por el límite de 512 archivos y de tipos servidos.

## v83 — Objetos sueltos en 3D
Peanas de plástico por tamaño, fichas de defensa (listas/agotadas), dial de velocidad, dial de mando revelado, fichas de mando, fichas de objetivo, pozo gravitatorio, minas e ficha de iniciativa (`tools/mk3d_misc.py`). El tapete 2D se dibuja ahora por encima de las peanas (y=12,5) para que arcos y escudos sigan visibles. Convertidos pero aún sin usar: dados (hace falta el mapa de caras), regla de maniobra y regla de distancia.

## v84 – 3D estilo Tabletop Simulator
- Suelo con la mesa completa de TTS (`tex/floor.jpg`) alineada con el tapete; dados 3D (cara real según el resultado, caen al tirar) y regla de distancia entre atacante y objetivo durante el ataque.
- Carga de modelos robusta: `jget()` usa `<script>` `.js` (paquetes por facción `pk_*.js` generados con `tools/pack3d.py`) y, si no existe, `fetch` del `.json`/`.bin` (uso local).
- Pendiente: plantilla de maniobra 3D (`nav_start/mid/end`) y fichas ocultas.

## v85
- Regla de distancia elevada sobre la mesa; pila de dials de mando ocultos junto a la peana de cada nave (solo cantidad). La guía de maniobra se ve en 3D vía la capa 2D.

## v86
- Obstáculos 3D: malla interior texturizada (`mesh.obj`, `tools/mk3d_obs.py`) dentro del anillo; en 3D el polígono 2D queda solo como contorno.

## v87
- Sombras suaves bajo naves y escuadrones en 3D.

## v88
- Brillo especular en cascos y cámara que sigue a la unidad activa (se cancela al mover la cámara).

## v89
- Dados con giro completo al rodar. Láseres y explosiones ya se ven en 3D por la capa 2D.

## v90
- Selector de mesa en 3D (botón 🗺): hielo / astillero / escudo (mesas del mod). Se recuerda la elección.
- Regla de rango de la nave seleccionada (`rulers/ship/<tamaño>`) y anillos de distancia del escuadrón seleccionado/activo (`rulers/squad/1-5`), a escala 25,4 mm/unidad.
- Antes de publicar: regenerar paquetes con `tools/pack3d.py` (incluye los nuevos `mi_rl_*`, `mi_rs_*`, `table_*`, `floor_*`).

## v91
- Fichas de victoria 3D (token_victory, rebeldes/imperio o república/CIS) apiladas junto al tablero por cada unidad enemiga destruida.

## v92
- Regla propia de cada nave (ruler.obj de cada clase, con arcos y bandas de alcance) en lugar de la genérica por tamaño (`tools/mk3d_rul.py`).

## v93
- `tools/mk3d_lua.py`: cruza cada nave/escuadrón con las definiciones LUA del mod (malla/textura/regla exactas). Corrige 8 texturas de ases (Rogue, Gold, Green, Dagger, Black, Saber, Gamma, Tempest usan `unique_diffuse`) y 2 mallas (Maarek Stele, Lambda con variante de escolta/sensores). Resto de las 170 cartas ya coincidían.
- v93b: el TIE Defender se dibujaba con el modelo del TIE Fighter; ahora usa su malla (def/bo) y su textura. Verificados también Phantom y Executor.
- v93c: regla de escuadrón como en el mod: al mover solo el anillo de su velocidad; tras mover, el anillo de ataque (distancia 1).
- v93d: plantilla de maniobra 3D (nav_start/mid/end del mod, un tramo por segmento, giros de 22,5° por clic) bajo la guía 2D mientras se planifica el movimiento.
- v93e: ficha de ronda (token_1..6 del mod) sobre la casilla de la ronda actual en el marcador de la mesa.
- v93f: carta de misión en la casilla "Current Mission" del tapete y mazo/descarte de daño apilados en sus casillas.
- v93g: cartas de daño junto a cada nave (pila, una carta por punto de daño); `drawQuad` admite rotación.
- v94: cartas de nave, comandante y mejoras junto a la unidad seleccionada; dials de escudo (shield_N) por zona en cada nave.
- v94b: al mover un escuadrón se ve también el anillo rojo de ataque (distancia 1), como en el mod.

## v95 — Auditoría de reglas (RRG 1.5.0)
- Evadir contra una nave mayor: si se usa el dado adicional, la ficha se descarta.
- Escuadrones solapados por una nave: ahora se colocan realmente tocando la base (distancia al polígono de la base).
- Verificados sin cambios: fase de pase, fase de estado, solapamiento de naves (velocidad reducida + carta boca abajo a ambas).
- Auditoría v95 (cont.): verificados sin cambios el compromiso (obstrucción), la línea de visión (zona del defensor), las condiciones de victoria/desempate y las palabras clave de escuadrón (Scout y Strategic no están en los datos de escuadrones).
- Auditoría v95 (cont.): obstáculos al montar la partida respetan distancia 3 al borde considerando su tamaño. Navegar, Escuadrón, Reparar, despliegue de escuadrones y puntos de flota verificados.
- Auditoría v95 (cont.): Admiral Konstantine según errata: cualquier número de naves enemigas (decisiones encadenadas con «Terminar»), exige ≥2 naves amigas no flotilla a distancia 1–5 (una mediana o mayor) y la velocidad mínima es 1.
- Auditoría v95 (cont.): Demolisher implementado según errata (1 ataque antes de la maniobra y 1 después; botón «ir a mover» / terminar tras el ataque posterior). Captain Brunson: ya no exige alcance de ataque ≤2 ni velocidad >0 (solo el defensor a distancia 1–2 de un obstáculo). Verificados Ozzel, Raddus, Bomber Command Center, Sato, Gallant Haven, External Racks, H9, Jamming Field, Leading Shots, Tagge.
- Auditoría v95 (cont.): Gunnery Team implementado según errata (una zona ataca de nuevo agotando la carta; ninguna zona apunta dos veces al mismo objetivo en la activación). Turbolaser Reroute Circuits: segunda opción «2 impactos». Verificados Mon Karren, Rapid Launch Bays, Slicer Tools, Ordnance Experts, Taskmaster Grint, Quad Turbolaser Cannons.
- Auditoría v95 (cont.): **regla del RRG que faltaba: «Declarar escuadrón objetivo adicional»** — una nave que ataca a un escuadrón puede declarar otros escuadrones enemigos como defensores desde la misma zona (cada uno una vez; cuenta como un solo ataque de la nave). Linked Turbolaser Towers: +2 dados solo contra el primer escuadrón de la activación y sin objetivos adicionales. Auxiliary Shields Team implementado (máx. +1 en izquierda/derecha, tope 4).
- Auditoría v95 (cont.): Most Wanted: el segundo jugador elige su nave objetivo (la más barata) y la rival (la más cara). Naves enormes: pueden sobresalir de la zona de despliegue si tocan el borde del jugador (errata Super Star Destroyer); la IA las coloca tocando el borde. Verificados Jamming Barrier, Hyperspace Migration, Nebula Outskirts.
- Auditoría v95 (cont.): obstrucción (FAQ): la parte de un obstáculo tapada por la base de la nave atacante o defensora no cuenta como visible y no obstruye el ataque. Verificadas las respuestas de FAQ de escuadrones (sin obligación de mover/atacar, Rogue, Grit+Heavy, Snipe, contraataque, Bomber) y Advanced Gunnery.
- Auditoría v95 (cont.): Admiral Chiraneau implementado (texto del FAQ: los escuadrones activados con Escuadrón se mueven aunque estén trabados, a velocidad 2). Capture the VIP: la ficha queda a más de distancia 5 de todos los bordes. Revisadas Opening Salvo, Contested Outpost, Rift Assault, Admiral Motti, Konstantine/Thruster Fissure. Nota: ~160 mejoras del catálogo siguen sin texto oficial en los archivos (marcadas «efecto no implementado»); solo se implementan las que el RRG describe.
- Auditoría v95 (cont.): Chart Officer implementado (se descarta automáticamente al solapar un obstáculo dañino y anula los efectos de todos los obstáculos solapados). Boarding Troopers/Engineers, Cham Syndulla y Commander Beck ya estaban implementados (upg3.js).
- Auditoría v95 (cont.): Aspiration implementado (al desplegar concentra escudos en 2 zonas, máx. 6; sin recuperar escudos mientras alguna zona supere su máximo; selección automática).

### v96 — Cartas nuevas desde las imágenes aportadas (OCR)
- `js/upg4.js`: Enhanced/Spinal Armament, Paragon, Agent Kallus, Sensor Team, Weapons Battery Techs, Caitken and Shollan, Toryn Farr, Admiral Titus, Engineering Team, Redemption, Vector, Instructor Goran, Suppressor (+ Jaina's Light y Garel's Honor en rules.js). Probado solo con smoke tests.
- Pendiente: comandantes/objetivos del OCR por validar y ~65 mejoras sin implementar (ver /tmp/newcards/match2.json).
- v97: Navigation Officer, Engineering Captain, Tactical Expert (cambiar el dial superior antes de revelar) y Skilled First Officer (descartar el dial superior), en `upg4.js` vía decisión `u4dial`.
- v98: Medical Team (descarta carta de daño bocarriba de Tripulación; se reparte bocabajo la siguiente) y Hardened Bulkheads (−1 carta bocabajo al solapar con nave de menor clase), en `rules.js`/`upg4.js`.
- v99: Disposable Capacitors (dados azules a alcance largo hasta el final de la ronda; `gather` en `rules.js` + decisión `u4dcap` en `upg4.js`).
- v100: Fire-Control Team (agota para resolver un efecto crítico adicional: la 2ª carta de daño va bocarriba, sin repetir el mismo efecto; `A.fireCtl` en `rules.js`/`upg4.js`).
- v101: Boosted Comms (comando Escuadrón a alcance cercano-largo; `inCmdRange` en `rules.js`).
- v102: Commandant Aresko (ficha de comando del mismo tipo al revelar otra nave amiga a distancia 1–3).
- v103: Reserve Hangar Deck (salva a un escuadrón Swarm no único a distancia 1–5: casco 2, colocado sin trabar a distancia 1 de la nave y activado; vía `rieekanSave` en `upg4.js`).
- v104: Swift Return (decisión al revelar: cambiar velocidad en 1 o +1 giro si hay un obstáculo a distancia 1–2).
- Estado tras v104: quedan sin implementar (efecto complejo, glifo ambiguo o requieren UI nueva): Fighter Coordination Team, Clone Navigation Officer, Projection Experts, Local Fire Control, Damage Control Officer, Home One, Salvation, XX-9, Heavy Turbolaser Turrets, Centicore, Engine Techs, Quantum Storm y ~50 mejoras más de /tmp/newcards/match2.json. Los objetivos ya presentes se auditaron en v95.
- v105: Overload Pulse (crítico azul: agota todas las fichas de defensa), Expanded Launchers (+2 negros frontal), Quad Battery Turrets (+1 azul vs nave más rápida), Heavy Fire Zone (azules→rojos vs escuadrón no trabado con amigo), Weapons Liaison y Defense Liaison (gastar ficha para cambiar el dial antes de revelar).
- v106: Expert Shield Tech (botón en defensa: gastar ficha para −1 al daño total; `act.est` en `defSpend`, `owReduce` ahora numérico).
- v107: Damage Control Officer (Contener impide efectos críticos) y Ruthless Strategists (decisión tras atacar a un escuadrón).
- v108: Support Officer (decisión al inicio de la fase de comandos). Comandantes: las 38 cartas están implementadas (`impl:true`) y los 17 nombres vistos en el OCR existen en el código; no se validó su texto carta por carta.
- v109: Salvation (críticos = 2 de daño desde zona frontal vs nave), Bright Hope (−1 daño si el ataque no apunta a la zona trasera), Phoenix Home (hasta 4 fichas de comando; falta el icono extra de mejora).
- v110: Home One (otra nave amiga a distancia 1–5 puede cambiar 1 dado no negro a precisión) y Liberty (+1 escuadrón activado al gastar ficha de Escuadrón); iconos leídos de la imagen.
- v111: Endeavor (ficha Salvo al inicio), Unity (ficha Redirigir + relanzar 1 dado vs escuadrón con amigo trabado no Heavy), Foresight (Evadir afecta a 1 dado adicional; la parte de Redirigir queda pendiente).
- v112: Amity (ficha Evadir + carta bocabajo adicional a ambas al ser solapada por enemigo) y Concord (ficha Contener + puede gastar 1 ficha con velocidad 0); el icono de Concord se interpretó como Contener. Pendiente: Point-Defense Reroute (icono dudoso).
- v113: Nav Team (la ficha de Navegar puede aumentar 1 giro en vez de cambiar velocidad; botón J1..Jn en la maniobra). Pendientes por UI nueva o texto ambiguo: Independence, Vanguard, Corvus, Profundity, Implacable, Pursuant, Triumphant, Resolute, Tantive IV, Strategic Adviser (requiere Cloak), Clone Gunners, Point-Defense Reroute.
- v114: Wedge Antilles (Cloak a hasta 3 escuadrones no únicos), Independence (decisión: velocidad 4 sin atacar), Pursuant, Implacable (reducción automática con escudos frontales), Triumphant (relevo de alcance de escuadrones), Clone Gunners, Tantive IV (decisión de quién gana la ficha al convertir un dial), Resolute (4 fichas en la carta: 1 de cada tipo), Vanguard (sustituir ficha por Redirigir). Corregido: Home One/Clone Gunners/Tantive usaban un índice de distancia inexistente (distancia 1–5 ⇒ DIST[4]).
- v115: Derlin, Gherant, Vanto, Raymus, Reeva, Hand of Justice, Centicore, Task Force Organa, Mon Calamari Exodus Fleet, High-Capacity Ion Turbines, Ion Cannon Batteries, Dodonna's Pride, Wide-Area Barrage, Flak Guns (aprox.), DBY-827, Point-Defense Ion Cannons.
- v116: SW-7 Ion Batteries, XX-9 Turbolasers, Heavy Turbolaser Turrets (icono interpretado como Apoyo), Engine Techs, Quantum Storm (maniobra extra de velocidad 1).
- v117: Proximity Mines, Sabine Wren (minas automáticas), Captain Needa, Lira Wessex, Advanced Transponder Net.
- v118: Wullf Yularen, Captain Rex, Jyn Erso (fichas de asalto; icono interpretado como Concentrar fuego).
- v119: Iden Versio, Clone Captain Zak; corregido el alcance cercano de Point-Defense Ion Cannons.
- v120: Director Krennic, Director Isard, Fighter Coordination Team, Swivel-Mount Batteries (icono confirmado: Concentrar fuego).
- v121: Barriss Offee (Redirigir interpretado), FB-88.
- v122: Clone Captain Silver, Gunnery Chief Varnillian.
- v123: Rex/Jyn/Iden → comando Escuadrón, Concord → Salvo; nuevas: Point-Defense Reroute, Expanded Hangar Bay (sqValue), Rapid Reload, Veteran Captain, Wing Commander, Local Fire Control, TB-73, Lando, Adi Gallia, Task Force Antilles, Flight Commander.
- v124: Magnite Crystal, Projection Experts, Clone Navigation Officer, Commander Woldar (adepto 1 a escuadrones), Nevoota Bee (enjambre + relanzar al atacar naves).
- v125: Scout (despliegue manual fuera de zona, más allá de distancia 1–5 de enemigos) + Hyperspace Rings.
- v126: Ignition (ficha de objetivo, ataque obligatorio primero, arco especial ≈ frontal/izq/der): SPHA-T, Orbital Bombardment, Superheavy Composite Beam. Liberator/Flag Bridge/Radiant VII: sin constructor de flotas con ranuras, solo texto.
- v127: Corvus (redespliegue con opciones), Ezra Bridger (mover obstáculo), Adar Tallon (reactivar escuadrón). Admiral Yularen ya estaba. Sin implementar: Profundity (no hay nave apartada en datos de flota), Clone Cmdr. Wolffe (Assault no existe en la guía).
- v128: Profundity (despliega nave pequeña cmd 1 de la facción a distancia 1 al inicio de ronda) y Clone Cmdr. Wolffe con ASSAULT (interpretación: gastar impacto/precisión para agotar una ficha de defensa).
- v129: Shriv Surgaav (imagen hallada en el mod como 'Shriv Suurgav'; añadida a assets/upg). Las otras 32 cartas pendientes (Separatistas, títulos imperiales…) tienen URL en el Lua pero sus imágenes no están en ningún archivo subido; Strategic Adviser está comentada en el mod.
- v130: cartas sin imagen implementadas con el efecto de la wiki de Armada (marcadas en su texto): Stronghold, Relentless, Sovereign, Hyperwave Signal Boost. Strategic Adviser está prohibida en Armada 1.5 (por eso el mod la tiene comentada).
- v131: Ravager (wiki): la ficha de Concentrar fuego puede añadir 1 dado en vez de relanzar.
- v132: red abierta → descargadas de imgur las 39 imágenes que faltaban (assets/upg). Con texto real: Annihilator, B2 Rocket Troopers, Patriot Fist, Lucid Voice, Shu Mai, Eclipse, Interdictor, Seventh Fleet Star Destroyer, Foreman's Labor, Tide of Progress XII, Corrupter, Harrow, TI-99, Cataclysm, T-Series Tactical Droid (Reparar/Escuadrón); coste de preparación de cartas sin recurrencia. Stronghold, Relentless, Sovereign, Ravager y Hyperwave verificadas contra la carta.
- v133: Rune Haako, Tikkes, Nova Defiant, Passel Argente, San Hill, Beast of Burden, Battle Droid Reserves (texto real de las cartas).
- v134: Sa Nalaor, Rakehell (giro en el sitio con Navegar a velocidad 0), Sunder, Gilded Aegis, Invisible Hand. Todas las cartas del mod con imagen tienen ya efecto; Strategic Adviser está comentada en el mod (prohibida en 1.5).
- v135/v136: barras de mejoras reales por nave (js/bars.js, leídas de los iconos de las cartas de nave; ver nota de fiabilidad) y ranuras en el constructor (js/slots.js): 1 carta por icono, título siempre, cartas de 2 iconos (equipo de armas/retrofit ofensivo) ocupan una ranura de cada, naves enormes no equipan cartas que añadan iconos (RRG). Iconos extra: Liberator (+mando de flota; no si ya tienes uno), Chimaera (+mando de flota; no si ya tienes uno; al inicio de la Fase de Mando puede sustituir una carta de mando de flota por otra de coste igual o menor no equipada), Harrow (+equipo de apoyo), Vanguard (+equipo de armas), Phoenix Home (+oficial), Invincible (+retrofit experimental), Radiant VII (+apoyo de flota, sin turboláseres ni munición), Flag Bridge (+oficial; media/grande e insignia). Liberator no puede gastar ficha para cartas de mando de flota; Flag Bridge para cartas de oficial (aplicado en mando de flota, preparar no recurrentes y Lando-style). Fiabilidad: iconos clasificados por forma a 20px; los círculos casi en blanco (Executor/SD) se leyeron como mando de flota.
- v137: pasada de pruebas: 48 partidas IA vs IA con flotas aleatorias legales según barras (todas terminan sin errores); corregidos Swivel-Mount (dieEV con dado) y la IA de Vanguard (opción 'none'); constructor reajustado en móvil.
- v138: verificación contra el constructor de flotas Armada Warlords: barras de mejoras EXACTAS de las 63 naves (js/bars.js; mis lecturas por imagen confundían equipo de apoyo/iones y otros); iconos extra corregidos: Invincible = retrofit defensivo, Flag Bridge = mando de flota (y no puede gastar ficha en cartas de mando de flota); Minister Tua implementada (+retrofit defensivo; no en media/grande que ya lo tenga, ni enormes); Executor I confirmado con 4 mandos de flota. Cartas probadas una a una (Sunder, Battle Droid Reserves, Projection Experts, Woldar, Nevoota Bee, Adar Tallon, Invisible Hand, Beast of Burden, Orbital, Superheavy, SPHA-T). Arreglado bloqueo de la IA en Reparar con Aspiration (escudos sobre el máximo). 72 partidas IA vs IA aleatorias sin errores.

- v139: Gilded Aegis (eliges cuántos escudos mover; sin recuperar en zona sobre su máximo), Invisible Hand (colocas tú el escuadrón a distancia 1–3 y se activa con el comando; consume activación), Passel Argente (gastar dial adicional al instante), T-Series (también Navegar), arreglo de decisiones anidadas para jugadores humanos (prompts.js).
- v140: Shriv Surgaav releído desde la imagen original (713 px): iconos = equipo de armas, equipo de apoyo, refuerzo ofensivo, refuerzo defensivo, iones, turboláseres.
- v141: revisión de las 53 cartas con imágenes originales (713 px): Ahsoka Tano (oficial) implementada; Weapons Battery Techs → crítico; Endeavor → Contención; Expert Shield Tech solo con Redirigir; Foresight: 2ª zona de Redirigir; Toryn Farr también para escuadrones; textos de Jaina's Light y Garel's Honor.
- v142: Profundity con la nave de tu flota apartada (traspaso de 1 oficial); Concord y Amity solo en Starhawk Mark I (constructor).
- v143: Shriv Surgaav ocupa equipo de armas + refuerzo ofensivo en el constructor.
- v144: revisión de cartas en alta resolución: Kyrsta Agate (ficha de defensa no Scatter + descartar ficha para resolver su efecto), Grand Admiral Thrawn (dial adicional al activarse), Projection Experts, cartas de coste de preparación, Mon Cal Exodus 'MC only'.
- v145: revisión hi-res completa (comandantes e mejoras); corregido el texto de Mon Mothma (efecto de Evadir). Imágenes mal mapeadas (cataclysm, chimaera, advancedtransponder, warlord) no se usaron.
- v146: Strategic Adviser implementado (solo nave grande; agotar: el oponente activa una nave en su lugar; solo si la nave no ha activado). Texto reconstruido de foro/FAQ (la carta no estaba transcrita).
- v147: la IA usa Strategic Adviser (cede la activación si el rival tiene >= naves sin activar, 60%).
- v148: texto de Cataclysm (ficha de ignición); Warlord y Chimaera verificadas con la wiki.
- v149: Cataclysm: texto contrastado con foro/wiki (tras inicio de Fase de Naves, gasta ficha de Concentrar fuego para colocar la ficha de ignición).
- v150: Kyrsta Agate descarta cualquier ficha (también Evadir/Redirigir; ignora bloqueos por precisión; la IA lo usa), Chimaera sin límite de coste (la IA sustituye por una carta mejor), texto Liberty confirmado con la carta, Strategic Adviser 'cuando sea tu turno de activar'. Probado en partidas IA vs IA con Kyrsta/Thrawn/Strategic Adviser/Chimaera.
- v151: catálogo depurado (Bail Organa/Draven/Ozzel catalogados como oficiales y Shriv duplicado eliminados; Demolisher marcado como implementado).
- v152: añadido Venator II-class (Imperio) del mod. Revisión de los archivos del mod: lo único no cubierto es el contenido de campaña (fichas de campaña, cartas Low Fuel/Morale/Supplies).
- v153: modo Campaña (menú → Campaña): 6 turnos, 6 sistemas, flota persistente, cicatrices, refit (30/turno, mitad del coste de la nave), compra con recursos (tope 400), IA que gestiona su flota. Reglas propias: el reglamento de Rebellion in the Rim no está en los archivos del mod.
- v154: corregido el nombre del as YT-2400 (era 'Eaden Vrill'; la carta del mod dice Mart Mattin, 'Sato's Hammer'). Revisados los archivos del mod: nombres de escuadrones y objetivos coinciden con el juego; la campaña solo trae arte de fichas (Spynet, Destiny, Ally, Veterano, Cicatriz…) y las cartas Low Fuel/Morale/Supplies sin imagen; el reglamento RRG 1.5 no contiene reglas de campaña.
- v155 (auditoría completa del RRG 1.5, tanda 1): **Salvo** reescrito como ataque real (alcance, dados de la zona trasera/antiescuadrón, el atacante original puede gastar fichas salvo Salvo, funciona contra escuadrones y aunque la nave se destruya). **Flotillas** (Gozanti, GR-75, Gozanti separatista): no pueden ser insignia y, al solaparse, solo ellas reciben la carta de daño. **Daño sin zona especificada** (escombros, purrgil, exogorth, Thruster Fissure…): el dueño elige la zona; **estación**: el dueño elige qué carta descartar. **Iniciativa**: el jugador con menos puntos (o la moneda en empate) ELIGE quién es primer jugador. **Constructor**: escuadrones hasta un tercio redondeado hacia arriba, total de puntos acordado editable, sin tope de 3 copias de nave, ases con fichas de defensa 1 por cada 100 pts, comandante exige una nave no flotilla. Hallazgo: el RRG del mod incluye FAQ y erratas de campaña (Tracking Fleet Condition, Refit and Expand Fleets…), pendientes de revisar.
- v156 (auditoría RRG, tanda 2): **mesa 3'x6' del reglamento** (Setup 1): hallazgo — el juego usaba siempre 3'x3'. Ahora el menú tiene «Mesa»: automática (3'x6' si la flota supera 200 pts, como recomienda el RRG), 3'x6' o 3'x3'. En 3'x6' el área de preparación es 3'x4' (marcadores a 1' de los bordes cortos): naves, escuadrones y obstáculos se colocan dentro; visor 2D y 3D adaptados (textura ancha, líneas del área de preparación). Los objetivos con geometría propia siguen usando toda la mesa (simplificación).
- v157: campaña (FAQ RRG): los escuadrones comprados no pueden superar un tercio (redondeado arriba) del valor total de la flota, para humano e IA.
- v158: constructor de flotas: una nave no puede llevar dos copias de la misma mejora (erratas RRG).
- v159: Preparación 5 del RRG: obstáculos colocados por turnos (empieza el segundo jugador; el humano elige tipo y posición, más allá de distancia 3 de los bordes y de distancia 1 entre sí; la IA coloca al azar legal). Solo en despliegue manual con objetivos estándar.
- v160: campaña (FAQ RRG): una nave que se retira a hiperespacio no recibe cicatriz.
- v161 (2.ª auditoría RRG): salvo no admite añadir dados (js/audit2.js); snipe puede atacar a distancia 2 aunque el escuadrón esté trabado (salvo escort trabando y objetivo sin escort), según el FAQ.
- v162 (2.ª auditoría): ataque obstruido — el atacante humano elige qué dado quita (antes lo quitaba el motor); IA sigue quitando el de menor valor.
- v163 (2.ª auditoría): Solapar — el jugador que NO mueve la nave elige (entre posiciones legales que tocan la nave) dónde coloca cada escuadrón solapado; contra IA sigue automático.
- v164 (2.ª auditoría): constructor — nombres únicos (RRG): no se admiten dos cartas con el mismo nombre único aunque sean de tipos distintos (p. ej. Darth Vader comandante + escuadrón), ni Han Solo y Lando juntos (mismo Millennium Falcon); oficiales con nombre propio y títulos se tratan como únicos (oficiales genéricos exentos; heurística, el mod no marca la viñeta •).
- v165 (2.ª auditoría): campaña — FAQ del RRG: quien declara el asalto (el jugador) tiene la iniciativa y es primer jugador (sin pregunta de iniciativa).
- v166 (2.ª auditoría): Admiral Raddus — el dueño humano elige dónde despliega la nave apartada (10 poses legales a distancia 1–2 del insignia); la IA sigue automática.
- v167 (2.ª auditoría, erratas): estación armada según errata del RRG (antiescuadrón 1 dado azul; batería 2 rojos + 2 azules; antes estaba al revés según la carta del mod); textos de Demolisher y Turbolaser Reroute Circuits actualizados a la errata. Comprobados contra la errata: costes y efectos de ~40 cartas (comandantes y mejoras).
- v168 (2.ª auditoría): Most Wanted — el segundo jugador (humano) elige su nave y la del rival como objetivo (errata RRG); Jamming Barrier — el atacante quita los dados de MENOR valor (antes quitaba los mejores); corregido un fallo global: nextAsk borraba una decisión pendiente creada antes de otra llamada.
- v169: auditoría RRG 2.ª pasada — Advanced Gunnery, Double Agent y Hyperlane Raid: el jugador humano elige sus naves/fichas (antes automático). Pendiente: colocación manual de fichas de Jamming Barrier.
- v170: Jamming Barrier: el segundo jugador humano elige la disposición de las 2 fichas (6 disposiciones predefinidas, no colocación libre). Regresión t3d8/camp2/vi/rt_wide2 OK.
- v171: Hyperspace Migration: el segundo jugador humano coloca las 2 fichas (altura) y elige la ficha de los purrgil (purTok). Precision Strike/Blockade Run verificados (1 ficha por nave del 2.º jugador).
- v172: 3.ª auditoría RRG: una nave no puede equipar más de 1 carta Modificación (constructor). Verificados: desplazamiento/solape de escuadrones, pase, ranuras, facción, crippled huge, minas.
- v173: 3.ª auditoría (2): Grav Shift Reroute (ficha y movimiento de cada obstáculo elegidos por el jugador), G7-X Grav Well (ahora coloca ficha de pozo; naves a distancia 1–3 con velocidad 0), Recruit Allies / Hired Scum / Hyperspace Assault (fuerzas, obstáculos, naves apartadas y fichas elegidas por el jugador). Raid tokens verificados.
- v174: CORRECCIÓN IMPORTANTE: las destrucciones de naves/escuadrones por daño en combate no pasaban por los envoltorios de A.destroyShip/A.destroySq (Hyperlane Raid, Blockade Run, Double Agent, Marked for Destruction, etc. no daban fichas de victoria al destruir); ahora todas las llamadas internas pasan por A.*. Recruit Allies: aliados irregulares reales (RRG) y naves sin mejoras; Hired Scum: solo irregulares; Hyperspace Assault: el jugador mueve las fichas si no despliega; Double Agent: el jugador elige dónde colocar la ficha. Etiqueta de catálogo de mejoras corregida (las 251 tienen texto y efecto). Barrido de 52 objetivos IA vs IA sin errores.
- v175: Point-Defense Ion Cannons y Lando Calrissian: el defensor elige qué dados se relanzan; Captain Needa: el jugador elige la ficha a sustituir.
- v176: Fighter Coordination Team (el jugador elige escuadrones y dirección), Wulff Yularen (decisión opcional del jugador).
- v177: Luminara Unduli: el jugador elige qué ficha de defensa se prepara. Auditoría de los 38 comandantes contra sus imágenes: textos coinciden; puntos de Romodi (28), Kyrsta Agate (25) y Anakin (31) difieren de la carta impresa por actualización de puntos aplicada a propósito (upgrades_cat.js).
- v178: Proximity Mines y Sabine Wren: el jugador elige dónde colocar las minas (9 zonas candidatas).
- v179: auditoría de los 105 escuadrones contra su carta (velocidad, casco, puntos y dados verificados a ojo con ampliaciones; 105/105 coinciden en vel/casco/puntos). Corregidos 28 con dados mal: X-wing (AS 4 azules, batería 1 roja), TIE Fighter (batería azul), TIE Bomber (AS 1 negro), Delta/Kit/Luminara/Plo/Vader Adv (3 azul+1 negro), Whisper/Corran/Phantom/Interceptor/IG-88/Fett/Hondo/Ciena/Saber/Soontir/Biggs/Luke/Rogue/Wedge (AS 4 azules), Dutch (3 azules), Vult (2 azul+2 negro), Tridis/Phlacc, Anakin (Y-wing), scurrg. Palabras clave: Grit a Ketsu/Hera/Maarek, Cloak a Whisper, quitado Grit a Kanan; STRATEGIC implementada (VCX-100 y Lambda: mueves una ficha de objetivo, eliges ficha y lado); Assault de Kanan acepta impacto o crítico.
- v180: elecciones que eran automáticas ahora las decide el jugador: Implacable (cuántos escudos frontales gastas, 0–2), Lira Wessex (si gastas la ficha de Reparar al recibir críticos de un ataque), Hyperwave Signal Boost (si la usas y qué escuadrones eliges, hasta tu valor de escuadrón; los elegidos con AI atacan como activados por orden de escuadrón, según el texto de la carta). Flak Guns: dados antiescuadrón negros solo a alcance cercano y tus salvas contra naves extienden el alcance un paso. Límite conocido: Lira Wessex solo pregunta en ataques; en efectos de carta que reparten daño boca arriba se aplica automáticamente.
- v181: campaña alineada con el FAQ del RRG («Seguimiento de la condición de la flota»): nave o escuadrón destruido (también si sale del área de juego) queda cicatrizado; si ya lo estaba, se elimina de la campaña; los retirados a hiperespacio no se cicatrizan; una sola cicatriz por unidad, que solo se quita en Refit. Efecto: la nave empieza el combate con 1 ficha de defensa descartada (la eliges tú) y el escuadrón con 1 de casco menos. Sustituye mi regla anterior inventada (cicatrices por daño y cartas de daño). Sin libro de campaña no se implementan fichas de veterano.
- v182: FAQ restante del RRG revisado (ataque, comandos, fleet building, línea de visión, solapamiento, fichas de pase, apartados, campaña). Nuevo: una nave no puede equipar dos copias de la misma carta (editor de flota); al terminar la partida las naves y escuadrones que siguen apartados por un efecto de carta (Raddus, Profundity, Rapid Launch Bays, Invisible Hand) cuentan como destruidos para el rival. Ya estaban correctos: puntos de pase (el primer jugador, uno menos), seis obstáculos estándar, escuadrones ≤ 1/3 del valor, objetivos adicionales de escuadrón como ataque nuevo.
- v183: auditoría de las 66 cartas de nave contra los datos (dados de armamento antiescuadrón, dados de zona, escuadrones): corregidos AS de MC80 Star Cruiser, Interdictor (Combat), ISD I, Gozanti, Arquitens, Raider I (2 negros), Hammerhead Torpedo (negro); CR90 B (frontal 3 azules, laterales 2); MC30c laterales 2 azules; Acclamator I laterales 1 negro; Starhawk I trasera sin azul y 1 negro; Nebulon-B Support Refit con 1 escuadrón. Los Executor/Star Dreadnought se verificaron solo en parte (carta de baja resolución). Guardia en la selección de objetivo.
- v184: auditoría de las 71 cartas de mejora con imagen frente a los textos del juego: textos completos de Hot Landing, Mercy Mission y Jedi Hostage; Hyperwave Signal Boost ya no dice «automático». Jedi Hostage: el alcance de su efecto de dial era distancia 5, ahora alcance cercano como la carta. Mercy Mission: el jugador elige la nave pequeña (antes la elegía el motor). Volatile Cargo e Intel Sweep: el jugador elige sus naves/escuadrones objetivo. Imágenes de mejoras empaquetadas en assets/upg_pack.js (límite de archivos del artefacto).
- v185: elección de escuadrones en objetivos (Pilot Defection, Prototype Recovery, Base Defense Fighter Wing, Hired Scum, Recruit Allies) vía hook `pre`; humano elige, IA aleatoria. Volatile Cargo e Intel Sweep: el jugador elige naves.
- v186: colocación de fichas elegida por el jugador (Intel Sweep, Sensor Net, Targeting Beacons, Fire Lanes, Planetary Ion Cannon): alterna empezando por el segundo jugador, cuadrícula A–F × 1–3 de puntos legales. Pendiente: Salvage Run, Jamming Barrier, obstáculos/estaciones.
- v187: cartas de daño con elección (Injured Crew: dueño elige ficha; Shield Failure: oponente elige 2 zonas; Comm Noise: oponente elige velocidad/dial; Projector Misaligned: dueño en empate) y Crew Shaken implementada (descartar dial o revelar y sufrir 1 daño). Nuevo js/dmg5.js.
- v188: colocación EXACTA de obstáculos, estaciones y fichas de objetivo según cada carta (nuevo js/place6.js): el jugador a quien le toca toca el mapa (validación con las restricciones de la carta; botón de colocación automática); la IA coloca al azar en posición legal. Cubre ~45 objetivos (quién coloca, orden alterno, distancias a bordes/obstáculos/fichas/estación). Fire Lanes: el primer jugador puede mover cada ficha a distancia 1–2. Sensor Net: el propietario elige la ficha y el rival la mueve (1–2 si es el primer jugador, 1–4 si es el segundo). Precision Strike: el dado a gastar es de IMPACTO (hit), no crítico, y lo decide el jugador. Pendiente: Hyperlane Raid/Blockade Run (bordes de 3'), set-aside de Hyperspace Assault antes del despliegue, Executor II/SD Assault.
- v189: Hyperspace Assault: el segundo jugador aparta nave y escuadrones ANTES del despliegue (no se despliegan). Hyperlane Raid: el segundo jugador elige a qué piezas asigna las 4 fichas. Verificado contra cartas: Executor II (AS rojo+azul+negro) y SD Assault (rojo+azul) correctos. Pendiente: Hyperlane Raid/Blockade Run usan los bordes de 3' como bordes de jugador (el motor sigue usando los de 6'); texto de Crew Shaken/Comm Noise no verificable (no hay carta de daño en el material).
- v190: reglas purrgil exactas (errata de Hyperspace Migration, Marked for Destruction, Abandoned Mining Facility) en js/obj6.js; Most Wanted: elección del segundo jugador humano tras el despliegue; extensiones de place6 (omove/opl/pgRound).
- v191: FAQ (prevalece sobre el libro): Power Failure se aplica una vez por carta; Damaged Controls también al solapar una nave y una vez por carta; no se puede desplegar a velocidad 0.
- v192: FAQ: un jugador con naves apartadas (set aside) no es derrotado aunque no tenga naves en juego.
- v193: FAQ: Thrust-Control Malfunction no afecta a maniobras extra (Engine Techs); nave de Raddus única sin activar → pasa; Hyperspace Assault: naves/escuadrones apartados cuentan destruidos al acabar o si no hay naves en juego.
- v194 (revisión profunda de dudas): (1) Hyperlane Raid y Blockade Run usan los bordes de 3' como bordes de jugador (RRG «Short Player Edges Setup»): mesa girada 90°, área de preparación = toda el área, zona de despliegue a 2 reglas de rango (609.6 mm), el segundo jugador coloca los 6 obstáculos a más de 2 reglas de ambos bordes; vista 2D/3D adaptada. (2) Most Wanted: naves objetivo elegidas tras desplegar (también la IA); el atacante humano elige el color del dado añadido o no añadirlo. (3) Comm Noise: el OPONENTE elige (reducir velocidad / nuevo comando en el dial superior / nada), texto verificado en la carta; Shield Failure «hasta 2 zonas». (4) Errata de mejoras revisada con las imágenes del RRG: costes y textos coinciden; ECM y Slicer Tools son «non-recur» con coste de preparación 1 ficha de Reparar; el coste de preparación lo decide el jugador (se turnan empezando por el primer jugador); Rapid Launch Bays según errata (sin «en su lugar»; el escuadrón colocado no se mueve); Admonition sin condición de velocidad.
- v195: **Campaña «Rebellion in the Rim»** del libro oficial (sustituye al modo propio). 2 flotas por bando (el libro permite que un jugador lleve dos), mapa de 30 localizaciones con áreas/fronteras, bases y presencia, fase de estrategia (iniciativa, asaltos, defensores, diplomáticos), condiciones Low Fuel/Morale/Supplies (texto real de las cartas), fase de batalla (objetivo según localización, ficha de aliado, destino), XP, cicatrices, veteranos, gestión (PC, bases nuevas, fichas estratégicas, recompensas, habilidades de comandante, refit, retirar flota), 3 actos con batalla decisiva (Conquest/Demonstration/Evacuation) y batalla climática. En batalla: cicatrices, condiciones, veteranos, retirada a hiperespacio, destino y fichas de comandante.
- v196: campaña RITR: Ion Technician y Ordnance Expert en batalla.
- v197: RITR en motor: Master Gunner/Coordinator/Navigator, Rockhopper, Fighter Group Leader; iconos extra (Additional Support, Command Staff, Command Bridge) en refit.
- v198: Ambush Gunner I-II (ataques no obstruidos a dist. 1-2 de obstáculo o nave amiga).
- v199: Concealment I-II (descartar ficha de defensa para cancelar un dado a dist. 1 de obstáculo).
- v200: Rapid Deployment (escuadrones a distancia 1-3 al desplegar).
- v201: Evacuation: 7 rondas, retirada del defensor (rondas 3-7) con fichas de victoria por valor de comando si escapa a dist. 1-2 del borde asaltante, fichas del asaltante al final por naves defensoras restantes.
- v202: Evacuation: despliegue del asaltante con casco trasero a distancia 3 de su borde.
- v203: ficha de destino también al defender (cambia 1 dado del ataque a una cara con icono; la IA lo usa cuando le compensa).
- v204: mejoras de la batalla decisiva final: Command Ship Upgrade (nave enorme / grandes, ficha de aliado +45) y Prototype Recovery (veteranos por tipo de escuadrón); la IA también las usa.
- v205: Infiltrator I-III (recolocar nave tras el despliegue) y token de espionaje (retirar 1 nave o 2 escuadrones y volver a desplegar) con la pantalla de despliegue; el token de espionaje vuelve a la pantalla de fichas.
- v206: revisión regla por regla de RITR: baja voluntaria, nombres únicos por equipo, bajas solo de naves, Concealment III, Master Engineer, elección Master Navigator, Coordinator III, Infiltrator III, insignia destruida, habilidades por flota, fin de ronda pivotal, banderas pivotales; 30 localizaciones verificadas contra el libro.
- v207: Prototype Recovery solo para el equipo que gana ese objetivo de campaña; Command Ship Upgrade con cartas de mejora retirables y reequipo en la nave nueva; Master Navigator III elige articulación; destino: dial adicional; Demonstration of Force: ficha de victoria por naves destruidas por escuadrones; Low Fuel/Low Morale aplicados en el despliegue manual y de la IA; la IA usa Infiltrator y espionaje; arreglo de dos cuelgues (PDIC con escuadrón atacante, redespliegue de IA antes de inicializar). Pruebas táctiles emuladas iPhone 14 Pro de las pantallas nuevas.
- v208: auditoría profunda: fuzz de partidas aleatorias (invariantes) detectó solapes de escuadrones en el despliegue automático; nudgeSq reescrito con búsqueda en espiral. Revisadas palabras clave de escuadrón (screen, snipe, counter, grit, escort, swarm, adept) contra el RRG sin discrepancias.
- v209: UI móvil: barra superior sin solapes, aviso de colocación anclado al tablero, naves ocultas antes del despliegue (antes aparecían en la esquina), fondo de mesa y texturas de obstáculos procedurales en caché (js/art.js), fichas de localización de campaña con etiquetas/chips táctiles.
- v210: arte real del mod en 2D: texturas de mesa (Hielo/Astillero/Escudo, botón 🗺 también en 2D) y de obstáculos; sprites cenitales de 65 naves y 105 escuadrones renderizados de los modelos 3D (assets/spr_pack.js, carga bajo demanda, 1,2 MB); fichas de escudo/casco legibles sobre el sprite.
- v211: vista 3D por defecto en partidas reales (se recuerda si la apagas), encuadre que muestra todo el tablero en móvil, la cámara se ajusta al abrir 3D; el botón de mesa funciona en 2D y 3D.
- v212: carta flotante de la unidad seleccionada (toca para ver nave, comandante y mejoras), mapa de campaña pentagonal con localizaciones pulsables (colocación de bases, asaltos y mapa del hub), háptica (vibración / conmutador iOS) en toques y combate, movimiento animado en 2D y animaciones de paneles.
- v213: estructura móvil robusta (pantalla fija, sin hueco ni rebote), avisos de colocación compactos, 3D: un dedo = desplazar (ya no gira sin querer), botón 🎥 con cámaras (mi lado / cenital / rasante / lado rival) y controles más pequeños en 2 columnas, selector de escuadrones aliados con cartas reales y pie fijo para terminar.
- v214: menú inicial rediseñado (pantalla de inicio, asistente flota→rival→mesa, miniaturas de naves, barra fija); el panel inferior ya no se reconstruye cada 900 ms (causaba el vaivén de su animación de entrada); solo se repinta si cambia su contenido.
- v215: auditoría de erratas (pp. 23–31) y FAQ (pp. 32–36) cotejadas con el motor; Evadir a alcance extremo cancela 2 dados (errata del Core Set). Aclarado: la opción de nave sin mejoras en Recruit Allies es correcta (hasta 45 pts).
- v216: Opening Salvo: los 2 dados del segundo jugador pueden ser de cualquier color (aclaración RRG). Ataques de objetivo (estación armada, cañón planetario) siguen simplificados: el daño no deja gastar fichas de defensa.
- v217: ataques de objetivo como ATAQUES REALES (js/objatk.js): estación armada (Independent Station, Base Defense: Armed Station) y cañón de iones (Planetary Ion Cannon, Base Defense: Ion Cannon). El defensor gasta fichas de defensa, los escudos absorben, las precisiones bloquean fichas (el dueño elige), el crítico azul del cañón agota 1 ficha (el defensor elige cuál; el estándar solo si la zona no tiene escudos), alcances con las bandas reales (cerca/medio/largo), obstrucción, objetivo y zona elegidos por el 2º jugador donde la carta lo permite. Base Defense: Ion Cannon ya no retira la ficha.
- v218: Cloak: el humano elige dónde mover (hasta distancia 1, aunque esté trabado) o no mover; la IA conserva el desplazamiento automático. Pruebas de escenario de Heavy/Grit/Intel/Rogue/Bomber/Scout/Cloak contra el RRG: correctas.
- v219: auditoría de reglas opcionales (RRG p.51): Rondas ilimitadas verificada (sin objetivos, obstáculos normales, iniciativa pasa cada ronda, fin sólo al destruir todas las naves de un bando). Juego en equipo no aplica (1 dispositivo, 2 bandos).
- v219/v220: auditoría UI móvil: mesa girada en vertical (botón ⟳), panel de altura fija con Seleccionado/Historial colapsables, avisos como hoja inferior, comandos en cuadrícula táctil, cabecera compacta, ResizeObserver.
- v221: constructor con barra de total/guardar fija, selección de objetivo con vista previa y confirmación, historial sin repetidos consecutivos.
- v222: móvil en horizontal con panel lateral; botón de terminar defensa fijo; aviso del rival de 2 líneas.
- v223: campaña: constructor con pie fijo y filas alineadas, nodos del mapa con zona táctil de ~44pt y más separados; números de daño flotantes más pequeños y legibles.
- v224: maniobra/comandos: botones principales fijos (Ejecutar maniobra, Confirmar comandos), panel más alto durante la maniobra, giro automático de la mesa según orientación del dispositivo.

- v225: tutorial interactivo (menú → «Tutorial»): ronda real guiada de 18 pasos (comandos, activación, ataque, defensa, maniobra, escuadrones, estado) y glosario de acciones («Acciones») con buscador.
- v226: tutorial probado de extremo a extremo; banner compacto y plegable (toca el título), pasos que saltan a escuadrones/estado según la fase, fondo del menú corregido (404).
- v227: «Confirmar mis acciones» (menú, desactivado por defecto; resumen Confirmar/Cancelar/Reglas); botón ❓ de reglas contextuales (según la acción/fase) y lector del reglamento RRG 1.5.0 con buscador; doble toque en cartas = zoom; varias partidas guardadas (ranuras); acciones sin decisión automáticas (menú, activado); partida en directo por WebRTC con código manual (sin servidor de partida); horizontal: mapa a pantalla completa con panel de acciones desplegable.
- v228 (3.ª auditoría, ver AUDITORIA_REGLAS.md): el FAQ se había leído con las columnas mezcladas; reextraído y revisado. Corregido: naves apartadas no impiden la derrota (FAQ), Counter es un ataque real (modificable, con defensa del atacante), Purrgil con maniobra extra usa la velocidad del dial.
- v229: 4.ª auditoría de reglas (RRG+FAQ): descarte de ficha de comando elegido por el jugador, deslizador de escuadrón solo se restablece en Fase de Estado, regla del escuadrón suelto en el despliegue, sin pasar con escuadrones sin activar. Ver AUDITORIA_REGLAS.md y AUDITORIA_INVENTARIO.md.
- v230: 5.ª auditoría (datos vs. cartas): corregidos dados de zona de Arquitens (laterales), MC80 (frontal), ISD-I (laterales), Onager TB/SD (frontal, laterales) y puntos de las Onager (96/110).
- v231: Consular Charger: ficha de defensa corregida (evade/redirect/contain). Verificados contra cartas: fichas de defensa, tablas de velocidad y armamento antiescuadrón de las 62 naves.
- (6.ª auditoría, sin cambios de código): escuadrones verificados contra cartas, 0 discrepancias.
- v232: comandante obligatorio, Onager con batería especial/ignición nativas (js/onager.js), arreglo de solapes en Hyperspace Assault, Assault de escuadrones (Saxon/Fenn/Kanan), Reactive Gunnery = Salvo.
- v233: contraste con bases de datos online (cartas Rebel/Imperio + BattleScribe Republic): oficiales Kyrsta Agate, Leia Organa, Darth Vader, Emperor Palpatine y General Draven con su texto y efecto reales (js/officers.js; antes llevaban el del comandante homónimo), Bail Organa (oficial), Admiral Montferrat se descarta al solapar, Task Force Antilles agotada impide gastar ingeniería, Nym elige la ficha, Biggs usa la distancia correcta.
- v234: Konstantine, Thrawn, Mon Mothma y Luminara verificados contra la carta del mod y el RRG y ya no son parciales. Thrawn: eliges 3 diales con repetición y el dial adicional igual al ya resuelto no puede resolverse dos veces; Mon Mothma: a medio alcance eliges entre relanzar (efecto normal) o cancelar 1 dado (vía alternativa, sin el dado extra por nave mayor); Luminara: distancia 1–5 medida desde el defensor también para escuadrones únicos, y «fichas no gastadas» se decide por ficha, no por tipo.

- v235: Moralo Eval implementado (fichas de objetivo movidas/retiradas). Contraste con el repo videege/flagship (texto original de mejoras y comandantes Separatistas/Republicanos): corregidos Plo Koon (dado de precisión), Yularen, Zak (escuadrones, sin Salvo), Wolffe (Assault por fichas), Ahsoka oficial (Snipe a 3 escuadrones). Sin cambios de aspecto.
- v236: Matchstick corregido (da Rogue a bombarderos a distancia 1 mientras no está trabado; antes daba Relay 3). Contrastados con Flagship los ases Separatistas y Republicanos: coinciden salvo Matchstick.
- v237: T-Series Tactical Droid corregido (Reparar/Navegar/Concentrar fuego como dial; antes Escuadrón en vez de Concentrar fuego). Stronghold coste 5 (carta y Flagship). Count Dooku verificado.
- v238: contraste de ases Rebeldes/Imperio con Flagship. Corregidos: IG-88 (ignora Escort y Counter enemigos; no estaba implementado), Malee Hurra (gasta 1 dado, 1 vez por activación, solo si está trabada por ≤1 escuadrón), Hera Syndulla (Ghost) (el jugador elige hasta 2 escuadrones). Revertido el cambio de Matchstick de la v236: la carta impresa del mod dice Relay 3 para bombarderos (Flagship traía otra versión).
- v239: carpeta tests/ con las pruebas ejecutables (Playwright) de reglas de ataque, daño, fichas de defensa, escuadrones y cartas corregidas.
- v240: corregido el daño al solapar naves (no se repartía si la velocidad reducida ya no solapaba). Prueba rt6 en tests/.
- v241: corregido purrgil sobre escuadrones; pruebas nuevas de obstáculos, naves enormes, constructor de flota y batalla de campaña en tests/.
- v242: campaña RITR contrastada con el libro: corregidas batallas decisivas (Conquest/Demo/Evac), bonificación +5 pts, rango de habilidades y unicidad de Baktoid; pruebas pv1, ri1, wf1.
- v243: iconos de recompensa de campaña por tipo de mejora (fuente: listado de RitR + Flagship), filtro de facción en las tiendas y erratas FAQ 5.1.1 de Demonstration of Force.
- v244: bonus de batalla climática en Demonstration of Force según Flagship + libro, Mon Cala confirmado, y pruebas de campaña con oráculo (cp_oracle, pv2).
- v245: IA REENTRENADA por autojuego. Parámetros aprendidos ampliados (45: 20 rasgos de maniobra, comandos, ataque, defensa, escuadrones) con estrategias evolutivas (tools/train2.js; 22 flotas, bandos alternados, semillas comunes). Medición (partidas IA vs IA, flotas y bandos aleatorios): media gana a la fácil 79%; la media nueva gana ~56% a la anterior (250 partidas). DIFÍCIL nueva: simulación Monte Carlo con el propio motor (clona la partida, prueba las 4 mejores maniobras × 3 simulaciones de 2 rondas con la IA media y elige la de mayor valor material): gana ~59% a la media (140 partidas; 64% con 6×5, más lenta). Probado también gradiente de política (REINFORCE, tools/pg.js): no mejoró, descartado. Corregido un cuelgue real: Luminara Unduli con escuadrones entre las fichas candidatas. Los pesos están en js/weights.js (tools/finalize.js).
- v246: AUDITOR DE AUTOJUEGO (tests/audit_sp.js): partidas IA contra IA con flotas/objetivos aleatorios y ~40 invariantes del RRG (escudos, casco, fichas, alcance/dados, activaciones, turnos, daño, puntuación, victoria, bloqueos). Bugs reales corregidos: decisiones de comandante/oficial que no cerraban la pregunta (Kyrsta Agate, Garm Bel Iblis, Tagge, Tarkin…) y congelaban la partida; Hyperwave Signal Boost (bloqueo y IA); Ignition de SPHA-T con dado negro fuera de alcance cercano; exceso de fichas de comando (Taskmaster Grint, Double Agent) ahora descarta según RRG; Bail Organa + Han Solo (turno incorrecto); Sa Nalaor + Reactive Gunnery (bucle); Surprise Attack / Fleet Ambush dejaban naves o escuadrones fuera del área o bajo una nave; Clone Gunners contra escuadrón (excepción); Luminara; UI con ataque inexistente.
- v247: auditor ampliado (ENG1, SQP1, DEF5, asPool), Strategic Adviser vs Bail Organa, Hondo Ohnaka, Ordnance Pods, solapes de Reserve Hangar Deck/Profundity/Invisible Hand; 0 violaciones en ~6000 partidas.
- v248: (1) IA: capa de decisiones aprendidas por autojuego (js/dpol.js + js/weights_dec.js; tools/train_dec.js y finalize_dec.js, ~16.000 partidas con exploración) que cubre todas las respuestas opcionales de la IA, el uso de Strategic Adviser / estación armada y la elección de objetivo; 4 rasgos nuevos de maniobra aprendidos por ES (objetivos, blanco valioso, pantalla de escuadrones, cebo/sacrificio). Ambos neutros frente a la versión anterior (48–49 % en 400 partidas, dentro del ruido), no peores. (2) Botón ⏪ repetir el turno rival a ×½/×1 (instantáneas exactas). (3) Botón 🎯 cámara guiada durante el turno de la IA (apagada/×½/×1; también en 3D). (4) Botón ↶ deshacer acciones propias con lista de puntos; el límite es la última tirada de azar. (5) 📚 visor de PDFs (RRG 1.5.0, Learn to Play, Rebellion in the Rim) con desplegable y buscador (OCR en los dos escaneados). Fix: Strategic Adviser con Bail Organa pendiente.
- v249: Oráculo independiente del núcleo de Armada (`tests/oracle_ref.js`, enganchado a `tests/audit_sp.js`): reimplementación aparte (números complejos para el movimiento, recorte Sutherland–Hodgman de arcos, distancia vértice→arista, solapamiento por área, enfrentamiento de escuadrones con LdV, composición de dados) que se compara con el motor en cada maniobra, medición de ataque y comprobación de enfrentamiento durante el autojuego. Corrige un fallo real de `segSegDist` (js/geom.js): aristas casi colineales daban distancia 0 en lugar de 5,3 mm.
- v250: Pulido (`js/polish.js`): sonido sintetizado (láser, impacto, explosión, dados, comandos, victoria/derrota), háptica configurable, animación de dados, barra «qué hago ahora», cámara en tus ataques, ajustes (⚙: sonido, volumen, animaciones, calidad gráfica, daltonismo, botones grandes, mano izquierda), estadísticas y 8 logros, «Sorpréndeme» al elegir flota. Pruebas: `tests/pol1.js`.
- v251: modo offline — sw.js precachea el núcleo al instalar; botón «Jugar sin conexión» descarga cartas/3D/PDFs (77 MB); píldora «Sin conexión»; probado con servidor apagado (tests/off1.js).
- v252: dificultad «difícil» al máximo: K=6 candidatas × M=5 simulaciones (≈68 % vs media).
- v253: segundo oráculo independiente (tests/oracle_atk.js): daño, fichas de defensa y críticos; modos NOUPG/NOCMD en audit_sp.
- v257: G7-X Grav Well y Grav Shift Reroute colocan la ficha ANTES de desplegar (según el texto de la carta); revisión OCR de 109 cartas.
- v256: unicidad de tipo en cursiva completa también para Slave I (Boba Fett/Hondo); revisadas Raddus, BCC, Slicer Tools, Rhymer.
- v255: auditoría frase a frase del RRG (165 pruebas dirigidas); corregidos Gunnery Team, dado antiescuadrón a alcance largo, campo de polvo y puntuación de nave enorme con comandante.
- v254: prueba dirigida de Evadir (alcance extremo y clase mayor) y atribución por carta de 415 cartas con el oráculo de ataque.
