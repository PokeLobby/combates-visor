#!/usr/bin/env node
// Pruebas de los nombres en español del registro y las fichas (visor-es.js) con el
// analizador REAL de Showdown (ps/js/battledata.js), sin navegador: node tools/pruebas-nombres.mjs
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
const raiz = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const leer = f => fs.readFileSync(path.join(raiz, f), 'utf8');

const ctx = { console, exports: {}, navigator: { userAgent: '' }, document: { createElement: () => ({}) }, location: { search: '', host: 'x', pathname: '/' } };
ctx.URLSearchParams = URLSearchParams;
ctx.window = ctx; ctx.self = ctx;
vm.createContext(ctx);
vm.runInContext(leer('visor-config.js'), ctx, { filename: 'visor-config.js' });
try { vm.runInContext(leer('ps/js/battledata.js'), ctx, { filename: 'battledata.js' }); }
catch (e) { console.log('(battledata.js no carga fuera del navegador: ' + e.message + ')'); }
assert.ok(ctx.BattleTextParser, 'el analizador de Showdown no se ha cargado');
vm.runInContext(leer('visor-es.js'), ctx, { filename: 'visor-es.js' });
const V = ctx.VisorIdioma;

let n = 0;
const ok = (nombre, fn) => { fn(); n++; console.log('ok  ' + nombre); };
const texto = (lineas) => {
  const p = new ctx.BattleTextParser('p1');
  return lineas.map(l => p.extractMessage(l)).join('');
};

V.aplicar('es');
V.fijarNombres({
  movimientos: { thunderbolt: 'Rayo', protect: 'Protección', hiddenpower: 'Poder Oculto', uturn: 'Ida y Vuelta', willowisp: 'Fuego Fatuo' },
  habilidades: { intimidate: 'Intimidación', roughskin: 'Piel Tosca' },
  objetos: { leftovers: 'Restos', choiceband: 'Cinta Elegida', charizarditex: 'Charizardita X' },
});

ok('nombreEs: por tipo, sin tabla y Hidden Power', () => {
  assert.equal(V.nombreEs('Thunderbolt', 'mov'), 'Rayo');
  assert.equal(V.nombreEs('Thunderbolt', 'hab'), 'Thunderbolt');
  assert.equal(V.nombreEs('U-turn'), 'Ida y Vuelta');
  assert.equal(V.nombreEs('Will-O-Wisp'), 'Fuego Fatuo');
  assert.equal(V.nombreEs('Hidden Power Fire'), 'Poder Oculto Fire');
  assert.equal(V.nombreEs('Splash'), 'Splash');
});

ok('registro: movimiento, habilidad, objeto y bloqueo', () => {
  const t = texto([
    '|move|p1a: Pikachu|Thunderbolt|p2a: Gyarados',
    '|-ability|p2a: Gyarados|Intimidate|boost',
    '|-enditem|p1a: Pikachu|Choice Band|[from] move: Knock Off|[of] p2a: Gyarados',
    '|-activate|p2a: Gyarados|move: Protect',
    '|cant|p1a: Pikachu|move: Taunt|Protect',
  ]);
  assert.match(t, /\*\*Rayo\*\*/, t);
  assert.match(t, /Intimidación/, t);
  assert.match(t, /Cinta Elegida/, t);
  assert.match(t, /Protección/, t);
  assert.doesNotMatch(t, /Thunderbolt|Intimidate|Choice Band/, t);
});

ok('registro: [from] de objeto y habilidad, y megapiedra', () => {
  const t = texto([
    '|-heal|p1a: Pikachu|90/100|[from] item: Leftovers',
    '|-damage|p1a: Pikachu|80/100|[from] ability: Rough Skin|[of] p2a: Gyarados',
    '|-mega|p1a: Charizard|Charizard|Charizardite X',
  ]);
  assert.match(t, /Restos/, t);
  assert.match(t, /Piel Tosca/, t);
  assert.match(t, /Charizardita X/, t);
});

ok('en inglés no se toca nada', () => {
  V.aplicar('en');
  const t = texto(['|move|p1a: Pikachu|Thunderbolt|p2a: Gyarados']);
  assert.match(t, /Thunderbolt/, t);
  V.aplicar('es');
});

ok('fichas: objeto, habilidad y viñetas de movimientos', () => {
  const h = V.fichaNombres('<p><small>Ability:</small> Intimidate (base: Rough Skin)</p><p><small>Item:</small> Leftovers (was knocked off)</p><p class="tooltip-section">&#8226; Thunderbolt <small>(8/15)</small><br />&#8226; U-turn<br />&#8226; Splash  <small>(revealed)</small><br /></p>');
  assert.match(h, /Ability:<\/small> Intimidación \(base: Piel Tosca\)/, h);
  assert.match(h, /Item:<\/small> Restos \(was knocked off\)/, h);
  assert.match(h, /&#8226; Rayo <small>\(8\/15\)<\/small>/, h);
  assert.match(h, /&#8226; Ida y Vuelta<br \/>/, h);
  assert.match(h, /&#8226; Splash  <small>\(revealed\)/, h);
});

ok('fijarNombres descarta basura (HTML, claves raras)', () => {
  V.fijarNombres({ movimientos: { 'ab c': 'x', ok1: '<b>hola</b>', ok2: 'Bien' } });
  assert.equal(V.nombreEs('ok1', 'mov'), 'ok1');
  assert.equal(V.nombreEs('ok2', 'mov'), 'Bien');
  assert.equal(V.nombreEs('toString', 'mov'), 'toString');
});

ok('Comandar: el aviso nombra al anfitrión (no queda «[SOURCE]») y sale en español', () => {
  const t = texto(['|-activate|p1a: Pikachu|ability: Commander|[of] p1b: Snorlax']);
  assert.match(t, /Pikachu se ha metido en Snorlax/, t);
  assert.doesNotMatch(t, /SOURCE|TARGET/, t);
});

ok('descripciones de habilidad: solo texto sin HTML, por id', () => {
  V.fijarNombres({ descripciones: { habilidades: { intimidate: 'Baja el Ataque rival.', malo: '<b>x</b>', 'a b': 'x' } } });
  assert.equal(V.descripcionHabilidad('Intimidate'), 'Baja el Ataque rival.');
  assert.equal(V.descripcionHabilidad('malo'), '');
  assert.equal(V.descripcionHabilidad('Pressure'), '');
  V.fijarNombres({});
  assert.equal(V.descripcionHabilidad('Intimidate'), '');
});

ok('ficha: la habilidad de la Mega se traduce como la normal', () => {
  V.fijarNombres({ habilidades: { toughclaws: 'Garras Duras' } });
  const h = V.fichaNombres('<small class="ficha-mega">Mega ability (Mega-Tyranitar):</small> <strong>Tough Claws</strong><span class="ficha-desc">x</span>');
  assert.match(h, /Mega-Tyranitar\):<\/small> <strong>Garras Duras<\/strong><span/, h);
});

console.log(n + ' pruebas');
