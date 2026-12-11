// Busca los audios y clips grabados en public/audios y public/clips, mide su duración con el
// ffprobe que trae Remotion y escribe src/medios.ts. Cada escena dura lo que dure su grabación.
// Uso: npm run medios (desde la carpeta video/). También corre antes de "npm run render".
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, writeFileSync } from 'node:fs';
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
  for (const archivo of readdirSync(ruta)
    .filter((nombre) => EXTENSIONES.test(nombre))
    .sort()) {
    const clave = `${carpeta}/${archivo.replace(/\.[^.]+$/, '')}`;
    medios[clave] = {
      archivo: `${carpeta}/${archivo}`,
      segundos: medirSegundos(join(ruta, archivo)),
    };
    console.info(`${clave}: ${medios[clave].segundos} s`);
  }
}

// Se escribe con el mismo formato que deja Prettier, para que "npm run verificar" siga en verde.
const entradas = Object.entries(medios).map(
  ([clave, { archivo, segundos }]) =>
    `  '${clave}': { archivo: '${archivo}', segundos: ${segundos} },`,
);
writeFileSync(
  'src/medios.ts',
  '// Generado con "npm run medios" desde public/audios y public/clips. No editar a mano.\n' +
    "import type { Medio } from './guion';\n\n" +
    (entradas.length === 0
      ? 'export const MEDIOS: Record<string, Medio> = {};\n'
      : `export const MEDIOS: Record<string, Medio> = {\n${entradas.join('\n')}\n};\n`),
);
console.info(`src/medios.ts actualizado: ${Object.keys(medios).length} archivos.`);
