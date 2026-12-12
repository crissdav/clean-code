# Guion del video con IA · Tema 3: Código limpio y estándares de codificación

**Duración objetivo:** 10 minutos (la guía pide entre 8 y 12).
**Producción:** Leandro, al final del trabajo (tarea T25 del plan), cuando el informe esté listo y el miniproducto probado.
**Formato:** escenas animadas con Remotion (carpeta [`video/`](../video/)) + la narración de Claude con una sola voz de IA, que se presenta como narrador y nombra a cada integrante con lo que hizo (`npm run voces`, con edge-tts). Un clip real 🎤 grabado después reemplaza a la voz generada.

> **Importante sobre la guía:** el video debe mostrar a **todos los integrantes con voz y pantalla visible**.
> Por eso el guion incluye un clip real de cada uno (15 a 30 segundos, con su voz y su pantalla).
> La IA puede narrar las transiciones y la explicación general, pero no reemplazar esos clips.

## Cómo usar este guion

1. Cada escena tiene: **tiempo**, **narración** (texto para la voz de IA o para el integrante),
   **en pantalla** (qué se graba) y **texto sobreimpreso** (títulos cortos).
2. Las escenas marcadas con 🎤 las graba el integrante indicado con su voz y su pantalla
   (OBS Studio o la grabación de Meet). El resto lo narra la IA.
3. Las grabaciones de pantalla se hacen con el proyecto corriendo en Docker y con el código
   **final** del repositorio (si cambian nombres de archivos, se actualiza este guion).
4. Ritmo de la voz de IA: unas 130 palabras por minuto, en español neutro.

## Resumen de escenas

| #   | Parte de la guía          | Tiempo       | Voz               | Qué se ve                                       |
| --- | ------------------------- | ------------ | ----------------- | ----------------------------------------------- |
| 1   | Presentación              | 0:00 – 0:45  | IA                | Portada animada y README                        |
| 2   | Presentación              | 0:45 – 1:30  | 🎤 Los cinco      | Cada integrante se presenta (5 s c/u) y su área |
| 3   | Problema                  | 1:30 – 2:30  | IA                | Los tres `antes.ts`                             |
| 4   | Problema                  | 2:30 – 3:15  | 🎤 Lourdes        | `npm run medir-casos` con 58 violaciones        |
| 5   | Enfoque · estándares      | 3:15 – 4:15  | 🎤 Juan           | `GUIA_ESTILO.md` y `eslint.config.js`           |
| 6   | Enfoque · refactorización | 4:15 – 5:30  | IA + 🎤 Lourdes   | `antes.ts` vs `despues.ts` y la prueba          |
| 7   | Demostración · capas      | 5:30 – 6:45  | 🎤 Nicole         | Backend por capas y templates                   |
| 8   | Demostración · app        | 6:45 – 8:00  | 🎤 Nicol          | Landing, login y socios: crear, error, alerta   |
| 9   | Demostración · verificar  | 8:00 – 9:00  | 🎤 Leandro        | Docker, `calidad` en verde y GitHub Actions     |
| 10  | Cierre                    | 9:00 – 10:00 | IA + 🎤 Los cinco | Lecciones y despedida                           |

---

## Escena 1 · Portada (0:00 – 0:45) · Voz IA

**En pantalla:** portada con el logo de la UNAS, título del tema y nombres; luego el README del repo.
**Texto sobreimpreso:** "Código limpio y estándares de codificación · Diseño Detallado de Software · UNAS 2026-II"

> Cuando cinco personas escriben un mismo sistema, cada una tiene su propia forma de nombrar,
> de ordenar y de comentar el código. Con el tiempo, ese sistema se vuelve difícil de leer y
> de cambiar. En este video mostramos cómo nuestro equipo adoptó un estándar de codificación,
> cómo lo verificamos de forma automática y qué mejoró al refactorizar código con malas
> prácticas, usando como caso FitSelva Gym, un gimnasio de Tingo María.

## Escena 2 · El equipo (0:45 – 1:30) · 🎤 Los cinco

**En pantalla:** cada integrante con su cámara o su pantalla abierta en la carpeta de su área.
**Texto sobreimpreso:** nombre y área de cada uno.

- **Leandro:** "Soy Cristopher Leandro Dávila; coordiné el repositorio, Docker y la integración."
- **Lourdes:** "Soy Lourdes Lopez; investigué el tema y refactoricé los casos."
- **Juan:** "Soy Juan Guevara; armé la guía de estilo y las herramientas de verificación."
- **Nicole:** "Soy Nicole Diaz; desarrollé el backend por capas y sus templates."
- **Nicol:** "Soy Nicol Vasquez; desarrollé la interfaz en React: la landing, el login y la pantalla de socios."

## Escena 3 · El problema (1:30 – 2:30) · Voz IA

**En pantalla:** `caso1_nombres/antes.ts`, `caso2_duplicacion/antes.ts` y `caso3_funcion_larga/antes.ts`,
resaltando las líneas problemáticas.
**Texto sobreimpreso:** "Nombres ambiguos · Duplicación · Funciones largas"

> Partimos de tres fragmentos con malas prácticas muy comunes. En el primero, una función
> llamada `calc` recibe parámetros `l`, `d` y `t`: nadie sabe qué calcula sin leerla entera.
> En el segundo, la misma validación está copiada en tres funciones que manejan las clases
> grupales de cada socio; si cambia una regla, hay que acordarse de cambiarla en los tres
> lugares. En el tercero, una sola función valida, calcula, arma una consulta SQL concatenando
> texto y guarda en la base de datos, y cuando algo falla devuelve un número del -1 al -5 que
> nadie recuerda qué significa. Hace demasiadas cosas, y además es vulnerable a inyección SQL.

## Escena 4 · Medir el problema (2:30 – 3:15) · 🎤 Lourdes

**En pantalla:** terminal con `docker compose run --rm calidad npm run medir-casos`, enfocando
la columna "antes".
**Texto sobreimpreso:** "58 violaciones antes de refactorizar"

> No queríamos decir "este código es feo" sin pruebas. Por eso medimos. Este script pasa
> el linter de nuestra guía sobre cada caso: antes de refactorizar hay 58 violaciones en
> total, una función de 34 líneas y 13 líneas duplicadas en el segundo caso. Lo que más se
> repite son los números mágicos, con 13 casos, y los `console.log` para avisar errores, con 10.
> Estos números son nuestro punto de partida.

## Escena 5 · Los estándares que adoptamos (3:15 – 4:15) · 🎤 Juan

**En pantalla:** `GUIA_ESTILO.md` (tabla de reglas con sus códigos y la sección de React), luego
`eslint.config.js` mostrando `complexity`, `max-lines-per-function` y la regla que impide que la
capa de negocio importe Express, y al final `npm run verificar` fallando a propósito con una
función que lanza un error sin `@throws`.
**Texto sobreimpreso:** "35 reglas · 22 verificadas automáticamente"

> Nuestra guía tiene 35 reglas: nombres, formato, funciones, comentarios, diseño, arquitectura,
> seguridad, React, pruebas y Git. Cada una tiene un código, como R-E01, y una razón. Los límites
> salen de Clean Code de Robert Martin: funciones de máximo 40 líneas, complejidad de 5 y cuatro
> parámetros como máximo. Nuestro criterio fue: lo que puede revisar una máquina, no se le deja
> a una persona. Por eso 22 reglas las comprueban ESLint, Prettier, TypeScript y jscpd, incluso
> que la capa de negocio no dependa de Express. Y para confiar en el verificador, también lo
> probamos: si alguien desactiva una regla, una prueba falla y `npm run verificar` se pone en rojo.

## Escena 6 · Refactorizar sin romper (4:15 – 5:30) · Voz IA + 🎤 Lourdes

**En pantalla:** vista dividida de VS Code, `antes.ts` a la izquierda y `despues.ts` a la derecha,
para los tres casos; luego `casos.test.ts` en verde.
**Texto sobreimpreso:** "58 → 0 violaciones"

**Voz IA:**

> Refactorizar es cambiar la estructura del código sin cambiar lo que hace. `calc` se dividió en
> `calcularSubtotal`, `aplicarDescuento` y `calcularTotalConIgv`, con nombres que se explican
> solos, y el 1.18 pasó a ser la constante `TASA_IGV`. La validación duplicada quedó en una sola
> función, `validarMovimiento`, y la compra de paquete y la bonificación, que eran idénticas, se
> unieron en una. Y la función larga de 34 líneas se dividió en pasos pequeños: la más larga
> ahora tiene 15, los errores son excepciones con mensaje y la consulta SQL es parametrizada.

**🎤 Lourdes (pantalla con las pruebas):**

> Antes de tocar nada, escribimos pruebas que comparan el resultado de la versión antigua con
> la nueva, con datos correctos y también con datos inválidos. Son 16 pruebas, y mientras estén
> en verde sabemos que no rompimos nada. Al terminar, las violaciones bajaron de 58 a cero.

## Escena 7 · Arquitectura y templates (5:30 – 6:45) · 🎤 Nicole

**Tono:** conversación entre amigos; las capas se explican comparándolas con el gimnasio.
**Texto sobreimpreso:** "Presentación · Negocio · Datos"

| Tiempo | En pantalla                                                                      | Narración (Nicole)                                                                                                                                                                                                  |
| ------ | -------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 5:30   | Cámara de Nicole, o VS Code con el árbol de `backend/src`                        | "Ya, chicos, imagínense el gimnasio por dentro. Hay una recepción, hay un entrenador que sabe todas las reglas y hay un archivador donde se guardan las fichas. Nuestro sistema está armado igualito: por capas."   |
| 5:42   | Se resalta la carpeta `api/` y luego `controladorSocio.ts`                       | "La **API** es la recepcionista: recibe tu pedido, se lo pasa a quien corresponde y te devuelve la respuesta. No decide nada, solo pasa recados."                                                                   |
| 5:52   | `negocio/socio.ts`, con `CONDICIONES_POR_PLAN` y las reglas a la vista           | "El **negocio** es el entrenador, el que se sabe todo: que el DNI tiene 8 dígitos, que tienes que tener mínimo 14 años y cuánto cuesta cada plan. Aquí viven las reglas, y en ningún otro lado."                    |
| 6:04   | `datos/repositorioSocio.ts`                                                      | "Y los **datos** son el archivador: solo guarda y saca fichas. No opina. Si le pasas un socio de 200 años, lo guarda feliz, porque quien tenía que pararlo es el entrenador."                                       |
| 6:14   | Se escribe `import express from 'express';` en `negocio/socio.ts` y sale en rojo | "¿Y si alguien se pasa de vivo y mete Express en el negocio? ¡Ni modo! ESLint lo marca en rojo al toque. O sea, las capas no las cuida la buena voluntad: las cuida una máquina."                                   |
| 6:25   | La carpeta `plantillas/` y su `README.md`                                        | "Y lo último: los **templates**. Son como un molde de galletas: si mañana el gym quiere registrar clases grupales, copias el molde, cambias el nombre y listo. Ya sale cumpliendo la guía, con sus pruebas y todo." |
| 6:37   | Cámara de Nicole                                                                 | "Así, aunque seamos cinco programando, el código parece escrito por una sola persona. Chévere, ¿no?"                                                                                                                |

**Notas de grabación:**

- Mientras se nombra cada capa, el mouse pasa por su carpeta, para unir la comparación con el código.
- En el momento del ESLint, el import se escribe de verdad, se espera el subrayado rojo y se
  deshace con Ctrl+Z.
- Opcional, si sobra tiempo: "Por cierto, el entrenador antes contaba mal: si te inscribías el 31
  de enero, te regalaba 3 días gratis. Ya lo arreglamos, sorry." Revisar que la escena siga
  durando 75 segundos.

## Escena 8 · La aplicación funcionando (6:45 – 8:00) · 🎤 Nicol

**Tono:** conversación entre amigos; sigue la comparación con el gimnasio de la escena 7, pero
ahora desde la puerta: lo que ve la gente.
**Texto sobreimpreso:** "La vitrina, la puerta y la recepción"

| Tiempo | En pantalla                                                    | Narración (Nicol)                                                                                                                                                                     |
| ------ | -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 6:45   | Cámara de Nicol; luego la landing en http://localhost:5173     | "Nicole les mostró el gimnasio por dentro; yo les muestro la puerta, o sea, lo que ve la gente. Esta landing es la vitrina del gym."                                                  |
| 6:53   | Se baja hasta las tarjetas de los planes                       | "Estos precios no los escribí en la pantalla: se los pide al backend. Si mañana sube el plan mensual, se cambia en un solo sitio. Nada de tener dos pizarras con precios distintos."  |
| 7:05   | **Ingresar** y una contraseña incorrecta; aparece el error     | "¿Quién entra al sistema? Solo el personal. Pongo una contraseña equivocada… y la puerta no se abre. Ni siquiera dice qué falló, para no darle pistas a nadie."                       |
| 7:16   | Contraseña correcta; se abre la pantalla de socios             | "Con la correcta me dan algo como la pulserita de un concierto, un token: con ella paso a todas las zonas sin volver a enseñar mi DNI."                                               |
| 7:27   | Se registra un socio válido; luego uno con DNI `123` y edad 12 | "Registro a un socio y el sistema calcula solito cuándo vence. ¿DNI de tres números y doce años? ¡Rebotado! Y no lo rebota la pantalla: lo rebota el entrenador, la capa de negocio." |
| 7:41   | Se resaltan la alerta amarilla y la columna **Días**           | "Este cartel amarillo es como el aviso del celular: 'tu plan vence pronto'. Sale solito cuando faltan siete días o menos."                                                            |
| 7:50   | **Cerrar sesión**; vuelve la landing                           | "Al salir, me cortan la pulsera. Y un secreto por dentro: solo una pieza del código habla con el backend; si otra lo intenta, ESLint la marca en rojo."                               |

**Notas de grabación:**

- Antes de grabar, registrar un socio con plan mensual que empezó hace unos 25 días, para que la
  alerta amarilla ya aparezca en pantalla.
- Zoom del navegador al 125 % para que se lean los precios y los mensajes de error.
- Si la escena pasa de 75 segundos, se quita la frase "Ni siquiera dice qué falló, para no darle
  pistas a nadie".

## Escena 9 · Verificación automática (8:00 – 9:00) · 🎤 Leandro

**En pantalla:** `docker compose run --rm calidad` terminando en verde; luego
`verificacion/infraestructura.test.ts` con sus cuatro pruebas; luego la pestaña Actions de GitHub
con la marca verde y el historial de commits de los cinco.
**Texto sobreimpreso:** "Una sola orden verifica todo · 111 pruebas"

> Todo corre en Docker, así que funciona igual en las cinco computadoras. Con una sola orden
> se revisa el formato, el linter, los tipos, la duplicación y las pruebas. GitHub Actions
> repite esa verificación en cada push. Y para que nadie la cambie por error en un solo lugar,
> una prueba comprueba que la computadora, Docker y GitHub Actions ejecutan exactamente la misma
> verificación con la misma versión de Node. Aquí se ve el historial con el aporte de cada uno.

## Escena 10 · Cierre (9:00 – 10:00) · Voz IA + 🎤 Los cinco

**En pantalla:** tabla de métricas antes y después; luego cada integrante en un mosaico.
**Texto sobreimpreso:** "¿Qué estándares? ¿Cómo se verifican? ¿Qué mejoró?"

**Voz IA:**

> Respondimos tres preguntas. Qué estándares adoptamos: una guía de 35 reglas basada en
> código limpio. Cómo los verificamos: con herramientas automáticas que corren en Docker y en
> GitHub. Y qué mejoró: el código refactorizado pasó de 58 violaciones a cero, con menos
> duplicación y funciones más cortas, sin cambiar su comportamiento.

**🎤 Cada integrante (una frase, 5 s):** la lección que se lleva.

- **Nicole:** "Aprendí que un caso raro, como el 31 de enero, encuentra errores que nadie ve."
- **Juan:** "Aprendí que una regla del linter también se prueba: puede verse activa sin revisar nada."
- **Lourdes:** "Aprendí que refactorizar sin una prueba es adivinar."
- **Nicol:** "Aprendí que proteger solo la pantalla es como cerrar la puerta y dejar la ventana abierta: la seguridad va en el backend."
- **Leandro:** "Aprendí que 'en mi computadora funciona' no es una prueba."

**Texto final:** enlace al repositorio · "Gracias".

---

## Checklist de producción (Leandro)

- [x] Código final en `main` y `docker compose run --rm calidad` en verde (111 pruebas).
- [ ] Actualizar en el guion los números de la escena 4, 6 y 10 si cambian tras la fase 3.
- [ ] Recolectar los clips 🎤 de los cinco (1080p, audio limpio, pantalla legible, letra ≥ 16 px).
- [x] Animar en Remotion las escenas 1 y 3 (parte 1, en `video/`).
- [x] Animar en Remotion las escenas 6 y 10 y armar el video completo con las 10 escenas (`npm run render` en `video/`).
- [ ] Guardar cada clip y audio con el nombre que indica [`video/README.md`](../video/README.md) y ejecutar `npm run medios`.
- [x] Generar las voces (`npm run voces`): narración de Claude sincronizada con las animaciones, que nombra a cada integrante.
- [x] Montar en orden las animaciones y las voces (`npm run render`, 8:13).
- [ ] Opcional: reemplazar la narración por clips reales 🎤 con el mismo nombre.
- [x] Subtítulos y textos sobreimpresos; revisar que dure entre 8 y 12 minutos.
- [ ] Subir con permiso de visualización y poner el enlace en `docs/informe/08-anexos.md` y en el README.
