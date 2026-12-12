# II. Marco teórico

## 2.1. Código limpio y mantenibilidad

El código se escribe para que lo ejecute una computadora, pero sobre todo para que otras personas
lo lean y lo modifiquen. Martin (2009) define el código limpio como el que se lee con facilidad,
hace una sola cosa y deja ver la intención de su autor. Esta idea corresponde a la
**mantenibilidad** del modelo ISO/IEC 25010 (International Organization for Standardization
[ISO], 2023): la facilidad para analizar, modificar y probar el software. McConnell (2004)
coincide en que la principal tarea técnica del programador es controlar la complejidad.

## 2.2. Nomenclatura, funciones y comentarios

Los nombres son la primera documentación del código: cada uno debe revelar su intención, sin
letras sueltas, abreviaturas ambiguas ni **números mágicos**, como un `1.18` que obliga a adivinar
que es el IGV (Martin, 2009; McConnell, 2004). Una función debe ser pequeña, hacer una sola cosa,
recibir pocos parámetros y señalar los errores con excepciones en lugar de códigos como `-1`
(Martin, 2009). La **complejidad ciclomática** de McCabe (1976) cuenta sus caminos independientes:
mientras más caminos, más difícil es entenderla y probarla. Un comentario no compensa un código
confuso; los útiles explican el **porqué** de una decisión, y los que repiten el código son ruido
(McConnell, 2004).

## 2.3. Estándares de codificación

Un estándar de codificación es un conjunto de convenciones que el equipo acuerda para escribir de
manera uniforme. Su valor no está en que una convención sea mejor que otra, sino en que todos usen
la misma, lo que reduce el esfuerzo de leer código ajeno (McConnell, 2004). Para que se cumpla,
conviene verificarlo con herramientas de análisis estático en cada cambio (sección 4.2).

## 2.4. DRY, KISS, YAGNI y refactorización continua

**DRY** ("no te repitas") pide que cada pieza de conocimiento tenga una sola representación en el
sistema (Hunt y Thomas, 1999; Thomas y Hunt, 2019). **KISS** recomienda la solución más simple que
funcione (Beck y Andres, 2004), y **YAGNI** ("no lo vas a necesitar") advierte que construir algo
"por si acaso" cuesta construirlo, mantenerlo y retrasar lo que sí se pidió (Fowler, 2015). Los
tres se equilibran: aplicar DRY en exceso crea abstracciones que contradicen a los otros dos.

**Refactorizar** es cambiar la estructura interna del software sin alterar su comportamiento
observable (Fowler, 2018), un término formalizado por Opdyke (1992) y difundido por Fowler (1999).
Se hace en pasos pequeños, protegidos por **pruebas automatizadas**, y es continua porque forma
parte del trabajo diario: dejar el código más limpio de lo que se encontró (Martin, 2009). La
**Tabla 1** relaciona cada concepto con las reglas de la guía del equipo.

::: tabla

**Tabla 1.** Relación entre conceptos, reglas de la guía de estilo y casos de refactorización

| Concepto                   | Reglas de la guía    | Dónde se observa    |
| -------------------------- | -------------------- | ------------------- |
| Nomenclatura               | R-N01 a R-N06        | Caso 1              |
| Estructura de funciones    | R-E01 a R-E05        | Caso 3              |
| Comentarios                | R-C01 a R-C04        | Casos 1, 2 y 3      |
| Estándares de codificación | R-F01 a R-F04, R-G02 | `npm run verificar` |
| DRY, KISS y YAGNI          | R-D01 a R-D03        | Caso 2 (DRY); todos |
| Refactorización continua   | R-P03, R-G01         | Casos 1, 2 y 3      |

_Nota._ Elaboración propia a partir de `GUIA_ESTILO.md`.

:::
