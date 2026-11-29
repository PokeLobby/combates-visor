#!/usr/bin/env node
// Descarga el audio que pide el motor (gritos y, si se quiere, música) a una carpeta
// lista para subir a R2 (recursos.pokelocke.com/audio/). NO sube nada.
//
//   node tools/descargar-audio.mjs --medir                 # solo mide (HEAD): nº de ficheros y peso
//   node tools/descargar-audio.mjs --salida audio-r2       # gritos: audio-r2/cries/<especie>.mp3
//   node tools/descargar-audio.mjs --salida audio-r2 --musica   # además las pistas: audio-r2/<pista>.mp3
//
// Opciones: --origen URL (por defecto el de Showdown, de donde ya sale el audio del motor),
// --limite N (solo los N primeros, para probar), --simultaneas N (por defecto 4).
// La lista sale de ps/data/pokedex.js y ps/data/graphics.js con las mismas reglas que el
// motor (battledata.js, Dex.getSpriteData): un grito por especie base y forma especial.
// Tras subir la carpeta, poner VISOR.audio = 'https://recursos.pokelocke.com/audio/' en visor-config.js.
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const arg = (n, def) => { const i = process.argv.indexOf('--' + n); return i < 0 ? def : (process.argv[i + 1] && !process.argv[i + 1].startsWith('--') ? process.argv[i + 1] : true); };
const origen = String(arg('origen', 'https://play.pokemonshowdown.com/audio/')).replace(/\/*$/, '/');
const salida = path.resolve(String(arg('salida', 'audio-r2')));
const medir = !!arg('medir', false);
const conMusica = !!arg('musica', false);
const limite = Number(arg('limite', 0)) || 0;
const simultaneas = Math.max(1, Math.min(8, Number(arg('simultaneas', 4)) || 4));

const toID = s => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
const cargar = f => { const ctx = { exports: {} }; vm.runInNewContext(fs.readFileSync(path.join(raiz, f), 'utf8'), ctx); return ctx.exports; };

// Gritos: misma regla que Dex.getSpriteData (battledata.js).
const FORMAS = ['-bloodmoon', '-crowned', '-eternal', '-eternamax', '-four', '-hangry', '-hero', '-lowkey', '-noice', '-primal', '-rapidstrike', '-roaming', '-school', '-sky', '-starter', '-super', '-therian', '-unbound'];
const BASES = ['calyrex', 'kyurem', 'cramorant', 'indeedee', 'lycanroc', 'necrozma', 'oinkologne', 'oricorio', 'slowpoke', 'tatsugiri', 'zygarde'];
const dex = cargar('ps/data/pokedex.js').BattlePokedex;
const archivos = new Set();
for (const e of Object.values(dex)) {
  if (!(e.num > 0)) continue;
  const base = toID(e.baseSpecies || e.name);
  const forme = e.forme ? '-' + toID(e.forme) : '';
  const mega = /^Mega/.test(e.forme || '');
  let f = 'cries/' + base;
  if (mega || (forme && (FORMAS.includes(forme) || BASES.includes(base)))) f += (mega && (base === 'meowstic' || base === 'tatsugiri')) ? '-mega' : forme;
  archivos.add(f + '.mp3');
}
const nCries = archivos.size;
// Música: las pistas que nombra graphics.js (BattleScene.setBgm).
if (conMusica || medir) {
  const g = fs.readFileSync(path.join(raiz, 'ps/data/graphics.js'), 'utf8');
  for (const m of g.matchAll(/loadBgm\('audio\/([a-z0-9-]+\.mp3)'/g)) archivos.add('@musica/' + m[1]);
}
let lista = [...archivos].sort();
const musica = lista.filter(f => f.startsWith('@musica/'));
if (!conMusica && !medir) lista = lista.filter(f => !f.startsWith('@musica/'));
if (limite) lista = lista.slice(0, limite);
const ruta = f => f.replace('@musica/', '');

let bytes = { cries: 0, musica: 0 }, ok = 0, faltan = [], i = 0;
async function una(f) {
  const url = origen + ruta(f);
  const esMusica = f.startsWith('@musica/');
  try {
    if (medir) {
      const r = await fetch(url, { method: 'HEAD' });
      if (!r.ok) { faltan.push(ruta(f)); return; }
      bytes[esMusica ? 'musica' : 'cries'] += Number(r.headers.get('content-length')) || 0; ok++;
      return;
    }
    const destino = path.join(salida, ruta(f));
    if (fs.existsSync(destino)) { bytes[esMusica ? 'musica' : 'cries'] += fs.statSync(destino).size; ok++; return; }
    const r = await fetch(url);
    if (!r.ok) { faltan.push(ruta(f)); return; }
    const b = Buffer.from(await r.arrayBuffer());
    fs.mkdirSync(path.dirname(destino), { recursive: true });
    fs.writeFileSync(destino, b);
    bytes[esMusica ? 'musica' : 'cries'] += b.length; ok++;
  } catch (e) { faltan.push(ruta(f) + ' (' + e.message + ')'); }
}
async function trabajador() { while (i < lista.length) { const f = lista[i++]; await una(f); } }
const mb = n => (n / 1048576).toFixed(1) + ' MB';
console.log((medir ? 'Midiendo ' : 'Descargando ') + lista.length + ' ficheros desde ' + origen + (medir ? '' : ' a ' + salida));
await Promise.all(Array.from({ length: simultaneas }, trabajador));
console.log('Hechos: ' + ok + ' de ' + lista.length + ' · gritos ' + mb(bytes.cries) + (medir || conMusica ? ' · música ' + mb(bytes.musica) + ' (' + musica.length + ' pistas)' : ''));
if (medir) console.log('Gritos esperados: ' + nCries + ' (los que el origen no tiene se cuentan como «faltan»).');
if (faltan.length) console.log('Faltan ' + faltan.length + ': ' + faltan.slice(0, 15).join(', ') + (faltan.length > 15 ? ' …' : ''));
if (!medir) console.log('Subir el contenido de ' + salida + ' a R2 con la misma estructura (cries/…, y las pistas en la raíz) bajo audio/.');
