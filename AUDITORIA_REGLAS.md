# 7.ª pasada (arreglo de los puntos abiertos) — v232

Corregido:
- **Comandante obligatorio** (RRG: exactamente una nave insignia): el constructor ya no deja guardar una flota sin comandante; si una flota (prediseñada o guardada antes) no lo trae, se le asigna el comandante implementado más barato de su facción.
- **Onager: batería especial e Ignición [cercano] nativas** (js/onager.js): arco especial (franja central de proa), ficha de objetivo colocada al final de la activación a alcance cercano, primer ataque obligatorio de ignición al inicio del paso de ataque, dados de la batería especial según el alcance ficha→defensor, la ficha se retira tras el ataque o al terminar el paso de ataque. Probado (b: on1.js). Limitación: el dibujo de la ficha en el tablero es solo textual (log) y la anchura del arco especial está medida a ojo sobre la carta.
- **Hyperspace Assault**: los escuadrones apartados ya no se solapan al volver (se amplía el radio hasta el primer hueco libre) y los escuadrones solapados por la nave que salta se recolocan en el hueco libre más cercano.
- **Assault (palabra clave de escuadrón)**: el RRG usa un dado con icono de impacto; había una variante errónea con crítico. Gar Saxon y Fenn Rau no tenían la palabra clave (añadida); Kanan Jarrus quedaba con valor 2 (unificado).
- **Reactive Gunnery**: la carta resuelve el efecto de SALVO (no Evadir); Evadir es el de Sa Nalaor. Corregido (una vez por ataque, no contra ataques de salvo).
- **Consular Charger**: ficha de defensa contención en lugar de salvo (5.ª pasada).

Contrastado con las cartas (OCR + lectura): palabras clave de los 105 escuadrones (3 omisiones corregidas) y texto/coste de las 71 mejoras y 38 comandantes con imagen: solo Reactive Gunnery difería. Las ~145 mejoras sin imagen en el mod solo se pueden contrastar con la fe de erratas (costes ya verificados).

**Exactitud estimada: ~96 %.** Restan: habilidades propias (texto) de ases y de mejoras sin imagen sin contraste directo, 4 comandantes marcados parciales (Konstantine, Thrawn, Mon Mothma, Luminara), Maniobra (lado de la herramienta), "toward" de obstáculos, orden de efectos simultáneos.

---
# 6.ª pasada (escuadrones vs. cartas) — v231

Los 105 escuadrones (genéricos y ases) contrastados con su carta: velocidad, casco, armamento antiescuadrón, armamento antinave y puntos coinciden en todos (0 errores). Con esto, naves + escuadrones quedan verificados al 100 % en cifras de carta (salvo la batería especial nativa de las Onager). Pendiente: texto de palabras clave/habilidades de escuadrones y ~250 mejoras/comandantes (solo muestreo), y el caso raro de solape de escuadrones apartados en Hyperspace Assault sin hueco libre.

**Exactitud estimada: ~95 %** (reglas ~93-94 %; datos de cartas de naves y escuadrones ~100 % de lo cifrado).

---
# 5.ª pasada (datos vs. cartas) — v230

Se compararon casco, mando, escuadrón, ingeniería, puntos y escudos de las 62 naves contra la imagen de cada carta: todo coincide salvo los puntos de las dos Onager (corregidos 116→96 y 120→110). Dados por zona corregidos: Arquitens laterales (3 rojos), MC80 frontal (3r+4a), ISD-I laterales (2r+2n), Onager TB frontal (1r 2a 1n) y SD frontal/laterales. Regresión: 42 partidas fuzz, 0 violaciones, 0 errores de página.

Verificado también: fichas de defensa (1 error: Consular Charger tenía salvo en vez de contención, corregido), tablas de velocidad y armamento antiescuadrón de las 62 naves (sin errores). Pendiente de verificar visualmente: escuadrones y ~250 textos de mejoras. Batería especial nativa de las Onager no implementada (solo vía mejoras).

**Exactitud estimada: ~94 %** (reglas ~93 %, datos de naves ~99 % verificados; el resto aún sin contrastar).

---
# Auditoría de reglas (4.ª pasada) — RRG 1.5.0 + FAQ

Método: relectura completa del glosario (pp. 3–22), FAQ (pp. 32–36) y Quick Reference contra el motor; 152 reglas inventariadas (`AUDITORIA_INVENTARIO.md`), pruebas ejecutables nuevas para cada discrepancia sospechosa y regresión (120 partidas IA vs IA con invariantes, 0 violaciones; tutorial de extremo a extremo).

## Errores encontrados y corregidos (4)
1. **Fichas de comando de más** — al superar el valor de comando, el motor descartaba una automáticamente. RRG: «must immediately discard one» → la elige el jugador (puede ser la nueva). Ahora pregunta al humano (la IA conserva su criterio); también al ganar fichas por cartas (Tantive IV, veteranos…).
2. **Escuadrón activado con el comando Escuadrón en la Fase de Naves** podía activarse otra vez en la Fase de Escuadrones (el deslizador se reiniciaba al empezar esa fase). Ahora se restablece solo en la Fase de Estado.
3. **Despliegue: «si solo te queda un escuadrón cuando debes colocar dos, no puedes colocarlo hasta haber colocado todas tus naves»** estaba desactivado en el código. Activado.
4. **Fase de Escuadrones: pasar con escuadrones sin activar** estaba permitido (botón «Pasar»). El RRG solo permite pasar si no quedan; un escuadrón puede activarse y no hacer nada. El botón se oculta y el motor lo rechaza.

## Aviso añadido
- El constructor avisa de que el RRG exige un comandante (una flota debe tener una nave insignia). Se mantiene el modo rápido sin comandante, pero ya no es silencioso.

## Estimación de exactitud
Sobre 152 reglas auditadas (3 no aplicables por ser físicas): 83 con prueba ejecutable, 60 por lectura de código, 8 parciales, 1 desviación.
- Conformes verificadas: 143/149 → **94 %**.
- Ponderado (parcial = 0,5; lectura de código = 0,9): **≈ 93 %**.
Es una autoevaluación sobre mi propio inventario, no una certificación independiente.

## Lo que impide llegar al 100 %
- Comandante opcional (desviación deliberada de modo rápido).
- Herramienta de maniobra: se modela por la línea central (no distingue el lado de colocación; las naves enormes no marcan «curso ilegal» por solape con la herramienta).
- Ignition/armamento especial solo mediante mejoras (SPHA-T, Orbital Bombardment…), no como mecánica genérica de nave.
- Movimiento de obstáculos «hacia» con distancia mínima: aproximado.
- Orden de efectos simultáneos del mismo jugador y coste de preparar cartas sin recurrencia por turnos: parciales.
- Medición de «nave más cercana» al solapar varias: por distancia entre centros.
- Textos de ~250 mejoras/comandantes: verificados en pasadas 1–3, no repasados carta a carta aquí (no se cuantifican).
- Torneo: piezas apartadas se destruyen al final de la ronda (aquí: fin inmediato, regla del glosario).

---

# Auditoría de reglas (3.ª pasada) — RRG 1.5.0 + FAQ

Fuentes: Rules Reference 1.5.0 (glosario, erratas pp. 23–31, FAQ pp. 32–36, FAQ de campaña) y Learn to Play.
Método: lectura del motor (`js/rules.js`, `audit2.js`, `upg4.js`) contra el texto del RRG, pruebas ejecutables en navegador (escenarios con fichas reales) y *fuzz* de partidas IA vs IA (60+ partidas, todas las flotas, 0 violaciones de invariantes).

## Hallazgo importante sobre el método
El texto del PDF se había extraído en bruto y las **dos columnas del FAQ salían mezcladas** (respuestas separadas de sus preguntas). Algunas decisiones de pasadas anteriores se tomaron con pares pregunta/respuesta mal emparejados. Esta pasada reextrae el FAQ por columnas y lo revisa entero (pp. 32–36 + FAQ de campaña/RITR).

## Errores encontrados y corregidos
1. **Naves apartadas (set aside) y derrota** — FAQ: «¿Está derrotado un jugador sin naves en juego pero con naves apartadas? **Sí**; todas sus naves/escuadrones apartados se consideran destruidos» (+ glosario: la partida termina inmediatamente). El motor hacía lo contrario (v192). Ahora la partida termina y las piezas apartadas puntúan como destruidas para el rival.
2. **Counter X** — RRG: es un *ataque* (se puede modificar con swarm, Howlrunner…, el atacante puede gastar fichas de defensa/dodge, se aplican reducciones de daño) y se resuelve aunque el escuadrón con counter sea destruido. El motor lo resolvía como una tirada fija sin modificaciones. Ahora es un ataque real (misma tubería que cualquier ataque de escuadrón; Shara Bey conserva sus críticos como daño).
3. **Purrgil + maniobra extra (Engine Techs / Quantum Storm)** — FAQ: el daño es igual a la velocidad actual del dial de velocidad, no a la de la maniobra extra.

## Comprobado y conforme (con prueba ejecutable o lectura de código)
- Fichas de defensa: Evadir (largo cancela; medio/cerca relanza; extremo +1; nave mayor +1 dado y descarta la ficha), Parar (mitad hacia arriba), Redirigir, Contener (sin crítico estándar), Dispersar, Salva; velocidad 0 no gasta; una de cada tipo por ataque; agotada gastada = descartada; gastar sin efecto permitido.
- Daño y críticos: escudos primero, primera carta boca arriba solo si hay ✹ y se agotan los escudos; escuadrón vs nave solo ✸ (bomber suma ✹ y puede resolver crítico).
- Fichas de pase: reglas del glosario (1.º/2.º jugador, no consecutivas, diferencia −1 si el 1.º tiene menos naves).
- Fin de partida: 6 rondas, empate gana el segundo jugador, destrucción simultánea de las últimas naves.
- Movimiento: se coloca en la posición final (ignora lo no solapado), tocar no es solapar, fuera del área solo cuenta la posición final, solape de naves reduce velocidad, estación tras el daño, obstáculos (3 asteroides, 2 escombros, 1 estación), despliegue a velocidad ≥ 1.
- Escuadrones: trabado/grit/heavy, snipe, escort, ataque a escuadrón a distancia 1 aunque no esté «trabado», colocación al solaparse, relay, sin obligación de mover/atacar.
- Comandos: un solo dial y/o una ficha por comando, una resolución por ronda, dial→ficha solo al revelar.
- FAQ de campaña revisado: seguimiento de la condición de la flota, refit, escuadrones ≤ 1/3 (redondeado arriba), asaltante = primer jugador.

## Limitaciones conocidas
- El FAQ dice que en torneos las piezas apartadas se destruyen al final de la ronda; aquí se aplica la regla del glosario (fin inmediato).
- Los textos de ~250 mejoras/comandantes se verificaron en pasadas anteriores (v95, v155, v161, v182, v215); esta pasada no repite carta por carta.

## 8.ª pasada (v233) — contraste online de textos
- Fuentes: base de datos de cartas Rebel/Imperio (todas las mejoras y 51 ases) y catálogo BattleScribe de la República (10 ases). Se compararon ~158 mejoras sin imagen y los ases; las diferencias de coste se explican por la fe de erratas.
- Corregido: cuatro oficiales tenían el texto/efecto del comandante homónimo (Kyrsta Agate, Leia Organa, Darth Vader, Emperor Palpatine); faltaban General Draven y Bail Organa como oficiales; Montferrat y Task Force Antilles sin su cláusula final; Nym (el jugador elige la ficha); Biggs (distancia 1 respecto a Biggs).
- No verificable/pendiente: textos de mejoras y ases de la Separatista (sin fuente accesible); Moralo Eval (habilidad ligada a fichas de objetivo) no implementada.

## 9.ª pasada (v234) — comandantes marcados como parciales
- Konstantine: coincide con la carta del mod y el RRG (≥2 naves no flotilla, 1 mediana o mayor; descartar ficha de Navegar o ±1 velocidad). Sin cambios.
- Thrawn: 3 diales con repetición permitida; el dial adicional del mismo tipo que el ya resuelto no puede resolverse de nuevo (RRG).
- Mon Mothma: Evadir a medio alcance es una vía alternativa elegida por el jugador (cancelar 1 dado en vez del efecto normal; no se aplica el dado extra por nave mayor); a alcance cercano suma 1 dado de relanzamiento.
- Luminara: la distancia 1–5 se mide desde el defensor (nave o escuadrón único); «ficha que no gastó» se decide por ficha.

## 10.ª pasada (v235)
- Fuente obtenida: github.com/videege/flagship (textos y puntos de todas las facciones). Mejoras y comandantes Separatistas contrastados: coinciden. Republicanos: corregidos Plo Koon, Yularen, Zak, Wolffe, Ahsoka (oficial).
- Moralo Eval implementado (js/moralo.js).
- Pendiente: contraste de ases/escuadrones Separatistas y Republicanos, T-Series, Count Dooku, coste de Stronghold (3 motor / 5 carta).
- Pruebas: regresión b1/b3/b6/on1/of1–of7/mo1 y fuzz de 30 partidas sin errores de página; of3 (Draven) lanza una excepción de la propia prueba, no de la página. Los cambios v235 de Wolffe/Ahsoka/Zak no tienen prueba de comportamiento dedicada.
- v236: ases/escuadrones Separatistas y Republicanos contrastados con videege/flagship (texto y puntos): coinciden, salvo Matchstick (corregido). Wat Tambor sin texto en la fuente. Sigue pendiente T-Series, Count Dooku, Stronghold.
- v237: T-Series (icono Concentrar fuego en la carta; botón "T-Series: ficha como dial"), Stronghold 5 pts, Count Dooku conforme. Contraste con Flagship completado para Separatistas y Republicanos. Prueba ts1.
- v237: prueba ah1 (Ahsoka oficial): Snipe 3 a escuadrón no único activado por comando, se limpia al terminar, único no lo recibe. Wolffe/Zak siguen sin prueba dedicada.
- v237: prueba wz1: Zak (ataque a escuadrón OK, rechaza Salvo y zona frontal), Wolffe (pregunta, agota la carta, 3 escuadrones sin Adept ganan Assault). Con ah1 quedan probados los cambios de la v235.

## 11.ª pasada (v238)
- Ases Rebeldes/Imperio contrastados con videege/flagship. Hallazgos: IG-88 sin implementar (arreglado), Malee incompleta (arreglada), Hera Ghost sin elección (arreglada).
- AVISO de fuente: Flagship puede traer versiones distintas de las cartas impresas del mod (Matchstick: Flagship=Rogue 14 pts; carta del mod v2.1=Relay 3, 16 pts). Donde existe imagen de carta en el mod, manda la imagen. Plo Koon y Yularen verificados con imagen. Zak, Wolffe y Ahsoka (oficial) NO tienen imagen en el mod: se basan solo en el texto de Flagship.
- No se ha hecho un repaso completo del RRG regla por regla ni una batería exhaustiva de interacciones; solo las pruebas listadas (b1/b3/b6/on1/of1–7/mo1/ts1/wz1/ah1/ml1) y fuzz (40 partidas sin errores de página).

## 12.ª pasada (v239) — pruebas ejecutables nuevas (carpeta `tests/`)
Convertidas de «lectura de código» a prueba ejecutable (todas pasan):
- Línea de visión: no puede atravesar otra zona del defensor; campo de polvo la bloquea; zonas laterales desde el frente.
- Obstrucción: asteroide obstruye; sin obstáculo no obstruye; obstruida quita 1 dado.
- Alcance: fuera de rango extremo no hay objetivo; cada zona ataca una sola vez.
- Daño: escudos primero; crítico → primera carta boca arriba; sin crítico → boca abajo; destrucción al llenar el casco.
- Fichas de defensa: Parar (mitad hacia arriba), Dispersar, Contener (sin crítico estándar), Redirigir (escudos adyacentes), agotada→descartada, una por tipo, precisión bloquea ficha, velocidad 0 sin fichas.
- Escuadrones: trabado no mueve, Heavy no traba, trabado solo ataca escuadrones, Escort, Counter (N dados azules), solo impactos contra escuadrón.
- Cartas: T-Series, Zak, Wolffe, Ahsoka, Malee, Moralo.
Siguen siendo parciales (ver inventario): lado de la herramienta de maniobra, movimiento de obstáculos «hacia», orden de efectos simultáneos del mismo jugador. Las reglas de campaña y construcción de flota siguen verificadas por lectura de código, no por prueba.
No se puede demostrar el 100 %: cobertura = reglas con prueba + lectura, no una prueba formal.
- v240: **fallo real corregido** (solapar naves): si la nave reducía velocidad hasta una posición sin solape, no se repartía la carta de daño. RRG: «Then deal one facedown damage card to the ship that moved and the closest ship that it overlapped». Ahora se reparte siempre. Pruebas rt6: asteroides (carta boca arriba), escombros (2 de daño), solape de nave, salir del tablero, escuadrón solapado recolocado, velocidad no permitida.

## 13.ª pasada (v241) — obstáculos, naves enormes, constructor y campaña
- **Fallo real corregido:** un escuadrón que solapa un purrgil no sufría daño (RRG: «When a squadron overlaps a purrgil, that squadron suffers one damage»). Ahora sufre 1.
- Pruebas nuevas (tests/): rt7 obstáculos (purrgil nave = velocidad, exogorth 1, estación descarta carta / escuadrón +1 casco, asteroides no afectan a escuadrones, polvo obstruye a escuadrones, varios obstáculos); rt9 naves enormes (6 zonas, 3 ataques, mitad de puntos al tullirse, debe tocar el borde al desplegar, puntuación de naves y escuadrones destruidos); bld1 constructor de flota por UI (comandante obligatorio, límite de puntos, 1/3 en escuadrones, nombres únicos, Han+Lando, únicos con fichas por 100 pts, único no duplicable, solo flotillas, reinicio al cambiar de facción); camp1 capa de batalla de campaña (cicatrices de nave y escuadrón, veteranos, partida completa hasta el final).
- Sin prueba: capa estratégica de la campaña (fases Estrategia/Gestión, bases, presencia, compras, actos), porque exige jugar la UI entera; solo se comprobó que la pantalla inicial carga sin errores. Una Modificación/un título por nave y copias de mejora siguen verificadas por lectura de código.

## 14.ª pasada (v241, pruebas adicionales)
- **Constructor (bld2):** una nave no ofrece una segunda Modificación tras equipar una; no permite dos copias de la misma carta en una nave pero sí en otra; una sola ranura de título por nave.
- **Campaña estratégica (camp3):** jugador automático que recorre la interfaz real (construir task force con «Auto», colocar bases, estrategia/diplomacia, batallas, gestión: recompensas, XP, refit, bases, fichas; batalla decisiva y fin). Resultado: 5 campañas completas terminadas (victorias y derrotas, 2 y 3 actos) sin errores de página ni valores inválidos (PC NaN, bases > máximo). Limitación: el jugador automático elige al azar; no comprueba que cada recompensa, coste o condición coincida con el libro de la campaña, solo que el flujo no se rompe y termina. Las reglas de cada baza (p. ej. costes de compra, efectos de cada ubicación) siguen verificadas por lectura del libro, no por prueba.

## 15.ª pasada (v242) — campaña RITR contrastada con el libro, Baktoid y Wolffe
Comparado el motor con el texto y las imágenes del libro (pp. 11-33): iniciativa, declaración de asaltos, condiciones (Low Fuel/Morale/Supplies y excepciones de frontera), reserva de objetivos, XP, cicatrices, veteranos, puntos de campaña, fichas estratégicas, recompensas, refit, retirada, comprobación de acto y las tres batallas decisivas. **Coinciden:** los 30 valores numéricos de localización (recompensas x/y, bonus, efectos, objetivos), los costes y tiers de las 27 habilidades de comandante, el tope de tiers (4), el límite de bases (2·jugadores+1), eliminación de bases y reubicación.
- **Fallos reales corregidos:**
  1. Conquest, el defensor gana: la ficha se elegía al azar y con un bug (si salía «astilleros» recibía el valor de «astronautas expertos»). Ahora el jugador elige entre astronautas expertos o astilleros.
  2. Demonstration of Force: el jugador no elegía las (hasta 2) localizaciones donde colocar presencia, y faltaban las recompensas de ambos bandos (libro p.27). Implementado: el ganador asaltante elige sus localizaciones; cada flota elige un icono de recompensa de esas localizaciones (o de sus localizaciones amigas del área si gana el defensor), con cartas únicas permitidas.
  3. Evacuation, el defensor gana: el jugador no elegía la nueva localización de la base ni recibía «1 ficha estratégica de la nueva localización». Implementado.
  4. Bonificación por flota menor (p.21): faltaba la alternativa «+5 pts por cada 25 pts de diferencia en una recompensa elegida» (solo existía «otra elección»). Implementada y probada (ri1).
  5. Habilidades: ya no se puede comprar un rango inferior de una línea que se tiene en rango superior (p.28).
  6. **Baktoid Prototypes (Hyena)** es única (lleva • en la carta del mod); el motor la trataba como no única. Corregido.
- **Wolffe:** probado (wf1) — concede ASSAULT a escuadrones sin Adept (máx. 3), no a los Adept; solo permite gastar dado de impacto (o precisión si el escuadrón ya tenía ASSAULT impreso); el dado se descarta y el defensor recibe la ficha de asalto.
- Pruebas nuevas en tests/: pv1 (batallas decisivas, 8 combinaciones), ri1 (rango de habilidades y bono +5), wf1 (Wolffe). camp3: 3 campañas completas más (seeds 11, 21, 22), sin errores.
- **Sigue sin verificar:** (a) el tipo de icono de cada recompensa de mejora (oficial, ordnance, etc.): los iconos del escaneo son demasiado pequeños para leerlos con fiabilidad y el motor permite «cualquier mejora»; (b) la bonificación de la batalla climática en Demonstration (el libro dice «bonus de la localización de la batalla decisiva» y esa batalla no tiene localización; se usa 2); (c) las cartas de campaña/objetivos de campaña en batalla se comprobaron en pasadas anteriores, no en esta.

## 16.ª pasada (v243) — iconos de recompensa y erratas de campaña (fuentes externas)
- **Iconos de recompensa de mejoras (antes «cualquier mejora»):** ahora cada icono limita el tipo de carta (p.21: «purchase cards of the specified type»). Fuente: listado completo por localización de la campaña «RitR 4: Picking Planets» (cannotgetyourshipout.blogspot.com, con índice por tipo) contrastado con la base de Flagship (campaignLocationFactory.ts). Coinciden en todo salvo **Mon Cala #1**: el blog dice retrofit defensivo (en lista e índice), Flagship ofensivo → se usa el blog; es la única asignación con una fuente en contra. Los valores x/y y bonus siguen siendo los del escaneo del libro (Flagship difiere en algunos bonus: Kessel, Dathomir, Endor, Mandalore; manda el libro). Las cartas «Equipo de armas / retrofit ofensivo» valen para ambos iconos. El emparejamiento por imagen de los iconos se descartó: no es fiable.
- **Fallo real corregido:** las tiendas de recompensa no filtraban por facción (un rebelde podía comprar cartas imperiales). Ahora sí.
- **Fe de erratas oficial (FAQ 5.1.1, p.27) aplicada:** en Demonstration of Force, si un bando no tiene localización amiga en el área, cada jugador elige recompensa de cualquier base amiga.
- Confirmado por foros oficiales/comunidad: las batallas decisivas no dan recompensas «normales» (solo las que indica el objetivo), coherente con el motor.
- **Sin fuente encontrada:** bonus de la batalla climática cuando la decisiva es Demonstration of Force (el libro dice «bonus de victoria de la batalla decisiva elegida», que ahí no existe). Se mantiene +2. Ni la wiki, ni la FAQ 5.1.1 ni los foros lo aclaran.
- Prueba nueva: tests/ri2.js (6 iconos: el tipo y la facción de la lista de compra). camp3 seeds 31 y 32 completas, pv1 8/8, sin errores.

## 17.ª pasada (v244) — suposiciones de campaña resueltas y pruebas con oráculo
- **Mon Cala #1 = retrofit defensivo:** ahora con dos fuentes a favor. (1) Blog RitR 4: lista e índice por tipo. (2) Comparación visual ampliada del icono del libro: tiene la forma rectangular de los retrofits defensivos (Sullust #1, Ord Mantell #2) y no el patrón de los ofensivos (Ord Mantell #1, Dagobah, Tatooine, Montross #2). Solo Flagship dice «ofensivo», y Flagship también se equivoca en otros datos de localización (bonus de Kessel, Dathomir, Endor y Mandalore frente al escaneo del libro).
- **Bonus de la batalla climática (antes «+2», suposición):** el libro dice «bonus de victoria de la batalla decisiva elegida, gane el asaltante o el defensor». Flagship (campaign/pivotal-battle-phase) suma ese bonus una segunda vez al ganador. Conquest y Evacuation: bonus de su localización (como antes). **Demonstration of Force**, que no tiene localización: se usa la suma de los bonus de las localizaciones donde el asaltante coloca presencia si gana (idéntico a Flagship) y, si gana el defensor, la suma de las dos localizaciones elegibles de mayor bonus del área (lo que estaba en juego). Este último caso es criterio mío: ni el libro, ni la FAQ 5.1.1, ni Flagship (da 0) ni los foros lo definen.
- **Pruebas de campaña con ORÁCULO (ya no solo aleatorias):** tests/cp_oracle.js reimplementa de forma independiente las reglas del libro y compara con el motor en ~3.400 comprobaciones aleatorias con semilla: condiciones Low Fuel/Morale/Supplies (con Independent Raider y Ready Defender), objetivos asaltables, iniciativa, efectos de batalla (PC, PC del acto, mapa), fichas estratégicas, XP, cicatrices, refit (cicatrices y retiradas por base, Low Supplies, Repair Expert), control de áreas, fin de acto y compra de habilidades (costes, tiers, rangos, sustituciones). tests/pv2.js hace lo mismo con las batallas decisivas (PC y mapa, con y sin climática, ~340 escenarios). Resultado: sin diferencias.
- **Se comprobó que el oráculo detecta errores:** se introdujeron a propósito 6 fallos (divisor de XP, PC de base destruida, condición Low Supplies, umbral de acto, cicatrices con Low Supplies, bonus climático) y las pruebas los detectaron todos; restaurado el código, vuelven a pasar.
- Siguen fuera del oráculo (se comprueban con ri1/ri2/camp3): flujo de compra de recompensas con bonificación por flota menor, y la elección de la IA, que no es una regla.

## 18.ª pasada — IA (v245)
- Torneo IA vs IA (80 partidas/enfrentamiento, flotas y bandos aleatorios): media vs fácil 79%, difícil vs fácil 81%, difícil vs media ~59% (140 partidas, Monte Carlo 4×3). Límite honesto: las diferencias entre IAs bien entrenadas son pequeñas porque el resultado depende mucho de dados y emparejamiento; el nivel difícil gana por mirar hacia delante con el motor real, no por trampas.
- Bug encontrado por el autojuego: Luminara Unduli (aces.js) fallaba si entre las fichas agotadas candidatas había un escuadrón.

## 19.ª pasada — auditoría por autojuego (v246)
Método: `node tests/audit_sp.js <partidas> <semilla> [nivel1 nivel2] [informe.json]` juega partidas completas IA contra IA (fácil/medio/difícil) con flotas legales aleatorias de 200/300/400 pts, objetivos aleatorios y modo ancho, y tras cada paso comprueba invariantes derivados del RRG 1.5.0 (SH/HUL/SPD/TOK/DIAL/DEFN/AREA/SQH/RND/OVL, ALC/ARM/ATK/DMG/ACT/MOV/SQM/DEF por evento, SCO/WIN/DEAD/EXC al final). Cada violación se registra con regla, semilla y asociación con cartas; se triaron una a una (carta con texto que lo permite → excepción documentada en el auditor; si no → bug del motor corregido). Tandas limpias: >10 000 partidas fácil/medio y decenas en difícil sin violaciones restantes. No prueba que el 100 % sea exacto: solo cubre lo que las partidas aleatorias alcanzan (el informe imprime cobertura de cartas).

## 20.ª pasada — auditoría por autojuego, frase a frase (v247)
Nuevos invariantes derivados del RRG: ENG1 (escuadrón trabado no se mueve, salvo heavy/Grit/Instigator), SQP1 (en la Fase de Escuadrones mueve o ataca, no ambos), DEF5 (Brace/Scatter; Thermal Shields exento), dados por banda de alcance también contra escuadrones.
Bugs reales corregidos: Strategic Adviser con Bail Organa pendiente bloqueaba la partida (ahora no disponible hasta que la nave de Bail active); reserva de dados por alcance (asPool) en ataques nave→escuadrón y salvo; Hondo Ohnaka reescrito; Ordnance Pods solo a alcance cercano; Reserve Hangar Deck / Profundity / Invisible Hand respetan solapes; Surprise Attack dentro del área.
Resultados: 2500 partidas fácil/medio (sem. 51), 2500 medio/medio (52), 300 (61), 1500 fácil/fácil (72) y 40 difícil/medio (71): 0 violaciones tras las correcciones. 13 pruebas de navegador sin fallos. tests/cov_report.js lista cartas nunca equipadas o sin rastro. Límite honesto: no puede demostrarse el 100 %; quedan fuera Mon Cala, bonificación climática de Demo y textos de Zak/Wolffe/Ahsoka (necesitan fotos).

## v248 — IA por autoaprendizaje en todas las decisiones y herramientas de juego
- Decisiones opcionales: `A.dpPick/dpYes/dpAnswer/dpObjective` (js/dpol.js). Puntuación = prior de la heurística + valor aprendido (DECSET) + ruido por nivel. Tipos cubiertos: 19 tipos de decisión con valores aprendidos (resto, con prior). Movimiento/ataque/dial/defensa/escuadrones: pesos ES (weights.js, ahora 24 rasgos, incl. objetivos, blanco valioso, pantalla de escuadrones y cebo).
- Validación honesta: 400 partidas medio vs medio por comparación: DECSET (escala 2) 48,8 %, rasgos nuevos 49,3 % frente a la versión anterior: sin mejora medible ni empeoramiento; con escala 6 empeoraba (46 %), por eso se atenuó. Límite: aprender «sacrificar» o «forzar al rival» como acciones propias no existe aún como acción separada del motor; se expresa solo a través del rasgo de cebo y las decisiones de cartas.
- Auditoría de reglas tras los cambios: 400 partidas fácil/medio y 400 medio/difícil, 0 violaciones; 14 pruebas de navegador sin fallos (nueva tests/rpl1.js: deshacer, bloqueo por azar, repetición, cámara).

## 21.ª pasada — oráculo independiente (v249)
Se escribió `tests/oracle_ref.js` como segunda implementación de la geometría y las mediciones del RRG (Ship Movement, Overlapping, Measuring Range, Arcs, Obstructed, Engagement, Dice) sin usar `G.*` del motor, y se engancha al autojuego: compara posición final de cada maniobra (±0,01 mm), regla de solapamiento (mayor velocidad sin solape), distancia/banda/arco de cada medición, obstrucción nítida y conjunto de escuadrones enfrentados.
- Sensibilidad comprobada: alterar un 3 % la guiñada del motor dispara ORA-MOV.
- Hallazgo real corregido: `segSegDist` daba falsos cruces con aristas casi colineales (distancia 0 en vez de 5,3 mm).
- Falsos positivos del oráculo descartados y documentados: nave solapada destruida antes de un movimiento forzado (Rift Ambush), estaciones que no obstruyen (hook del objetivo), el polvo sí obstruye el enfrentamiento, roces <0,5 mm².
- Resultado: 600 partidas fácil/medio → ~19.400 maniobras, ~1,8 millones de mediciones y ~14.300 comprobaciones de enfrentamiento sin discrepancias.
- Límite: constantes (SEG, CLICK, RANGE, tamaños de base) compartidas con el motor, y ambas implementaciones podrían compartir un mismo malentendido del texto; no sustituye al juego físico.

## 22.ª pasada — segundo oráculo independiente: ataque, fichas de defensa y daño (v253)
- `tests/oracle_atk.js` (nuevo), enganchado a `tests/audit_sp.js`: reimplementa desde el texto del RRG 1.5.0 («Dice Icons», «Damage», «Defense Tokens», «Critical Effects», «Shields») el recuento de iconos, Brace, Redirect, Scatter, Evade (cancelar/relanzar y dados extra por alcance extremo y por clase mayor), reparto escudo→carta, destrucción por casco, crítico estándar y Contain. Compara el estado final con el del motor sin usar `icons()`, `finishDamage` ni `defSpend`.
- Reglas con ID: ORA-DMG1..6 (daño total, escudos, cartas, destrucción, escuadrones), ORA-TOK1..4 (agotar/descartar, un tipo por ataque, puntería, velocidad 0), ORA-SCA1, ORA-DIC1, ORA-EVA1/2, ORA-RED1, ORA-CRI1, ORA-CON1.
- Solo comprueba casos «llanos» (sin mejoras, comandante, objetivo, cartas de daño boca arriba previas ni ases en juego); con efectos de carta quedan los invariantes de `audit_sp.js`. Modos nuevos del auditor: `NOUPG=1` (sin mejoras) y `NOCMD=1` (sin comandante) para ampliar los casos llanos.
- Resultado: 400 partidas fácil/media sin mejoras ni comandante: 3.562 repartos de daño llanos, 9.383 gastos de ficha, 431 Evadir, 761 Redirigir y 314 críticos → 0 discrepancias. 500 partidas con todas las cartas → 0 violaciones.
- Falsos positivos descartados (del oráculo, no del motor): cartas boca arriba con efecto inmediato (se mide con `S.fu`), objetivos de partida que dañan, ases con defensa propia, choques tras el ataque, comandante por defecto.
- Prueba de mutación: Brace con `ceil` en lugar de `floor` → ORA-DMG1 ×53 (detectado). Quitar el dado extra de Evadir a alcance extremo → NO detectado: en el autojuego nunca hay ataques a alcance extremo (banda 4), así que esa regla queda sin verificar.

## 23.ª pasada — Evadir a alcance extremo y atribución por carta (v254)
- `tests/ev_ext.js` (nuevo, PASS, 320 comprobaciones): prueba dirigida de Evadir desde el texto del RRG para las bandas 1–4, 1/2/3/5 dados y atacante de clase menor/igual/mayor (cancelar 1 a largo, +1 a extremo, +1 contra clase mayor con descarte de la ficha; relanzar a medio/corto). Mutaciones comprobadas: quitar el dado extra de alcance extremo → 28 fallos; quitar el de clase mayor → 34 fallos. Cierra el hueco de la 22.ª pasada.
- Atribución por carta (`tests/card_attrib.sh`, resultados en `tests/card_attrib_v254.json`): 415 cartas (253 mejoras implementadas, 38 comandantes, ases, objetivos) jugadas de una en una (16 partidas fácil/media cada una, `ONECARD=<U|C|Q|O>:<id> ORAALL=1`), comparando cada reparto de daño y gasto de ficha con el oráculo «llano». Resultado: 108 cartas producen desviaciones y TODAS son cartas cuyo texto modifica daño, dados, fichas o críticos (p. ej. Bright Hope, Major Derlin, Foreman's Labor, Implacable, Obi-Wan, Mon Mothma, Foresight, Emperor Palpatine, Luke, XX-9, Prototype Recovery, Ion Storm, Rift Assault, Volatile Cargo); las desviaciones ×1–2 en el resto proceden de ases en la flota aleatoria (Kit Fisto, etc.), medido con la partida sin carta. Ninguna desviación sin explicación.
- Limitación honesta: es una atribución, no una verificación del efecto exacto de cada carta (el oráculo no modela cada texto). El efecto de cada carta se contrastó con su texto en las pasadas 1–21; esta pasada solo garantiza que ninguna carta altera el daño/fichas sin que su texto lo justifique. Salvation, que no desviaba en 1.939 muestras, se comprobó con prueba directa (frontal 3, lateral 2, sin carta 2). 17 cartas no dieron muestras de daño (Jedi Hostage, Shields to Maximum, Boarding Engineers/Troopers, Shriv Surgaav, Mercy Mission, Hot Landing, Take Evasive Action, Intensify Firepower, Entrapment Formation, All Fighters Follow Me, Cham Syndulla, Jyn Erso, G-7X, G-8, Targeting Scrambler, Grav Shift Reroute): efectos de mando/despliegue sin daño directo, cubiertos por las pruebas dirigidas anteriores.

## 24.ª pasada — Auditoría frase a frase del RRG 1.5.0 (v255)
- Nueva suite dirigida `tests/rrg_units.js` (+ `ru_cmd/flow/sq/move/los/up/misc.js`): 165 comprobaciones citando página del RRG. Matriz completa en `AUDITORIA_FRASE_A_FRASE.md`.
- 4 desviaciones del motor corregidas: Gunnery Team (errata p.25, Concentrar fuego), dado rojo antiescuadrón a alcance largo, campo de polvo (solo cuenta la parte visible), puntuación de nave enorme incapacitada con comandante.
- Oráculo `audit_sp.js`: puntuación esperada con comandante; DIAL1 exime el dial extra de Tarkin.
- Abierto: tipos de escuadrón en cursiva completa (solo Falcon), orden de efectos simultáneos, herramienta de maniobra de naves enormes, bonificación Demonstration of Force.
- v256: constructor: segundo par de tipo en cursiva completa (Slave I). Verificadas las 65 cartas únicas con sus imágenes. Raddus/BCC/Slicer/Rhymer conformes.
- v257: G7-X / Grav Shift Reroute: ficha antes del despliegue, velocidad 0 al desplegar, elección 9×9, obstáculos después (tests/ru_deploy.js). Herramienta de maniobra de naves enormes: intentado y revertido (sin geometría fiable).

## 25.ª pasada (v259): herramienta de maniobra y orden de efectos
- Herramienta de maniobra con modelo rígido y lado elegible (RRG p.17, pp.8-9). `A.toolChain/legalSides/toolOverlap`; oráculo independiente ORA-MOV (con lado) y ORA-TOOL; `tests/ru_tool.js`, `tests/tl1.js`.
- Orden de efectos simultáneos del mismo jugador (RRG p.6): popup de orden; primer jugador primero. `tests/ru_order.js`.
- Paso de segmento 62 → 66,71 mm y Distancia 1 70 → 74,4 mm (mod de TTS).

## 26.ª pasada (v260): contraste con el mod de TTS
Cartas y naves del mod comparadas con el motor; se corrigieron Ahsoka Tano (dos cartas), Admiral Ozzel oficial, Darth Vader equipo, facciones de Mercy Mission / Jedi Hostage. `tests/ru_cards260.js`.
