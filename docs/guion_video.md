# Guion del video tutorial · Tema 3: Código limpio y estándares de codificación

**Duración objetivo:** 10 minutos (la guía pide entre 8 y 12).
**Formato:** grabación de pantalla con la cámara de quien habla en una esquina.
**Regla de la guía:** participan los cinco integrantes, con voz y cámara visibles.

## Reparto

| Parte               | Tiempo       | Quién habla | Qué se ve en pantalla                                   |
| ------------------- | ------------ | ----------- | ------------------------------------------------------- |
| 1. Presentación     | 0:00 – 1:00  | Leandro     | README del repositorio                                  |
| 2. Problema         | 1:00 – 3:00  | Lourdes     | Los tres archivos `antes.ts` y `npm run medir-casos`    |
| 3. Enfoque (a)      | 3:00 – 4:30  | Leandro     | `GUIA_ESTILO.md` y `eslint.config.js`                   |
| 3. Enfoque (b)      | 4:30 – 6:00  | Juan        | Los archivos `despues.ts` y la prueba de comportamiento |
| 4. Demostración (a) | 6:00 – 7:30  | Nicole      | Recorrido por las capas y los templates                 |
| 4. Demostración (b) | 7:30 – 9:00  | Nicol       | La app funcionando en el navegador                      |
| 5. Cierre           | 9:00 – 10:00 | Los cinco   | Cámaras de todos                                        |

## Preparación (un día antes)

- [ ] Docker Desktop abierto y `docker compose up --build` ya ejecutado una vez (la primera vez tarda).
- [ ] Base de datos vacía: `docker compose down -v` y luego `docker compose up`.
- [ ] VS Code en tema claro, fuente de 16 px o más, barra lateral cerrada cuando no se use.
- [ ] Pestañas abiertas en este orden: `README.md`, `caso1_nombres/antes.ts`, `caso2_duplicacion/antes.ts`, `caso3_funcion_larga/antes.ts`, `GUIA_ESTILO.md`, `eslint.config.js`, `caso1_nombres/despues.ts`, `caso2_duplicacion/despues.ts`, `caso3_funcion_larga/despues.ts`, `casos_refactorizacion/casos.test.ts`, `plantillas/README.md`.
- [ ] Terminal integrada con la letra grande (`Ctrl` + `+`).
- [ ] Navegador en http://localhost:5173.
- [ ] Grabar en 1080p con OBS Studio o con la grabación de Google Meet / Zoom. Micrófono probado.

---

## Parte 1 · Presentación (0:00 – 1:00) · Leandro

**Pantalla:** `README.md` en vista previa (`Ctrl` + `Shift` + `V`).

> Hola, somos el equipo del Tema 3 del curso Diseño Detallado de Software de la UNAS. Soy Cristopher Leandro Dávila y me acompañan Lourdes Lopez, Juan Guevara, Nicole Diaz y Nicol Vasquez.
>
> Nuestro tema es **código limpio y estándares de codificación**. La pregunta que respondemos es: ¿cómo logramos que el código de cinco personas parezca escrito por una sola, y cómo comprobamos que de verdad cumple las reglas?
>
> Lo aplicamos a AgroTienda, una tienda agropecuaria que necesita gestionar sus productos y saber cuáles reponer. El sistema está hecho en TypeScript, con React en el frontend, Node y Express en el backend, y todo corre en Docker.

**Acción:** bajar despacio por el README hasta la tabla de contenedores y la estructura.

---

## Parte 2 · Problema (1:00 – 3:00) · Lourdes

**Pantalla:** `caso1_nombres/antes.ts`.

> Empezamos con el problema. Escogimos tres fragmentos del negocio con los malos hábitos más comunes.
>
> El primero calcula el total de una venta. Se llama `calc` y recibe `l`, `d` y `t`. ¿Qué es `l`? ¿Qué es `t`? No hay forma de saberlo sin leer todo el cuerpo. Y aquí aparece `1.18`: es el IGV, pero el código no lo dice. Además usa `any`, así que TypeScript no puede ayudarnos.

**Acción:** pasar a `caso2_duplicacion/antes.ts` y seleccionar las tres funciones.

> El segundo registra movimientos de inventario. Venta, compra y devolución repiten las mismas validaciones línea por línea; compra y devolución son idénticas. Si mañana cambia una regla, hay que acordarse de cambiarla en tres lugares. Y los errores se informan con `console.log` y `return false`.

**Acción:** pasar a `caso3_funcion_larga/antes.ts`, seleccionar la línea del `SELECT`.

> El tercero es una función de 34 líneas que hace cinco cosas: valida, consulta precios, calcula, descuenta stock y arma el comprobante. Devuelve `-1`, `-2` hasta `-5` cuando algo falla, y arma el SQL concatenando texto, lo que permite inyección SQL.

**Acción:** en la terminal, `npm run medir-casos` (o `docker compose run --rm calidad npm run medir-casos`).

> Medido con nuestras reglas, estos tres archivos suman **58 violaciones**. Las más comunes: números mágicos, `console.log`, nombres de una letra, `==` en lugar de `===` y `any`.

---

## Parte 3a · Enfoque: la guía y su verificación (3:00 – 4:30) · Leandro

**Pantalla:** `GUIA_ESTILO.md`, sección 1.

> Para resolverlo escribimos una guía de estilo con 31 reglas, cada una con un código, como R-E01. Nos basamos en Clean Code de Robert Martin y en las convenciones de TypeScript.
>
> La decisión más importante fue que cada regla tenga un **límite que se pueda medir**. No decimos "funciones cortas": decimos máximo 15 sentencias y 40 líneas, complejidad ciclomática de 5 como máximo, y no más de 4 parámetros.

**Acción:** abrir `eslint.config.js` y señalar `complexity`, `max-statements` y la regla `no-restricted-syntax` del SQL.

> Esos límites están convertidos en configuración de ESLint. Esta regla, por ejemplo, prohíbe armar SQL con texto dentro de `prepare`: es nuestra regla de seguridad R-S01.
>
> Un solo comando, `npm run verificar`, ejecuta cinco herramientas: Prettier para el formato, ESLint para las reglas, el compilador de TypeScript, jscpd para el código duplicado y Vitest para las pruebas. Lo corremos antes de cada commit y GitHub Actions lo repite en cada push.
>
> Aprendimos algo importante: ESLint no detecta duplicación. En el caso 2 marcó 16 problemas, pero ninguno era la copia. Por eso agregamos jscpd.

**Acción:** `npm run duplicados-caso2` y mostrar "Found 3 clones".

---

## Parte 3b · Enfoque: la refactorización (4:30 – 6:00) · Juan

**Pantalla:** `caso1_nombres/despues.ts`.

> Con la guía lista, refactorizamos. En el caso 1 cada nombre dice lo que es: `calcularTotalConIgv`, `aplicarDescuento`, `TASA_IGV`. El `any` se reemplazó por el tipo `LineaDeVenta`, así que TypeScript rechaza una línea mal formada.

**Acción:** `caso2_duplicacion/despues.ts`.

> En el caso 2 aplicamos DRY: la validación vive en `validarMovimiento` y compra y devolución se unieron en `registrarEntrada`. Los errores ahora son excepciones: el negocio no imprime nada, eso le toca a la pantalla.

**Acción:** `caso3_funcion_larga/despues.ts`, mostrar `procesarVenta`.

> En el caso 3 la función principal se lee como un índice de cinco pasos. Cada paso es una función pequeña, y el SQL es una constante con signos de interrogación.

**Acción:** `casos.test.ts` y en la terminal `npx vitest run --project casos`.

> ¿Cómo sabemos que no rompimos nada? Antes de refactorizar escribimos pruebas que comparan el código viejo con el nuevo. Las 11 pasan: el comportamiento es el mismo y las violaciones bajaron de 58 a 0. Esta prueba, además, confirma que el ataque de inyección SQL ya no funciona.

---

## Parte 4a · Demostración: capas y templates (6:00 – 7:30) · Nicole

**Pantalla:** explorador de VS Code con `backend/src` desplegado.

> El miniproducto está en tres capas. El negocio, en `negocio/`, tiene las reglas y no conoce Express ni la base de datos. Los datos, en `datos/`, solo guardan y leen, siempre con consultas parametrizadas. La API traduce HTTP a llamadas del servicio, y el frontend en React solo muestra y captura datos.

**Acción:** abrir `plantillas/README.md`, luego `negocio.plantilla.ts`.

> Para que una entidad nueva nazca cumpliendo la guía, hicimos un template por capa. Si mañana agregamos Proveedor, copiamos este archivo y reemplazamos `Entidad`. Ya trae los comentarios, los errores con nombre, la validación y la inyección de dependencias.

**Acción:** en la terminal, `docker compose run --rm calidad`.

> Y aquí está la verificación completa corriendo en su contenedor de Docker: formato, reglas, tipos, cero duplicados y 38 pruebas en verde.

---

## Parte 4b · Demostración: la app funcionando (7:30 – 9:00) · Nicol

**Pantalla:** navegador en http://localhost:5173.

> Esta es la aplicación. Registramos un producto: código FER-010, urea agrícola de 50 kilos, fertilizantes, precio menos 5, stock 12.

**Acción:** Guardar y mostrar el mensaje rojo.

> El backend rechaza el precio negativo y la pantalla muestra el mensaje de la regla. Corregimos el precio a 145.90 y guardamos.

**Acción:** editar el producto, poner stock 2, guardar.

> Si el stock baja a 5 o menos, aparece la alerta de productos por reponer. Finalmente lo eliminamos.

**Acción:** volver a VS Code, cambiar en `servicioProducto.ts` un nombre por `x`, guardar y mostrar el subrayado rojo de ESLint. Deshacer.

> Y si alguien rompe una regla, por ejemplo usa una variable llamada `x`, ESLint la marca al instante en el editor.

---

## Parte 5 · Cierre (9:00 – 10:00) · Los cinco

**Pantalla:** cámaras de todos (Meet o Zoom en vista de galería).

> **Leandro:** Un estándar solo se cumple si se verifica automáticamente; escribirlo no basta.
>
> **Lourdes:** Las pruebas son las que nos dieron confianza para refactorizar sin miedo.
>
> **Juan:** Ninguna herramienta lo detecta todo; la revisión entre compañeros sigue siendo necesaria.
>
> **Nicole:** Los templates hacen que la guía se use todos los días, no solo al final.
>
> **Nicol:** A veces los principios chocan: repetir un tipo va contra DRY, pero elegimos KISS y dejamos escrita la razón.
>
> **Leandro:** El código, la guía y el informe están en el repositorio. Gracias.

_(Cada uno puede reemplazar su frase por su propia lección aprendida.)_

## Entrega

- Exportar en MP4, 1080p.
- Subir a YouTube como "No listado" o a Google Drive con permiso "Cualquier persona con el enlace puede ver".
- Pegar el enlace en `docs/informe.md` (sección 8. Anexos) y en el README.
