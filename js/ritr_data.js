/* Rebellion in the Rim — datos del libro de reglas (pp. 9-33). Nada de esto es inventado: localizaciones (pp. 32-33), habilidades (pp. 29-31),
   condiciones (cartas Low Fuel / Low Morale / Low Supplies). Los iconos de recompensa del escaneo no se leen: tipo 'u' = cualquier mejora, 's' = escuadrones. */
(function(G){
const L=(n,ar,rw,b,ef,co,st)=>({n,ar,rw:rw.map(r=>({t:r[0],w:r[1],l:r[2],ic:r[3]||''})),b,ef:ef||[],co:co||[],st:st||[]});
const U=(w,l,ic)=>['u',w,l,ic],Q=(w,l)=>['s',w,l];
const LOCS=[
 L('Ord Mantell',[5,1],[U(10,5,'offret'),U(10,5,'defret')],1,['repair'],[],['advanced_gunnery']),
 L('Dantooine',[1],[U(10,5,'steam'),U(8,4,'officer')],1,['spynet'],['double_agent','holonet_override']),
 L('Dathomir',[1],[U(10,5,'title')],0,['destiny'],['hired_scum']),
 L('Mandalore',[1],[U(10,5,'officer'),U(10,5,'ord')],2,['ally','repair'],['recruit_allies']),
 L('Mygeeto',[1],[U(8,4,'fcmd'),U(8,4,'ion')],1,['diplomats','resources'],['volatile_cargo']),
 L('Concord Dawn',[1,2],[Q(30,15)],1,['skilled'],['pilot_defection','hired_scum']),
 L('Atollon',[2],[U(10,5,'turbo')],0,['destiny'],[],['hyperspace_migration','marked_for_destruction']),
 L('Felucia',[2],[U(10,5,'officer')],1,['resources'],['steal_supplies']),
 L('Mon Cala',[2],[U(10,5,'defret'),U(10,5,'title')],2,['skilled','repair'],['recruit_allies']),
 L('Raxus Prime',[2],[U(10,5,'ion'),U(8,4,'exp')],0,[],['volatile_cargo'],['dangerous_territory']),
 L('Yavin',[2],[U(10,5,'steam'),U(14,6,'ord')],0,[],[],['precision_strike']),
 L('Lothal',[2,3],[Q(30,15)],1,['resources'],['holonet_override','prototype_recovery']),
 L('Kessel',[3],[U(12,6,'title')],1,['resources'],['volatile_cargo'],['rift_ambush','rift_assault']),
 L('Montross',[3],[Q(30,15),U(10,5,'offret')],1,['skilled'],['pilot_defection'],['minefields','precision_strike']),
 L('Nal Hutta',[3],[Q(24,12)],1,['ally','spynet'],['recruit_allies'],['most_wanted']),
 L('Rodia',[3],[U(10,5,'turbo')],2,['skilled','diplomats'],[],['superior_positions']),
 L('Saleucami',[3],[U(10,5,'ion')],1,[],[],['advanced_gunnery','hyperspace_assault']),
 L('Nar Shaddaa',[3,4],[U(8,4,'officer')],1,['repair'],['hired_scum']),
 L('Geonosis',[4],[U(10,5,'ion'),U(8,4,'title')],1,[],['prototype_recovery']),
 L('Ryloth',[4],[U(10,5,'wteam')],2,['skilled','diplomats'],['holonet_override'],['surprise_attack']),
 L("Smuggler's Run",[4],[Q(24,12)],1,['spynet'],['hired_scum'],['asteroid_tactics']),
 L('Sullust',[4],[U(10,5,'defret'),U(10,5,'officer')],2,['skilled','resources'],['steal_supplies'],['abandoned_mining_facility']),
 L('Tatooine',[4],[U(10,4,'offret')],0,['destiny'],[],['most_wanted']),
 L('Utapau',[4],[U(10,5,'turbo')],1,[],[],['opening_salvo']),
 L('Ring of Kafrene',[4,5],[U(8,4,'officer'),U(10,5,'ord')],1,['spynet'],['double_agent'],['contested_outpost']),
 L('Bespin',[5],[U(8,4,'steam'),U(8,4,'title')],1,['resources'],['steal_supplies'],['volatile_deposits']),
 L('Dagobah',[5],[U(8,4,'offret')],0,['destiny'],[],['superior_positions']),
 L('Endor',[5],[U(10,5,'wteam'),U(8,4,'exp')],0,[],['pilot_defection']),
 L('Hoth',[5],[U(10,5,'ion')],0,[],[],['asteroid_tactics','infested_fields']),
 L('Mustafar',[5],[U(8,4,'fsup'),U(10,5,'turbo')],1,['resources'],[],['hyperspace_assault'])];
const BORDER=l=>l.ar.length>1;
const ADJ={1:[2,5],2:[1,3],3:[2,4],4:[3,5],5:[4,1]};
const SUBAREA=['Mandalore','Concord Dawn','Nal Hutta','Nar Shaddaa']; /* subáreas: no se pueden colocar bases iniciales */
/* Objetivos que el libro no recomienda para Task Force (p. 8) */
const NOREC=['targeting_beacons','blockade_run','fire_lanes','fleet_ambush','planetary_ion_cannon','intel_sweep'];
const BASEDEF=['base_defense_ion_cannon','base_defense_fighter_wing','base_defense_armed_station'];
const ICN={officer:'Oficial',ord:'Munición',steam:'Equipo de apoyo',title:'Título',offret:'Retrofit ofensivo',defret:'Retrofit defensivo',exp:'Retrofit experimental',fcmd:'Mando de flota',fsup:'Apoyo de flota',ion:'Cañones de iones',turbo:'Turboláseres',wteam:'Equipo de armas'};
/* 'wtor' (equipo de armas / retrofit ofensivo) vale como ambos */
const icOk=(ic,ty)=>!ic||ty===ic||(ty==='wtor'&&(ic==='wteam'||ic==='offret'));
const EFFN={ally:'Aliado',destiny:'Destino',diplomats:'Diplomáticos',repair:'Astilleros',resources:'Recursos',skilled:'Astronautas expertos',spynet:'Red de espías'};
const EFFD={ally:'Antes de una batalla: añade a tu flota 1 nave sin mejoras o hasta 3 escuadrones irregulares no únicos, hasta 45 pts (solo esa partida).',
 destiny:'En batalla: cambia 1 dado a cualquier cara, o gana un dial extra con cualquier comando al revelar.',
 diplomats:'Al inicio de la fase de estrategia: elige un área; los asaltos enemigos a localizaciones libres de esa área dan Low Morale.',
 repair:'En Refit: cada jugador quita 1 cicatriz extra y/o retira 1 tipo extra de escuadrón/mejora.',
 resources:'En Refit: quita Low Fuel / Low Supplies. 2 recursos = construir 1 base en una localización con tu presencia.',
 skilled:'Fin de estrategia: cada jugador puede dar 1 veterano extra. También descarta Low Morale.',
 spynet:'En batalla, tras el despliegue: reposiciona 1 nave o 2 escuadrones propios.'};
const COND={
 fuel:{n:'Low Fuel',t:'Antes de desplegar, el rival elige: (a) tus naves no pueden desplegarse a más de velocidad 1; (b) tus naves deben desplegarse tocando tu borde. Se descarta si juegas con «Steal Supplies» o pagando 1 recurso.',opts:{speed:'Naves a velocidad ≤1',edge:'Naves tocando su borde'}},
 morale:{n:'Low Morale',t:'No puedes declarar asaltos en un área con diplomáticos enemigos. Antes de desplegar, el rival elige: (a) tus escuadrones deben desplegarse con la base tocando tu borde; (b) cada nave puede tener 1 ficha de comando menos que su valor de comando. Se descarta si juegas «Recruit Allies» o pagando 1 astronautas expertos.',opts:{sqedge:'Escuadrones tocando su borde',cmd:'1 ficha de comando menos'}},
 supplies:{n:'Low Supplies',t:'Antes de desplegar, el rival elige: (a) cada nave obtiene 1 punto de ingeniería menos en su primer comando de ingeniería; (b) no preparas tus mejoras en la fase de estado. En Refit quitas 1 cicatriz menos que bases tengas. Se descarta con «Steal Supplies» o pagando 1 recurso.',opts:{eng:'−1 punto de ingeniería (1.ª vez)',ready:'No preparas mejoras en Estado'}}};
/* Habilidades de comandante: id, nombre, categoría, tier, coste, requisito(id del rango previo), texto */
const AB=[];const A=(id,n,cat,tier,xp,req,txt)=>AB.push({id,n,cat,tier,xp,req:req||null,txt});
A('me1','Master Engineer I','Ingeniería',1,3,0,'Tras desplegar: puedes ganar 1 ficha de ingeniería. Al resolver ingeniería: si gastas ficha, +1 punto; si gastas dial, el primer Reparar casco cuesta 2.');
A('me2','Master Engineer II','Ingeniería',2,3,'me1','Como el I, pero para cada nave amiga.');
A('me3','Master Engineer III','Ingeniería',3,4,'me2','Como el II; además, cada Recuperar escudos permite mover 1 escudo.');
A('re','Repair Expert','Ingeniería',1,2,0,'En Refit, quitas 1 cicatriz adicional de una nave o escuadrón.');
A('inf1','Infiltrator I','Espionaje',1,2,0,'Tras desplegar, si tu insignia es pequeña puedes recolocarla en tu zona de despliegue.');
A('inf2','Infiltrator II','Espionaje',2,3,'inf1','Tras desplegar, 1 nave amiga mediana o pequeña se recoloca en tu zona.');
A('inf3','Infiltrator III','Espionaje',3,4,'inf2','Tras desplegar, 1 nave no enorme se recoloca; al inicio de la ronda 1, hasta 2 naves hacen maniobra a velocidad 1.');
A('con1','Concealment I','Espionaje',1,2,0,'Defiendes a distancia 1 de obstáculo: descarta 1 ficha de defensa para cancelar 1 dado.');
A('con2','Concealment II','Espionaje',2,3,'con1','Igual para cualquier nave amiga.');
A('con3','Concealment III','Espionaje',3,3,'con2','Una nave amiga puede descartar hasta 2 fichas; cancela 1 dado por ficha.');
A('mg1','Master Gunner I','Artillería',1,3,0,'Tras desplegar, ganas 1 ficha de artillería. Al resolver artillería solo con ficha, puedes tratarlo como si gastaras dial.');
A('mg2','Master Gunner II','Artillería',2,3,'mg1','Cada nave amiga puede ganar 1 ficha de artillería; mismo efecto.');
A('mg3','Master Gunner III','Artillería',3,4,'mg2','Y al resolver artillería con dial, el dado añadido puede ser de cualquier color.');
A('ag1','Ambush Gunner I','Artillería',1,3,0,'Atacando a distancia 1-2 de obstáculo o nave amiga, tus ataques no se obstruyen.');
A('ag2','Ambush Gunner II','Artillería',2,3,'ag1','Para cualquier nave amiga.');
A('ion','Ion Technician','Artillería',2,3,0,'Una nave amiga atacando puede añadir 1 dado azul; si lo hace, quita 1 dado de la reserva.');
A('oe','Ordnance Expert','Artillería',2,3,0,'Una nave amiga atacando a corto alcance puede añadir 1 dado negro; si lo hace, quita 1 dado.');
A('rd','Ready Defender','Logística',1,2,0,'No ganas Low Fuel al declarar que defenderás en un área sin base amiga.');
A('ir','Independent Raider','Logística',1,2,0,'No ganas Low Fuel al asaltar un área sin base amiga adyacente a un área con base amiga.');
A('as','Additional Support','Logística',2,3,0,'Una nave con icono de apoyo de flota gana 1 icono adicional.');
A('cs','Command Staff','Logística',2,3,0,'Ganas 1 icono de oficial adicional en tu barra de mejoras.');
A('cb','Command Bridge','Logística',2,4,0,'Una nave mediana o grande sin icono de mando de flota gana 1.');
A('mn1','Master Navigator I','Navegación',1,3,0,'Tras desplegar, ganas 1 ficha de navegación. Al resolver navegar: +1 ángulo en la última articulación o +1 velocidad.');
A('mn2','Master Navigator II','Navegación',2,4,'mn1','Cada nave amiga puede ganar ficha de navegación; mismo efecto.');
A('mn3','Master Navigator III','Navegación',3,4,'mn2','Y 1 ángulo/velocidad adicional.');
A('rh1','Rockhopper I','Navegación',1,2,0,'1 vez por partida, ignoras los efectos de solapar un obstáculo.');
A('rh2','Rockhopper II','Navegación',2,3,'rh1','1 nave amiga puede hacerlo.');
A('mc1','Master Coordinator I','Tácticas de escuadrón',1,3,0,'Tras desplegar, ganas 1 ficha de escuadrón. Al resolver escuadrón con ficha, activas 1 escuadrón adicional.');
A('mc2','Master Coordinator II','Tácticas de escuadrón',2,3,'mc1','Cada nave amiga puede ganar ficha de escuadrón; mismo efecto.');
A('mc3','Master Coordinator III','Tácticas de escuadrón',3,4,'mc2','Los escuadrones activados pueden estar a alcance cercano-largo; con ficha, 1 más.');
A('rdep','Rapid Deployment','Tácticas de escuadrón',1,2,0,'Al desplegar, tus escuadrones pueden ir a distancia 1-3 de una nave amiga.');
A('fgl','Fighter Group Leader','Tácticas de escuadrón',2,4,0,'Al resolver escuadrón una nave amiga, cada escuadrón activado puede repetir 1 dado atacando.');
const ABD={};AB.forEach(a=>ABD[a.id]=a);
/* Chequeo de "Gaming rules": Imperial/Rebel */
G.RITR={ICN,icOk,LOCS,ADJ,SUBAREA,NOREC,BASEDEF,EFFN,EFFD,COND,AB,ABD,BORDER,ACT_CP:4,MAXVAL:250,TF:200,
 OBJN:id=>G.OBJ&&G.OBJ.defs[id]?G.OBJ.defs[id].name:id,
 objCat:id=>G.OBJ&&G.OBJ.defs[id]?G.OBJ.defs[id].cat:'special'};
})(globalThis);
