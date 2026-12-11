/* Puente entre la web de PokeLobby (ventana padre, otro origen) y el motor de
 * combate de Showdown. El visor solo PINTA: no conoce el WebSocket, ni el pase,
 * ni las órdenes. La web le manda líneas del protocolo y él las anima.
 *
 * Padre -> visor (postMessage, objeto con campo t):
 *   {t:'iniciar', lado:'p1'|'p2', registro?:bool, oscuro?:bool, velocidad?:'normal'|'rapida'|'instantanea',
 *                 idioma?:'es'|'en', tema?:{fondo,campo,panel,texto,tenue,linea,linea2,acento,fuente,fuenteTitulos},
 *                 avatares?:{p1?:string, p2?:string}, altoRegistro?:int, escalaMax?:number, sesion?:int,
 *                 disposicion?:'abajo'|'lado', anchoCampo?:0.4-1}   // 'lado' (con registro): el campo ocupa `anchoCampo` del
 *                                        // ancho y el registro va a su derecha a la altura del campo; sin él, como siempre
 *   {t:'maquetacion', registro?:bool, disposicion?:'abajo'|'lado'|'encima', anchoCampo?:0.4-1, escalaMax?:1-4, escalaRegistro?:bool}   // cambia solo la maquetación (tamaño,
 *                                        // registro a un lado o debajo, pantalla completa) SIN reiniciar el combate: el fondo, las
 *                                        // animaciones y el sonido no se repiten. Con 'iniciar' se vuelve a crear el combate.
 *   {t:'lineas', lineas:string[]}        // en vivo: se añaden a la cola y se animan
 *   {t:'repeticion', lineas:string[]}    // combate entero, empieza a reproducir
 *   {t:'control', accion:'pausa'|'seguir'|'turno', n?:int}
 *   {t:'sonido', activo:bool, volumen?:0-100, musica?:bool}   // gritos (y música) del motor; sin VISOR.audio no suena nada
 *   {t:'nombres', movimientos?:{id:es}, habilidades?:{id:es}, objetos?:{id:es}, descripciones?:{habilidades:{id:texto}}}
 *                                        // nombres en español (id de Showdown -> nombre) que se pintan en el registro, el
 *                                        // bocadillo de habilidad y las fichas, y descripción breve de cada habilidad para la
 *                                        // ficha (las que la arena cambia llevan su propio texto, ver visor-fichas.js);
 *                                        // mandarlo antes de 'iniciar' (visor-es.js)
 *   {t:'rival', nivel:'oculta'|'equipo'|'completa', lado?:'p1'|'p2', equipo?:[{especie, mote?, nivel, objeto?, habilidad?,
 *                 naturaleza?, movimientos?, evs?, ivs?}]}   // fichas del rival (api-pokemon#79); sin equipo o 'oculta' = como siempre
 *   {t:'miEquipo', pokemon:[...]}        // side.pokemon de la petición de Showdown (con habilidadMega si la arena la anota): fichas completas de tu equipo
 *                                        // (ver visor-fichas.js; ambos se recuerdan al reiniciar el combate con 'iniciar')
 * Visor -> padre:
 *   {t:'listo', cargaMs, recursos, audio:bool, capacidades:['reproducido','sonido','nombres']}  // motor cargado;
 *                                         // audio = hay URL base de audio (si no, la web puede esconder el botón de sonido)
 *   {t:'estado', estado, turno, alDia}    // alDia = ya ha pintado todo lo recibido
 *   {t:'reproducido', lineas, turno, sesion}  // ha terminado de animar las `lineas` primeras
 *                                         // recibidas desde el último iniciar (de esa `sesion`)
 *   {t:'alto', px}                        // para ajustar la altura del iframe
 *   {t:'ficha', abierta:bool}             // una ficha emergente (tooltip) se ha abierto o cerrado dentro del visor; la
 *                                         // web puede apartar sus capas sobre el campo mientras esté abierta (ui-web#35)
 */
(function () {
  'use strict';
  var padre = null;            // origen del padre aceptado
  var battle = null;
  var q = new URLSearchParams(location.search);
  var idiomaUrl = q.get('lang') === 'en' ? 'en' : 'es';

  // Efectos (fx/) siempre desde este sitio: son MIT y pesan poco.
  // Dex.fxPrefix se fija en visor-pre.js (antes de graphics.js).
  BattleSound.setMute(true);

  // ─── Sonido ──────────────────────────────────────────────────────────
  // El motor pide 'audio/cries/<especie>.mp3' (gritos) y 'audio/<pista>.mp3'
  // (música) a play.pokemonshowdown.com. Aquí se cambia por la URL base de
  // VISOR.audio (visor-config.js, una carpeta nuestra: R2). Sin ella no se
  // pide nada y el visor sigue en silencio. Solo en local (localhost) vale
  // ?audio=ps (servidor de Showdown, para probar) o ?audio=<URL>.
  var audioBase = (function () {
    var v = VISOR.audio || '';
    var p = q.get('audio');
    if (p && /^(localhost|127\.0\.0\.1)$/.test(location.hostname)) v = p === 'ps' ? 'https://play.pokemonshowdown.com/audio/' : p;
    if (!/^https?:\/\//.test(v)) return '';
    return v.replace(/\/*$/, '/');
  })();
  var sonido = { activo: false, volumen: 50, musica: false };
  BattleSound.getSound = function (url) {
    if (!audioBase || !window.HTMLAudioElement) return undefined;
    if (this.soundCache[url]) return this.soundCache[url];
    try {
      var el = document.createElement('audio');
      el.preload = 'auto';
      el.src = audioBase + String(url).replace(/^audio\//, '');
      el.volume = this.effectVolume / 100;
      // Sin gesto previo el navegador puede rechazar play() (o el archivo no existe): sin ruido en consola.
      var play = el.play;
      el.play = function () { var r = play.apply(this, arguments); if (r && r.catch) r.catch(function () {}); return r; };
      this.soundCache[url] = el;
      return el;
    } catch (e) { return undefined; }
  };
  function aplicarSonido() {
    BattleSound.setEffectVolume(sonido.volumen);
    BattleSound.setBgmVolume(sonido.musica ? sonido.volumen : 0);
    BattleSound.setMute(!sonido.activo || !audioBase);
    if (battle && battle.scene && battle.scene.updateBgm) battle.scene.updateBgm();
  }

  // ─── Fichas abiertas: se avisa al padre (el tooltip se pinta aquí dentro, una capa de la web no puede ponerse debajo) ───
  var fichaAbierta = false, fichaPendiente = false, fichaTimer = null, fichasVigiladas = false;
  function avisarFicha(a) {
    fichaPendiente = !!a;
    if (fichaTimer) return;
    // Un tick: el motor cierra y vuelve a abrir al cambiar de ficha, no se avisa del parpadeo intermedio.
    fichaTimer = setTimeout(function () {
      fichaTimer = null;
      if (fichaPendiente !== fichaAbierta) { fichaAbierta = fichaPendiente; enviar({ t: 'ficha', abierta: fichaAbierta }); }
    }, 0);
  }
  function vigilarFichas() {
    if (fichasVigiladas || typeof BattleTooltips === 'undefined') return;
    fichasVigiladas = true;
    var cerrar = BattleTooltips.hideTooltip;
    BattleTooltips.hideTooltip = function () { var r = cerrar.apply(this, arguments); avisarFicha(!!BattleTooltips.elem); return r; };
    var poner = BattleTooltips.prototype.placeTooltip;
    BattleTooltips.prototype.placeTooltip = function () { var r = poner.apply(this, arguments); avisarFicha(!!BattleTooltips.elem); return r; };
  }

  function enviar(msg) {
    if (padre && window.parent !== window) window.parent.postMessage(msg, padre);
  }
  // Líneas recibidas desde el último iniciar (en directo y en repetición).
  // Al llegar al final de la cola, todas están ya animadas: se avisa con
  // `reproducido` para que la web enseñe la petición nueva justo entonces y no
  // mientras el turno todavía se está viendo.
  var recibidas = 0;
  var sesion = 0;
  function estado(e) {
    if (!battle) return;
    enviar({ t: 'estado', estado: e, turno: battle.turn, alDia: battle.atQueueEnd, fin: battle.ended });
    if (e === 'atqueueend') enviar({ t: 'reproducido', lineas: recibidas, turno: battle.turn, sesion: sesion });
  }
  function velocidad(v) {
    if (!battle) return;
    var tabla = { normal: [300, 1], rapida: [50, 1], instantanea: [1, 1] };
    var x = tabla[v] || tabla.normal;
    battle.messageFadeTime = x[0];
    battle.messageShownTime = x[1];
    battle.scene.updateAcceleration();
  }

  // ─── Tema: variables CSS de visor.css ────────────────────────────────
  var CLAVES_TEMA = {
    fondo: '--v-fondo', campo: '--v-campo', panel: '--v-panel', texto: '--v-texto', tenue: '--v-tenue',
    linea: '--v-linea', linea2: '--v-linea2', acento: '--v-acento', fuente: '--v-fuente', fuenteTitulos: '--v-fuente-titulos',
  };
  function tema(t) {
    var st = document.documentElement.style;
    Object.keys(CLAVES_TEMA).forEach(function (k) {
      var v = t && t[k];
      // Solo cadenas cortas sin llaves ni punto y coma (setProperty ya no deja
      // salir de la propiedad, esto es por si acaso).
      if (typeof v === 'string' && v.length < 120 && !/[{};<>]/.test(v)) st.setProperty(CLAVES_TEMA[k], v);
      else st.removeProperty(CLAVES_TEMA[k]);
    });
  }

  // ─── Retratos de entrenador ──────────────────────────────────────────
  // Se aceptan nombres de sprite de Showdown ('red', 'cynthia-gen4') o su URL
  // (https://play.pokemonshowdown.com/sprites/trainers/<nombre>.png). Otra
  // imagen cualquiera no: el motor solo pinta sprites de su carpeta de
  // entrenadores. Sin retrato válido, uno fijo por nombre (no cambia al reconectar).
  var POR_DEFECTO = ['lucas', 'dawn', 'ethan', 'lyra', 'hilbert', 'hilda', 'calem', 'serena'];
  var avatares = {};
  function nombreSprite(a) {
    if (typeof a !== 'string' || !a) return '';
    var m = /pokemonshowdown\.com\/sprites\/trainers\/([a-z0-9-]+)\.(?:png|gif)(?:\?.*)?$/i.exec(a);
    if (m) return m[1].toLowerCase();
    return /^[a-z0-9-]{1,40}$/i.test(a) ? a.toLowerCase() : '';
  }
  function porDefecto(nombre, otro) {
    var h = 0;
    for (var i = 0; i < (nombre || '').length; i++) h = (h * 31 + nombre.charCodeAt(i)) >>> 0;
    var s = POR_DEFECTO[h % POR_DEFECTO.length];
    return s === otro ? POR_DEFECTO[(h + 1) % POR_DEFECTO.length] : s;
  }
  function parchearLados(b) {
    var proto = Object.getPrototypeOf(b.p1);
    if (proto.__visor) return;
    proto.__visor = true;
    var setName = proto.setName;
    proto.setName = function (name, avatar) {
      setName.call(this, name, avatar);
      var propio = avatares[this.sideid];
      if (propio) this.setAvatar(propio);
      else if (!avatar) this.setAvatar(porDefecto(this.name, this.foe && this.foe.avatar));
    };
  }

  // ─── Tamaño: el campo ocupa el ancho del iframe ──────────────────────
  var escalaMax = 2;
  // Disposición «lado» (ui-web#35): el campo ocupa `anchoCampo` del ancho del iframe y el registro va a su derecha, a la
  // altura del campo (no añade alto). Sin ella (o sin registro) todo va como siempre.
  // «encima» (pantalla completa): el registro, si está activo, es un panel sobre el campo.
  var lado = false, encima = false, anchoCampo = 1, escalaRegistro = false;
  function escalar() {
    if (!battle) return;
    var total = document.documentElement.clientWidth || 640;
    var ancho = lado ? Math.floor(total * anchoCampo) : total;
    var s = Math.min(ancho / 640, escalaMax);
    var $f = battle.scene.$frame;
    if (!$f) return;
    $f.css({
      transform: Math.abs(s - 1) < 0.005 ? 'none' : 'scale(' + s + ')',
      'transform-origin': 'top left',
      'margin-bottom': (360 * s - 360) + 'px',
      'margin-left': Math.max(0, (ancho - 640 * s) / 2) + 'px',
    });
    var st = document.documentElement.style;
    if (lado || encima) { st.setProperty('--v-ancho-campo', ancho + 'px'); st.setProperty('--v-alto-campo', Math.round(360 * s) + 'px'); }
    else { st.removeProperty('--v-ancho-campo'); st.removeProperty('--v-alto-campo'); }
    // Con escalaRegistro (pantalla completa) el texto del registro crece con el campo, para que se lea cómodo.
    if (lado && escalaRegistro) st.setProperty('--v-escala-registro', String(Math.max(1, Math.round(s * 85) / 100)));
    else st.removeProperty('--v-escala-registro');
    $('.visor').toggleClass('ampliado', s > 1.1);
    alto();
  }
  var ultimoAlto = 0;
  function alto() {
    var px = Math.ceil(document.body.getBoundingClientRect().height);
    if (px && px !== ultimoAlto) { ultimoAlto = px; enviar({ t: 'alto', px: px }); }
  }
  window.addEventListener('resize', escalar);

  // «Turn N» del campo está escrito a mano en el
  // motor (no sale de BattleText): se traduce sobre el DOM (visor-es.js).
  var vigiaTurno = new MutationObserver(function (cambios) {
    if (VisorIdioma.actual !== 'es') return;
    cambios.forEach(function (c) {
      for (var i = 0; i < c.addedNodes.length; i++) VisorIdioma.traducirNodo(c.addedNodes[i]);
    });
  });

  // Maquetación (registro debajo o a un lado, ancho del campo): solo clases y escala, no toca el combate.
  function maquetar(m, sinEscalar) {
    lado = m.disposicion === 'lado' && !!m.registro;
    encima = m.disposicion === 'encima' && !!m.registro;
    escalaRegistro = !!m.escalaRegistro;
    if (m.escalaMax) escalaMax = Math.max(1, Math.min(4, Number(m.escalaMax) || 2));
    anchoCampo = Math.max(0.4, Math.min(1, Number(m.anchoCampo) || 0.66));
    $(document.body).toggleClass('con-registro', !!m.registro);
    $(document.body).toggleClass('registro-lado', lado);
    $(document.body).toggleClass('registro-encima', encima);
    if (!sinEscalar) escalar();
  }

  function nuevo(opciones, log) {
    if (battle) { battle.destroy ? battle.destroy() : null; }
    vigilarFichas();
    if (fichaAbierta) avisarFicha(false);
    $('.battle').empty(); $('.battle-log').empty();
    VisorIdioma.aplicar(opciones.idioma === 'en' || opciones.idioma === 'es' ? opciones.idioma : idiomaUrl);
    avatares = {
      p1: nombreSprite(opciones.avatares && opciones.avatares.p1),
      p2: nombreSprite(opciones.avatares && opciones.avatares.p2),
    };
    escalaMax = Math.max(1, Math.min(4, Number(opciones.escalaMax) || 2));
    tema(opciones.tema);
    var ar = opciones.altoRegistro | 0;
    if (ar >= 80 && ar <= 800) document.documentElement.style.setProperty('--v-alto-registro', ar + 'px');
    else document.documentElement.style.removeProperty('--v-alto-registro');
    battle = new Battle({
      $frame: $('.battle'), $logFrame: $('.battle-log'),
      id: 'pokelobby', log: log || [], paused: true, autoresize: true,
      isReplay: !!log,
    });
    // El escalado del motor solo reduce (< 640 px); se cambia por el nuestro.
    window.removeEventListener('resize', battle.onResize);
    parchearLados(battle);
    VisorFichas.conectar(battle, opciones.lado);
    battle.subscribe(estado);
    if (opciones.lado === 'p2') battle.setViewpoint('p2');
    maquetar(opciones, true);
    $(document.body).toggleClass('dark', !!opciones.oscuro);
    velocidad(opciones.velocidad);
    aplicarSonido();   // el motor silencia cada combate nuevo: se vuelve a lo que pidió la web
    vigiaTurno.disconnect();
    vigiaTurno.observe($('.battle')[0], { childList: true, subtree: true });
    vigiaTurno.observe($('.battle-log')[0], { childList: true, subtree: true });
    escalar();
    return battle;
  }

  var opciones = {};
  window.addEventListener('message', function (ev) {
    if (VISOR.padres.indexOf(ev.origin) < 0 || ev.source !== window.parent) return;
    padre = ev.origin;
    var m = ev.data || {};
    switch (m.t) {
    case 'iniciar':
      opciones = m; ultimoAlto = 0; recibidas = 0; sesion = m.sesion | 0; nuevo(m);
      break;
    case 'maquetacion':
      opciones = Object.assign({}, opciones, { registro: m.registro, disposicion: m.disposicion, anchoCampo: m.anchoCampo, escalaMax: m.escalaMax || opciones.escalaMax, escalaRegistro: m.escalaRegistro });
      maquetar(opciones);
      break;
    case 'lineas':
      if (!Array.isArray(m.lineas)) break;
      if (!battle) { nuevo(opciones); recibidas = 0; }
      var alFinal = battle.atQueueEnd;
      recibidas += m.lineas.length;
      // Todas a la cola de golpe y luego un solo add(): línea a línea, el motor
      // llegaría al final de la cola tras cada una que no anima (`|`, `|t:|`)
      // y avisaría `atqueueend` antes de tiempo.
      for (var i = 0; i < m.lineas.length - 1; i++) battle.stepQueue.push(m.lineas[i]);
      if (m.lineas.length) battle.add(m.lineas[m.lineas.length - 1]);
      if (battle.paused) battle.play();
      // El motor no avisa al salir del final de la cola: se dice aquí que ya
      // no está al día (si no, la web vería el `alDia` del turno anterior).
      if (alFinal && !battle.atQueueEnd) estado('cola');
      break;
    case 'repeticion':
      if (!Array.isArray(m.lineas)) break;
      recibidas = m.lineas.length;
      nuevo(opciones, m.lineas.slice());
      battle.play();
      break;
    case 'control':
      if (!battle) break;
      if (m.accion === 'pausa') battle.pause();
      else if (m.accion === 'seguir') battle.play();
      else if (m.accion === 'turno') battle.seekTurn(m.n | 0);
      break;
    case 'rival':
      VisorFichas.fijarRival(m); break;
    case 'miEquipo':
      VisorFichas.fijarMiEquipo(m.pokemon); break;
    case 'velocidad':
      velocidad(m.v); break;
    case 'sonido':
      sonido.activo = !!m.activo;
      if (typeof m.volumen === 'number' && isFinite(m.volumen)) sonido.volumen = Math.max(0, Math.min(100, m.volumen));
      if (typeof m.musica === 'boolean') sonido.musica = m.musica;
      aplicarSonido();
      break;
    case 'nombres':
      VisorIdioma.fijarNombres(m); break;
    }
  });

  // Si cambia el alto por otra cosa (fuentes que llegan tarde, registro), se avisa.
  if (window.ResizeObserver) new ResizeObserver(alto).observe(document.body);

  // Anuncia que está listo a cualquier origen permitido (aún no sabemos cuál es).
  var carga = Math.round(performance.now() - (window.__t0 || 0));
  if (window.parent !== window) {
    VISOR.padres.forEach(function (o) {
      try { window.parent.postMessage({ t: 'listo', cargaMs: carga, recursos: VISOR.recursos, audio: !!audioBase, capacidades: ['reproducido', 'sonido', 'nombres', 'ficha', 'maquetacion'] }, o); } catch (e) {}
    });
  }
  window.__visor = { get battle() { return battle; }, cargaMs: carga };
})();
