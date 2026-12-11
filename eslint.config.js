// Reglas de la guía de estilo convertidas en reglas de ESLint (ver GUIA_ESTILO.md).
import js from '@eslint/js';
import jsdoc from 'eslint-plugin-jsdoc';
import reactHooks from 'eslint-plugin-react-hooks';
import globals from 'globals';
import tseslint from 'typescript-eslint';

const reglasDeLaGuia = {
  // R-N: nomenclatura
  '@typescript-eslint/naming-convention': [
    'error',
    { selector: 'default', format: ['camelCase'], leadingUnderscore: 'allow' },
    {
      selector: 'variable',
      modifiers: ['const', 'global'],
      format: ['camelCase', 'UPPER_CASE', 'PascalCase'],
    },
    { selector: 'function', format: ['camelCase', 'PascalCase'] },
    { selector: 'typeLike', format: ['PascalCase'] },
    { selector: 'class', format: ['PascalCase'] },
    { selector: 'enumMember', format: ['PascalCase'] },
    {
      // R-N03: las props de eventos empiezan con "al" + verbo, no con "on" (alGuardar, no onSave)
      selector: ['typeProperty', 'typeMethod'],
      filter: { regex: '^on[A-Z]', match: true },
      format: ['camelCase'],
      custom: { regex: '^on[A-Z]', match: false },
    },
    { selector: ['objectLiteralProperty', 'typeProperty'], format: null },
    { selector: 'import', format: null },
  ],
  'id-length': ['error', { min: 2, properties: 'never', exceptions: ['_', 'e'] }],
  '@typescript-eslint/no-magic-numbers': [
    'error',
    {
      ignore: [0, 1, -1],
      ignoreEnums: true,
      ignoreReadonlyClassProperties: true,
      ignoreTypeIndexes: true,
    },
  ],
  // R-E: estructura de funciones
  'max-lines-per-function': ['error', { max: 40, skipBlankLines: true, skipComments: true }],
  'max-statements': ['error', 15],
  complexity: ['error', 5],
  'max-params': ['error', 4],
  'max-depth': ['error', 2],
  // R-C: documentación
  'jsdoc/require-jsdoc': [
    'error',
    {
      publicOnly: true,
      require: { FunctionDeclaration: true, ClassDeclaration: true, MethodDefinition: true },
    },
  ],
  'jsdoc/require-throws': 'error',
  'no-restricted-syntax': [
    'error',
    {
      // R-S01: prohibido armar SQL con texto variable
      selector:
        'CallExpression[callee.property.name=/^(prepare|exec)$/] > :matches(TemplateLiteral[expressions.length>0], BinaryExpression)',
      message: 'R-S01: use una consulta constante con parámetros "?"',
    },
    {
      // R-N06: toda clase que extiende de un error termina en "Error"
      selector: 'ClassDeclaration[superClass.name=/Error$/][id.name!=/Error$/]',
      message: 'R-N06: el nombre de una clase de error termina en "Error"',
    },
  ],
  // R-D03 y buenas prácticas generales
  '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
  // R-F04: comparaciones estrictas y sin var
  eqeqeq: 'error',
  'no-var': 'error',
  'prefer-const': 'error',
  'no-console': ['error', { allow: ['info', 'error'] }],
  '@typescript-eslint/no-explicit-any': 'error',
};

export default tseslint.config(
  {
    ignores: [
      '**/node_modules',
      '**/dist',
      'casos_refactorizacion/*/antes.ts',
      '.github/modernize/',
      // El video es animación (tiempos y posiciones en cuadros): no es código del producto.
      'video/',
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ['**/*.{ts,tsx}'],
    plugins: { jsdoc, 'react-hooks': reactHooks },
    languageOptions: { globals: { ...globals.node, ...globals.browser } },
    rules: { ...reglasDeLaGuia, ...reactHooks.configs.recommended.rules },
  },
  {
    // R-A01: la capa de negocio no depende de Express, React ni SQLite
    files: ['backend/src/negocio/**', 'plantillas/negocio.plantilla.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: ['express', 'react', 'react-dom', 'node:sqlite'].map((nombre) => ({
            name: nombre,
            message: 'R-A01: la capa de negocio no importa frameworks ni la base de datos',
          })),
        },
      ],
    },
  },
  {
    // R-A01: los componentes y las páginas React no llaman a la API directamente; usan servicios/
    files: ['frontend/src/componentes/**', 'frontend/src/paginas/**'],
    rules: {
      'no-restricted-globals': [
        'error',
        { name: 'fetch', message: 'R-A01: llame a la API desde frontend/src/servicios/' },
      ],
    },
  },
  {
    files: ['scripts/**/*.mjs'],
    languageOptions: { globals: globals.node },
  },
  {
    // Las pruebas y la configuración pueden usar datos literales y bloques largos.
    files: ['**/test/**', '**/*.test.{ts,tsx}', '**/*.config.{ts,js}'],
    rules: {
      '@typescript-eslint/no-magic-numbers': 'off',
      'max-lines-per-function': 'off',
      'jsdoc/require-jsdoc': 'off',
    },
  },
);
