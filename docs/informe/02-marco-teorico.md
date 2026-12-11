# 2. Marco teórico

Este capítulo reúne los conceptos que sostienen el trabajo del equipo: qué se entiende por código
limpio, cómo se nombran los elementos de un programa, cómo se estructuran las funciones, para qué
sirven los comentarios, qué papel cumplen los estándares de codificación, qué proponen los
principios DRY, KISS y YAGNI, y por qué la refactorización se practica de forma continua. Cada
concepto se relaciona con las reglas de la guía de estilo del proyecto (`GUIA_ESTILO.md`) y con
los casos de refactorización de FitSelva Gym.

## 2.1 Código limpio y mantenibilidad

Un programa no solo se escribe para que lo ejecute una computadora, sino para que otras personas
lo lean, lo entiendan y lo modifiquen. Martin (2009) sostiene que el código limpio es el que se lee
con facilidad, hace una sola cosa bien y deja ver la intención de quien lo escribió. Su argumento
central es económico: el tiempo que se dedica a leer código es mucho mayor que el que se dedica a
escribirlo, de modo que cualquier esfuerzo por hacerlo legible reduce el costo de todos los
cambios posteriores. Cuando el código se desordena, cada nueva funcionalidad tarda más en
agregarse y aumenta el riesgo de introducir errores.

Esta idea coincide con la característica de **mantenibilidad** del modelo de calidad de producto
ISO/IEC 25010 (International Organization for Standardization [ISO], 2023), que la descompone en
modularidad, reusabilidad, analizabilidad, capacidad de ser modificado y capacidad de ser
probado. El código limpio es, en la práctica, la forma de alcanzar estas subcaracterísticas en el
nivel del código fuente. McConnell (2004) llega a una conclusión similar desde la construcción de
software: la principal tarea técnica del programador es gestionar la complejidad, y las buenas
prácticas de codificación existen para mantenerla bajo control.

## 2.2 Nomenclatura

Los nombres son la primera documentación del código. Martin (2009) recomienda que cada nombre
revele su intención, es decir, que explique por qué existe la variable, qué hace la función o
cómo se usa la clase sin necesidad de leer su cuerpo. También desaconseja las abreviaturas
ambiguas, las letras sueltas y los nombres que solo se distinguen por un número o un prefijo.
McConnell (2004) añade que la longitud adecuada de un nombre depende de su alcance: una variable
que vive en muchas líneas necesita un nombre más descriptivo que un índice de un bucle corto.

Otra recomendación de ambos autores es evitar los **números mágicos**, valores literales que
aparecen en el código sin explicar su significado. Un `1.18` escrito directamente en un cálculo
obliga al lector a adivinar que se trata del impuesto general a las ventas; una constante llamada
`TASA_IGV` lo dice de forma explícita y permite cambiar el valor en un solo lugar.

En el proyecto, estas ideas se traducen en las reglas R-N01 a R-N06 de la guía de estilo:
identificadores del dominio en español, funciones nombradas con verbo y complemento, booleanos
formulados como pregunta, prohibición de nombres de una letra y de números mágicos. El caso 1 de
refactorización (`caso1_nombres`) parte precisamente de una función llamada `calc`, con parámetros
`l`, `d` y `t` y un `1.18` sin nombre, para mostrar cuánto cuesta entender un código así.

## 2.3 Estructura de funciones

Martin (2009) propone que las funciones sean pequeñas y que hagan una sola cosa. Una función
cumple esta condición cuando todas sus instrucciones están en el mismo nivel de abstracción y no
es posible extraer de ella otra función con un nombre que no sea una simple repetición del
original. El autor recomienda, además, pocos parámetros, ausencia de efectos secundarios ocultos y
el uso de excepciones en lugar de códigos de error, porque los códigos de retorno como `-1` o
`false` obligan a quien llama a comprobarlos de inmediato y mezclan el manejo del error con la
lógica principal.

Para que estas recomendaciones puedan verificarse, se apoyan en métricas. La más conocida es la
**complejidad ciclomática** de McCabe (1976), que cuenta los caminos independientes que existen
dentro de una función: cada `if`, cada bucle y cada condición lógica añaden un camino. Una
complejidad alta indica que la función es difícil de entender y necesita muchas pruebas para
cubrir todos sus casos. Fowler (2018) identifica la **función larga** como uno de los "olores" de
código más frecuentes y señala que la técnica habitual para corregirla es extraer funciones con
nombres que expliquen cada paso.

La guía de estilo del equipo fija límites concretos en las reglas R-E01 a R-E05: como máximo 15
sentencias y 40 líneas por función, complejidad ciclomática no mayor que 5, anidamiento no mayor
que 2, hasta 4 parámetros y errores señalados con excepciones. El caso 3 (`caso3_funcion_larga`)
analiza una función `procesar` que valida, calcula, actualiza la base de datos y arma el
comprobante al mismo tiempo, y que devuelve códigos de error del `-1` al `-5`.

## 2.4 Comentarios y documentación

Para Martin (2009), un comentario no compensa un código confuso: si un bloque necesita una
explicación para entenderse, lo primero es renombrar o extraer una función. Los comentarios útiles
son los que explican el **porqué** de una decisión, advierten sobre consecuencias o documentan una
interfaz pública; los comentarios que repiten lo que el código ya dice, los que quedan
desactualizados y el código comentado son ruido que confunde al lector. McConnell (2004) coincide
en que el mejor código se documenta a sí mismo mediante buenos nombres y una estructura clara, y
que los comentarios deben reservarse para la intención.

Esta postura no elimina la documentación, sino que la ordena. En TypeScript, el formato TSDoc o
JSDoc (`/** … */`) permite describir funciones exportadas de manera que el editor muestre esa
descripción al usarlas. Las reglas R-C01 a R-C04 de la guía de estilo exigen este comentario en
las funciones exportadas, piden que los comentarios expliquen el porqué y prohíben dejar código
comentado, ya que el historial de Git conserva las versiones anteriores.

## 2.5 Estándares de codificación

Un estándar de codificación es un conjunto de convenciones que un equipo acuerda para escribir el
código de manera uniforme: formato, nombres, estructura y prácticas permitidas o prohibidas.
McConnell (2004) explica que su valor no está en que una convención sea mejor que otra, sino en
que todo el equipo use la misma, porque así se reduce el esfuerzo de leer código ajeno y se
evitan discusiones repetidas. Martin (2009) agrega que, una vez acordadas, las reglas del equipo
deben primar sobre las preferencias personales.

Un estándar solo es útil si se cumple, y para ello conviene automatizar su verificación. Las
herramientas de análisis estático revisan el código sin ejecutarlo: un formateador como Prettier
aplica el formato de manera automática; un _linter_ como ESLint detecta nombres incorrectos,
funciones demasiado largas o complejas y otros problemas; el compilador de TypeScript en modo
estricto verifica los tipos; y un detector de duplicados como jscpd encuentra bloques copiados.
Cuando estas herramientas se ejecutan en la integración continua (en este proyecto, con GitHub
Actions), ningún cambio que incumpla el estándar llega a la rama principal sin que el equipo lo
note. Las secciones 4.1 y 4.2 del informe detallan los estándares adoptados y cómo se verifican.

## 2.6 Principios DRY, KISS y YAGNI

Estos tres principios ayudan a decidir cuánto diseño necesita una solución.

**DRY** (_Don't Repeat Yourself_, "no te repitas") fue formulado por Hunt y Thomas en la primera
edición de _The Pragmatic Programmer_ (1999). En la edición de aniversario, Thomas y Hunt (2019)
precisan que el principio no trata solo de no copiar líneas de código, sino de que cada pieza de
**conocimiento** del sistema tenga una única representación autorizada. Si una regla del negocio
está escrita en varios lugares, tarde o temprano alguien cambiará una copia y olvidará las demás.
Por eso, la duplicación de ideas con código distinto también viola el principio, aunque una
herramienta no la detecte. La regla R-D01 de la guía exige extraer una función o componente a la
segunda copia, y el caso 2 (`caso2_duplicacion`) muestra tres funciones del gimnasio que repiten
las mismas validaciones.

**KISS** (_Keep It Simple, Stupid_, "mantenlo simple") es un principio de diseño de origen
ingenieril, atribuido a la industria aeronáutica, que recomienda preferir la solución más simple
que cumpla el objetivo. En el desarrollo ágil se expresa en la práctica de **diseño simple** de la
programación extrema, que propone hacer lo más sencillo que pueda funcionar y mejorar el diseño
solo cuando haga falta (Beck y Andres, 2004). La regla R-D02 de la guía lo aplica, por ejemplo, al
preferir repetir el tipo `Socio` en el frontend antes que crear un paquete compartido que el
proyecto no necesita.

**YAGNI** (_You Aren't Gonna Need It_, "no lo vas a necesitar") también proviene de la
programación extrema. Fowler (2015) explica que construir una funcionalidad "por si acaso" tiene
varios costos: el de construirla, el de retrasar lo que sí se necesitaba y el de mantenerla, y que
con frecuencia esa funcionalidad termina siendo distinta de la que realmente se pide. El mismo
autor aclara que YAGNI se aplica a las funcionalidades supuestas, no al esfuerzo por mantener el
código fácil de modificar, por lo que no se opone a la refactorización. La regla R-D03 de la guía
pide borrar lo que no se usa y no escribir código para requisitos que nadie pidió.

Los tres principios se equilibran entre sí. Aplicar DRY en exceso puede generar abstracciones
complicadas que contradicen KISS, y anticipar abstracciones "para el futuro" contradice YAGNI. Por
eso la guía del equipo pide extraer código cuando la duplicación es real y no antes.

## 2.7 Refactorización continua

Fowler (2018) define la **refactorización** como un cambio en la estructura interna del software
que lo hace más fácil de entender y más barato de modificar sin alterar su comportamiento
observable. El término se formalizó en la tesis doctoral de Opdyke (1992) y se difundió con la
primera edición del libro de Fowler (1999). La técnica consiste en aplicar una serie de
transformaciones pequeñas, cada una segura por sí sola, como renombrar una variable, extraer una
función o reemplazar un número mágico por una constante. Fowler (2018) organiza estas
transformaciones en un catálogo y las asocia con los "olores de código" que las motivan: nombres
confusos, código duplicado, funciones largas, listas largas de parámetros, entre otros.

La condición indispensable para refactorizar es contar con **pruebas automatizadas**. Si antes del
cambio existe una prueba que fija el comportamiento actual, después del cambio basta con volver a
ejecutarla para comprobar que nada se rompió. Esta es la regla R-P03 de la guía de estilo, y es el
procedimiento que siguen los tres casos de `casos_refactorizacion/`: cada uno tiene una versión
"antes" y una "después", y una prueba que verifica que ambas producen los mismos resultados.

La refactorización es **continua** porque no se reserva para una etapa especial del proyecto,
sino que forma parte del trabajo diario. Fowler (2018) recomienda refactorizar justo antes de
agregar una funcionalidad, para que el cambio resulte fácil, y justo después, para dejar el código
en mejor estado del que se encontró. Martin (2009) resume esta actitud con la "regla del boy
scout": dejar el código un poco más limpio cada vez que se toca. En la programación extrema, la
refactorización constante es la práctica que permite mantener un diseño simple a medida que el
sistema crece (Beck y Andres, 2004).

## 2.8 Síntesis: de la teoría a las reglas del proyecto

La tabla 1 resume cómo cada concepto de este capítulo se convierte en reglas verificables de la
guía de estilo y en qué caso de refactorización se observa.

**Tabla 1**
_Relación entre conceptos teóricos, reglas de la guía de estilo y casos de refactorización_

| Concepto                   | Autores de referencia                       | Reglas de la guía    | Caso donde se observa                |
| -------------------------- | ------------------------------------------- | -------------------- | ------------------------------------ |
| Nomenclatura               | Martin (2009); McConnell (2004)             | R-N01 a R-N06        | Caso 1: nombres                      |
| Estructura de funciones    | Martin (2009); McCabe (1976); Fowler (2018) | R-E01 a R-E05        | Caso 3: función larga                |
| Comentarios                | Martin (2009); McConnell (2004)             | R-C01 a R-C04        | Casos 1, 2 y 3                       |
| Estándares de codificación | McConnell (2004); ISO (2023)                | R-F01 a R-F04, R-G02 | Verificación con `npm run verificar` |
| DRY                        | Thomas y Hunt (2019)                        | R-D01                | Caso 2: duplicación                  |
| KISS                       | Beck y Andres (2004)                        | R-D02                | Casos 1, 2 y 3                       |
| YAGNI                      | Fowler (2015); Beck y Andres (2004)         | R-D03                | Casos 1, 2 y 3                       |
| Refactorización continua   | Opdyke (1992); Fowler (2018); Martin (2009) | R-P03, R-G01         | Casos 1, 2 y 3                       |

_Nota._ Elaboración propia a partir de la guía de estilo del equipo (`GUIA_ESTILO.md`).

---

<!-- Referencias de este capítulo: copiarlas a 07-referencias.md (tarea T23). -->

## Referencias usadas en este capítulo

Beck, K., y Andres, C. (2004). _Extreme programming explained: Embrace change_ (2.ª ed.).
Addison-Wesley.

Fowler, M. (1999). _Refactoring: Improving the design of existing code_. Addison-Wesley.

Fowler, M. (2015, 26 de mayo). _Yagni_. martinfowler.com.
https://martinfowler.com/bliki/Yagni.html

Fowler, M. (2018). _Refactoring: Improving the design of existing code_ (2.ª ed.).
Addison-Wesley.

Hunt, A., y Thomas, D. (1999). _The pragmatic programmer: From journeyman to master_.
Addison-Wesley.

International Organization for Standardization. (2023). _Systems and software engineering —
Systems and software Quality Requirements and Evaluation (SQuaRE) — Product quality model_
(ISO/IEC 25010:2023).

Martin, R. C. (2009). _Clean code: A handbook of agile software craftsmanship_. Prentice Hall.

McCabe, T. J. (1976). A complexity measure. _IEEE Transactions on Software Engineering, SE-2_(4),
308–320. https://doi.org/10.1109/TSE.1976.233837

McConnell, S. (2004). _Code complete_ (2.ª ed.). Microsoft Press.

Opdyke, W. F. (1992). _Refactoring object-oriented frameworks_ [Tesis doctoral, University of
Illinois at Urbana-Champaign].

Thomas, D., y Hunt, A. (2019). _The pragmatic programmer: Your journey to mastery_ (ed. 20.º
aniversario). Addison-Wesley.
