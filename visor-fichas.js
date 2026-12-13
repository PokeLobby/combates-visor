/* Fichas emergentes (tooltips) con la información de los equipos, para PokeLobby
 * (api-pokemon#79). Es código nuestro (AGPLv3): no se toca ps/; se envuelven los
 * métodos del motor, como hace visor-es.js con los textos.
 *
 * La web manda dos mensajes (ver visor.js):
 *   {t:'rival', nivel:'oculta'|'equipo'|'completa', lado:'p1'|'p2', equipo:[{especie, mote?, nivel,
 *               objeto?, habilidad?, naturaleza?, movimientos?, evs?, ivs?}]}   // el equipo congelado del rival
 *   {t:'miEquipo', pokemon:[...]}   // side.pokemon de la petición de Showdown (propio equipo)
 *
 * Regla: lo que el combate ya ha revelado o cambiado (PS, estado, objeto perdido o
 * cambiado, habilidad cambiada, PP gastados, movimientos vistos) manda; el equipo
 * congelado solo rellena lo que el combate no ha revelado. Con nivel «equipo» solo
 * se enseña la especie (y el mote y el nivel) de los que no han salido; con
 * «oculta» no se hace nada.
 *
 * La parte de arriba (sin DOM ni motor) es pura y se prueba con node
 * (tools/pruebas-fichas.mjs).
 */
(function (raiz) {
  'use strict';

  // ─── Parte pura ──────────────────────────────────────────────────────
  var CLAVES = ['hp', 'atk', 'def', 'spa', 'spd', 'spe'];

  function id(s) { return String(s == null ? '' : s).toLowerCase().replace(/[^a-z0-9]/g, ''); }
  function nivelValido(n) { return n === 'equipo' || n === 'completa' ? n : 'oculta'; }
  function mismoMov(a, b) {
    a = id(a); b = id(b);
    return a === b || (a.indexOf('hiddenpower') === 0 && b.indexOf('hiddenpower') === 0);
  }

  /** Estadísticas reales (fórmula Gen 3+, la misma que calcStat de la web). null si falta algo. */
  function statsReales(base, nivel, evs, ivs, nat) {
    if (!base || !evs || !ivs || !(nivel > 0)) return null;
    var out = {};
    for (var i = 0; i < CLAVES.length; i++) {
      var k = CLAVES[i];
      var b = base[k], iv = ivs[i] == null ? 31 : ivs[i], ev = evs[i] || 0;
      if (typeof b !== 'number') return null;
      var core = Math.floor((2 * b + iv + Math.floor(ev / 4)) * nivel / 100);
      if (k === 'hp') { out.hp = b === 1 ? 1 : core + nivel + 10; continue; }
      var mod = nat && nat.plus === k ? 1.1 : nat && nat.minus === k ? 0.9 : 1;
      out[k] = Math.floor((core + 5) * mod);
    }
    return out;
  }

  /**
   * Mezcla el equipo congelado (f) con lo que el combate ha enseñado (vivo):
   *   vivo = { objeto, perdido, habilidad, habilidadBase, movimientos: [[nombre, ppUsados], ...] }
   * Devuelve los datos de la ficha. Con nivel «oculta» o sin congelado, solo lo vivo.
   */
  function mezclar(f, vivo, nivel) {
    nivel = nivelValido(nivel);
    vivo = vivo || {};
    var rellena = nivel === 'completa' && !!f;
    var filas = Array.isArray(vivo.movimientos) ? vivo.movimientos : [];
    var res = {
      especie: f && nivel !== 'oculta' ? f.especie : '',
      mote: f && nivel !== 'oculta' ? (f.mote || '') : '',
      nivel: f && nivel !== 'oculta' ? f.nivel : 0,
      objeto: '', objetoPerdido: !!vivo.perdido, habilidad: '', habilidadBase: '', movimientos: [],
    };
    // «(exists)»: el motor marca así «tiene objeto, no se sabe cuál» (|poke|…|item); no es un nombre.
    var vi = vivo.objeto && id(vivo.objeto) !== 'none' && id(vivo.objeto) !== 'exists' ? vivo.objeto : '';
    res.objeto = vi || (vivo.perdido ? '' : (rellena ? f.objeto || '' : ''));
    res.habilidad = vivo.habilidad || (rellena ? f.habilidad || '' : '');
    res.habilidadBase = vivo.habilidadBase || (rellena ? f.habilidad || '' : '');
    var usadas = [];
    if (rellena) {
      (f.movimientos || []).forEach(function (m) {
        var j = -1;
        for (var i = 0; i < filas.length; i++) {
          if (!usadas[i] && String(filas[i][0]).charAt(0) !== '*' && mismoMov(filas[i][0], m)) { j = i; break; }
        }
        if (j >= 0) usadas[j] = true;
        res.movimientos.push({ nombre: m, ppUsados: j >= 0 ? filas[j][1] : 0, visto: j >= 0 });
      });
    }
    for (var i = 0; i < filas.length; i++) {
      if (!usadas[i]) res.movimientos.push({ nombre: filas[i][0], ppUsados: filas[i][1], visto: true });
    }
    return res;
  }

  /**
   * Qué entrada del equipo congelado corresponde a cada Pokémon ya revelado
   * (`reveladas` = [{base, nivel}], base = id de la especie base) y cuáles quedan
   * sin salir (`pend`, índices del congelado). `baseDe(especie)` da el id base.
   */
  function asignar(congelado, reveladas, baseDe) {
    var usado = [], por = [];
    reveladas.forEach(function (r) {
      var k = -1, i;
      for (i = 0; i < congelado.length; i++) {
        if (!usado[i] && baseDe(congelado[i].especie) === r.base && congelado[i].nivel === r.nivel) { k = i; break; }
      }
      if (k < 0) for (i = 0; i < congelado.length; i++) { if (!usado[i] && baseDe(congelado[i].especie) === r.base) { k = i; break; } }
      if (k >= 0) usado[k] = true;
      por.push(k);
    });
    var pend = [];
    for (var j = 0; j < congelado.length; j++) if (!usado[j]) pend.push(j);
    return { por: por, pend: pend };
  }

  // ─── Habilidades que la arena cambia (api-pokemon#95, #96, #97, #101) ───
  // Lo que hacen AQUÍ, no el texto original de la especie. `nativa(especie)` = esa especie conserva el comportamiento de
  // Showdown/de los juegos (Greninja-Bond, Cramorant, Aegislash): ahí vale la descripción normal de la web.
  var esGreninja = function (e) { return /^greninja-?(bond|ash)/i.test(e); };
  var esCramorant = function (e) { return /^cramorant/i.test(e); };
  var esAegislash = function (e) { return /^aegislash/i.test(e); };
  var PARCHEADAS = {
    disguise: {
      es: 'El primer ataque que recibe no le hace daño, pero pierde 1/8 de sus PS máximos. Solo una vez por combate. No cambia de forma.',
      en: 'The first attack that hits it does no damage, but it loses 1/8 of its max HP. Once per battle. No forme change.' },
    iceface: {
      es: 'El primer ataque físico que recibe no le hace daño. Una sola vez por combate (no vuelve al retirarse y volver a salir), salvo que empiece a granizar o nevar. No cambia de forma.',
      en: 'The first physical attack that hits it does no damage. Once per battle (it does not come back on switching), unless hail or snow starts. No forme change.' },
    battlebond: {
      es: 'Al debilitar a un rival con un ataque sube +1 Ataque, At. Esp. y Velocidad. Una vez por combate. No cambia de forma.',
      en: 'After knocking out a foe with a move: +1 Attack, Sp. Atk and Speed. Once per battle. No forme change.', nativa: esGreninja },
    gulpmissile: {
      es: 'Surf (o el primer turno de Buceo) le hace atrapar una presa. El siguiente ataque que le dañe pierde 1/4 de sus PS máximos y, además, -1 Defensa (si atrapó con más del 50 % de PS) o parálisis (con el 50 % o menos). Se pierde al retirarse. No cambia de forma.',
      en: 'Surf (or the first turn of Dive) makes it catch prey. The next attacker that damages it loses 1/4 of its max HP and gets -1 Defense (caught above 50% HP) or paralysis (50% or less). Lost on switching. No forme change.', nativa: esCramorant },
    stancechange: {
      es: 'Sale en modo escudo (la mayor de Def/Atq y de Def. Esp./At. Esp. va a las defensas). Antes de atacar con daño pasa a modo filo (al revés) y vuelve a escudo con un movimiento de protección. Intercambia las estadísticas de verdad; megaevolucionado no tiene posturas. No cambia de forma.',
      en: 'Starts in shield mode (the higher of each Atk/Def pair goes to the defenses). Before a damaging move it switches to blade mode (the reverse) and back to shield with a protection move. Real stat swap; no stances once Mega Evolved. No forme change.', nativa: esAegislash },
    schooling: {
      es: 'Con nivel 20 o más y más de la mitad de sus PS, forma banco: Ataque y At. Esp. x1,5 cuando ataca. Se revisa al entrar y al final de cada turno. Megaevolucionado, sin efecto. No cambia de forma.',
      en: 'At level 20+ and above half HP it forms a school: Attack and Sp. Atk x1.5 when it attacks. Checked on entry and at the end of each turn. No effect once Mega Evolved. No forme change.' },
    zerotohero: {
      es: 'Tras retirarse una vez del campo (debilitarse no cuenta), su Ataque y At. Esp. x1,5 al volver y el resto del combate. Megaevolucionado, sin efecto. No cambia de forma.',
      en: 'After switching out once (fainting does not count), its Attack and Sp. Atk are x1.5 on returning and for the rest of the battle. No effect once Mega Evolved. No forme change.' },
    commander: {
      es: 'En dobles, se oculta dentro de un aliado compatible (45 especies, en su forma base), que gana +2 en Atq, Def, At. Esp., Def. Esp. y Vel. Si cae el de dentro, el anfitrión conserva las subidas. En individuales no hace nada.',
      en: 'In doubles it hides inside a compatible ally (45 species, base forme), which gets +2 Atk, Def, Sp. Atk, Sp. Def and Speed. If the hidden one faints the host keeps the boosts. No effect in singles.' },
    shieldsdown: {
      es: 'Con más de la mitad de sus PS es inmune a los problemas de estado y al bostezo. Con la mitad o menos, una vez por salida al campo: +1 Atq, At. Esp. y Vel y -1 Def y Def. Esp., y pierde la inmunidad. No cambia de forma.',
      en: 'Above half HP it is immune to status conditions and Yawn. At half HP or less, once per entry: +1 Atk, Sp. Atk, Speed and -1 Def, Sp. Def, and it loses the immunity. No forme change.' },
    powerconstruct: {
      es: 'Al final del turno, con la mitad de sus PS o menos (y sin Anticura), recupera la mitad de sus PS máximos. Una sola vez por combate. No cambia de forma.',
      en: 'At the end of the turn, at half HP or less (and not under Heal Block), it restores half its max HP. Once per battle. No forme change.' },
    hungerswitch: {
      es: 'Cada turno alterna entre modo normal y hambriento (empieza en normal). Solo afecta a Rueda Aural: Eléctrico en normal, Siniestro en hambriento. No cambia de forma.',
      en: 'Switches between normal and hangry mode every turn (starts normal). Only affects Aura Wheel: Electric when normal, Dark when hangry. No forme change.' },
    terashift: {
      es: 'Al entrar al campo pasa a ser de un solo tipo: el de su Poder Oculto (según sus IV). No cambia de forma.',
      en: 'On entering the field it becomes a single type: that of its Hidden Power (from its IVs). No forme change.' },
    teraformzero: {
      es: 'Al entrar al campo anula el clima y el campo activos.',
      en: 'On entering the field it removes any active weather and terrain.' },
  };
  ['embodyaspectteal', 'embodyaspecthearthflame', 'embodyaspectwellspring', 'embodyaspectcornerstone'].forEach(function (k) {
    PARCHEADAS[k] = {
      es: 'Una vez por combate, al entrar sube +1 una estadística al azar (Atq, Def, At. Esp., Def. Esp. o Vel; salta las que están en +6). Sin teracristalizar.',
      en: 'Once per battle, on entering it raises one random stat (Atk, Def, Sp. Atk, Sp. Def or Speed; skips stats already at +6) by 1. No Terastallization needed.' };
  });
  /** Descripción de la arena de una habilidad para esa especie ('' si no la cambia o la especie la conserva). */
  function descripcionParcheada(idHab, especie, idioma) {
    var p = PARCHEADAS[id(idHab)];
    if (!p) return '';
    if (p.nativa && p.nativa(String(especie || ''))) return '';
    return idioma === 'es' ? p.es : p.en;
  }

  /**
   * Qué entrada de la petición (`propios`, [{ident, details}]) es cada Pokémon del lado en el motor (`clientes`,
   * en el orden de side.pokemon). Los que no han salido (vista previa de equipo) llegan SIN ident: se casan por
   * especie y nivel, por orden. Devuelve un índice de `propios` por cliente (-1 si no hay).
   */
  function claveDetalles(d) {
    var t = String(d || '').split(',').map(function (s) { return s.trim(); });
    var nivel = 100;
    t.forEach(function (x) { var m = /^L(\d+)$/.exec(x); if (m) nivel = +m[1]; });
    return id(t[0]) + '|' + nivel;
  }
  function emparejarPropio(clientes, propios) {
    var usado = [], por = clientes.map(function () { return -1; }), i, k;
    for (i = 0; i < clientes.length; i++) {
      if (!clientes[i].ident) continue;
      for (k = 0; k < propios.length; k++) if (!usado[k] && propios[k].ident === clientes[i].ident) { usado[k] = true; por[i] = k; break; }
    }
    for (i = 0; i < clientes.length; i++) {
      if (por[i] >= 0) continue;
      var c = claveDetalles(clientes[i].details);
      for (k = 0; k < propios.length; k++) if (!usado[k] && claveDetalles(propios[k].details) === c) { usado[k] = true; por[i] = k; break; }
    }
    return por;
  }

  // ─── Estadísticas efectivas: lo que el cliente no sabe de las habilidades parcheadas (api#104) ──────────
  // Banco/Heroísmo (x1,5 Atq/AtEsp) y Cambio Táctico (intercambio real de Atq/Def y AtEsp/DefEsp) no existen en el
  // cliente fuera de su especie original. Su estado se deduce del registro, que ven los dos jugadores y los espectadores:
  //   Banco: «-activate|…|ability: Schooling» lo forma y «-end|…|ability: Schooling» lo deshace; reinicia al entrar.
  //   Heroísmo: se activa al retirarse del campo sin haberse debilitado (la línea «switch»/«drag» que sustituye al Pokémon).
  //   Cambio Táctico: sale en escudo; cada «-activate|…|ability: Stance Change» alterna filo/escudo; reinicia al entrar.
  function claveIdent(s) {
    var m = /^(p\d)[a-d]?:\s*(.*)$/.exec(String(s || '').trim());
    return m ? m[1] + ': ' + m[2] : '';
  }
  function estadoPorLog(lineas) {
    var est = {}, ocupa = {}, caidos = {};
    function de(k) { return est[k] || (est[k] = { banco: false, heroe: false, filo: false }); }
    for (var i = 0; i < lineas.length; i++) {
      var l = lineas[i];
      if (typeof l !== 'string' || l.charAt(0) !== '|') continue;
      var t = l.split('|'), c = t[1], k = claveIdent(t[2]);
      if (!k) continue;
      if (c === 'switch' || c === 'drag') {
        var hueco = /^p\d[a-d]/.exec(t[2]);
        hueco = hueco ? hueco[0] : k;
        var previo = ocupa[hueco];
        if (previo && previo !== k && !caidos[previo]) de(previo).heroe = true;
        ocupa[hueco] = k;
        var e = de(k); e.banco = false; e.filo = false;
      } else if (c === 'faint') caidos[k] = true;
      else if (c === '-activate' || c === '-end') {
        var ef = id(t[3]);
        if (ef === 'abilityschooling') de(k).banco = c === '-activate';
        else if (ef === 'abilitystancechange' && c === '-activate') de(k).filo = !de(k).filo;
      }
    }
    return est;
  }
  /** Cambio Táctico: escudo = Def/DefEsp toman el mayor de cada par; filo = al revés (como `posicionar` de la arena). */
  function intercambioTactico(stats, filo) {
    var s = {}, k;
    for (k in stats) s[k] = stats[k];
    var mf = Math.max(stats.atk, stats.def), nf = Math.min(stats.atk, stats.def);
    var me = Math.max(stats.spa, stats.spd), ne = Math.min(stats.spa, stats.spd);
    s.atk = filo ? mf : nf; s.def = filo ? nf : mf; s.spa = filo ? me : ne; s.spd = filo ? ne : me;
    return s;
  }
  /**
   * Lo que añade la ficha a las estadísticas del cliente. datos = {habilidad, forma, enCampo, estado, stats}.
   * Devuelve null si no hay nada, o {base: estadísticas tras el intercambio | null, mult: {atk, spa} | null}.
   */
  function extrasEstadisticas(d) {
    var ab = id(d.habilidad);
    if (ab !== 'schooling' && ab !== 'zerotohero' && ab !== 'stancechange') return null;
    if (/-(mega|primal)/i.test(d.forma || '') || /^aegislash/i.test(d.forma || '')) return null; // megaevolucionado, sin efecto; Aegislash cambia de forma
    var e = d.estado || {}, r = { base: null, mult: null };
    if (ab === 'stancechange' && d.enCampo && d.stats) r.base = intercambioTactico(d.stats, !!e.filo);
    if ((ab === 'schooling' && d.enCampo && e.banco) || (ab === 'zerotohero' && e.heroe)) r.mult = { atk: 1.5, spa: 1.5 };
    return r.base || r.mult ? r : null;
  }

  var Puro = { id: id, statsReales: statsReales, mezclar: mezclar, asignar: asignar, nivelValido: nivelValido, descripcionParcheada: descripcionParcheada, emparejarPropio: emparejarPropio, estadoPorLog: estadoPorLog, intercambioTactico: intercambioTactico, extrasEstadisticas: extrasEstadisticas, PARCHEADAS: PARCHEADAS };
  if (typeof module !== 'undefined' && module.exports) module.exports = Puro;
  if (!raiz || !raiz.BattleTooltips) { if (raiz) raiz.VisorFichas = Puro; return; }

  // ─── Parte del motor ─────────────────────────────────────────────────
  var BattleTooltips = raiz.BattleTooltips;
  var $ = raiz.$;
  var batalla = null;      // el Battle actual
  var lado = 'p1';         // desde dónde mira el jugador
  var rival = null;        // {nivel, lado, equipo[]} (null = como hoy)
  var mioCrudo = null;     // side.pokemon de la petición
  var mio = [];            // ServerPokemon construidos a partir de lo anterior

  function ladoRival() { return rival ? rival.lado : (lado === 'p1' ? 'p2' : 'p1'); }
  function baseDe(esp) {
    var s = batalla.dex.species.get(esp);
    return id(s && s.exists ? s.baseSpecies : esp);
  }
  function ladoDe(sideid) { return batalla && batalla[sideid] ? batalla[sideid] : null; }
  function esRival(side) { return !!rival && rival.nivel !== 'oculta' && !!side && side.sideid === rival.lado; }
  function esMio(side) { return !!side && !!batalla && side === batalla.mySide && mio.length > 0; }

  function vivoDe(cl) {
    if (!cl) return {};
    return { objeto: cl.item || '', perdido: !!cl.prevItem, habilidad: cl.ability || '', habilidadBase: cl.baseAbility || '', movimientos: cl.moveTrack || [] };
  }

  // Equipo congelado → qué entrada es cada Pokémon revelado del rival.
  function asignacionRival() {
    var side = ladoDe(rival.lado);
    return asignar(rival.equipo, side.pokemon.map(function (p) { return { base: baseDe(p.speciesForme), nivel: p.level }; }), baseDe);
  }
  function indiceRival(cl) {
    var a = asignacionRival();
    var i = cl.side.pokemon.indexOf(cl);
    return i >= 0 ? a.por[i] : -1;
  }

  // ServerPokemon inventado a partir del equipo congelado (y del Pokémon vivo si ya salió).
  function servidorRival(k, cl) {
    var f = rival.equipo[k];
    var m = mezclar(f, vivoDe(cl), 'completa');
    var side = ladoDe(rival.lado);
    var nombre = m.mote || m.especie;
    var det = f.especie + (f.nivel !== 100 ? ', L' + f.nivel : '') + (f.brillante ? ', shiny' : '');
    var o = batalla.parseDetails(nombre, 'p' + (side.n + 1) + ': ' + nombre, det, {});
    o.hp = cl ? cl.hp : 100; o.maxhp = cl ? cl.maxhp : 100;
    o.status = cl ? cl.status || '' : '';
    o.fainted = cl ? !!cl.fainted : false;
    o.item = m.objeto;
    o.ability = m.habilidad; o.baseAbility = m.habilidadBase; o.__rival = true;
    // Habilidad al megaevolucionar (la del equipo congelado, si la web la manda, o la oficial de la Mega).
    var mh = megaHabilidad(f.especie, m.objeto, f.habilidadMega);
    var yaMega = !!cl && /-mega/i.test(cl.speciesForme || '');
    if (yaMega) { if (mh && !(cl.ability)) { o.ability = mh; o.baseAbility = mh; } }
    else o.__megaHab = mh;
    o.moves = [];
    var formaVivo = cl && /-(mega|primal)/i.test(cl.speciesForme || '') ? cl.speciesForme : f.especie; // megaevolucionado: estadísticas de la Mega
    var base = batalla.dex.species.get(formaVivo).baseStats;
    var s = batalla.gen >= 3 ? statsReales(base, f.nivel, f.evs, f.ivs, raiz.BattleNatures && raiz.BattleNatures[f.naturaleza]) : null;
    o.stats = s; o.__sinStats = !s;
    o.__movs = (f.movimientos || []).slice();
    return o;
  }

  // ServerPokemon propio a partir de side.pokemon de la petición.
  function servidorPropio(mon) {
    var ident = String(mon.ident || '');
    var o = batalla.parseDetails(ident.replace(/^p\d: /, ''), ident, mon.details || '', {});
    batalla.parseHealth(mon.condition || '100/100', o);
    o.fainted = !!o.fainted;
    o.active = !!mon.active;
    o.item = mon.item || '';
    o.ability = mon.ability || mon.baseAbility || ''; o.baseAbility = mon.baseAbility || mon.ability || '';
    o.moves = [];
    o.stats = mon.stats || null; o.__sinStats = !mon.stats;
    o.__megaHab = mon.habilidadMega || '';
    o.teraType = mon.teraType; o.terastallized = mon.terastallized || '';
    o.__movs = (mon.moves || []).map(function (mv) { return batalla.dex.moves.get(mv).name; });
    return o;
  }
  function construirMio() {
    if (!batalla || !Array.isArray(mioCrudo)) { mio = []; return; }
    try { mio = mioCrudo.map(servidorPropio); } catch (e) { mio = []; }
    batalla.myPokemon = mio.length ? mio : null;
  }
  // El motor crea los Pokémon que aún no han salido desde la vista previa de equipo SIN ident: se casan por especie y nivel.
  function propioDe(cl) {
    for (var i = 0; i < mio.length; i++) if (cl.ident && mio[i].ident === cl.ident) return mio[i];
    if (!cl.side || !Array.isArray(mioCrudo) || mioCrudo.length !== mio.length) return null;
    var j = cl.side.pokemon.indexOf(cl);
    if (j < 0) return null;
    var por = emparejarPropio(cl.side.pokemon.map(function (p) { return { ident: p.ident, details: p.details }; }),
      mioCrudo.map(function (p) { return { ident: String(p.ident || ''), details: p.details }; }));
    return por[j] >= 0 ? mio[por[j]] : null;
  }

  // Habilidad que tendrá al megaevolucionar: la configurada (si hay) o la oficial de la Mega de su piedra.
  function megaForma(especie, objeto) {
    if (!objeto || batalla.gen < 6) return '';
    var it = batalla.dex.items.get(objeto), ms = it && it.exists ? it.megaStone : null;
    if (!ms) return '';
    return (typeof ms === 'string' ? ms : ms[batalla.dex.species.get(especie).baseSpecies] || ms[especie]) || '';
  }
  function megaHabilidad(especie, objeto, propia) {
    var forma = megaForma(especie, objeto);
    if (!forma) return '';
    if (propia) return String(propia);
    var sp = batalla.dex.species.get(forma);
    return sp && sp.exists && sp.abilities ? sp.abilities['0'] || '' : '';
  }

  function bloqueMovs(tt, lista) {
    var buf = '<p class="tooltip-section">';
    lista.forEach(function (m) { buf += tt.getPPUseText([m.nombre, m.ppUsados || 0], false) + '<br />'; });
    return buf + '</p>';
  }

  var origFicha = BattleTooltips.prototype.showPokemonTooltip;
  /** La ficha del motor con lo nuestro: sin PS exactos del rival y con los movimientos y sus PP. */
  function componer(tt, cl, sv, activo, ilusion, ocultarPs) {
    var html = origFicha.call(tt, cl, sv, activo, ilusion).replace(/\u0001 \/ /g, '').replace(/\u0001/g, '');
    if (sv && ocultarPs) html = html.replace(' (' + sv.hp + '/' + sv.maxhp + ')', '');
    if (sv && sv.__movs) {
      // Los movimientos vistos en el combate mandan sobre los del equipo (PP gastados, movimientos prestados).
      var m = mezclar({ especie: '', movimientos: sv.__movs }, { movimientos: cl ? cl.moveTrack : [] }, 'completa');
      var bloque = bloqueMovs(tt, m.movimientos);
      // El motor ya pinta los movimientos vistos (moveTrack) del Pokémon en el campo: se sustituye esa sección entera.
      var ini = html.lastIndexOf('<p class="tooltip-section">');
      var fin = ini >= 0 ? html.indexOf('</p>', ini) : -1;
      html = fin >= 0 ? html.slice(0, ini) + bloque + html.slice(fin + 4) : html + bloque;
    }
    return html;
  }

  BattleTooltips.prototype.showPokemonTooltip = function (cl, sv, activo, ilusion) {
    try {
      if (batalla && this.battle === batalla && cl && cl.side) {
        if (rival && rival.nivel === 'completa' && esRival(cl.side) && !ilusion) {
          var k = indiceRival(cl);
          if (k >= 0) return componer(this, cl, servidorRival(k, cl), activo, ilusion, true);
        } else if (esMio(cl.side) && !ilusion) {
          var p = sv || propioDe(cl);
          if (p) return componer(this, cl, p, activo, ilusion, false);
        }
      }
    } catch (e) { /* ante cualquier duda, la ficha de siempre */ }
    // Sin objeto conocido el motor escribe «Objeto: (exists)»: se calla mientras se pinta la ficha.
    var oculto = null;
    if (cl && typeof cl.item === 'string' && id(cl.item) === 'exists') { oculto = cl.item; cl.item = ''; }
    try { return origFicha.apply(this, arguments); } finally { if (oculto !== null) cl.item = oculto; }
  };

  // ─── Línea de habilidad: descripción y habilidad de la Mega ───────────
  var escHtml = function (t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); };
  function descripcionDe(nombre, especie) {
    var idioma = raiz.VisorIdioma && raiz.VisorIdioma.actual === 'es' ? 'es' : 'en';
    var d = descripcionParcheada(nombre, especie, idioma);
    if (!d && idioma === 'es' && raiz.VisorIdioma && raiz.VisorIdioma.descripcionHabilidad) d = raiz.VisorIdioma.descripcionHabilidad(nombre);
    return d ? '<span class="ficha-desc">' + escHtml(d) + '</span>' : '';
  }
  var SEP = '\u0001';
  // Con una Mega que tiene una sola habilidad en el dex del visor, el motor da por buena esa habilidad (ability = baseAbility) al
  // cambiar de forma o volver de un cambio, y manda sobre la de la petición. Si la petición (la arena, que es quien manda) dice
  // otra y el motor no ha visto ningún cambio de habilidad (ability = baseAbility), se usa la de la petición.
  var origDatosHabilidad = BattleTooltips.prototype.getPokemonAbilityData;
  BattleTooltips.prototype.getPokemonAbilityData = function (cl, sv) {
    var d = origDatosHabilidad.apply(this, arguments);
    try {
      if (batalla && this.battle === batalla && cl && sv && sv.baseAbility && cl.ability &&
          id(cl.ability) === id(cl.baseAbility) && id(sv.baseAbility) !== id(cl.baseAbility)) {
        d.ability = sv.ability || sv.baseAbility; d.baseAbility = sv.baseAbility;
      }
    } catch (e) { /* ante cualquier duda, lo del motor */ }
    return d;
  };
  var origHabilidad = BattleTooltips.prototype.getPokemonAbilityText;
  BattleTooltips.prototype.getPokemonAbilityText = function (cl, sv, isActive) {
    var t = origHabilidad.apply(this, arguments);
    try {
      if (!batalla || this.battle !== batalla || !t) return t;
      var d = this.getPokemonAbilityData(cl, sv);
      var esp = (cl && cl.speciesForme) || (sv && sv.speciesForme) || '';
      // El motor supone que la «habilidad original» de una Mega es la oficial de la Mega; con datos del combate manda la petición.
      if (sv && sv.baseAbility && !sv.__rival && t.indexOf('<small>Ability:</small>') === 0) {
        var nombre = this.battle.dex.abilities.get(d.ability).name, base = this.battle.dex.abilities.get(sv.baseAbility).name;
        t = t.replace(/ \(base: [^)]*\)/, base && base !== nombre ? ' (base: ' + escHtml(base) + ')' : '');
      }
      // Sin peticion (rival, espectador) la «original» de una Mega es solo la suposicion del dex: no se enseña.
      else if (/-mega|-primal/i.test(esp)) t = t.replace(/ \((base|original): [^)]*\)/, '');
      var extra = '';
      if (t.indexOf('<small>Ability:</small>') === 0 && d.ability) extra += descripcionDe(d.ability, esp);
      var mh = sv && sv.__megaHab;
      if (mh && !/-mega/i.test(esp)) {
        var nombreMega = this.battle.dex.abilities.get(mh).name || mh;
        var formaMega = megaForma((sv && sv.speciesForme) || esp, sv && sv.item);
        extra += '</p><p><small class="ficha-mega">Mega ability' + (formaMega ? ' (' + escHtml(formaMega) + ')' : '') + ':</small> <strong>' + escHtml(nombreMega) + '</strong>' + descripcionDe(nombreMega, 'mega');
      }
      // Fuera del campo el motor separa habilidad y objeto con « / »: con descripción debajo no queda bien (se quita en componer).
      t += extra + (extra && sv && !isActive ? SEP : '');
    } catch (e) { /* la línea de siempre */ }
    return t;
  };

  // Sin estadísticas conocidas (Gen 1-2, o la petición no las trae): no se pinta la línea.
  var origStats = BattleTooltips.prototype.renderStats;
  BattleTooltips.prototype.renderStats = function (cl, sv) {
    if (sv && sv.__sinStats && !(cl && cl.volatiles && cl.volatiles.transform)) return '';
    return origStats.apply(this, arguments);
  };

  // Estadísticas de la ficha con lo que el cliente no conoce (Banco, Heroísmo, Cambio Táctico).
  var cacheLog = { n: -1, largo: -1, est: {} };
  function estadoActual(b) {
    var n = b.currentStep, largo = b.stepQueue.length;
    if (cacheLog.b !== b || cacheLog.n !== n || cacheLog.largo !== largo) cacheLog = { b: b, n: n, largo: largo, est: estadoPorLog(b.stepQueue.slice(0, n)) };
    return cacheLog.est;
  }
  var origModificadas = BattleTooltips.prototype.calculateModifiedStats;
  BattleTooltips.prototype.calculateModifiedStats = function (cl, sv, soloNiveles) {
    var ex = null;
    try {
      if (sv && sv.stats && sv.ident && batalla && this.battle === batalla) {
        ex = extrasEstadisticas({
          habilidad: sv.ability, forma: (cl && cl.speciesForme) || sv.speciesForme, stats: sv.stats,
          enCampo: !!(cl && cl.side && cl.side.active && cl.side.active.indexOf(cl) >= 0),
          estado: estadoActual(batalla)[claveIdent(sv.ident)],
        });
      }
    } catch (e) { ex = null; }
    if (!ex) return origModificadas.apply(this, arguments);
    var antes = sv.stats;
    if (ex.base) sv.stats = ex.base;
    var r;
    try { r = origModificadas.apply(this, arguments); } finally { sv.stats = antes; }
    if (!soloNiveles && ex.mult) for (var k in ex.mult) r[k] = Math.floor(r[k] * ex.mult[k]);
    return r;
  };

  // Iconos de la fila de equipo que aún no han salido: «ficha|lado|índice».
  var origShow = BattleTooltips.prototype.showTooltip;
  BattleTooltips.prototype.showTooltip = function (elem) {
    var a = String((elem && elem.dataset && elem.dataset.tooltip) || '').split('|');
    if (a[0] === 'ficha' && batalla && this.battle === batalla) {
      var html = null;
      try { html = fichaPendiente(this, parseInt(a[1], 10), parseInt(a[2], 10)); } catch (e) { html = null; }
      if (html == null) return false;
      this.placeTooltip(html, elem, false, 'pokemon');
      return true;
    }
    return origShow.apply(this, arguments);
  };

  function fichaPendiente(tt, n, k) {
    var side = batalla.sides[n];
    if (!side) return null;
    if (esRival(side)) {
      var f = rival.equipo[k];
      if (!f) return null;
      if (rival.nivel === 'completa') return componer(tt, null, servidorRival(k, null), false, undefined, true);
      // «equipo»: solo especie, mote y nivel (Pokémon suelto, fuera de la lista del campo).
      var nombre = f.mote || f.especie;
      var det = f.especie + (f.nivel !== 100 ? ', L' + f.nivel : '');
      var data = batalla.parseDetails(nombre, 'p' + (side.n + 1) + ': ' + nombre, det, {});
      var suelto = new raiz.Pokemon(data, side);
      suelto.reset();
      return origFicha.call(tt, suelto, null, false);
    }
    if (esMio(side) && mio[k]) return componer(tt, null, mio[k], false, undefined, false);
    return null;
  }

  // ─── Iconos del equipo: los que no han salido enseñan su especie ─────
  function pendientes(side) {
    var res = [];
    if (esRival(side)) {
      asignacionRival().pend.forEach(function (k) { res.push({ k: k, especie: rival.equipo[k].especie }); });
    } else if (esMio(side)) {
      var vistos = side.pokemon.map(function (p) { return p.ident; });
      mio.forEach(function (m, k) {
        var j = vistos.indexOf(m.ident);
        if (j >= 0) vistos[j] = null;
        else res.push({ k: k, especie: m.speciesForme });
      });
    }
    return res;
  }
  function reponerIconos(escena, side, $barra) {
    if (!batalla || escena.battle !== batalla || !side || !$barra || !$barra.find) return;
    var pend;
    try { pend = pendientes(side); } catch (e) { return; }
    if (!pend.length) return;
    $barra.find('span.picon[title="Not revealed"]').each(function (i) {
      var p = pend[i];
      if (!p) return;
      var $s = $(this);
      $s.removeAttr('title').attr({ 'class': 'picon has-tooltip', 'data-tooltip': 'ficha|' + side.n + '|' + p.k, 'aria-label': p.especie })
        .attr('style', raiz.Dex.getPokemonIcon(p.especie, !side.isFar));
    });
  }
  if (raiz.BattleScene) {
    var pr = raiz.BattleScene.prototype;
    var izq = pr.updateLeftSidebar, der = pr.updateRightSidebar;
    pr.updateLeftSidebar = function () { var r = izq.apply(this, arguments); if (this.battle.sides.length === 2) reponerIconos(this, this.battle.nearSide, this.$leftbar); return r; };
    pr.updateRightSidebar = function () { var r = der.apply(this, arguments); if (this.battle.sides.length === 2) reponerIconos(this, this.battle.farSide, this.$rightbar); return r; };
  }

  function repintar() {
    if (batalla && batalla.scene && batalla.scene.updateSidebars) batalla.scene.updateSidebars();
  }

  raiz.VisorFichas = Object.assign({}, Puro, {
    /** visor.js: cada vez que se crea un Battle nuevo. */
    conectar: function (b, miLado) {
      batalla = b; lado = miLado === 'p2' ? 'p2' : 'p1';
      construirMio();
    },
    fijarRival: function (m) {
      var n = nivelValido(m && m.nivel);
      if (!m || n === 'oculta' || !Array.isArray(m.equipo) || !m.equipo.length) rival = null;
      else {
        // Con «equipo» el visor se queda solo con especie, mote y nivel aunque llegue más.
        rival = {
          nivel: n, lado: m.lado === 'p1' ? 'p1' : m.lado === 'p2' ? 'p2' : (lado === 'p1' ? 'p2' : 'p1'),
          equipo: m.equipo.map(function (p) {
            var base = { especie: String(p.especie || ''), mote: p.mote || '', nivel: p.nivel | 0 || 100, brillante: !!p.brillante };
            return n === 'completa' ? Object.assign(base, { objeto: p.objeto || '', habilidad: p.habilidad || '', habilidadMega: p.habilidadMega || '', naturaleza: p.naturaleza || '', movimientos: p.movimientos || [], evs: p.evs || null, ivs: p.ivs || null }) : base;
          }),
        };
      }
      repintar();
    },
    fijarMiEquipo: function (lista) {
      mioCrudo = Array.isArray(lista) ? lista : null;
      construirMio();
      repintar();
    },
  });
})(typeof window !== 'undefined' ? window : null);
