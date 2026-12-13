#!/usr/bin/env node
// Genera visor-megas-hab.js: la habilidad por omision de las megas de Z-A segun la arena (api-pokemon#100), para las que
// el dex del visor (ps/data/pokedex.js) tiene otra. Lista de megas: combates/src/datosHack.ts (MEGAS_ZA_HACK); habilidad:
// la del paquete pokemon-showdown que usa la arena (la misma que la arena anota en la peticion como habilidadMega).
//   node tools/generar-habilidades-megas.mjs <combates/src/datosHack.ts> <combates/node_modules/pokemon-showdown>
// Con --comprobar solo lista las diferencias y falla si visor-megas-hab.js no esta al dia.
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const raiz = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2).filter(a => !a.startsWith('--'));
const comprobar = process.argv.includes('--comprobar');
const [datos, showdown] = args;
if (!datos || !showdown) { console.error('uso: node tools/generar-habilidades-megas.mjs <datosHack.ts> <pokemon-showdown>'); process.exit(2); }
const id = s => String(s).toLowerCase().replace(/[^a-z0-9]/g, '');
const megas = [...fs.readFileSync(datos, 'utf8').matchAll(/"megaShowdown":\s*"([^"]+)"/g)].map(m => m[1]);
const { Dex } = createRequire(import.meta.url)(path.resolve(showdown, 'dist/sim/dex'));
const ctx = { exports: {} }; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(raiz, 'ps/data/pokedex.js'), 'utf8'), ctx);
const visor = ctx.exports.BattlePokedex;
const tabla = {}; const nombres = [];
for (const m of megas) {
  const s = Dex.species.get(m); if (!s.exists) continue;
  const a = s.abilities['0']; const v = visor[s.id];
  if (v && v.abilities && v.abilities['0'] !== a) { tabla[s.id] = a; nombres.push(`${s.name}: ${v.abilities['0']} -> ${a}`); }
}
const orden = Object.fromEntries(Object.entries(tabla).sort());
const fuente = `// GENERADO por tools/generar-habilidades-megas.mjs (no editar a mano). Habilidad por omision de las megas de Z-A segun la
// arena (api-pokemon#100) cuando el dex del visor (ps/data/pokedex.js, no se toca) dice otra. Se aplica al cargar.
(function () {
  var HAB = ${JSON.stringify(orden, null, 2).replace(/\n/g, '\n  ')};
  window.VISOR_HAB_MEGAS = HAB;
  var dex = window.BattlePokedex;
  if (!dex) return;
  Object.keys(HAB).forEach(function (k) { if (dex[k] && dex[k].abilities) dex[k].abilities = { '0': HAB[k] }; });
})();
`;
console.log(`${megas.length} megas de la tabla; difieren ${nombres.length}`); nombres.forEach(n => console.log('  ' + n));
const destino = path.join(raiz, 'visor-megas-hab.js');
if (comprobar) { if (!fs.existsSync(destino) || fs.readFileSync(destino, 'utf8') !== fuente) { console.error('visor-megas-hab.js desfasado'); process.exit(1); } }
else fs.writeFileSync(destino, fuente);
