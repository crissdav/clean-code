# 4. Desarrollo

## 4.1 Estándares adoptados y justificación

Esta sección responde la primera pregunta guía: **¿qué estándares adopta el equipo y por qué?**
La respuesta está escrita en `GUIA_ESTILO.md`, una guía de **35 reglas** agrupadas en diez
familias: nomenclatura (R-N), formato (R-F), estructura de funciones (R-E), comentarios (R-C),
diseño (R-D), arquitectura (R-A), seguridad (R-S), React (R-R), pruebas (R-P) y control de
versiones (R-G). Cada regla tiene un identificador que se cita en los commits, en la revisión de
código y en este informe, de modo que un comentario como "incumple R-E01" no necesita más
explicación.

El equipo no inventó sus estándares: partió de los que ya usa el ecosistema de TypeScript y los
ajustó a los principios de código limpio. McConnell (2004) señala que el valor de una convención
no está en que sea mejor que otra, sino en que todo el equipo la siga y deje de discutirla. Por
eso se eligieron herramientas de uso general que aplican las reglas por sí solas:

- **TypeScript en modo estricto**, porque los tipos hacen explícito el contrato entre capas y
  detectan errores antes de ejecutar el programa (Microsoft, s.f.).
- **ESLint con `typescript-eslint`**, porque permite convertir casi cualquier regla de la guía
  en una comprobación automática, incluidas las de nombres (OpenJS Foundation, s.f.;
  typescript-eslint, s.f.).
- **Prettier**, porque decide el formato sin opciones que discutir; su filosofía es,
  precisamente, poner fin a los debates de estilo (Prettier, s.f.).
- **jscpd**, porque ESLint no detecta código duplicado y el principio DRY es parte del tema
  (Kucherenko, s.f.).

Los límites numéricos traducen las recomendaciones de Martin (2009) a valores que una
herramienta puede medir. Una función tiene como máximo 15 sentencias y 40 líneas (R-E01), una
complejidad ciclomática de 5 y dos niveles de anidamiento (R-E02), y cuatro parámetros (R-E03).
McCabe (1976) propuso 10 como límite superior de complejidad; el equipo eligió 5 porque el
miniproducto es un CRUD pequeño, donde una función con más caminos casi siempre está haciendo
más de una cosa. Las reglas de nombres (R-N01 a R-N06) siguen la idea de que un nombre debe
revelar su intención (Martin, 2009): identificadores del dominio en español, verbos para las
funciones, preguntas para los booleanos y ningún número mágico.

Durante la revisión de la guía (tarea T06) se hicieron tres cambios. Primero, se agregó la
familia **React (R-R01 a R-R04)**, que faltaba aunque la mitad del código es una interfaz en
React: un componente exportado por archivo, props con tipo, las reglas de los hooks y claves
estables en las listas. Segundo, se pasaron a ESLint cuatro reglas que antes dependían solo del
revisor: los nombres de las clases de error (R-N06), las props de eventos con `al` en lugar de
`on` (R-N03), la obligación de documentar con `@throws` las funciones que lanzan errores (R-C01)
y la separación de capas (R-A01), que ahora impide que la capa de negocio importe Express, React
o SQLite y que un componente llame a `fetch`. Tercero, se aclaró que el servidor sí puede
registrar con `console.info` y `console.error`, algo que la configuración ya permitía pero la
guía no decía.

El criterio detrás de estos cambios fue simple: **lo que puede revisar una máquina no se deja a
la revisión humana**. Así, la revisión de código se concentra en lo que ninguna herramienta
juzga bien, como si un nombre es expresivo o si una abstracción es necesaria.

## 4.2 Cómo se verifica el cumplimiento

Esta sección responde la segunda pregunta guía: **¿cómo se verifica que el código cumple los
estándares?** Una guía que nadie comprueba se olvida pronto, así que el equipo la verifica en
cuatro momentos, cada uno más estricto que el anterior:

1. **En el editor.** Las extensiones de ESLint y Prettier marcan los errores mientras se escribe
   y corrigen el formato al guardar.
2. **Antes de cada commit.** La orden `npm run verificar` ejecuta en cadena Prettier, ESLint, el
   compilador de TypeScript, jscpd y las pruebas de Vitest; si cualquiera falla, la orden se
   detiene con un error. Para que el resultado sea igual en las cinco computadoras, la misma
   verificación corre dentro de Docker con `docker compose run --rm calidad`.
3. **En cada push.** GitHub Actions repite `npm run verificar` en un servidor limpio y marca el
   pull request en rojo si algo falla (GitHub, s.f.). Por acuerdo del equipo, ningún cambio entra
   a `main` sin esa marca en verde (R-G02).
4. **En la revisión de código.** Otro integrante revisa las reglas que ninguna herramienta puede
   comprobar con la lista de la sección 10 de la guía.

De las 35 reglas, **22 se verifican de forma automática**, total o parcialmente, y las **13**
restantes quedan a cargo del revisor; entre ellas están el orden de los imports, que los
comentarios expliquen el porqué y no el qué, y que no se escriba código para requisitos que nadie
pidió. Cada herramienta cubre una parte distinta: Prettier controla el formato; ESLint, los
nombres, el tamaño y la complejidad de las funciones, la documentación, el uso de `any`, los
números mágicos, el SQL armado con texto y las dependencias entre capas; TypeScript, los tipos y
las variables sin usar; jscpd, los bloques duplicados de cinco líneas o más, y Vitest, el
comportamiento. Ninguna detecta, en cambio, un nombre válido pero poco expresivo, y por eso la
revisión humana sigue siendo necesaria.

Para que la verificación sea confiable, también se probó el verificador. La prueba
`verificacion/guiaDeEstilo.test.ts` (tarea T14) le entrega a ESLint once fragmentos de código que
incumplen una regla de la guía cada uno, y exige que ESLint los rechace con la regla esperada;
además, comprueba que un fragmento que cumple la guía pasa sin errores. Si alguien desactiva o
debilita una regla en `eslint.config.js`, esa prueba falla y el cambio no puede entrar a `main`.

Esta prueba resultó útil desde el primer día. Al escribirla, se descubrió que la regla nueva de
R-N03 no se aplicaba a las props declaradas como funciones, porque ESLint las clasifica como
métodos y no como propiedades; sin la prueba, la regla habría parecido activa sin hacer nada. Del
mismo modo, al activar las reglas nuevas, la verificación encontró cinco incumplimientos que la
revisión manual había dejado pasar: cuatro funciones de los casos de refactorización que lanzaban
errores sin documentarlos con `@throws` y una clase de error del frontend cuyo nombre no
terminaba en `Error`. Se corrigieron sin cambiar ninguna de las métricas de la sección 4.3.
Después de estos ajustes, `npm run verificar` termina en verde con 67 pruebas aprobadas.

## 4.3 Casos analizados: antes y después

Esta sección responde la tercera pregunta guía: **¿qué código se refactorizó y qué mejoró?** Se
analizaron tres fragmentos del dominio del gimnasio, cada uno con un problema típico de código
sucio: nombres ambiguos, lógica duplicada y una función larga. Los tres están en la carpeta
`casos_refactorizacion/` del repositorio, con una versión `antes.ts` y otra `despues.ts`.

### Método

Para cada caso se siguieron los mismos pasos, de acuerdo con la refactorización segura que
describe Fowler (2018) y con la regla R-P03 de la guía de estilo:

1. **Fijar el comportamiento.** Antes de tocar el código se escribió una prueba que ejecuta la
   versión original y la refactorizada con los mismos datos y exige que den el mismo resultado.
2. **Refactorizar en pasos pequeños.** Se renombró, se extrajeron funciones y constantes, y se
   reemplazaron los códigos de error por excepciones, ejecutando la prueba después de cada cambio.
3. **Medir.** Con `npm run medir-casos` se contaron, en cada versión, las violaciones de ESLint, la
   longitud de la función más larga y las líneas repetidas; con `npm run duplicados-caso2` se midió
   la duplicación del caso 2 con jscpd.

Las 16 pruebas de `casos_refactorizacion/casos.test.ts` pasan, lo que confirma que en los tres
casos el comportamiento observable no cambió. Las pruebas cubren tanto los datos válidos como los
inválidos: en el caso 3, por ejemplo, se comprueba que cada uno de los cinco códigos de error de la
versión original (del `-1` al `-5`) corresponde ahora a una excepción, y que una inscripción
rechazada no descuenta ningún cupo.

### Resultados generales

**Tabla 2**
_Métricas de los casos de refactorización antes y después_

| Caso                | Violaciones de ESLint | Función más larga (líneas) | Líneas repetidas |
| ------------------- | --------------------- | -------------------------- | ---------------- |
| 1. Nombres ambiguos | 18 → 0                | 10 → 8                     | 0 → 0            |
| 2. Duplicación      | 16 → 0                | 17 → 8                     | 13 → 2           |
| 3. Función larga    | 24 → 0                | 34 → 15                    | 5 → 3            |
| **Total**           | **58 → 0**            | —                          | **18 → 5**       |

_Nota._ Datos obtenidos con `npm run medir-casos` el 10 de diciembre de 2026. "Líneas repetidas"
cuenta las líneas de 20 caracteres o más que aparecen más de una vez en el archivo.

Las 58 violaciones de las versiones originales se concentraron en pocas reglas, como muestra la
tabla 3. Los números mágicos y el uso de `console.log` para informar errores fueron los problemas
más frecuentes, seguidos de los nombres de una sola letra.

**Tabla 3**
_Reglas de ESLint más violadas en las versiones originales_

| Regla de ESLint                       | Regla de la guía | Violaciones |
| ------------------------------------- | ---------------- | ----------- |
| `@typescript-eslint/no-magic-numbers` | R-N05            | 13          |
| `no-console`                          | R-E04            | 10          |
| `id-length`                           | R-N04            | 9           |
| `eqeqeq`                              | R-F04            | 8           |
| `@typescript-eslint/no-explicit-any`  | R-E05            | 6           |
| `jsdoc/require-jsdoc`                 | R-C01            | 5           |
| `no-var`                              | R-F04            | 3           |
| `no-restricted-syntax` (SQL)          | R-S01            | 2           |
| `max-statements`                      | R-E01            | 1           |
| `complexity`                          | R-E02            | 1           |

_Nota._ Datos obtenidos con `npm run medir-casos`.

### Caso 1: nombres ambiguos y números mágicos

**El problema.** La función calcula el total que se cobra a un socio por su membresía y otros
servicios, pero nada en ella lo dice. Se llama `calc`, sus parámetros son `l`, `d` y `t`, accede a
los datos por posición (`l[i][1]`, `l[i][2]`) y usa valores sin explicar: `1` y `2` para el tipo de
descuento y `1.18` para el IGV.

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

**La refactorización.** Se renombraron la función y sus parámetros, se crearon las constantes
`TASA_IGV` y `CENTIMOS_POR_SOL`, el tipo de descuento pasó a ser un `enum` y el tipo `any` se
reemplazó por `LineaDeCobro`. Cada paso del cálculo se extrajo a una función con nombre
(`calcularSubtotal`, `aplicarDescuento` y `redondearACentimos`), de modo que la función principal
se lee como una frase:

```typescript
const TASA_IGV = 0.18;

export enum TipoDeDescuento {
  Ninguno = 0,
  Porcentual = 1,
  MontoFijo = 2,
}

/** Calcula el total a cobrar al socio: subtotal, menos descuento, más IGV. */
export function calcularTotalConIgv(
  lineas: LineaDeCobro[],
  descuento: number,
  tipo: TipoDeDescuento,
): number {
  const subtotalConDescuento = aplicarDescuento(calcularSubtotal(lineas), descuento, tipo);
  return redondearACentimos(subtotalConDescuento * (1 + TASA_IGV));
}
```

**Qué mejoró.** Las violaciones bajaron de 18 a 0. La función ya se entiende sin leer su cuerpo; si
el IGV cambia, se modifica una sola constante; y el compilador rechaza una línea de cobro mal
formada, cosa que con `any` era imposible. Reglas aplicadas: R-N03, R-N04, R-N05 y R-E05.

### Caso 2: lógica duplicada

**El problema.** El saldo de clases grupales de cada socio se modificaba con tres funciones:
`registrarAsistencia`, `registrarCompraDePaquete` y `registrarBonificacion`. Las tres repetían las
mismas validaciones, y las dos últimas eran idénticas. Además, los errores se informaban con
`console.log` y `return false`, de modo que quien llamaba a la función no sabía qué había fallado.

```typescript
export function registrarCompraDePaquete(saldos: any, dni: string, clases: number) {
  if (saldos[dni] === undefined) {
    console.log('Error: socio no existe');
    return false;
  }
  if (clases <= 0) {
    console.log('Error: cantidad invalida');
    return false;
  }
  saldos[dni] = saldos[dni] + clases;
  console.log('Movimiento registrado: ' + dni + ' ' + clases);
  return true;
}
// registrarAsistencia y registrarBonificacion repiten estas mismas validaciones
```

**La refactorización.** Las validaciones se extrajeron a `validarMovimiento`, que lanza la excepción
`MovimientoInvalidoError` con un mensaje claro. La compra de paquete y la bonificación, que hacían
exactamente lo mismo, se unieron en `registrarIngresoDeClases`:

```typescript
/** Verifica que el socio exista y que la cantidad de clases sea positiva. */
export function validarMovimiento(saldos: SaldoDeClases, dni: string, clases: number) {
  if (!(dni in saldos)) {
    throw new MovimientoInvalidoError(`El socio ${dni} no existe`);
  }
  if (clases <= 0) {
    throw new MovimientoInvalidoError('La cantidad de clases debe ser mayor que cero');
  }
}

/** Suma al saldo las clases compradas en un paquete o regaladas como bonificación. */
export function registrarIngresoDeClases(saldos: SaldoDeClases, dni: string, clases: number) {
  validarMovimiento(saldos, dni, clases);
  saldos[dni]! += clases;
}
```

**Qué mejoró.** Las violaciones bajaron de 16 a 0 y la función más larga pasó de 17 a 8 líneas.
jscpd encontró en la versión original 3 bloques clonados con 29 líneas repetidas, el 63 % del
archivo; en la versión refactorizada no encontró ninguno. Las 2 líneas repetidas que
todavía cuenta `medir-casos` son las llamadas a `validarMovimiento`, es decir, el uso de la lógica
extraída y no una copia de ella. Ahora una regla de validación nueva se escribe una sola vez, y
mostrar el mensaje al usuario queda a cargo de la capa de presentación. Reglas aplicadas: R-D01,
R-E04 y R-A01.

Este caso deja además una lección sobre las herramientas: ESLint marcó 16 violaciones en el
archivo original, pero ninguna sobre la duplicación, que era su problema principal. Por eso la guía
combina ESLint con jscpd y con la revisión de un compañero.

### Caso 3: función larga con SQL inseguro

**El problema.** La función `procesar(db, cliente, items, tipo)` inscribe a un cliente en clases
grupales y tiene 34 líneas en las que hace cinco cosas distintas: valida los datos, consulta
precios y cupos, calcula el total con IGV, descuenta los cupos y arma el comprobante. Comunica los
errores con números del `-1` al `-5`, que quien la llama debe recordar, y construye las consultas
SQL concatenando texto, lo que permite la inyección SQL:

```typescript
const fila: any = db
  .prepare("SELECT precio, cupos FROM clase WHERE codigo = '" + items[i][0] + "'")
  .get();
if (!fila) return -3;
```

**La refactorización.** Cada responsabilidad se extrajo a una función propia
(`validarCabeceraDeInscripcion`, `obtenerImporteDeLinea`, `descontarCupos` y `armarComprobante`).
Los códigos numéricos se reemplazaron por la excepción `InscripcionInvalidaError` con mensajes
descriptivos, y las consultas pasaron a ser constantes con parámetros `?`. La función principal
quedó como un resumen de los pasos:

```typescript
/** Valida la inscripción a clases grupales, descuenta los cupos y devuelve el comprobante. */
export function procesarInscripcion(
  db: DatabaseSync,
  cliente: string,
  lineas: LineaDeInscripcion[],
  tipo: string,
): string {
  validarCabeceraDeInscripcion(cliente, lineas, tipo);
  const subtotal = lineas.reduce(
    (suma, [codigo, cupos]) => suma + obtenerImporteDeLinea(db, codigo, cupos),
    0,
  );
  const total = Math.round(subtotal * (1 + TASA_IGV) * CENTIMOS_POR_SOL) / CENTIMOS_POR_SOL;
  descontarCupos(db, lineas);
  return armarComprobante(TITULO_POR_COMPROBANTE[tipo]!, cliente, lineas, total);
}
```

**Qué mejoró.** Las violaciones bajaron de 24 a 0 y la función más larga pasó de 34 a 15 líneas.
Cada función puede probarse por separado, y el código que llama a `procesarInscripcion` recibe un
mensaje de error comprensible en lugar de un número. El cambio más importante es de seguridad: una
prueba confirma que un código de clase malicioso como `x' OR '1'='1` ya no altera la consulta.
Reglas aplicadas: R-E01, R-E02, R-E04 y R-S01.

### Síntesis

En los tres casos, la refactorización eliminó todas las violaciones de la guía (de 58 a 0), redujo
la longitud de la función más larga en cada archivo y mantuvo intacto el comportamiento, como
demuestran las pruebas. Los casos muestran también que los principios del marco teórico se
refuerzan entre sí: los buenos nombres (caso 1) hacen evidente la duplicación; extraer la lógica
repetida (caso 2) aplica DRY sin crear abstracciones innecesarias, y dividir una función larga
(caso 3) no solo la vuelve legible, sino que deja al descubierto un problema de seguridad que
estaba oculto entre sus 34 líneas.
