/* v96 — mejoras con texto leído (OCR) de las imágenes de cartas aportadas. Efectos implementados:
   Enhanced Armament, Spinal Armament, Paragon, Sensor Team, Weapons Battery Techs, Caitken and Shollan, Toryn Farr,
   Agent Kallus, Admiral Titus, Vector, Engineering Team, Redemption, Instructor Goran, Suppressor
   (Jaina's Light y Garel's Honor viven en rules.js). */
(function(G){
const T={
 enhancedarmament:"Modificación. El armamento de batería de tus zonas izquierda y derecha aumenta en 1 dado rojo.",
 spinalarmament:"Modificación. El armamento de batería de tus zonas frontal y trasera aumenta en 1 dado rojo.",
 paragon:"Al atacar a una nave a la que ya has atacado esta activación, añade 1 dado negro a tu reserva.",
 sensorteam:"Al atacar puedes agotar esta carta y gastar 1 dado para cambiar 1 de tus dados a una cara de precisión.",
 weaponsbatterytechs:"Al atacar a una nave puedes cambiar 1 dado con cara de precisión a una cara con icono de crítico.",
 caitkenandshollan:"Al atacar puedes agotar esta carta para relanzar cualquier número de dados de un color.",
 torynfarr:"Mientras otra nave amiga a distancia 1–3 ataca, puede relanzar 1 dado azul.",
 agentkallus:"Al atacar a un escuadrón único, añade 1 dado de cualquier color a tu reserva.",
 admiraltitus:"Al inicio de la primera ronda puedes cambiar en 1 la velocidad de una nave enemiga.",
 vector:"Escuadrón: la velocidad de cada escuadrón sin Heavy que actives aumenta en 1 (máx. 5) hasta el final de su activación.",
 engineeringteam:"Reparar: ganas 1 punto de ingeniería adicional.",
 redemption:"Cuando una nave amiga a distancia 1–5 resuelve Reparar, gana 1 punto de ingeniería adicional.",
 instructorgoran:"Mientras un escuadrón amigo sin Heavy está a distancia 1–2, tiene contraataque 1 o aumenta su valor de contraataque en 1.",
 navigationofficer:"Antes de revelar un comando puedes cambiarlo por un comando Navegar.",
 engineeringcaptain:"Antes de revelar un comando puedes cambiarlo por un comando Reparar.",
 tacticalexpert:"Antes de revelar un comando puedes cambiarlo por un comando Concentrar fuego.",
 skilledfirstofficer:"Antes de revelar un comando puedes descartar esta carta para descartar tu dial superior.",
 medicalteam:"Antes de que te repartan una carta de daño bocarriba con rasgo Tripulación, puedes descartar esta carta para descartar esa carta de daño (se reparte bocabajo la siguiente).",
 hardenedbulkheads:"Solo nave grande. Al solaparte con una nave de menor clase (o ser solapado por ella) recibes 1 carta de daño bocabajo menos.",
 disposablecapacitors:"Nave pequeña o mediana. Al activarte puedes descartar esta carta: hasta el final de la ronda los dados azules de tu armamento de batería pueden usarse contra naves a alcance cercano-largo.",
 firecontrolteam:"Durante Resolver daño puedes agotar esta carta para resolver 1 efecto crítico adicional (la segunda carta de daño se reparte bocarriba; no puedes resolver el mismo efecto dos veces).",
 boostedcomms:"Puedes activar escuadrones amigos a alcance cercano-largo (en vez de cercano-medio).",
 commandantaresko:"Cuando otra nave amiga a distancia 1–3 revela un comando, puedes agotar esta carta para ganar 1 ficha de comando del mismo tipo (si tienes espacio).",
 reservehangardeck:"Cuando un escuadrón no único con Swarm a distancia 1–5 es destruido, puedes descartar esta carta: su casco pasa a 2 y se coloca sin trabar a distancia 1 de la nave, con el deslizador de activación en el lado activado.",
 swiftreturn:"Durante Determinar rumbo, si estás a distancia 1–2 de un obstáculo, puedes cambiar tu velocidad en 1 o aumentar 1 valor de giro en 1.",
 expandedlaunchers:"Modificación. El armamento de batería de tu zona frontal aumenta en 2 dados negros.",
 quadbatteryturrets:"Modificación. Al atacar a una nave con mayor velocidad que la tuya, puedes añadir 1 dado azul a tu reserva.",
 heavyfirezone:"Al atacar a un escuadrón, antes de reunir dados, si el defensor no está trabado con un escuadrón amigo, sustituyes todos los dados azules de tu armamento antiescuadrón por rojos.",
 weaponsliaison:"Antes de revelar un comando puedes gastar 1 ficha de comando para cambiarlo por un comando Escuadrón o Concentrar fuego.",
 defenseliaison:"Antes de revelar un comando puedes gastar 1 ficha de comando para cambiarlo por un comando Navegar o Reparar.",
 expertshieldtech:"Al defender, al gastar una ficha de defensa puedes reducir en 1 el daño total del ataque en vez de resolver su efecto.",
 damagecontrolofficer:"Cuando resuelves el efecto de Contener, puedes impedir que el atacante resuelva cualquier efecto crítico.",
 ruthlessstrategists:"Tras atacar a un escuadrón, puedes infligir 1 de daño a un escuadrón amigo trabado con el defensor. Si lo haces, el defensor sufre 1 de daño.",
 supportofficer:"Al inicio de la fase de comandos puedes descartar esta carta para descartar todos tus diales de comando.",
 salvation:"Al atacar a una nave desde tu zona frontal, tus iconos críticos cuentan como 2 de daño en vez de 1.",
 brighthope:"Al defender contra un ataque que no apunte a tu zona trasera, antes de sufrir daño reduce el daño total en 1.",
 phoenixhome:"Ganas 1 icono adicional de oficial en tu barra de mejoras. Puedes tener hasta 4 fichas de comando en vez de un número igual a tu valor de comando.",
 liberty:"Escuadrón: si gastaste una ficha de Escuadrón, puedes activar 1 escuadrón adicional.",
 homeone:"Mientras otra nave amiga a distancia 1–5 ataca, puede cambiar 1 dado a una cara con icono de precisión.",
 endeavor:"Al inicio de la primera ronda, ganas 1 ficha de defensa de Contención (Contain).",
 unity:"Tras desplegarte, ganas 1 ficha de defensa de Redirigir. Al atacar a un escuadrón, si el defensor está trabado con un escuadrón amigo sin la palabra clave Heavy impresa, puedes relanzar 1 dado.",
 foresight:"Al resolver el efecto de Evadir puedes afectar a 1 dado adicional. (La parte de Redirigir no está implementada.)",
 amity:"Solo Mark I. Tras desplegarte, ganas 1 ficha de defensa de Evadir. Cuando una nave enemiga se solapa contigo, puedes repartir 1 carta de daño bocabajo adicional a ambas naves.",
 concord:"Solo Mark I. Tras desplegarte, ganas 1 ficha de defensa de Salva. Al defender con velocidad 0 puedes gastar 1 ficha de defensa.",
 navteam:"Tus fichas de Navegar pueden cambiar tu velocidad o aumentar 1 valor de giro en 1 (para el giro, mantén la velocidad actual).",
 independence:"Escuadrón: cada escuadrón que actives puede aumentar su velocidad a 4 hasta el final de su activación; si lo hace, no puede atacar en esa activación.",
 wedgeantilles:"Antes de que acabe la fase de escuadrones puedes gastar 1 ficha de Escuadrón para elegir hasta 3 escuadrones amigos no únicos a distancia 1–5; ganan Cloak hasta el final de la ronda.",
 pursuant:"Al revelar un comando distinto de Escuadrón puedes descartar esta carta para resolver además un comando Escuadrón (como si gastaras un dial de Escuadrón).",
 implacable:"Antes de que una nave o escuadrón amigo a distancia 1–2 sufra daño de un ataque, puedes agotar esta carta y gastar hasta 2 escudos de tu zona frontal para reducir el daño total en esa cantidad (se aplica automáticamente al máximo).",
 triumphant:"Mientras otra nave amiga que no sea flotilla resuelve un comando Escuadrón, hasta 3 escuadrones sin Adept que active pueden estar a alcance cercano de ti. No activo en la primera ronda.",
 clonegunners:"Solo Clon. Al gastar Concentrar fuego puedes descartar 1 ficha Concentrar fuego de otra nave amiga a distancia 1–5 del defensor para añadir 1 dado azul con precisión.",
 tantiveiv:"Antes de ganar una ficha de comando (al convertir un dial), 1 nave amiga a distancia 1–5 puede ganar esa ficha en tu lugar.",
 resolute:"Elige al menos 2 tipos de ficha de comando para esta carta (se asignan 1 de cada tipo). Tras resolver un comando gastando un dial, puedes descartar 1 ficha coincidente de esta carta para ganar esa ficha.",
 vanguard:"Ganas 1 icono adicional de equipo de armas en tu barra de mejoras. Al inicio de la primera ronda puedes sustituir 1 de tus fichas de defensa por una de Redirigir.",
 highcapacityionturbines:"Modificación. El armamento de batería de tus zonas izquierda y derecha aumenta en 1 dado azul.",
 majorderlin:"Antes de sufrir daño de un ataque, puedes agotar esta carta para reducir el daño total en 1.",
 commandergherant:"Mientras defiendes, el atacante no puede resolver efectos críticos. Tras realizar un ataque contra una nave, descarta esta carta.",
 commandervanto:"Tras resolver tu primer comando durante tu activación, puedes agotar esta carta para ganar 1 ficha de comando de cualquier tipo.",
 raymusantilles:"Al revelar un comando puedes ganar 1 ficha de comando del mismo tipo sin gastar el dial.",
 reevademesne:"Tras ser declarado objetivo de un ataque, si la zona defensora tiene al menos 1 escudo, puedes agotar esta carta para preparar 1 ficha de defensa.",
 handofjustice:"Antes de revelar un comando puedes agotar esta carta para preparar 1 ficha de defensa de otra nave amiga a distancia 1–5.",
 centicore:"Cuando otra nave amiga resuelve un comando Escuadrón, hasta 2 de los escuadrones que active pueden estar a alcance cercano-medio de ti.",
 taskforceorgana:"Al atacar puedes elegir y agotar una copia de esta carta en otra nave amiga a distancia 1–3 para relanzar hasta 2 dados. Mientras esta carta está agotada, no puedes atacar naves.",
 moncalamariexodusfleet:"Solo MC. Reparar: puedes elegir y agotar otra copia de esta carta en una nave amiga a distancia 1–4 para ganar 2 puntos de ingeniería adicionales.",
 flakguns:"Trata cada dado de tu armamento antiescuadrón como negro. Al ser negros, solo atacan a escuadrones a alcance cercano. Tus salvas contra naves extienden el alcance un paso (azul hasta largo, negro hasta medio).",
 dby827heavyturbolaser:"Al realizar un ataque puedes cambiar 1 dado por una cara de impacto.",
 pointdefenseioncannons:"Solo nave no enorme. Al defender a alcance cercano o distancia 1, en el paso de gastar fichas de defensa, el atacante relanza 1 dado de tu elección (se aplica automáticamente al mejor dado).",
 sw7ionbatteries:"Al atacar a una nave, cada icono de precisión azul sin gastar (sin bloquear una ficha) suma 1 al total de daño.",
 xx9turbolasers:"Al atacar, si hay un crítico, las 2 primeras cartas de daño que reciba el defensor se reparten boca arriba.",
 heavyturbolaserturrets:"Al atacar, el efecto de Apoyo (Brace) del defensor no puede reducir el daño total en más de 1, salvo que sea la única ficha gastada. (Icono interpretado como Apoyo.)",
 enginetechs:"Tras ejecutar una maniobra puedes agotar esta carta para ejecutar una maniobra de velocidad 1 (con la guiñada que permita tu ficha). Tras ejecutar una maniobra, si solapaste una nave, agota esta carta.",
 quantumstorm:"Tras ejecutar una maniobra puedes agotar esta carta para ejecutar una maniobra de velocidad 1 con guiñada «–» (recta).",
 proximitymines:"Antes del despliegue (se resuelve tras desplegar): descarta la carta para colocar fichas de mina igual a la mitad de tu ingeniería (redondeando abajo), a más de distancia 5 de naves enemigas y a más de distancia 1 entre sí. (Colocación automática, lo más cerca posible del enemigo.)",
 sabinewren:"Al inicio de la fase de naves puedes descartar esta carta para colocar 1 ficha de mina a distancia 1–2 de un obstáculo y a más de distancia 3 de naves enemigas (colocación automática).",
 captainneeda:"Al inicio de la primera ronda puedes sustituir 1 de tus fichas de defensa por una de Evadir. (Icono leído como Evadir; sustitución automática de la ficha menos útil.)",
 lirawessex:"Al recibir una carta de daño boca arriba, puedes gastar 1 ficha de Reparar para darle la vuelta boca abajo sin resolver su efecto (automático si tienes la ficha). (Icono leído como Reparar.)",
 advancedtranspondernet:"Modificación. Los escuadrones Heavy amigos a distancia 1–2 de esta nave impiden que los escuadrones enemigos con los que están trabados ataquen naves.",
 wulffyularen:"Al gastar una ficha de comando puedes agotar esta carta para ganar 1 ficha de comando del mismo tipo (automático; si no supera tu límite de fichas).",
 captainrex:"Al resolver un comando Escuadrón: elige 1 nave enemiga a alcance cercano; gana 1 ficha de asalto de tu elección. Mientras estás a distancia 1–3 de una nave enemiga, esa nave solo puede descartar 1 ficha de asalto al descartar un dial.",
 jynerso:"Al revelar un comando puedes descartar una ficha o dial de Escuadrón y esta carta para elegir 1 nave enemiga a alcance cercano; si no tiene fichas de asalto, gana 2 de tu elección. (La ficha de victoria por objetivo no se aplica.)",
 idenversio:"Al resolver el efecto de Evadir a alcance cercano o distancia 1 puedes cancelar 1 dado (en lugar de relanzar). Al resolver un comando Escuadrón puedes descartar la carta para que 1 nave enemiga a alcance cercano gane 1 ficha de asalto de tu elección.",
 clonecaptainzak:"Al atacar desde una zona lateral o trasera, puedes agotar esta carta para añadir 1 dado de un color que ya esté en tu reserva (no a un ataque Salvo). (La parte de gastar fichas para prepararla no está implementada.)",
 directorkrennic:"Concentrar fuego: al atacar a alcance medio-largo, si gastaste un dial de Concentrar fuego puedes relanzar cualquier número de dados rojos sin daño de tu reserva; si gastaste una ficha, hasta 2 dados rojos.",
 directorisard:"Al revelar un comando puedes mirar todos los diales asignados a 1 nave enemiga (se muestra en el registro de eventos; elige la nave con más diales).",
 fightercoordinationteam:"Tras ejecutar una maniobra puedes elegir escuadrones amigos no trabados (hasta tu valor de escuadrón) a alcance cercano-medio; pueden moverse hasta distancia 1 (hacia el enemigo más cercano, automático).",
 swivelmountbatteries:"Modificación. Al revelar un comando puedes agotar la carta para marcar una de tus zonas con una ficha de enfoque. Mientras la carta esté agotada: al atacar una nave desde esa zona, añade 1 dado de cualquier color del armamento de una zona adyacente; al atacar desde zonas adyacentes, quita 1 dado de tu reserva.",
 barrissoffee:"Al defender, tras declarar el atacante la zona defensora, puedes gastar 1 ficha de Redirigir (icono interpretado así). Si lo haces, al inicio de Resolver daño eliges otra zona como zona defensora de este ataque.",
 fb88:"Antes de revelar un comando puedes descartar tu dial de comando superior (necesitas al menos 2 dials).",
 clonecaptainsilver:"Al ejecutar una maniobra, si no has resuelto Navegar en esta activación, puedes agotar esta carta para cambiar tu velocidad hasta en 3; si lo haces no puedes resolver Navegar en esta activación. (La parte de gastar fichas para prepararla no está implementada.)",
 gunnerychiefvarnillian:"Tras desplegarte, pon 1 dado rojo en una cara en blanco en esta carta (si eres el segundo jugador, en la cara que quieras: impacto). Al atacar a una nave puedes gastar 1 dado de tu reserva para intercambiarlo con el dado de la carta (ambos conservan su cara).",
 pointdefensereroute:"Al atacar a un escuadrón a alcance cercano, puedes relanzar tus dados con iconos críticos.",
 expandedhangarbay:"Tu valor de escuadrón aumenta en 1.",
 rapidreload:"Modificación. El armamento de batería de tus zonas izquierda y derecha aumenta en 1 dado negro.",
 veterancaptain:"Al revelar el dial, puedes descartar esta carta para ganar 1 ficha de comando.",
 wingcommander:"Antes de revelar tu dial, puedes cambiarlo por un comando Escuadrón.",
 localfirecontrol:"Tras desplegarte, debes sustituir 1 de tus fichas de defensa por una ficha Salvo.",
 tb73:"Tras desplegarte, ganas 1 ficha Evade adicional.",
 landocalrissian:"Al defender, en el paso de gastar fichas de defensa, puedes descartar esta carta para que el atacante relance 1+ dados a tu elección.",
 adigallia:"Al defender, por cada ficha de defensa gastada, hasta 1 daño puede sufrirse en los escudos de una zona adyacente.",
 taskforceantilles:"Al sufrir daño de un ataque, puedes agotar una copia de esta carta en otra nave amiga a distancia 1–3: esa nave sufre 1 de tu daño.",
 flightcommander:"Puedes resolver tu comando Escuadrón después de ejecutar una maniobra.",
 magnitecrystaltractorbeamarray:"Tras acabar tu activación, puedes agotar esta carta para elegir una nave enemiga a distancia 1–5: su velocidad se iguala a la tuya. Con velocidad 0 no puedes preparar esta carta.",
 projectionexperts:"Al resolver Reparar, puedes mover hasta 2 escudos de tu nave a una nave amiga a distancia 1–5.",
 clonenavigationofficer:"Al revelar un comando Concentrar/Navegar/Escuadrón, puedes agotar esta carta para que una nave amiga a distancia 1–5 gane 1 ficha del mismo tipo.",
 commanderwoldar:"Al atacar un escuadrón amigo sin ENJAMBRE a distancia 1–3, puede relanzar 1 dado.",
 nevootabee:"Escuadrón: cada escuadrón no único que actives gana ENJAMBRE; los escuadrones con ENJAMBRE que actives pueden relanzar 1 dado al atacar una nave.",
 hyperspacerings:"Antes de desplegar, elige escuadrones amigos sin MERODEADOR hasta tu valor de escuadrón: ganan EXPLORADOR (pueden desplegarse fuera de las zonas de despliegue, más allá de distancia 1–5 de naves y escuadrones enemigos).",
 sphat:"Solo Destructor Estelar. Tu valor de escuadrón disminuye en 2. Ignition [Cerca]: tus zonas frontal, izquierda y derecha son además un arco especial; armamento especial 5 dados azules y 1 negro. Tras colocar la ficha de objetivo, agota esta carta; agotada no puedes colocar fichas de objetivo.",
 orbitalbombardmentparticlecannons:"Modificación. Ignition [Largo]. Ignition, crítico rojo: cada otra nave a distancia 1 del defensor sufre 2 de daño y cada escuadrón a distancia 1 sufre 1.",
 superheavycompositebeamturbolasers:"Modificación. Ignition [Medio]. Ignition, crítico rojo: el defensor sufre 1 de daño por cada icono crítico rojo o azul de la reserva.",
 liberator:"Ganas 1 icono adicional de mando de flota en tu barra de mejoras. No puedes equiparla si ya tienes un icono de mando de flota. No puedes gastar una ficha de comando para resolver el efecto de una carta de mando de flota.",
 flagbridge:"Solo nave media o grande, solo buque insignia. Modificación. Ganas 1 icono de mando de flota en tu barra de mejoras; no puedes gastar una ficha de comando para resolver el efecto de una carta de mando de flota.",
 radiantvii:"Ganas 1 icono de apoyo de flota en tu barra de mejoras. No puedes equipar mejoras de turboláseres ni de munición.",
 corvus:"Tras desplegar las flotas, puedes redesplegar esta nave dentro de tu zona de despliegue (opciones: flanco opuesto, centro, avanzar o retroceder).",
 ezrabridger:"Al revelar el dial, puedes descartar esta carta para mover un obstáculo a distancia 1–2 de forma que quede a distancia 1–2 de su posición actual.",
 adartallon:"Tras resolver un comando Escuadrón, puedes agotar esta carta para alternar el indicador de activación de 1 escuadrón activado con ese comando.",
 profundity:"Antes de desplegar, aparta 1 nave pequeña con valor de comando 1. Al inicio de cualquier ronda puedes desplegarla a distancia 1 de esta nave (tras desplegar eliges la nave pequeña de valor de comando 1 de tu flota que apartas). Al desplegarla puedes pasarle 1 oficial equipado a otra nave tuya (el icono de comandante no se modela).",
 clonecmdrwolffe:"Escuadrón: agota esta carta para que hasta 3 escuadrones activados sin Adept ganen ASSAULT. ASSAULT (interpretación del diseño): al atacar una nave, puedes gastar 1 dado de impacto o precisión para agotar 1 ficha de defensa del defensor.",
 shrivsurgaav:"Al revelar un comando, puedes descartar un dial o ficha de Escuadrón y esta carta para elegir 1 nave enemiga a alcance cercano: elige y descarta 1 carta de mejora equipada a esa nave de tipo equipo de armas, equipo de apoyo, refuerzo ofensivo, refuerzo defensivo, iones o turboláseres (los 7 iconos de la carta: el de refuerzo ofensivo aparece dos veces).",
 stronghold:"Mientras un escuadrón amigo con ENJAMBRE a distancia 1–2 se defiende, el ataque se considera obstruido.",
 relentless:"Se te asigna 1 dial de comando menos durante la Fase de Mando.",
 sovereign:"Al inicio de la Fase de Naves puedes agotar esta carta para descartar 1 ficha de comando de hasta 3 naves amigas a distancia 1–5; cada una puede ganar 1 ficha de comando de cualquier tipo.",
 hyperwavesignalboost:"En la Fase de Escuadrones, en tu turno, puedes agotar esta carta para activar escuadrones amigos sin activar a alcance cercano–largo hasta tu valor de escuadrón. Sin recurrencia: se prepara pagando 1 ficha de Reparar o Escuadrón.",
 ravager:"Concentrar fuego: al gastar una ficha puedes añadir 1 dado de un color ya presente en la reserva en lugar de relanzar 1 dado.",
 annihilator:"Al atacar a un escuadrón, puedes relanzar 1 dado de ataque.",
 b2rockettroopers:"Al realizar un ataque (no Salvo) contra una nave a alcance cercano–medio, puedes agotar esta carta: el defensor gana 1 ficha de incursión a tu elección. Al atacar a un escuadrón, puedes agotar esta carta para añadir 1 dado de un color ya presente.",
 patriotfist:"Al atacar una nave a alcance medio–largo, si es tu primer ataque de la activación, puedes añadir 2 dados azules; si lo haces, no puedes atacar de nuevo en esta activación.",
 lucidvoice:"El armamento de batería impreso de tu zona trasera se trata como 3 dados rojos. El de tus zonas izquierda y derecha aumenta en 1 dado negro y disminuye en 1 dado azul.",
 shumai:"Tras desplegar las flotas, coloca 2 fichas de ronda no consecutivas en esta carta. En esas rondas, al atacar una nave, puedes relanzar hasta 3 dados.",
 eclipse:"Cuando una nave enemiga se solapa contigo, sufre una carta de daño boca arriba en lugar de boca abajo.",
 interdictor:"Cuando una nave se activa, puedes agotar esta carta para preparar 1 otra carta de mejora equipada a esta nave.",
 seventhfleetstardestroyer:"Solo Destructor Estelar. Al defenderte de un ataque contra tu zona frontal, antes de sufrir daño, puedes agotar una copia de esta carta en otra nave amiga a distancia 1–4 para reducir el daño total en 1.",
 foremanslabor:"Antes de sufrir daño de un ataque, si la zona defensora tiene al menos 1 escudo, puedes agotar esta carta para reducir el daño total en 1.",
 tideofprogressxii:"Antes de recibir una carta de daño boca arriba con el rasgo Nave, puedes agotar esta carta para descartarla sin resolver su efecto. Sin recurrencia: se prepara pagando 1 ficha de Reparar.",
 corrupter:"Escuadrón: la velocidad de cada escuadrón con BOMBARDERO que actives aumenta en 1 hasta el final de su activación.",
 harrow:"Ganas 1 icono adicional de equipo de apoyo en tu barra de mejoras. Al ejecutar una maniobra de velocidad 1, puedes cambiar tu primera guiñada a II hasta el final de tu activación.",
 ti99:"Mientras un escuadrón amigo sin activar esté a distancia 1–3, gana CONTRAATAQUE 3 (o CONTRAATAQUE +1 si lo tiene impreso). Tras realizar un contraataque, queda activado.",
 cataclysm:"Tras el inicio de la Fase de Naves, puedes gastar 1 ficha de Concentrar fuego para colocar tu ficha de ignición (en su arco especial y dentro de uno de tus alcances de IGNITION).",
 tseriestacticaldroid:"Cuando gastes solo una ficha de Reparar, Navegar o Concentrar fuego para resolver un comando, puedes agotar esta carta para resolverlo como si hubieras gastado un dial (Navegar, Concentrar fuego o Reparar). Sin recurrencia: se prepara pagando 1 ficha cualquiera.",
 ministertua:"Ganas 1 icono adicional de retrofit defensivo en tu barra de mejoras. No puedes equiparla a una nave media o grande que ya tenga un icono de retrofit defensivo.",
 chimaera:"Ganas 1 icono de mando de flota en tu barra de mejoras (no puedes equiparla si ya tienes uno). Al inicio de la Fase de Mando puedes descartar 1 carta de mando de flota equipada y sustituirla por otra carta de mando de flota (de tu facción, no equipada ya en tu flota).",
 invincible:"Ganas 1 icono adicional de retrofit defensivo en tu barra de mejoras.",
 runehaako:"Al revelar un comando, puedes elegir otra nave amiga a distancia 1–5: descarta fichas de comando de esa nave, de esta carta (empieza con 2 fichas de cualquier tipo) o de ambas, para ganar 1 ficha igual por cada una.",
 tikkes:"Al revelar un comando, puedes poner una ficha igual en esta carta para ganar una ficha de comando a tu elección. En la Fase de Mando, si hay una ficha en esta carta, debes elegir ese comando en cada dial que se te asigne; luego descártala.",
 novadefiant:"Al desplegarte, pon 1 ficha de cada tipo en esta carta. Tu valor de comando pasa a 4. Al revelar un comando, puedes descartar todas las fichas de la carta para ganarlas.",
 passelargente:"Al revelar un comando, puedes poner una ficha igual en esta carta. Si la carta tiene fichas de Navegar, Escuadrón, Concentrar fuego y Reparar, puedes ganar 1 dial de comando adicional a tu elección.",
 sanhill:"Al inicio de la Fase de Escuadrones, puedes descartar fichas de esta carta (empieza con 2 de Escuadrón): por cada una, 1 escuadrón adicional a alcance cercano–largo puede activarse en cada uno de tus turnos de esa fase.",
 beastofburden:"Al activarte, puedes agotar esta carta y gastar 1 o más de tus fichas de defensa para preparar otras tantas fichas de defensa de naves amigas a distancia 1–3.",
 battledroidreserves:"Solo Droid. Reparar: puedes agotar esta carta para voltear boca abajo tus cartas de daño boca arriba con rasgo Crew; descartar cartas de daño boca abajo cuesta 1 punto de ingeniería menos. Sin recurrencia: se prepara pagando 1 ficha de Reparar.",
 sanalaor:"Al defenderte, si tu velocidad es 2 o más, puedes gastar una ficha de defensa para resolver el efecto de Evadir en lugar del suyo. No puedes resolver Evadir más de una vez por ataque.",
 rakehell:"Navegar: al ejecutar una maniobra de velocidad 0, puedes resolver clics de guiñada en la articulación de velocidad 0, con valor de guiñada I.",
 sunder:"Crítico azul o negro: puedes descartar esta carta para elegir y descartar 1 carta de mejora de armas (refuerzo ofensivo, iones, ordenanza, turboláseres o equipo de armas) equipada al defensor.",
 gildedaegis:"Al final de la Fase de Mando o de la Fase de Naves, puedes descartar una ficha Redirect para mover escudos a 1 de tus zonas (máximo 6). No puedes recuperar escudos en esa zona mientras supere su valor máximo.",
 invisiblehand:"Al desplegar, puedes apartar hasta 5 escuadrones con ENJAMBRE junto a tu carta de nave. Escuadrón: por cada escuadrón que activarías, puedes colocar 1 de tus escuadrones apartados a distancia 1–3 de esta nave (tú eliges dónde); no puede moverse en esa activación. (La mejora de AI de la carta no aplica: el juego no tiene la palabra clave AI.)",
 suppressor:"Tras acabar su activación una nave enemiga a distancia 1–3, puedes elegir y agotar 1 de sus fichas de defensa."
};
function install(){const R=G.Armada;if(!R||R._u4||!R._u3||!R.cmdMods||!R.promptH||!R.decide)return;R._u4=1;
 const M=G.MM;
 const has=(s,id)=>!!(s.up&&s.up.find(u=>u.id===id));
 const rdy=(s,id)=>{const u=s.up&&s.up.find(x=>x.id===id);return u&&!u.ex?u:null};
 const ev=(S,p,t)=>R.ev(S,'cmd',t,{who:p});
 const dv=(d,sh)=>d.f==='H'?1:d.f==='C'?(sh?1:0):d.f==='HC'?(sh?2:1):0;
 const free=a=>a.dice.map((d,i)=>[d,i]).filter(([d])=>!d.fixed);
 const rr=(S,a,i)=>{a.dice[i]=R.rollDie(S,a.dice[i].c)};
 const near=(s,e,r)=>{const pl=o=>R.isShip(o)?R.basePoly(o):R.sqPoly(o);return G.polyDist(pl(s),pl(e))<=M.DIST[r]};
 const toks=t=>(t.def||[]).filter(x=>x.st!=='gone');
 const bestColor=(a,sh)=>{const cs=[...new Set(a.dice.map(d=>d.c))];return (cs.length?cs:['r']).sort((x,y)=>R.dieEV(y,sh)-R.dieEV(x,sh))[0]};
 /* dados añadidos automáticamente al formar la reserva */
 const pa=R.cmdAtk;R.cmdAtk=function(S,att,t,atk){if(pa)pa.call(this,S,att,t,atk);
  if(!R.isShip(att))return;const d=R.def(att);const name=d.name;
  if(R.isShip(t.o)){
   const sw=(att.up||[]).find(x=>x.id==='swivelmountbatteries');if(sw&&sw.ex&&sw.focus){const adj=G.adjOf(d,sw.focus)||[];
    if(atk.aZone===sw.focus){const cnt={r:0,b:0,k:0};adj.forEach(z=>{const zz=d.zones[z];if(zz)for(const c of ['r','b','k'])cnt[c]+=zz[c]||0});const c=['r','k','b'].find(c=>cnt[c]>0);if(c){atk.dice.push(R.rollDie(S,c));ev(S,att.owner,`${name}: Swivel-Mount Batteries añade 1 dado ${c} de una zona adyacente`)}}
    else if(adj.includes(atk.aZone)&&atk.dice.length>1){let bi=0,bv=1e9;atk.dice.forEach((x,i)=>{const v=R.dieEV(x.c,true);if(v<bv){bv=v;bi=i}});atk.dice.splice(bi,1);ev(S,att.owner,`${name}: Swivel-Mount Batteries quita 1 dado (zona adyacente a la marcada)`)}}
   const sides=atk.aZone==='left'||atk.aZone==='right',ends=atk.aZone==='front'||atk.aZone==='rear';
   if(has(att,'highcapacityionturbines')&&sides){atk.dice.push(R.rollDie(S,'b'));ev(S,att.owner,`${name}: High-Capacity Ion Turbines añade 1 dado azul`)}
   if(has(att,'expandedlaunchers')&&atk.aZone==='front'){atk.dice.push(R.rollDie(S,'k'),R.rollDie(S,'k'));ev(S,att.owner,`${name}: Expanded Launchers añade 2 dados negros`)}
   if(has(att,'quadbatteryturrets')&&(t.o.speed||0)>(att.speed||0)){atk.dice.push(R.rollDie(S,'b'));ev(S,att.owner,`${name}: Quad Battery Turrets añade 1 dado azul`)}
   if(has(att,'enhancedarmament')&&sides){atk.dice.push(R.rollDie(S,'r'));ev(S,att.owner,`${name}: Enhanced Armament añade 1 dado rojo`)}
   if(has(att,'spinalarmament')&&ends){atk.dice.push(R.rollDie(S,'r'));ev(S,att.owner,`${name}: Spinal Armament añade 1 dado rojo`)}
   if(has(att,'paragon')){const n=Object.values(att.zoneTargets||{}).reduce((s,l)=>s+l.filter(x=>x===t.o.id).length,0);if(n>=2){atk.dice.push(R.rollDie(S,'k'));ev(S,att.owner,`${name}: Paragon añade 1 dado negro`)}}}
  else if(has(att,'heavyfirezone')&&!R.engaged(S,t.o).some(x=>x.owner===att.owner)&&atk.dice.some(d=>d.c==='b')){let n=0;atk.dice=atk.dice.map(d=>{if(d.c==='b'){n++;return R.rollDie(S,'r')}return d});ev(S,att.owner,`${name}: Heavy Fire Zone cambia ${n} dado(s) azul(es) por rojo(s)`)}
  if(!R.isShip(t.o)&&has(att,'agentkallus')&&R.sdef(t.o).uniq){const c=bestColor(atk,false);atk.dice.push(R.rollDie(S,c));ev(S,att.owner,`${name}: Agent Kallus añade 1 dado`)}};
 /* modificaciones de ataque en el paso de modificar */
 const cm=R.cmdMods;R.cmdMods=function(S){const out=[...(cm?cm.call(this,S):[])];const a=S.atk;if(!a||a.step!=='mod')return out;const att=R.byId(S,a.att),tgt=R.byId(S,a.tgt);if(!R.isShip(att))return out;
  const sh=R.isShip(tgt);a.u4=a.u4||{};
  if(rdy(att,'sensorteam')&&!a.u4.sensor&&a.dice.length>1&&free(a).some(([d])=>d.f!=='A'))out.push({k:'u4:sensor',label:'Sensor Team: agota y gasta 1 dado → otro dado pasa a precisión',ai:false});
  if(has(att,'weaponsbatterytechs')&&sh&&!a.u4.wbt&&free(a).some(([d])=>d.f==='A'))out.push({k:'u4:wbt',label:'Weapons Battery Techs: 1 dado de precisión pasa a crítico',ai:!toks(tgt).length});
  if(rdy(att,'caitkenandshollan')&&!a.u4.cs&&free(a).length)out.push({k:'u4:cs',label:'Caitken and Shollan: agota y relanza los dados sin daño de un color',ai:free(a).some(([d])=>dv(d,sh)===0)});
  if(rdy(att,'clonecaptainzak')&&!a.isSalvo&&!a.salvo&&!a.u4.zak&&a.aZone!=='front'&&a.dice.length)out.push({k:'u4:zak',label:'Clone Captain Zak: agota y añade 1 dado de un color ya presente',ai:true});
  {const gu=att.up&&att.up.find(x=>x.id==='gunnerychiefvarnillian');if(gu&&gu.gdie&&sh&&!a.u4.gcv&&free(a).length){const w=free(a).sort((x,y)=>dv(x[0],sh)-dv(y[0],sh))[0];out.push({k:'u4:gcv',label:`Gunnery Chief Varnillian: intercambia 1 dado de tu reserva con el dado de la carta (${gu.gdie.c}/${gu.gdie.f})`,ai:dv(gu.gdie,sh)>dv(w[0],sh)})}}
  if(has(att,'dby827heavyturbolaser')&&!a.u4.dby&&free(a).some(([d])=>d.f!=='H'&&d.f!=='HC'))out.push({k:'u4:dby',label:'DBY-827: 1 dado pasa a impacto',ai:true});
  if(!sh&&has(att,'unity')&&!a.u4.un&&free(a).length&&R.engaged(S,tgt).some(x=>x.owner===att.owner&&!(R.sdef(x).kw||{}).heavy))out.push({k:'u4:un',label:'Unity: relanza 1 dado',ai:free(a).some(([d])=>dv(d,sh)===0)});
  if(!a.u4.tfo&&has(att,'taskforceorgana')&&free(a).length&&S.ships.some(x=>!x.destroyed&&x!==att&&x.owner===att.owner&&rdy(x,'taskforceorgana')&&near(att,x,2)))out.push({k:'u4:tfo',label:'Task Force Organa: agota la copia de otra nave y relanza hasta 2 dados',ai:free(a).some(([d])=>dv(d,sh)===0)});
  if(has(att,'clonegunners')&&a.conTouched&&!a.u4.cg&&S.ships.some(x=>!x.destroyed&&x!==att&&x.owner===att.owner&&x.toks.con>0&&near(x,tgt,4)))out.push({k:'u4:cg',label:'Clone Gunners: descarta 1 ficha Concentrar fuego aliada → +1 dado azul con precisión',ai:true});
  if(!a.u4.h1){const f=S.ships.find(x=>!x.destroyed&&x!==att&&x.owner===att.owner&&has(x,'homeone')&&near(att,x,4));
   if(f&&free(a).some(([d])=>d.f!=='A'&&d.c!=='k'))out.push({k:'u4:h1',label:'Home One: 1 dado pasa a precisión',ai:sh&&toks(tgt).length>0})}
  if(!a.u4.tf){const f=S.ships.find(x=>!x.destroyed&&x!==att&&x.owner===att.owner&&has(x,'torynfarr')&&near(att,x,2));
   if(f&&free(a).some(([d])=>d.c==='b'))out.push({k:'u4:tf',label:'Toryn Farr: relanza 1 dado azul',ai:free(a).some(([d])=>d.c==='b'&&dv(d,sh)===0)})}
  return out};
 const cmd=R.cmdMod;R.cmdMod=function(S,act){if(typeof act.k==='string'&&act.k.startsWith('u4:')){const a=S.atk;if(!a)return {err:'sin ataque'};const att=R.byId(S,a.att),tgt=R.byId(S,a.tgt);const sh=R.isShip(tgt);a.u4=a.u4||{};const w=act.k.slice(3);
   if(w==='sensor'){const u=rdy(att,'sensorteam');if(!u||a.u4.sensor||a.dice.length<2)return {err:'no disponible'};
    const L=free(a).sort((x,y)=>dv(x[0],sh)-dv(y[0],sh));const spend=L[0];const tgtDie=L.filter(([d,i])=>i!==spend[1]&&d.f!=='A').pop()||L.find(([d,i])=>i!==spend[1]);if(!tgtDie)return {err:'no disponible'};
    u.ex=1;a.u4.sensor=1;const ti=tgtDie[1];a.dice[ti]={c:a.dice[ti].c,f:'A'};a.dice.splice(spend[1],1);ev(S,att.owner,'Sensor Team: gasta 1 dado y otro pasa a precisión');return {ok:1}}
   if(w==='wbt'){const i=a.dice.findIndex(d=>!d.fixed&&d.f==='A');if(!has(att,'weaponsbatterytechs')||!sh||i<0||a.u4.wbt)return {err:'no disponible'};a.u4.wbt=1;a.dice[i]={c:a.dice[i].c,f:'C'};ev(S,att.owner,'Weapons Battery Techs: precisión → crítico');return {ok:1}}
   if(w==='cs'){const u=rdy(att,'caitkenandshollan');if(!u||a.u4.cs)return {err:'no disponible'};const col={};free(a).forEach(([d,i])=>{if(dv(d,sh)===0)col[d.c]=(col[d.c]||0)+1});
    const c=Object.keys(col).sort((x,y)=>col[y]-col[x])[0]||free(a)[0][0].c;u.ex=1;a.u4.cs=1;let n=0;free(a).forEach(([d,i])=>{if(d.c===c&&dv(d,sh)===0){rr(S,a,i);n++}});ev(S,att.owner,`Caitken and Shollan: relanza ${n} dado(s) ${c}`);return {ok:1}}
   if(w==='gcv'){const gu=att.up&&att.up.find(x=>x.id==='gunnerychiefvarnillian');if(!gu||!gu.gdie||!sh||a.u4.gcv||!free(a).length)return {err:'no disponible'};const [d,i]=free(a).sort((x,y)=>dv(x[0],sh)-dv(y[0],sh))[0];a.u4.gcv=1;const t=gu.gdie;gu.gdie={c:d.c,f:d.f};a.dice[i]={c:t.c,f:t.f};ev(S,att.owner,'Gunnery Chief Varnillian: intercambia un dado con el de la carta');return {ok:1}}
   if(w==='zak'){const u=rdy(att,'clonecaptainzak');if(!u||a.isSalvo||a.salvo||a.u4.zak||a.aZone==='front'||!a.dice.length)return {err:'no disponible'};a.u4.zak=1;u.ex=1;const c=bestColor(a,sh);a.dice.push(R.rollDie(S,c));ev(S,att.owner,`Clone Captain Zak: añade 1 dado ${c}`);return {ok:1}}
   if(w==='dby'){const L=free(a).filter(([d])=>d.f!=='H'&&d.f!=='HC').sort((x,y)=>dv(x[0],sh)-dv(y[0],sh));if(!has(att,'dby827heavyturbolaser')||!L.length||a.u4.dby)return {err:'no disponible'};a.u4.dby=1;const i=L[0][1];a.dice[i]={c:a.dice[i].c,f:'H'};ev(S,att.owner,'DBY-827: 1 dado pasa a impacto');return {ok:1}}
   if(w==='un'){const L=free(a).sort((x,y)=>dv(x[0],sh)-dv(y[0],sh));if(!has(att,'unity')||sh||!L.length||a.u4.un)return {err:'no disponible'};a.u4.un=1;rr(S,a,L[0][1]);ev(S,att.owner,'Unity: relanza 1 dado');return {ok:1}}
   if(w==='tfo'){const f=S.ships.find(x=>!x.destroyed&&x!==att&&x.owner===att.owner&&rdy(x,'taskforceorgana')&&near(att,x,2));if(!has(att,'taskforceorgana')||!f||a.u4.tfo)return {err:'no disponible'};a.u4.tfo=1;rdy(f,'taskforceorgana').ex=1;const L=free(a).sort((x,y)=>dv(x[0],sh)-dv(y[0],sh)).slice(0,2);L.forEach(([d,i])=>rr(S,a,i));ev(S,att.owner,`Task Force Organa: agota la copia de ${R.def(f).name} y relanza ${L.length} dado(s)`);return {ok:1}}
   if(w==='cg'){const f=S.ships.find(x=>!x.destroyed&&x!==att&&x.owner===att.owner&&x.toks.con>0&&near(x,tgt,4));if(!has(att,'clonegunners')||!a.conTouched||a.u4.cg||!f)return {err:'no disponible'};a.u4.cg=1;f.toks.con--;a.dice.push({c:'b',f:'A'});ev(S,att.owner,'Clone Gunners: descarta una ficha Concentrar fuego aliada y añade 1 dado azul con precisión');return {ok:1}}
   if(w==='h1'){const f=S.ships.find(x=>!x.destroyed&&x!==att&&x.owner===att.owner&&has(x,'homeone')&&near(att,x,4));const L=free(a).filter(([d])=>d.f!=='A'&&d.c!=='k').sort((x,y)=>dv(x[0],sh)-dv(y[0],sh));if(!f||!L.length||a.u4.h1)return {err:'no disponible'};a.u4.h1=1;const i=L[0][1];a.dice[i]={c:a.dice[i].c,f:'A'};ev(S,att.owner,'Home One: 1 dado pasa a precisión');return {ok:1}}
   if(w==='tf'){const f=S.ships.find(x=>!x.destroyed&&x!==att&&x.owner===att.owner&&has(x,'torynfarr')&&near(att,x,2));const L=free(a).filter(([d])=>d.c==='b').sort((x,y)=>dv(x[0],sh)-dv(y[0],sh));if(!f||!L.length||a.u4.tf)return {err:'no disponible'};a.u4.tf=1;rr(S,a,L[0][1]);ev(S,att.owner,'Toryn Farr: relanza 1 dado azul');return {ok:1}}
   return {err:'no disponible'}}
  return cmd?cmd.call(this,S,act):{err:'no disponible'}};
 /* Admiral Titus: al inicio de la primera ronda cambia la velocidad de una nave enemiga (automático: la más rápida baja 1; si todas están a 1, la más lenta sube) */
 const cad=R.cmdAfterDeploy;R.cmdAfterDeploy=function(S){if(cad)cad.call(this,S);
  for(const s of S.ships){if(s.destroyed)continue;for(const [k,t] of [['endeavor','contain'],['unity','redirect'],['amity','evade'],['concord','salvo']])if(has(s,k)){s.def=s.def||[];s.def.push({t,st:'ready'});ev(S,s.owner,`${R.def(s).name}: ${G.UPG[k].name} gana una ficha de defensa ${t}`)}}
  for(const s of S.ships){if(s.destroyed||!has(s,'admiraltitus'))continue;const en=S.ships.filter(e=>!e.destroyed&&e.owner!==s.owner);if(!en.length)continue;
   const e=en.slice().sort((x,y)=>y.speed-x.speed)[0];if(e.speed>1){e.speed--;ev(S,s.owner,`${R.def(s).name}: Admiral Titus reduce la velocidad de ${R.def(e).name} a ${e.speed}`)}}};
 /* Reparar: Engineering Team (+1) y Redemption (+1 por nave amiga con la carta a distancia 1–5, incluida la propia) */
 const rp=R.repairPoints;R.repairPoints=function(S,useDial,useTok){let p=rp.call(this,S,useDial,useTok);if(!p)return p;const s=R.byId(S,S.act.ship);
  if(has(s,'engineeringteam'))p+=1;
  if(has(s,'moncalamariexodusfleet')){if(S.act.mcx){p+=2}else{const f=S.ships.find(x=>!x.destroyed&&x!==s&&x.owner===s.owner&&rdy(x,'moncalamariexodusfleet')&&near(s,x,3));if(f){rdy(f,'moncalamariexodusfleet').ex=1;S.act.mcx=f.id;p+=2;ev(S,s.owner,`${R.def(s).name}: Mon Calamari Exodus Fleet agota la copia de ${R.def(f).name}: +2 de ingeniería`)}}}
  for(const f of S.ships)if(!f.destroyed&&f.owner===s.owner&&has(f,'redemption')&&(f===s||near(s,f,4)))p+=1;return p};
 /* Vector: +1 velocidad a escuadrones sin Heavy activados con el comando Escuadrón */
 const sm=R.sqMove;R.sqMove=function(S,x,y){const a=S.sqAct;let undo=null,orig=0;
  if(a){const q=R.byId(S,a.id);if(q){const d=R.sdef(q);
   if(a.sp4&&d.sp<4){undo=d;orig=d.sp;d.sp=4}
   else if(a.byCmd&&S.cmdSq){const sh=R.byId(S,S.cmdSq.ship);if(sh&&has(sh,'vector')&&!d.kw.heavy&&d.sp<5){undo=d;orig=d.sp;d.sp=d.sp+1}}}}
  try{return sm.call(this,S,x,y)}finally{if(undo)undo.sp=orig}};
 /* Independence: cada escuadrón activado con el comando puede subir su velocidad a 4 (entonces no puede atacar) */
 R.promptH.u4indep={apply(S,q,sel){const a=S.sqAct;if(sel[0]!=='yes'||!a||a.id!==q.data.id)return;a.sp4=true;a.noAtk=true;ev(S,q.p,`${R.sdef(R.byId(S,a.id)).name}: Independence sube su velocidad a 4 (no podrá atacar)`)},ai(S,q){return ['no']}};
 const sac=R.sqActivateCmd;R.sqActivateCmd=function(S,id){const r=sac.call(this,S,id);if(!r||!r.ok||!S.cmdSq)return r;const sh=R.byId(S,S.cmdSq.ship),q=R.byId(S,id);
  if(sh&&q&&has(sh,'independence')&&R.sdef(q).sp<4&&!S.ask)R.decide(S,{p:sh.owner,kind:'u4indep',title:`${R.sdef(q).name}: Independence (velocidad 4, sin atacar)`,data:{id},opts:[{id:'yes',label:'Velocidad 4 y no atacar'},{id:'no',label:'Normal'}]});return r};
 const sca=R.sqCanAttack;R.sqCanAttack=function(S){const a=S.sqAct;if(a&&a.noAtk)return false;return sca.call(this,S)};
 const sat=R.sqAttackTargets;R.sqAttackTargets=function(S){const a=S.sqAct;if(a&&a.noAtk)return [];return sat.call(this,S)};
 /* Instructor Goran: contraataque de escuadrones amigos sin Heavy a distancia 1–2 */
 R.counterOf=function(S,q){const base=(R.sdef(q).kw.counter)||0;if(R.sdef(q).kw.heavy)return base;
  const g=S.ships.some(s=>!s.destroyed&&s.owner===q.owner&&has(s,'instructorgoran')&&G.polyDist(R.basePoly(s),G.circlePoly(q.x,q.y,M.SQ_R))<=M.DIST[1]);return g?base+1:base};
 /* Suppressor: tras acabar su activación una nave enemiga a distancia 1–3, agota 1 ficha de defensa suya (la de mayor valor) */
 const ea=R.endActivation;R.endActivation=function(S){const s=S.act&&R.byId(S,S.act.ship);const r=ea.call(this,S);
  if(r&&r.ok&&s&&!s.destroyed){for(const f of S.ships){if(f.destroyed||f.owner===s.owner||!has(f,'suppressor')||!near(f,s,2))continue;
    const order=['brace','redirect','evade','scatter','contain','salvo'];const t=(s.def||[]).filter(x=>x.st==='ready').sort((x,y)=>order.indexOf(x.t)-order.indexOf(y.t))[0];
    if(t){t.st='exh';ev(S,f.owner,`${R.def(f).name}: Suppressor agota una ficha de ${t.t} de ${R.def(s).name}`)}}}
  return r};
 /* Cambio de comando antes de revelar (se pregunta al activar; la IA solo cambia un dial Concentrar sin ficha equivalente) */
 const LI={weaponsliaison:[['sq','Escuadrón'],['con','Concentrar fuego']],defenseliaison:[['nav','Navegar'],['rep','Reparar']]};
 const CH={navigationofficer:['nav','Navegar'],engineeringcaptain:['rep','Reparar'],tacticalexpert:['con','Concentrar fuego']};
 R.promptH.u4dial={apply(S,q,sel){const s=R.byId(S,q.data.ship);if(!s||sel[0]==='no'||!s.dials||!s.dials.length)return;
   if(sel[0]==='sfo'){const u=s.up.find(x=>x.id==='skilledfirstofficer');if(!u)return;s.up.splice(s.up.indexOf(u),1);const d=s.dials.shift();ev(S,q.p,`${R.def(s).name}: Skilled First Officer descarta el dial superior (${d})`);return}
   if(sel[0].startsWith('li:')){const [,k,d]=sel[0].split(':');const tk=['nav','sq','rep','con'].filter(x=>s.toks[x]>0&&!G.SLOT.tokBan(s.up.map(z=>z.id),(G.UPG[k]||{}).type)).sort((x,y)=>(y===d)-(x===d)).pop();if(!has(s,k)||!tk)return;s.toks[tk]--;const old=s.dials[0];s.dials[0]=d;ev(S,q.p,`${R.def(s).name}: ${G.UPG[k].name} gasta una ficha ${tk} y cambia el dial ${old} por ${d}`);return}
   const c=CH[sel[0]];if(!c||!has(s,sel[0]))return;const old=s.dials[0];s.dials[0]=c[0];ev(S,q.p,`${R.def(s).name}: ${G.UPG[sel[0]].name} cambia el dial ${old} por ${c[1]}`)},
  ai(S,q){const s=R.byId(S,q.data.ship);const d=s&&s.dials&&s.dials[0];if(d!=='con')return ['no'];const o=q.opts.find(x=>x.id!=='no'&&x.id!=='sfo'&&!x.id.startsWith('li:')&&CH[x.id][0]!==d&&!(s.toks[CH[x.id][0]]>0));return [o?o.id:'no']}};
 const ua4=R.upActivate;R.upActivate=function(S,s){if(ua4)ua4.call(this,S,s);
  if(S.ask||!s.dials||!s.dials.length)return;const opts=[];
  for(const k of Object.keys(CH))if(has(s,k)&&s.dials[0]!==CH[k][0])opts.push({id:k,label:`${G.UPG[k].name}: cambiar el dial a ${CH[k][1]}`});
  for(const k of Object.keys(LI))if(has(s,k)&&['nav','sq','rep','con'].some(x=>s.toks[x]>0))for(const [d,n] of LI[k])if(s.dials[0]!==d)opts.push({id:`li:${k}:${d}`,label:`${G.UPG[k].name}: gastar 1 ficha y cambiar el dial a ${n}`});
  if(has(s,'skilledfirstofficer')&&s.dials.length>1)opts.push({id:'sfo',label:'Skilled First Officer: descartar el dial superior'});
  if(opts.length){opts.push({id:'no',label:'No usar'});R.decide(S,{p:s.owner,kind:'u4dial',title:`${R.def(s).name}: antes de revelar el comando`,data:{ship:s.id},opts})}};
 R.promptH.u4dcap={apply(S,q,sel){const s=R.byId(S,q.data.ship);if(sel[0]!=='yes'||!s)return;const u=s.up.find(x=>x.id==='disposablecapacitors');if(!u)return;s.up.splice(s.up.indexOf(u),1);s.dcapRound=S.round;ev(S,q.p,`${R.def(s).name}: Disposable Capacitors permite dados azules a alcance largo esta ronda`)},
  ai(S,q){const s=R.byId(S,q.data.ship);const e=S.ships.some(x=>!x.destroyed&&x.owner!==s.owner&&G.polyDist(R.basePoly(s),R.basePoly(x))>M.DIST[1]&&G.polyDist(R.basePoly(s),R.basePoly(x))<=M.DIST[2]*1.6);return [e?'yes':'no']}};
 const ua5=R.upActivate;R.upActivate=function(S,s){if(ua5)ua5.call(this,S,s);
  if(S.ask||!has(s,'disposablecapacitors')||R.def(s).size==='large'||R.def(s).size==='huge')return;
  R.decide(S,{p:s.owner,kind:'u4dcap',title:`${R.def(s).name}: ¿descartar Disposable Capacitors (dados azules a alcance largo esta ronda)?`,data:{ship:s.id},opts:[{id:'yes',label:'Sí'},{id:'no',label:'No'}]})};
 R.fireCtl=function(S,att){const u=att&&R.isShip(att)?rdy(att,'firecontrolteam'):null;if(!u)return false;u.ex=1;ev(S,att.owner,`${R.def(att).name}: Fire-Control Team resuelve un efecto crítico adicional`);return true};
 const ur4=R.upReveal;R.upReveal=function(S,s){if(ur4)ur4.call(this,S,s);const d=s.rev;if(!d)return;
  for(const f of S.ships){if(f===s||f.destroyed||f.owner!==s.owner)continue;const u=rdy(f,'commandantaresko');if(!u||!near(f,s,2)||f.toks[d]>0)continue;
   const cm=['nav','sq','rep','con'];if(cm.filter(k=>f.toks[k]>0).length>=(R.tokCap?R.tokCap(f):R.def(f).cmd))continue;u.ex=1;f.toks[d]=1;ev(S,f.owner,`${R.def(f).name}: Commandant Aresko gana una ficha de comando ${d}`)}};
 const rs4=R.rieekanSave;R.rieekanSave=function(S,o){if(rs4&&rs4.call(this,S,o))return true;
  if(R.isShip(o)||o.rhd)return false;const d=R.sdef(o);if(d.uniq||!d.kw||!d.kw.swarm)return false;
  const sh=S.ships.find(x=>!x.destroyed&&x.owner===o.owner&&rdy(x,'reservehangardeck')&&G.polyDist(R.basePoly(x),G.circlePoly(o.x,o.y,M.SQ_R))<=M.DIST[4]);if(!sh)return false;
  const u=rdy(sh,'reservehangardeck');const ox=o.x,oy=o.y;let ok=false;
  for(let r=0;r<60&&!ok;r++){const rad=Math.hypot(sh.x-ox,sh.y-oy)||1;for(let k=0;k<24&&!ok;k++){const ang=Math.atan2(oy-sh.y,ox-sh.x)+k*0.5236*(k%2?1:-1)*Math.ceil(k/2)/6;const dist=rad>0?r*6+20:20;
    const x=sh.x+Math.cos(ang)*(20+r*6),y=sh.y+Math.sin(ang)*(20+r*6);o.x=x;o.y=y;if(G.polyDist(R.basePoly(sh),G.circlePoly(x,y,M.SQ_R))<=M.DIST[0]&&x>M.SQ_R&&y>M.SQ_R&&x<M.W-M.SQ_R&&y<M.H-M.SQ_R&&!R.sqBlocked(S,o,x,y)&&!R.engaged(S,o).length){R.nudgeSq&&R.nudgeSq(S,o);if(!R.engaged(S,o).length&&G.polyDist(R.basePoly(sh),G.circlePoly(o.x,o.y,M.SQ_R))<=M.DIST[0])ok=true}}}
  if(!ok){o.x=ox;o.y=oy;return false}
  sh.up.splice(sh.up.indexOf(u),1);o.hull=2;o.activated=true;o.rhd=true;ev(S,o.owner,`${R.def(sh).name}: Reserve Hangar Deck salva a ${d.name} (casco 2)`);return true};
 R.promptH.u4swift={apply(S,q,sel){const s=R.byId(S,q.data.ship);if(!s||!has(s,'swiftreturn'))return;
   if(sel[0]==='speed'){s.freeSp=(s.freeSp||0)+1;ev(S,q.p,`${R.def(s).name}: Swift Return permite cambiar la velocidad en 1`)}
   else if(sel[0]==='yaw'){s.yawPlus=true;ev(S,q.p,`${R.def(s).name}: Swift Return aumenta 1 valor de giro en 1`)}},
  ai(S,q){return [q.opts.some(o=>o.id==='yaw')?'yaw':'no']}};
 const ur6=R.upReveal;R.upReveal=function(S,s){if(ur6)ur6.call(this,S,s);
  if(S.ask||!has(s,'swiftreturn')||!(S.obstacles||[]).some(o=>G.polyDist(R.basePoly(s),o.poly)<=M.DIST[1]))return;
  R.decide(S,{p:s.owner,kind:'u4swift',title:`${R.def(s).name}: Swift Return (cerca de un obstáculo)`,data:{ship:s.id},opts:[{id:'speed',label:'Cambiar la velocidad en 1'},{id:'yaw',label:'Aumentar 1 valor de giro en 1'},{id:'no',label:'No usar'}]})};
 R.promptH.u4rs={apply(S,q,sel){const att=R.byId(S,q.data.att),d=R.byId(S,q.data.tgt);if(!att||!d||d.destroyed||!sel.length||sel[0]==='no'||!has(att,'ruthlessstrategists'))return;const f=R.byId(S,+sel[0]);if(!f||f.destroyed)return;
   f.hull-=1;if(f.hull<=0){f.hull=0;R.destroySq(S,f)}d.hull-=1;if(d.hull<=0){d.hull=0;R.destroySq(S,d)}ev(S,q.p,`${R.def(att).name}: Ruthless Strategists daña a ${R.sdef(f).name} amigo y el defensor sufre 1 de daño`)},
  ai(S,q){const d=R.byId(S,q.data.tgt);if(!d)return ['no'];const best=q.opts.filter(o=>o.id!=='no').map(o=>[o,R.byId(S,+o.id)]).filter(x=>x[1]&&(x[1].hull>=3||d.hull<=1)).sort((x,y)=>y[1].hull-x[1].hull)[0];return [best&&d.hull<=2?best[0].id:'no']}};
 const pd4=R.upAttackDone;R.upAttackDone=function(S,att,tgt,total,a){if(pd4)pd4.call(this,S,att,tgt,total,a);
  if(S.ask||!R.isShip(att)||R.isShip(tgt)||tgt.destroyed||!has(att,'ruthlessstrategists'))return;
  const fr=R.engaged(S,tgt).filter(x=>x.owner===att.owner&&!x.destroyed);if(!fr.length)return;
  R.decide(S,{p:att.owner,kind:'u4rs',title:`${R.def(att).name}: Ruthless Strategists (1 daño a un escuadrón amigo trabado → 1 daño al defensor)`,data:{att:att.id,tgt:tgt.id},opts:[...fr.map(x=>({id:String(x.id),label:`${R.sdef(x).name} (casco ${x.hull})`})),{id:'no',label:'No usar'}]})};
 R.promptH.u4so={apply(S,q,sel){const s=R.byId(S,q.data.ship);if(sel[0]!=='yes'||!s||!s.dials||!s.dials.length)return;const u=s.up.find(x=>x.id==='supportofficer');if(!u)return;s.up.splice(s.up.indexOf(u),1);const n=s.dials.length;s.dials=[];ev(S,q.p,`${R.def(s).name}: Support Officer descarta ${n} dial(es) de comando`)},ai(S,q){return ['no']}};
 const rb4=R.cmdRoundBegin;R.cmdRoundBegin=function(S){if(rb4)rb4.call(this,S);
  for(const s of S.ships){if(S.ask)break;if(s.destroyed||!has(s,'supportofficer')||!s.dials||!s.dials.length)continue;
   R.decide(S,{p:s.owner,kind:'u4so',title:`${R.def(s).name}: ¿descartar Support Officer para descartar todos tus diales de comando?`,data:{ship:s.id},opts:[{id:'yes',label:'Sí'},{id:'no',label:'No'}]})}};
 const spe=R.sqPhaseEnd;R.sqPhaseEnd=function(S){
  for(const f of S.ships){if(f.destroyed||!has(f,'wedgeantilles')||!(f.toks.sq>0))continue;
   const c=S.sqs.filter(q=>!q.destroyed&&!q.reserve&&q.owner===f.owner&&!R.sdef(q).uniq&&!(R.sdef(q).kw||{}).strategic&&G.polyDist(R.basePoly(f),G.circlePoly(q.x,q.y,M.SQ_R))<=M.DIST[4]).sort((x,y)=>R.engaged(S,y).length-R.engaged(S,x).length).slice(0,3);
   if(!c.length||!R.engaged(S,c[0]).length)continue;f.toks.sq--;c.forEach(q=>{q.cloakRound=S.round});ev(S,f.owner,`${R.def(f).name}: Wedge Antilles otorga Cloak a ${c.length} escuadrón(es)`)}
  if(spe)spe.call(this,S)};
 /* Pursuant: al revelar */
 R.promptH.u4purs={apply(S,q,sel){const s=R.byId(S,q.data.ship);if(sel[0]!=='yes'||!s)return;const u=s.up.find(x=>x.id==='pursuant');if(!u)return;s.up.splice(s.up.indexOf(u),1);s.psq=true;ev(S,q.p,`${R.def(s).name}: Pursuant descartada, resolverá además un comando Escuadrón`)},
  ai(S,q){const s=R.byId(S,q.data.ship);const ok=s&&S.sqs.some(x=>!x.destroyed&&x.owner===s.owner&&!x.activated);return [ok?'yes':'no']}};
 const ur7=R.upReveal;R.upReveal=function(S,s){if(ur7)ur7.call(this,S,s);
  if(S.ask||!has(s,'pursuant')||s.rev==='sq')return;R.decide(S,{p:s.owner,kind:'u4purs',title:`${R.def(s).name}: ¿descartar Pursuant para resolver además un comando Escuadrón?`,data:{ship:s.id},opts:[{id:'yes',label:'Sí'},{id:'no',label:'No'}]})};
 /* Implacable: reduce el daño a aliados cercanos con escudos frontales */
 R.dmgReduce=function(S,att,tgt,a,total){
  if(R.isShip(tgt)){const dl=rdy(tgt,'majorderlin');if(dl&&total>0){dl.ex=1;total-=1;ev(S,tgt.owner,`${R.def(tgt).name}: Major Derlin reduce el daño en 1`)}
   if(has(tgt,'commandergherant')&&R.isShip(att)){a.contain=true;a.noCritFx=true}}
  for(const f of S.ships){if(total<=0)break;if(f.destroyed||f===tgt||f.owner!==tgt.owner)continue;const u=rdy(f,'implacable');if(!u||!(f.shields.front>0))continue;
   const d=R.isShip(tgt)?G.polyDist(R.basePoly(f),R.basePoly(tgt)):G.polyDist(R.basePoly(f),G.circlePoly(tgt.x,tgt.y,M.SQ_R));if(d>M.DIST[1])continue;
   const n=Math.min(a&&a.implChoice&&a.implChoice[f.id]!==undefined?a.implChoice[f.id]:2,f.shields.front,total);if(n<=0)continue;u.ex=1;f.shields.front-=n;total-=n;ev(S,f.owner,`${R.def(f).name}: Implacable gasta ${n} escudo(s) frontal(es) y reduce el daño en ${n}`)}
  return total};
 /* Clone Gunners: modificación al gastar Concentrar fuego */
 /* Tantive IV: la ficha de comando puede ganarla otra nave */
 const dtt=R.dialToToken;R.promptH.u4tant={apply(S,q,sel){const s=R.byId(S,q.data.ship);if(!s||!S.act||S.act.ship!==s.id)return;const c=q.data.c;
   if(sel[0]==='self'||!sel.length){dtt.call(R,S);return}const f=R.byId(S,+sel[0]);if(!f||f.destroyed){dtt.call(R,S);return}
   s.revUsed=true;f.toks[c]=1;R.tokOver(S,f,c)
   ev(S,q.p,`${R.def(s).name}: Tantive IV da la ficha de ${c} a ${R.def(f).name}`)},
  ai(S,q){return ['self']}};
 R.dialToToken=function(S){const s=R.byId(S,S.act&&S.act.ship);if(s&&!S.ask&&S.act.step==='reveal'&&s.rev&&!s.revUsed&&has(s,'tantiveiv')){const c=s.rev;
   const fr=S.ships.filter(f=>!f.destroyed&&f!==s&&f.owner===s.owner&&!(f.toks[c]>0)&&near(s,f,4));
   if(fr.length){R.decide(S,{p:s.owner,kind:'u4tant',title:`${R.def(s).name}: Tantive IV — ¿quién gana la ficha de ${c}?`,data:{ship:s.id,c},opts:[{id:'self',label:'Esta nave'},...fr.map(f=>({id:String(f.id),label:R.def(f).name}))],noSkip:true});return {ok:1}}}
  return dtt.call(this,S)};
 /* Resolute: fichas en la carta; Vanguard: sustituir ficha de defensa */
 R.promptH.u4vang={apply(S,q,sel){const s=R.byId(S,q.data.ship);if(!s||!sel.length||sel[0]==='no'||!has(s,'vanguard'))return;const t=s.def[+sel[0]];if(!t||t.t==='redirect')return;ev(S,q.p,`${R.def(s).name}: Vanguard sustituye ${t.t} por Redirigir`);t.t='redirect'},
  ai(S,q){const order=['salvo','contain','scatter','brace','evade'];const s=R.byId(S,q.data.ship);const o=q.opts.filter(x=>x.id!=='no'&&x.id!=='none'&&s.def[+x.id]).sort((x,y)=>order.indexOf(s.def[+x.id].t)-order.indexOf(s.def[+y.id].t))[0];return [o?o.id:'no']}};
 const cad2=R.cmdAfterDeploy;R.cmdAfterDeploy=function(S){if(cad2)cad2.call(this,S);
  for(const s of S.ships){if(s.destroyed)continue;if(has(s,'resolute'))s.resTok=['nav','sq','rep','con'];
   if(has(s,'vanguard')&&!S.ask&&(s.def||[]).some(t=>t.t!=='redirect'))R.decide(S,{p:s.owner,kind:'u4vang',title:`${R.def(s).name}: Vanguard — ¿sustituir una ficha de defensa por Redirigir?`,data:{ship:s.id},opts:[...s.def.map((t,i)=>({id:String(i),label:t.t})).filter(o=>s.def[+o.id].t!=='redirect'),{id:'no',label:'No'}]})}};
 const ea2=R.endActivation;R.endActivation=function(S){const s=R.byId(S,S.act&&S.act.ship);if(s&&s.resTok&&s.rev&&s.revUsed&&s.resTok.includes(s.rev)&&!(s.toks[s.rev]>0)&&!faceupLS(s)){const c=s.rev;
   const n=['nav','sq','rep','con'].filter(k=>s.toks[k]>0).length;if(n<(R.tokCap?R.tokCap(s):R.def(s).cmd)){s.resTok.splice(s.resTok.indexOf(c),1);s.toks[c]=1;ev(S,s.owner,`${R.def(s).name}: Resolute pasa su ficha ${c} de la carta a la nave`)}}
  return ea2.call(this,S)};
 const faceupLS=s=>(s.dmg||[]).some(c=>c.up&&c.n==='Life Support Failure');
 /* Gherant: se descarta tras atacar a una nave */
 const pd5=R.upAttackDone;R.upAttackDone=function(S,att,tgt,total,a){if(pd5)pd5.call(this,S,att,tgt,total,a);
  if(R.isShip(att)&&R.isShip(tgt)){const u=(att.up||[]).find(x=>x.id==='commandergherant');if(u){att.up.splice(att.up.indexOf(u),1);ev(S,att.owner,`${R.def(att).name}: Commander Gherant se descarta tras atacar`)}}};
 R.dmgAdd=function(S,att,tgt,a,total){if(has(att,'sw7ionbatteries')){const bA=a.dice.filter(d=>d.c==='b'&&d.f==='A').length,oA=a.dice.filter(d=>d.c!=='b'&&d.f==='A').length;const n=Math.max(0,bA-Math.max(0,(a.locked||[]).length-oA));if(n){ev(S,att.owner,`SW-7 Ion Batteries: +${n} de daño`);return total+n}}return total};
 /* Engine Techs / Quantum Storm: maniobra extra de velocidad 1 */
 const mv0=R.maneuver;
 const xmCard=s=>rdy(s,'enginetechs')||rdy(s,'quantumstorm');
 R.promptH.u4xm={apply(S,q,sel){const s=R.byId(S,q.data.ship);if(!s||s.destroyed||!S.act||sel[0]==='no'||!sel.length)return;const u=xmCard(s);if(!u)return;
  const clicks=[sel[0]==='l'?-1:sel[0]==='r'?1:0];if(clicks[0]&&u.id!=='enginetechs')return;const prev=S.act.step,sp0=s.speed;
  R._xm=true;let okc;try{okc=R.validateCourse(s,1,clicks,null)}finally{R._xm=false}if(!okc)return;u.ex=1;S.act.step='move';const o1=R.maneuverOptions;R.maneuverOptions=()=>[1];
  let r;R._xm=true;R._xmDial=sp0;try{r=mv0.call(R,S,{speed:1,clicks})}finally{R.maneuverOptions=o1;R._xm=false;R._xmDial=null}
  if(!s.destroyed){s.speed=sp0;S.act.step=prev}else S.act.step=prev;
  ev(S,s.owner,`${R.def(s).name}: ${G.UPG[u.id].name} ejecuta una maniobra extra de velocidad 1`);
  if(r&&r.ok&&r.speed<1&&has(s,'enginetechs')){const e=s.up.find(x=>x.id==='enginetechs');if(e)e.ex=1}},
  ai(S,q){const s=R.byId(S,q.data.ship);if(!s)return ['no'];const p=R.poseAfter(s,1,[0]);const M2=G.MM;if(p.x<150||p.y<150||p.x>M2.W-150||p.y>M2.H-150)return ['no'];
   const en=S.ships.filter(e=>!e.destroyed&&e.owner!==s.owner);if(!en.length)return ['no'];const d=o=>Math.hypot(o.x-p.x,o.y-p.y);const d0=Math.min(...en.map(e=>Math.hypot(e.x-s.x,e.y-s.y))),d1=Math.min(...en.map(d));
   if(S.ships.some(o=>!o.destroyed&&o!==s&&Math.hypot(o.x-p.x,o.y-p.y)<150))return ['no'];return d1<d0?['s']:['no']}};
 R.maneuver=function(S,opts){const s=S.act&&R.byId(S,S.act.ship);const r=mv0.call(this,S,opts);
  if(!s||!r||!r.ok||s.destroyed||s._xmBusy)return r;
  if(r.speed<opts.speed){const e=rdy(s,'enginetechs');if(e){e.ex=1;ev(S,s.owner,`${R.def(s).name}: Engine Techs se agota al solapar una nave`)}}
  const u=xmCard(s);if(u){const o=[{id:'s',label:'Recto'}];if(u.id==='enginetechs'){R._xm=true;const y=(R.yawList(s,1,null)[0]||0);R._xm=false;if(y>0)o.push({id:'l',label:'Giro a babor'},{id:'r',label:'Giro a estribor'})}
   R.decide(S,{p:s.owner,kind:'u4xm',title:`${R.def(s).name}: ${G.UPG[u.id].name} — ¿ejecutar una maniobra extra de velocidad 1?`,data:{ship:s.id},opts:o})}
  return r};
 /* Minas de proximidad: Proximity Mines y Sabine Wren (colocación automática) */
 const placeMine=(S,owner,cond)=>{S.mines=S.mines||[];const W=M.W,H=M.H;const en=S.ships.filter(e=>!e.destroyed&&e.owner!==owner);let best=null,bs=1e9;
  for(let k=0;k<400;k++){const x=20+S.rn()*(W-40),y=20+S.rn()*(H-40);const cp=G.circlePoly(x,y,1);
   if(S.mines.some(m=>Math.hypot(m.x-x,m.y-y)<=M.DIST[0]+2))continue;if(!cond(cp,x,y,en))continue;
   const sc=en.length?Math.min(...en.map(e=>Math.hypot(e.x-x,e.y-y))):0;if(sc<bs){bs=sc;best={x,y}}}
  if(best)S.mines.push({x:best.x,y:best.y,owner});return !!best};
 const adp=R.cmdAfterDeploy;R.cmdAfterDeploy=function(S){if(adp)adp.call(this,S);
  for(const s of S.ships){if(s.destroyed)continue;const u=s.up&&s.up.find(x=>x.id==='proximitymines');if(!u)continue;s.up=s.up.filter(x=>x!==u);const n=Math.floor((R.def(s).eng||0)/2);let k=0;
   if(R.isHuman&&R.isHuman(S,s.owner)&&n>0){R.mineAsk(S,s.owner,'pm',n,s.id);continue}
   for(let i=0;i<n;i++)if(placeMine(S,s.owner,(cp,x,y,en)=>en.every(e=>G.polyDist(R.basePoly(e),cp)>M.DIST[4])))k++;
   ev(S,s.owner,`${R.def(s).name}: Proximity Mines coloca ${k} ficha(s) de mina`)}};
 const condFor=kind=>kind==='pm'?(cp,x,y,en)=>en.every(e=>G.polyDist(R.basePoly(e),cp)>M.DIST[4]):(cp,x,y,en)=>S0().obstacles.some(o=>G.polyDist(o.poly,cp)<=M.DIST[1])&&en.every(e=>G.polyDist(R.basePoly(e),cp)>M.DIST[2]);
 let S0v=null;const S0=()=>S0v;
 R.mineAsk=function(S,owner,kind,left,shipId){S0v=S;S.mines=S.mines||[];const en=S.ships.filter(e=>!e.destroyed&&e.owner!==owner),cond=condFor(kind),cells={};
  for(let k=0;k<900;k++){const x=20+S.rn()*(M.W-40),y=20+S.rn()*(M.H-40);if(S.mines.some(m=>Math.hypot(m.x-x,m.y-y)<=M.DIST[0]+2))continue;const cp=G.circlePoly(x,y,1);if(!cond(cp,x,y,en))continue;
   const c=Math.min(2,(x/M.W*3)|0),r=Math.min(2,(y/M.H*3)|0),key=r*3+c;const d=en.length?Math.min(...en.map(e=>Math.hypot(e.x-x,e.y-y))):0;if(!cells[key]||d<cells[key].d)cells[key]={x,y,d}}
  const keys=Object.keys(cells);if(!keys.length)return;S.mineC=keys.map(k=>cells[k]);
  R.decide(S,{p:owner,kind:'u4mine',title:kind==='pm'?`Proximity Mines: coloca una ficha de mina (${left} restantes)`:'Sabine Wren: ¿colocar una ficha de mina descartando la carta?',data:{kind,left,ship:shipId},
   opts:keys.map((k,i)=>({id:String(i),label:`Fila ${((k/3)|0)+1}, columna ${k%3+1} (a ${Math.round(cells[k].d)} del enemigo más cercano)`})),noSkip:kind==='pm'})};
 R.promptH.u4mine={apply(S,q,sel){const c=(S.mineC||[])[+sel[0]];if(!c)return;S.mines.push({x:c.x,y:c.y,owner:q.p});const sh=R.byId(S,q.data.ship);
   if(q.data.kind==='sw'&&sh){sh.up=sh.up.filter(x=>x.id!=='sabinewren');ev(S,q.p,`${R.def(sh).name}: Sabine Wren se descarta y coloca una ficha de mina`)}
   else ev(S,q.p,'Proximity Mines: ficha de mina colocada');
   if(q.data.kind==='pm'&&q.data.left>1)R.mineAsk(S,q.p,'pm',q.data.left-1,q.data.ship)},ai(S,q){return [q.opts[0].id]}};
 const css=R.cmdShipStart;R.cmdShipStart=function(S){if(css)css.call(this,S);
  for(const s of S.ships){if(s.destroyed)continue;const u=s.up&&s.up.find(x=>x.id==='sabinewren');if(!u)continue;
   if(R.isHuman&&R.isHuman(S,s.owner)){R.mineAsk(S,s.owner,'sw',1,s.id);continue}
   if(placeMine(S,s.owner,(cp,x,y,en)=>S.obstacles.some(o=>G.polyDist(o.poly,cp)<=M.DIST[1])&&en.every(e=>G.polyDist(R.basePoly(e),cp)>M.DIST[2]))){s.up=s.up.filter(x=>x!==u);ev(S,s.owner,`${R.def(s).name}: Sabine Wren se descarta y coloca una ficha de mina`)}}};
 /* Captain Needa */
 const adn=R.cmdAfterDeploy;R.cmdAfterDeploy=function(S){if(adn)adn.call(this,S);
  for(const s of S.ships){if(s.destroyed||!has(s,'captainneeda'))continue;const d=(s.def||[]).filter(t=>t.st!=='gone');if(!d.length||d.some(t=>t.t==='evade'))continue;
   const ord=['contain','scatter','salvo','brace','redirect'];d.sort((x,y)=>ord.indexOf(x.t)-ord.indexOf(y.t));
   if(R.isHuman&&R.isHuman(S,s.owner)){R.decide(S,{p:s.owner,kind:'u5needa',title:`${R.def(s).name}: Captain Needa — ¿qué ficha de defensa sustituyes por Evadir?`,data:{ship:s.id},opts:d.map((t,i)=>({id:String(i),label:t.t})),noSkip:false});continue}
   const t=d[0];ev(S,s.owner,`${R.def(s).name}: Captain Needa sustituye su ficha ${t.t} por Evadir`);t.t='evade'}};
 R.promptH.u5needa={apply(S,q,sel){const s=R.byId(S,q.data.ship);if(!s)return;const ord=['contain','scatter','salvo','brace','redirect'];const d=(s.def||[]).filter(t=>t.st!=='gone');d.sort((x,y)=>ord.indexOf(x.t)-ord.indexOf(y.t));const t=d[+sel[0]];if(!t||t.t==='evade')return;ev(S,s.owner,`${R.def(s).name}: Captain Needa sustituye su ficha ${t.t} por Evadir`);t.t='evade'},ai(S,q){return ['0']}};
 /* Lira Wessex */
 const dc0=R.dealCard;R.dealCard=function(S,s,fu){if(fu&&R.isShip(s)&&has(s,'lirawessex')&&s.toks&&s.toks.rep>0&&!(S.atk&&S.atk.liraNo&&S.atk.tgt===s.id)){s.toks.rep--;fu=false;ev(S,s.owner,`${R.def(s).name}: Lira Wessex gasta una ficha de Reparar y la carta de daño queda boca abajo`)}return dc0.call(this,S,s,fu)};
 /* Advanced Transponder Net */
 const lt5=R.legalTargets;R.legalTargets=function(S,att,zone,viaCmd){const res=lt5.call(this,S,att,zone,viaCmd);
  if(R.isShip(att)||!res.some(t=>R.isShip(t.o)))return res;
  const blocked=S.ships.some(sh=>!sh.destroyed&&sh.owner!==att.owner&&has(sh,'advancedtranspondernet')&&S.sqs.some(h=>!h.destroyed&&h.owner===sh.owner&&R.sdef(h).kw.heavy&&G.polyDist(G.circlePoly(h.x,h.y,M.SQ_R),R.basePoly(sh))<=M.DIST[1]&&R.engaged(S,att).includes(h)));
  return blocked?res.filter(t=>!R.isShip(t.o)):res};
 /* Fichas de asalto: Captain Rex y Jyn Erso; Wullf Yularen */
 const RT=['nav','sq','rep','con'],RNM={nav:'Navegar',sq:'Escuadrón',rep:'Reparar',con:'Concentrar fuego'};
 const rfree=e=>RT.filter(c=>!R.raidOf(e)[c]);
 const rclose=(s,e)=>G.polyDist(R.basePoly(s),R.basePoly(e))<=(M.RANGE?M.RANGE[0]:123.7);
 const rbest=e=>{const f=rfree(e);return f.sort((x,y)=>(e.toks[y]>0)-(e.toks[x]>0)||(e.rev===y)-(e.rev===x))[0]};
 R.promptH.u4rex={apply(S,q,sel){if(!sel.length)return;const [id,c]=sel[0].split(':');const s=R.byId(S,q.data.ship),e=R.byId(S,+id);if(!s||!e||e.destroyed||!RT.includes(c)||R.raidOf(e)[c])return;R.gainRaid(S,e,c);if(q.data.card){s.up=s.up.filter(x=>x.id!==q.data.card);ev(S,s.owner,`${R.def(s).name}: se descarta ${G.UPG[q.data.card].name}`)}else s.rexRound=S.round},
  ai(S,q){let best=null,bv=-1;for(const o of q.opts){const [id,c]=o.id.split(':');const e=R.byId(S,+id);if(!e)continue;const v=R.def(e).pts+(e.rev===c?200:0)+(e.toks[c]>0?50:0);if(v>bv){bv=v;best=o.id}}return best?[best]:[]}};
 R.promptH.u4jyn={apply(S,q,sel){if(!sel.length||sel[0]==='no')return;const s=R.byId(S,q.data.ship),e=R.byId(S,+sel[0]);const u=s&&s.up&&s.up.find(x=>x.id==='jynerso');if(!s||!e||e.destroyed||!u)return;
  if(s.toks.sq>0)s.toks.sq--;else if(s.dials&&s.dials.includes('sq'))s.dials.splice(s.dials.indexOf('sq'),1);else if(s.rev==='sq')s.revUsed=true;else return;
  s.up=s.up.filter(x=>x!==u);const t=rfree(e).sort((x,y)=>(e.toks[y]>0)-(e.toks[x]>0)).slice(0,2);t.forEach(c=>R.gainRaid(S,e,c));ev(S,s.owner,`${R.def(s).name}: Jyn Erso se descarta; ${R.def(e).name} gana ${t.length} ficha(s) de asalto`)},
  ai(S,q){return q.opts.length?[q.opts.slice().sort((a,b)=>R.def(R.byId(S,+b.id)).pts-R.def(R.byId(S,+a.id)).pts)[0].id]:[]}};
 const ur9=R.upReveal;R.upReveal=function(S,s){if(ur9)ur9.call(this,S,s);
  if(!R.raidOf||!R.isShip(s)||!has(s,'jynerso'))return;if(!(s.toks.sq>0||(s.dials&&s.dials.includes('sq'))||s.rev==='sq'))return;
  const opts=S.ships.filter(e=>!e.destroyed&&e.owner!==s.owner&&rclose(s,e)&&RT.every(c=>!R.raidOf(e)[c])).map(e=>({id:String(e.id),label:`${R.def(e).name}: gana 2 fichas de asalto`}));
  if(opts.length)R.decide(S,{p:s.owner,kind:'u4jyn',title:`${R.def(s).name}: Jyn Erso — ¿descartar una ficha/dial de Escuadrón y esta carta?`,data:{ship:s.id},opts})};
 const aa9=R.atkAction;R.atkAction=function(S,act){const att=S.atk&&R.byId(S,S.atk.att);const r=aa9.call(this,S,act);
  return r};
 const cs9=R.cmdSquadron;R.cmdSquadron=function(S,d,t){const att=S.act&&R.byId(S,S.act.ship);const r=cs9.call(this,S,d,t);
  if(r&&r.ok&&att&&R.isShip(att)&&R.raidOf){
   const ro=()=>{const o=[];for(const e of S.ships)if(!e.destroyed&&e.owner!==att.owner&&rclose(att,e))for(const c of rfree(e))o.push({id:e.id+':'+c,label:`${R.def(e).name} → ficha de asalto de ${RNM[c]}`});return o};
   if(has(att,'idenversio')){const o=ro();if(o.length)R.decide(S,{p:att.owner,kind:'u4rex',title:`${R.def(att).name}: Iden Versio — descartar la carta para dar una ficha de asalto a una nave enemiga cercana`,data:{ship:att.id,card:'idenversio'},opts:o})}
   if(has(att,'captainrex')&&att.rexRound!==S.round){const o=ro();if(o.length)R.decide(S,{p:att.owner,kind:'u4rex',title:`${R.def(att).name}: Captain Rex — una nave enemiga cercana gana una ficha de asalto`,data:{ship:att.id},opts:o})}}
  return r};
 const rc9=R.promptH.raidClear;if(rc9)R.promptH.raidClear={ai:rc9.ai,apply(S,q,sel){const s=R.byId(S,q.data.ship);
  if(s&&sel[0]==='dial'&&s.rev&&!s.revUsed&&S.ships.some(x=>!x.destroyed&&x.owner!==s.owner&&has(x,'captainrex')&&G.polyDist(R.basePoly(x),R.basePoly(s))<=M.DIST[2])){
   s.revUsed=true;const c=RT.find(c=>R.raidOf(s)[c]);if(c)R.raidOf(s)[c]=false;ev(S,s.owner,`${R.def(s).name}: Captain Rex limita a 1 la ficha de asalto que puede descartar con el dial`);return}
  return rc9.apply.call(this,S,q,sel)}};
 const wy=(name)=>{const f=R[name];if(typeof f!=='function')return;R[name]=function(S,...a){const sh=name==='atkAction'?(S.atk&&R.byId(S,S.atk.att)):(S.act&&R.byId(S,S.act.ship));const b=sh&&R.isShip(sh)&&sh.toks?Object.assign({},sh.toks):null;const r=f.call(this,S,...a);
   if(b&&r&&r.ok&&!sh.destroyed){const u=rdy(sh,'wulffyularen');const cap=R.tokCap?R.tokCap(sh):R.def(sh).cmd;
    if(u&&R.isHuman&&R.isHuman(S,sh.owner)&&!S.ask){const c=RT.find(c=>(sh.toks[c]||0)<(b[c]||0)&&RT.filter(k=>sh.toks[k]>0).length<cap);if(c)R.decide(S,{p:sh.owner,kind:'u4wulff',title:`${R.def(sh).name}: Wulff Yularen — ¿agotar la carta para ganar otra ficha de ${RNM[c]}?`,data:{ship:sh.id,c},opts:[{id:'yes',label:'Sí'},{id:'no',label:'No'}]});return r}
    if(u)for(const c of RT)if((sh.toks[c]||0)<(b[c]||0)&&RT.filter(k=>sh.toks[k]>0).length<cap){u.ex=1;sh.toks[c]=(sh.toks[c]||0)+1;ev(S,sh.owner,`${R.def(sh).name}: Wullf Yularen se agota y gana una ficha de ${RNM[c]}`);break}}
   return r}};
 R.promptH.u4wulff={apply(S,q,sel){if(sel[0]!=='yes')return;const sh=R.byId(S,q.data.ship),c=q.data.c;if(!sh||sh.destroyed)return;const u=rdy(sh,'wulffyularen');const cap=R.tokCap?R.tokCap(sh):R.def(sh).cmd;if(!u||RT.filter(k=>sh.toks[k]>0).length>=cap&&!(sh.toks[c]>0))return;u.ex=1;sh.toks[c]=(sh.toks[c]||0)+1;ev(S,sh.owner,`${R.def(sh).name}: Wullf Yularen se agota y gana una ficha de ${RNM[c]}`)},ai(S,q){return ['yes']}};
 ['maneuver','repair','cmdSquadron','atkAction'].forEach(wy);
 /* Swivel-Mount Batteries (revelar), Director Isard, Fighter Coordination Team, Director Krennic */
 R.promptH.u4swv={apply(S,q,sel){const s=R.byId(S,q.data.ship);const u=s&&rdy(s,'swivelmountbatteries');if(!u||!sel.length||sel[0]==='no')return;u.ex=1;u.focus=sel[0];ev(S,s.owner,`${R.def(s).name}: Swivel-Mount Batteries marca la zona ${sel[0]} con una ficha de enfoque`)},
  ai(S,q){const s=R.byId(S,q.data.ship);const d=R.def(s);let best=null,bv=-1;for(const o of q.opts){const z=o.id;const adj=G.adjOf(d,z)||[];const v=adj.reduce((a,x)=>{const zz=d.zones[x]||{};return Math.max(a,(zz.r||0)*3+(zz.k||0)*2+(zz.b||0))},0)+((d.zones[z]&&d.zones[z].r)||0);if(v>bv){bv=v;best=z}}return best?[best]:[]}};
 R.promptH.u4fctSel={apply(S,q,sel){const s=R.byId(S,q.data.ship);if(!s)return;S.fctQ=sel.filter(x=>x!=='none').map(Number);S.fctShip=s.id;R.fctNext(S,q.p)},ai(S,q){return q.opts.slice(0,q.multi.max).map(o=>o.id)}};
 const DN4=['Arriba','Arriba-der.','Derecha','Abajo-der.','Abajo','Abajo-izq.','Izquierda','Arriba-izq.'],DV4=[[0,-1],[.7,-.7],[1,0],[.7,.7],[0,1],[-.7,.7],[-1,0],[-.7,-.7]];
 R.fctNext=function(S,p){if(!S.fctQ||!S.fctQ.length){S.fctQ=null;return}const id=S.fctQ.shift(),x=R.byId(S,id);if(!x||x.destroyed)return R.fctNext(S,p);
  const opts=[{id:'stay',label:'No moverlo'}];for(let d=0;d<8;d++){const nx=x.x+DV4[d][0]*M.DIST[0],ny=x.y+DV4[d][1]*M.DIST[0];if(nx<5||ny<5||nx>M.W-5||ny>M.H-5)continue;if(R.sqBlocked&&R.sqBlocked(S,x,nx,ny))continue;opts.push({id:'m'+d,label:`${DN4[d]}, distancia 1`})}
  R.decide(S,{p,kind:'u4fctMv',title:`Fighter Coordination Team: mueve el escuadrón ${R.sdef(x).name} #${x.id} (hasta distancia 1)`,data:{id},opts,noSkip:true})};
 R.promptH.u4fctMv={apply(S,q,sel){const x=R.byId(S,q.data.id),k=String(sel[0]);if(x&&k[0]==='m'){const d=+k.slice(1);const nx=x.x+DV4[d][0]*M.DIST[0],ny=x.y+DV4[d][1]*M.DIST[0];if(!(R.sqBlocked&&R.sqBlocked(S,x,nx,ny))){x.x=nx;x.y=ny}}R.fctNext(S,q.p)},ai(S,q){return ['stay']}};
 R.promptH.u4fct={apply(S,q,sel){if(sel[0]!=='yes')return;const s=R.byId(S,q.data.ship);if(!s||s.destroyed)return;const n=R.def(s).sq||0;let moved=0;
  if(R.isHuman&&R.isHuman(S,s.owner)){const cand=S.sqs.filter(x=>!x.destroyed&&!x.reserve&&x.owner===s.owner&&!R.engaged(S,x).length&&G.polyDist(G.circlePoly(x.x,x.y,M.SQ_R),R.basePoly(s))<=M.RANGE[1]);
   if(cand.length)R.decide(S,{p:s.owner,kind:'u4fctSel',title:`Fighter Coordination Team: elige hasta ${n} escuadrones a mover`,data:{ship:s.id},multi:{min:0,max:n},opts:cand.map(x=>({id:String(x.id),label:`${R.sdef(x).name} #${x.id}`})),noSkip:true});return}
  const cand=S.sqs.filter(x=>!x.destroyed&&!x.reserve&&x.owner===s.owner&&!R.engaged(S,x).length&&G.polyDist(G.circlePoly(x.x,x.y,M.SQ_R),R.basePoly(s))<=M.RANGE[1]).slice(0,n);
  for(const x of cand){const tg=[...S.sqs.filter(e=>!e.destroyed&&!e.reserve&&e.owner!==s.owner),...S.ships.filter(e=>!e.destroyed&&e.owner!==s.owner)].sort((a,b)=>Math.hypot(a.x-x.x,a.y-x.y)-Math.hypot(b.x-x.x,b.y-x.y))[0];if(!tg)continue;
   const dx=tg.x-x.x,dy=tg.y-x.y,L=Math.hypot(dx,dy)||1;for(let st=M.DIST[0];st>=10;st-=10){const nx=x.x+dx/L*st,ny=x.y+dy/L*st;if(nx<5||ny<5||nx>M.W-5||ny>M.H-5)continue;if(R.sqBlocked&&R.sqBlocked(S,x,nx,ny))continue;x.x=nx;x.y=ny;moved++;break}}
  ev(S,s.owner,`${R.def(s).name}: Fighter Coordination Team mueve ${moved} escuadrón(es)`)},ai(){return ['yes']}};
 const mv1=R.maneuver;R.maneuver=function(S,opts){const s=S.act&&R.byId(S,S.act.ship);const r=mv1.call(this,S,opts);
  if(s&&r&&r.ok&&!s.destroyed&&has(s,'fightercoordinationteam')&&S.sqs.some(x=>!x.destroyed&&!x.reserve&&x.owner===s.owner&&!R.engaged(S,x).length&&G.polyDist(G.circlePoly(x.x,x.y,M.SQ_R),R.basePoly(s))<=M.RANGE[1]))
   R.decide(S,{p:s.owner,kind:'u4fct',title:`${R.def(s).name}: Fighter Coordination Team — ¿mover escuadrones cercanos hasta distancia 1?`,data:{ship:s.id},opts:[{id:'yes',label:'Sí'},{id:'no',label:'No'}]});return r};
 const ur10=R.upReveal;R.upReveal=function(S,s){if(ur10)ur10.call(this,S,s);if(!R.isShip(s))return;
  if(rdy(s,'swivelmountbatteries')){const zs=Object.keys(R.def(s).zones);R.decide(S,{p:s.owner,kind:'u4swv',title:`${R.def(s).name}: Swivel-Mount Batteries — ¿agotar la carta y marcar una zona con una ficha de enfoque?`,data:{ship:s.id},opts:zs.map(z=>({id:z,label:'Zona '+z}))})}
  if(has(s,'directorisard')){const en=S.ships.filter(e=>!e.destroyed&&e.owner!==s.owner&&e.dials&&e.dials.length).sort((a,b)=>b.dials.length-a.dials.length)[0];if(en)ev(S,s.owner,`${R.def(s).name}: Director Isard ve los diales de ${R.def(en).name}: ${en.dials.join(', ')}`)}};
 const aa10=R.atkAction;R.atkAction=function(S,act){const att=S.atk&&R.byId(S,S.atk.att);const r=aa10.call(this,S,act);
  if(r&&r.ok&&act&&(act.t==='conDial'||act.t==='conTok')&&att&&R.isShip(att)&&has(att,'directorkrennic')&&S.atk&&S.atk.band>=2&&S.atk.band<=3){const a=S.atk;const lim=act.t==='conDial'?99:2;let n=0;
   a.dice.forEach((d,i)=>{if(n<lim&&d.c==='r'&&!d.fixed&&d.f==='B'){a.dice[i]=R.rollDie(S,'r');n++}});if(n)ev(S,att.owner,`${R.def(att).name}: Director Krennic relanza ${n} dado(s) rojo(s)`)}return r};
 /* Barriss Offee y FB-88 */
 R.promptH.u4barr={apply(S,q,sel){const a=S.atk;const tgt=R.byId(S,q.data.ship);if(!a||!tgt||!sel.length||sel[0]==='no')return;const t=(tgt.def||[]).find(x=>x.t==='redirect'&&x.st!=='gone');if(!t||(a.spentTypes||[]).includes('redirect'))return;
  t.st=t.st==='ready'?'exh':'gone';a.spentTypes=a.spentTypes||[];a.spentTypes.push('redirect');a.barrissZone=sel[0];ev(S,tgt.owner,`${R.def(tgt).name}: Barriss Offee gasta una ficha de Redirigir; la zona defensora pasará a ser ${sel[0]}`)},
  ai(S,q){const tgt=R.byId(S,q.data.ship);const z=q.opts.map(o=>o.id).sort((x,y)=>tgt.shields[y]-tgt.shields[x])[0];return z&&tgt.shields[z]>tgt.shields[S.atk.tZone]?[z]:[]}};
 const uds2=R.upDefStart;R.upDefStart=function(S,a,att,tgt){if(uds2)uds2.call(this,S,a,att,tgt);
  if(!R.isShip(tgt)||!has(tgt,'barrissoffee')||!(tgt.def||[]).some(x=>x.t==='redirect'&&x.st!=='gone')||(a.spentTypes||[]).includes('redirect'))return;
  const zs=Object.keys(R.def(tgt).zones).filter(z=>z!==a.tZone);if(!zs.length)return;
  R.decide(S,{p:tgt.owner,kind:'u4barr',title:`${R.def(tgt).name}: Barriss Offee — ¿gastar una ficha de Redirigir para cambiar la zona defensora?`,data:{ship:tgt.id},opts:zs.map(z=>({id:z,label:`Zona ${z} (escudos ${tgt.shields[z]})`}))})};
 R.promptH.u4fb={apply(S,q,sel){const s=R.byId(S,q.data.ship);if(!s||sel[0]!=='yes'||!s.dials||s.dials.length<2)return;const d=s.dials.shift();ev(S,s.owner,`${R.def(s).name}: FB-88 descarta su dial superior (${d})`)},
  ai(S,q){const s=R.byId(S,q.data.ship);const d=s.dials[0];const hurt=s.dmg.length>0;return (d==='rep'&&!hurt)||(d==='sq'&&!S.sqs.some(x=>!x.destroyed&&x.owner===s.owner))?['yes']:['no']}};
 const uac=R.upActivate;R.upActivate=function(S,s){if(uac)uac.call(this,S,s);
  if(has(s,'fb88')&&s.fb88Round!==S.round&&s.dials&&s.dials.length>=2&&!S.ask){s.fb88Round=S.round;R.decide(S,{p:s.owner,kind:'u4fb',title:`${R.def(s).name}: FB-88 — ¿descartar tu dial superior (${s.dials[0]}) antes de revelar?`,data:{ship:s.id},opts:[{id:'yes',label:'Descartarlo'},{id:'no',label:'Conservarlo'}]})}};
 /* Varnillian: dado inicial; Silver: velocidad ±3 */
 const adv=R.cmdAfterDeploy;R.cmdAfterDeploy=function(S){if(adv)adv.call(this,S);for(const s of S.ships){const g=s.up&&s.up.find(x=>x.id==='gunnerychiefvarnillian');if(g&&!g.gdie){g.gdie={c:'r',f:s.owner===S.first?'B':'H'};ev(S,s.owner,`${R.def(s).name}: Gunnery Chief Varnillian pone un dado rojo en ${g.gdie.f==='B'?'cara en blanco':'impacto'}`)}}};
 const moS=R.maneuverOptions;R.maneuverOptions=function(s,navD,navT){const o=moS.call(this,s,navD,navT);
  if(!navD&&!navT&&R.isShip(s)&&rdy(s,'clonecaptainsilver')&&!s.silverNoNav){const ms=R.maxSpeed?R.maxSpeed(s):5;for(const v of Object.keys(R.def(s).speed).map(Number))if(Math.abs(v-s.speed)<=3&&v<=ms&&!o.includes(v))o.push(v);o.sort((a,b)=>a-b)}return o};
 const mv3=R.maneuver;R.maneuver=function(S,opts){const s=S.act&&R.byId(S,S.act.ship);let ex=null;
  if(s&&opts&&!opts.navDial&&!opts.navTok&&rdy(s,'clonecaptainsilver')&&!s.silverNoNav&&!moS.call(R,s,false,false).includes(opts.speed)&&Math.abs(opts.speed-s.speed)<=3)ex=rdy(s,'clonecaptainsilver');
  const r=mv3.call(this,S,opts);if(ex&&r&&r.ok){ex.ex=1;s.silverNoNav=true;ev(S,s.owner,`${R.def(s).name}: Clone Captain Silver se agota y cambia la velocidad`)}return r};
 const uac2=R.upActivate;R.upActivate=function(S,s){if(uac2)uac2.call(this,S,s);if(s)s.silverNoNav=false};
 /* Flak Guns: armamento antiescuadrón negro */
 const lt4=R.legalTargets;R.legalTargets=function(S,att,zone,viaCmd){const res=lt4.call(this,S,att,zone,viaCmd);
  if(R.isShip(att)&&has(att,'flakguns')){for(let i=res.length-1;i>=0;i--){const t=res[i];if(!R.isShip(t.o)){if(t.m.band>1)res.splice(i,1);else t.pool=t.pool.map(()=>'k')}}}return res};
 R.salvoBand=function(S,from,at,src){const b=src.band||1;return R.isShip(from)&&has(from,'flakguns')&&b>1&&b<=3?b-1:b};
 /* Point-Defense Ion Cannons: el atacante relanza 1 dado */
 const udp=R.upDefStart;R.upDefStart=function(S,a,att,tgt){if(udp)udp.call(this,S,a,att,tgt);
  if(!R.isShip(tgt)||!has(tgt,'pointdefenseioncannons')||R.def(tgt).size==='huge'||!a.dice.length)return;
  if(!(G.polyDist(R.isShip(att)?R.basePoly(att):R.sqPoly(att),R.basePoly(tgt))<=M.DIST[0]||(a.band<=1)))return;
  const sh=true;const L=a.dice.map((d,i)=>[d,i]).filter(([d])=>!d.fixed).sort((x,y)=>dv(y[0],sh)-dv(x[0],sh));if(!L.length)return;
  if(R.isHuman&&R.isHuman(S,tgt.owner)&&!S.ask){R.decide(S,{p:tgt.owner,kind:'u5pdic',title:`${R.def(tgt).name}: Point-Defense Ion Cannons — elige 1 dado del atacante que se relanza`,data:{ship:tgt.id},opts:a.dice.map((d,i)=>({d,i})).filter(x=>!x.d.fixed).map(x=>({id:String(x.i),label:`Dado ${x.i+1}: ${({r:'rojo',b:'azul',k:'negro'})[x.d.c]||x.d.c} (${x.d.f})`})),noSkip:true});return}
  const i=L[0][1];if(dv(a.dice[i],sh)===0)return;a.dice[i]=R.rollDie(S,a.dice[i].c);ev(S,tgt.owner,`${R.def(tgt).name}: Point-Defense Ion Cannons fuerza a relanzar 1 dado`)};
 /* Reeva Demesne: al ser declarado objetivo */
 const uds=R.upDefStart;R.upDefStart=function(S,a,att,tgt){if(uds)uds.call(this,S,a,att,tgt);
  if(!R.isShip(tgt))return;const u=rdy(tgt,'reevademesne');if(!u||!(tgt.shields[a.tZone]>0))return;
  const ord=['evade','redirect','brace','contain','scatter','salvo'];const t=(tgt.def||[]).filter(x=>x.st==='exh').sort((x,y)=>ord.indexOf(x.t)-ord.indexOf(y.t))[0];if(!t)return;u.ex=1;t.st='ready';ev(S,tgt.owner,`${R.def(tgt).name}: Reeva Demesne prepara su ficha ${t.t}`)};
 /* Raymus Antilles / Hand of Justice: al revelar */
 const ur8=R.upReveal;R.upReveal=function(S,s){if(ur8)ur8.call(this,S,s);
  const d=s.rev;const cap=R.tokCap?R.tokCap(s):R.def(s).cmd;
  if(d&&has(s,'raymusantilles')&&!(s.toks[d]>0)&&['nav','sq','rep','con'].filter(k=>s.toks[k]>0).length<cap){s.toks[d]=1;ev(S,s.owner,`${R.def(s).name}: Raymus Antilles gana una ficha ${d} sin gastar el dial`)}
  const hj=rdy(s,'handofjustice');if(hj){const ord=['evade','redirect','brace','contain','scatter','salvo'];let best=null;
   for(const f of S.ships){if(f.destroyed||f===s||f.owner!==s.owner||!near(s,f,4))continue;const t=(f.def||[]).filter(x=>x.st==='exh').sort((x,y)=>ord.indexOf(x.t)-ord.indexOf(y.t))[0];if(t&&(!best||ord.indexOf(t.t)<ord.indexOf(best.t.t)))best={f,t}}
   if(best){hj.ex=1;best.t.st='ready';ev(S,s.owner,`${R.def(s).name}: Hand of Justice prepara la ficha ${best.t.t} de ${R.def(best.f).name}`)}}};
 /* Commander Vanto: tras resolver el primer comando, gana 1 ficha */
 R.promptH.u4vanto={apply(S,q,sel){const s=R.byId(S,q.data.ship);const u=s&&rdy(s,'commandervanto');if(!u||!sel.length||sel[0]==='no')return;const k=sel[0];if(s.toks[k]>0)return;u.ex=1;s.toks[k]=1;const cap=R.tokCap?R.tokCap(s):R.def(s).cmd;const l=['nav','sq','rep','con'].filter(x=>s.toks[x]>0);if(l.length>cap){const d=l.find(x=>x!==k);if(d)s.toks[d]=0}ev(S,q.p,`${R.def(s).name}: Commander Vanto gana una ficha ${k}`)},
  ai(S,q){const s=R.byId(S,q.data.ship);const o=['con','nav','rep','sq'].find(k=>!(s.toks[k]>0)&&q.opts.some(x=>x.id===k));return [o||'no']}};
 const ea3=R.endActivation;R.endActivation=function(S){const s=R.byId(S,S.act&&S.act.ship);const used=s&&s.revUsed&&rdy(s,'commandervanto');const r=ea3.call(this,S);
  if(used&&!S.ask)R.decide(S,{p:s.owner,kind:'u4vanto',title:`${R.def(s).name}: Commander Vanto — ¿ganar una ficha de comando?`,data:{ship:s.id},opts:[...['nav','sq','rep','con'].filter(k=>!(s.toks[k]>0)).map(k=>({id:k,label:k})),{id:'no',label:'No'}]});return r};
 /* Task Force Organa: relanzar con otra copia; agotada no puede atacar naves */
 const ltt=R.legalTargets;R.legalTargets=function(S,att,zone,viaCmd){const r=ltt.call(this,S,att,zone,viaCmd);if(R.isShip(att)&&(att.up||[]).some(u=>u.id==='taskforceorgana'&&u.ex))return r.filter(t=>!R.isShip(t.o));return r};
 /* ===== Lote 1 (v123) ===== */
 const sqv=s=>(R.def(s).sq||0)+(has(s,'expandedhangarbay')?1:0);R.sqValue=sqv;
 const cm5z=R.cmdMods;R.cmdMods=function(S){const out=[...(cm5z?cm5z.call(this,S):[])];const a=S.atk;if(!a||a.step!=='mod')return out;const att=R.byId(S,a.att),tgt=R.byId(S,a.tgt);if(!R.isShip(att))return out;
  a.u5=a.u5||{};
  if(!R.isShip(tgt)&&has(att,'pointdefensereroute')&&!a.u5.pdr&&a.band<=1&&free(a).some(([d])=>d.f==='C'||d.f==='HC'))out.push({k:'u5:pdr',label:'Point-Defense Reroute: relanza tus dados con icono crítico',ai:free(a).some(([d])=>d.f==='C')});
  return out};
 const cmd5z=R.cmdMod;R.cmdMod=function(S,act){if(typeof act.k==='string'&&act.k==='u5:pdr'){const a=S.atk;if(!a)return {err:'sin ataque'};const att=R.byId(S,a.att);a.u5=a.u5||{};
   if(!has(att,'pointdefensereroute')||a.u5.pdr||R.isShip(R.byId(S,a.tgt))||a.band>1)return {err:'no disponible'};
   const L=free(a).filter(([d])=>d.f==='C'||d.f==='HC');if(!L.length)return {err:'no disponible'};a.u5.pdr=1;L.forEach(([d,i])=>rr(S,a,i));ev(S,att.owner,`Point-Defense Reroute: relanza ${L.length} dado(s) con crítico`);return {ok:1}}
  return cmd5z.call(this,S,act)};
 /* Rapid Reload: laterales +1 dado negro */
 const pa5z=R.cmdAtk;R.cmdAtk=function(S,att,t,atk){if(pa5z)pa5z.call(this,S,att,t,atk);
  if(R.isShip(att)&&R.isShip(t.o)&&has(att,'rapidreload')&&(atk.aZone==='left'||atk.aZone==='right')){atk.dice.push(R.rollDie(S,'k'));ev(S,att.owner,`${R.def(att).name}: Rapid Reload añade 1 dado negro`)}};
 /* Wing Commander / Veteran Captain / Ezra-like: antes/al revelar */
 const ua5z=R.upActivate;R.upActivate=function(S,s){if(ua5z)ua5z.call(this,S,s);
  if(s.dials&&s.dials.length&&s.dials[0]!=='sq'&&rdy(s,'wingcommander')){const u=rdy(s,'wingcommander');u.ex=1;ev(S,s.owner,`${R.def(s).name}: Wing Commander cambia el dial ${s.dials[0]} por Escuadrón`);s.dials[0]='sq'}};
 const ur5z=R.upReveal;R.upReveal=function(S,s){if(ur5z)ur5z.call(this,S,s);
  const vc=s.up&&s.up.findIndex(u=>u.id==='veterancaptain');if(vc>=0){const cap=R.tokCap?R.tokCap(s):R.def(s).cmd;const have=['nav','sq','rep','con'].filter(k=>s.toks[k]>0);
   const need=['con','nav','rep','sq'].find(k=>!(s.toks[k]>0));if(need&&have.length<cap){s.up.splice(vc,1);s.toks[need]=1;ev(S,s.owner,`${R.def(s).name}: Veteran Captain se descarta y gana una ficha ${need}`)}}};
 /* Local Fire Control y TB-73 tras desplegar */
 const cad5z=R.cmdAfterDeploy;R.cmdAfterDeploy=function(S){if(cad5z)cad5z.call(this,S);
  for(const s of S.ships){if(s.destroyed)continue;
   if(has(s,'localfirecontrol')){const ord=['contain','scatter','brace','redirect','evade'];const t=(s.def||[]).filter(x=>x.st!=='gone'&&x.t!=='salvo').sort((x,y)=>ord.indexOf(x.t)-ord.indexOf(y.t))[0];if(t){ev(S,s.owner,`${R.def(s).name}: Local Fire Control cambia su ficha ${t.t} por Salvo`);t.t='salvo'}}
   if(has(s,'tb73')){s.def.push({t:'evade',st:'ready'});ev(S,s.owner,`${R.def(s).name}: TB-73 gana una ficha Evade adicional`)}}};
 /* Lando Calrissian: al defender, el atacante relanza dados */
 R.promptH.u5lando={apply(S,q,sel){if(sel[0]!=='yes')return;const a=S.atk;const s=R.byId(S,q.data.ship);if(!a||!s)return;const u=s.up&&s.up.findIndex(x=>x.id==='landocalrissian');if(u<0)return;
   if(R.isHuman&&R.isHuman(S,s.owner)){s.up.splice(u,1);const idx=a.dice.map((d,i)=>({d,i})).filter(x=>!x.d.fixed);if(!idx.length)return;
    R.decide(S,{p:s.owner,kind:'u5landoDice',title:`${R.def(s).name}: Lando Calrissian — elige los dados del atacante que se relanzan`,data:{},multi:{min:1,max:idx.length},opts:idx.map(x=>({id:String(x.i),label:`Dado ${x.i+1}: ${({r:'rojo',b:'azul',k:'negro'})[x.d.c]||x.d.c} (${x.d.f})`})),noSkip:true});return}
   const sh=true;let n=0;a.dice.forEach((d,i)=>{if(!d.fixed&&dv(d,sh)>R.dieEV(d.c,sh)){rr(S,a,i);n++}});s.up.splice(u,1);ev(S,s.owner,`${R.def(s).name}: Lando Calrissian se descarta; el atacante relanza ${n} dado(s)`)},
  ai(S,q){const a=S.atk;return [a&&a.dice.filter(d=>dv(d,true)>R.dieEV(d.c,true)).length>=2?'yes':'no']}};
R.promptH.u5landoDice={apply(S,q,sel){const a=S.atk;if(!a)return;let n=0;for(const x of sel){const i=+x;if(a.dice[i]&&!a.dice[i].fixed){rr(S,a,i);n++}}ev(S,q.p,`Lando Calrissian: el atacante relanza ${n} dado(s)`)},ai(S,q){const a=S.atk;const r=a?q.opts.filter(o=>a.dice[+o.id]&&dv(a.dice[+o.id],true)>R.dieEV(a.dice[+o.id].c,true)).map(o=>o.id):[];return r.length?r:[q.opts[0].id]}};
 R.promptH.u5pdic={apply(S,q,sel){const a=S.atk;const i=+sel[0];if(!a||!a.dice[i]||a.dice[i].fixed)return;a.dice[i]=R.rollDie(S,a.dice[i].c);ev(S,q.p,'Point-Defense Ion Cannons: el atacante relanza 1 dado de tu elección')},ai(S,q){const a=S.atk;let best=q.opts[0].id,bv=-1;for(const o of q.opts){const d=a&&a.dice[+o.id];if(d&&dv(d,true)>bv){bv=dv(d,true);best=o.id}}return [best]}};
  const ud5z=R.upDefStart;R.upDefStart=function(S,a,att,tgt){if(ud5z)ud5z.call(this,S,a,att,tgt);
  if(S.ask||!R.isShip(tgt)||!has(tgt,'landocalrissian')||!a.dice.length)return;
  R.decide(S,{p:tgt.owner,kind:'u5lando',title:`${R.def(tgt).name}: Lando Calrissian — ¿descartar para que el atacante relance dados?`,data:{ship:tgt.id},opts:[{id:'yes',label:'Sí'},{id:'no',label:'No'}]})};
 /* Adi Gallia: parte del daño a escudos de zonas adyacentes */
 const dr5z=R.dmgReduce;R.dmgReduce=function(S,att,tgt,a,total){total=dr5z.call(this,S,att,tgt,a,total);
  if(R.isShip(tgt)&&has(tgt,'adigallia')&&total>0){let k=(a.spentTypes||[]).length;const adj=G.adjOf(R.def(tgt),a.tZone)||[];
   while(k>0&&total>0){const z=adj.filter(z=>tgt.shields[z]>0).sort((x,y)=>tgt.shields[y]-tgt.shields[x])[0];if(!z)break;tgt.shields[z]--;total--;k--;ev(S,tgt.owner,`${R.def(tgt).name}: Adi Gallia desvía 1 daño al escudo ${z}`)}}
  return total};
 /* Task Force Antilles: otra nave amiga a distancia 1–3 sufre 1 de tu daño */
 const dr6z=R.dmgReduce;R.dmgReduce=function(S,att,tgt,a,total){total=dr6z.call(this,S,att,tgt,a,total);
  if(R.isShip(tgt)&&total>0)for(const f of S.ships){if(f===tgt||f.destroyed||f.owner!==tgt.owner||!(has(tgt,'taskforceantilles')))continue;const u=rdy(f,'taskforceantilles');if(!u||!near(tgt,f,2))continue;
   u.ex=1;total--;R.dealCard(S,f,false);if(f.dmg.length>=f.hmax&&R.destroyShip)R.destroyShip(S,f);ev(S,f.owner,`${R.def(f).name}: Task Force Antilles recibe 1 daño en lugar de ${R.def(tgt).name}`);break}
  return total};
 /* ===== Lote 2 (v124) ===== */
 const aady=R.aceAdept;R.aceAdept=function(S,q,tIsShip){let n=aady?aady.call(this,S,q,tIsShip):0;
  if(!R.isShip(q)){
   if(!tIsShip&&!R.sdef(q).kw.swarm)for(const s of S.ships)if(!s.destroyed&&s.owner===q.owner&&has(s,'commanderwoldar')&&G.polyDist(R.basePoly(s),G.circlePoly(q.x,q.y,M.SQ_R))<=M.DIST[2]){n++;break}
   if(tIsShip&&S.cmdSq&&S.sqAct&&S.sqAct.byCmd&&R.hasKw(S,q,'swarm')){const c=R.byId(S,S.cmdSq.ship);if(c&&has(c,'nevootabee'))n++}}
  return n};
 const kd5y=R.kwDyn;R.kwDyn=function(S,q,k){if(k==='swarm'&&!R.isShip(q)&&!R.sdef(q).uniq&&S.cmdSq&&S.sqAct&&S.sqAct.id===q.id&&S.sqAct.byCmd){const c=R.byId(S,S.cmdSq.ship);if(c&&has(c,'nevootabee'))return 1}return kd5y?kd5y.call(this,S,q,k):0};
 /* Magnite Crystal: tras la activación, iguala la velocidad de una nave enemiga */
 R.promptH.u5mag={apply(S,q,sel){const s=R.byId(S,q.data.ship);const u=s&&rdy(s,'magnitecrystaltractorbeamarray');if(!u||sel[0]==='no')return;const f=R.byId(S,+sel[0]);if(!f||f.destroyed)return;
   const ms=R.maxSpeed(f);const tgt=Math.min(s.speed,ms);u.ex=1;ev(S,s.owner,`${R.def(s).name}: Magnite Crystal fija la velocidad de ${R.def(f).name} en ${tgt} (era ${f.speed})`);f.speed=tgt},
  ai(S,q){const s=R.byId(S,q.data.ship);let best=null,bv=0;for(const o of q.opts){if(o.id==='no')continue;const f=R.byId(S,+o.id);const v=Math.abs((f.speed||0)-s.speed)+(R.def(f).size==='large'?1:0);if(v>bv){bv=v;best=o.id}}return [bv>=2?best:'no']}};
 const ea5y=R.endActivation;R.endActivation=function(S){const s=R.byId(S,S.act&&S.act.ship);const r=ea5y.call(this,S);
  if(s&&!s.destroyed&&!S.ask&&rdy(s,'magnitecrystaltractorbeamarray')){const L=S.ships.filter(f=>!f.destroyed&&f.owner!==s.owner&&near(s,f,4)&&f.speed!==Math.min(s.speed,R.maxSpeed(f)));
   if(L.length)R.decide(S,{p:s.owner,kind:'u5mag',title:`${R.def(s).name}: Magnite Crystal — elige una nave enemiga a distancia 1–5`,data:{ship:s.id},opts:[...L.map(f=>({id:String(f.id),label:`${R.def(f).name} (vel. ${f.speed})`})),{id:'no',label:'No'}]})}return r};
 const uery=R.upEndRound;R.upEndRound=function(S){const keep=[];for(const s of S.ships){const u=s.up&&s.up.find(x=>x.id==='magnitecrystaltractorbeamarray');if(u&&u.ex&&!s.destroyed&&s.speed===0)keep.push(u)}
  const r=uery?uery.call(this,S):undefined;keep.forEach(u=>u.ex=1);return r};
 /* Clone Navigation Officer: al revelar nav/con/sq, un aliado gana la ficha */
 R.promptH.u5cno={apply(S,q,sel){const s=R.byId(S,q.data.ship);const u=s&&rdy(s,'clonenavigationofficer');if(!u||sel[0]==='no')return;const f=R.byId(S,+sel[0]);if(!f||f.destroyed)return;const k=q.data.k;if(f.toks[k]>0)return;
   const cap=R.tokCap?R.tokCap(f):R.def(f).cmd;if(['nav','sq','rep','con'].filter(x=>f.toks[x]>0).length>=cap)return;u.ex=1;f.toks[k]=1;ev(S,s.owner,`${R.def(s).name}: Clone Navigation Officer da una ficha ${k} a ${R.def(f).name}`)},
  ai(S,q){const o=q.opts.filter(x=>x.id!=='no');return [o.length?o[0].id:'no']}};
 const ur6y=R.upReveal;R.upReveal=function(S,s){if(ur6y)ur6y.call(this,S,s);
  if(S.ask||!s.rev||!['nav','con','sq'].includes(s.rev)||!rdy(s,'clonenavigationofficer'))return;
  const L=S.ships.filter(f=>!f.destroyed&&f.owner===s.owner&&(f===s||near(s,f,4))&&!(f.toks[s.rev]>0)&&['nav','sq','rep','con'].filter(x=>f.toks[x]>0).length<(R.tokCap?R.tokCap(f):R.def(f).cmd));
  if(L.length)R.decide(S,{p:s.owner,kind:'u5cno',title:`${R.def(s).name}: Clone Navigation Officer — ¿quién gana una ficha ${s.rev}?`,data:{ship:s.id,k:s.rev},opts:[...L.map(f=>({id:String(f.id),label:R.def(f).name})),{id:'no',label:'No'}]})};
 /* Projection Experts: tras reparar, mueve hasta 2 escudos a una nave amiga a distancia 1–5 */
 R.promptH.u5proj={apply(S,q,sel){const s=R.byId(S,q.data.ship);if(!s||!sel.length||sel[0]==='no')return;const [fid,ns]=sel[0].split(':');const f=R.byId(S,+fid);if(!f||f.destroyed)return;const r=S.act&&S.act.rep;let n=Math.min(+ns||0,2,r?r.left:0);if(n<=0)return;const want=n;const fd=R.def(f),sd=R.def(s);
   for(const z of G.zn(fd)){while(n>0&&f.shields[z]<fd.zones[z].sh){const g=G.zn(sd).filter(y=>s.shields[y]>0).sort((a,b)=>s.shields[b]-s.shields[a])[0];if(!g)break;s.shields[g]--;f.shields[z]++;n--}}
   const moved=want-n;r.left-=moved;ev(S,s.owner,`${sd.name}: Projection Experts gasta ${moved} punto(s) de ingeniería y mueve ${moved} escudo(s) a ${fd.name}`)},
  ai(S,q){const s=R.byId(S,q.data.ship);const tot=Object.values(s.shields).reduce((a,b)=>a+b,0);if(tot<3)return ['no'];let b=null,bv=0;for(const o of q.opts){if(o.id==='no')continue;const [fi,n]=o.id.split(':');const f=R.byId(S,+fi);const fd=R.def(f);const m=Math.min(+n,G.zn(fd).reduce((a,z)=>a+Math.max(0,fd.zones[z].sh-f.shields[z]),0));if(m>bv){bv=m;b=o.id}}return [b||'no']}};
 const rpy=R.repair;R.repair=function(S,...a){const s=R.byId(S,S.act&&S.act.ship);const r=rpy.apply(this,[S,...a]);
  if(r&&r.ok&&s&&has(s,'projectionexperts')&&!S.ask&&S.act&&S.act.rep&&S.act.rep.left>0){const L=S.ships.filter(f=>!f.destroyed&&f!==s&&f.owner===s.owner&&near(s,f,4)&&G.zn(R.def(f)).some(z=>f.shields[z]<R.def(f).zones[z].sh));const mx=Math.min(2,S.act.rep.left);
   if(L.length&&Object.values(s.shields).some(v=>v>0))R.decide(S,{p:s.owner,kind:'u5proj',title:`${R.def(s).name}: Projection Experts — ¿gastar hasta ${mx} punto(s) de ingeniería para mover escudos a qué nave?`,data:{ship:s.id},opts:[...L.flatMap(f=>Array.from({length:mx},(_,i)=>({id:`${f.id}:${i+1}`,label:`${R.def(f).name}: ${i+1} escudo(s)`}))),{id:'no',label:'No'}]})}return r};
 /* ===== Lote 3 (v125): Scout + Hyperspace Rings ===== */
 const hsr=(S,p)=>{S.hsr=S.hsr||{};if(S.hsr[p])return;S.hsr[p]=1;
  for(const s of S.ships){if(s.owner!==p||s.destroyed||!has(s,'hyperspacerings'))continue;let n=sqv(s);
   const L=S.sqs.filter(q=>q.owner===p&&q.placed===false&&!R.sdef(q).kw.rogue&&!R.sdef(q).kw.scout&&!q.scout).sort((a,b)=>(R.sdef(b).pts||0)-(R.sdef(a).pts||0));
   for(const q of L){if(n<=0)break;q.scout=true;n--;ev(S,p,`${R.sdef(q).name}: Hyperspace Rings le da EXPLORADOR (Scout)`)}}};
 const cds=R.canDeploySq;R.canDeploySq=function(S,q,x,y){hsr(S,q.owner);const e=cds.call(this,S,q,x,y);if(!e)return null;
  if(!(q.scout||R.sdef(q).kw.scout)||e!=='debe estar a distancia 1-2 de una nave amiga')return e;
  const pl=G.circlePoly(x,y,M.SQ_R);
  const bad=S.ships.some(o=>o.owner!==q.owner&&o.placed!==false&&G.polyDist(pl,R.basePoly(o))<=M.DIST[4])||S.sqs.some(o=>o.owner!==q.owner&&o.placed!==false&&Math.hypot(o.x-x,o.y-y)-2*M.SQ_R<=M.DIST[4]);
  return bad?'Explorador: debe quedar más allá de distancia 1–5 de naves y escuadrones enemigos':null};
 const dsh=R.deployShip;R.deployShip=function(S,id,...a){const s=R.byId(S,id);if(s)hsr(S,s.owner);return dsh.call(this,S,id,...a)};
 /* ===== Lote 4 (v126): Ignition (SPHA-T, Orbital Bombardment, Superheavy) ===== */
 const IGN={sphat:2,orbitalbombardmentparticlecannons:3,superheavycompositebeamturbolasers:2};
 const ignBand=s=>{let b=0;for(const [id,r] of Object.entries(IGN)){const u=s.up&&s.up.find(x=>x.id===id);if(u&&(id!=='sphat'||!u.ex))b=Math.max(b,r)}return b};
 const sqv0=R.sqValue;R.sqValue=s=>sqv0(s)-(has(s,'sphat')?2:0);
 R.promptH.u5ign={apply(S,q,sel){const s=R.byId(S,q.data.ship);if(!s||s.destroyed||sel[0]==='no')return;const t=R.byId(S,+sel[0]);if(!t||t.destroyed)return;
   s.ign=t.id;const sp=s.up.find(x=>x.id==='sphat');if(sp&&q.data.b<=2)sp.ex=1;ev(S,s.owner,`${R.def(s).name}: coloca su ficha de objetivo (Ignition) sobre ${R.def(t).name}`)},
  ai(S,q){const L=q.opts.filter(o=>o.id!=='no');if(!L.length)return ['no'];return [L.sort((x,y)=>{const a=R.byId(S,+x.id),b=R.byId(S,+y.id);return (R.def(b).pts||0)-(R.def(a).pts||0)})[0].id]}};
 const igtargets=(S,s,b)=>{const out=new Map();for(const z of ['front','left','right']){if(!R.def(s).zones[z])continue;for(const t of R.legalTargets(S,s,z)){if(R.isShip(t.o)&&t.m&&t.m.band<=b)out.set(t.o.id,t.o)}}return [...out.values()]};
 const eaI=R.endActivation;R.endActivation=function(S){const s=R.byId(S,S.act&&S.act.ship);if(s)s.ign=null;const r=eaI.call(this,S);
  if(s&&!s.destroyed&&!S.ask){const b=ignBand(s);if(b){const sv=s.shipAtks;const L=igtargets(S,s,b);
   if(L.length)R.decide(S,{p:s.owner,kind:'u5ign',title:`${R.def(s).name}: Ignition — coloca la ficha de objetivo sobre una nave enemiga`,data:{ship:s.id,b},opts:[...L.map(f=>({id:String(f.id),label:R.def(f).name})),{id:'no',label:'No'}]})}}return r};
 const ltI=R.legalTargets;R.legalTargets=function(S,att,zone,viaCmd){const res=ltI.call(this,S,att,zone,viaCmd);
  if(!R.isShip(att)||!att.ign||!S.act||S.act.step!=='attack')return res;
  if(att.shipAtks>0){att.ign=null;return res}
  const out=res.filter(t=>R.isShip(t.o)&&t.o.id===att.ign);
  if(has(att,'sphat'))for(const t of out){const bd=t.m&&t.m.band;t.pool=['b','b','b','b','b','k'].filter(c=>c==='b'?bd<=2:bd<=1)}
  return out};
 const paI=R.cmdAtk;R.cmdAtk=function(S,att,t,atk){if(paI)paI.call(this,S,att,t,atk);if(R.isShip(att)&&att.ign&&t.o&&t.o.id===att.ign){atk.ign=1;att.ign=null;ev(S,att.owner,`${R.def(att).name}: ataque de Ignition`)}};
 const aaI=R.atkAction;R.atkAction=function(S,act){const a=S.atk;
  if(act&&act.t==='lock'&&a&&a.step==='mod'&&a.ign&&!a.ignFx){const att=R.byId(S,a.att),tgt=R.byId(S,a.tgt);
   if(R.isShip(att)&&R.isShip(tgt)&&a.tZone){a.ignFx=1;const cr=c=>a.dice.filter(d=>d.c===c&&(d.f==='C'||d.f==='HC')).length;
    const hurtZ=(o,n)=>{for(let i=0;i<n&&!o.destroyed;i++){const z=Object.keys(o.shields).find(z=>o.shields[z]>0);if(z)o.shields[z]--;else{R.dealCard(S,o,false);if(o.hmax<=o.dmg.length)R.destroyShip(S,o)}}};
    if(has(att,'orbitalbombardmentparticlecannons')&&cr('r')>0){const pl=R.basePoly(tgt);
     for(const o of S.ships)if(!o.destroyed&&o!==tgt&&o!==att&&G.polyDist(pl,R.basePoly(o))<=M.DIST[0])hurtZ(o,2);
     for(const q of S.sqs)if(!q.destroyed&&!q.reserve&&G.polyDist(pl,G.circlePoly(q.x,q.y,M.SQ_R))<=M.DIST[0]){q.hull-=1;if(q.hull<=0){q.hull=0;R.destroySq(S,q)}}
     ev(S,att.owner,'Orbital Bombardment: los objetos a distancia 1 del defensor sufren daño')}
    if(has(att,'superheavycompositebeamturbolasers')){const n=cr('r')+cr('b');if(cr('r')>0&&n>0){hurtZ(tgt,n);ev(S,att.owner,`Superheavy Composite Beam: el defensor sufre ${n} de daño`)}}}}
  return aaI.call(this,S,act)};
 /* ===== Lote 5 (v127): Corvus, Ezra Bridger, Adar Tallon ===== */
 const corvusOpts=(S,s)=>{const d=R.def(s);const L=[{id:'keep',label:'Mantener posición'}];const edge=s.owner===0?M.H:0;const dir=s.owner===0?-1:1;
  const cand=[['mir','Flanco opuesto',M.W-s.x,s.y],['mid','Centro',M.W/2,s.y],['fwd','Avanzar en la zona',s.x,s.y+dir*60],['bwd','Retroceder al borde',s.x,s.y-dir*60]];
  const keep=[s.x,s.y];for(const [id,l,x,y] of cand){s.x=-9999;const e=R.canDeployHere(S,s,x,y,s.a);s.x=keep[0];if(!e)L.push({id,label:l,x,y})}return L};
 R.promptH.u5corvus={apply(S,q,sel){const s=R.byId(S,q.data.ship);if(!s||s.destroyed||sel[0]==='keep')return;const o=corvusOpts(S,s).find(x=>x.id===sel[0]);if(!o||o.id==='keep')return;s.x=o.x;s.y=o.y;ev(S,s.owner,`${R.def(s).name}: Corvus se redespliega (${o.label})`)},
  ai(S,q){const s=R.byId(S,q.data.ship);const o=corvusOpts(S,s).find(x=>x.id==='fwd');return [o?'fwd':'keep']}};
 const cadC=R.cmdAfterDeploy;R.cmdAfterDeploy=function(S){if(cadC)cadC.call(this,S);
  for(const s of S.ships)if(!s.destroyed&&has(s,'corvus')){const L=corvusOpts(S,s);if(L.length>1)R.decide(S,{p:s.owner,kind:'u5corvus',title:`${R.def(s).name}: Corvus — ¿redesplegar dentro de tu zona?`,data:{ship:s.id},opts:L.map(o=>({id:o.id,label:o.label}))})}};
 /* Ezra Bridger: al revelar, descarta para mover un obstáculo a distancia 1–2 */
 const ezOpts=(S,s,o)=>{const dx=o.x-s.x,dy=o.y-s.y,n=Math.hypot(dx,dy)||1,ux=dx/n,uy=dy/n,d=M.DIST[1];return [['away','Alejarlo de la nave',ux*d,uy*d],['toward','Acercarlo a la nave',-ux*d,-uy*d],['left','Desplazarlo a un lado',-uy*d,ux*d],['right','Desplazarlo al otro lado',uy*d,-ux*d]]};
 R.promptH.u5ezra={apply(S,q,sel){const s=R.byId(S,q.data.ship);if(!s||sel[0]==='no')return;const [i,k]=sel[0].split(':');const o=S.obstacles[+i];if(!o)return;const mv=ezOpts(S,s,o).find(x=>x[0]===k);if(!mv)return;
   const ez=s.up.findIndex(u=>u.id==='ezrabridger');if(ez<0)return;let dx=mv[2],dy=mv[3];dx=Math.max(o.r-o.x,Math.min(M.W-o.r-o.x,dx));dy=Math.max(o.r-o.y,Math.min(M.H-o.r-o.y,dy));
   o.x+=dx;o.y+=dy;o.poly=o.poly.map(p=>[p[0]+dx,p[1]+dy]);s.up.splice(ez,1);ev(S,s.owner,`${R.def(s).name}: Ezra Bridger se descarta y mueve un obstáculo (${o.type})`)},
  ai(S,q){const s=R.byId(S,q.data.ship);let best=null,bv=0;for(const o of q.opts){if(o.id==='no')continue;const [i,k]=o.id.split(':');const ob=S.obstacles[+i];const en=S.ships.filter(e=>!e.destroyed&&e.owner!==s.owner);const dd=Math.min(...en.map(e=>Math.hypot(e.x-ob.x,e.y-ob.y)),9e9);const v=k==='toward'?(dd<500?1:0):0;
    const ex=(R.def(s).size&&Math.hypot(ob.x-s.x,ob.y-s.y)<M.DIST[1]+ob.r)?(k==='away'?2:0):0;if(v+ex>bv){bv=v+ex;best=o.id}}return [best&&bv>=2?best:'no']}};
 const urE=R.upReveal;R.upReveal=function(S,s){if(urE)urE.call(this,S,s);
  if(S.ask||!has(s,'ezrabridger'))return;const opts=[];S.obstacles.forEach((o,i)=>{if(G.polyDist(R.basePoly(s),o.poly)<=M.DIST[1])for(const m of ezOpts(S,s,o))opts.push({id:`${i}:${m[0]}`,label:`${o.type} — ${m[1]}`})});
  if(opts.length)R.decide(S,{p:s.owner,kind:'u5ezra',title:`${R.def(s).name}: Ezra Bridger — ¿descartar para mover un obstáculo a distancia 1–2?`,data:{ship:s.id},opts:[...opts,{id:'no',label:'No'}]})};
 /* Adar Tallon: tras resolver un comando Escuadrón, agota para volver a poner un escuadrón como no activado */
 R.promptH.u5adar={apply(S,q,sel){const s=R.byId(S,q.data.ship);const u=s&&rdy(s,'adartallon');if(!u||sel[0]==='no')return;const z=R.byId(S,+sel[0]);if(!z||z.destroyed)return;u.ex=1;z.activated=false;ev(S,s.owner,`${R.def(s).name}: Adar Tallon — ${R.sdef(z).name} vuelve a estar sin activar`)},
  ai(S,q){const L=q.opts.filter(o=>o.id!=='no').sort((x,y)=>(R.sdef(R.byId(S,+y.id)).pts||0)-(R.sdef(R.byId(S,+x.id)).pts||0));return [L.length?L[0].id:'no']}};
 const ecs=R.endCmdSq;R.endCmdSq=function(S){const c=S.cmdSq;const acted=c?[...c.acted]:[];const r=ecs.call(this,S);
  if(r&&r.ok&&c&&acted.length&&!S.ask){const s=R.byId(S,c.ship);if(s&&rdy(s,'adartallon')){const L=acted.map(id=>R.byId(S,id)).filter(z=>z&&!z.destroyed&&z.activated);
   if(L.length)R.decide(S,{p:s.owner,kind:'u5adar',title:`${R.def(s).name}: Adar Tallon — ¿volver a dejar sin activar un escuadrón?`,data:{ship:s.id},opts:[...L.map(z=>({id:String(z.id),label:R.sdef(z).name})),{id:'no',label:'No'}]})}}return r};
 /* ===== Lote 6 (v128): Profundity y Clone Cmdr. Wolffe (ASSAULT) ===== */
 /* Profundity: la nave apartada (pequeña, valor de comando 1 de la facción) se despliega a distancia 1 al inicio de una ronda */
 const profCands=(S,pr)=>S.ships.filter(x=>x!==pr&&!x.destroyed&&x.owner===pr.owner&&R.def(x).size==='small'&&R.def(x).cmd===1&&!(x.up||[]).some(u=>u.id==='profundity'));
 const profShip=(S,p)=>{const id=S.prof&&S.prof.aside&&S.prof.aside[p];const s=id!=null?R.byId(S,id):null;return s&&s.aside?s.key:null};
 const profPlace=(S,pr,k)=>{const d=G.SHIPS[k];const pd=R.def(pr);const dist=M.DIST[0]*0.9;
  for(let t=0;t<48;t++){const ang=t*0.7854*(t%2?1:-1)+pr.a,r=(pd.size==='large'?170:pd.size==='medium'?130:95)+dist*0.5+t*3;const x=pr.x+Math.cos(ang)*r,y=pr.y+Math.sin(ang)*r;
   if(x<40||y<40||x>M.W-40||y>M.H-40)continue;const poly=G.basePoly({x,y,a:pr.a},d);
   if(S.ships.some(o=>!o.destroyed&&G.satOverlap(poly,R.basePoly(o))))continue;if(S.obstacles.some(o=>G.satOverlap(poly,o.poly)))continue;
   if(G.polyDist(poly,R.basePoly(pr))>M.DIST[0])continue;return {x,y,a:pr.a}}return null};
 R.promptH.u7profa={apply(S,q,sel){const pr=R.byId(S,q.data.ship),s=sel.length&&sel[0]!=='no'?R.byId(S,+sel[0]):null;if(!pr||!s||s.destroyed)return;s.aside=true;s.destroyed=true;S.prof=S.prof||{};S.prof.aside=S.prof.aside||{};S.prof.aside[pr.owner]=s.id;
   ev(S,pr.owner,`${R.def(pr).name}: Profundity aparta a ${R.def(s).name} (se desplegará más tarde)`)},
  ai(S,q){const o=q.opts.filter(x=>x.id!=='no').map(x=>R.byId(S,+x.id)).sort((a,b)=>R.def(a).pts+R.upPts(a)-(R.def(b).pts+R.upPts(b)))[0];return o?[String(o.id)]:['no']}};
 {const cadP=R.cmdAfterDeploy;R.cmdAfterDeploy=function(S){if(cadP)cadP.call(this,S);for(const pr of S.ships){if(pr.destroyed||!has(pr,'profundity')||S.ask)continue;S.prof=S.prof||{};S.prof.aside=S.prof.aside||{};if(S.prof.aside[pr.owner]!=null)continue;const c=profCands(S,pr);
    if(c.length)R.decide(S,{p:pr.owner,kind:'u7profa',title:`${R.def(pr).name}: Profundity — ¿qué nave pequeña con valor de comando 1 apartas?`,data:{ship:pr.id},opts:[...c.map(x=>({id:String(x.id),label:`${R.def(x).name} (${R.def(x).pts+R.upPts(x)} pts)`})),{id:'no',label:'Ninguna'}]})}}}
 R.promptH.u5prof={apply(S,q,sel){if(sel[0]!=='yes')return;const pr=R.byId(S,q.data.ship);if(!pr||pr.destroyed)return;const id=S.prof&&S.prof.aside&&S.prof.aside[pr.owner];const s=id!=null?R.byId(S,id):null;if(!s||!s.aside)return;const pos=profPlace(S,pr,s.key);if(!pos)return;
   s.x=pos.x;s.y=pos.y;s.a=pos.a;s.destroyed=false;s.aside=false;s.activated=false;s.placed=true;s.speed=Math.min(2,R.maxSpeed({key:s.key}));S.prof[pr.id]=s.id;ev(S,pr.owner,`${R.def(pr).name}: Profundity despliega ${R.def(s).name} a distancia 1`);for(const x of S.sqs)if(!x.destroyed&&x.placed!==false&&G.satOverlap(R.basePoly(s),R.sqPoly(x)))R.nudgeSqBase(S,x); /* RRG Overlapping: los escuadrones bajo la nave se recolocan */
   const sl=(G.SLOT?G.SLOT.base(s.key):[]).filter(x=>x==='officer').length;const o=[];for(const e of S.ships)if(!e.destroyed&&e.owner===pr.owner&&e!==s)(e.up||[]).forEach((u,i)=>{if((G.UPG[u.id]||{}).type==='officer')o.push({id:`${e.id}:${i}`,label:`${R.def(e).name}: ${G.UPG[u.id].name}`})});
   if(sl&&o.length&&(s.up||[]).filter(u=>(G.UPG[u.id]||{}).type==='officer').length<sl)R.decide(S,{p:pr.owner,kind:'u7proft',title:`${R.def(pr).name}: Profundity — ¿pasar 1 oficial a ${R.def(s).name}?`,data:{ship:s.id},opts:[...o,{id:'no',label:'No'}]})},
  ai(S,q){return [S.round>=2?'yes':'no']}};
 R.promptH.u7proft={apply(S,q,sel){const s=R.byId(S,q.data.ship);if(!s||!sel.length||sel[0]==='no')return;const [eid,i]=sel[0].split(':');const e=R.byId(S,+eid);if(!e||!e.up||!e.up[+i])return;const card=e.up.splice(+i,1)[0];s.up=s.up||[];s.up.push(card);ev(S,s.owner,`Profundity: ${(G.UPG[card.id]||{}).name} pasa de ${R.def(e).name} a ${R.def(s).name}`)},ai(){return ['no']}};
 const rbP6=R.cmdRoundBegin;R.cmdRoundBegin=function(S){if(rbP6)rbP6.call(this,S);
  for(const s of S.ships.slice())if(!s.destroyed&&has(s,'profundity')&&!(S.prof&&S.prof[s.id])&&!S.ask&&profShip(S,s.owner)&&profPlace(S,s,profShip(S,s.owner)))
   R.decide(S,{p:s.owner,kind:'u5prof',title:`${R.def(s).name}: Profundity — ¿desplegar ahora la nave apartada a distancia 1?`,data:{ship:s.id},opts:[{id:'yes',label:'Sí'},{id:'no',label:'No (quizá más tarde)'}]})};
 /* Clone Cmdr. Wolffe (v235): Escuadrón: puedes agotar la carta → hasta 3 escuadrones sin Adept que actives ganan ASSAULT hasta el final de su activación,
    y cada escuadrón que actives con ASSAULT impreso puede gastar un dado con impacto o precisión para resolverlo. ASSAULT = ficha de asalto (RRG, raid.js). */
 const wolGrant=(S,c,q)=>{if(!q||q.destroyed)return;const kw=R.sdef(q).kw;if(kw.assault){q.wolffeAcc=true;ev(S,q.owner,`${R.sdef(q).name}: con Wolffe puede gastar un dado de impacto o precisión para ASSAULT`);return}
  if(!kw.adept&&(c.as||0)<3){q.assault=true;c.as=(c.as||0)+1;ev(S,q.owner,`${R.sdef(q).name} gana ASSAULT (Clone Cmdr. Wolffe)`)}};
 const sac6=R.sqActivateCmd;R.sqActivateCmd=function(S,id){const r=sac6.call(this,S,id);const c=S.cmdSq;
  if(r&&r.ok&&c){const s=R.byId(S,c.ship),q=R.byId(S,id);c.as=c.as||0;
   if(s&&q&&c.wolffe)wolGrant(S,c,q);
   else if(s&&q&&!c.wolffeAsk){const u=rdy(s,'clonecmdrwolffe');if(u&&(R.sdef(q).kw.assault||!R.sdef(q).kw.adept)){c.wolffeAsk=1;
     R.decide(S,{p:s.owner,kind:'wolffeYes',title:`${R.def(s).name}: Clone Cmdr. Wolffe — ¿agotar la carta? (hasta 3 escuadrones sin Adept ganan ASSAULT; los de ASSAULT impreso pueden usar impacto o precisión)`,data:{ship:s.id,q:q.id},opts:[{id:'yes',label:'Sí, agotar'},{id:'no',label:'No'}]})}}}
  return r};
 R.promptH.wolffeYes={apply(S,q,sel){if(!sel.length||sel[0]!=='yes')return;const s=R.byId(S,q.data.ship);const u=rdy(s,'clonecmdrwolffe');const c=S.cmdSq;if(!u||!c||c.wolffe)return;u.ex=1;c.wolffe=1;ev(S,s.owner,`${R.def(s).name}: Clone Cmdr. Wolffe agota su carta`);wolGrant(S,c,R.byId(S,q.data.q))},
  ai(){return ['yes']}};
 const se6=R.sqEnd;R.sqEnd=function(S){const a=S.sqAct;const q=a&&R.byId(S,a.id);const r=se6.call(this,S);if(r&&r.ok&&q){q.assault=false;q.wolffeAcc=false}return r};
 /* ===== Lote 7 (v129): Shriv Surgaav (imagen hallada en el mod: "Shriv Suurgav") ===== */
 if(!G.UPG.shrivsurgaav)G.UPG.shrivsurgaav={id:'shrivsurgaav',name:'Shriv Surgaav',type:'wtor',pts:6,fac:['rebel'],img:'assets/upg/shrivsurgaav.jpg'};
 const SHT=['wteam','steam','offret','defret','ion','turbo'];
 R.promptH.u5shriv={apply(S,q,sel){const s=R.byId(S,q.data.ship);if(!s||s.destroyed||sel[0]==='no')return;const ci=s.up.findIndex(u=>u.id==='shrivsurgaav');if(ci<0)return;
   const [eid,uid]=sel[0].split(':');const e=R.byId(S,+eid);if(!e||e.destroyed)return;const ui=(e.up||[]).findIndex(u=>u.id===uid);if(ui<0)return;
   if(s.rev==='sq'&&!s.revUsed)s.revUsed=true;else if(s.toks.sq>0)s.toks.sq--;else return;
   s.up.splice(ci,1);const gone=e.up.splice(ui,1)[0];ev(S,s.owner,`${R.def(s).name}: Shriv Surgaav descarta ${(G.UPG[gone.id]||{}).name||gone.id} de ${R.def(e).name}`)},
  ai(S,q){let b=null,bv=0;for(const o of q.opts){if(o.id==='no')continue;const u=G.UPG[o.id.split(':')[1]]||{};if((u.pts||0)>bv){bv=u.pts||0;b=o.id}}return [b&&bv>=5?b:'no']}};
 const urS=R.upReveal;R.upReveal=function(S,s){if(urS)urS.call(this,S,s);
  if(S.ask||!has(s,'shrivsurgaav')||!((s.rev==='sq'&&!s.revUsed)||s.toks.sq>0))return;const opts=[];
  for(const e of S.ships)if(!e.destroyed&&e.owner!==s.owner&&G.polyDist(R.basePoly(s),R.basePoly(e))<=M.RANGE[0])for(const u of e.up||[]){const d=G.UPG[u.id];if(d&&SHT.includes(d.type))opts.push({id:`${e.id}:${u.id}`,label:`${R.def(e).name}: ${d.name}`})}
  if(opts.length)R.decide(S,{p:s.owner,kind:'u5shriv',title:`${R.def(s).name}: Shriv Surgaav — ¿descartar un dial/ficha de Escuadrón y esta carta para descartar una mejora enemiga a alcance cercano?`,data:{ship:s.id},opts:[...opts,{id:'no',label:'No'}]})};
 /* ===== Lote 8 (v130): cartas sin imagen, efecto tomado de la wiki de Armada ===== */
 const WIKI='';
 /* Stronghold: escuadrón amigo con ENJAMBRE a distancia 1–2 que defiende → ataque obstruido */
 const meS=R.measure;R.measure=function(S,att,az,tgt,tz){const m=meS.call(this,S,att,az,tgt,tz);
  if(m&&m.ok&&!m.obstructed&&tgt&&!R.isShip(tgt)&&R.hasKw(S,tgt,'swarm')&&S.ships.some(s=>!s.destroyed&&s.owner===tgt.owner&&has(s,'stronghold')&&G.polyDist(R.basePoly(s),G.circlePoly(tgt.x,tgt.y,M.SQ_R))<=M.DIST[1]))m.obstructed=true;return m};
 /* Sovereign: al inicio de la Fase de Naves, cambia fichas de hasta 3 naves amigas a distancia 1–5 */
 const sovOpts=(S,s,done)=>{const o=[];for(const f of S.ships){if(f.destroyed||f.owner!==s.owner||done.includes(f.id)||!(f===s||near(s,f,4)))continue;for(const a of ['nav','sq','rep','con'])if(f.toks[a]>0)for(const b of ['nav','sq','rep','con'])if(b!==a&&!(f.toks[b]>0))o.push({id:`${f.id}:${a}:${b}`,label:`${R.def(f).name}: ${a} → ${b}`})}return o};
 R.promptH.u5sov={apply(S,q,sel){const s=R.byId(S,q.data.ship);if(!s||sel[0]==='no'||!sel.length)return;const u=s.up.find(x=>x.id==='sovereign');if(!u)return;const [fid,a,b]=sel[0].split(':');const f=R.byId(S,+fid);if(!f||!(f.toks[a]>0)||f.toks[b]>0)return;
   u.ex=1;f.toks[a]=0;f.toks[b]=1;ev(S,s.owner,`Sovereign: ${R.def(f).name} cambia su ficha ${a} por ${b}`);const done=[...q.data.done,f.id];
   if(done.length<3){const o=sovOpts(S,s,done);if(o.length)R.decide(S,{p:s.owner,kind:'u5sov',title:'Sovereign — ¿otra nave? (hasta 3)',data:{ship:s.id,done},opts:[...o,{id:'no',label:'Terminar'}]})}},
  ai(S,q){const o=q.opts.find(x=>/:sq:(nav|con)$/.test(x.id)&&!S.sqs.some(z=>!z.destroyed&&z.owner===q.p));return [o?o.id:'no']}};
 const cssS=R.cmdShipStart;R.cmdShipStart=function(S){if(cssS)cssS.call(this,S);
  for(const s of S.ships)if(!s.destroyed&&rdy(s,'sovereign')&&!S.ask){const o=sovOpts(S,s,[]);if(o.length)R.decide(S,{p:s.owner,kind:'u5sov',title:`${R.def(s).name}: Sovereign — agota para cambiar 1 ficha de comando de hasta 3 naves amigas a distancia 1–5`,data:{ship:s.id,done:[]},opts:[...o,{id:'no',label:'No'}]})}};
 /* Hyperwave Signal Boost: en tu turno de la Fase de Escuadrones activa hasta tu valor de escuadrón (cerca–largo) */
 const sqaH=R.sqActivate;R.sqActivate=function(S,id){const q=R.byId(S,id);
  if(S.hsb&&(S.phase!=='squadron'||S.turn!==S.hsb.p))S.hsb=null;
  if(q&&S.phase==='squadron'&&!S.sqAct&&q.owner===S.turn&&!q.activated&&!q.destroyed){
   if(S.hsb&&!S.hsb.ids.includes(id))return {err:'Hyperwave Signal Boost: solo los escuadrones elegidos este turno'};
   if(!S.hsb&&!(S.sqCount>0))for(const s of S.ships){const u=!s.destroyed&&s.owner===q.owner&&rdy(s,'hyperwavesignalboost');if(!u)continue;const n=sqv(s);
    const inr=z=>G.polyDist(R.basePoly(s),G.circlePoly(z.x,z.y,M.SQ_R))<=M.RANGE[2];if(!inr(q))continue;
    const L=S.sqs.filter(z=>z!==q&&!z.destroyed&&!z.reserve&&z.owner===q.owner&&!z.activated&&inr(z)).sort((a,b)=>Math.hypot(a.x-q.x,a.y-q.y)-Math.hypot(b.x-q.x,b.y-q.y)).slice(0,n-1);
    if(L.length+1>2){u.ex=1;S.hsb={p:q.owner,ids:[id,...L.map(z=>z.id)]};S.sqCount=2-S.hsb.ids.length;ev(S,q.owner,`${R.def(s).name}: Hyperwave Signal Boost activa ${S.hsb.ids.length} escuadrones este turno`);break}}}
  return sqaH.call(this,S,id)};
 /* v246: si un escuadrón elegido por Hyperwave fue destruido, el turno termina al no quedar elegidos (antes la partida quedaba bloqueada) */
 const sqeH=R.sqEnd;R.sqEnd=function(S){const r=sqeH.call(this,S);
  if(r&&r.ok&&S.hsb&&S.phase==='squadron'&&!S.sqAct&&S.turn===S.hsb.p&&!S.hsb.ids.some(i=>{const z=R.byId(S,i);return z&&!z.destroyed&&!z.activated})){S.hsb=null;R.sqPass(S,true)}
  return r};
 /* ===== Lote 9 (v131): Ravager (wiki) ===== */
 const cmRv=R.cmdMods;R.cmdMods=function(S){const out=[...(cmRv?cmRv.call(this,S):[])];const a=S.atk;if(!a||a.step!=='mod')return out;const att=R.byId(S,a.att);
  if(R.isShip(att)&&has(att,'ravager')&&att.toks.con>0&&!(att.conUsedRound===S.round&&!a.conTouched)&&a.dice.length)out.push({k:'u5:ravager',label:'Ravager: gasta la ficha Concentrar fuego para añadir 1 dado (en vez de relanzar)',ai:true});return out};
 const cdRv=R.cmdMod;R.cmdMod=function(S,act){if(act&&act.k==='u5:ravager'){const a=S.atk;if(!a)return {err:'sin ataque'};const att=R.byId(S,a.att);
   if(!R.isShip(att)||!has(att,'ravager')||att.toks.con<1||(att.conUsedRound===S.round&&!a.conTouched)||!a.dice.length)return {err:'no disponible'};
   const c=bestColor(a,R.isShip(R.byId(S,a.tgt)));a.dice.push(R.rollDie(S,c));att.toks.con--;att.conUsedRound=S.round;a.conTouched=true;ev(S,att.owner,'Ravager: la ficha Concentrar fuego añade 1 dado');return {ok:1}}
  return cdRv.call(this,S,act)};
 /* ===== Lote A (v132): cartas cuya imagen se descargó de imgur (texto real) ===== */
 for(const id of ['annihilator','avenger','b2rockettroopers','battledroidreserves','beastofburden','cataclysm','chimaera','corrupter','devastator','dominator','eclipse','executor','foremanslabor','gildedaegis','harrow','hyperwavesignalboost','interdictor','invincible','invisiblehand','lucidvoice','novadefiant','passelargente','patriotfist','rakehell','ravager','relentless','runehaako','sanalaor','sanhill','seventhfleetstardestroyer','shumai','sovereign','stronghold','sunder','ti99','tideofprogressxii','tikkes','tseriestacticaldroid','warlord'])if(G.UPG[id])G.UPG[id].img='assets/upg/'+id+'.jpg';
 const cmA=R.cmdMods;R.cmdMods=function(S){const out=[...(cmA?cmA.call(this,S):[])];const a=S.atk;if(!a||a.step!=='mod')return out;const att=R.byId(S,a.att),tgt=R.byId(S,a.tgt);if(!R.isShip(att))return out;const sh=R.isShip(tgt);a.u6=a.u6||{};
  if(!sh&&has(att,'annihilator')&&!a.u6.anni&&free(a).length)out.push({k:'u6:anni',label:'Annihilator: relanza 1 dado',ai:free(a).some(([d])=>dv(d,false)===0)});
  if(rdy(att,'b2rockettroopers')&&!a.u6.b2&&!a.salvo){if(sh&&a.band<=2)out.push({k:'u6:b2s',label:'B2 Rocket Troopers: agota → el defensor gana 1 ficha de incursión',ai:true});else if(!sh&&a.dice.length)out.push({k:'u6:b2q',label:'B2 Rocket Troopers: agota → añade 1 dado de un color ya presente',ai:true})}
  if(sh&&has(att,'patriotfist')&&!a.u6.pf&&a.band>=2&&att.shipAtks<=1&&!att.pfDone)out.push({k:'u6:pf',label:'Patriot Fist: añade 2 dados azules (no podrás atacar de nuevo en esta activación)',ai:false});
  {const u=att.up.find(x=>x.id==='shumai');if(sh&&u&&u.rounds&&u.rounds.includes(S.round)&&!a.u6.shu&&free(a).length)out.push({k:'u6:shu',label:'Shu Mai: relanza hasta 3 dados (los de menor valor)',ai:free(a).some(([d])=>dv(d,true)===0)})}
  return out};
 const cdA=R.cmdMod;R.cmdMod=function(S,act){if(act&&typeof act.k==='string'&&act.k.startsWith('u6:')){const a=S.atk;if(!a)return {err:'sin ataque'};const att=R.byId(S,a.att),tgt=R.byId(S,a.tgt);const sh=R.isShip(tgt);a.u6=a.u6||{};const w=act.k.slice(3);if(!R.cmdMods(S).some(x=>x.k===act.k))return {err:'no disponible'};
   if(w==='anni'){const L=free(a).sort((x,y)=>dv(x[0],false)-dv(y[0],false));a.u6.anni=1;rr(S,a,L[0][1]);ev(S,att.owner,'Annihilator: relanza 1 dado');return {ok:1}}
   if(w==='b2s'){const u=rdy(att,'b2rockettroopers');u.ex=1;a.u6.b2=1;const ro=R.raidOf(tgt);const c=['nav','con','rep','sq'].find(k=>!ro[k])||'nav';R.gainRaid(S,tgt,c);ev(S,att.owner,`B2 Rocket Troopers: ${R.def(tgt).name} gana una ficha de incursión (${c})`);return {ok:1}}
   if(w==='b2q'){const u=rdy(att,'b2rockettroopers');u.ex=1;a.u6.b2=1;a.dice.push(R.rollDie(S,bestColor(a,false)));ev(S,att.owner,'B2 Rocket Troopers: añade 1 dado');return {ok:1}}
   if(w==='pf'){a.u6.pf=1;att.pfDone=S.round;a.dice.push(R.rollDie(S,'b'),R.rollDie(S,'b'));ev(S,att.owner,'Patriot Fist: añade 2 dados azules; no atacará de nuevo en esta activación');return {ok:1}}
   if(w==='shu'){a.u6.shu=1;const L=free(a).sort((x,y)=>dv(x[0],true)-dv(y[0],true)).filter(([d])=>dv(d,true)<=R.dieEV(d.c,true)).slice(0,3);L.forEach(([d,i])=>rr(S,a,i));ev(S,att.owner,`Shu Mai: relanza ${L.length} dado(s)`);return {ok:1}}
   return {err:'no disponible'}}
  return cdA.call(this,S,act)};
 /* Patriot Fist: sin más ataques; Lucid Voice: armamento; */
 const ltA=R.legalTargets;R.legalTargets=function(S,att,zone,viaCmd){let res=ltA.call(this,S,att,zone,viaCmd);if(!R.isShip(att))return res;
  if(att.pfDone===S.round&&S.act&&S.act.ship===att.id&&att.shipAtks>=1&&!(S.atk&&S.atk.att===att.id))return [];
  if(has(att,'lucidvoice'))for(const t of res){if(!R.isShip(t.o))continue;if(zone==='rear')t.pool=['r','r','r'];else if(zone==='left'||zone==='right'){const i=t.pool.indexOf('b');if(i>=0)t.pool.splice(i,1);if(t.m&&t.m.band<=1)t.pool.push('k')}}
  return res};
 const eaA=R.endActivation;R.endActivation=function(S){const s=R.byId(S,S.act&&S.act.ship);if(s)s.pfDone=null;return eaA.call(this,S)};
 /* Shu Mai: elegir 2 rondas no consecutivas tras desplegar */
 R.promptH.u6shu={apply(S,q,sel){const s=R.byId(S,q.data.ship);const u=s&&s.up.find(x=>x.id==='shumai');if(!u)return;const v=(sel[0]&&sel[0]!=='none'?sel[0]:'2-4').split('-').map(Number);u.rounds=v;ev(S,s.owner,`${R.def(s).name}: Shu Mai marca las rondas ${v[0]} y ${v[1]}`)},ai(){return ['2-4']}};
 const cadA=R.cmdAfterDeploy;R.cmdAfterDeploy=function(S){if(cadA)cadA.call(this,S);
  for(const s of S.ships)if(!s.destroyed&&has(s,'shumai')){const o=[];for(let a=1;a<=6;a++)for(let b=a+2;b<=6;b++)o.push({id:`${a}-${b}`,label:`Rondas ${a} y ${b}`});
   if(S.ask){s.up.find(x=>x.id==='shumai').rounds=[2,4]}else R.decide(S,{p:s.owner,kind:'u6shu',title:`${R.def(s).name}: Shu Mai — elige 2 rondas no consecutivas`,data:{ship:s.id},opts:o,noSkip:true})}};
 /* Interdictor: cuando una nave se activa, agota para preparar otra carta de esta nave */
 const uaA=R.upActivate;R.upActivate=function(S,s){if(uaA)uaA.call(this,S,s);
  for(const f of S.ships){if(f.destroyed)continue;const u=rdy(f,'interdictor');if(!u)continue;const NR=['hyperwavesignalboost','battledroidreserves','tideofprogressxii','tseriestacticaldroid'];
   const c=f.up.filter(x=>x.ex&&x.id!=='interdictor').sort((x,y)=>((G.UPG[y.id]||{}).pts||0)-((G.UPG[x.id]||{}).pts||0))[0];if(c&&(f===s||f.owner!==s.owner||true)){u.ex=1;c.ex=0;ev(S,f.owner,`${R.def(f).name}: Interdictor prepara ${(G.UPG[c.id]||{}).name||c.id}`)}}};
 /* Seventh Fleet Star Destroyer / Foreman's Labor */
 const drA=R.dmgReduce;R.dmgReduce=function(S,att,tgt,a,total){total=drA.call(this,S,att,tgt,a,total);if(!R.isShip(tgt)||total<=0)return total;
  if(has(tgt,'seventhfleetstardestroyer')&&a.tZone==='front'){const f=S.ships.find(f=>f!==tgt&&!f.destroyed&&f.owner===tgt.owner&&rdy(f,'seventhfleetstardestroyer')&&near(tgt,f,3));if(f){rdy(f,'seventhfleetstardestroyer').ex=1;total--;ev(S,tgt.owner,`${R.def(tgt).name}: Seventh Fleet Star Destroyer (copia de ${R.def(f).name}) reduce el daño en 1`)}}
  {const u=rdy(tgt,'foremanslabor');if(u&&total>0&&a.tZone&&tgt.shields[a.tZone]>0){u.ex=1;total--;ev(S,tgt.owner,`${R.def(tgt).name}: Foreman's Labor reduce el daño en 1`)}}
  return total};
 /* Tide of Progress XII: descarta una carta de daño boca arriba con rasgo Nave */
 const dcA=R.dealCard;R.dealCard=function(S,s,fu){const c=dcA.call(this,S,s,fu);
  if(c&&c.up&&c.t==='ship'&&R.isShip(s)){const u=rdy(s,'tideofprogressxii');const i=s.dmg.indexOf(c);if(u&&i>=0){u.ex=1;s.dmg.splice(i,1);S.discard=S.discard||[];S.discard.push(c);ev(S,s.owner,`${R.def(s).name}: Tide of Progress XII descarta la carta de daño ${c.n}`);return {n:'(descartada)',t:'none',up:false}}}
  return c};
 /* Corrupter: bombarderos activados con Escuadrón +1 velocidad */
 R.sqSpeedMod=function(S,q,a){if(a&&a.byCmd&&S.cmdSq&&R.hasKw(S,q,'bomber')){const c=R.byId(S,S.cmdSq.ship);if(c&&has(c,'corrupter'))return 1}return 0};
 /* Harrow: en maniobra de velocidad 1, primera guiñada II */
 const ylA=R.yawList;R.yawList=function(s,speed,boost){const b=ylA.call(this,s,speed,boost);if(speed===1&&b.length&&has(s,'harrow'))b[0]=2;return b};
 /* TI-99: escuadrones amigos sin activar a distancia 1–3 ganan CONTRAATAQUE 3 (o +1) */
 const ti99=(S,q)=>!q.activated&&S.ships.some(s=>!s.destroyed&&s.owner===q.owner&&has(s,'ti99')&&G.polyDist(R.basePoly(s),G.circlePoly(q.x,q.y,M.SQ_R))<=M.DIST[2]);
 const coA=R.counterOf;R.counterOf=function(S,q){let c=coA.call(this,S,q);if(ti99(S,q))c=R.sdef(q).kw.counter?c+1:Math.max(c,3);return c};
 const uadA=R.upAttackDone;R.upAttackDone=function(S,att,tgt,total,a){if(uadA)uadA.call(this,S,att,tgt,total,a);if(a&&a.counter&&att&&!R.isShip(att)&&ti99(S,att)){att.activated=true;ev(S,att.owner,`TI-99: ${R.sdef(att).name} queda activado tras contraatacar`)}};
 /* Cataclysm: tras empezar la Fase de Naves, gasta ficha Concentrar fuego para colocar la ficha de objetivo */
 const cssA=R.cmdShipStart;R.cmdShipStart=function(S){if(cssA)cssA.call(this,S);
  for(const s of S.ships)if(!s.destroyed&&has(s,'cataclysm')&&s.toks.con>0&&!s.ign&&!S.ask){const b=ignBand(s);if(!b)continue;const L=igtargets(S,s,b);
   if(L.length)R.decide(S,{p:s.owner,kind:'u5ign',title:`${R.def(s).name}: Cataclysm — ¿gastar 1 ficha Concentrar fuego para colocar la ficha de objetivo?`,data:{ship:s.id,b,cat:1},opts:[...L.map(f=>({id:String(f.id),label:R.def(f).name})),{id:'no',label:'No'}]})}};
 {const h=R.promptH.u5ign,ap=h.apply;h.apply=function(S,q,sel){const s=R.byId(S,q.data.ship);if(q.data.cat&&s&&sel[0]!=='no'&&sel[0]!=='none'&&sel.length){if(!(s.toks.con>0))return;s.toks.con--}return ap.call(this,S,q,sel)}}
 /* T-Series Tactical Droid: ficha de Reparar/Navegar/Concentrar fuego resuelta como dial */
 const rpA=R.repairPoints;R.repairPoints=function(S,useDial,useTok){const s=R.byId(S,S.act&&S.act.ship);let p=rpA.call(this,S,useDial,useTok);
  if(s&&S._ts&&p>0&&!(useDial&&s.rev==='rep'&&!s.revUsed)&&useTok&&s.toks.rep>0){const e=R.faceup(s,'Power Failure')?Math.floor(R.def(s).eng/2):R.def(s).eng;p=Math.max(p,e)}return p};
 const rA=R.repair;R.repair=function(S,useDial,useTok){const s=R.byId(S,S.act&&S.act.ship);const u=s&&rdy(s,'tseriestacticaldroid');const tokOnly=s&&!(useDial&&s.rev==='rep'&&!s.revUsed)&&useTok&&s.toks.rep>0;
  if(u&&tokOnly)S._ts=1;const r=rA.call(this,S,useDial,useTok);S._ts=0;if(r&&r.ok&&u&&tokOnly){u.ex=1;ev(S,s.owner,`${R.def(s).name}: T-Series Tactical Droid resuelve Reparar como dial`)}return r};
 R.tsNavOK=s=>!!rdy(s,'tseriestacticaldroid');R.tsNavUse=(S,s)=>{const u=rdy(s,'tseriestacticaldroid');if(u){u.ex=1;ev(S,s.owner,`${R.def(s).name}: T-Series Tactical Droid resuelve Navegar como dial`)}};
 /* T-Series: ficha de Concentrar fuego resuelta como dial (+1 dado de un color ya presente) */
 {const aT=R.atkAction;R.atkAction=function(S,act){if(!act||act.t!=='conTokTS')return aT.call(this,S,act);const a=S.atk;if(!a||a.step!=='mod')return {err:'no disponible'};const at=R.byId(S,a.att);if(!at||!R.isShip(at))return {err:'no disponible'};
  const u=rdy(at,'tseriestacticaldroid');if(!u||!(at.toks.con>0)||(at.conUsedRound===S.round&&!a.conTouched))return {err:'no disponible'};
  const probe=aT.call(this,S,{t:'conTok',die:-1});if(probe&&probe.err&&/asalto/.test(probe.err))return probe;
  const cols=[...new Set(a.dice.map(d=>d.c))];if(!cols.length)return {err:'sin dados'};const c=cols.includes(act.color)?act.color:cols[0];
  at.toks.con--;u.ex=1;a.dice.push(R.rollDie(S,c));at.conUsedRound=S.round;a.conTouched=true;ev(S,at.owner,`${R.def(at).name}: T-Series Tactical Droid resuelve Concentrar fuego como dial (+1 dado)`);return {ok:1}}}
 /* Cartas sin recurrencia: solo se preparan pagando su coste de preparación */
 const NRC={swivelmountbatteries:['con'],clonecaptainzak:['con'],clonenavigationofficer:['nav','sq','rep','con'],hyperwavesignalboost:['rep','sq'],battledroidreserves:['rep'],tideofprogressxii:['rep'],tseriestacticaldroid:['sq','rep','nav','con'],electroniccountermeasures:['rep'],slicertools:['rep']};
 const uerA=R.upEndRound;
 /* RRG «Ready Cost»: el jugador PUEDE pagar el coste de preparación (elige el tipo de ficha); si ambos pueden, se turnan de una en una empezando por el primer jugador. La IA paga sola. */
 const nrcToks=(S,s,u)=>NRC[u.id].filter(k=>s.toks[k]>0&&!G.SLOT.tokBan((s.up||[]).map(x=>x.id),(G.UPG[u.id]||{}).type));
 const nrcNext=S=>{const Q=S.nrcQ||[];while(Q.length){const it=Q.shift();const s=R.byId(S,it.sid);const u=s&&!s.destroyed&&(s.up||[]).find(x=>x.id===it.uid);if(!u||!u.ex)continue;const o=nrcToks(S,s,u);if(!o.length)continue;
   R.decide(S,{p:s.owner,kind:'nrcPay',noSkip:true,title:`${R.def(s).name}: ¿pagar para preparar ${(G.UPG[u.id]||{}).name}? (coste de preparación: 1 ficha)`,data:{sid:s.id,uid:u.id},opts:o.map(k=>({id:k,label:'Gastar ficha '+k})).concat([{id:'no',label:'No pagar'}])});return}};
 R.promptH.nrcPay={apply(S,q,sel){const s=R.byId(S,q.data.sid);const u=s&&(s.up||[]).find(x=>x.id===q.data.uid);if(u&&u.ex&&sel.length&&sel[0]!=='no'&&NRC[u.id].includes(sel[0])&&s.toks[sel[0]]>0){s.toks[sel[0]]--;u.ex=0;ev(S,s.owner,`${R.def(s).name}: paga 1 ficha ${sel[0]} para preparar ${(G.UPG[u.id]||{}).name}`)}nrcNext(S)},
  ai(S,q){return [q.opts[0].id]}};
 R.upEndRound=function(S){const keep=[],hq={0:[],1:[]};for(const s of S.ships)for(const u of s.up||[])if(u.ex&&NRC[u.id]&&!s.destroyed){const o=nrcToks(S,s,u);if(!o.length){keep.push(u);continue}
   if(R.isHuman&&R.isHuman(S,s.owner)){keep.push(u);hq[s.owner].push({sid:s.id,uid:u.id});continue}
   const k=o[0];s.toks[k]--;ev(S,s.owner,`${R.def(s).name}: paga 1 ficha ${k} para preparar ${(G.UPG[u.id]||{}).name}`)}
  const r=uerA?uerA.call(this,S):undefined;keep.forEach(u=>u.ex=1);
  const f=S.first||0,Q=[];for(let i=0;i<Math.max(hq[0].length,hq[1].length);i++){for(const p of [f,1-f])if(hq[p][i])Q.push(hq[p][i])}S.nrcQ=(S.round<6||S.unlimited)?Q:[];if(S.nrcQ.length)nrcNext(S);return r};
 /* ===== Lote B (v133) ===== */
 const CK=['nav','sq','rep','con'];const capOf=f=>R.tokCap?R.tokCap(f):R.def(f).cmd;const canGain=(f,k)=>!(f.toks[k]>0)&&CK.filter(x=>f.toks[x]>0).length<capOf(f);
 /* Rune Haako: al revelar, toma fichas de otra nave amiga (1–5) o de la carta (2 comodín) */
 const rhOpts=(S,s,u)=>{const o=[];if((u.tk==null?2:u.tk)>0)for(const k of CK)if(canGain(s,k))o.push({id:`card:${k}`,label:`De la carta: ficha ${k}`});
  for(const f of S.ships)if(f!==s&&!f.destroyed&&f.owner===s.owner&&near(s,f,4))for(const k of CK)if(f.toks[k]>0&&canGain(s,k))o.push({id:`${f.id}:${k}`,label:`De ${R.def(f).name}: ficha ${k}`});return o};
 R.promptH.u6rune={apply(S,q,sel){const s=R.byId(S,q.data.ship);const u=s&&s.up.find(x=>x.id==='runehaako');if(!u||!sel.length||sel[0]==='no'||sel[0]==='none')return;const [src,k]=sel[0].split(':');if(!canGain(s,k))return;
   if(src==='card'){if(u.tk==null)u.tk=2;if(u.tk<1)return;u.tk--}else{const f=R.byId(S,+src);if(q.data.from&&q.data.from!==f.id)return;if(!f||!(f.toks[k]>0))return;f.toks[k]=0;q.data.from=f.id}
   s.toks[k]=1;ev(S,s.owner,`${R.def(s).name}: Rune Haako gana una ficha ${k}`);const o=rhOpts(S,s,u).filter(x=>x.id.startsWith('card:')||!q.data.from||x.id.startsWith(q.data.from+':'));
   if(o.length)R.decide(S,{p:s.owner,kind:'u6rune',title:'Rune Haako — ¿otra ficha?',data:{ship:s.id,from:q.data.from||null},opts:[...o,{id:'no',label:'Terminar'}]})},
  ai(S,q){const s=R.byId(S,q.data.ship);const want=s.rev==='con'?'nav':'con';const o=q.opts.find(x=>x.id.endsWith(':'+want)&&!x.id.startsWith('card:'));return [o?o.id:'no']}};
 /* Tikkes / Nova Defiant / Passel Argente / Rune Haako al revelar */
 R.promptH.u6tik={apply(S,q,sel){const s=R.byId(S,q.data.ship);const u=s&&s.up.find(x=>x.id==='tikkes');if(!u||!sel.length||sel[0]==='no'||sel[0]==='none')return;const k=sel[0];if(!canGain(s,k))return;u.tk=s.rev;s.toks[k]=1;ev(S,s.owner,`${R.def(s).name}: Tikkes pone una ficha ${u.tk} en su carta y gana una ficha ${k} (el próximo dial será ${u.tk})`)},ai(){return ['no']}};
 R.promptH.u6nova={apply(S,q,sel){const s=R.byId(S,q.data.ship);const u=s&&s.up.find(x=>x.id==='novadefiant');if(!u||!u.tk||sel[0]!=='yes')return;u.tk=0;for(const k of CK)s.toks[k]=Math.max(1,s.toks[k]||0);ev(S,s.owner,`${R.def(s).name}: Nova Defiant descarta las fichas de su carta y las gana`)},ai(S,q){const s=R.byId(S,q.data.ship);return [CK.filter(k=>s.toks[k]>0).length<=1?'yes':'no']}};
 R.promptH.u6passel={apply(S,q,sel){const s=R.byId(S,q.data.ship);if(!s||!sel.length||sel[0]==='no'||sel[0]==='none')return;const k=sel[0];if(!CK.includes(k))return;s.dials.unshift(k);s.passelX=S.round;ev(S,s.owner,`${R.def(s).name}: Passel Argente gana un dial adicional (${k})`)},ai(S,q){return ['con']}};
 const urB=R.upReveal;R.upReveal=function(S,s){if(urB)urB.call(this,S,s);const d=s.rev;if(!d)return;
  {const u=s.up.find(x=>x.id==='passelargente');if(u){u.pt=u.pt||{};if(!u.pt[d]){u.pt[d]=1;ev(S,s.owner,`${R.def(s).name}: Passel Argente coloca una ficha ${d} en su carta`)}}}
  {const u=s.up.find(x=>x.id==='novadefiant');if(u&&u.tk===undefined)u.tk=1;if(u&&u.tk&&!S.ask)R.decide(S,{p:s.owner,kind:'u6nova',title:`${R.def(s).name}: Nova Defiant — ¿descartar las 4 fichas de la carta para ganarlas?`,data:{ship:s.id},opts:[{id:'yes',label:'Sí'},{id:'no',label:'No'}]})}
  {const u=s.up.find(x=>x.id==='tikkes');if(u&&!u.tk&&!S.ask){const o=CK.filter(k=>canGain(s,k)).map(k=>({id:k,label:`Ganar ficha ${k}`}));if(o.length)R.decide(S,{p:s.owner,kind:'u6tik',title:`${R.def(s).name}: Tikkes — ¿poner una ficha ${d} en la carta para ganar una ficha a tu elección? (tus próximos diales deberán ser ${d})`,data:{ship:s.id},opts:[...o,{id:'no',label:'No'}]})}}
  {const u=s.up.find(x=>x.id==='runehaako');if(u&&!S.ask){const o=rhOpts(S,s,u);if(o.length)R.decide(S,{p:s.owner,kind:'u6rune',title:`${R.def(s).name}: Rune Haako — toma fichas de otra nave amiga a distancia 1–5 o de la carta`,data:{ship:s.id,from:null},opts:[...o,{id:'no',label:'No'}]})}}};
 /* Passel Argente: con los 4 tipos en la carta, dial adicional tras resolver el primero */
 const eaB=R.endActivation;R.endActivation=function(S){return eaB.call(this,S)};
 const uaB=R.upActivate;R.upActivate=function(S,s){if(uaB)uaB.call(this,S,s);const u=s.up&&s.up.find(x=>x.id==='passelargente');
  if(u&&u.pt&&CK.every(k=>u.pt[k])&&s.passelX!==S.round&&!S.ask&&s.dials&&s.dials.length){s.passelX=S.round;R.decide(S,{p:s.owner,kind:'u6pas2',title:`${R.def(s).name}: Passel Argente — elige tu dial adicional (ganas su ficha de comando además del dial revelado)`,data:{ship:s.id},opts:[...CK.map(k=>({id:k,label:`Dial ${k} (resolverlo tras el primero)`})),...CK.filter(k=>canGain(s,k)).map(k=>({id:'tok:'+k,label:`Gastarlo ya: ganar ficha ${k}`})),{id:'no',label:'No'}]})}};
 R.promptH.u6pas2={apply(S,q,sel){const s=R.byId(S,q.data.ship);if(!s||!sel.length)return;if(sel[0].startsWith('tok:')){const k=sel[0].slice(4);if(CK.includes(k)&&canGain(s,k)){s.toks[k]=1;ev(S,s.owner,`${R.def(s).name}: Passel Argente gasta su dial adicional al instante y gana una ficha ${k}`)}return}if(!CK.includes(sel[0]))return;const k=sel[0];s.passelDial=k;ev(S,s.owner,`${R.def(s).name}: Passel Argente revela un dial adicional (${k})`)},ai(S,q){return ['con']}};
 /* el dial adicional se resuelve como segundo dial: al gastar el primero, el adicional pasa a ser el dial revelado */
 for(const fn of ['cmdSquadron','repair','maneuver','atkAction','dialToToken'])if(typeof R[fn]==='function'){const f0=R[fn];R[fn]=function(S,...a){const s=S.act&&R.byId(S,S.act.ship);const b=s&&s.revUsed;const r=f0.call(this,S,...a);if(s&&s.passelDial&&!b&&s.revUsed&&S.act&&S.act.ship===s.id){s.dupDial=(s.rev===s.passelDial);if(s.dupDial)ev(S,s.owner,`${R.def(s).name}: no puede resolver el mismo comando dos veces en su activación (el dial adicional solo sirve para ganar la ficha)`);s.rev=s.passelDial;s.revUsed=false;s.passelDial=null;if(s.rev==='sq')s.sqUsed=false;if(s.rev==='rep')s.repUsed=false;ev(S,s.owner,`${R.def(s).name}: dial adicional de Passel Argente disponible (${s.rev})`)}return r}}
 /* Tikkes: fuerza los diales de la Fase de Mando */
 const sdB=R.setDials;R.setDials=function(S,p,map){map=Object.assign({},map);for(const s of S.ships)if(s.owner===p&&!s.destroyed){const u=s.up&&s.up.find(x=>x.id==='tikkes');if(u&&u.tk){map[s.id]=Array(6).fill(u.tk);ev(S,p,`${R.def(s).name}: Tikkes obliga a asignar diales ${u.tk}`);u.tk=null}}return sdB.call(this,S,p,map)};
 /* San Hill: fichas de Escuadrón de la carta → activaciones extra por turno */
 R.sqExtra=S=>(S.sanHill&&S.sanHill.round===S.round&&S.sanHill.p===S.turn)?S.sanHill.n:0;
 R.promptH.u6san={apply(S,q,sel){const s=R.byId(S,q.data.ship);const u=s&&s.up.find(x=>x.id==='sanhill');if(!u||!sel.length)return;const n=Math.min(+sel[0]||0,u.tk);if(n<=0)return;u.tk-=n;S.sanHill={p:s.owner,n,round:S.round};ev(S,s.owner,`${R.def(s).name}: San Hill descarta ${n} ficha(s): +${n} escuadrón(es) por turno en esta fase`)},
  ai(S,q){const s=R.byId(S,q.data.ship);const n=S.sqs.filter(z=>!z.destroyed&&z.owner===s.owner).length;return [n>=4&&S.round>=2?String(Math.min(2,q.opts.length-1)):'0']}};
 const assB=R.aceSqStart;R.aceSqStart=function(S){if(assB)assB.call(this,S);for(const s of S.ships){const u=!s.destroyed&&s.up&&s.up.find(x=>x.id==='sanhill');if(!u)continue;if(u.tk==null)u.tk=2;if(u.tk>0&&!S.ask)R.decide(S,{p:s.owner,kind:'u6san',title:`${R.def(s).name}: San Hill — ¿cuántas fichas descartar? (+1 escuadrón por turno cada una)`,data:{ship:s.id},opts:Array.from({length:u.tk+1},(_,i)=>({id:String(i),label:String(i)})),noSkip:true})}};
 /* Beast of Burden: al activarte, gasta 1 ficha de defensa tuya para preparar 1 de una nave amiga a distancia 1–3 */
 const ORD=['brace','redirect','evade','contain','scatter','salvo'];
 R.promptH.u6beast={apply(S,q,sel){const s=R.byId(S,q.data.ship);const u=s&&s.up.find(x=>x.id==='beastofburden');if(!u||(u.ex&&!q.data.more)||!sel.length||sel[0]==='no'||sel[0]==='none')return;const [fid,ti]=sel[0].split(':').map(Number);const f=R.byId(S,fid);const t=f&&f.def[ti];if(!t||t.st!=='exh')return;
   const mine=(s.def||[]).filter(x=>x.st!=='gone').sort((x,y)=>(x.st==='exh'?-1:0)-(y.st==='exh'?-1:0)||ORD.indexOf(y.t)-ORD.indexOf(x.t))[0];if(!mine)return;if(mine.st==='ready')mine.st='exh';else mine.st='gone';u.ex=1;t.st='ready';
   ev(S,s.owner,`${R.def(s).name}: Beast of Burden gasta su ficha ${mine.t} y prepara la ficha ${t.t} de ${R.def(f).name}`);
   const o=bbOpts(S,s);if(o.length&&(s.def||[]).some(x=>x.st!=='gone'))R.decide(S,{p:s.owner,kind:'u6beast',title:'Beast of Burden — ¿otra ficha?',data:{ship:s.id,more:1},opts:[...o,{id:'no',label:'Terminar'}]})},
  ai(S,q){const o=q.opts.find(x=>/brace|redirect/.test(x.label));return [o&&S.round>=2?o.id:'no']}};
 const bbOpts=(S,s)=>{const o=[];for(const f of S.ships)if(f!==s&&!f.destroyed&&f.owner===s.owner&&near(s,f,2))f.def.forEach((t,i)=>{if(t.st==='exh')o.push({id:`${f.id}:${i}`,label:`${R.def(f).name}: ${t.t}`})});return o};
 const uaC=R.upActivate;R.upActivate=function(S,s){if(uaC)uaC.call(this,S,s);if(S.ask||!rdy(s,'beastofburden')||!(s.def||[]).some(x=>x.st!=='gone'))return;const o=bbOpts(S,s);
  if(o.length)R.decide(S,{p:s.owner,kind:'u6beast',title:`${R.def(s).name}: Beast of Burden — agota y gasta una ficha de defensa tuya para preparar una de una nave amiga a distancia 1–3`,data:{ship:s.id},opts:[...o,{id:'no',label:'No'}]})};
 /* Battle Droid Reserves: Reparar */
 const rB=R.repair;R.repair=function(S,...a){const s=R.byId(S,S.act&&S.act.ship);const r=rB.call(this,S,...a);const u=s&&rdy(s,'battledroidreserves');
  if(r&&r.ok&&u&&S.act.rep&&(s.dmg.length)){u.ex=1;S.act.rep.bdr=1;let n=0;for(const c of s.dmg)if(c.up&&c.t==='crew'){c.up=false;n++}ev(S,s.owner,`${R.def(s).name}: Battle Droid Reserves voltea ${n} carta(s) Crew boca abajo; descartar cartas boca abajo cuesta 1 punto menos`)}return r};
 /* ===== Lote C (v134): Sa Nalaor, Rakehell, Sunder, Gilded Aegis, Invisible Hand ===== */
 const raC9=R.reactAvail;R.reactAvail=function(S,tgt,a,t){if(R.isShip(tgt)&&has(tgt,'sanalaor')&&tgt.speed>=2&&a&&a.step==='def'&&!a.evadeDone&&t.t!=='evade'&&t.st!=='gone')return true;return raC9?raC9.call(this,S,tgt,a,t):false};
 /* Rakehell: Navegar a velocidad 0 → 1 clic de guiñada en el sitio */
 const mvC9=R.maneuver;R.maneuver=function(S,opts){const s=R.byId(S,S.act&&S.act.ship);const nav=s&&((opts.navDial&&s.rev==='nav'&&!s.revUsed)||(opts.navTok&&s.toks.nav>0));const rk=s&&opts&&opts.speed===0&&opts.rake&&has(s,'rakehell')&&nav?Math.sign(opts.rake):0;const a0=s&&s.a;
  const r=mvC9.call(this,S,opts);if(r&&!r.err&&rk&&!s.destroyed){const x0=s.x,y0=s.y;const g=R.guidePt(s,rk),dl=rk*M.CLICK,cs=Math.cos(dl),sn=Math.sin(dl),vx=x0-g[0],vy=y0-g[1];s.a=a0+dl;s.x=g[0]+vx*cs-vy*sn;s.y=g[1]+vx*sn+vy*cs; /* RRG p.17: maniobra de velocidad 0 con guiñada: la nave gira sobre las guías del lado de la guiñada */
   if(S.ships.some(o=>o!==s&&!o.destroyed&&G.satOverlap(R.basePoly(s),R.basePoly(o)))){s.a=a0;s.x=x0;s.y=y0}else ev(S,s.owner,`${R.def(s).name}: Rakehell gira 1 clic sobre las guías de la herramienta (sin avanzar)`)}return r};
 /* Sunder: crítico azul o negro → descarta la carta para descartar una mejora del defensor */
 const SUT=['offret','ion','ord','turbo','wteam'];
 R.promptH.u6sun={apply(S,q,sel){const s=R.byId(S,q.data.ship),t=R.byId(S,q.data.tgt);if(!s||!t||!sel.length||sel[0]==='no'||sel[0]==='none')return;const ci=s.up.findIndex(u=>u.id==='sunder');const ui=(t.up||[]).findIndex(u=>u.id===sel[0]);if(ci<0||ui<0)return;s.up.splice(ci,1);const g=t.up.splice(ui,1)[0];ev(S,s.owner,`Sunder: se descarta para descartar ${(G.UPG[g.id]||{}).name||g.id} de ${R.def(t).name}`)},
  ai(S,q){let b=null,bv=0;for(const o of q.opts){const u=G.UPG[o.id];if(u&&(u.pts||0)>bv){bv=u.pts;b=o.id}}return [b&&bv>=7?b:'no']}};
 const aaC9=R.atkAction;R.atkAction=function(S,act){const a=S.atk;
  if(act&&act.t==='lock'&&a&&a.step==='mod'&&!a.sunFx){const att=R.byId(S,a.att),tgt=R.byId(S,a.tgt);
   if(R.isShip(att)&&R.isShip(tgt)&&has(att,'sunder')&&!a.noCritFx&&a.dice.some(d=>(d.c==='b'||d.c==='k')&&(d.f==='C'||d.f==='HC'))){a.sunFx=1;
    const o=(tgt.up||[]).filter(u=>G.UPG[u.id]&&SUT.includes(G.UPG[u.id].type)).map(u=>({id:u.id,label:G.UPG[u.id].name}));
    if(o.length&&!S.ask){R.decide(S,{p:att.owner,kind:'u6sun',title:'Sunder — ¿descartar esta carta para descartar una mejora del defensor?',data:{ship:att.id,tgt:tgt.id},opts:[...o,{id:'no',label:'No'}]});if(S.ask)return {ok:1,ask:1}}}}
  return aaC9.call(this,S,act)};
 /* Gilded Aegis: al final de la Fase de Mando o de Naves */
 R.promptH.u6gild={apply(S,q,sel){const s=R.byId(S,q.data.ship);if(!s||!sel.length||sel[0]==='no'||sel[0]==='none')return;const z=sel[0];if(s.shields[z]==null)return;const t=(s.def||[]).filter(x=>x.t==='redirect'&&x.st!=='gone').sort((x,y)=>(x.st==='exh'?-1:1)-(y.st==='exh'?-1:1))[0];if(!t)return;
   const avail=Object.keys(s.shields).filter(k=>k!==z).reduce((a,k)=>a+s.shields[k],0),mx=Math.min(avail,6-s.shields[z]);t.st='gone';
   if(mx<=0){ev(S,s.owner,`${R.def(s).name}: Gilded Aegis descarta una ficha Redirect (sin escudos que mover)`);return}
   R.decide(S,{p:s.owner,kind:'u6gild2',title:`${R.def(s).name}: Gilded Aegis — ¿cuántos escudos mover a ${z}? (máx. ${mx})`,data:{ship:s.id,z,mx},noSkip:true,opts:Array.from({length:mx},(_,i)=>({id:String(i+1),label:String(i+1)}))})},ai(){return ['no']}};
 R.promptH.u6gild2={apply(S,q,sel){const s=R.byId(S,q.data.ship);if(!s)return;const z=q.data.z;let want=Math.max(1,Math.min(+sel[0]||q.data.mx,q.data.mx)),n=0;
   while(n<want&&s.shields[z]<6){const g=Object.keys(s.shields).filter(k=>k!==z&&s.shields[k]>0).sort((x,y)=>s.shields[y]-s.shields[x])[0];if(!g)break;s.shields[g]--;s.shields[z]++;n++}
   ev(S,s.owner,`${R.def(s).name}: Gilded Aegis mueve ${n} escudo(s) a ${z} (máx. 6; no se recuperan escudos allí mientras supere su valor máximo)`)},ai(S,q){return [String(q.data.mx)]}};
 const gild=S=>{for(const s of S.ships)if(!s.destroyed&&has(s,'gildedaegis')&&(s.def||[]).some(x=>x.t==='redirect'&&x.st!=='gone')&&!S.ask)R.decide(S,{p:s.owner,kind:'u6gild',title:`${R.def(s).name}: Gilded Aegis — ¿descartar una ficha Redirect para mover escudos a una zona? (máx. 6 en ella)`,data:{ship:s.id},opts:[...Object.keys(s.shields).map(z=>({id:z,label:z})),{id:'no',label:'No'}]})};
 {const rsG=R.repairSpend;R.repairSpend=function(S,kind,arg){const s=S.act&&R.byId(S,S.act.ship);if(kind==='shield'&&s&&has(s,'gildedaegis')&&arg&&s.shields[arg.zone]>R.def(s).zones[arg.zone].sh)return {err:'Gilded Aegis: no puedes recuperar escudos en una zona que supere su valor máximo'};return rsG.call(this,S,kind,arg)}}
 const cssC9=R.cmdShipStart;R.cmdShipStart=function(S){if(cssC9)cssC9.call(this,S);gild(S)};
 const assC9=R.aceSqStart;R.aceSqStart=function(S){if(assC9)assC9.call(this,S);gild(S)};
 /* Invisible Hand: apartar escuadrones con ENJAMBRE y colocarlos con el comando Escuadrón a distancia 3 */
 R.promptH.u6ihs={apply(S,q,sel){const s=R.byId(S,q.data.ship);if(!s||sel[0]!=='yes')return;let k=5;const L=S.sqs.filter(z=>z.owner===s.owner&&!z.destroyed&&!z.reserve&&R.sdef(z).kw.swarm).sort((a,b)=>R.sdef(a).pts-R.sdef(b).pts);
   for(const z of L){if(k<=0)break;z.reserve=true;z.destroyed=true;z.x=-9999;z.y=-9999;z.ih=s.id;k--}ev(S,s.owner,`${R.def(s).name}: Invisible Hand aparta ${5-k} escuadrón(es) con ENJAMBRE`)},ai(){return ['yes']}};
 const cadC9=R.cmdAfterDeploy;R.cmdAfterDeploy=function(S){if(cadC9)cadC9.call(this,S);for(const s of S.ships)if(!s.destroyed&&has(s,'invisiblehand')&&S.sqs.some(z=>z.owner===s.owner&&!z.destroyed&&R.sdef(z).kw.swarm)&&!S.ask)
   R.decide(S,{p:s.owner,kind:'u6ihs',title:`${R.def(s).name}: Invisible Hand — ¿apartar hasta 5 escuadrones con ENJAMBRE junto a la carta de nave?`,data:{ship:s.id},opts:[{id:'yes',label:'Sí'},{id:'no',label:'No'}]})};
 const ihCands=(S,q,s)=>{const out=[];const nm=['delante','delante-der.','derecha','detrás-der.','detrás','detrás-izq.','izquierda','delante-izq.'];
  for(let b=0;b<3;b++){const lo=b?M.DIST[b-1]:0,hi=M.DIST[b];const r0=M.SQ_R+(lo?lo:0)+ (b?0:6);
   for(let k=0;k<8;k++){const a=s.a+k*Math.PI/4;let found=null;
    for(let r=lo+10;r<=hi+260&&!found;r+=10){const x=s.x+Math.sin(a)*r,y=s.y-Math.cos(a)*r;if(x<M.SQ_R||y<M.SQ_R||x>M.W-M.SQ_R||y>M.H-M.SQ_R)continue;if(R.sqBlocked&&R.sqBlocked(S,q,x,y))continue;const sd=G.polyDist(G.circlePoly(x,y,M.SQ_R),R.basePoly(s));if(sd>lo&&sd<=hi)found=[x,y]}
    if(found)out.push({id:found.map(Math.round).join(':'),label:`Dist. ${b+1} · ${nm[k]}`,x:found[0],y:found[1]})}}return out};
 const ihAuto=(S,q,s)=>{const en=S.ships.filter(e=>!e.destroyed&&e.owner!==s.owner).concat(S.sqs.filter(e=>!e.destroyed&&e.owner!==s.owner));let best=null,bd=1e9;
  for(const c of ihCands(S,q,s)){const d=Math.min(...en.map(e=>Math.hypot(e.x-c.x,e.y-c.y)),9e8);if(d<bd){bd=d;best=c}}return best};
 const ihAsk=(S,s)=>{const c=S.cmdSq;if(!c||S.ask)return;const placed=c.ihN||0;const res=S.sqs.filter(z=>z.reserve&&z.ih===s.id);if(!res.length||c.left-0<1)return;
  R.decide(S,{p:s.owner,kind:'u6ihp',title:`${R.def(s).name}: Invisible Hand — ¿colocar un escuadrón apartado a distancia 1–3? (sustituye a una activación; no podrá moverse)`,data:{ship:s.id},opts:res.map(z=>({id:String(z.id),label:R.sdef(z).name+' #'+z.id})).concat([{id:'no',label:'Terminar'}])})};
 R.promptH.u6ihp={apply(S,q,sel){const s=R.byId(S,q.data.ship);if(!s||!sel.length||sel[0]==='no'||sel[0]==='none')return;const z=R.byId(S,+sel[0]);if(!z||!z.reserve||z.ih!==s.id)return;const o=ihCands(S,z,s);if(!o.length){ev(S,s.owner,'Invisible Hand: no hay posición válida');return}
   R.decide(S,{p:s.owner,kind:'u6ihq',title:`${R.def(s).name}: Invisible Hand — elige dónde colocar el escuadrón`,data:{ship:s.id,sq:z.id},noSkip:true,opts:o.map(x=>({id:x.id,label:x.label}))})},ai(S,q){const s=R.byId(S,q.data.ship);const c=S.cmdSq;const o=q.opts.filter(x=>x.id!=='no');return o.length&&c&&c.left>(c.extra?c.extra.length:0)?[o[0].id]:['no']}};
 R.promptH.u6ihq={apply(S,q,sel){const s=R.byId(S,q.data.ship),z=R.byId(S,q.data.sq),c=S.cmdSq;if(!s||!z||!c)return;let [x,y]=String(sel[0]).split(':').map(Number);if(!(x>0))return;
   if(R.sqBlocked(S,z,x,y)){const alt=ihCands(S,z,s).sort((p,q)=>Math.hypot(p.x-x,p.y-y)-Math.hypot(q.x-x,q.y-y))[0];if(!alt){ev(S,s.owner,'Invisible Hand: la posición ya no es válida');return}x=alt.x;y=alt.y} /* RRG Overlapping: nunca bajo una nave */
   z.reserve=false;z.destroyed=false;z.x=x;z.y=y;z.activated=false;z.ih=null;z.ihNoMove=S.round;c.extra=c.extra||[];c.extra.push(z.id);c.ihN=(c.ihN||0)+1;
   ev(S,s.owner,`${R.def(s).name}: Invisible Hand coloca ${R.sdef(z).name} a distancia 1–3 (no puede moverse en esta activación; actívalo con este comando)`);
   if(c.ihN<c.left)ihAsk(S,s)},ai(S,q){const s=R.byId(S,q.data.ship);const best=ihAuto(S,R.byId(S,q.data.sq),s);return [best?best.id:q.opts[0].id]}};
 const csC9=R.cmdSquadron;R.cmdSquadron=function(S,useDial,useTok){const r=csC9.call(this,S,useDial,useTok);if(r&&r.ok&&!S.ask){const s=R.byId(S,S.act.ship);if(has(s,'invisiblehand'))ihAsk(S,s)}return r};
 const csmC9=R.canSqMove;if(csmC9)R.canSqMove=function(S,q){if(q&&q.ihNoMove===S.round&&S.cmdSq&&S.sqAct&&S.sqAct.byCmd)return false;return csmC9.apply(this,arguments)};
 /* ===== Lote 8 (v136): ranuras / mando de flota — Chimaera ===== */
 {const FC=()=>Object.values(G.UPG).filter(x=>x.type==='fcmd');
  const chimStart=S=>{for(const p of [S.first,1-S.first])for(const s of S.ships){if(s.owner!==p||s.destroyed||!has(s,'chimaera'))continue;
   const opts=[];const eq=new Set(S.ships.filter(x=>x.owner===p&&!x.destroyed).flatMap(x=>(x.up||[]).map(y=>y.id)));
   for(const o of (s.up||[]).filter(y=>(G.UPG[y.id]||{}).type==='fcmd')){const old=G.UPG[o.id];
    for(const n of FC()){if(n.id===o.id||eq.has(n.id)||(n.fac&&!n.fac.includes(R.def(s).faction))||!n.impl)continue;opts.push({id:o.id+':'+n.id,label:`${old.name} → ${n.name} (${n.pts} pts)`})}}
   if(opts.length&&!S.ask)R.decide(S,{p,kind:'u6chim',title:`${R.def(s).name}: Chimaera — ¿sustituir una carta de mando de flota?`,data:{ship:s.id},opts})}};
  R.promptH.u6chim={apply(S,q,sel){if(!sel.length||sel[0]==='none'||sel[0]==='no')return;const s=R.byId(S,q.data.ship);if(!s||s.destroyed||!has(s,'chimaera'))return;const [o,n]=sel[0].split(':');
    const ui=s.up.findIndex(y=>y.id===o);if(ui<0||!G.UPG[n])return;s.up.splice(ui,1,{id:n,ex:0});S.discard=S.discard||[];ev(S,q.p,`${R.def(s).name}: Chimaera descarta ${G.UPG[o].name} y equipa ${G.UPG[n].name}`)},ai(S,q){let b=null,bp=-1;for(const o of q.opts){const [od,nw]=o.id.split(':');const d=(G.UPG[nw]||{}).pts||0,e=(G.UPG[od]||{}).pts||0;if(d>e&&d>bp){bp=d;b=o.id}}return b?[b]:['none']}};
  const rbCh=R.cmdRoundBegin;R.cmdRoundBegin=function(S){if(rbCh)rbCh.call(this,S);chimStart(S)};
  const cadCh=R.cmdAfterDeploy;R.cmdAfterDeploy=function(S){if(cadCh)cadCh.call(this,S);chimStart(S)};
  const uaaCh=R.upAiAnswer;R.upAiAnswer=function(S,q){const r=uaaCh.call(this,S,q);return q.kind==='fleetcmd'&&q.opts&&!q.opts.some(o=>o.id===r)?'discard':r}}

 /* ===== Lote 9 (v141): revisión de todas las cartas con las imágenes originales de 713 px ===== */
 Object.assign(T,{
  paragon:"Al atacar a una nave a la que ya has atacado esta ronda, añade 1 dado negro a tu reserva.",
  expertshieldtech:"Al defender, durante el paso de Gastar fichas de defensa, cuando gastes una ficha de Redirigir puedes reducir en 1 el daño total del ataque en vez de resolver el efecto de esa ficha.",
  foresight:"Al resolver el efecto de Evadir puedes afectar a 1 dado adicional. Al resolver el efecto de Redirigir puedes elegir 1 zona adyacente adicional que sufra daño.",
  torynfarr:"Mientras otra nave o escuadrón amigo a distancia 1–3 ataca, puede relanzar 1 dado azul.",
  jainaslight:"Puedes ignorar los efectos de obstáculos solapados. Tus ataques no pueden ser obstruidos.",
  garelshonor:"Cuando te solapas con una nave enemiga, esa nave sufre una carta de daño boca arriba en vez de boca abajo.",
  ahsokatano:"Durante la activación de una nave amiga a distancia 1–5, puedes agotar esta carta para descartar 1 ficha de comando de esa nave. Si lo haces, esa nave puede ganar 1 ficha de comando de cualquier tipo."});
 Object.assign(T,{
  ioncannonbatteries:"Crítico azul: elige y descarta 1 ficha de comando del defensor; si no tiene fichas de comando, la zona defensora pierde 1 escudo.",
  overloadpulse:"Crítico azul: agota todas las fichas de defensa del defensor.",
  dodonnaspride:"Crítico azul: cancela todos los dados de ataque para infligir 1 carta de daño boca arriba al defensor.",
  commanderwoldar:"Mientras un escuadrón amigo sin ENJAMBRE a distancia 1–3 ataca a un escuadrón, puede relanzar 1 dado de cualquier color.",
  directorkrennic:"Concentrar fuego: al atacar a alcance medio-largo, si gastaste un dial de Concentrar fuego puedes relanzar cualquier número de dados rojos de tu reserva; si gastaste una ficha, hasta 2 dados rojos.",
  clonecaptainzak:"Al atacar desde tus zonas lateral o trasera, puedes agotar esta carta para añadir 1 dado de un color que ya esté en tu reserva (no a un ataque Salvo). Sin recurrencia: se prepara pagando 1 ficha de Concentrar fuego.",
  clonenavigationofficer:"Al revelar un comando Concentrar fuego, Navegar o Escuadrón, puedes agotar esta carta para que una nave amiga a distancia 1–5 gane 1 ficha de ese tipo. Sin recurrencia: se prepara pagando 1 ficha de comando cualquiera.",
  swivelmountbatteries:T.swivelmountbatteries+" Sin recurrencia: se prepara pagando 1 ficha de Concentrar fuego.",
  projectionexperts:"Reparar: puedes gastar hasta 2 puntos de ingeniería para mover esa cantidad de escudos de tu nave a una nave amiga a distancia 1–5."});
 /* Toryn Farr también ayuda a escuadrones amigos (distancia 1–3 de la nave) */
 {const sqNearShip=(S,q,sh)=>G.polyDist(G.circlePoly(q.x,q.y,M.SQ_R),R.basePoly(sh))<=M.DIST[2];
  const tfS=(S,q)=>S.ships.find(x=>!x.destroyed&&x.owner===q.owner&&has(x,'torynfarr')&&sqNearShip(S,q,x));
  const cmT=R.cmdMods;R.cmdMods=function(S){const out=[...(cmT?cmT.call(this,S):[])];const a=S.atk;if(!a||a.step!=='mod')return out;const q=R.byId(S,a.att);if(!q||R.isShip(q))return out;a.u4=a.u4||{};
   if(!a.u4.tf&&tfS(S,q)&&free(a).some(([d])=>d.c==='b'))out.push({k:'u4:tfs',label:'Toryn Farr: relanza 1 dado azul',ai:free(a).some(([d])=>d.c==='b'&&dv(d,false)===0)});return out};
  const cdT=R.cmdMod;R.cmdMod=function(S,act){if(act&&act.k==='u4:tfs'){const a=S.atk;if(!a)return {err:'sin ataque'};const q=R.byId(S,a.att);a.u4=a.u4||{};const L=free(a).filter(([d])=>d.c==='b').sort((x,y)=>dv(x[0],false)-dv(y[0],false));
    if(R.isShip(q)||a.u4.tf||!L.length||!tfS(S,q))return {err:'no disponible'};a.u4.tf=1;rr(S,a,L[0][1]);ev(S,q.owner,'Toryn Farr: relanza 1 dado azul del escuadrón');return {ok:1}}return cdT.call(this,S,act)}}
 /* Ahsoka Tano (oficial): reescrita en v235 (js/officers.js) */
 R.promptH.u7ahs={apply(S,q,sel){const s=R.byId(S,q.data.ship),f=R.byId(S,q.data.from);if(!s||!f||!sel.length||!CK.includes(sel[0]))return;const u=rdy(f,'ahsokatano');if(!u||!(s.toks[sel[0]]>0))return;u.ex=1;s.toks[sel[0]]=0;
   ev(S,f.owner,`${R.def(f).name}: Ahsoka Tano agota la carta y descarta la ficha ${sel[0]} de ${R.def(s).name}`);const o=CK.filter(k=>canGain(s,k));
   if(o.length)R.decide(S,{p:s.owner,kind:'u7ahs2',title:`${R.def(s).name}: Ahsoka Tano — ¿ganar 1 ficha de comando de cualquier tipo?`,data:{ship:s.id},opts:[...o.map(k=>({id:k,label:`Ganar ficha ${k}`})),{id:'no',label:'No'}]})},
  ai(S,q){const s=R.byId(S,q.data.ship);const w=['nav','sq','rep','con'].filter(k=>s.toks[k]>0);return w.length&&q.opts.some(o=>o.id===w[0])&&false?[w[0]]:['no']}};
 R.promptH.u7ahs2={apply(S,q,sel){const s=R.byId(S,q.data.ship);if(!s||!sel.length||!CK.includes(sel[0])||!canGain(s,sel[0]))return;s.toks[sel[0]]=1;ev(S,s.owner,`${R.def(s).name}: gana una ficha ${sel[0]} (Ahsoka Tano)`)},ai(S,q){const s=R.byId(S,q.data.ship);const pr=s.rev==='nav'?['sq','rep','con','nav']:['con','nav','rep','sq'];return [pr.find(k=>q.opts.some(o=>o.id===k))||'no']}};
 /* Strategic Adviser: en tu turno de activar, si la nave (grande) aún no ha activado, agota la carta: tu oponente activa una nave en su lugar (FAQ: solo si la nave podría activar este turno) */
 R.sadvCands=(S,p)=>S.phase==='ship'&&S.turn===p&&!S.act&&!(S.bailForce!=null&&(f=>f&&!f.destroyed&&!f.activated)(R.byId(S,S.bailForce)))&&R.unactivated(S,1-p).length>0?R.unactivated(S,p).filter(s=>R.def(s).size==='large'&&(s.up||[]).some(u=>u.id==='strategicadviser'&&!u.ex)):[];
 R.sadvUse=(S,p)=>{const c=R.sadvCands(S,p);if(!c.length)return {err:'Strategic Adviser no disponible'};const s=c[0];s.up.find(u=>u.id==='strategicadviser'&&!u.ex).ex=1;ev(S,p,`${R.def(s).name}: Strategic Adviser (agotada) — el oponente activa una nave en su lugar`);S.turn=1-p;S.lastPass=-1;return {ok:1}};
 Object.assign(T,{strategicadviser:'Solo nave grande. Cuando sea tu turno de activar, si la nave equipada podría activar este turno, puedes agotar esta carta: tu oponente activa una nave en su lugar.'});
 if(G.UPG.strategicadviser){G.UPG.strategicadviser.pts=4;G.UPG.strategicadviser.unique=true}
 /* Entradas duplicadas/erróneas del catálogo del mod: comandantes catalogados como oficiales y Shriv con nombre mal escrito */
 for(const k of ['bailorgana','generaldraven','admiralozzel','shrivsuurgav'])delete G.UPG[k];
 if(G.UPG.demolisher){G.UPG.demolisher.impl=true;G.UPG.demolisher.txt='Durante tu paso de Ataque solo puedes realizar 1 ataque. Puedes realizar 1 de tus ataques después de ejecutar tu primera maniobra durante tu activación. (Errata del RRG)'}
 for(const [k,t] of Object.entries(T)){const u=G.UPG[k];if(u){u.txt=t;u.impl=true}}
}
install();
})(typeof globalThis!=='undefined'?globalThis:window);
