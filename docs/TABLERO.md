# Tablero del equipo · Tema 3: Código limpio y estándares de codificación

Este es el tablero de tareas del grupo. Cuando empieces una tarea, cambia ⬜ por 🟡; cuando la
termines, por ✅. Haz el cambio con un commit desde tu propia cuenta (así queda tu aporte en el
historial). El detalle de cada tarea está en el [plan de trabajo](plan_de_trabajo.md).

> **Estado: trabajo terminado y entregado.** El equipo completó todas las tareas, probó el
> miniproducto y entregó el informe, el repositorio y el video al docente.

## Contexto en un minuto

- **Qué es:** la investigación formativa de la Unidad IV de Diseño Detallado de Software. Nos tocó
  el **Tema 3: código limpio y estándares de codificación**.
- **Qué construimos:** **FitSelva Gym**, un sistema para un gimnasio de Tingo María (nombre
  ficticio). Es un CRUD de socios: DNI, nombre, edad, plan (mensual, trimestral, semestral o anual)
  y fecha de inicio. El sistema calcula el vencimiento y avisa qué membresías vencen en 7 días o menos.
- **Con qué:** TypeScript, React (frontend), Node + Express (backend), SQLite, y todo corre en
  **Docker**. Una sola orden revisa que el código cumpla nuestra guía de estilo:
  `docker compose run --rm calidad`.
- **Qué ya existe:** un borrador completo y funcionando (CRUD, guía de estilo de 35 reglas,
  templates por capa, 3 casos de refactorización, informe y guion). **No empezamos de cero:
  cada uno revisa, mejora y entiende su parte**, porque todos debemos poder explicarla.
- **Tres entregables:** el **proyecto** (repo), el **informe** (sin límite de páginas, según indicó el docente; APA, normas
  CIUNAS) y el **video** (8 a 12 minutos). El video se arma a partir del guion con **animaciones
  en Remotion** (carpeta `video/`) y la **narración de Claude** (voz de IA, autorizada por el docente), que nombra a cada integrante.
- **Las 3 preguntas que respondemos:** ¿qué estándares adoptamos y por qué? (Juan) · ¿cómo
  verificamos que el código los cumple? (Juan) · ¿qué código refactorizamos y qué mejoró? (Lourdes)

## Reglas

1. Cada uno trabaja en una rama propia: `git switch -c nombre/tarea` (ejemplo: `nicole/t09-reglas-socio`). Todo el flujo está en [`CONTRIBUTING.md`](../CONTRIBUTING.md).
2. Antes de subir: `docker compose run --rm calidad` en verde.
3. Pull request a `main`; cada uno une el suyo cuando GitHub Actions está en verde. La revisión de otro integrante es opcional.
4. Nadie sube el trabajo de otro. Nadie entrega lo que no entiende.

## Tablero

### Arranque (todos, primero)

| Estado | Tarea                                                                           | Quién   |
| ------ | ------------------------------------------------------------------------------- | ------- |
| ✅     | T01 · Reunión: leer este tablero, confirmar el caso del gimnasio con el docente | Todos   |
| ✅     | T02 · Clonar el repo, instalar Docker Desktop y levantar el proyecto            | Todos   |
| ✅     | T03 · `CONTRIBUTING.md` (ramas, commits, revisión)                              | Leandro |
| ✅     | T04 · Dividir el informe en `docs/informe/00-…08-` (un archivo por sección)     | Leandro |

### 1 · Proyecto (código)

| Estado | Tarea                                                                                       | Quién   |
| ------ | ------------------------------------------------------------------------------------------- | ------- |
| ✅     | T06 · Revisar con el equipo las reglas de `GUIA_ESTILO.md` (ahora 35)                       | Juan    |
| ➖     | T07 · Aprobar la guía (omitida: los PR se unen sin aprobación)                              | Todos   |
| ✅     | T08 · Ajustar ESLint, Prettier y jscpd a la guía; GitHub Actions en verde                   | Juan    |
| ✅     | T09 · Revisar `Socio`: reglas, cálculo del vencimiento y servicio                           | Nicole  |
| ✅     | T10 · Revisar tabla `socio`, repositorio y API (opcional: entidad `ClaseGrupal`)            | Nicole  |
| ✅     | T11 · Templates de negocio, datos y API en `plantillas/`                                    | Nicole  |
| ✅     | T12 · Mejorar la pantalla de socios en React (colores, días para vencer, confirmar borrado) | Nicol   |
| ✅     | T13 · Template de presentación en `plantillas/`                                             | Nicol   |
| ✅     | T14 · Una prueba nueva en tu área                                                           | Todos   |
| ✅     | T15 · Revisar y mejorar los 3 casos de `casos_refactorizacion/`                             | Lourdes |
| ✅     | T16 · Volver a medir: `npm run medir-casos` y `npm run duplicados-caso2`                    | Lourdes |
| ✅     | T17 · `docker compose run --rm calidad` en verde en `main`                                  | Todos   |
| ✅     | T27 · Landing, login con usuarios en el backend y rediseño oscuro con magenta               | Nicol   |

### 2 · Informe (`docs/informe/`)

| Estado | Sección                                                                               | Quién   |
| ------ | ------------------------------------------------------------------------------------- | ------- |
| ✅     | T05 · 2. Marco teórico (con citas APA)                                                | Lourdes |
| ✅     | T18 · 3. Caso de negocio y 5.1 Diseño (diagrama de capas)                             | Nicole  |
| ✅     | T19 · 4.1 Estándares adoptados y 4.2 Cómo se verifica                                 | Juan    |
| ✅     | T20 · 4.3 Casos analizados (antes y después, con métricas)                            | Lourdes |
| ✅     | T21 · 5.2 Pruebas y 5.3 Capturas                                                      | Leandro |
| ✅     | T22 · Carátula, 1. Introducción, 6. Conclusiones (una lección por persona), 8. Anexos | Leandro |
| ✅     | T23 · Agregar tus fuentes a `07-referencias.md`                                       | Todos   |
| ✅     | T24 · Normas CIUNAS y script que genera el PDF (al final)                             | Leandro |

### 3 · Prueba final y video (`docs/guion_video.md` y `video/`)

| Estado | Tarea                                                                          | Quién   |
| ------ | ------------------------------------------------------------------------------ | ------- |
| ✅     | G1 · Leer el guion y corregir el texto de las escenas de tu área               | Todos   |
| ✅     | G2 · Actualizar los números del guion si cambian las métricas o las pruebas    | Lourdes |
| ✅     | G3 · Elegir juntos cómo se hará el video: Remotion + narración de IA           | Todos   |
| ✅     | T28 · Probar el miniproducto de punta a punta (login, CRUD, errores y alertas) | Leandro |
| ✅     | T25 · Producir el video: completo (8:22) y vertical (0:57); enviado al docente | Leandro |
| ✅     | T26 · Enlaces en los anexos, PDF final y entrega                               | Leandro |

## Escenas del guion por área

| Escenas | Tema                               | Área de |
| ------- | ---------------------------------- | ------- |
| 1, 2    | Presentación y equipo              | Leandro |
| 3, 4, 6 | El problema y la refactorización   | Lourdes |
| 5       | Los estándares que adoptamos       | Juan    |
| 7       | Arquitectura por capas y templates | Nicole  |
| 8       | La aplicación funcionando          | Nicol   |
| 9, 10   | Verificación automática y cierre   | Leandro |
