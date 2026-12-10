# Inventario de reglas auditado (4.ª pasada)

Cada fila es una regla o grupo de reglas del RRG 1.5.0 / FAQ. Estado: T = ✔ prueba ejecutable · C = ✔ lectura de código · P = ◐ parcial / aproximación · D = ✘ desviación conocida · N = — no aplicable (físico)


## Glosario

| Estado | Regla |
|---|---|
| T | Ataque: pasos 1-6 (objetivo, tirada, efectos, fichas, daño, nuevo escuadrón) |
| T | Armamento: batería/antiescuadrón, una zona por ataque, 2 ataques de nave |
| T | Reserva de ataque y alcance (negro/azul/rojo por banda, sin dados = cancelado) |
| T | Icono de dado: impacto/crítico/precisión/vacío |
| T | Gastar precisión: bloquea fichas del defensor |
| T | Efectos críticos: uno por ataque, estándar, escuadrones no |
| T | Daño: escudos primero, carta bocabajo, destrucción, zona elegida por el dueño |
| T | Cartas de daño: mazo de 52, barajar descarte, efectos persistentes |
| T | Ficha Evadir (largo/medio-cerca/extremo/tamaño mayor) |
| T | Ficha Parar |
| T | Ficha Redirigir |
| T | Ficha Contener |
| T | Ficha Dispersar |
| T | Ficha Salva (incl. no en contraataque/salva) |
| T | Fichas de defensa: ready/exhausted/descartada, una por tipo, velocidad 0 |
| T | Comando Navegar (dial/ficha/ambos, guiñada +1) |
| T | Comando Escuadrón (dial/ficha, alcance cerca-medio, uno a uno) |
| T | Comando Reparar (puntos, mover/recuperar/reparar, se pierden) |
| T | Comando Concentrar fuego (dado añadido / relanzar / ambos) |
| T | Un comando una vez por ronda; dial→ficha solo al revelar |
| T | Fichas de comando: tope por valor, duplicadas, elección de descarte |
| T | Dials: pila, revelar solo el superior, descartar al final |
| T | Fase de comandos: dials hasta valor de comando |
| T | Obstrucción: -1 dado a elección del atacante |
| T | Línea de visión: a través de otra zona del defensor, naves, obstáculos, escuadrones no bloquean |
| C | Línea de visión: nave solapando obstáculo / escudos / estación |
| T | Arco de fuego y alcance (puntos de objetivo solo para LOS) |
| T | Enfrentamiento (engagement) y trabado |
| T | Escuadrón ataca a escuadrón a distancia 1 aunque no esté trabado |
| T | Fichas exhausted / preparadas en la Fase de Estado |
| C | Cartas con coste de preparación (sin recurrencia) |
| P | Coste de preparar: turnos alternos empezando por el primer jugador |
| C | Construcción de flota: puntos, 1/3 escuadrones redondeado arriba, únicos con fichas por 100 pts |
| C | Construcción: facción, doble facción, una copia por nave, una Modificación, un título |
| C | Construcción: nombres únicos (carta/tipo distintos) |
| D | Construcción: un comandante / una nave insignia obligatoria |
| C | Flotillas: solape, sin comandante |
| C | Naves enormes: 6 zonas, 3 ataques, dial+ficha, despliegue en borde, puntuación de tullida |
| P | Naves enormes: curso ilegal si solapa la herramienta; movimiento desde base trasera |
| P | Ignition y armamento especial (vía mejoras) |
| T | Iniciativa: menos puntos elige, empate moneda |
| C | Objetivos: el primer jugador elige 1 de los 3 del rival |
| T | Obstáculos: asteroides (carta bocarriba), escombros (2 daño, zona a elección), estación |
| C | Obstáculos: polvo, grieta gravitatoria, exogorth, purrgil, minas |
| P | Movimiento de obstáculos/fichas (hacia, distancia mínima/máxima) |
| T | Solapamiento: naves (velocidad -1, carta a ambas), escuadrones (los coloca el rival, tocando) |
| T | Fuera del área de juego = destruida (solo posición final) |
| T | Fichas de pase: reparto, primer jugador -1, condiciones, no consecutivas |
| C | Fichas de asalto (raid) |
| T | Rango y distancia: bandas, líneas, «a/dentro/más allá» |
| T | Ronda y fin a las 6 rondas |
| T | Puntuación: puntos de flota de destruidos + mejoras + fichas de victoria |
| T | Naves/escuadrones apartados (set aside) y derrota |
| C | Preparación: 3'x6', zona de despliegue, obstáculos 2º jugador primero |
| T | Despliegue: velocidad ≥1, sin solapar, escuadrones a 1-2 de nave amiga |
| T | Despliegue: un escuadrón suelto no se coloca hasta colocar todas las naves |
| T | Activación de nave: dial, ataque, maniobra, una vez por ronda |
| T | Movimiento de nave: herramienta, guiñada, posición final, 0 de velocidad con guiñada |
| P | Movimiento de nave: lado de la herramienta (la herramienta se modela por la línea central) |
| T | Fase de naves: alternancia, pasar sin ficha si no quedan o están impedidas |
| C | Tamaño y rasgos de nave |
| T | Velocidad y cambios temporales (maniobra adicional, mínimo 0) |
| T | Activación de escuadrón: deslizador, una vez por ronda (corregido) |
| T | Palabras clave: Adept, Assault, Bomber, Cloak, Counter, Dodge, Escort |
| T | Palabras clave: Grit, Heavy, Intel, Relay, Rogue, Scout, Screen |
| C | Palabras clave: Snipe, Strategic, Swarm, AI, acumulación de valores |
| T | Tabla de velocidad y guiñada (-, I, II) |
| T | Fase de escuadrones: 2 por turno, único restante, pasar solo sin escuadrones (corregido) |
| T | Movimiento de escuadrón: banda de velocidad, sin solapar, quedarse |
| T | Fase de estado: preparar, voltear iniciativa, ficha de ronda |
| C | Mejoras: iconos, restricciones, mejoras con fichas/dials, desactivar al descartar/boca abajo |
| C | Títulos y nombre/rasgo restringido |
| C | Fichas de victoria |
| T | Ganar y perder: 6 rondas, empate 2º jugador, sin naves, destrucción simultánea |
| T | Escudos: zona por zona, mínimos y máximos |
| C | Estaciones armadas y objetivos de ataque |
| P | Efectos: «cuando/mientras/antes/después», orden de efectos simultáneos del mismo jugador |
| C | Efectos: opcionales vs obligatorios, primer jugador resuelve primero |
| N | Fichas ID, premedición, suministro, base física |

## FAQ núcleo (pp.32-34)

| Estado | Regla |
|---|---|
| T | Naves impedidas por efectos pasan turno |
| T | Dados añadidos de cualquier color |
| T | Ataque sin dados no se realiza |
| C | Zonas del atacante no bloquean LOS |
| C | Escudos no afectan a LOS; el resto de la base sí |
| T | Una nave puede atacar a un escuadrón trabado |
| T | Dial y ficha del mismo tipo = una resolución, se gastan a la vez |
| T | Dial→ficha solo al revelar; la ficha se gasta luego |
| T | Un comando no más de una vez por ronda |
| C | Relanzar el dado añadido, puede no relanzar |
| T | No acumular varios dials/fichas |
| C | Efectos «al revelar» no se activan con dials de mejoras |
| C | Ficha de asalto: descartar y resolver el comando |
| C | Ver los dials del rival al cambiarlos |
| C | Cartas de daño bocabajo no se miran |
| T | Gastar ficha sin efecto permitido |
| T | Evadir y esperar al resultado antes de otra ficha |
| C | Flotilla: tamaño de su base |
| T | Maniobra ignora lo no solapado en la posición final |
| C | Herramienta fuera del área no destruye |
| P | Nave más cercana al solapar varias (medición) |
| T | Tocar no es solapar |
| C | Destruida al solapar + estación: sin efecto de estación |
| C | Posición trazada fuera pero final dentro tras solape: no destruida |
| T | Maniobra adicional: velocidad temporal |
| C | Obstrucción con nave sobre obstáculo |
| T | Derrota con naves apartadas (corregido en pasada 3) |
| C | Desplegar piezas apartadas al inicio de ronda |
| C | Fichas/objetivo en piezas apartadas |
| C | Solo el efecto que aparta puede desplegarlas |
| T | Escuadrones 1/3 redondeado arriba del total acordado |
| T | Seis obstáculos: 3+2+1 |
| T | Desplegar a velocidad 0 prohibido |
| C | Naves no pueden solaparse al desplegar |
| C | Efectos antes de desplegar (piezas «en juego») |
| C | Dial de escudos fuera de la zona de despliegue permitido |
| T | Escuadrón activa sin mover ni atacar |
| C | Escuadrón fuera del área de preparación prohibido |
| T | Counter: ataque real modificable (corregido en pasada 3) |
| T | Bomber: crítico y suma de impacto+crítico |
| C | Solapar muchos escuadrones: máximo tocando |
| C | Los restantes tocan a otro que toque |
| C | Dial de escudos solapando un escuadrón cuenta |
| T | Rogue mover/atacar en cualquier orden |
| T | Grit con heavy + no heavy: trabado |
| T | Ataque a distancia 1 aunque haya obstáculo |
| C | Strategic no mueve fichas asignadas a naves |
| C | Snipe trabado y Escort |
| T | Relay en alcance de la nave |
| C | Velocidad de escuadrón solo en movimiento estándar |
| C | Solo un título por nave |

## FAQ campaña (Corellian/RITR, pp.35-36)

| Estado | Regla |
|---|---|
| C | Flota inicial sin puntos sobrantes |
| N | Pegatinas de presencia rebelde |
| T | El asaltante es primer jugador |
| C | Escuadrones restantes de la flota derrotada no cuentan como destruidos |
| C | Cicatrices: nave destruida fuera del área |
| C | Recuperar ficha/casco aun cicatrizado |
| C | Veterano no se pierde salvo eliminación |
| C | Retirada a hiperespacio y veterano |
| N | Rosters públicos |
| C | Retirar piezas = destruidas |
| C | Mejoras no equipadas cuentan para el valor |
| T | Límite 1/3 de escuadrones al ampliar |
| C | Pozo gravitatorio: retirada sigue |
| C | Fichas de aptitud no sustituyen objetivos |
| C | Refuerzos de hiperespacio por ficha distinta |
| C | Mejoras «amigas» en flotas aliadas |
| C | Campos de polvo: forma fija por set |
| C | Exogorth: escuadrones tocando / obstruido tras moverse |
| T | Purrgil: movimiento mínimo / daño con velocidad del dial |
| C | Escuadrones irregulares |
| C | Tamaño 3x3 con seis obstáculos |

## FAQ cartas de daño

| Estado | Regla |
|---|---|
| T | Damaged Controls |
| T | Power Failure (x2) |
| T | Thrust-Control Malfunction |

## Cartas

| Estado | Regla |
|---|---|
| P | ~250 textos de mejoras y comandantes (errata RRG) — verificados en pasadas 1-3, no repasados carta a carta aquí |
