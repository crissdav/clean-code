// Genera la narración de todo el video con una sola voz neuronal (edge-tts): Claude es el narrador
// y cuenta lo que hizo cada integrante. Cada frase se sintetiza aparte y se coloca en el cuadro en
// que aparece su subtítulo, así la voz y el texto van juntos.
// Los archivos terminan en .tts.wav: el video muestra "Narra Claude (voz IA)" y, si después se
// graba un clip real con el mismo nombre (sin .tts), ese reemplaza a la narración.
// Requiere internet y "pip install edge-tts": el texto se envía al servicio de voz de Microsoft.
// Uso: npm run voces (desde la carpeta video/). Luego npm run medios o npm run render.
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import {
  CIERRE,
  CUADROS_SIN_ESTIRAR,
  INTEGRANTES,
  LOCUCIONES,
  NARRACION,
  NARRADOR,
} from './src/textos.ts';

const CUADROS_POR_SEGUNDO = 30;
const CUADROS_DE_TRANSICION = 15; // igual que en src/guion.ts
const CUADROS_DE_RESPIRO = 18; // los 0,6 s que guion.ts agrega al final de cada medio
const CUADROS_DE_HOLGURA = 20; // silencio mínimo entre el final de una frase y la siguiente
const SEGUNDOS_ANTES_DEL_CLIP = 0.3;
const SEGUNDOS_ENTRE_ORACIONES = 0.45;
const CLI_DE_REMOTION = join('node_modules', '@remotion', 'cli', 'remotion-cli.js');
const MAXIMO_DE_LETRAS_POR_SUBTITULO = 150;

// Cómo se lee lo que está escrito para la pantalla (siglas, comandos y nombres de código).
const PRONUNCIACION = [
  [/FitSelva Gym/g, 'Fit Selva Yim'],
  [/R-E01/g, 'erre e cero uno'],
  [/TASA_IGV/g, 'tasa i ge ve'],
  [/console\.log/g, 'consol log'],
  [/\bl, d y t\b/g, 'ele, de y te'],
  [/\b1\.18\b/g, 'uno punto dieciocho'],
  [/-(\d)/g, 'menos $1'],
  [/\bnpm run\b/g, 'ene pe eme ran'],
  [/\bjscpd\b/g, 'jota ese ce pe de'],
  [/\bigv\b/gi, 'i ge ve'],
];

function paraLeer(texto) {
  let leido = texto.replace(/\b([a-z]+)((?:[A-Z][a-z]*)+)\b/g, (palabra) =>
    palabra.replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase(),
  );
  for (const [patron, reemplazo] of PRONUNCIACION) leido = leido.replace(patron, reemplazo);
  return leido;
}

/** Corta un texto largo en oraciones y, si alguna no entra en un subtítulo, en partes. */
function enOraciones(texto) {
  const oraciones = texto.split(/(?<=[.!?…])\s+(?=[¿¡"'A-ZÁÉÍÓÚÑ])/);
  return oraciones.flatMap((oracion) => {
    if (oracion.length <= MAXIMO_DE_LETRAS_POR_SUBTITULO) return [oracion];
    const partes = [];
    let actual = '';
    for (const trozo of oracion.split(/(?<=[;:,])\s+/)) {
      if (actual && actual.length + trozo.length + 1 > MAXIMO_DE_LETRAS_POR_SUBTITULO) {
        partes.push(actual);
        actual = trozo;
      } else actual = actual ? `${actual} ${trozo}` : trozo;
    }
    return [...partes, actual];
  });
}

// --- Audio: WAV PCM de 16 bits, mono (los MP3 de edge-tts se convierten con ffmpeg). ---

function leerWav(ruta) {
  const datos = readFileSync(ruta);
  let posicion = 12;
  let muestrasPorSegundo = 0;
  while (posicion < datos.length) {
    const nombre = datos.toString('ascii', posicion, posicion + 4);
    const tamano = datos.readUInt32LE(posicion + 4);
    if (nombre === 'fmt ') muestrasPorSegundo = datos.readUInt32LE(posicion + 12);
    if (nombre === 'data') {
      const pcm = datos.subarray(posicion + 8, posicion + 8 + tamano);
      return {
        muestrasPorSegundo,
        muestras: recortarSilencio(
          new Int16Array(pcm.buffer.slice(pcm.byteOffset, pcm.byteOffset + pcm.length)),
        ),
      };
    }
    posicion += 8 + tamano + (tamano % 2);
  }
  throw new Error(`WAV sin datos: ${ruta}`);
}

function recortarSilencio(muestras) {
  const umbral = 300;
  let inicio = 0;
  let fin = muestras.length;
  while (inicio < fin && Math.abs(muestras[inicio]) < umbral) inicio++;
  while (fin > inicio && Math.abs(muestras[fin - 1]) < umbral) fin--;
  return muestras.subarray(Math.max(0, inicio - 400), Math.min(muestras.length, fin + 800));
}

function escribirWav(ruta, muestrasPorSegundo, segundos, piezas) {
  const total = Math.round(segundos * muestrasPorSegundo);
  const pcm = new Int16Array(total);
  for (const { segundo, muestras } of piezas) {
    const inicio = Math.round(segundo * muestrasPorSegundo);
    pcm.set(muestras.subarray(0, Math.max(0, total - inicio)), inicio);
  }
  const cabecera = Buffer.alloc(44);
  cabecera.write('RIFF', 0, 'ascii');
  cabecera.writeUInt32LE(36 + pcm.byteLength, 4);
  cabecera.write('WAVEfmt ', 8, 'ascii');
  cabecera.writeUInt32LE(16, 16);
  cabecera.writeUInt16LE(1, 20);
  cabecera.writeUInt16LE(1, 22);
  cabecera.writeUInt32LE(muestrasPorSegundo, 24);
  cabecera.writeUInt32LE(muestrasPorSegundo * 2, 28);
  cabecera.writeUInt16LE(2, 32);
  cabecera.writeUInt16LE(16, 34);
  cabecera.write('data', 36, 'ascii');
  cabecera.writeUInt32LE(pcm.byteLength, 40);
  writeFileSync(ruta, Buffer.concat([cabecera, Buffer.from(pcm.buffer)]));
}

// --- 1. Se sintetizan todas las frases de una vez. ---

const trabajos = [];
function pedir(texto) {
  const id = `f${String(trabajos.length).padStart(3, '0')}`;
  trabajos.push({ id, ...NARRADOR, texto: paraLeer(texto) });
  return id;
}

const narradas = {
  escena01: NARRACION.escena01.map((frase) => ({
    ...frase,
    parte: 0,
    id: pedir(frase.texto),
  })),
  escena03: ['caso1', 'caso2', 'caso3'].flatMap((caso, indice) =>
    NARRACION.escena03[caso].map((frase) => ({
      ...frase,
      parte: indice + 1,
      id: pedir(frase.texto),
    })),
  ),
  escena06: NARRACION.escena06.map((frase) => ({
    ...frase,
    parte: 0,
    id: pedir(frase.texto),
  })),
  escena10: NARRACION.escena10.map((frase) => ({
    ...frase,
    parte: 0,
    id: pedir(frase.texto),
  })),
};

const clips = [
  ...INTEGRANTES.map((integrante) => ({
    clip: `escena02-${integrante.clave}`,
    texto: integrante.presentacion,
  })),
  ...LOCUCIONES,
  ...INTEGRANTES.map((integrante) => ({
    clip: `escena10-${integrante.clave}`,
    // La lección se cita en pantalla en primera persona; el narrador la cuenta en tercera.
    texto: `${integrante.leccion.replace(/^Aprendí/, `${integrante.corto} aprendió`)} ${integrante.historia}`,
  })),
  { clip: 'escena10-cierre', carpeta: 'audios', texto: CIERRE },
].map((clip) => ({
  ...clip,
  oraciones: enOraciones(clip.texto).map((texto) => ({ texto, id: pedir(texto) })),
}));

const temporal = mkdtempSync(join(tmpdir(), 'voces-'));
writeFileSync(join(temporal, 'trabajos.json'), JSON.stringify(trabajos));
console.info(`Sintetizando ${trabajos.length} frases…`);
execFileSync('python', [resolve('voces.py'), join(temporal, 'trabajos.json'), temporal], {
  stdio: 'inherit',
});
console.info('Convirtiendo a WAV…');
for (const { id } of trabajos) {
  execFileSync(process.execPath, [
    CLI_DE_REMOTION,
    'ffmpeg',
    '-y',
    '-loglevel',
    'error',
    '-i',
    join(temporal, `${id}.mp3`),
    '-ac',
    '1',
    '-ar',
    '24000',
    '-c:a',
    'pcm_s16le',
    join(temporal, `${id}.wav`),
  ]);
}
const audio = (id) => leerWav(join(temporal, `${id}.wav`));

for (const carpeta of ['audios', 'clips']) {
  mkdirSync(join('public', carpeta), { recursive: true });
  for (const archivo of readdirSync(join('public', carpeta)).filter((nombre) =>
    nombre.includes('.tts.'),
  ))
    rmSync(join('public', carpeta, archivo));
}

// --- 2. Narración: cada frase en su cuadro, estirando la escena si la voz no entra. ---

/** Cuadro de inicio de cada parte (la escena 3 tiene partes unidas con transiciones). */
function iniciosDeLasPartes(partes, factor) {
  let inicio = 0;
  return partes.map((cuadros, indice) => {
    const actual = inicio - (indice > 0 ? CUADROS_DE_TRANSICION * indice : 0);
    inicio += Math.round(cuadros * factor);
    return actual;
  });
}

for (const [escena, frases] of Object.entries(narradas)) {
  const partes = [CUADROS_SIN_ESTIRAR[escena]].flat();
  const conAudio = frases.map((frase) => ({ ...frase, ...audio(frase.id) }));
  const factor = Math.max(
    1,
    ...conAudio.map(
      ({ desde, hasta, muestras, muestrasPorSegundo }) =>
        ((muestras.length / muestrasPorSegundo) * CUADROS_POR_SEGUNDO + CUADROS_DE_HOLGURA) /
        (hasta - desde),
    ),
  );
  const factorRedondeado = Math.ceil(factor * 1000) / 1000;
  const inicios = iniciosDeLasPartes(partes, factorRedondeado);
  const total =
    partes.reduce((suma, cuadros) => suma + Math.round(cuadros * factorRedondeado), 0) -
    CUADROS_DE_TRANSICION * (partes.length - 1);
  // Se descuentan el respiro de guion.ts y un cuadro de redondeo: así la escena dura "total".
  const segundos = (total - CUADROS_DE_RESPIRO - 1) / CUADROS_POR_SEGUNDO;
  escribirWav(
    join('public', 'audios', `${escena}.tts.wav`),
    conAudio[0].muestrasPorSegundo,
    segundos,
    conAudio.map(({ parte, desde, muestras }) => ({
      segundo: (inicios[parte] + desde * factorRedondeado) / CUADROS_POR_SEGUNDO,
      muestras,
    })),
  );
  console.info(`audios/${escena}.tts.wav: ${segundos.toFixed(1)} s (escena ×${factorRedondeado})`);
}

// --- 3. Clips: las oraciones seguidas, con sus subtítulos en un .tts.json al lado. ---

for (const { clip, oraciones, carpeta = 'clips' } of clips) {
  let segundo = SEGUNDOS_ANTES_DEL_CLIP;
  const piezas = [];
  const frases = [];
  for (const oracion of oraciones) {
    const { muestras, muestrasPorSegundo } = audio(oracion.id);
    const duracion = muestras.length / muestrasPorSegundo;
    piezas.push({ segundo, muestras, muestrasPorSegundo });
    frases.push({ desde: Math.round(segundo * CUADROS_POR_SEGUNDO), texto: oracion.texto });
    segundo += duracion + SEGUNDOS_ENTRE_ORACIONES;
  }
  const segundos = segundo - SEGUNDOS_ENTRE_ORACIONES + 0.2;
  const cuadrosDelClip = Math.ceil(segundos * CUADROS_POR_SEGUNDO) + CUADROS_DE_RESPIRO;
  frases.forEach((frase, indice) => {
    frase.hasta = frases[indice + 1]?.desde ?? cuadrosDelClip;
  });
  escribirWav(
    join('public', carpeta, `${clip}.tts.wav`),
    piezas[0].muestrasPorSegundo,
    segundos,
    piezas,
  );
  writeFileSync(
    join('public', carpeta, `${clip}.tts.json`),
    JSON.stringify(
      { frases: frases.map(({ desde, hasta, texto }) => ({ desde, hasta, texto })) },
      null,
      2,
    ),
  );
  console.info(`${carpeta}/${clip}.tts.wav: ${segundos.toFixed(1)} s, ${frases.length} subtítulos`);
}

rmSync(temporal, { recursive: true, force: true });
console.info('Listo. Ahora: npm run medios (o npm run render).');
