// Genera la narración del video vertical con la misma voz que el video completo (NARRADOR en
// src/textos.ts). Cada escena se lee de corrido en una sola pasada, para que la voz suene fluida,
// y edge-tts indica dónde empieza cada oración: así se colocan los subtítulos. Deja un WAV por
// escena en public/vertical/ y narracion.json con lo que dura cada escena y cada subtítulo.
// Requiere internet y "pip install edge-tts": el texto se envía al servicio de voz de Microsoft.
// Uso: npm run voces:vertical (desde la carpeta video/). Luego npm run render:vertical.
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { NARRADOR } from './src/textos.ts';
import { ESCENAS_VERTICALES } from './src/textosVertical.ts';

const CUADROS_POR_SEGUNDO = 30;
const CLI_DE_REMOTION = join('node_modules', '@remotion', 'cli', 'remotion-cli.js');
const CARPETA = join('public', 'vertical');

function remotion(...argumentos) {
  return execFileSync(process.execPath, [CLI_DE_REMOTION, ...argumentos]).toString();
}

function segundosDe(ruta) {
  const salida = remotion(
    'ffprobe',
    '-v',
    'error',
    '-show_entries',
    'format=duration',
    '-of',
    'csv=p=0',
    ruta,
  );
  return Number(salida.trim());
}

const enCuadros = (segundos) => Math.round(segundos * CUADROS_POR_SEGUNDO);

/** Inicio de cada oración: el que dio edge-tts o, si no coincide la cantidad, uno proporcional. */
function iniciosDeOraciones(oraciones, limites, segundos) {
  if (limites.length === oraciones.length) return limites.map((limite) => limite.inicio);
  const letras = oraciones.map((oracion) => oracion.texto.length);
  const total = letras.reduce((suma, cantidad) => suma + cantidad, 0);
  let acumulado = 0;
  return letras.map((cantidad) => {
    const inicio = (acumulado / total) * segundos;
    acumulado += cantidad;
    return inicio;
  });
}

const trabajos = ESCENAS_VERTICALES.map((escena) => ({
  id: escena.clave,
  ...NARRADOR,
  texto: escena.oraciones.map((oracion) => oracion.leido ?? oracion.texto).join(' '),
  limites: true,
}));

const temporal = mkdtempSync(join(tmpdir(), 'voz-vertical-'));
writeFileSync(join(temporal, 'trabajos.json'), JSON.stringify(trabajos));
console.info(`Sintetizando ${trabajos.length} escenas con ${NARRADOR.voz}…`);
execFileSync('python', [resolve('voces.py'), join(temporal, 'trabajos.json'), temporal], {
  stdio: 'inherit',
});

rmSync(CARPETA, { recursive: true, force: true });
mkdirSync(CARPETA, { recursive: true });
const narracion = {};
for (const escena of ESCENAS_VERTICALES) {
  const destino = join(CARPETA, `${escena.clave}.tts.wav`);
  remotion(
    'ffmpeg',
    '-y',
    '-loglevel',
    'error',
    '-i',
    join(temporal, `${escena.clave}.mp3`),
    '-ac',
    '1',
    '-ar',
    '24000',
    '-c:a',
    'pcm_s16le',
    destino,
  );
  const segundos = segundosDe(destino);
  const limites = JSON.parse(readFileSync(join(temporal, `${escena.clave}.json`), 'utf8'));
  const inicios = iniciosDeOraciones(escena.oraciones, limites, segundos);
  narracion[escena.clave] = {
    cuadros: enCuadros(segundos),
    frases: escena.oraciones.map((oracion, indice) => ({
      desde: enCuadros(inicios[indice]),
      hasta: enCuadros(inicios[indice + 1] ?? segundos),
      texto: oracion.texto,
    })),
  };
  const aviso = limites.length === escena.oraciones.length ? '' : ' (subtítulos proporcionales)';
  console.info(`  ${escena.clave}: ${segundos.toFixed(1)} s${aviso}`);
}
rmSync(temporal, { recursive: true, force: true });

writeFileSync(join(CARPETA, 'narracion.json'), `${JSON.stringify(narracion, null, 2)}\n`);
const total = Object.values(narracion).reduce((suma, escena) => suma + escena.cuadros, 0);
console.info(
  `Listo: ${(total / CUADROS_POR_SEGUNDO).toFixed(1)} s de voz. Ahora: npm run render:vertical`,
);
