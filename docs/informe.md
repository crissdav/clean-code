# Informe de investigación · Tema 3: Código limpio y estándares de codificación

Versión: borrador del 10 de diciembre de 2026 · Equipo del Tema 3

## Carátula

| Dato            | Valor                                                                                                                                                                |
| --------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Universidad     | Universidad Nacional Agraria de la Selva (UNAS)                                                                                                                      |
| Curso           | Diseño Detallado de Software (IS040603), ciclo VI, semestre 2026-II                                                                                                  |
| Unidad          | IV: Diseño de aplicación, integración y calidad (sesiones S27 y S28)                                                                                                 |
| Tema            | 3. Código limpio y estándares de codificación                                                                                                                        |
| Caso de negocio | AgroTienda: gestión de productos de una tienda agropecuaria (supuesto, ver abajo)                                                                                    |
| Integrantes     | Dávila Isidro, Cristopher Leandro · Lopez González, Lourdes Xiomara · Guevara Cuchilla, Juan Alfredo · Diaz Guzman, Nicole Geraldine · Vasquez Serafin, Nicol Angely |
| Docente         | (completar)                                                                                                                                                          |
| Fecha           | Tingo María, diciembre de 2026                                                                                                                                       |

**Supuestos de este borrador (revisar antes de entregar):**

1. **Caso de negocio.** La guía menciona "el caso de negocio asignado en el curso" sin nombrarlo. Se usó una tienda agropecuaria (AgroTienda) con un CRUD de productos. Si el curso asignó otro caso, se cambian la entidad `Producto` y los textos; la guía de estilo, los templates y los casos siguen sirviendo.
2. **Tecnología.** El equipo eligió TypeScript, con un backend en Node.js + Express y un frontend en React. La base de datos es SQLite mediante el módulo `node:sqlite` incluido en Node, para no instalar un servidor de base de datos.
3. **Coherencia con las unidades anteriores.** No se tuvo acceso al modelo de datos ni a los prototipos GUI del equipo; la tabla `producto` y las pantallas son una propuesta mínima que se debe alinear con ellos.
4. **Capturas y enlaces.** Hay dos capturas de la aplicación en `docs/capturas`; las demás capturas, el enlace al repositorio y el enlace al video quedan marcados para completar.

## 1. Introducción y objetivo

El equipo convirtió las buenas prácticas de código limpio en una guía de estilo con 31 reglas identificadas, en templates de código para las tres capas y en un CRUD que cumple la guía sin ninguna violación detectada por la herramienta.

En las unidades anteriores el curso diseñó los datos y la interfaz del caso de negocio. La Unidad IV pide integrarlos en una aplicación mantenible. Un diseño correcto pierde valor si el código que lo implementa es difícil de leer: Martin (2009) señala que el tiempo dedicado a leer código supera con creces al dedicado a escribirlo. Por eso este tema estudia cómo escribir código que otro integrante pueda entender y cambiar sin miedo.

**Objetivo general.** Investigar nomenclatura, estructura, comentarios, estándares de codificación, los principios DRY, KISS y YAGNI y la refactorización continua, y aplicarlos a la prueba de concepto del caso de negocio.

**Objetivos específicos.**

1. Definir los estándares que adopta el equipo y justificar cada uno.
2. Establecer cómo se verifica, de forma automática y en revisión, que el código los cumple.
3. Refactorizar tres fragmentos con malas prácticas y medir qué mejoró.
4. Construir templates por capa y un CRUD funcional que los use.

**Preguntas guía.** ¿Qué estándares adopta el equipo y por qué? ¿Cómo se verifica que el código cumple esos estándares? ¿Qué código del caso se refactorizó y qué mejoró? Se responden en las secciones 4.1, 4.2 y 4.3.

## 2. Marco teórico

El código limpio es código que otra persona puede leer, entender y cambiar con poco esfuerzo; las prácticas que siguen apuntan a ese fin.

### 2.1 Código limpio y mantenibilidad

Martin (2009) define el código limpio como aquel que se lee como prosa bien escrita, hace una sola cosa y no esconde sorpresas. El modelo de calidad ISO/IEC 25010:2023 lo conecta con la **mantenibilidad**, cuyas subcaracterísticas son modularidad, reusabilidad, analizabilidad, modificabilidad y capacidad de ser probado. Este trabajo mide sobre todo la analizabilidad (qué tan rápido se entiende el código) y la modificabilidad (qué tan seguro es cambiarlo).

### 2.2 Nomenclatura

Un buen nombre revela la intención: dice por qué existe la variable, qué hace y cómo se usa, sin necesidad de un comentario (Martin, 2009, cap. 2). Se evitan las letras sueltas, las abreviaturas y los números mágicos. En TypeScript la convención de la comunidad es `camelCase` para variables y funciones, `PascalCase` para tipos, clases y componentes de React, y mayúsculas para constantes; `typescript-eslint` permite exigirla con la regla `naming-convention` (typescript-eslint, s. f.).

### 2.3 Estructura de funciones

Las funciones deben ser pequeñas, hacer una sola cosa y mantener un solo nivel de abstracción (Martin, 2009, cap. 3). La **complejidad ciclomática** de McCabe (1976) cuenta los caminos independientes de una función; mientras más caminos, más pruebas necesita y más difícil es razonar sobre ella. Los errores se comunican con excepciones y no con códigos de retorno, para no mezclar el flujo normal con el manejo de errores (Martin, 2009, cap. 7).

### 2.4 Comentarios

Un comentario no compensa un código confuso. Los comentarios útiles explican el porqué de una decisión, advierten consecuencias o documentan una interfaz pública; los que repiten lo que el código ya dice envejecen mal y terminan mintiendo (Martin, 2009, cap. 4). En TypeScript la documentación pública se escribe con comentarios `/** … */` en formato TSDoc/JSDoc, que el editor muestra al pasar el mouse sobre una función.

### 2.5 Estándares de codificación

Un estándar de codificación es un conjunto de reglas que todo el equipo acepta para que el código parezca escrito por una sola persona. Sommerville (2018) y Pressman (2021) lo ubican dentro de la gestión de la calidad: se define, se comunica y se verifica con revisiones e inspecciones. Hoy esa verificación se automatiza con analizadores estáticos (_linters_) que corren en el editor y en la integración continua.

### 2.6 Principios DRY, KISS y YAGNI

| Principio                          | Enunciado                                                                                          | Riesgo que evita                                        |
| ---------------------------------- | -------------------------------------------------------------------------------------------------- | ------------------------------------------------------- |
| DRY (_Don't Repeat Yourself_)      | Cada conocimiento debe tener una única representación en el sistema (Thomas y Hunt, 2019)          | Corregir un error en una copia y olvidar las demás      |
| KISS (_Keep It Simple_)            | Preferir la solución más simple que resuelve el problema                                           | Diseños que nadie entiende ni puede probar              |
| YAGNI (_You Aren't Gonna Need It_) | No construir una funcionalidad hasta que realmente se necesite (Beck y Andres, 2004; Fowler, 2015) | Código especulativo que hay que mantener sin que aporte |

### 2.7 Refactorización continua

Refactorizar es cambiar la estructura interna del código sin cambiar su comportamiento observable (Fowler, 2018). Se hace en pasos pequeños, cada uno protegido por pruebas automatizadas que confirman que nada se rompió. Fowler llama _code smells_ a los síntomas que indican dónde refactorizar: nombres misteriosos, código duplicado y funciones largas, entre otros. Esos tres son justamente los casos que pide la guía del curso.

## 3. Descripción del caso de negocio

AgroTienda es una tienda agropecuaria de Tingo María que vende semillas, fertilizantes, herramientas y productos veterinarios, y necesita controlar su catálogo y su stock (caso supuesto; reemplazar por el caso asignado).

Hoy el registro se lleva en hojas de cálculo copiadas entre vendedores, lo que produce precios desactualizados y productos agotados sin aviso. La prueba de concepto cubre el proceso central: **gestionar productos**.

| Requisito            | Regla del negocio                                                                                   |
| -------------------- | --------------------------------------------------------------------------------------------------- |
| Registrar producto   | El código es único; el nombre tiene de 1 a 80 caracteres; la categoría es una de las cuatro válidas |
| Consultar productos  | La lista se muestra ordenada por nombre                                                             |
| Actualizar producto  | Solo se actualiza un producto existente; el precio es mayor que cero y el stock no es negativo      |
| Eliminar producto    | Solo se elimina un producto existente                                                               |
| Alerta de reposición | Un producto con 5 unidades o menos aparece en la alerta de "por reponer"                            |

Entidad principal: `Producto` (código, nombre, categoría, precio unitario en soles, stock). Los casos de refactorización usan procesos vecinos del mismo negocio: cálculo del total de una venta con IGV, movimientos de inventario y emisión de boleta o factura.

## 4. Desarrollo

El equipo adoptó 31 reglas con identificador basadas en código limpio, las verifica con Prettier, ESLint, el compilador de TypeScript, jscpd y Vitest, y redujo de 58 a 0 las violaciones de tres fragmentos refactorizados.

### 4.1 Estándares adoptados y justificación

La guía completa está en `GUIA_ESTILO.md` del repositorio. Cada regla tiene un identificador (por ejemplo R-E01) que se cita en revisiones y commits.

| Grupo                            | Reglas | Ejemplos de reglas                                                                                           | Por qué se adoptó                                                                                           |
| -------------------------------- | ------ | ------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------- |
| Nomenclatura (R-N)               | 6      | Dominio en español; `camelCase` y `PascalCase`; constantes con nombre en lugar de números mágicos            | El caso y los usuarios están en español; los nombres del código deben coincidir con los del diseño de datos |
| Formato (R-F)                    | 4      | Líneas de 100 caracteres; formato decidido por Prettier; siempre `===`                                       | Evita discutir formato en revisiones: la herramienta decide                                                 |
| Estructura (R-E)                 | 5      | Máx. 15 sentencias y 40 líneas por función o componente; complejidad ≤ 5; máx. 4 parámetros; prohibido `any` | Límites numéricos que una herramienta puede medir, en lugar de "funciones cortas"                           |
| Comentarios (R-C)                | 4      | `/** … */` en todo elemento exportado; prohibido el código comentado                                         | Documentación uniforme y sin ruido                                                                          |
| Diseño y arquitectura (R-D, R-A) | 5      | DRY, KISS, YAGNI; React no llama a `fetch` fuera de `servicios/`; el negocio no importa Express ni SQLite    | Mantiene separadas presentación, negocio y datos, como pide el miniproducto                                 |
| Seguridad (R-S)                  | 2      | SQL constante con parámetros `?`; configuración en variables de entorno                                      | Previene inyección SQL, un riesgo real del caso 3                                                           |
| Pruebas y versiones (R-P, R-G)   | 5      | Prueba antes de refactorizar; commits pequeños que citan la regla                                            | Hace segura la refactorización continua                                                                     |

**Decisiones descartadas.**

- _JavaScript sin tipos:_ se descartó porque TypeScript en modo `strict` detecta al compilar errores que en JavaScript solo aparecen al ejecutar, y los tipos documentan el contrato entre capas.
- _Un paquete compartido de tipos entre backend y frontend:_ se descartó por KISS. El tipo `Producto` se repite en el frontend con un comentario que explica por qué; para dos aplicaciones pequeñas, el paquete agrega más configuración de la que ahorra.
- _Una capa de repositorio abstracta con varias implementaciones:_ se descartó por YAGNI. Basta una `interface` que define el contrato y una implementación SQLite.

### 4.2 Cómo se verifica el cumplimiento

Un solo comando, `npm run verificar`, ejecuta cinco herramientas en orden; se usa en cuatro momentos: en el editor (extensiones de ESLint y Prettier), antes de cada commit, en GitHub Actions en cada _push_ y en la revisión de código con la lista de la sección 9 de la guía.

| Herramienta                | Qué verifica                                                                              | Ejemplo de regla de la guía                                                                                                        |
| -------------------------- | ----------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| Prettier                   | Formato                                                                                   | R-F01: 100 caracteres por línea                                                                                                    |
| ESLint + typescript-eslint | Nombres, tamaño, complejidad, documentación, `any`, números mágicos, SQL armado con texto | R-E01 = `max-statements` y `max-lines-per-function`; R-E02 = `complexity`; R-S01 = `no-restricted-syntax` sobre `prepare` y `exec` |
| Compilador de TypeScript   | Tipos y variables sin usar                                                                | R-D03 = `noUnusedLocals`                                                                                                           |
| jscpd                      | Bloques duplicados de 5 líneas o más                                                      | R-D01 (DRY)                                                                                                                        |
| Vitest                     | Comportamiento: 38 pruebas                                                                | R-P01 y R-P03                                                                                                                      |

**Evidencia: la herramienta corrigió al propio equipo.** El primer borrador del frontend tenía 8 errores de ESLint que nadie había notado al escribirlo. El hook de estado se llamaba `usarProductos`, y React exige que los hooks empiecen con `use` (5 errores); el formulario tenía 63 líneas; el código HTTP 204 aparecía como número mágico. Al corregirlos, ESLint detectó un problema más sutil: el hook actualizaba el estado dentro de un efecto de forma que provoca renderizados en cascada. El formulario se dividió en `FormularioProducto`, `CamposDeProducto`, `SelectorCategoria` y `Campo`, y se agregó la excepción del prefijo `use` a la regla R-N01.

**Límites de cada herramienta.** ESLint no detecta un nombre válido pero poco expresivo ni código duplicado. En el caso 2, ESLint marcó 16 violaciones pero ninguna sobre la duplicación; jscpd, en cambio, encontró 3 bloques clonados con 29 líneas repetidas. Por eso la guía combina varias herramientas y mantiene la revisión humana.

### 4.3 Casos analizados: antes y después

Los tres fragmentos están en `casos_refactorizacion/`. Para cada uno se escribió primero una prueba que compara el resultado del código original con el refactorizado (R-P03); las 11 pruebas pasan, así que el comportamiento se conservó.

| Caso                | Violaciones ESLint antes → después | Función más larga (líneas) | Líneas duplicadas |
| ------------------- | ---------------------------------- | -------------------------- | ----------------- |
| 1. Nombres ambiguos | 18 → 0                             | 10 → 8                     | 0 → 0             |
| 2. Duplicación      | 16 → 0                             | 17 → 8                     | 16 → 2            |
| 3. Función larga    | 24 → 0                             | 34 → 15                    | 5 → 2             |

Fuente: `npm run medir-casos`. Las reglas más violadas antes fueron números mágicos (13), `console.log` (10), nombres de una letra (9), `==` en lugar de `===` (8) y `any` (6). Las 2 líneas repetidas que quedan en el caso 2 son las llamadas a `validarMovimiento`, que es justamente la lógica extraída.

#### Caso 1: nombres ambiguos y números mágicos

Antes, la función que calcula el total de una venta no dice qué recibe ni qué significa cada número:

```typescript
export function calc(l: any[], d: number, t: number) {
  var x = 0;
  for (var i = 0; i < l.length; i++) {
    x = x + l[i][1] * l[i][2];
  }
  if (t == 1) x = x - x * d;
  if (t == 2) x = x - d;
  var r = x * 1.18;
  return Math.round(r * 100) / 100;
}
```

Después, cada nombre revela su intención, el 1.18 pasa a ser `TASA_IGV`, los tipos de descuento son un `enum` y cada paso es una función con nombre:

```typescript
const TASA_IGV = 0.18;

export enum TipoDeDescuento {
  Ninguno = 0,
  Porcentual = 1,
  MontoFijo = 2,
}

/** Calcula el total a cobrar: subtotal, menos descuento, más IGV. */
export function calcularTotalConIgv(
  lineas: LineaDeVenta[],
  descuento: number,
  tipo: TipoDeDescuento,
): number {
  const subtotalConDescuento = aplicarDescuento(calcularSubtotal(lineas), descuento, tipo);
  return redondearACentimos(subtotalConDescuento * (1 + TASA_IGV));
}
```

Qué mejoró: si la tasa del IGV cambia, se edita una sola constante; `any` se reemplazó por el tipo `LineaDeVenta`, así que el compilador rechaza una línea mal formada (R-N04, R-N05, R-E05).

#### Caso 2: lógica duplicada

Antes, `registrarVenta`, `registrarCompra` y `registrarDevolucion` copiaban las mismas validaciones; compra y devolución eran idénticas. Los errores se informaban con `console.log` y `return false`:

```typescript
export function registrarCompra(inventario: any, codigo: string, cantidad: number) {
  if (inventario[codigo] === undefined) {
    console.log('Error: producto no existe');
    return false;
  }
  if (cantidad <= 0) {
    console.log('Error: cantidad invalida');
    return false;
  }
  inventario[codigo] = inventario[codigo] + cantidad;
  console.log('Movimiento registrado: ' + codigo + ' ' + cantidad);
  return true;
}
// registrarVenta y registrarDevolucion repiten las mismas líneas
```

Después, la validación vive en un solo lugar y compra y devolución se unen en `registrarEntrada`:

```typescript
/** Verifica que el producto exista y que la cantidad sea positiva. */
export function validarMovimiento(inventario: Inventario, codigo: string, cantidad: number) {
  if (!(codigo in inventario)) {
    throw new MovimientoInvalidoError(`El producto ${codigo} no existe`);
  }
  if (cantidad <= 0) {
    throw new MovimientoInvalidoError('La cantidad debe ser mayor que cero');
  }
}

/** Suma al stock las unidades compradas o devueltas por un cliente. */
export function registrarEntrada(inventario: Inventario, codigo: string, cantidad: number) {
  validarMovimiento(inventario, codigo, cantidad);
  inventario[codigo]! += cantidad;
}
```

Qué mejoró: una regla de validación nueva se escribe una vez y no tres (R-D01). El mensaje al usuario ahora lo decide la presentación, porque el negocio lanza una excepción en lugar de imprimir (R-E04, R-A01).

#### Caso 3: función larga con SQL inseguro

Antes, `procesar(db, cliente, items, tipo)` tenía 34 líneas y hacía cinco cosas: validaba, consultaba precios, calculaba el total, descontaba stock y armaba el comprobante. Devolvía códigos de error de -1 a -5 y armaba el SQL concatenando texto:

```typescript
const fila: any = db
  .prepare("SELECT precio_unitario, stock FROM producto WHERE codigo = '" + items[i][0] + "'")
  .get();
if (!fila) return -3;
```

Después, la función principal se lee como un resumen de cinco pasos, cada uno en su propia función:

```typescript
/** Valida la venta, descuenta el stock y devuelve el texto del comprobante. */
export function procesarVenta(
  db: DatabaseSync,
  cliente: string,
  lineas: LineaDeVenta[],
  tipo: string,
): string {
  validarCabeceraDeVenta(cliente, lineas, tipo);
  const subtotal = lineas.reduce(
    (suma, [codigo, cantidad]) => suma + obtenerImporteDeLinea(db, codigo, cantidad),
    0,
  );
  const total = Math.round(subtotal * (1 + TASA_IGV) * CENTIMOS_POR_SOL) / CENTIMOS_POR_SOL;
  descontarStock(db, lineas);
  return armarComprobante(TITULO_POR_COMPROBANTE[tipo]!, cliente, lineas, total);
}
```

Qué mejoró: la función más larga bajó de 34 a 15 líneas; los errores son excepciones con mensaje en lugar de números que el llamador debía recordar; las consultas son constantes con parámetros `?`, y una prueba confirma que un código como `x' OR '1'='1` ya no altera la consulta (R-E01, R-E04, R-S01).

## 5. Miniproducto

El miniproducto es un CRUD de productos con frontend en React y backend en Node.js + Express, todo en TypeScript; pasa las 38 pruebas y `npm run verificar` sin errores, y se probó en el navegador.

### 5.1 Diseño

```mermaid
flowchart TB
  subgraph PRES["Presentación · React (frontend)"]
    P1["componentes/*.tsx · servicios/apiProductos.ts, useProductos.ts"]
  end
  subgraph API["API · Express (backend)"]
    A1["controladorProducto.ts · manejadorDeErrores.ts"]
  end
  subgraph NEG["Negocio"]
    N1["producto.ts · servicioProducto.ts · errores.ts"]
  end
  subgraph DAT["Datos"]
    D1["repositorioProducto.ts"]
  end
  DB[("agrotienda.db · node:sqlite")]
  PRES -- "fetch /api/productos (JSON)" --> API
  API -- "llama al servicio" --> NEG
  NEG -- "llama al repositorio (interface)" --> DAT
  DAT -- "SQL constante con ?" --> DB
  T["plantillas/: presentacion · api · negocio · datos · prueba"] -.-> PRES & API & NEG & DAT
```

_Figura 1. Arquitectura del miniproducto: cada capa solo llama a la de abajo y cada una tiene su template._

React solo conoce el cliente HTTP de `servicios/`; la API solo conoce al servicio; el servicio solo conoce una `interface` que el repositorio cumple, y solo el repositorio toca SQLite. Cada capa tiene su template en `plantillas/`, que ya trae resueltas las reglas de la guía: para agregar una entidad nueva (por ejemplo, Proveedor) se copia el template y se reemplaza `Entidad`.

| Capa         | Archivo                                    | Responsabilidad                                                                                                                  |
| ------------ | ------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------- |
| Presentación | `frontend/src/componentes/*.tsx`           | `TablaProductos`, `FormularioProducto`, `AlertaReposicion` y `Campo`: muestran y capturan datos                                  |
| Presentación | `frontend/src/servicios/`                  | `apiProductos.ts` (cliente HTTP) y `useProductos.ts` (estado de la pantalla)                                                     |
| API          | `backend/src/api/`                         | `ControladorProducto` con un método por endpoint; `manejarErrores` traduce errores del negocio a 400, 404 o 409 en un solo lugar |
| Negocio      | `backend/src/negocio/`                     | `crearProducto` valida con una tabla de 5 reglas; `ServicioProducto` con los casos de uso; errores con nombre                    |
| Datos        | `backend/src/datos/repositorioProducto.ts` | 4 consultas SQL constantes y parametrizadas                                                                                      |
| Composición  | `backend/src/app.ts`                       | Crea repositorio, servicio y rutas e inyecta cada uno en el siguiente                                                            |

### 5.2 Pruebas

| Archivo de pruebas                      | Pruebas | Qué comprueba                                                     |
| --------------------------------------- | ------- | ----------------------------------------------------------------- |
| `backend/test/producto.test.ts`         | 9       | Las reglas de validación y la alerta de reposición                |
| `backend/test/servicioProducto.test.ts` | 6       | Los casos de uso del CRUD, incluido el código duplicado           |
| `backend/test/api.test.ts`              | 6       | Los endpoints con sus códigos HTTP 200, 201, 204, 400, 404 y 409  |
| `frontend/test/*.test.tsx`              | 5       | Formulario, tabla y alerta, como los usa una persona              |
| `casos_refactorizacion/casos.test.ts`   | 11      | Que cada caso refactorizado da el mismo resultado que el original |
| `plantillas/plantilla.test.ts`          | 1       | Que el template de prueba funciona                                |

### 5.3 Capturas de pantalla

- [x] Captura 1 (`docs/capturas/captura_error.png`): formulario con el error "El precio unitario debe ser mayor que cero" y la alerta de reposición.
- [x] Captura 2 (`docs/capturas/captura_lista.png`): lista de productos después de registrar la urea.
      ![Formulario con error de validación](capturas/captura_error.png)

![Lista de productos](capturas/captura_lista.png)

- [ ] Captura 3: terminal con `npm run verificar` en verde.
- [ ] Captura 4: terminal con `npm run medir-casos` mostrando 58 violaciones antes y 0 después.
- [ ] Captura 5: GitHub Actions con el flujo "Calidad del código" aprobado.

## 6. Resultados y conclusiones

**Resultados.**

| Indicador                                                | Resultado                                                                           |
| -------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| Reglas de la guía de estilo                              | 31, de las cuales 15 se verifican con herramientas y el resto en revisión de código |
| Errores de ESLint, TypeScript y jscpd en el miniproducto | 0 (incluidos los templates)                                                         |
| Pruebas automatizadas                                    | 38, todas aprobadas                                                                 |
| Violaciones de ESLint en los casos, antes → después      | 58 → 0                                                                              |
| Función más larga del caso 3                             | 34 → 15 líneas                                                                      |
| Líneas duplicadas del caso 2                             | 16 → 2                                                                              |

**Conclusiones.**

1. Un estándar solo se cumple si se verifica de forma automática. Convertir la guía en reglas de ESLint con límites numéricos permitió detectar 8 errores en el propio código del equipo que nadie había visto.
2. Ninguna herramienta cubre todo: ESLint no vio la duplicación del caso 2, que sí encontró jscpd, y ninguna herramienta juzga si un nombre válido es expresivo. La revisión humana sigue siendo necesaria.
3. Las pruebas son la condición para refactorizar con seguridad. Las 11 pruebas de los casos demostraron que las tres refactorizaciones conservaron el comportamiento.
4. Los templates por capa convierten la guía en algo práctico: una entidad nueva nace cumpliendo las reglas en lugar de corregirse después.
5. DRY, KISS y YAGNI también se contradicen a veces: repetir el tipo `Producto` en el frontend va contra DRY, pero el equipo eligió KISS y dejó escrita la razón.

**Lecciones aprendidas.** (Completar: una por integrante.)

## 7. Referencias

Beck, K., & Andres, C. (2004). _Extreme programming explained: Embrace change_ (2nd ed.). Addison-Wesley.

ESLint. (s. f.). _ESLint documentation_. OpenJS Foundation. https://eslint.org/docs/latest/

Fowler, M. (2015, 26 de mayo). _Yagni_. martinfowler.com. https://martinfowler.com/bliki/Yagni.html

Fowler, M. (2018). _Refactoring: Improving the design of existing code_ (2nd ed.). Addison-Wesley.

International Organization for Standardization. (2023). _ISO/IEC 25010:2023 Systems and software engineering: Systems and software Quality Requirements and Evaluation (SQuaRE): Product quality model_. ISO.

Martin, R. C. (2009). _Clean code: A handbook of agile software craftsmanship_. Prentice Hall.

McCabe, T. J. (1976). A complexity measure. _IEEE Transactions on Software Engineering, SE-2_(4), 308–320. https://doi.org/10.1109/TSE.1976.233837

Meta Platforms. (s. f.). _React documentation_. https://react.dev/

Microsoft. (s. f.). _TypeScript documentation_. https://www.typescriptlang.org/docs/

Prettier. (s. f.). _Prettier documentation: Rationale_. https://prettier.io/docs/rationale

Pressman, R. S., & Maxim, B. R. (2021). _Ingeniería del software: Un enfoque práctico_ (9.ª ed.). McGraw-Hill.

Sommerville, I. (2018). _Ingeniería del software_ (10.ª ed.). Pearson.

Thomas, D., & Hunt, A. (2019). _The pragmatic programmer: Your journey to mastery_ (20th anniversary ed.). Addison-Wesley.

typescript-eslint. (s. f.). _naming-convention_. https://typescript-eslint.io/rules/naming-convention/

_Nota: verificar años y ediciones con los ejemplares que use el equipo._

## 8. Anexos

| Anexo                           | Enlace                                         |
| ------------------------------- | ---------------------------------------------- |
| A. Repositorio del miniproducto | (pegar la URL de GitHub)                       |
| B. Video tutorial               | (pegar el enlace con permiso de visualización) |
| C. Guía de estilo completa      | `GUIA_ESTILO.md` en el repositorio             |
| D. Guion del video              | `docs/guion_video.md` en el repositorio        |
