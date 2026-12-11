// Copia el código "antes" de casos_refactorizacion/ a src/codigo.ts, para que el video muestre
// siempre el código real. Uso: npm run codigo (desde la carpeta video/).
import { readFileSync, writeFileSync } from 'node:fs';

const CARPETA_CASOS = '../casos_refactorizacion';

function leerCaso(caso) {
  const texto = readFileSync(`${CARPETA_CASOS}/${caso}/antes.ts`, 'utf8').replace(/\r/g, '');
  return texto.split('\n').slice(1).join('\n').trimEnd();
}

const primeraFuncionDelCaso2 = leerCaso('caso2_duplicacion').split(
  '\n\nexport function registrarCompraDePaquete',
)[0];

writeFileSync(
  'src/codigo.ts',
  `// Generado con "npm run codigo" desde casos_refactorizacion/*/antes.ts. No editar a mano.\n` +
    `export const CASO1 = ${JSON.stringify(leerCaso('caso1_nombres'))};\n` +
    `export const CASO2 = ${JSON.stringify(primeraFuncionDelCaso2)};\n` +
    `export const CASO3 = ${JSON.stringify(leerCaso('caso3_funcion_larga'))};\n`,
);
console.info('src/codigo.ts actualizado.');
