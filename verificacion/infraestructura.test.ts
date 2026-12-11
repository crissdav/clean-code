import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

// Fija que la verificación de la guía es la misma en la PC, en Docker y en GitHub Actions
// (R-G02). Si alguien cambia la orden o la versión de Node en un solo lugar, esta prueba falla.
const ORDEN_DE_VERIFICACION = 'npm run verificar';
const VERSION_DE_NODE = '24';

function leerArchivoDelRepositorio(ruta: string): string {
  return readFileSync(new URL(`../${ruta}`, import.meta.url), 'utf-8');
}

describe('infraestructura del repositorio', () => {
  it('GitHub Actions ejecuta la misma verificación que se corre antes de subir', () => {
    // Preparar
    const flujoDeTrabajo = leerArchivoDelRepositorio('.github/workflows/calidad.yml');

    // Actuar
    const pasos = flujoDeTrabajo.split('\n').map((linea) => linea.trim());

    // Verificar
    expect(pasos).toContain(`- run: ${ORDEN_DE_VERIFICACION}`);
    expect(flujoDeTrabajo).toMatch(/pull_request:/);
  });

  it('el contenedor calidad de Docker ejecuta la misma verificación', () => {
    // Preparar
    const composicion = leerArchivoDelRepositorio('compose.yaml');

    // Actuar
    const servicioCalidad = composicion.split(/\n {2}(?=\w)/).find((bloque) => {
      return bloque.startsWith('calidad:');
    });

    // Verificar
    expect(servicioCalidad).toContain(`command: ${ORDEN_DE_VERIFICACION}`);
  });

  it('Docker y GitHub Actions usan la misma versión de Node', () => {
    // Preparar
    const imagen = leerArchivoDelRepositorio('Dockerfile');
    const flujoDeTrabajo = leerArchivoDelRepositorio('.github/workflows/calidad.yml');

    // Actuar
    const versionEnDocker = /FROM node:(\d+)/.exec(imagen)?.[1];
    const versionEnActions = /node-version:\s*(\d+)/.exec(flujoDeTrabajo)?.[1];

    // Verificar
    expect(versionEnDocker).toBe(VERSION_DE_NODE);
    expect(versionEnActions).toBe(VERSION_DE_NODE);
  });

  it('Git guarda los archivos con saltos de línea LF, como exige Prettier', () => {
    // Preparar
    const atributos = leerArchivoDelRepositorio('.gitattributes');

    // Actuar
    const reglas = atributos.split('\n').map((linea) => linea.trim());

    // Verificar
    expect(reglas).toContain('* text=auto eol=lf');
  });
});
