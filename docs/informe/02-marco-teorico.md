# 2. Marco teórico

Este capítulo resume los conceptos que sostienen el trabajo del equipo y los relaciona con las
reglas de la guía de estilo del proyecto (`GUIA_ESTILO.md`) y con los casos de refactorización de
FitSelva Gym.

## 2.1 Código limpio y mantenibilidad

El código se escribe para que lo ejecute una computadora, pero sobre todo para que otras personas
lo lean y lo modifiquen. Martin (2009) define el código limpio como el que se lee con facilidad,
hace una sola cosa y deja ver la intención de su autor; como se lee muchas más veces de las que se
escribe, hacerlo legible abarata todos los cambios posteriores. Esta idea corresponde a la
**mantenibilidad** del modelo ISO/IEC 25010 (International Organization for Standardization
[ISO], 2023), que incluye la facilidad para analizar, modificar y probar el software. McConnell
(2004) coincide en que la principal tarea técnica del programador es controlar la complejidad.

## 2.2 Nomenclatura

Los nombres son la primera documentación del código. Martin (2009) pide que cada nombre revele su
intención y desaconseja las letras sueltas y las abreviaturas ambiguas. Ambos autores rechazan
los **números mágicos**: un `1.18` en un cálculo obliga a adivinar que es el IGV, mientras que una
constante `TASA_IGV` lo dice y permite cambiarlo en un solo lugar (McConnell, 2004). En la guía,
estas ideas son las reglas R-N01 a R-N06, y el caso 1 de refactorización las ilustra.

## 2.3 Estructura de funciones

Según Martin (2009), una función debe ser pequeña, hacer una sola cosa, recibir pocos parámetros
y señalar los errores con excepciones en lugar de códigos como `-1`, que mezclan el manejo del
error con la lógica principal. La **complejidad ciclomática** de McCabe (1976) cuenta los caminos
independientes de una función: mientras más caminos, más difícil es entenderla y probarla. Fowler
(2018) llama "función larga" a uno de los olores de código más frecuentes y lo corrige extrayendo
funciones con nombre. La guía fija límites medibles en las reglas R-E01 a R-E05 (15 sentencias,
40 líneas, complejidad 5 y 4 parámetros como máximo); el caso 3 los pone a prueba.

## 2.4 Comentarios y documentación

Un comentario no compensa un código confuso: si un bloque necesita explicación, primero se
renombra o se extrae una función (Martin, 2009). Los comentarios útiles explican el **porqué** de
una decisión o documentan una interfaz pública; los que repiten el código o quedan desactualizados
son ruido (McConnell, 2004). Las reglas R-C01 a R-C04 exigen documentar con `/** … */` las
funciones exportadas y prohíben dejar código comentado.

## 2.5 Estándares de codificación

Un estándar de codificación es un conjunto de convenciones que el equipo acuerda para escribir de
manera uniforme. Su valor no está en que una convención sea mejor que otra, sino en que todos usen
la misma, lo que reduce el esfuerzo de leer código ajeno (McConnell, 2004). Para que se cumpla,
conviene automatizar su verificación con herramientas de análisis estático que se ejecutan en
cada cambio; las secciones 4.1 y 4.2 detallan cuáles adoptó el equipo.

## 2.6 Principios DRY, KISS y YAGNI

**DRY** ("no te repitas") fue formulado por Hunt y Thomas (1999): cada pieza de conocimiento debe
tener una sola representación en el sistema. Thomas y Hunt (2019) precisan que se trata de no
duplicar conocimiento, no solo líneas; el caso 2 lo aplica (regla R-D01). **KISS** recomienda la
solución más simple que funcione, como el diseño simple de la programación extrema (Beck y
Andres, 2004; regla R-D02). **YAGNI** ("no lo vas a necesitar") advierte que construir algo "por
si acaso" cuesta construirlo, mantenerlo y retrasar lo que sí se pidió (Fowler, 2015; regla
R-D03). Los tres se equilibran: aplicar DRY en exceso puede crear abstracciones que contradicen
KISS y YAGNI.

## 2.7 Refactorización continua

**Refactorizar** es cambiar la estructura interna del software para hacerlo más fácil de entender
y de modificar sin alterar su comportamiento observable (Fowler, 2018). El término se formalizó en
la tesis de Opdyke (1992) y se difundió con Fowler (1999). Consiste en transformaciones pequeñas y
seguras, como renombrar o extraer una función, y exige **pruebas automatizadas** que confirmen que
nada cambió (regla R-P03). Es continua porque forma parte del trabajo diario: se refactoriza antes
y después de cada cambio (Fowler, 2018), siguiendo la "regla del boy scout" de dejar el código más
limpio de lo que se encontró (Martin, 2009).

La tabla 1 resume cómo cada concepto se convierte en reglas de la guía y dónde se observa.

**Tabla 1**
_Relación entre conceptos, reglas de la guía de estilo y casos de refactorización_

| Concepto                   | Reglas de la guía    | Dónde se observa    |
| -------------------------- | -------------------- | ------------------- |
| Nomenclatura               | R-N01 a R-N06        | Caso 1              |
| Estructura de funciones    | R-E01 a R-E05        | Caso 3              |
| Comentarios                | R-C01 a R-C04        | Casos 1, 2 y 3      |
| Estándares de codificación | R-F01 a R-F04, R-G02 | `npm run verificar` |
| DRY, KISS y YAGNI          | R-D01 a R-D03        | Caso 2 (DRY); todos |
| Refactorización continua   | R-P03, R-G01         | Casos 1, 2 y 3      |

_Nota._ Elaboración propia a partir de `GUIA_ESTILO.md`.
