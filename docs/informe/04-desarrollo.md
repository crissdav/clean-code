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
4. **En la revisión de código.** Antes de unir su pull request, el autor repasa las reglas que
   ninguna herramienta puede comprobar con la lista de la sección 10 de la guía; la revisión de
   otro integrante es opcional y usa la misma lista.

De las 35 reglas, **22 se verifican de forma automática**, total o parcialmente, y las **13**
restantes se controlan con esa lista; entre ellas están el orden de los imports, que los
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
Después de estos ajustes, `npm run verificar` termina en verde; hoy, con el login incluido, pasa
las 111 pruebas del miniproducto (sección 5.2).

## 4.3 Casos analizados: antes y después

Esta sección responde la tercera pregunta guía: **¿qué código se refactorizó y qué mejoró?** Se
analizaron tres fragmentos del gimnasio con problemas típicos de código sucio, guardados en
`casos_refactorizacion/` con una versión `antes.ts` y otra `despues.ts`. En cada caso se escribió
primero una prueba que compara ambas versiones con los mismos datos (Fowler, 2018; regla R-P03),
luego se refactorizó en pasos pequeños y al final se midió con `npm run medir-casos`. Las 16
pruebas de `casos.test.ts` pasan, con datos válidos e inválidos: el comportamiento no cambió.

**Tabla 2**
_Métricas de los casos de refactorización antes y después_

| Caso                | Violaciones de ESLint | Función más larga (líneas) | Líneas repetidas |
| ------------------- | --------------------- | -------------------------- | ---------------- |
| 1. Nombres ambiguos | 18 → 0                | 10 → 8                     | 0 → 0            |
| 2. Duplicación      | 16 → 0                | 17 → 8                     | 13 → 2           |
| 3. Función larga    | 24 → 0                | 34 → 15                    | 5 → 3            |
| **Total**           | **58 → 0**            | —                          | **18 → 5**       |

_Nota._ Datos de `npm run medir-casos` del 10 de diciembre de 2026. "Líneas repetidas" cuenta las
líneas de 20 caracteres o más que aparecen más de una vez en el archivo.

**Tabla 3**
_Reglas más violadas en las versiones originales_

| Regla de ESLint (regla de la guía)                    | Violaciones |
| ----------------------------------------------------- | ----------- |
| `no-magic-numbers`: números mágicos (R-N05)           | 13          |
| `no-console`: errores con `console.log` (R-E04)       | 10          |
| `id-length`: nombres de una letra (R-N04)             | 9           |
| `eqeqeq`: `==` en lugar de `===` (R-F04)              | 8           |
| `no-explicit-any`: tipo `any` (R-E05)                 | 6           |
| Otras: documentación, `var`, SQL, tamaño, complejidad | 12          |

_Nota._ Datos de `npm run medir-casos`.

### Caso 1: nombres ambiguos y números mágicos

La función que calcula el total a cobrar a un socio se llamaba `calc`, recibía `l`, `d` y `t`,
leía los datos por posición y usaba valores sin nombre, como `1.18` para el IGV:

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

Se renombró todo, el `1.18` pasó a la constante `TASA_IGV`, el tipo de descuento a un `enum` y
`any` al tipo `LineaDeCobro`. Cada paso se extrajo a una función con nombre (`calcularSubtotal`,
`aplicarDescuento` y `redondearACentimos`), y la principal, `calcularTotalConIgv`, se lee como una
frase: subtotal, menos descuento, más IGV. Si el IGV cambia, se edita una sola constante (R-N03, R-N04, R-N05 y R-E05).

### Caso 2: lógica duplicada

Tres funciones modificaban el saldo de clases grupales de cada socio (`registrarAsistencia`,
`registrarCompraDePaquete` y `registrarBonificacion`) y repetían las mismas validaciones; las dos
últimas eran idénticas. Los errores se avisaban con `console.log` y `return false`. Después, la
validación vive en una sola función y las dos idénticas se unieron:

```typescript
export function validarMovimiento(saldos: SaldoDeClases, dni: string, clases: number) {
  if (!(dni in saldos)) {
    throw new MovimientoInvalidoError(`El socio ${dni} no existe`);
  }
  if (clases <= 0) {
    throw new MovimientoInvalidoError('La cantidad de clases debe ser mayor que cero');
  }
}
```

jscpd encontró en la versión original 3 bloques clonados con 29 líneas, el 63 % del archivo; en
la nueva, ninguno. Las 2 líneas repetidas que quedan son las llamadas a `validarMovimiento`. Una
regla nueva se escribe ahora una sola vez (R-D01), y el mensaje al usuario lo decide la
presentación (R-E04, R-A01). El caso deja una lección: ESLint marcó 16 violaciones, pero ninguna
sobre la duplicación; por eso la guía combina varias herramientas con la revisión humana.

### Caso 3: función larga con SQL inseguro

`procesar(db, cliente, items, tipo)` tenía 34 líneas y hacía cinco cosas: validaba, consultaba
precios, calculaba el total, descontaba cupos y armaba el comprobante. Devolvía errores del `-1`
al `-5` y armaba el SQL concatenando texto, lo que permitía la inyección SQL:

```typescript
const fila: any = db
  .prepare("SELECT precio, cupos FROM clase WHERE codigo = '" + items[i][0] + "'")
  .get();
if (!fila) return -3;
```

Cada responsabilidad pasó a su propia función (`validarCabeceraDeInscripcion`,
`obtenerImporteDeLinea`, `descontarCupos` y `armarComprobante`), los códigos numéricos se
cambiaron por la excepción `InscripcionInvalidaError` y las consultas son constantes con
parámetros `?`. La función más larga bajó a 15 líneas, cada paso se puede probar por separado y una
prueba confirma que `x' OR '1'='1` ya no altera la consulta (R-E01, R-E02, R-E04 y R-S01).

### Síntesis

La refactorización eliminó las 58 violaciones, acortó la función más larga de cada caso y mantuvo
el comportamiento. Los casos muestran además que los principios se refuerzan: los buenos nombres
hacen visible la duplicación, y dividir una función larga dejó al descubierto un problema de
seguridad oculto entre sus 34 líneas.
