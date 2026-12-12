// Busca los audios y clips grabados en public/audios y public/clips, mide su duración con el
// ffprobe que trae Remotion y escribe src/medios.ts. Cada escena dura lo que dure su grabación.
// Las voces generadas (.tts.wav, de generarVoces.mjs) se marcan como sintéticas y traen sus
// subtítulos (.tts.json); si existe la grabación real con el mismo nombre, se usa esa.
// Uso: npm run medios (desde la carpeta video/). También corre antes de "npm run render".
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const CARPETAS = ['audios', 'clips'];
const EXTENSIONES = /\.(mp3|wav|m4a|aac|ogg|mp4|mov|webm|mkv)$/i;
const CLI_DE_REMOTION = join('node_modules', '@remotion', 'cli', 'remotion-cli.js');

function medirSegundos(ruta) {
  const salida = execFileSync(process.execPath, [
    CLI_DE_REMOTION,
    'ffprobe',
    '-v',
    'error',
    '-show_entries',
    'format=duration',
    '-of',
    'csv=p=0',
    ruta,
  ]);
  return Math.round(Number(salida.toString().trim()) * 100) / 100;
}

const medios = {};
for (const carpeta of CARPETAS) {
  const ruta = join('public', carpeta);
  if (!existsSync(ruta)) continue;
  const archivos = readdirSync(ruta).filter((nombre) => EXTENSIONES.test(nombre));
  // Primero las voces generadas: una grabación real con el mismo nombre las reemplaza.
  const sinteticas = archivos.filter((nombre) => nombre.includes('.tts.')).sort();
  const grabadas = archivos.filter((nombre) => !nombre.includes('.tts.')).sort();
  for (const archivo of [...sinteticas, ...grabadas]) {
    const base = archivo.replace(/\.[^.]+$/, '');
    const sintetica = base.endsWith('.tts');
    const clave = `${carpeta}/${base.replace(/\.tts$/, '')}`;
    const subtitulos = join(ruta, `${base}.json`);
    medios[clave] = {
      archivo: `${carpeta}/${archivo}`,
      segundos: medirSegundos(join(ruta, archivo)),
      ...(sintetica && { sintetica: true }),
      ...(sintetica &&
        existsSync(subtitulos) && { frases: JSON.parse(readFileSync(subtitulos, 'utf8')).frases }),
    };
    console.info(`${clave}: ${medios[clave].segundos} s${sintetica ? ' (voz generada)' : ''}`);
  }
}

writeFileSync(
  'src/medios.ts',
  '// Generado con "npm run medios" desde public/audios y public/clips. No editar a mano.\n' +
    "import type { Medio } from './guion';\n\n" +
    `export const MEDIOS: Record<string, Medio> = ${JSON.stringify(medios, null, 2)};\n`,
);
// Se deja con el formato de Prettier del proyecto, para que "npm run verificar" siga en verde.
const PRETTIER = join('..', 'node_modules', 'prettier', 'bin', 'prettier.cjs');
if (existsSync(PRETTIER)) execFileSync(process.execPath, [PRETTIER, '--write', 'src/medios.ts']);
console.info(`src/medios.ts actualizado: ${Object.keys(medios).length} archivos.`);
