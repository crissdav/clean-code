# FitSelva Gym · Código limpio y estándares de codificación

Miniproducto del **Tema 3** de la Unidad IV del curso _Diseño Detallado de Software_
(IS040603, UNAS, 2026-II). Implementa el CRUD de socios y membresías de un
gimnasio de Tingo María, con alerta de membresías por vencer, una landing pública con los planes
y un login para el personal. Tiene un backend en **Node.js + Express** y un frontend en **React**,
ambos en **TypeScript**, siguiendo la [guía de estilo del equipo](GUIA_ESTILO.md)
y usando los [templates de código por capa](plantillas/README.md).

## Documentación del trabajo

| Documento                                    | Contenido                                                                        |
| -------------------------------------------- | -------------------------------------------------------------------------------- |
| [Informe de investigación](docs/informe/)    | Las 9 secciones que pide la guía del curso                                       |
| [Informe en PDF](informe.pdf)                | El informe con el formato CIUNAS (`docker compose run --rm informe`)             |
| [Presentación](docs/presentacion/index.html) | Resumen del informe en diapositivas (HTML)                                       |
| [Guion del video](docs/guion_video.md)       | Escenas, narración y clips de cada integrante                                    |
| [Video](video/)                              | Escenas animadas con Remotion y narración de Claude (voz IA), a partir del guion |
| [Tablero del equipo](docs/TABLERO.md)        | Contexto y estado de las tareas de cada integrante                               |
| [Plan de trabajo](docs/plan_de_trabajo.md)   | Roles, 28 tareas y fases del equipo                                              |
| [Cómo contribuir](CONTRIBUTING.md)           | Ramas, commits, pull requests y revisión opcional                                |
| [Guía de estilo](GUIA_ESTILO.md)             | Las 35 reglas del equipo y cómo se verifican                                     |
| [Estilo visual](docs/estilo_visual.md)       | Pantallas, paleta, accesibilidad y decisiones                                    |
| [Capturas](docs/capturas/)                   | Pantallas de la aplicación para el informe                                       |

## Requisitos

- Node.js 22.13 o superior (se recomienda Node 24 LTS). Usa el módulo `node:sqlite`
  incluido en Node, así que no hace falta instalar ninguna base de datos.
- Git y VS Code con las extensiones ESLint y Prettier.

## Pantallas y usuario inicial

| Dirección                    | Pantalla                                    |
| ---------------------------- | ------------------------------------------- |
| http://localhost:5173/       | Landing pública con los planes y su precio  |
| http://localhost:5173/login  | Inicio de sesión del personal               |
| http://localhost:5173/socios | CRUD de socios; solo con la sesión iniciada |

La API de socios responde **401** sin sesión. El primer usuario se crea al arrancar el backend con
las variables `USUARIO_ADMIN` y `CONTRASENA_ADMIN`, que **no se escriben en el código** (R-S02):

```bash
cp .env.example .env   # luego cambia la contraseña dentro de .env
```

`.env` no se sube al repositorio. Docker lo lee solo; sin Docker, define las dos variables en la
terminal antes de arrancar el backend. Si el usuario ya existe, cambiar `.env` no cambia su
contraseña: borra el volumen `datos-desarrollo` (o `backend/gimnasio.db`) para crearlo de nuevo.

## Instalación y ejecución sin Docker

```bash
git clone <URL-del-repositorio>
cd clean-code
npm install
npm run dev --workspace backend     # terminal 1: API en http://localhost:3000/api
npm run dev --workspace frontend    # terminal 2: app en http://localhost:5173
```

La base de datos `backend/gimnasio.db` se crea sola la primera vez. Node puede
mostrar el aviso `ExperimentalWarning: SQLite`; es normal y no afecta.

## Con Docker (recomendado para el equipo)

Solo hace falta [Docker Desktop](https://www.docker.com/products/docker-desktop/). No se instala
Node ni dependencias en la PC: todo corre en contenedores.

| Contenedor    | Para qué sirve                                            | Comando                                          |
| ------------- | --------------------------------------------------------- | ------------------------------------------------ |
| `backend`     | API en desarrollo, se reinicia al guardar                 | `docker compose up`                              |
| `frontend`    | React en desarrollo, en http://localhost:5173             | `docker compose up`                              |
| `calidad`     | Ejecuta `npm run verificar`                               | `docker compose run --rm calidad`                |
| `informe`     | Genera `informe.pdf` con el formato CIUNAS                | `docker compose run --rm informe`                |
| `api` + `web` | Versión de producción con nginx, en http://localhost:8080 | `docker compose --profile produccion up --build` |

```bash
cp .env.example .env             # primera vez: usuario inicial (cambia la contraseña)
docker compose up --build        # primera vez (descarga e instala todo)
docker compose up                # las siguientes veces
docker compose down              # detener
docker compose run --rm calidad  # verificar la guía de estilo antes de cada commit
docker compose run --rm informe  # generar informe.pdf desde docs/informe/ (formato CIUNAS)
```

El código se edita en la carpeta del proyecto con VS Code y los contenedores ven
los cambios al instante. La base de datos vive en el volumen `datos-desarrollo`.
Si cambian `package.json`, vuelvan a ejecutar `docker compose up --build`.

## Verificar que el código cumple la guía

```bash
npm run verificar         # Prettier + ESLint + TypeScript + jscpd + 111 pruebas
npm run medir-casos       # violaciones, función más larga y duplicación, antes y después
npm run duplicados-caso2  # jscpd encuentra la duplicación que ESLint no ve
```

## Estructura

```
backend/src/
  api/        controladorSocio.ts, controladorAutenticacion.ts, controladorPlanes.ts,
              manejadorDeErrores.ts                                 (adaptador HTTP)
  negocio/    socio.ts, servicioSocio.ts, servicioAutenticacion.ts, contrasenas.ts,
              fechas.ts, errores.ts                                 (reglas del negocio)
  datos/      repositorioSocio.ts, repositorioUsuario.ts (SQLite)   (acceso a datos)
frontend/src/
  paginas/      PaginaInicio, PaginaLogin, PaginaSocios              (pantallas)
  componentes/  BarraSuperior, TarjetaPlan, TablaSocios, FormularioSocio,
                AlertaRenovacion, Campo                              (presentación)
  servicios/    clienteHttp.ts (único fetch), apiSocios, apiAutenticacion, apiPlanes,
                useSocios, usePlanes, sesion.ts, navegacion.ts
frontend/public/imagenes/   foto de la portada
plantillas/     templates de código para cada capa y para pruebas
casos_refactorizacion/
  caso1_nombres/        nombres ambiguos y números mágicos
  caso2_duplicacion/    lógica copiada en tres funciones
  caso3_funcion_larga/  función de 34 líneas con SQL inseguro
docs/           informe, plan de trabajo, guion del video y capturas
video/          escenas animadas del video (Remotion, paquete aparte: cd video && npm install)
scripts/        generarInforme.mjs (informe.pdf con formato CIUNAS) y medirCasos.mjs (métricas)
GUIA_ESTILO.md  estándares del equipo y cómo se verifican
eslint.config.js, .prettierrc.json, .jscpd.json   reglas de la guía hechas configuración
```

## Equipo

| Integrante                        | Área                                             |
| --------------------------------- | ------------------------------------------------ |
| Dávila Isidro, Cristopher Leandro | Guía de estilo y verificación (coordinación)     |
| Lopez González, Lourdes Xiomara   | Investigación y casos de refactorización         |
| Guevara Cuchilla, Juan Alfredo    | Capa de negocio y API (backend)                  |
| Diaz Guzman, Nicole Geraldine     | Capa de datos (backend)                          |
| Vasquez Serafin, Nicol Angely     | Capa de presentación (React) y edición del video |
