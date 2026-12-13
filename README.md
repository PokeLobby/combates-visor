# combates-visor

Visor de combate de **PokeLobby**: el motor de combate del cliente de **Pokémon Showdown**
(animaciones, sprites, registro de texto) en una página estática que la web de PokeLobby
mete en un `<iframe>`. El visor **solo pinta**: recibe por `postMessage` las líneas del
protocolo de Showdown y las anima. No se conecta a nada, no tiene login y no manda órdenes:
la conexión con la arena, los botones, el teclado y el reloj son de la web.

Sprites de megas de Z-A en `sprites-megas/` (créditos en [CREDITOS-SPRITES.md](CREDITOS-SPRITES.md)).

Licencia **AGPLv3** (ver [LICENSE](LICENSE) y [AVISOS.md](AVISOS.md)). Basado en
[smogon/pokemon-showdown-client](https://github.com/smogon/pokemon-showdown-client).

```
Arena ──WebSocket {t:"lineas"}──▶ Web PokeLobby ──postMessage {t:"lineas"}──▶ iframe combates-visor
Arena ◀─WebSocket {t:"orden"}─── Web PokeLobby ◀─postMessage {t:"estado"}─── iframe combates-visor
```

## Contenido

| Ruta | Qué es |
|---|---|
| `index.html` | La página que se embebe. Carga el motor y el puente. |
| `visor.js` | Puente `postMessage` ↔ motor (`Battle` de Showdown). |
| `visor-pre.js` | Fija la ruta de los efectos `fx/` antes de cargar las animaciones. |
| `visor-config.js` | Orígenes permitidos y modo de sprites. |
| `visor.css` | Piel (variables de color y fuente de la web) y maquetación. |
| `visor-es.js` | Textos del registro en español (plantillas de `BattleText`). |
| `visor-fichas.js` | Fichas emergentes con el equipo del rival y el propio (envuelve `BattleTooltips`, no toca `ps/`). |
| `tools/descargar-audio.mjs` | Descarga los gritos (y, con `--musica`, las pistas) a una carpeta lista para subir a R2. |
| `tools/pruebas-nombres.mjs`, `tools/pruebas-fichas.mjs` | Pruebas sin navegador: `node tools/pruebas-nombres.mjs`. |
| `fuentes/` | Manrope y Space Grotesk (OFL), las fuentes de la web. |
| `ps/` | Ficheros del cliente oficial, ya compilados (generados con `tools/build.mjs`). |
| `ps/VERSION.json` | Commits del cliente y del servidor, fecha y huellas sha256 de lo generado. |
| `tools/build.mjs`, `tools/fuentes.json` | Build reproducible de `ps/` (qué ficheros y de qué commit). |
| `render.yaml` | Sitio estático gratis en Render con `frame-ancestors`. |

## Sonido

El motor sabe reproducir los gritos de los Pokémon al entrar y al atacar (`audio/cries/<especie>.mp3`) y
música de fondo (`audio/<pista>.mp3`). El visor **no** enlaza a servidores ajenos: la carpeta se
configura en `visor-config.js` (`VISOR.audio`, por defecto vacío = silencio, como siempre).

- Qué hace falta: ~1160 gritos (10,3 MB en total, ~9 KB cada uno) y, opcional, 19 pistas (38 MB).
  La música queda apagada salvo que la web mande `musica: true`; para no subirla, no se descarga.
- `node tools/descargar-audio.mjs --medir` cuenta y pesa; `node tools/descargar-audio.mjs --salida audio-r2`
  los baja (con `--musica`, también las pistas) a una carpeta con la misma estructura que R2.
  Se sube a `audio/` de `recursos.pokelocke.com` y se pone `audio: 'https://recursos.pokelocke.com/audio/'`.
- En local, con el visor en `localhost`, `?audio=ps` usa los de Showdown solo para probar.
- La web manda `{t:'sonido', activo, volumen}`; el visor avisa en `listo` con `audio: true|false`.
  El navegador puede bloquear la reproducción hasta que el jugador haya tocado la página: el iframe
  lleva `allow="autoplay"` y el botón de la web cuenta como gesto.
- Cabecera de caché sugerida en R2: `public, max-age=31536000, immutable` (no cambian).

## Protocolo `postMessage`

Todos los mensajes son objetos con un campo `t`. El visor solo acepta mensajes de
`window.parent` cuyo origen esté en `VISOR.padres` (`visor-config.js`), y solo responde a ese origen.

### Web → visor

| `t` | Campos | Qué hace |
|---|---|---|
| `iniciar` | `lado` (`p1`\|`p2`; por defecto `p1`), `registro` (bool: enseña el registro de texto), `oscuro` (bool), `velocidad` (`normal`\|`rapida`\|`instantanea`), `idioma` (`es`\|`en`; por defecto el `?lang=` de la URL, y si no, `es`), `tema` (objeto, ver abajo), `avatares` (`{p1?, p2?}`), `altoRegistro` (px, 80-800; por defecto 200), `escalaMax` (1-3; por defecto 2), `sesion` (int; vuelve en `reproducido`) | Crea un combate vacío. Mandarlo al entrar en un combate y al reconectar. |
| `lineas` | `lineas` (string[]) | **En directo**: añade líneas del protocolo de Showdown (las de `{t:"lineas"}` de la arena, tal cual) a la cola y las anima en orden. Si no se ha mandado `iniciar`, lo hace con las últimas opciones. |
| `repeticion` | `lineas` (string[]) | Combate entero: lo reinicia y empieza a reproducirlo. |
| `control` | `accion` (`pausa`\|`seguir`\|`turno`), `n` (int, con `turno`) | Pausa, sigue o salta al turno `n` (repeticiones). |
| `maquetacion` | `registro` (bool), `disposicion` (`abajo`\|`lado`\|`encima`: el registro es un panel sobre el campo), `anchoCampo` (0,4-1), `escalaMax` (1-4, tope de ampliación; 2 por omisión), `escalaRegistro` (bool: el texto del registro crece con el campo) | Cambia solo la maquetación (tamaño, registro a un lado o debajo, pantalla completa) sin reiniciar el combate: el fondo, las animaciones y el sonido no se repiten. `iniciar` sí recrea el combate (y sortea otro fondo). Solo si `capacidades` incluye `maquetacion`. |
| `velocidad` | `v` (`normal`\|`rapida`\|`instantanea`) | Cambia la velocidad de las animaciones. |
| `sonido` | `activo` (bool), `volumen` (0-100, por defecto 50), `musica` (bool, por defecto `false`) | Gritos de los Pokémon (y música, apagada por omisión) del motor. Por defecto silenciado. Solo suena si hay `VISOR.audio` (ver «Sonido»). |
| `nombres` | `movimientos`, `habilidades`, `objetos` (`{id de Showdown: nombre en español}`); `descripciones: {habilidades: {id: texto}}` (descripción breve en español, para la línea de habilidad de las fichas) | Nombres en español para el registro, el bocadillo de habilidad y las fichas (con `idioma: es`). Mandarlo antes de `iniciar`. El visor no tiene tabla propia: salen de la Wiki de la web. |

### Aspecto: `tema`, tamaño, registro, idioma y retratos

- **`tema`**: colores y fuentes de la web, como valores CSS (`#0f121a`, `rgba(…)`, `oklch(…)`,
  `'Manrope Variable', sans-serif`). Claves: `fondo` (registro y lienzo), `campo` (detrás del
  fondo del combate), `panel` (cabeceras de turno del registro), `texto`, `tenue`, `linea`,
  `linea2`, `acento`, `fuente`, `fuenteTitulos`. Las que falten se quedan con las de
  `visor.css`, que ya son las del tema oscuro de PokeLobby. Manrope y Space Grotesk vienen en
  `fuentes/` (no hace falta que la web las comparta: el iframe es de otro origen).
- **Tamaño**: el campo (640×360 en el cliente oficial) se escala con `transform: scale` al
  ancho del iframe, hacia abajo en móvil y hacia arriba hasta `escalaMax`. Al ampliar, los
  sprites de píxel (gen 1-5) se pintan con `image-rendering: pixelated` para que no se vean
  borrosos. El visor manda `alto` cada vez que cambia su altura: la web debe usarlo para el
  `height` del iframe (no hace falta sumar nada).
- **Registro**: `registro: false` lo oculta (la web tiene el suyo); con `true` sale debajo del
  campo con los colores del tema.
- **Idioma**: con `es` se cambian las plantillas de `BattleText` de lo que sale en un combate
  normal (movimientos, cambios, eficacia, críticos, fallos, estados y confusión, subidas y
  bajadas, objetos, habilidades que se activan, protecciones, trampas, clima y campos,
  megaevolución, Z, Dinamax, teracristal, fin y empate), los mensajes sueltos del simulador
  (rendición), las etiquetas de la barra de estado (QUE, PAR, DOR, ENV, CON, «Confuso»…), el
  clima del campo con sus turnos, las fichas emergentes de los Pokémon y del campo, el
  «Turn N» del campo y el «X's team:» de la vista previa. Con `en`, las originales. Los
  nombres de Pokémon siguen en inglés (el motor no tiene otros), igual que algún texto poco común.
  Los de movimientos, habilidades y objetos los manda la web con `nombres` (salen de su Wiki; el
  visor no tiene tabla propia) y solo se cambian al mostrarlos (registro, bocadillo de habilidad y
  fichas); los datos del motor no se tocan. Sin `nombres`, o con `en`, salen en inglés. Todo está en
  `visor-es.js`.
- **`avatares`**: retrato de cada lado. Vale el nombre de un sprite de entrenador de Showdown
  (`red`, `cynthia-gen4`) o su URL (`https://play.pokemonshowdown.com/sprites/trainers/<nombre>.png`).
  Cualquier otra imagen se ignora y se pone uno fijo según el nombre del jugador.
- **Sprites**: los elige el motor según la generación del combate, como en Showdown: gen 1-4
  los de su juego, gen 5 los animados de Blanco/Negro (`gen5ani`) y gen 6+ los modelos 3D
  animados (`ani`).

### Visor → web

| `t` | Campos | Cuándo |
|---|---|---|
| `listo` | `cargaMs` (int), `recursos` (`cdn`\|`local`), `audio` (bool: hay URL base de audio), `capacidades` (string[]: `reproducido`, `sonido`, `nombres`, `ficha`, `maquetacion`) | Motor cargado. Se manda a todos los orígenes de `VISOR.padres` (solo lo recibe el que coincide). Esperar a este mensaje antes de mandar nada. |
| `estado` | `estado` (`playing`\|`paused`\|`turn`\|`atqueueend`\|`cola`\|`ended`\|`callback`\|`error`…), `turno` (int), `alDia` (bool), `fin` (bool) | Cambios del motor. `alDia = true` cuando ha terminado de animar todo lo recibido. Al llegar líneas nuevas con el motor parado al final se manda `cola` con `alDia = false`. |
| `reproducido` | `lineas` (int), `turno` (int), `sesion` (int, la del último `iniciar`) | Ha terminado de animar las primeras `lineas` líneas recibidas desde el último `iniciar` (las de `lineas` y `repeticion` sumadas). **La web debe enseñar la petición nueva y activar los botones cuando `lineas` alcanza las que ha mandado**, no al recibir la `peticion` de la arena (llega antes que las líneas del turno). Con velocidad `instantanea` llega casi enseguida; si no llega, la web no debe bloquearse (tiempo máximo). |
| `alto` | `px` (int) | Altura del contenido, para ajustar el `height` del iframe. |
| `ficha` | `abierta` (bool) | Una ficha emergente (tooltip de un Pokémon o del campo) se ha abierto o cerrado. Se pinta dentro del iframe, así que una capa de la web encima del campo la taparía: la web puede esconder sus capas mientras `abierta` sea `true` (ui-web#35). Solo si `capacidades` incluye `ficha`. |

### Ejemplo en la web

```html
<iframe id="visor" src="https://<combates-visor>.onrender.com/"
  sandbox="allow-scripts allow-same-origin allow-popups"
  style="border:0;width:644px;max-width:100%"></iframe>
```
```js
const VISOR = 'https://<combates-visor>.onrender.com';
const ifr = document.getElementById('visor');
addEventListener('message', (ev) => {
  if (ev.origin !== VISOR) return;
  if (ev.data.t === 'listo') ifr.contentWindow.postMessage({ t: 'iniciar', lado: 'p1', registro: true }, VISOR);
  if (ev.data.t === 'alto') ifr.style.height = ev.data.px + 'px';
});
ws.onmessage = (e) => {
  const m = JSON.parse(e.data);
  if (m.t === 'lineas') ifr.contentWindow.postMessage({ t: 'lineas', lineas: m.lineas }, VISOR);
};
```

Reconexión: volver a mandar `iniciar` y después todas las líneas que tenga la web (o pedirlas
a la arena con `desde = 0`). Espectadores: el mismo visor con las líneas de la perspectiva
`spectator` y el `lado` que se quiera seguir.

## Sprites: `cdn` o `local`

- **`cdn`** (por defecto): sprites, fondos, entrenadores e iconos se cargan de
  `play.pokemonshowdown.com`, igual que las repeticiones embebidas de Showdown. No hay que alojar nada.
- **`local`**: se cargan de `ps/sprites/` de este sitio. Hay que llenar esa carpeta con la misma
  estructura que `https://play.pokemonshowdown.com/sprites/` y con lo que usen las generaciones de
  las salas (por ejemplo `gen3/`, `gen3-back/`, `gen5/`, `gen5-back/`, `ani/`, `ani-back/`,
  `gen6bgs/`, `trainers/`, `misc/`, `pokemonicons-sheet.png`, `pokemonicons-pokeball-sheet.png`,
  `ani/substitute.gif`, `ani-back/substitute.gif`).
- Se elige en `visor-config.js` (`VISOR.recursos`) o con `?recursos=cdn|local` en la URL del iframe.
- Los efectos de las animaciones (`ps/fx/`) se sirven siempre desde este sitio.

## Seguridad: `frame-ancestors`

`render.yaml` pone `Content-Security-Policy: frame-ancestors …` con los dominios de la web, así
solo PokeLobby puede embeber el visor. **Esa lista y `VISOR.padres` en `visor-config.js` deben
coincidir.** El visor no guarda nada sensible: no recibe el pase de combate ni el JWT ni las
peticiones de la arena.

## Actualizar el motor (`ps/`)

```bash
git clone https://github.com/smogon/pokemon-showdown-client cliente
git -C cliente checkout <commit>          # el de tools/fuentes.json, o uno nuevo
node tools/build.mjs --cliente ./cliente  # --forzar si el commit no coincide con fuentes.json
```

El script baja los datos ya generados de `play.pokemonshowdown.com/data/` y
`server/chat-formatter.ts` del commit fijado del servidor, ejecuta `node build` en el clon,
copia a `ps/` solo los ficheros de `tools/fuentes.json` (el fallo del paso de noticias por
falta de `php` es normal), junta las animaciones en `ps/data/graphics.js`, quita de `fx/` lo
que no es de combate y escribe `ps/VERSION.json`. Después:

1. Actualizar el commit en `tools/fuentes.json` y en `AVISOS.md`.
2. Cambiar el `?v=` de las URLs de `index.html` (caché inmutable de `ps/`).
3. Probar una repetición de gen 3 y una de gen 7 con mega.

No se incluye `teambuilder-tables.js` (15,7 MB): solo afina las fichas emergentes por generación.

## Probar en local

Cualquier servidor estático vale (`npx serve .`). Para probarlo embebido desde otro origen,
con una arena de prueba y una web de juguete, ver la carpeta `visor-prueba` del análisis
(`PokeLobbyDocs/Analisis-showdown-visor.md`).

## Despliegue

Render → New → Blueprint con este repo (o Static Site con *Publish directory* `.` y sin build).
Antes de que lo use nadie de fuera, **el repo tiene que ser público** (AGPLv3 §13: el enlace
«Código fuente» del pie debe llevar a un código accesible).
