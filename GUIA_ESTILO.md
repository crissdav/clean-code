# Guía de estilo y estándares de codificación del equipo

**Proyecto:** FitSelva Gym (miniproducto del Tema 3, Unidad IV)
**Tecnología:** TypeScript · Node.js + Express (backend) · React (frontend) · **Versión:** 2.1

Esta guía traduce los principios de código limpio (Martin, 2009) a reglas
concretas y verificables. Cada regla tiene un identificador (`R-xx`) que se cita
en revisiones de código, commits y en el informe. La columna "Verificación" dice
qué herramienta la controla; "Revisión" significa que la controla una persona con la lista de la
sección 10.

La guía tiene **35 reglas**. **22** se verifican de forma automática, total o parcialmente,
con Prettier, ESLint, TypeScript, jscpd o GitHub Actions; las **13** restantes las repasa el
autor del pull request con la lista de la sección 10 (y un compañero, si se le pide revisar). Cuando una regla se puede automatizar sin agregar
dependencias nuevas, se automatiza: lo que revisa una máquina no se discute en revisión.

## 1. Estándares que adopta el equipo y por qué

| Estándar                                 | Qué aporta                                             | Por qué lo adoptamos                                                    |
| ---------------------------------------- | ------------------------------------------------------ | ----------------------------------------------------------------------- |
| **TypeScript en modo `strict`**          | Tipos verificados al compilar                          | Detecta errores antes de ejecutar y documenta los contratos entre capas |
| **ESLint** + `typescript-eslint`         | Reglas de nombres, tamaño, complejidad y documentación | Es el estándar de facto en el ecosistema JavaScript/TypeScript          |
| **Prettier**                             | Formato automático                                     | El formato no se discute en revisión: lo decide la herramienta          |
| **TSDoc/JSDoc**                          | Formato único para documentar                          | El editor lo muestra al pasar el mouse; ESLint exige que exista         |
| **Código limpio** (Martin, 2009)         | Nombres, funciones pequeñas, errores                   | Base teórica del tema y de la bibliografía del sílabo                   |
| **DRY, KISS, YAGNI**                     | Criterios para decidir cuánto diseñar                  | Evitan duplicar, complicar o construir lo que no se pidió               |
| **jscpd**                                | Detección de código duplicado                          | ESLint no detecta duplicación; jscpd sí                                 |
| **Vitest** + Testing Library + Supertest | Pruebas del negocio, la API y los componentes          | Una sola herramienta de pruebas para backend y frontend                 |

## 2. Nomenclatura (R-N)

| ID    | Regla                                                                                                                                                                                                                 | Correcto                                              | Incorrecto                  | Verificación                                        |
| ----- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------- | --------------------------- | --------------------------------------------------- |
| R-N01 | Identificadores del dominio en **español** (con tildes solo en textos para el usuario); palabras del lenguaje y de librerías quedan en inglés. Excepción: los hooks de React empiezan con `use` porque React lo exige | `fechaVencimiento`, `useSocios`                       | `fecVenc`, `usarSocios`     | Revisión + `react-hooks`                            |
| R-N02 | `camelCase` para variables, funciones y archivos de módulo; `PascalCase` para tipos, clases, enums y componentes (y sus archivos `.tsx`); `MAYUSCULAS` para constantes de módulo                                      | `ServicioSocio`, `TASA_IGV`                           | `servicio_socio`, `tasaIgv` | ESLint `naming-convention`                          |
| R-N03 | Funciones con **verbo + complemento**; booleanos como pregunta; props de eventos con `al` + verbo                                                                                                                     | `registrarSocio()`, `requiereRenovacion`, `alGuardar` | `socio()`, `flag`, `onSave` | ESLint `naming-convention` (props `on…`) + revisión |
| R-N04 | Prohibidos nombres de una letra y abreviaturas no estándar (salvo `_` y `e` en eventos)                                                                                                                               | `for (const linea of lineas)`                         | `l`, `x`, `calc`            | ESLint `id-length`                                  |
| R-N05 | Ningún número mágico: todo valor con significado va en una constante con nombre                                                                                                                                       | `HTTP_CREADO = 201`                                   | `res.status(201)`           | ESLint `no-magic-numbers`                           |
| R-N06 | Errores terminan en `Error` y extienden de `Error`                                                                                                                                                                    | `CodigoDuplicadoError`                                | `CodigoDuplicado`           | ESLint `no-restricted-syntax`                       |

## 3. Formato (R-F)

| ID    | Regla                                                                                   | Verificación                              |
| ----- | --------------------------------------------------------------------------------------- | ----------------------------------------- |
| R-F01 | Líneas de hasta **100 caracteres**, sangría de 2 espacios, comillas simples, coma final | Prettier                                  |
| R-F02 | El formato lo decide Prettier; no se comenta en revisión                                | `npm run formato`                         |
| R-F03 | Imports ordenados: Node, librerías, propios; separados por una línea en blanco          | Revisión                                  |
| R-F04 | Siempre `===` y `!==`; nunca `var`; `const` si la variable no se reasigna               | ESLint `eqeqeq`, `no-var`, `prefer-const` |

## 4. Estructura de funciones, clases y componentes (R-E)

| ID    | Regla                                                                                                                                                          | Límite                                               | Verificación                                      |
| ----- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------- | ------------------------------------------------- |
| R-E01 | Una función o componente hace **una sola cosa**                                                                                                                | Máx. **15 sentencias** y **40 líneas**               | ESLint `max-statements`, `max-lines-per-function` |
| R-E02 | Poca ramificación                                                                                                                                              | Complejidad ciclomática **≤ 5**, anidamiento **≤ 2** | ESLint `complexity`, `max-depth`                  |
| R-E03 | Pocos parámetros; si hacen falta más, use un objeto con tipo                                                                                                   | Máx. **4**                                           | ESLint `max-params`                               |
| R-E04 | Los errores se señalan con **excepciones**, nunca con códigos (`-1`, `false`) ni `console.log`. Solo el servidor registra con `console.info` y `console.error` | —                                                    | ESLint `no-console` + revisión                    |
| R-E05 | Prohibido `any`: los datos entre capas tienen un tipo o interfaz                                                                                               | —                                                    | ESLint `no-explicit-any` + `tsc --strict`         |

## 5. Comentarios y documentación (R-C)

| ID    | Regla                                                                                                                              | Verificación                                         |
| ----- | ---------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| R-C01 | Toda función, clase y método exportado tiene comentario `/** … */` de una línea que dice **qué hace**; si lanza errores, `@throws` | ESLint `jsdoc/require-jsdoc`, `jsdoc/require-throws` |
| R-C02 | Los comentarios explican **por qué**, nunca repiten **qué** hace el código                                                         | Revisión                                             |
| R-C03 | Si un bloque necesita un comentario para entenderse, primero se renombra o se extrae una función                                   | Revisión                                             |
| R-C04 | Prohibido dejar código comentado: para eso está Git                                                                                | Revisión                                             |

## 6. Diseño (R-D), arquitectura (R-A) y seguridad (R-S)

| ID    | Regla                                                                                                                                                                                                                    | Verificación                                                                                                     |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------- |
| R-D01 | **DRY**: una regla del negocio se escribe en un solo lugar; a la segunda copia se extrae una función o componente                                                                                                        | `jscpd` + revisión                                                                                               |
| R-D02 | **KISS**: la solución más simple que pase las pruebas. Ejemplo: el tipo `Socio` del frontend se repite en lugar de crear un paquete compartido                                                                           | Revisión                                                                                                         |
| R-D03 | **YAGNI**: no se escribe código para requisitos que nadie pidió; lo que no se usa se borra                                                                                                                               | `tsc` (`noUnusedLocals`) + revisión                                                                              |
| R-A01 | **Presentación** (React) solo muestra y captura datos y llama a la API desde `servicios/`; la **API** solo traduce HTTP ↔ servicio; **negocio** no importa Express, React ni `node:sqlite`; **datos** no contiene reglas | ESLint `no-restricted-imports` (negocio) y `no-restricted-globals` (`fetch` en componentes y páginas) + revisión |
| R-A02 | Las dependencias se reciben por el constructor (inyección), no se crean dentro de la clase                                                                                                                               | Revisión                                                                                                         |
| R-S01 | SQL siempre como constante con parámetros `?`; prohibido concatenar o interpolar texto en `prepare`/`exec`                                                                                                               | ESLint `no-restricted-syntax`                                                                                    |
| R-S02 | Ninguna clave, puerto ni ruta de producción escrita en el código: se leen de variables de entorno                                                                                                                        | Revisión                                                                                                         |

## 7. React (R-R)

| ID    | Regla                                                                                                                                                            | Correcto                                           | Incorrecto                        | Verificación         |
| ----- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------- | --------------------------------- | -------------------- |
| R-R01 | Un componente exportado por archivo, con el mismo nombre que el archivo y exportación con nombre; los auxiliares pequeños van en el mismo archivo sin exportarse | `export function TablaSocios` en `TablaSocios.tsx` | `export default function Tabla()` | Revisión             |
| R-R02 | Las props se declaran en una `interface` cuyo nombre empieza con `Propiedades` e identifica al componente; nada de props sin tipo                                | `interface PropiedadesTabla`                       | `function Tabla(props: any)`      | `tsc` + revisión     |
| R-R03 | Los hooks se llaman solo en el nivel superior del componente y los efectos declaran todas sus dependencias                                                       | `useEffect(cargar, [cargar])`                      | `if (abierto) useState()`         | ESLint `react-hooks` |
| R-R04 | Cada elemento de una lista tiene una `key` estable tomada del dominio, nunca el índice del arreglo                                                               | `<tr key={socio.dni}>`                             | `<tr key={indice}>`               | Revisión             |

## 8. Pruebas (R-P) y control de versiones (R-G)

| ID    | Regla                                                                                                                        |
| ----- | ---------------------------------------------------------------------------------------------------------------------------- |
| R-P01 | Cada regla del negocio y cada endpoint tiene al menos una prueba.                                                            |
| R-P02 | La prueba se describe en español (`'rechaza un código duplicado'`) y tiene tres bloques: preparar, actuar, verificar.        |
| R-P03 | Antes de refactorizar se escribe una prueba que fije el comportamiento actual; después debe seguir pasando.                  |
| R-G01 | Commits pequeños, en imperativo, que citan la regla cuando es refactorización: `refactor: extrae validarMovimiento (R-D01)`. |
| R-G02 | Ningún cambio entra a `main` si `npm run verificar` falla (lo comprueba GitHub Actions).                                     |

## 9. Cómo se verifica el cumplimiento

1. **En el editor:** las extensiones de ESLint y Prettier de VS Code marcan y corrigen al guardar.
2. **Antes de cada commit:** `npm run verificar` ejecuta, en orden: Prettier, ESLint, el compilador de TypeScript, jscpd y Vitest.
3. **En cada push:** GitHub Actions (`.github/workflows/calidad.yml`) repite la verificación y marca en rojo el pull request si falla; por acuerdo del equipo, no se une hasta que esté en verde.
4. **En la revisión de código:** antes de unir su pull request, el autor repasa las reglas marcadas "Revisión" con la lista de la sección 10. La revisión de un compañero es opcional y usa la misma lista.

| Herramienta | Qué detecta                                                                                                                                                | Qué no detecta                                    |
| ----------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------- |
| Prettier    | Formato                                                                                                                                                    | Nada más                                          |
| ESLint      | Nombres, tamaño, complejidad, documentación y `@throws`, `any`, números mágicos, SQL armado con texto, imports prohibidos entre capas, reglas de los hooks | Nombres válidos pero poco expresivos, duplicación |
| TypeScript  | Tipos incorrectos, variables sin usar                                                                                                                      | Errores de lógica                                 |
| jscpd       | Bloques duplicados de 5 líneas o más                                                                                                                       | Duplicación de ideas con código distinto          |
| Vitest      | Comportamiento incorrecto                                                                                                                                  | Mal diseño que funciona                           |

## 10. Lista de revisión de código

- [ ] ¿Los nombres se entienden sin leer el cuerpo de la función? (R-N01, R-N03)
- [ ] ¿Alguna lógica aparece copiada en dos lugares? (R-D01)
- [ ] ¿Hay algo construido "para el futuro" que hoy no se usa? (R-D03)
- [ ] ¿Un componente React contiene reglas del negocio? (R-A01)
- [ ] ¿La capa de datos contiene reglas del negocio? (R-A01)
- [ ] ¿Cada componente exportado está en su propio archivo y sus listas usan una `key` del dominio? (R-R01, R-R04)
- [ ] ¿Alguna clave, puerto o ruta de producción está escrita en el código? (R-S02)
- [ ] ¿Los comentarios dicen por qué y no qué? (R-C02)
- [ ] ¿El cambio tiene pruebas y `npm run verificar` pasa? (R-P01, R-G02)
