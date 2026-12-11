/* Textos del visor en español.
 *
 * El cliente de Showdown no tiene traducciones: los textos del registro salen
 * de la tabla global BattleText (battledata.js), con plantillas como
 * "[POKEMON] used **[MOVE]**!". Aquí se sustituyen por las de los juegos en
 * español las que salen en un combate normal: movimientos, eficacia, críticos,
 * fallos, estados, confusión, subidas y bajadas, objetos, habilidades que se
 * activan, cambios, clima y campos, trampas, mega, Z, Dinamax, teracristal y
 * fin del combate. Lo que no está en esta lista se queda en inglés (no se
 * rompe nada: se usan los mismos marcadores [POKEMON], [MOVE]…).
 *
 * Además, fuera de BattleText:
 *  - mensajes sueltos del simulador (|-message|, |message|): rendición, etc.;
 *  - etiquetas de la barra de estado (QUE, PAR, DOR…, «Confuso», «Mofa»…);
 *  - clima y efectos de campo del recuadro del campo y sus turnos;
 *  - las fichas emergentes (tooltips) de los Pokémon y del campo;
 *  - formato, reglas y «X's team:» de la cabecera del registro;
 *  - «Turn N» del campo (en visor.js, sobre el DOM).
 *
 * Los nombres de Pokémon siguen en inglés. Los de movimientos, habilidades y
 * objetos los manda la web con {t:'nombres'} (salen de su Wiki, no se repiten
 * aquí) y se cambian solo al MOSTRARLOS: registro, bocadillo de habilidad y
 * fichas. Los datos del motor (Dex) no se tocan, porque compara nombres.
 *
 * Se activa con ?lang=es en la URL del iframe o con {t:'iniciar', idioma:'es'};
 * con 'en' se restauran las originales.
 */
(function () {
  'use strict';
  var ES = {
    'default': {
      startBattle: '¡Empieza el combate entre [TRAINER] y [TRAINER]!',
      winBattle: '¡**[TRAINER]** ha ganado el combate!',
      tieBattle: '¡Empate entre [TRAINER] y [TRAINER]!',
      opposingPokemon: 'el [NICKNAME] rival',
      team: 'tu equipo',
      opposingTeam: 'el equipo rival',
      party: 'tus Pokémon',
      opposingParty: 'los Pokémon rivales',
      turn: '== Turno [NUMBER] ==',
      switchIn: '¡[TRAINER] sacó a [FULLNAME]!',
      switchInOwn: '¡Adelante, [FULLNAME]!',
      switchOut: '¡[TRAINER] retiró a [NICKNAME]!',
      switchOutOwn: '¡[NICKNAME], vuelve!',
      drag: '¡[FULLNAME] fue arrastrado al combate!',
      faint: '¡[POKEMON] se debilitó!',
      swap: '¡[POKEMON] y [TARGET] se cambiaron de sitio!',
      swapCenter: '¡[POKEMON] se movió al centro!',
      canDynamax: '  ¡[TRAINER] ya puede usar el Dinamax!',
      canDynamaxOwn: '  ¡La energía Dinamax se concentra alrededor de [TRAINER]!',
      zEffect: '  ¡[POKEMON] desata su movimiento Z a plena potencia!',
      move: '¡[POKEMON] usó **[MOVE]**!',
      abilityActivation: '[[ABILITY] de [POKEMON]]',
      mega: '  ¡La [ITEM] de [POKEMON] está reaccionando a la Piedra Llave!',
      megaNoItem: '  ¡[POKEMON] está reaccionando a la Piedra Llave de [TRAINER]!',
      megaGen6: '  ¡La [ITEM] de [POKEMON] está reaccionando al Mega-Aro de [TRAINER]!',
      transformMega: '¡[POKEMON] ha megaevolucionado en Mega-[SPECIES]!',
      primal: '¡Regresión primigenia de [POKEMON]! ¡Ha recuperado su forma primitiva!',
      zPower: '  ¡[POKEMON] se rodeó de su Poder Z!',
      zBroken: '  ¡[POKEMON] no pudo protegerse del todo y resultó herido!',
      terastallize: '  ¡[POKEMON] se ha teracristalizado en el tipo [TYPE]!',
      cant: '¡[POKEMON] no puede usar [MOVE]!',
      cantNoMove: '¡[POKEMON] no se puede mover!',
      fail: '  ¡Pero falló!',
      transform: '¡[POKEMON] se transformó!',
      typeChange: '  ¡[POKEMON] ahora es de tipo [TYPE]!',
      typeChangeFromEffect: '  ¡[EFFECT] de [POKEMON] lo ha vuelto de tipo [TYPE]!',
      typeAdd: '  ¡[POKEMON] ahora también es de tipo [TYPE]!',
      start: '  (¡[EFFECT] empezó a afectar a [POKEMON]!)',
      end: '  ¡[POKEMON] se libró de [EFFECT]!',
      activate: '  (¡[EFFECT] se activó!)',
      startTeamEffect: '  (¡[EFFECT] empezó a afectar a [TEAM]!)',
      endTeamEffect: '  (¡[EFFECT] dejó de afectar a [TEAM]!)',
      startFieldEffect: '  (¡Empezó [EFFECT]!)',
      endFieldEffect: '  (¡Terminó [EFFECT]!)',
      changeAbility: '  ¡[POKEMON] adquirió [ABILITY]!',
      addItem: '  ¡[POKEMON] obtuvo [ITEM]!',
      takeItem: '  ¡[POKEMON] le robó [ITEM] a [SOURCE]!',
      eatItem: '  ([POKEMON] se comió su [ITEM].)',
      useGem: '  ¡[ITEM] aumentó la potencia del ataque de [POKEMON]!',
      eatItemWeaken: '  ¡[ITEM] redujo el daño que recibió [POKEMON]!',
      removeItem: '  ¡[POKEMON] perdió su [ITEM]!',
      activateItem: '  ([POKEMON] usó su [ITEM].)',
      activateWeaken: '  ¡[ITEM] redujo el daño que recibió [POKEMON]!',
      damage: '  ([POKEMON] resultó herido.)',
      damagePercentage: '  ([POKEMON] perdió un [PERCENTAGE] de sus PS.)',
      damageFromPokemon: '  ¡[POKEMON] se hizo daño con el [ITEM] de [SOURCE]!',
      damageFromItem: '  ¡[POKEMON] se hizo daño con su [ITEM]!',
      damageFromPartialTrapping: '  ¡[POKEMON] sufre los efectos de [MOVE]!',
      heal: '  [POKEMON] recuperó PS.',
      healFromZEffect: '  ¡[POKEMON] recuperó PS gracias a su Poder Z!',
      healFromEffect: '  ¡[POKEMON] recuperó PS gracias a [EFFECT]!',
      boost: '  ¡[STAT] de [POKEMON] aumentó!',
      boost2: '  ¡[STAT] de [POKEMON] aumentó mucho!',
      boost3: '  ¡[STAT] de [POKEMON] aumentó muchísimo!',
      boost0: '  ¡[STAT] de [POKEMON] no puede subir más!',
      boostFromItem: '  ¡[ITEM] aumentó [STAT] de [POKEMON]!',
      boost2FromItem: '  ¡[ITEM] aumentó mucho [STAT] de [POKEMON]!',
      boost3FromItem: '  ¡[ITEM] aumentó muchísimo [STAT] de [POKEMON]!',
      boostFromZEffect: '  ¡[POKEMON] aumentó [STAT] con su Poder Z!',
      boost2FromZEffect: '  ¡[POKEMON] aumentó mucho [STAT] con su Poder Z!',
      boost3FromZEffect: '  ¡[POKEMON] aumentó muchísimo [STAT] con su Poder Z!',
      boostMultipleFromZEffect: '  ¡[POKEMON] aumentó sus características con su Poder Z!',
      unboost: '  ¡[STAT] de [POKEMON] bajó!',
      unboost2: '  ¡[STAT] de [POKEMON] bajó mucho!',
      unboost3: '  ¡[STAT] de [POKEMON] bajó muchísimo!',
      unboost0: '  ¡[STAT] de [POKEMON] no puede bajar más!',
      unboostFromItem: '  ¡[ITEM] bajó [STAT] de [POKEMON]!',
      unboost2FromItem: '  ¡[ITEM] bajó mucho [STAT] de [POKEMON]!',
      unboost3FromItem: '  ¡[ITEM] bajó muchísimo [STAT] de [POKEMON]!',
      swapBoost: '  ¡[POKEMON] intercambió los cambios de características con el objetivo!',
      swapOffensiveBoost: '  ¡[POKEMON] intercambió los cambios de Ataque y Ataque Especial con el objetivo!',
      swapDefensiveBoost: '  ¡[POKEMON] intercambió los cambios de Defensa y Defensa Especial con el objetivo!',
      copyBoost: '  ¡[POKEMON] copió los cambios de características de [TARGET]!',
      clearBoost: '  ¡Se anularon los cambios de características de [POKEMON]!',
      clearBoostFromZEffect: '  ¡[POKEMON] recuperó sus características bajadas con su Poder Z!',
      invertBoost: '  ¡Se invirtieron los cambios de características de [POKEMON]!',
      clearAllBoost: '  ¡Se anularon todos los cambios de características!',
      superEffective: '  ¡Es muy eficaz!',
      superEffectiveSpread: '  ¡Es muy eficaz contra [POKEMON]!',
      resisted: '  No es muy eficaz...',
      resistedSpread: '  No es muy eficaz contra [POKEMON].',
      extremelyEffective: '  ¡Es extremadamente eficaz!',
      extremelyEffectiveSpread: '  ¡Es extremadamente eficaz contra [POKEMON]!',
      mostlyIneffective: '  Apenas es eficaz...',
      mostlyIneffectiveSpread: '  Apenas es eficaz contra [POKEMON].',
      crit: '  ¡Un golpe crítico!',
      critSpread: '  ¡Un golpe crítico contra [POKEMON]!',
      immune: '  No afecta a [POKEMON]...',
      immuneNoPokemon: '  ¡No ha tenido ningún efecto!',
      immuneOHKO: '  ¡[POKEMON] no se ve afectado!',
      miss: '  ¡[POKEMON] esquivó el ataque!',
      missNoPokemon: '  ¡El ataque de [SOURCE] falló!',
      center: '  ¡Centrado automático!',
      noTarget: '  Pero no había objetivo...',
      ohko: '  ¡KO de un golpe!',
      combine: '  ¡Los dos movimientos se han combinado! ¡Es un movimiento combinado!',
      hitCount: '  ¡El Pokémon recibió [NUMBER] golpes!',
      hitCountSingular: '  ¡El Pokémon recibió 1 golpe!',
    },

    // ─── Características ───────────────────────────────────────────────
    hp: { statName: 'PS', statShortName: 'PS' },
    atk: { statName: 'el Ataque', statShortName: 'Atq' },
    def: { statName: 'la Defensa', statShortName: 'Def' },
    spa: { statName: 'el Ataque Especial', statShortName: 'AtE' },
    spd: { statName: 'la Defensa Especial', statShortName: 'DfE' },
    spe: { statName: 'la Velocidad', statShortName: 'Vel' },
    accuracy: { statName: 'la precisión' },
    evasion: { statName: 'la evasión' },
    spc: { statName: 'el Especial', statShortName: 'Esp' },
    stats: { statName: 'las características' },

    // ─── Problemas de estado y confusión ───────────────────────────────
    brn: {
      start: '  ¡[POKEMON] sufrió quemaduras!', startFromItem: '  ¡[POKEMON] sufrió quemaduras por [ITEM]!',
      alreadyStarted: '  ¡[POKEMON] ya está quemado!', end: '  ¡[POKEMON] ya no está quemado!',
      endFromItem: '  ¡[ITEM] de [POKEMON] le curó las quemaduras!', damage: '  ¡[POKEMON] se resiente de las quemaduras!',
    },
    frz: {
      start: '  ¡[POKEMON] fue congelado!', alreadyStarted: '  ¡[POKEMON] ya está congelado!', end: '  ¡[POKEMON] se descongeló!',
      endFromItem: '  ¡[ITEM] de [POKEMON] lo descongeló!', endFromMove: '  ¡[MOVE] de [POKEMON] derritió el hielo!',
      cant: '¡[POKEMON] está congelado!',
    },
    par: {
      start: '  ¡[POKEMON] está paralizado! ¡Quizás no pueda moverse!', alreadyStarted: '  ¡[POKEMON] ya está paralizado!',
      end: '  ¡[POKEMON] ya no está paralizado!', endFromItem: '  ¡[ITEM] de [POKEMON] le curó la parálisis!',
      cant: '¡[POKEMON] está paralizado! ¡No se puede mover!',
    },
    psn: {
      start: '  ¡[POKEMON] fue envenenado!', alreadyStarted: '  ¡[POKEMON] ya está envenenado!', end: '  ¡[POKEMON] ya no está envenenado!',
      endFromItem: '  ¡[ITEM] de [POKEMON] le curó el envenenamiento!', damage: '  ¡El veneno resta PS a [POKEMON]!',
    },
    tox: { start: '  ¡[POKEMON] fue gravemente envenenado!', startFromItem: '  ¡[POKEMON] fue gravemente envenenado por [ITEM]!' },
    slp: {
      start: '  ¡[POKEMON] se durmió!', startFromRest: '  ¡[POKEMON] se echó a dormir y recuperó la salud!',
      alreadyStarted: '  ¡[POKEMON] ya está dormido!', end: '  ¡[POKEMON] se despertó!',
      endFromItem: '  ¡[ITEM] de [POKEMON] lo despertó!', cant: '[POKEMON] está profundamente dormido.',
    },
    confusion: {
      start: '  ¡[POKEMON] está confuso!', startFromFatigue: '  ¡[POKEMON] acabó confuso por el cansancio!',
      end: '  ¡[POKEMON] ya no está confuso!', endFromItem: '  ¡[ITEM] de [POKEMON] le quitó la confusión!',
      alreadyStarted: '  ¡[POKEMON] ya está confuso!', activate: '  ¡[POKEMON] está confuso!',
      damage: '¡Está tan confuso que se hirió a sí mismo!',
    },
    flinch: { cant: '¡[POKEMON] retrocedió y no se pudo mover!' },
    trapped: { start: '  ¡[POKEMON] ya no puede escapar!' },
    recharge: { cant: '¡[POKEMON] necesita recuperarse!' },
    attract: {
      start: '  ¡[POKEMON] se ha enamorado!', startFromItem: '  ¡[POKEMON] se ha enamorado por [ITEM]!',
      end: '  ¡[POKEMON] ya no está enamorado!', endFromItem: '  ¡[POKEMON] superó el enamoramiento con su [ITEM]!',
      activate: '  ¡[POKEMON] está enamorado de [TARGET]!', cant: '¡El amor impide que [POKEMON] ataque!',
    },
    curse: { start: '  ¡[SOURCE] sacrificó parte de sus PS y maldijo a [POKEMON]!', damage: '  ¡[POKEMON] sufre los efectos de la maldición!' },
    destinybond: { start: '  ¡[POKEMON] quiere llevarse consigo a su rival!', activate: '¡[POKEMON] se llevó consigo a su rival!' },
    disable: { start: '  ¡Se anuló [MOVE] de [POKEMON]!', end: '  ¡[POKEMON] ya no tiene ningún movimiento anulado!', cant: '¡[MOVE] de [POKEMON] está anulado!' },
    encore: { start: '  ¡[POKEMON] tiene que repetir su movimiento!', end: '  ¡[POKEMON] ya no tiene que repetir su movimiento!' },
    endure: { start: '  ¡[POKEMON] se prepara para aguantar!', activate: '  ¡[POKEMON] aguantó el golpe!' },
    focuspunch: { start: '  ¡[POKEMON] se está concentrando!', cant: '¡[POKEMON] perdió la concentración y no se pudo mover!' },
    followme: { start: '  ¡[POKEMON] se ha convertido en el centro de atención!', startFromZEffect: '  ¡[POKEMON] se ha convertido en el centro de atención!' },
    helpinghand: { start: '  ¡[SOURCE] se prepara para ayudar a [POKEMON]!' },
    ingrain: { start: '  ¡[POKEMON] echó raíces!', block: '  ¡[POKEMON] está anclado con sus raíces!', heal: '  ¡[POKEMON] absorbió nutrientes con sus raíces!' },
    aquaring: { start: '  ¡[POKEMON] se rodeó de un velo de agua!', heal: '  ¡Un velo de agua devolvió PS a [POKEMON]!' },
    leechseed: { start: '  ¡[POKEMON] fue infectado!', end: '  ¡[POKEMON] se libró de las drenadoras!', damage: '  ¡Las drenadoras restan salud a [POKEMON]!' },
    nightmare: { start: '  ¡[POKEMON] empezó a tener pesadillas!', damage: '  ¡[POKEMON] está atrapado en una pesadilla!' },
    perishsong: { start: '  ¡Los Pokémon que han oído la canción se debilitarán dentro de tres turnos!', activate: '  La cuenta atrás de [POKEMON] bajó a [NUMBER].' },
    taunt: { start: '  ¡[POKEMON] se dejó engañar por la Mofa!', end: '  ¡[POKEMON] ya no está bajo los efectos de la Mofa!', cant: '¡[POKEMON] no puede usar [MOVE] por la Mofa!' },
    torment: { start: '  ¡[POKEMON] sufre el Tormento!', end: '  ¡[POKEMON] ya no sufre el Tormento!' },
    yawn: { start: '  ¡[POKEMON] empieza a tener sueño!' },
    charge: { start: '  ¡[POKEMON] empezó a cargar energía!' },
    stockpile: { start: '  ¡[POKEMON] reservó energía [NUMBER] veces!', end: '  ¡Se agotó la energía que había reservado [POKEMON]!' },
    smackdown: { start: '  ¡[POKEMON] cayó al suelo!' },
    roost: { start: '  ([POKEMON] pierde el tipo Volador este turno.)' },
    magnetrise: { start: '  ¡[POKEMON] levita gracias a un campo electromagnético!', end: '  ¡El campo electromagnético de [POKEMON] se ha disipado!' },
    telekinesis: { start: '  ¡[POKEMON] fue lanzado por los aires!', end: '  ¡[POKEMON] se libró de la telequinesis!' },
    embargo: { start: '  ¡[POKEMON] no puede usar objetos!', end: '  ¡[POKEMON] ya puede volver a usar objetos!' },
    healblock: {
      start: '  ¡[POKEMON] no puede recuperar PS!', end: '  ¡[POKEMON] ya puede recuperar PS!',
      cant: '¡[POKEMON] no puede recuperar PS, así que no puede usar [MOVE]!', fail: '  ¡Pero no afectó a [POKEMON]!',
    },
    imprison: { start: '  ¡[POKEMON] selló los movimientos que comparte con el rival!', cant: '¡[POKEMON] no puede usar [MOVE] porque está sellado!' },
    uproar: {
      start: '  ¡[POKEMON] ha montado un alboroto!', end: '  [POKEMON] se calmó.', upkeep: '  ¡[POKEMON] sigue con el alboroto!',
      block: '  ¡Pero el alboroto mantiene despierto a [POKEMON]!', blockSelf: '  ¡[POKEMON] no puede dormir con tanto alboroto!',
    },
    focusenergy: { start: '  ¡[POKEMON] se está preparando para luchar!', startFromItem: '  ¡[POKEMON] usó [ITEM] para prepararse para luchar!', startFromZEffect: '  ¡[POKEMON] aumentó su probabilidad de crítico con su Poder Z!' },
    substitute: {
      start: '  ¡[POKEMON] creó un sustituto!', alreadyStarted: '  ¡[POKEMON] ya tiene un sustituto!',
      end: '  ¡El sustituto de [POKEMON] se debilitó!', fail: '  ¡Pero no le quedan PS suficientes para crear un sustituto!',
      activate: '  ¡El sustituto recibió el daño en lugar de [POKEMON]!',
    },
    // Trampas de varios turnos
    bind: { start: '  ¡[SOURCE] ató a [POKEMON]!' },
    wrap: { start: '  ¡[SOURCE] oprimió a [POKEMON]!', move: '¡El ataque de [POKEMON] continúa!' },
    firespin: { start: '  ¡[POKEMON] quedó atrapado en un torbellino de fuego!' },
    whirlpool: { start: '  ¡[POKEMON] quedó atrapado en el remolino!' },
    sandtomb: { start: '  ¡[POKEMON] quedó atrapado en las arenas movedizas!' },
    clamp: { start: '  ¡[SOURCE] atenazó a [POKEMON]!' },
    infestation: { start: '  ¡[SOURCE] está acosando a [POKEMON]!' },
    magmastorm: { start: '  ¡[POKEMON] quedó atrapado en el magma!' },

    // ─── Protecciones y efectos de equipo ──────────────────────────────
    protect: { start: '  ¡[POKEMON] se está protegiendo!', block: '  ¡[POKEMON] se está protegiendo!' },
    matblock: { start: '  ¡[POKEMON] se prepara para levantar un tatami y bloquear los ataques!', block: '  ¡[MOVE] fue bloqueado por el tatami!' },
    quickguard: { start: '  ¡Anticipo protegió a [TEAM]!', block: '  ¡Anticipo protegió a [POKEMON]!' },
    wideguard: { start: '  ¡Vasta Guardia protegió a [TEAM]!', block: '  ¡Vasta Guardia protegió a [POKEMON]!' },
    craftyshield: { start: '  ¡Truco Defensa protegió a [TEAM]!', block: '  ¡Truco Defensa protegió a [POKEMON]!' },
    safeguard: { start: '  ¡[TEAM] se ha cubierto con un velo místico!', end: '  ¡[TEAM] ya no está protegido por Velo Sagrado!', block: '  ¡[POKEMON] está protegido por Velo Sagrado!' },
    mist: { start: '  ¡[TEAM] se ha cubierto de neblina!', end: '  ¡[TEAM] ya no está protegido por la neblina!', block: '  ¡[POKEMON] está protegido por la neblina!' },
    tailwind: { start: '  ¡Sopla un viento afín a favor de [TEAM]!', end: '  ¡El viento afín de [TEAM] ha amainado!' },
    trickroom: { start: '  ¡[POKEMON] ha alterado las dimensiones!', end: '  ¡Las dimensiones han vuelto a la normalidad!' },
    gravity: { start: '  ¡La gravedad se ha intensificado!', end: '  ¡La gravedad ha vuelto a la normalidad!', cant: '¡[POKEMON] no puede usar [MOVE] por la gravedad!', activate: '¡[POKEMON] cayó al suelo por la gravedad!' },
    wonderroom: { start: '  ¡Se ha creado un espacio en el que se intercambian la Defensa y la Defensa Especial!', end: '  ¡Zona Extraña se ha disipado y la Defensa y la Defensa Especial han vuelto a la normalidad!' },
    magicroom: { start: '  ¡Se ha creado un espacio en el que los objetos pierden su efecto!', end: '  ¡Zona Mágica se ha disipado y los objetos han recuperado su efecto!' },
    auroraveil: { start: '  ¡Velo Aurora hace que [TEAM] resista mejor los ataques físicos y especiales!', end: '  ¡El Velo Aurora de [TEAM] se ha disipado!' },
    reflect: { start: '  ¡Reflejo hace que [TEAM] resista mejor los ataques físicos!', end: '  ¡El Reflejo de [TEAM] se ha disipado!' },
    lightscreen: { start: '  ¡Pantalla de Luz hace que [TEAM] resista mejor los ataques especiales!', end: '  ¡La Pantalla de Luz de [TEAM] se ha disipado!' },
    stickyweb: { start: '  ¡Una red viscosa se extiende a los pies de [TEAM]!', end: '  ¡La red viscosa que rodeaba a [TEAM] ha desaparecido!', activate: '  ¡[POKEMON] ha caído en una red viscosa!' },
    spikes: { start: '  ¡[TEAM] está rodeado de púas!', end: '  ¡Han desaparecido las púas que rodeaban a [TEAM]!', damage: '  ¡Las púas dañaron a [POKEMON]!' },
    toxicspikes: { start: '  ¡[TEAM] está rodeado de púas tóxicas!', end: '  ¡Han desaparecido las púas tóxicas que rodeaban a [TEAM]!' },
    stealthrock: { start: '  ¡[TEAM] está rodeado de piedras puntiagudas!', end: '  ¡Han desaparecido las piedras puntiagudas que rodeaban a [TEAM]!', damage: '  ¡Unas piedras puntiagudas dañaron a [POKEMON]!' },

    // ─── Clima y campos ────────────────────────────────────────────────
    raindance: { weatherName: 'Lluvia', start: '  ¡Ha empezado a llover!', end: '  Ha dejado de llover.', upkeep: '  (Sigue lloviendo.)' },
    sunnyday: { weatherName: 'Sol', start: '  ¡El sol pega con fuerza!', end: '  El sol vuelve a brillar como siempre.', upkeep: '  (Hace mucho sol.)' },
    sandstorm: { weatherName: 'Tormenta de arena', start: '  ¡Se ha desatado una tormenta de arena!', end: '  La tormenta de arena amainó.', upkeep: '  (La tormenta de arena arrecia.)', damage: '  ¡La tormenta de arena zarandea a [POKEMON]!' },
    hail: { weatherName: 'Granizo', start: '  ¡Ha empezado a granizar!', end: '  Ha dejado de granizar.', upkeep: '  (Sigue granizando.)', damage: '  ¡El granizo golpea a [POKEMON]!' },
    snowscape: { weatherName: 'Nieve', start: '  ¡Ha empezado a nevar!', end: '  Ha dejado de nevar.', upkeep: '  (Sigue nevando.)' },
    desolateland: { weatherName: 'Sol abrasador', start: '  ¡El sol empezó a abrasar!', end: '  El sol vuelve a brillar como siempre.', block: '  ¡El sol abrasador no se ha debilitado lo más mínimo!', blockMove: '  ¡El ataque de tipo Agua se evaporó con el sol abrasador!' },
    primordialsea: { weatherName: 'Diluvio', start: '  ¡Ha empezado a diluviar!', end: '  ¡El diluvio ha parado!', block: '  ¡No hay forma de librarse del diluvio!', blockMove: '  ¡El ataque de tipo Fuego se apagó con el diluvio!' },
    deltastream: { weatherName: 'Turbulencias', start: '  ¡Unas misteriosas turbulencias protegen a los Pokémon de tipo Volador!', end: '  ¡Las misteriosas turbulencias han amainado!', activate: '  ¡Las misteriosas turbulencias han debilitado el ataque!', block: '  ¡Las misteriosas turbulencias siguen soplando!' },
    electricterrain: { start: '  ¡Se ha formado un campo de corriente eléctrica en el terreno de combate!', end: '  El campo de corriente eléctrica ha desaparecido.', block: '  ¡El Campo Eléctrico protege a [POKEMON]!' },
    grassyterrain: { start: '  ¡El terreno de combate se ha cubierto de hierba!', end: '  La hierba ha desaparecido.', heal: '  ¡[POKEMON] recuperó PS!' },
    psychicterrain: { start: '  ¡El terreno de combate se ha vuelto muy extraño!', end: '  Ha desaparecido la extraña sensación del terreno de combate.', block: '  ¡El Campo Psíquico protege a [POKEMON]!' },
    mistyterrain: { start: '  ¡La niebla ha envuelto el terreno de combate!', end: '  La niebla ha desaparecido.', block: '  ¡[POKEMON] se rodea de una niebla protectora!' },

    // ─── Daño indirecto y recuperación ─────────────────────────────────
    recoil: { damage: '  ¡[POKEMON] también se ha hecho daño!' },
    drain: { heal: '  ¡[SOURCE] ha perdido energía!' },
    crash: { damage: '  ¡[POKEMON] falló y se estrelló contra el suelo!' },
    struggle: { activate: '  ¡A [POKEMON] no le quedan movimientos!' },
    unboost: { fail: '  ¡No bajaron las características de [POKEMON]!', failSingular: '  ¡No bajó [STAT] de [POKEMON]!' },
    heal: { fail: '  ¡Los PS de [POKEMON] están al máximo!' },
    wish: { heal: '  ¡El deseo de [NICKNAME] se hizo realidad!' },
    healingwish: { heal: '  ¡El Deseo Cura se cumplió para [POKEMON]!' },
    lunardance: { heal: '  ¡[POKEMON] se envolvió en una luz lunar mística!' },
    painsplit: { activate: '  ¡Los Pokémon se repartieron el daño!' },
    haze: { activate: '  ¡Se anularon todos los cambios de características!' },
    bellydrum: { boost: '  ¡[POKEMON] sacrificó parte de sus PS y subió su Ataque al máximo!' },

    // ─── Objetos ───────────────────────────────────────────────────────
    lifeorb: { damage: '  ¡[POKEMON] perdió algunos PS!' },
    leftovers: { heal: '  ¡[POKEMON] recuperó unos pocos PS con los Restos!' },
    blacksludge: { heal: '  ¡[POKEMON] recuperó unos pocos PS con el Lodo Negro!' },
    shellbell: { heal: '  ¡[POKEMON] recuperó unos pocos PS con el Cascabel Concha!' },
    rockyhelmet: { damage: '  ¡[POKEMON] resultó herido por el Casco Dentado!' },
    focussash: { end: '  ¡[POKEMON] aguantó gracias a la Banda Focus!' },
    focusband: { activate: '  ¡[POKEMON] aguantó gracias a la Cinta Focus!' },
    airballoon: { start: '  ¡[POKEMON] flota en el aire con su Globo Helio!', end: '  ¡El Globo Helio de [POKEMON] explotó!' },
    leppaberry: { activate: '  ¡[POKEMON] recuperó PP de [MOVE] con su Baya Zanama!' },
    whiteherb: { end: '  ¡[POKEMON] recuperó sus características con la Hierba Blanca!' },
    powerherb: { end: '  ¡[POKEMON] se cargó de energía gracias a la Hierba Única!' },
    redcard: { end: '  ¡[POKEMON] le enseñó la Tarjeta Roja a [TARGET]!' },
    ejectbutton: { end: '  ¡[POKEMON] vuelve gracias al Botón Escape!' },
    ejectpack: { end: '  ¡[POKEMON] vuelve gracias al Botón Escape!' },
    custapberry: { activate: '  ¡[POKEMON] puede actuar antes gracias a la Baya Chiri!' },
    quickclaw: { activate: '  ¡[POKEMON] puede actuar antes gracias a la Garra Rápida!' },
    safetygoggles: { block: '  ¡Las Gafas Protectoras evitan que [MOVE] afecte a [POKEMON]!' },
    protectivepads: { block: '  ¡[POKEMON] se protegió con el Paracontacto!' },
    knockoff: { removeItem: '  ¡[SOURCE] le quitó [ITEM] a [POKEMON]!' },
    trick: { activate: '  ¡[POKEMON] intercambió su objeto con el del objetivo!' },
    bugbite: { removeItem: '  ¡[SOURCE] robó y se comió [ITEM] del objetivo!' },
    incinerate: { removeItem: '  ¡[ITEM] de [POKEMON] se quemó!' },
    fling: { removeItem: '  ¡[POKEMON] lanzó su [ITEM]!' },
    recycle: { addItem: '  ¡[POKEMON] encontró [ITEM]!' },
    harvest: { addItem: '  ¡[POKEMON] cosechó [ITEM]!' },

    // ─── Habilidades que se activan ────────────────────────────────────
    pressure: { start: '  ¡[POKEMON] está ejerciendo su presión!' },
    moldbreaker: { start: '  ¡[POKEMON] rompe moldes!' },
    teravolt: { start: '  ¡[POKEMON] desprende un aura chisporroteante!' },
    turboblaze: { start: '  ¡[POKEMON] desprende un aura llameante!' },
    unnerve: { start: '  ¡[TEAM] está tan nervioso que no puede comer bayas!' },
    sturdy: { activate: '  ¡[POKEMON] aguantó el golpe!' },
    flashfire: { start: '  ¡La potencia de los ataques de tipo Fuego de [POKEMON] aumentó!' },
    dryskin: { damage: '  ([POKEMON] se hizo daño por su Piel Seca.)' },
    lightningrod: { activate: '  ¡[POKEMON] atrajo el ataque!' },
    roughskin: { damage: '  ¡[POKEMON] resultó herido!' },
    naturalcure: { activate: '  (¡Cura Natural curó a [POKEMON]!)' },
    trace: { changeAbility: '  ¡[POKEMON] copió [ABILITY] de [SOURCE]!' },
    frisk: { activate: '  ¡[POKEMON] cacheó a [TARGET] y encontró [ITEM]!', activateNoTarget: '  ¡[POKEMON] cacheó al objetivo y encontró [ITEM]!' },
    anticipation: { activate: '  ¡[POKEMON] se ha estremecido!' },
    forewarn: { activate: '  ¡Se ha revelado [MOVE] de [TARGET]!', activateNoTarget: '  ¡Alerta avisó a [POKEMON] de [MOVE]!' },
    airlock: { start: '  Han desaparecido los efectos del tiempo atmosférico.' },
    disguise: { block: '  ¡El disfraz ha hecho de señuelo!', damage: '  ¡El disfraz de [POKEMON] le ha costado PS!', transform: '¡El disfraz de [POKEMON] se ha roto!' },
    iceface: { activate: '  ¡La Cara de Hielo protege a [POKEMON]!' },
    battlebond: { activate: '  ¡El vínculo de [POKEMON] se ha fortalecido!' },
    gulpmissile: { activate: '  ¡[POKEMON] lanzó la presa que llevaba en el pico!' },
    illusion: { end: '  ¡La ilusión de [POKEMON] se ha desvanecido!' },
    baddreams: { damage: '  ¡[POKEMON] está atormentado!' },
    aftermath: { damage: '  ¡[POKEMON] resultó herido!' },
    zenmode: { transform: '¡Se activó el Modo Daruma!', transformEnd: '¡Se desactivó el Modo Daruma!' },
    stancechange: { transform: '¡Cambió a Forma Filo!', transformEnd: '¡Cambió a Forma Escudo!', activate: '  ¡[POKEMON] ha cambiado de posición!' },
    schooling: { transform: '¡[POKEMON] formó un banco!', activate: '  ¡[POKEMON] formó un banco!', end: '  ¡[POKEMON] deshizo el banco!', transformEnd: '¡[POKEMON] deshizo el banco!' },
    shieldsdown: { activate: '  ¡El escudo de [POKEMON] se ha roto!' },
    powerconstruct: { activate: '  ¡Las células de [POKEMON] se están reuniendo!' },
    terashift: { activate: '  ¡[POKEMON] adopta el tipo de su Poder Oculto!' },
    teraformzero: { start: '  ¡[POKEMON] deja el clima y el terreno a cero!' },
    commander: { activate: '  ¡[POKEMON] se ha metido en [TARGET]!' },
    slowstart: { start: '  ¡[POKEMON] no rinde todo lo que podría!', end: '  ¡[POKEMON] ya rinde a tope!' },
    truant: { cant: '¡[POKEMON] está holgazaneando!' },
    neutralizinggas: { start: '  ¡Un gas reactivo se propaga por la zona!', end: '  ¡Han desaparecido los efectos del gas reactivo!' },
    quarkdrive: { activate: '  ¡El Campo Eléctrico activó la Carga Cuark de [POKEMON]!', activateFromItem: '  ¡[POKEMON] usó su Energía Potenciadora para activar Carga Cuark!', start: '  ¡[STAT] de [POKEMON] ha aumentado!', end: '  ¡Se acabaron los efectos de Carga Cuark de [POKEMON]!' },
    protosynthesis: { activate: '  ¡El sol activó la Paleosíntesis de [POKEMON]!', activateFromItem: '  ¡[POKEMON] usó su Energía Potenciadora para activar Paleosíntesis!', start: '  ¡[STAT] de [POKEMON] ha aumentado!', end: '  ¡Se acabaron los efectos de Paleosíntesis de [POKEMON]!' },

    // ─── Cambios y movimientos en dos turnos ───────────────────────────
    uturn: { switchOut: '¡[POKEMON] volvió junto a [TRAINER]!' },
    shedtail: { start: '  ¡[POKEMON] se desprendió de su cola para crear un señuelo!' },
    solarbeam: { prepare: '  ¡[POKEMON] absorbió luz solar!' },
    skyattack: { prepare: '¡[POKEMON] se envolvió en una luz intensa!' },
    fly: { prepare: '¡[POKEMON] voló muy alto!' },
    dig: { prepare: '¡[POKEMON] se ocultó bajo tierra!' },
    dive: { prepare: '¡[POKEMON] se ocultó bajo el agua!' },
    bounce: { prepare: '¡[POKEMON] dio un gran salto!' },
    shadowforce: { activate: '  ¡Atravesó la protección de [TARGET]!', prepare: '¡[POKEMON] desapareció de repente!' },
    razorwind: { prepare: '  ¡[POKEMON] provocó un remolino!' },
    skullbash: { prepare: '¡[POKEMON] agachó la cabeza!' },
    meteorbeam: { prepare: '¡[POKEMON] rebosa energía cósmica!' },
    futuresight: { start: '  ¡[POKEMON] previó un ataque!', activate: '  ¡[TARGET] recibió el ataque de Premonición!' },
    doomdesire: { start: '  ¡[POKEMON] eligió Deseo Oculto como su destino!', activate: '  ¡[TARGET] recibió el ataque de Deseo Oculto!' },
    magiccoat: { start: '  ¡[POKEMON] se ha protegido con Capa Mágica!', move: '¡[POKEMON] devolvió [MOVE]!' },
    feint: { activate: '  ¡[TARGET] cayó en el Amago!' },
    transform: { transform: '¡[POKEMON] se transformó en [SPECIES]!' },
    skillswap: { activate: '  ¡[POKEMON] intercambió su habilidad con la del objetivo!' },
    gastroacid: { start: '  ¡Se anuló la habilidad de [POKEMON]!' },
    splash: { activate: '  ¡Pero no pasó nada!' },
    metronome: { move: '¡Movió el dedo y pudo usar [MOVE]!' },
    magnitude: { activate: '  ¡Magnitud [NUMBER]!' },
    celebrate: { activate: '  ¡Enhorabuena, [TRAINER]!' },
    spite: { activate: '  ¡Rencor redujo [NUMBER] PP de [MOVE] de [TARGET]!' },
    mimic: { start: '  ¡[POKEMON] aprendió [MOVE]!' },

    // ─── Dinamax ───────────────────────────────────────────────────────
    dynamax: {
      start: '  (¡Dinamax de [POKEMON]!)', end: '  (¡[POKEMON] ha vuelto a su tamaño normal!)',
      block: '  ¡El poder del Dinamax bloqueó el movimiento!', fail: '  [POKEMON] niega con la cabeza. Parece que no puede usar ese movimiento...',
    },
  };

  // ─── Mensajes sueltos del simulador (|-message|, |message|) ──────────
  var MENSAJES = [
    [/^(.+) forfeited\.$/, '$1 se ha rendido.'],
    [/^(.+) lost due to inactivity\.$/, '$1 ha perdido por inactividad.'],
    [/^(.+) has (\d+) seconds? left\.$/, 'A $1 le quedan $2 s.'],
    [/^The battle ended in a tie\.?$/, 'El combate ha terminado en empate.'],
    [/^(.+) has no Pokémon left\.?$/, '$1 se ha quedado sin Pokémon.'],
  ];
  function mensaje(txt) {
    for (var i = 0; i < MENSAJES.length; i++) if (MENSAJES[i][0].test(txt)) return txt.replace(MENSAJES[i][0], MENSAJES[i][1]);
    return txt;
  }

  // ─── Cabecera del registro: formato, reglas y equipos ────────────────
  var REGLAS = {
    'Species Clause': ['Cláusula de especie', 'un Pokémon de cada especie'],
    'Item Clause': ['Cláusula de objeto', 'un objeto de cada'],
    'OHKO Clause': ['Cláusula KO', 'prohibidos los movimientos que debilitan de un golpe'],
    'Evasion Moves Clause': ['Cláusula de evasión', 'prohibidos los movimientos que suben la evasión'],
    'Evasion Items Clause': ['Cláusula de objetos de evasión', 'prohibidos los objetos que suben la evasión'],
    'Evasion Abilities Clause': ['Cláusula de habilidades de evasión', 'prohibidas las habilidades que suben la evasión'],
    'Evasion Clause': ['Cláusula de evasión', 'prohibido subir la evasión'],
    'Moody Clause': ['Cláusula de Veleta', 'prohibida la habilidad Veleta'],
    'Swagger Clause': ['Cláusula de Contoneo', 'prohibido Contoneo'],
    'Baton Pass Clause': ['Cláusula de Relevo', 'limitado el uso de Relevo'],
    'Sleep Moves Clause': ['Cláusula de movimientos de sueño', 'prohibidos los movimientos que duermen'],
    'Endless Battle Clause': ['Cláusula de combate infinito', 'prohibido alargar el combate sin fin'],
    'Sleep Clause Mod': ['Cláusula de sueño', 'solo se puede dormir a un Pokémon rival'],
    'Freeze Clause Mod': ['Cláusula de congelación', 'solo se puede congelar a un Pokémon rival'],
    'HP Percentage Mod': ['PS en porcentaje', 'los PS se muestran en porcentaje'],
    'Exact HP Mod': ['PS exactos', 'se muestran los PS exactos'],
    'Illusion Level Mod': ['Nivel de Ilusión', 'Ilusión también oculta el nivel real del Pokémon'],
    'Cancel Mod': ['Cancelar', 'se puede cancelar la elección'],
    'Dynamax Clause': ['Cláusula Dinamax', 'no se puede usar el Dinamax'],
    'Terastal Clause': ['Cláusula de teracristal', 'no se puede teracristalizar'],
    'Mega Rayquaza Clause': ['Cláusula de Mega-Rayquaza', 'Rayquaza no puede megaevolucionar'],
  };
  function cabecera(html) {
    if (html.indexOf('<small>Format:</small>') >= 0) return html.replace('<small>Format:</small>', '<small>Formato:</small>');
    var m = /^<small><em>([^<:]+):<\/em> (.*)<\/small>$/.exec(html);
    if (m && REGLAS[m[1]]) return '<small><em>' + REGLAS[m[1]][0] + ':</em> ' + REGLAS[m[1]][1] + '</small>';
    return html.replace(/^<strong>(.+)'s team:<\/strong>/, '<strong>Equipo de $1:</strong>');
  }

  // ─── Barra de estado del campo ───────────────────────────────────────
  var ESTADOS = { BRN: 'QUE', PSN: 'ENV', TOX: 'ENV', SLP: 'DOR', PAR: 'PAR', FRZ: 'CON' };
  var MEJORAS = { Atk: 'Atq', SpA: 'AtE', SpD: 'DfE', Spe: 'Vel', Accuracy: 'Precisión', Evasion: 'Evasión', Spc: 'Esp' };
  var ETIQUETAS = {
    dynamax: 'Dinamax', confusion: 'Confuso', healblock: 'Anticura', yawn: 'Somnoliento', flashfire: 'Absorbe Fuego',
    transform: 'Transformado', curse: 'Maldición', nightmare: 'Pesadilla', attract: 'Enamorado', torment: 'Tormento',
    taunt: 'Mofa', disable: 'Anulación', embargo: 'Embargo', ingrain: 'Arraigo', aquaring: 'Acua Aro',
    stockpile1: 'Reserva', stockpile2: 'Reserva&times;2', stockpile3: 'Reserva&times;3',
    perish0: 'Se debilita ya', perish1: 'Se debilita el próximo turno', perish2: 'Se debilita en 2', perish3: 'Se debilita en 3',
    airballoon: 'Globo', leechseed: 'Drenadoras', encore: 'Otra Vez', mustrecharge: 'Debe recargar', magnetrise: 'Levitón',
    smackdown: 'Antiaéreo', focusenergy: 'Crítico aumentado', dragoncheer: 'Crítico aumentado', slowstart: 'Inicio Lento',
    uproar: 'Alboroto', roost: 'En tierra', protect: 'Protección', quickguard: 'Anticipo', wideguard: 'Vasta Guardia',
    helpinghand: 'Refuerzo', magiccoat: 'Capa Mágica', destinybond: 'Mismo Destino', charge: 'Carga', endure: 'Aguante',
    focuspunch: 'Concentrado', followme: 'Señuelo', ragepowder: 'Polvo Ira', substitute: null,
    bind: 'Atadura', clamp: 'Tenaza', firespin: 'Giro Fuego', infestation: 'Acoso', magmastorm: 'Lluvia Ígnea',
    sandtomb: 'Bucle Arena', whirlpool: 'Torbellino', wrap: 'Constricción', mist: 'Neblina', lightscreen: 'Pantalla de Luz', reflect: 'Reflejo',
  };
  var etiquetasOriginales = null;
  function aplicarEtiquetas(idioma) {
    var tabla = window.PokemonSprite && PokemonSprite.statusTable;
    if (!tabla) return;
    // getEffectTag convierte cada entrada en HTML la primera vez: se guarda
    // la tabla de fábrica (aún sin usar al cargar esta página) y se repone entera.
    if (!etiquetasOriginales) {
      etiquetasOriginales = {};
      Object.keys(tabla).forEach(function (k) { etiquetasOriginales[k] = Array.isArray(tabla[k]) ? tabla[k].slice() : tabla[k]; });
    }
    Object.keys(tabla).forEach(function (k) { delete tabla[k]; });
    Object.keys(etiquetasOriginales).forEach(function (k) {
      var o = etiquetasOriginales[k];
      var v = Array.isArray(o) ? o.slice() : o;
      if (idioma === 'es' && Array.isArray(v) && ETIQUETAS[k]) v[0] = ETIQUETAS[k];
      tabla[k] = v;
    });
  }
  function traducirBarra(el) {
    if (!el) return;
    $(el).find('.status span').each(function () {
      var t = this.textContent;
      if (ESTADOS[t]) this.textContent = ESTADOS[t];
      else {
        var m = /^([\d.]+×\s?)(Atk|SpA|SpD|Spe|Accuracy|Evasion|Spc)$/.exec(t);
        if (m) this.textContent = m[1] + MEJORAS[m[2]];
      }
    });
  }

  // ─── Clima y efectos del recuadro del campo ──────────────────────────
  var CLIMAS = { Sun: 'Sol', 'Intense Sun': 'Sol abrasador', Rain: 'Lluvia', 'Heavy Rain': 'Diluvio', Sandstorm: 'Tormenta de arena', Hail: 'Granizo', Snow: 'Nieve', 'Strong Winds': 'Turbulencias' };
  function turnos(html) {
    return html
      .replace(/\((\d+) or (\d+) turns\)/g, '($1 o $2 turnos)')
      .replace(/\((\d+) turns\)/g, '($1 turnos)')
      .replace(/\((\d+) turn\)/g, '($1 turno)')
      .replace(/Foe's /g, 'Rival: ')
      .replace(/\(no weather\)/g, '(sin clima)')
      .replace(/\(no conditions\)/g, '(sin efectos)');
  }

  // ─── Fichas emergentes (tooltips) ────────────────────────────────────
  var FICHA = [
    [/<small>HP:<\/small>/g, '<small>PS:</small>'],
    [/\(fainted\)/g, '(debilitado)'],
    [/<small>Ability:<\/small>/g, '<small>Habilidad:</small>'],
    [/<small class="ficha-mega">Mega ability \(([^)]*)\):<\/small>/g, '<small class="ficha-mega">Habilidad de la Mega ($1), al megaevolucionar:</small>'],
    [/<small class="ficha-mega">Mega ability:<\/small>/g, '<small class="ficha-mega">Habilidad de la Mega, al megaevolucionar:</small>'],
    [/<small>Possible abilities:<\/small>/g, '<small>Habilidades posibles:</small>'],
    [/<small>Item:<\/small> None/g, '<small>Objeto:</small> Ninguno'],
    [/<small>Item:<\/small>/g, '<small>Objeto:</small>'],
    [/<small>Nature:<\/small>/g, '<small>Naturaleza:</small>'],
    [/\(base: /g, '(original: '],
    [/\(Terastallized\)/g, '(Teracristalizado)'],
    [/\(Type changed\)/g, '(Tipo cambiado)'],
    [/\(Transformed into /g, '(Transformado en '],
    [/\(Changed forme: /g, '(Forma cambiada: '],
    [/\(Tera Type: /g, '(Teratipo: '],
    [/ Turns asleep: /g, ' Turnos dormido: '],
    [/ Next damage: /g, ' Próximo daño: '],
    [/Would take if ability removed: /g, 'Sin su habilidad recibiría: '],
    [/\(before stat stage changes\)/g, '(sin contar los cambios de características)'],
    [/\(before external modifiers\)/g, '(sin contar modificadores externos)'],
    [/\(After stat modifiers:\)/g, '(Con los cambios de características:)'],
    [/<small>Spe<\/small> (\d+) to (\d+)/g, '<small>Vel</small> $1 a $2'],
    [/<small>Spe<\/small> (\d+) or (\d+)/g, '<small>Vel</small> $1 o $2'],
    [/<small>Spe<\/small>/g, '<small>Vel</small>'],
    [/\((\d+\/\d+) to (\d+\/\d+)\)/g, '($1 a $2)'],
    [/<small>\(revealed\)<\/small>/g, '<small>(visto)</small>'],
    [/Possible Illusion #/g, 'Posible Ilusión n.º '],
    [/>None</g, '>Ninguno<'],
    [/: None /g, ': Ninguno '],
    [/ was knocked off/g, ': se lo quitaron'],
    [/ was eaten/g, ': se lo comió'],
    [/ was consumed/g, ': gastado'],
    [/ was flung/g, ': lo lanzó'],
    [/ was stolen/g, ': se lo robaron'],
    [/ was popped/g, ': explotó'],
    [/ was incinerated/g, ': se quemó'],
    [/\(was /g, '(antes: '],
  ];
  function ficha(html) {
    html = fichaNombres(html);
    for (var i = 0; i < FICHA.length; i++) html = html.replace(FICHA[i][0], FICHA[i][1]);
    return turnos(html);
  }

  // ─── Parches sobre el motor (se miran en cada llamada, sin coste en inglés) ─
  var original = null;   // copia de lo que se pisa, para volver al inglés
  var actual = 'en';

  // ─── Nombres de movimientos, habilidades y objetos ───────────────────
  // Tablas id de Showdown (minúsculas y alfanuméricas) -> nombre en español.
  var NOMBRES = { mov: {}, hab: {}, obj: {} };
  var tiene = Object.prototype.hasOwnProperty;
  function idNombre(s) { return String(s).toLowerCase().replace(/[^a-z0-9]/g, ''); }
  function tabla(src) {
    var out = {}, n = 0;
    if (src && typeof src === 'object') {
      Object.keys(src).forEach(function (k) {
        var v = src[k];
        if (n < 6000 && /^[a-z0-9]{1,60}$/.test(k) && typeof v === 'string' && v && v.length <= 60 && !/[<>&]/.test(v)) { out[k] = v; n++; }
      });
    }
    return out;
  }
  function fijarNombres(m) {
    m = m || {};
    NOMBRES = { mov: tabla(m.movimientos), hab: tabla(m.habilidades), obj: tabla(m.objetos) };
    DESCRIPCIONES = tablaDescripciones(m.descripciones && m.descripciones.habilidades);
  }
  // Descripciones cortas (en español, de la Wiki) de las habilidades, para las fichas: id -> texto sin HTML.
  var DESCRIPCIONES = {};
  function tablaDescripciones(src) {
    var out = {}, n = 0;
    if (src && typeof src === 'object') {
      Object.keys(src).forEach(function (k) {
        var v = src[k];
        if (n < 3000 && /^[a-z0-9]{1,60}$/.test(k) && typeof v === 'string' && v && v.length <= 400 && !/[<>]/.test(v)) { out[k] = v; n++; }
      });
    }
    return out;
  }
  /** Descripción en español de una habilidad (id de Showdown o nombre), o '' si la web no la ha mandado. */
  function descripcionHabilidad(nombre) {
    var id = idNombre(nombre || '');
    return id && tiene.call(DESCRIPCIONES, id) ? DESCRIPCIONES[id] : '';
  }
  /** tipo: 'mov' | 'hab' | 'obj' | null (se prueba en ese orden). Sin traducción devuelve el nombre tal cual. */
  function nombreEs(nombre, tipo) {
    if (typeof nombre !== 'string' || !nombre) return nombre;
    var id = idNombre(nombre);
    if (!id) return nombre;
    var tipos = tipo ? [tipo] : ['mov', 'hab', 'obj'];
    for (var i = 0; i < tipos.length; i++) {
      if (tiene.call(NOMBRES[tipos[i]], id)) return NOMBRES[tipos[i]][id];
    }
    // «Hidden Power Fire» (generaciones viejas): se traduce la parte de «Hidden Power».
    if (tipo !== 'hab' && tipo !== 'obj' && id.indexOf('hiddenpower') === 0 && tiene.call(NOMBRES.mov, 'hiddenpower')) {
      return NOMBRES.mov.hiddenpower + nombre.slice(12);
    }
    return nombre;
  }
  /** Copia de (args, kwArgs) del protocolo con los nombres que el analizador pinta tal cual (no por `effect()`). */
  function traducirArgs(a, kw) {
    var a2 = a, k2 = kw;
    function pos(i, tipo) {
      var v = a[i];
      if (typeof v !== 'string') return;
      var t = nombreEs(v, tipo);
      if (t !== v) { if (a2 === a) a2 = a.slice(); a2[i] = t; }
    }
    function clave(n, tipo) {
      var v = kw && kw[n];
      if (typeof v !== 'string') return;
      var t = nombreEs(v, tipo);
      if (t !== v) { if (k2 === kw) k2 = Object.assign({}, kw); k2[n] = t; }
    }
    switch (a[0]) {
    case 'move': pos(2, 'mov'); break;
    case 'cant': case '-block': pos(3, 'mov'); break;
    case '-start': if (!/^typechange$/i.test(String(a[2] || ''))) pos(3, 'mov'); break;
    case '-mega': case '-primal': pos(3, 'obj'); break;
    }
    clave('move', 'mov'); clave('item', 'obj');
    return [a2, k2];
  }
  // Nombres dentro del HTML de las fichas emergentes: objeto, habilidad (y la base) y viñetas de movimientos.
  function fichaNombres(html) {
    return html
      .replace(/(<small>Item:<\/small> )([^<(]*[^<( ])/g, function (m, p, n) { return p + nombreEs(n, 'obj'); })
      .replace(/(<small>Ability:<\/small> )([^<(]*[^<( ])/g, function (m, p, n) { return p + nombreEs(n, 'hab'); })
      .replace(/(<small class="ficha-mega">[^<]*<\/small> <strong>)([^<]*)/g, function (m, p, n) { return p + nombreEs(n, 'hab'); })
      .replace(/\(base: ([^)]+)\)/g, function (m, n) { return '(base: ' + nombreEs(n, 'hab') + ')'; })
      .replace(/(&#8226; )([^<]*?)(?= *<small>| *<br \/>| *$)/g, function (m, p, n) { return p + nombreEs(n, 'mov'); });
  }

  function envolver(proto, nombre, fn) {
    if (!proto || typeof proto[nombre] !== 'function' || proto[nombre].__visorEs) return;
    var orig = proto[nombre];
    var nuevo = function () { return fn.call(this, orig, arguments); };
    nuevo.__visorEs = true;
    proto[nombre] = nuevo;
  }
  if (window.BattleTextParser) {
    // Nombres que el analizador pinta tal cual (los demás pasan por effect()).
    envolver(BattleTextParser.prototype, 'effect', function (orig, args) {
      var s = orig.apply(this, args);
      if (actual !== 'es' || !s) return s;
      var e = String(args[0] || '');
      return nombreEs(s, /^move:/.test(e) ? 'mov' : /^ability:/.test(e) ? 'hab' : /^item:/.test(e) ? 'obj' : null);
    });
    envolver(BattleTextParser.prototype, 'parseArgsInner', function (orig, args) {
      var a = args[0];
      if (actual === 'es' && a && a[0]) args = traducirArgs(a, args[1]);
      var s = orig.apply(this, args);
      if (actual !== 'es' || !s || !a) return s;
      if (a[0] === '-message' || a[0] === 'message') {
        var t = mensaje(a[1] || '');
        return t === a[1] ? s : (a[0] === '-message' ? '  ' : '') + t + '\n';
      }
      return s;
    });
  }
  if (window.BattleLog) {
    envolver(BattleLog.prototype, 'addDiv', function (orig, args) {
      if (actual === 'es' && typeof args[1] === 'string') args[1] = cabecera(args[1]);
      return orig.apply(this, args);
    });
  }
  if (window.BattleScene) {
    ['weatherLeft', 'pseudoWeatherLeft', 'sideConditionLeft'].forEach(function (n) {
      envolver(BattleScene.prototype, n, function (orig, args) {
        var s = orig.apply(this, args);
        if (actual !== 'es' || !s) return s;
        if (n === 'weatherLeft') s = s.replace(/^(<s>)?([A-Za-z ]+)/, function (m, a, b) { return (a || '') + (CLIMAS[b.trim()] ? CLIMAS[b.trim()] + (b.endsWith(' ') ? ' ' : '') : b); });
        return turnos(s);
      });
    });
  }
  if (window.BattleScene) {
    // Bocadillo de la habilidad que se activa sobre el Pokémon.
    envolver(BattleScene.prototype, 'abilityActivateAnim', function (orig, args) {
      if (actual === 'es' && typeof args[1] === 'string') args[1] = nombreEs(args[1], 'hab');
      return orig.apply(this, args);
    });
  }
  if (window.PokemonSprite) {
    envolver(PokemonSprite.prototype, 'updateStatbar', function (orig, args) {
      var r = orig.apply(this, args);
      if (actual === 'es' && this.$statbar) traducirBarra(this.$statbar[0]);
      return r;
    });
  }
  if (window.BattleTooltips) {
    envolver(BattleTooltips.prototype, 'placeTooltip', function (orig, args) {
      if (actual === 'es' && typeof args[0] === 'string') args[0] = ficha(args[0]);
      return orig.apply(this, args);
    });
  }

  function aplicar(idioma) {
    idioma = idioma === 'es' ? 'es' : 'en';
    if (idioma === actual || !window.BattleText) return;
    if (!original) {
      original = {};
      Object.keys(ES).forEach(function (sec) {
        original[sec] = {};
        Object.keys(ES[sec]).forEach(function (k) { original[sec][k] = (BattleText[sec] || {})[k]; });
      });
    }
    var tabla = idioma === 'es' ? ES : original;
    Object.keys(tabla).forEach(function (sec) {
      if (!BattleText[sec]) BattleText[sec] = {};
      Object.keys(tabla[sec]).forEach(function (k) {
        if (tabla[sec][k] === undefined) delete BattleText[sec][k];
        else BattleText[sec][k] = tabla[sec][k];
      });
    });
    aplicarEtiquetas(idioma);
    actual = idioma;
  }

  // Lo que no sale de plantillas ni de addDiv, sobre el DOM (lo llama
  // visor.js con cada nodo nuevo del campo): «Turn N».
  function traducirNodo(n) {
    if (actual !== 'es' || !n || n.nodeType !== 1) return;
    if (n.classList.contains('turn')) n.textContent = n.textContent.replace(/^Turn /, 'Turno ');
  }

  // Retoques que las plantillas solas no pueden hacer: mayúscula tras «¡»,
  // «de el» → «del», «a el» → «al» y porcentajes a la española (76,8 %).
  if (window.BattleTextParser && BattleTextParser.prototype.fixLowercase) {
    var fix = BattleTextParser.prototype.fixLowercase;
    BattleTextParser.prototype.fixLowercase = function (input) {
      var s = fix.call(this, input);
      if (actual !== 'es' || !s) return s;
      return s
        .replace(/(^|\n)((?: {2}|\(|\[)*)(¡|¿)?(el|la|los|las|tus|tu) /g, function (m, a, b, c, d) {
          return a + b + (c || '') + d.charAt(0).toUpperCase() + d.slice(1) + ' ';
        })
        .replace(/ de el /g, ' del ')
        .replace(/ a el /g, ' al ')
        .replace(/(\d)\.(\d+)%/g, '$1,$2 %')
        .replace(/(\d)%/g, '$1 %');
    };
  }

  window.VisorIdioma = { aplicar: aplicar, traducirNodo: traducirNodo, fijarNombres: fijarNombres, descripcionHabilidad: descripcionHabilidad, nombreEs: nombreEs, traducirArgs: traducirArgs, fichaNombres: fichaNombres, get actual() { return actual; } };
})();
