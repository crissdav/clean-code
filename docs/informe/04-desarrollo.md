# IV. Desarrollo

## 4.1. Estándares adoptados y justificación

Esta sección responde la primera pregunta guía: **¿qué estándares adopta el equipo y por qué?**
La respuesta está en `GUIA_ESTILO.md`, una guía de **35 reglas** agrupadas en diez familias:
nomenclatura (R-N), formato (R-F), estructura de funciones (R-E), comentarios (R-C), diseño (R-D),
arquitectura (R-A), seguridad (R-S), React (R-R), pruebas (R-P) y control de versiones (R-G). Cada
regla tiene un identificador que se cita en los commits y en la revisión, de modo que "incumple
R-E01" no necesita más explicación.

El equipo partió de herramientas de uso general en el ecosistema de TypeScript, porque el valor de
una convención está en que todos la sigan y dejen de discutirla (McConnell, 2004):

- **TypeScript en modo estricto**, porque los tipos hacen explícito el contrato entre capas y
  detectan errores antes de ejecutar (Microsoft, s.f.).
- **ESLint con `typescript-eslint`**, porque convierte casi cualquier regla de la guía, incluidas
  las de nombres, en una comprobación automática (OpenJS Foundation, s.f.; typescript-eslint, s.f.).
- **Prettier**, porque decide el formato sin opciones que discutir (Prettier, s.f.).
- **jscpd**, porque ESLint no detecta código duplicado y DRY es parte del tema (Kucherenko, s.f.).

Los límites numéricos traducen a Martin (2009) en valores medibles: una función tiene como máximo
15 sentencias y 40 líneas (R-E01), complejidad ciclomática 5 y dos niveles de anidamiento (R-E02),
y cuatro parámetros (R-E03). McCabe (1976) propuso 10 como límite; el equipo eligió 5 porque, en un
CRUD pequeño, una función con más caminos casi siempre hace más de una cosa. Al revisar la guía
(tarea T06) se agregó la familia **React (R-R01 a R-R04)** y se pasaron a ESLint cuatro reglas que
antes dependían de una persona, como la separación de capas (R-A01), que ahora impide que el
negocio importe Express, React o SQLite. El criterio fue simple: **lo que puede revisar una máquina
no se deja a la revisión humana**.

## 4.2. Cómo se verifica el cumplimiento

Esta sección responde la segunda pregunta guía: **¿cómo se verifica que el código cumple los
estándares?** El equipo la verifica en cuatro momentos:

1. **En el editor.** Las extensiones de ESLint y Prettier marcan los errores al escribir.
2. **Antes de cada commit.** `npm run verificar` ejecuta en cadena Prettier, ESLint, TypeScript,
   jscpd y las pruebas de Vitest, y se detiene si algo falla. Para que el resultado sea igual en
   las cinco computadoras, la misma orden corre en Docker: `docker compose run --rm calidad`.
3. **En cada push.** GitHub Actions repite la verificación en un servidor limpio y marca el pull
   request en rojo si algo falla (GitHub, s.f.); nada entra a `main` sin la marca verde (R-G02).
4. **En la revisión.** Antes de unir su pull request, el autor repasa con la lista de la sección
   10 de la guía las reglas que ninguna herramienta comprueba; la revisión de otro integrante es
   opcional.

De las 35 reglas, **22 se verifican de forma automática**, total o parcialmente, y **13** con esa
lista, como que los comentarios expliquen el porqué o que no se escriba código que nadie pidió.
Ninguna herramienta detecta un nombre válido pero poco expresivo; por eso la revisión humana sigue
siendo necesaria.

También se probó el verificador. `verificacion/guiaDeEstilo.test.ts` le entrega a ESLint once
fragmentos que incumplen una regla cada uno y exige que los rechace; si alguien debilita una regla,
la prueba falla. Al escribirla se descubrió que R-N03 no se aplicaba a las props declaradas como
funciones, y la verificación encontró cinco incumplimientos que la revisión manual había dejado
pasar. Hoy `npm run verificar` termina en verde con las 111 pruebas del miniproducto (sección 5.2).

## 4.3. Casos analizados: antes y después

Esta sección responde la tercera pregunta guía: **¿qué código se refactorizó y qué mejoró?** Se
analizaron tres fragmentos con problemas típicos, guardados en `casos_refactorizacion/` con una
versión `antes.ts` y otra `despues.ts`. En cada caso se escribió primero una prueba que compara
ambas versiones (Fowler, 2018; R-P03), luego se refactorizó en pasos pequeños y al final se midió
con `npm run medir-casos` (**Tabla 2**). Las 16 pruebas de los casos pasan: el comportamiento no
cambió. Las reglas más violadas al inicio fueron los números mágicos (13), `console.log` en lugar
de excepciones (10) y los nombres de una letra (9).

::: tabla

**Tabla 2.** Métricas de los casos de refactorización antes y después

| Caso                | Violaciones de ESLint | Función más larga (líneas) | Líneas repetidas |
| ------------------- | --------------------- | -------------------------- | ---------------- |
| 1. Nombres ambiguos | 18 → 0                | 10 → 8                     | 0 → 0            |
| 2. Duplicación      | 16 → 0                | 17 → 8                     | 13 → 2           |
| 3. Función larga    | 24 → 0                | 34 → 15                    | 5 → 3            |
| **Total**           | **58 → 0**            | —                          | **18 → 5**       |

_Nota._ Datos de `npm run medir-casos` del 10 de diciembre de 2026. "Líneas repetidas" cuenta las
líneas de 20 caracteres o más que aparecen más de una vez en el archivo.

:::

**Caso 1: nombres ambiguos y números mágicos.** La función que calcula el total a cobrar se llamaba
`calc`, recibía `l`, `d` y `t`, y usaba valores sin nombre, como `1.18` para el IGV:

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

Se renombró todo, el `1.18` pasó a la constante `TASA_IGV`, el tipo de descuento a un `enum` y cada
paso a una función con nombre. La principal, `calcularTotalConIgv`, se lee como una frase:
subtotal, menos descuento, más IGV (R-N03, R-N04, R-N05 y R-E05).

**Caso 2: lógica duplicada.** Tres funciones que modificaban el saldo de clases de cada socio
repetían las mismas validaciones, y dos eran idénticas. jscpd encontró 3 bloques clonados con 29
líneas, el 63 % del archivo; después, la validación vive en una sola función,
`validarMovimiento`, y no queda ningún clon (R-D01). ESLint marcó 16 violaciones, pero ninguna
sobre la duplicación: por eso la guía combina varias herramientas.

**Caso 3: función larga con SQL inseguro.** `procesar` tenía 34 líneas y cinco tareas: validaba,
consultaba precios, calculaba el total, descontaba cupos y armaba el comprobante. Devolvía errores
del `-1` al `-5` y armaba el SQL concatenando texto, lo que permitía la inyección SQL:

```typescript
const fila: any = db
  .prepare("SELECT precio, cupos FROM clase WHERE codigo = '" + items[i][0] + "'")
  .get();
if (!fila) return -3;
```

Cada tarea pasó a su propia función, los códigos numéricos a la excepción
`InscripcionInvalidaError` y las consultas a constantes con parámetros `?`. La función más larga
bajó a 15 líneas y una prueba confirma que `x' OR '1'='1` ya no altera la consulta (R-E01, R-E04 y
R-S01). Los tres casos muestran que los principios se refuerzan: los buenos nombres hacen visible
la duplicación, y dividir una función larga dejó al descubierto un problema de seguridad.
