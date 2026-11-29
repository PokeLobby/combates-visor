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

  var Puro = { id: id, statsReales: statsReales, mezclar: mezclar, asignar: asignar, nivelValido: nivelValido };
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
    o.ability = m.habilidad; o.baseAbility = m.habilidadBase;
    o.moves = [];
    var base = batalla.dex.species.get(f.especie).baseStats;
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
    o.teraType = mon.teraType; o.terastallized = mon.terastallized || '';
    o.__movs = (mon.moves || []).map(function (mv) { return batalla.dex.moves.get(mv).name; });
    return o;
  }
  function construirMio() {
    if (!batalla || !Array.isArray(mioCrudo)) { mio = []; return; }
    try { mio = mioCrudo.map(servidorPropio); } catch (e) { mio = []; }
    batalla.myPokemon = mio.length ? mio : null;
  }
  function propioDe(cl) {
    for (var i = 0; i < mio.length; i++) if (mio[i].ident === cl.ident) return mio[i];
    return null;
  }

  function bloqueMovs(tt, lista) {
    var buf = '<p class="tooltip-section">';
    lista.forEach(function (m) { buf += tt.getPPUseText([m.nombre, m.ppUsados || 0], false) + '<br />'; });
    return buf + '</p>';
  }

  var origFicha = BattleTooltips.prototype.showPokemonTooltip;
  /** La ficha del motor con lo nuestro: sin PS exactos del rival y con los movimientos y sus PP. */
  function componer(tt, cl, sv, activo, ilusion, ocultarPs) {
    var html = origFicha.call(tt, cl, sv, activo, ilusion);
    if (sv && ocultarPs) html = html.replace(' (' + sv.hp + '/' + sv.maxhp + ')', '');
    if (sv && sv.__movs) {
      // Los movimientos vistos en el combate mandan sobre los del equipo (PP gastados, movimientos prestados).
      var m = mezclar({ especie: '', movimientos: sv.__movs }, { movimientos: cl ? cl.moveTrack : [] }, 'completa');
      var bloque = bloqueMovs(tt, m.movimientos);
      html = html.indexOf('<p class="tooltip-section"></p>') >= 0 ? html.replace('<p class="tooltip-section"></p>', bloque) : html + bloque;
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

  // Sin estadísticas conocidas (Gen 1-2, o la petición no las trae): no se pinta la línea.
  var origStats = BattleTooltips.prototype.renderStats;
  BattleTooltips.prototype.renderStats = function (cl, sv) {
    if (sv && sv.__sinStats && !(cl && cl.volatiles && cl.volatiles.transform)) return '';
    return origStats.apply(this, arguments);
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
            return n === 'completa' ? Object.assign(base, { objeto: p.objeto || '', habilidad: p.habilidad || '', naturaleza: p.naturaleza || '', movimientos: p.movimientos || [], evs: p.evs || null, ivs: p.ivs || null }) : base;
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
