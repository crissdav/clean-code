// Mide cada caso de refactorización antes y después: violaciones de ESLint,
// función más larga y líneas duplicadas. Uso: npm run medir-casos
import { readFileSync } from 'node:fs';

import { ESLint } from 'eslint';
import ts from 'typescript';

const CASOS = ['caso1_nombres', 'caso2_duplicacion', 'caso3_funcion_larga'];
const LONGITUD_MINIMA_LINEA_DUPLICADA = 20;

/** Devuelve la cantidad de líneas de la función más larga del archivo. */
function medirFuncionMasLarga(ruta) {
  const fuente = ts.createSourceFile(
    ruta,
    readFileSync(ruta, 'utf8'),
    ts.ScriptTarget.Latest,
    true,
  );
  let maximo = 0;
  const visitar = (nodo) => {
    if (ts.isFunctionLike(nodo) && nodo.body) {
      const inicio = fuente.getLineAndCharacterOfPosition(nodo.getStart()).line;
      const fin = fuente.getLineAndCharacterOfPosition(nodo.getEnd()).line;
      maximo = Math.max(maximo, fin - inicio + 1);
    }
    ts.forEachChild(nodo, visitar);
  };
  visitar(fuente);
  return maximo;
}

/** Cuenta las líneas que aparecen repetidas en el archivo (ignorando las cortas). */
function contarLineasDuplicadas(ruta) {
  const repeticiones = new Map();
  for (const linea of readFileSync(ruta, 'utf8')
    .split('\n')
    .map((texto) => texto.trim())) {
    if (linea.length >= LONGITUD_MINIMA_LINEA_DUPLICADA) {
      repeticiones.set(linea, (repeticiones.get(linea) ?? 0) + 1);
    }
  }
  return [...repeticiones.values()].filter((veces) => veces > 1).reduce((a, b) => a + b, 0);
}

const eslint = new ESLint({ ignore: false });
const filas = [];
const reglasAntes = new Map();
for (const caso of CASOS) {
  for (const version of ['antes', 'despues']) {
    const ruta = `casos_refactorizacion/${caso}/${version}.ts`;
    const [resultado] = await eslint.lintFiles([ruta]);
    if (version === 'antes') {
      for (const mensaje of resultado.messages) {
        reglasAntes.set(mensaje.ruleId, (reglasAntes.get(mensaje.ruleId) ?? 0) + 1);
      }
    }
    filas.push({
      archivo: ruta,
      violaciones: resultado.messages.length,
      funcionMasLarga: medirFuncionMasLarga(ruta),
      lineasDuplicadas: contarLineasDuplicadas(ruta),
    });
  }
}
console.table(filas);
console.info('Violaciones de los archivos "antes" por regla:');
console.table(Object.fromEntries([...reglasAntes].sort((a, b) => b[1] - a[1])));
