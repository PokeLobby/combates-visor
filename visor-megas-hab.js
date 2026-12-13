// GENERADO por tools/generar-habilidades-megas.mjs (no editar a mano). Habilidad por omision de las megas de Z-A segun la
// arena (api-pokemon#100) cuando el dex del visor (ps/data/pokedex.js, no se toca) dice otra. Se aplica al cargar.
(function () {
  var HAB = {
    "absolmegaz": "Magic Bounce",
    "garchompmegaz": "Sand Force",
    "golisopodmega": "Emergency Exit",
    "lucariomegaz": "Adaptability"
  };
  window.VISOR_HAB_MEGAS = HAB;
  var dex = window.BattlePokedex;
  if (!dex) return;
  Object.keys(HAB).forEach(function (k) { if (dex[k] && dex[k].abilities) dex[k].abilities = { '0': HAB[k] }; });
})();
