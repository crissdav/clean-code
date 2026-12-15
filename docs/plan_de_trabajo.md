# Plan de trabajo · Tema 3: Código limpio y estándares de codificación

Curso Diseño Detallado de Software (IS040603) · UNAS · 2026-II · Unidad IV, sesiones S27 y S28.

**Proyecto:** FitSelva Gym, un CRUD de socios y membresías de un gimnasio de Tingo María,
con alerta de membresías por vencer.

El repositorio ya tiene un borrador funcional (CRUD, guía de estilo, templates, casos,
Docker e informe). El equipo **parte de ese borrador**: cada integrante es dueño de un área,
la revisa, la mejora y la completa, y sube sus cambios con **su propia cuenta de
GitHub**, porque la guía evalúa el aporte individual en el historial de commits.

Regla del equipo: nadie entrega texto ni código que no entienda. Cada uno debe poder explicar su
parte en la exposición, así que la reescribe con sus palabras donde haga falta.

## 1. Qué pide el tema y quién lo responde

| Lo que pide la guía                                                                                       | Dónde queda en el repo                                                | Responsable                                     |
| --------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- | ----------------------------------------------- |
| Pregunta 1: ¿qué estándares adopta el equipo y por qué?                                                   | `GUIA_ESTILO.md`                                                      | Juan                                            |
| Pregunta 2: ¿cómo se verifica que el código los cumple?                                                   | Configuración de ESLint, Prettier, TypeScript, jscpd y GitHub Actions | Juan                                            |
| Pregunta 3: ¿qué código se refactorizó y qué mejoró?                                                      | `casos_refactorizacion/`                                              | Lourdes                                         |
| Investigar nomenclatura, estructura, comentarios, estándares, DRY, KISS, YAGNI y refactorización continua | `docs/informe/02-marco-teorico.md`                                    | Lourdes                                         |
| Templates de código para presentación, negocio y datos                                                    | `plantillas/`                                                         | Nicole (negocio y datos) y Nicol (presentación) |
| CRUD que use los templates y cumpla la guía                                                               | `backend/` y `frontend/`                                              | Nicole (backend) y Nicol (frontend)             |
| Repositorio, Docker, integración y README                                                                 | raíz del repo                                                         | Leandro                                         |
| Informe de investigación (APA; sin límite de páginas, según el docente)                                   | `docs/informe/`                                                       | Todos, integra Leandro                          |
| Video tutorial (8 a 12 min)                                                                               | `docs/guion_video.md` y `video/`                                      | Leandro, al final                               |

## 2. Roles

| Integrante                                          | Área                            | Código                                                                                                          | Informe                                                                                                     | Video                                |
| --------------------------------------------------- | ------------------------------- | --------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- | ------------------------------------ |
| **Dávila Isidro, Cristopher Leandro** (coordinador) | Infraestructura e integración   | Docker, GitHub Actions, README, `CONTRIBUTING.md`, división del informe                                         | 0. Carátula · 1. Introducción · 6. Resultados y conclusiones · 8. Anexos · integración, PDF y normas CIUNAS | Produce el video (Remotion + audios) |
| **Lopez González, Lourdes Xiomara**                 | Investigación y refactorización | `casos_refactorizacion/`: revisar y adaptar los 3 casos, sus pruebas y las métricas                             | 2. Marco teórico · 4.3 Casos analizados                                                                     | Revisa sus escenas del guion         |
| **Guevara Cuchilla, Juan Alfredo**                  | Estándares y verificación       | Revisar y ajustar `GUIA_ESTILO.md`, `eslint.config.js`, `.prettierrc.json`, `.jscpd.json` y `npm run verificar` | 4.1 Estándares adoptados · 4.2 Cómo se verifica                                                             | Revisa sus escenas del guion         |
| **Diaz Guzman, Nicole Geraldine**                   | Backend: negocio, datos y API   | Revisar y mejorar `backend/` (socios, membresías, fechas) y los templates de negocio, datos y API               | 3. Caso de negocio · 5.1 Diseño y diagrama de capas                                                         | Revisa sus escenas del guion         |
| **Vasquez Serafin, Nicol Angely**                   | Frontend: presentación          | Mejorar `frontend/` (pantalla de socios) y el template de presentación                                          | 5.2 Pruebas · 5.3 Capturas de pantalla                                                                      | Revisa sus escenas del guion         |

Cada uno agrega a `docs/informe/07-referencias.md` las fuentes que usó.

## 3. Tareas en orden

El estado se marca cambiando `[ ]` por `[x]` en este archivo, con un commit.

### Fase 0 · Arranque

- [x] **T01 · Todos (reunión):** confirmar el caso del gimnasio con el docente y, si existen, reunir el modelo de datos y los prototipos GUI de las unidades anteriores en `docs/disenos-previos/`.
- [x] **T02 · Todos:** clonar el repo, instalar Docker Desktop y comprobar que `docker compose up --build` y `docker compose run --rm calidad` funcionan en su PC.
- [x] **T03 · Leandro:** escribir `CONTRIBUTING.md` con el flujo de ramas, el formato de commits y la revisión (opcional). No se protege `main` (el repo es privado): que todo entre por pull request es un acuerdo del equipo.
- [x] **T04 · Leandro:** dividir `docs/informe.md` en un archivo por sección dentro de `docs/informe/` (`00-caratula.md` … `08-anexos.md`), para que cada uno edite el suyo sin conflictos.

### Fase 1 · Investigación y guía de estilo

- [x] **T05 · Lourdes:** profundizar el marco teórico (nomenclatura, estructura de funciones, comentarios, estándares, DRY, KISS, YAGNI y refactorización continua) con citas de Martin (2009), Fowler (2018) y otras fuentes; reescribirlo con sus palabras en `02-marco-teorico.md`.
- [x] **T06 · Juan:** revisar `GUIA_ESTILO.md` con el equipo: confirmar o ajustar cada regla y sus límites, y agregar las que falten (por ejemplo, convenciones de React).
- [x] **T07 · Todos:** omitida; los pull request se unen sin aprobación.
- [x] **T08 · Juan:** ajustar `eslint.config.js`, Prettier y jscpd a la guía aprobada, y comprobar que GitHub Actions corre la verificación en cada push.

### Fase 2 · Mejorar el CRUD del gimnasio

- [x] **T09 · Nicole:** revisar la entidad `Socio`, sus 5 reglas de validación, el cálculo del vencimiento y el servicio; ajustar las reglas con datos reales de un gimnasio (planes, precios, edad mínima).
- [x] **T10 · Nicole:** revisar la tabla `socio`, el repositorio, la API y sus pruebas; opcional: agregar una segunda entidad con los templates (por ejemplo, `ClaseGrupal`).
- [x] **T11 · Nicole:** actualizar los templates de negocio, datos y API en `plantillas/` para que coincidan con el código adaptado.
- [x] **T12 · Nicol:** mejorar la pantalla de socios en React (colores del gimnasio, días que faltan para vencer, confirmar antes de eliminar) y actualizar sus pruebas.
- [x] **T13 · Nicol:** actualizar el template de presentación en `plantillas/`.
- [x] **T14 · Todos:** cada uno agrega al menos una prueba nueva en su área.
- [ ] **T27 · Nicol:** landing pública con los planes, login del personal con usuarios en el backend (la API de socios exige sesión) y rediseño con tema oscuro y acentos magenta; el estilo está en `docs/estilo_visual.md`.

### Fase 3 · Refactorización y medición

- [ ] **T15 · Lourdes:** revisar los 3 casos de `casos_refactorizacion/`: mejorarlos o reemplazar alguno por un fragmento real que el linter haya rechazado durante la fase 2.
- [ ] **T16 · Lourdes:** mantener primero la prueba que compara antes y después, y luego refactorizar; volver a medir con `npm run medir-casos` y `npm run duplicados-caso2`.
- [x] **T17 · Todos:** `docker compose run --rm calidad` en verde en `main`.

### Fase 4 · Informe (cada uno su archivo en `docs/informe/`)

- [x] **T18 · Nicole:** `03-caso-de-negocio.md` y la sección 5.1 de `05-miniproducto.md` (diseño y diagrama de capas en Mermaid).
- [x] **T19 · Juan:** secciones 4.1 y 4.2 de `04-desarrollo.md` (preguntas guía 1 y 2).
- [x] **T20 · Lourdes:** sección 4.3 de `04-desarrollo.md` (pregunta guía 3, con código antes y después y la tabla de métricas).
- [x] **T21 · Leandro (en lugar de Nicol, que estaba con la T27):** secciones 5.2 (tabla de las 111 pruebas por grupo) y 5.3 (capturas del login y de la pantalla de socios) de `05-miniproducto.md`. Las capturas de la verificación en verde y de GitHub Actions se dejaron fuera por el límite de páginas.
- [x] **T22 · Leandro:** `00-caratula.md`, `01-introduccion.md`, `06-resultados-y-conclusiones.md` (con una lección aprendida de cada integrante) y `08-anexos.md`. Los enlaces de los anexos se ponen en la T26.
- [x] **T23 · Todos:** agregar sus fuentes a `07-referencias.md`.

### Fase 5 · Cierre (cuando todo lo anterior esté terminado)

- [x] **T24 · Leandro (con Claude):** revisar la redacción con las normas CIUNAS y crear el script que genera `informe.pdf` desde `docs/informe/` dentro de Docker. Se corrigieron los márgenes (3 y 2 cm), las llamadas a tablas y figuras van en negrita y el informe se recortó a 14 páginas desde la Introducción.
- [ ] **T28 · Leandro:** probar el miniproducto de punta a punta antes del video: landing, login (correcto e incorrecto), registrar, editar, renovar y eliminar socios, mensajes de error y alerta de renovación; corregir lo que falle.
- [x] **T25 · Leandro:** producir el video a partir del guion y subirlo con permiso de visualización. Las escenas se arman con Remotion en `video/`: el video completo (8:22) lo narra Claude con una voz de IA (`npm run voces`, con edge-tts) que nombra a cada integrante y lo que hizo; un clip real grabado después reemplaza a la narración (ver `video/README.md`). La presentación del informe está en `docs/presentacion/index.html`.
- [ ] **T26 · Leandro:** poner los enlaces del repo y del video en los anexos, generar el PDF final y entregar.

## 4. Estructura del repositorio

```
clean-code/
├─ backend/                 Nicole: negocio, datos y API (Node + Express + TypeScript)
├─ frontend/                Nicol: presentación (React + TypeScript)
├─ plantillas/              Nicole y Nicol: un template por capa
├─ casos_refactorizacion/   Lourdes: 3 casos antes y después
├─ docs/
│  ├─ informe/              una sección por archivo (00-caratula.md … 08-anexos.md), T04
│  ├─ capturas/             Nicol
│  ├─ disenos-previos/      todos (T01)
│  ├─ guion_video.md        guion del video (escenas, narración y clips)
│  ├─ estilo_visual.md      colores y tipografía de la interfaz, Nicol
│  └─ plan_de_trabajo.md    este archivo
├─ video/                   Leandro: escenas animadas del video (Remotion)
├─ scripts/generarInforme.mjs  Leandro: genera informe.pdf (T24)
├─ GUIA_ESTILO.md           Juan
├─ eslint.config.js …       Juan
├─ Dockerfile, compose.yaml Leandro
└─ README.md, CONTRIBUTING.md  Leandro
```

## 5. Cómo trabajamos

1. Antes de empezar una tarea: `git pull`, y luego `git switch -c <nombre>/<tarea>`, por ejemplo `nicole/t09-reglas-socio` (detalle en [`CONTRIBUTING.md`](../CONTRIBUTING.md)).
2. Commits pequeños en español e imperativo, con el tipo delante: `feat`, `fix`, `refactor`, `test`, `docs`, `chore`, `build` o `ci`. Si aplica una regla de la guía, se cita: `refactor: extrae validarMovimiento (R-D01)`.
3. Antes de subir: `docker compose run --rm calidad` debe pasar.
4. Pull request a `main`; se une cuando GitHub Actions está en verde, sin esperar aprobación. La revisión de otro integrante es opcional (rueda: Leandro → Lourdes → Juan → Nicole → Nicol → Leandro).
5. Nadie sube el trabajo de otro: cada commit lo hace su autor con su propia cuenta.
6. El borrador inicial lo subió Leandro; por eso es importante que los demás tengan commits
   propios y visibles en su área.

## 6. Pendientes

- Fecha de entrega.
