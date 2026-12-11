import { ESLint } from 'eslint';
import { describe, expect, it } from 'vitest';

// Fija que la configuración de ESLint hace cumplir las reglas de GUIA_ESTILO.md: si alguien
// desactiva o debilita una regla, esta prueba falla y el cambio no pasa `npm run verificar`.
const eslint = new ESLint();

// La primera llamada a ESLint carga la configuración y el parser de TypeScript y puede tardar
// más de los 5 s que Vitest da por defecto, sobre todo en un servidor de GitHub Actions lento.
const TIEMPO_MAXIMO_POR_PRUEBA_MS = 30_000;

async function obtenerReglasIncumplidas(codigo: string, archivo: string): Promise<string[]> {
  const [resultado] = await eslint.lintText(codigo, { filePath: archivo });
  return resultado!.messages.map((mensaje) => mensaje.ruleId ?? 'error-de-sintaxis');
}

const ARCHIVO_DE_NEGOCIO = 'backend/src/negocio/ejemplo.ts';
const ARCHIVO_DE_DATOS = 'backend/src/datos/ejemplo.ts';
const ARCHIVO_DE_COMPONENTE = 'frontend/src/componentes/Ejemplo.tsx';

const casosQueLaGuiaRechaza = [
  {
    regla: 'R-N04 nombres de una letra',
    archivo: ARCHIVO_DE_NEGOCIO,
    codigo: 'export const LISTA = [1].map((x) => x);\n',
    reglaDeEslint: 'id-length',
  },
  {
    regla: 'R-N05 números mágicos',
    archivo: ARCHIVO_DE_NEGOCIO,
    codigo:
      '/** Calcula el precio con IGV. */\nexport function calcularPrecio(base: number) {\n  return base * 1.18;\n}\n',
    reglaDeEslint: '@typescript-eslint/no-magic-numbers',
  },
  {
    regla: 'R-N06 errores que no terminan en Error',
    archivo: ARCHIVO_DE_NEGOCIO,
    codigo: '/** DNI repetido. */\nexport class DniDuplicado extends Error {}\n',
    reglaDeEslint: 'no-restricted-syntax',
  },
  {
    regla: 'R-N03 props de eventos con "on"',
    archivo: ARCHIVO_DE_COMPONENTE,
    codigo: 'export interface PropiedadesBoton {\n  onGuardar: () => void;\n}\n',
    reglaDeEslint: '@typescript-eslint/naming-convention',
  },
  {
    regla: 'R-F04 comparación no estricta',
    archivo: ARCHIVO_DE_NEGOCIO,
    codigo:
      "/** Indica si el plan es mensual. */\nexport function esMensual(plan: string) {\n  return plan == 'mensual';\n}\n",
    reglaDeEslint: 'eqeqeq',
  },
  {
    regla: 'R-E04 errores informados con console.log',
    archivo: ARCHIVO_DE_NEGOCIO,
    codigo:
      '/** Informa un error. */\nexport function informar(mensaje: string) {\n  console.log(mensaje);\n}\n',
    reglaDeEslint: 'no-console',
  },
  {
    regla: 'R-E05 uso de any',
    archivo: ARCHIVO_DE_NEGOCIO,
    codigo: '/** Devuelve el dato. */\nexport function devolver(dato: any) {\n  return dato;\n}\n',
    reglaDeEslint: '@typescript-eslint/no-explicit-any',
  },
  {
    regla: 'R-C01 función exportada sin @throws',
    archivo: ARCHIVO_DE_NEGOCIO,
    codigo:
      "/** Valida la edad. */\nexport function validarEdad(edad: number) {\n  if (edad < 0) {\n    throw new RangeError('Edad negativa');\n  }\n}\n",
    reglaDeEslint: 'jsdoc/require-throws',
  },
  {
    regla: 'R-S01 SQL armado con texto',
    archivo: ARCHIVO_DE_DATOS,
    codigo:
      "import { DatabaseSync } from 'node:sqlite';\n\nconst db = new DatabaseSync(':memory:');\n\n/** Busca un socio. */\nexport function buscar(dni: string) {\n  return db.prepare(`SELECT * FROM socio WHERE dni = ${dni}`).get();\n}\n",
    reglaDeEslint: 'no-restricted-syntax',
  },
  {
    regla: 'R-A01 negocio que importa Express',
    archivo: ARCHIVO_DE_NEGOCIO,
    codigo: "import express from 'express';\n\nexport const APLICACION = express();\n",
    reglaDeEslint: 'no-restricted-imports',
  },
  {
    regla: 'R-A01 componente que llama a fetch',
    archivo: ARCHIVO_DE_COMPONENTE,
    codigo:
      "/** Pide los socios. */\nexport function cargar() {\n  return fetch('/api/socios');\n}\n",
    reglaDeEslint: 'no-restricted-globals',
  },
];

describe(
  'configuración de ESLint según la guía de estilo',
  { timeout: TIEMPO_MAXIMO_POR_PRUEBA_MS },
  () => {
    it.each(casosQueLaGuiaRechaza)('rechaza $regla', async ({ archivo, codigo, reglaDeEslint }) => {
      const reglasIncumplidas = await obtenerReglasIncumplidas(codigo, archivo);

      expect(reglasIncumplidas).toContain(reglaDeEslint);
    });

    it('acepta código que cumple la guía', async () => {
      const codigo = [
        "import { SocioInvalidoError } from './errores.ts';",
        '',
        'const EDAD_MINIMA = 16;',
        '',
        '/**',
        ' * Verifica que el socio tenga la edad mínima.',
        ' * @throws {SocioInvalidoError} Si es menor que la edad mínima.',
        ' */',
        'export function validarEdad(edad: number) {',
        '  if (edad < EDAD_MINIMA) {',
        "    throw new SocioInvalidoError('El socio no tiene la edad mínima');",
        '  }',
        '}',
        '',
      ].join('\n');

      const reglasIncumplidas = await obtenerReglasIncumplidas(codigo, ARCHIVO_DE_NEGOCIO);

      expect(reglasIncumplidas).toEqual([]);
    });
  },
);
