#!/usr/bin/env node
// Pruebas de la parte pura de visor-fichas.js (sin navegador): node tools/pruebas-fichas.mjs
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
const { mezclar, statsReales, asignar, emparejarPropio, descripcionParcheada, estadoPorLog, intercambioTactico, extrasEstadisticas, PARCHEADAS } = createRequire(import.meta.url)('../visor-fichas.js');

const zard = {
  especie: 'Charizard', mote: 'Fuego', nivel: 50, objeto: 'Life Orb', habilidad: 'Blaze',
  movimientos: ['Flare Blitz', 'Dragon Claw', 'Earthquake', 'Dragon Dance'], evs: [0, 0, 0, 0, 0, 0], ivs: [31, 31, 31, 31, 31, 31],
};
let n = 0;
const ok = (nombre, fn) => { fn(); n++; console.log('ok  ' + nombre); };

ok('completa, sin revelar: todo del equipo congelado, sin PP gastados', () => {
  const m = mezclar(zard, {}, 'completa');
  assert.equal(m.objeto, 'Life Orb');
  assert.equal(m.habilidad, 'Blaze');
  assert.deepEqual(m.movimientos.map(x => x.nombre), zard.movimientos);
  assert.ok(m.movimientos.every(x => x.ppUsados === 0 && !x.visto));
  assert.equal(m.nivel, 50);
});

ok('el objeto «(exists)» del motor no es un nombre: cae al del equipo congelado o a nada', () => {
  assert.equal(mezclar(zard, { objeto: '(exists)' }, 'completa').objeto, 'Life Orb');
  assert.equal(mezclar({ ...zard, objeto: null }, { objeto: '(exists)' }, 'completa').objeto, '');
});

ok('completa: PP gastados y movimientos vistos los marca el combate', () => {
  const m = mezclar(zard, { movimientos: [['Flare Blitz', 3], ['Dragon Dance', 1]] }, 'completa');
  assert.equal(m.movimientos[0].ppUsados, 3);
  assert.ok(m.movimientos[0].visto);
  assert.equal(m.movimientos[1].ppUsados, 0);
  assert.equal(m.movimientos[3].ppUsados, 1);
  assert.equal(m.movimientos.length, 4);
});

ok('completa: un movimiento que no está en el equipo (Mimic, Transform) se añade', () => {
  const m = mezclar(zard, { movimientos: [['Flare Blitz', 1], ['*Surf', 2]] }, 'completa');
  assert.equal(m.movimientos.length, 5);
  assert.deepEqual(m.movimientos[4], { nombre: '*Surf', ppUsados: 2, visto: true });
});

ok('completa: Hidden Power coincide aunque el tipo difiera', () => {
  const f = { ...zard, movimientos: ['Hidden Power Ice'] };
  const m = mezclar(f, { movimientos: [['Hidden Power', 1]] }, 'completa');
  assert.equal(m.movimientos.length, 1);
  assert.equal(m.movimientos[0].ppUsados, 1);
});

ok('objeto perdido (Knock Off, consumido): no se vuelve a enseñar el congelado', () => {
  const m = mezclar(zard, { objeto: '', perdido: true }, 'completa');
  assert.equal(m.objeto, '');
  assert.ok(m.objetoPerdido);
});

ok('objeto cambiado (Trick): manda el del combate', () => {
  const m = mezclar(zard, { objeto: 'Choice Scarf' }, 'completa');
  assert.equal(m.objeto, 'Choice Scarf');
});

ok('habilidad cambiada: manda la del combate y se conserva la original', () => {
  const m = mezclar(zard, { habilidad: 'Simple', habilidadBase: 'Blaze' }, 'completa');
  assert.equal(m.habilidad, 'Simple');
  assert.equal(m.habilidadBase, 'Blaze');
});

ok('nivel equipo, sin revelar: solo especie, mote y nivel', () => {
  const m = mezclar(zard, {}, 'equipo');
  assert.equal(m.especie, 'Charizard');
  assert.equal(m.nivel, 50);
  assert.equal(m.objeto, '');
  assert.equal(m.habilidad, '');
  assert.deepEqual(m.movimientos, []);
});

ok('nivel equipo: solo lo que el combate ha revelado', () => {
  const m = mezclar(zard, { habilidad: 'Blaze', objeto: 'Leftovers', movimientos: [['Dragon Claw', 2]] }, 'equipo');
  assert.equal(m.habilidad, 'Blaze');
  assert.equal(m.objeto, 'Leftovers');
  assert.deepEqual(m.movimientos, [{ nombre: 'Dragon Claw', ppUsados: 2, visto: true }]);
});

ok('nivel oculta sin datos: nada del congelado', () => {
  const m = mezclar(zard, {}, 'oculta');
  assert.equal(m.especie, '');
  assert.equal(m.objeto, '');
  assert.deepEqual(m.movimientos, []);
  const sin = mezclar(null, {}, 'completa');
  assert.equal(sin.especie, '');
  assert.deepEqual(sin.movimientos, []);
});

ok('estadísticas: fórmula Gen 3+ con naturaleza y Shedinja', () => {
  const base = { hp: 78, atk: 84, def: 78, spa: 109, spd: 85, spe: 100 };
  const s = statsReales(base, 50, [0, 0, 0, 0, 0, 0], [31, 31, 31, 31, 31, 31], { plus: 'spa', minus: 'atk' });
  assert.deepEqual(s, { hp: 153, atk: Math.floor((Math.floor((168 + 31) * 50 / 100) + 5) * 0.9), def: 98, spa: Math.floor((Math.floor((218 + 31) * 50 / 100) + 5) * 1.1), spd: 105, spe: 120 });
  assert.equal(s.hp, 153);
  assert.equal(statsReales({ ...base, hp: 1 }, 50, [0, 0, 0, 0, 0, 0], [31, 31, 31, 31, 31, 31], null).hp, 1);
  assert.equal(statsReales(base, 50, null, null, null), null);
});

ok('asignar: revelados y pendientes, con repetidos y formas', () => {
  const eq = [{ especie: 'Charizard', nivel: 50 }, { especie: 'Toxapex', nivel: 50 }, { especie: 'Charizard', nivel: 60 }];
  const baseDe = e => e.toLowerCase();
  const r = asignar(eq, [{ base: 'charizard', nivel: 60 }, { base: 'charizard', nivel: 50 }], baseDe);
  assert.deepEqual(r.por, [2, 0]);
  assert.deepEqual(r.pend, [1]);
  assert.deepEqual(asignar(eq, [{ base: 'pikachu', nivel: 50 }], baseDe).por, [-1]);
});

ok('emparejarPropio: los que no han salido (vista previa, sin ident) se casan por especie y nivel', () => {
  const propios = [
    { ident: 'p1: Tyranitar', details: 'Tyranitar, L50, F' },
    { ident: 'p1: Snorlax', details: 'Snorlax, L50, M' },
    { ident: 'p1: Gengar', details: 'Gengar, L50, F' },
  ];
  // Solo ha salido Tyranitar; el motor crea los demás desde |poke| sin ident (y sin género si lo oculta).
  const clientes = [
    { ident: 'p1: Tyranitar', details: 'Tyranitar, L50, F' },
    { ident: '', details: 'Snorlax, L50' },
    { ident: '', details: 'Gengar, L50, F' },
  ];
  assert.deepEqual(emparejarPropio(clientes, propios), [0, 1, 2]);
  // Orden distinto en la petición (tras cambiar de lugar) y megaevolucionado: el ident manda.
  const mega = [{ ident: 'p1: Tyranitar', details: 'Tyranitar-Mega, L50, F' }, { ident: '', details: 'Gengar, L50, F' }, { ident: '', details: 'Snorlax, L50, M' }];
  assert.deepEqual(emparejarPropio(mega, [propios[2], propios[0], propios[1]]), [1, 0, 2]);
});

ok('emparejarPropio: dos de la misma especie y nivel se reparten por orden; sin pareja = -1', () => {
  const dos = [{ ident: 'p1: Blissey', details: 'Blissey, L50, F' }, { ident: 'p1: Blissey', details: 'Blissey, L50, F' }];
  assert.deepEqual(emparejarPropio([{ ident: '', details: 'Blissey, L50, F' }, { ident: '', details: 'Blissey, L50, F' }, { ident: '', details: 'Blissey, L50, F' }], dos), [0, 1, -1]);
  assert.deepEqual(emparejarPropio([{ ident: '', details: 'Mew, L50' }], dos), [-1]);
});

ok('descripcionParcheada: lo que hace la arena, salvo en la especie que conserva el original', () => {
  assert.match(descripcionParcheada('Disguise', 'Snorlax', 'es'), /1\/8 de sus PS/);
  assert.match(descripcionParcheada('disguise', 'Mimikyu', 'en'), /1\/8 of its max HP/);
  assert.equal(descripcionParcheada('Battle Bond', 'Greninja-Bond', 'es'), '');
  assert.match(descripcionParcheada('Battle Bond', 'Greninja', 'es'), /Ataque/);
  assert.equal(descripcionParcheada('Gulp Missile', 'Cramorant-Gulping', 'es'), '');
  assert.equal(descripcionParcheada('Stance Change', 'Aegislash-Blade', 'es'), '');
  assert.equal(descripcionParcheada('Intimidate', 'Gyarados', 'es'), '');
  assert.match(descripcionParcheada('Embody Aspect (Teal)', 'Ogerpon', 'es'), /\+1/);
});

ok('PARCHEADAS: las 17 ids de formatos.ts (14 habilidades) tienen texto en los dos idiomas', () => {
  const ids = ['disguise', 'iceface', 'battlebond', 'gulpmissile', 'stancechange', 'hungerswitch', 'terashift', 'teraformzero', 'shieldsdown', 'powerconstruct', 'schooling', 'zerotohero', 'commander', 'embodyaspectteal', 'embodyaspecthearthflame', 'embodyaspectwellspring', 'embodyaspectcornerstone'];
  assert.deepEqual(Object.keys(PARCHEADAS).sort(), ids.sort());
  for (const k of ids) assert.ok(PARCHEADAS[k].es.length > 20 && PARCHEADAS[k].en.length > 20, k);
});

// ─── Estadísticas efectivas (api#104) ───
ok('Banco: «-activate» lo forma, «-end» lo deshace y al entrar se reinicia', () => {
  const l = ['|switch|p1a: Snorlax|Snorlax, L50|100/100', '|-activate|p1a: Snorlax|ability: Schooling'];
  assert.equal(estadoPorLog(l)['p1: Snorlax'].banco, true);
  assert.equal(estadoPorLog([...l, '|-end|p1a: Snorlax|ability: Schooling'])['p1: Snorlax'].banco, false);
  assert.equal(estadoPorLog([...l, '|switch|p1a: Blissey|Blissey|100/100', '|switch|p1a: Snorlax|Snorlax, L50|50/100'])['p1: Snorlax'].banco, false);
});

ok('Heroísmo: solo si se retira sin debilitarse (también con arrastre)', () => {
  const ent = ['|switch|p2a: Snorlax|Snorlax, L50|100/100'];
  assert.equal(estadoPorLog(ent)['p2: Snorlax'].heroe, false);
  assert.equal(estadoPorLog([...ent, '|switch|p2a: Blissey|Blissey|100/100'])['p2: Snorlax'].heroe, true);
  assert.equal(estadoPorLog([...ent, '|drag|p2a: Blissey|Blissey|100/100'])['p2: Snorlax'].heroe, true);
  assert.equal(estadoPorLog([...ent, '|faint|p2a: Snorlax', '|switch|p2a: Blissey|Blissey|100/100'])['p2: Snorlax'].heroe, false);
  assert.equal(estadoPorLog([...ent, '|switch|p2a: Blissey|Blissey|100/100', '|switch|p2a: Snorlax|Snorlax, L50|100/100'])['p2: Snorlax'].heroe, true);
});

ok('Cambio Táctico: cada aviso alterna filo/escudo y al entrar vuelve a escudo', () => {
  const a = '|-activate|p1a: Snorlax|ability: Stance Change';
  const ent = '|switch|p1a: Snorlax|Snorlax, L50|100/100';
  assert.equal(estadoPorLog([ent])['p1: Snorlax'].filo, false);
  assert.equal(estadoPorLog([ent, a])['p1: Snorlax'].filo, true);
  assert.equal(estadoPorLog([ent, a, a])['p1: Snorlax'].filo, false);
  assert.equal(estadoPorLog([ent, a, '|switch|p1a: Blissey|Blissey|100/100', ent])['p1: Snorlax'].filo, false);
});

const snor = { hp: 235, atk: 130, def: 85, spa: 85, spd: 130, spe: 50 };
ok('Cambio Táctico: escudo y filo intercambian Atq/Def y AtEsp/DefEsp', () => {
  assert.deepEqual(intercambioTactico(snor, false), { hp: 235, atk: 85, def: 130, spa: 85, spd: 130, spe: 50 });
  assert.deepEqual(intercambioTactico(snor, true), { hp: 235, atk: 130, def: 85, spa: 130, spd: 85, spe: 50 });
});

ok('extras: Banco x1,5 solo en el campo y con el banco formado; Heroísmo también en la banca', () => {
  const base = { habilidad: 'Schooling', forma: 'Snorlax', stats: snor, enCampo: true, estado: { banco: true } };
  assert.deepEqual(extrasEstadisticas(base).mult, { atk: 1.5, spa: 1.5 });
  assert.equal(extrasEstadisticas({ ...base, estado: { banco: false } }), null);
  assert.equal(extrasEstadisticas({ ...base, enCampo: false }), null);
  assert.deepEqual(extrasEstadisticas({ ...base, habilidad: 'Zero to Hero', enCampo: false, estado: { heroe: true } }).mult, { atk: 1.5, spa: 1.5 });
  assert.equal(extrasEstadisticas({ ...base, habilidad: 'Zero to Hero', estado: {} }), null);
});

ok('extras: Cambio Táctico intercambia en el campo; Mega, Aegislash y otras habilidades, nada', () => {
  const t = { habilidad: 'Stance Change', forma: 'Snorlax', stats: snor, enCampo: true, estado: { filo: false } };
  assert.deepEqual(extrasEstadisticas(t).base, { hp: 235, atk: 85, def: 130, spa: 85, spd: 130, spe: 50 });
  assert.equal(extrasEstadisticas({ ...t, enCampo: false }), null);
  assert.equal(extrasEstadisticas({ ...t, forma: 'Tyranitar-Mega' }), null);
  assert.equal(extrasEstadisticas({ ...t, forma: 'Aegislash' }), null);
  assert.equal(extrasEstadisticas({ ...t, habilidad: 'Intimidate' }), null);
});

console.log(`${n} pruebas correctas`);
