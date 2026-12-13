// Sprites de megas de Leyendas Z-A que el CDN de Showdown (play.pokemonshowdown.com) aun no tiene
// (PokeLobby/api-pokemon#100). Solo las megas que hoy llevan los jugadores; los archivos estan en
// sprites-megas/ (96x96, reduccion exacta de los del Generation 9 Pack v3.3.6, creditos en CREDITOS-SPRITES.md).
// Se envuelve Dex.getSpriteData: si la especie y el lado estan en la tabla, la URL apunta a este mismo sitio;
// si no, no se toca nada (el resto de sprites sigue saliendo del CDN o de ps/sprites/ segun VISOR.recursos).
(function () {
  // id de sprite de Showdown -> lados que faltan en el CDN ('f' frente = rival, 'b' espalda = tuyo).
  var FALTAN = {
    'absol-megaz': 'b', 'baxcalibur-mega': 'b', 'garchomp-megaz': 'b', 'lucario-megaz': 'b',
    'eelektross-mega': 'fb', 'malamar-mega': 'fb', 'pyroar-mega': 'fb', 'raichu-megay': 'fb',
    'scolipede-mega': 'fb', 'staraptor-mega': 'fb',
  };
  window.VISOR_SPRITES_MEGAS = FALTAN;
  if (typeof Dex === 'undefined') return;
  var proto = Object.getPrototypeOf(Dex);
  var orig = proto.getSpriteData;
  if (typeof orig !== 'function') return;
  var base = location.href.replace(/[?#].*$/, '').replace(/[^/]*$/, '') + 'sprites-megas/';
  proto.getSpriteData = function (pokemon, isFront) {
    var d = orig.apply(this, arguments);
    try {
      var m = d && typeof d.url === 'string' && /\/sprites\/(gen5|gen5-back)\/([a-z0-9-]+)\.png$/.exec(d.url);
      if (m) {
        var lado = m[1] === 'gen5' ? 'f' : 'b';
        var f = FALTAN[m[2]];
        if (f && f.indexOf(lado) >= 0) d.url = base + m[1] + '/' + m[2] + '.png';
      }
    } catch (e) { /* ante la duda, el sprite normal */ }
    return d;
  };
})();
