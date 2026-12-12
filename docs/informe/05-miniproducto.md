# V. Miniproducto

## 5.1. Diseño y arquitectura por capas

El miniproducto se divide en tres capas, como pide la guía del curso: **presentación**,
**negocio** y **datos**, más una capa delgada de **API** que traduce las peticiones HTTP a llamadas
del negocio. Cada capa tiene una sola responsabilidad y solo conoce a la que está debajo
(**Figura 1**).

::: figura

```mermaid
flowchart TB
  subgraph presentacion["Presentación · frontend (React)"]
    paginas["paginas/<br/>PaginaInicio, PaginaLogin,<br/>PaginaSocios"]
    componentes["componentes/<br/>TablaSocios, FormularioSocio,<br/>AlertaRenovacion, BarraSuperior…"]
    servicios["servicios/<br/>useSocios, usePlanes (estado)<br/>clienteHttp (único fetch)"]
    paginas --> componentes
    paginas --> servicios
  end

  subgraph api["API · backend/src/api (Express)"]
    controlador["controladorSocio<br/>controladorAutenticacion<br/>controladorPlanes"]
    manejador["manejadorDeErrores<br/>error → código HTTP"]
  end

  subgraph negocio["Negocio · backend/src/negocio"]
    servicio["ServicioSocio<br/>ServicioAutenticacion"]
    socio["socio.ts, contrasenas.ts<br/>reglas y catálogo de planes"]
    fechas["fechas.ts"]
    errores["errores.ts"]
    contrato[["RepositorioDeSocios<br/>RepositorioDeUsuarios<br/>(interfaces)"]]
    servicio --> socio --> fechas
    servicio --> contrato
  end

  subgraph datos["Datos · backend/src/datos"]
    repositorio["RepositorioSocio<br/>RepositorioUsuario"]
  end

  bd[("SQLite<br/>tablas socio y usuario")]

  servicios -- "HTTP + JSON + token" --> controlador
  controlador --> servicio
  manejador --> errores
  repositorio -. "implementa" .-> contrato
  repositorio --> bd
```

**Figura 1.** Capas del miniproducto y dependencias entre sus módulos

_Nota._ Elaboración propia. La flecha punteada indica que la capa de datos implementa una interfaz
definida por la capa de negocio.

:::

**Presentación.** Es la interfaz en React, con tres pantallas: la página de inicio pública, el
login y la pantalla de socios, que solo se muestra con la sesión iniciada. Los componentes solo
muestran datos y capturan lo que escribe el usuario; no validan reglas ni llaman a la API. Todo el
acceso a la API está en `servicios/`, y `clienteHttp.ts` es el único que llama a `fetch`.

**API.** Los controladores asocian cada URL con un caso de uso (**Tabla 3**). Los errores se
manejan en un solo lugar, `manejadorDeErrores.ts`, que traduce cada error del negocio a su código
HTTP; ante un error inesperado responde 500 con un mensaje genérico, sin mostrar detalles internos.

**Negocio.** Contiene las reglas de la sección 3, el catálogo de planes y los casos de uso. No
importa Express, React ni SQLite: ESLint lo impide (R-A01), de modo que la separación no depende
solo de la disciplina del equipo. La propia capa de negocio define la interfaz
`RepositorioDeSocios`, y `ServicioSocio` la recibe por su constructor (R-A02): es el principio de
inversión de dependencias (Martin, 2017) aplicado al patrón repositorio (Fowler, 2002). Gracias a
eso, las pruebas usan una base SQLite en memoria, y cambiar de base de datos solo requeriría otra
clase que cumpla la misma interfaz.

**Datos.** `RepositorioSocio` guarda y lee socios con consultas constantes y parámetros `?`
(R-S01), sin ninguna regla del negocio. La tabla `socio` guarda el DNI (clave primaria), el nombre,
la edad, el plan, las fechas de inicio y de vencimiento, y el precio cobrado; la tabla `usuario`
guarda al personal con su contraseña cifrada con scrypt y una sal aleatoria, nunca en texto plano.

::: tabla

**Tabla 3.** Endpoints de la API

| Método | Ruta                      | Qué hace                                       | Respuesta correcta | Errores posibles |
| ------ | ------------------------- | ---------------------------------------------- | ------------------ | ---------------- |
| GET    | `/api/planes`             | Lista los planes con su duración y precio      | 200                | —                |
| POST   | `/api/auth/login`         | Inicia sesión y devuelve un token              | 200                | 401              |
| POST   | `/api/auth/logout`        | Cierra la sesión del token enviado             | 204                | —                |
| GET    | `/api/socios`             | Lista los socios ordenados por nombre          | 200                | 401              |
| GET    | `/api/socios/por-renovar` | Lista las membresías vencidas o por vencer     | 200                | 401              |
| GET    | `/api/socios/:dni`        | Devuelve un socio                              | 200                | 401, 404         |
| POST   | `/api/socios`             | Registra un socio y calcula vencimiento/precio | 201                | 400, 401, 409    |
| PUT    | `/api/socios/:dni`        | Actualiza o renueva un socio                   | 200                | 400, 401, 404    |
| DELETE | `/api/socios/:dni`        | Elimina un socio                               | 204                | 401, 404         |

_Nota._ 400: datos que incumplen una regla o JSON mal formado; 401: credenciales incorrectas o
petición sin una sesión válida; 404: el DNI no existe; 409: el DNI ya está registrado. La sesión
vence a las 8 horas.

:::

**Templates por capa.** La carpeta `plantillas/` tiene un template por capa (negocio, datos, API,
presentación y pruebas) con los mismos patrones del código de socios. Pasan la misma verificación
que el resto del código, de modo que una entidad nueva, como una futura `ClaseGrupal`, nace
cumpliendo la guía.

**Stack tecnológico.** El equipo usó TypeScript en el frontend y en el backend, para trabajar con un
solo lenguaje y que los tipos marquen el contrato entre capas (**Tabla 4**). La base de datos y el
cifrado vienen incluidos en Node.js, de modo que el backend tiene una sola dependencia de
producción: Express.

::: tabla

**Tabla 4.** Stack tecnológico del miniproducto

<!-- prettier-ignore -->
| Parte         | Tecnología y versión                                                                                             | Uso en el miniproducto                                                                                                                                    |
| ------------- | ------------------------------ | ------------------------------------------- |
| Frontend      | React 19.3, Vite 8.4 y nginx 1.29                                                                                | Interfaz de tres pantallas (inicio, login y socios); Vite sirve, compila y reenvía `/api` al backend; nginx entrega los archivos compilados en producción |
| Backend       | Node.js 24, Express 5.3 y tsx 4.23                                                                               | API REST con JSON (**Tabla 3**); tsx ejecuta TypeScript sin compilar; `node:crypto` cifra las contraseñas con scrypt y genera los tokens de sesión        |
| Base de datos | SQLite con `node:sqlite` (incluido en Node)                                                                      | Tablas `socio` y `usuario`, sin servidor que instalar; un archivo en un volumen de Docker y una base en memoria en las pruebas                            |
| Lenguaje      | TypeScript 6.0 en modo estricto                                                                                  | El mismo en el frontend y el backend                                                                                                                      |
| Calidad       | Vitest 5.1, Testing Library 16.3, supertest 7.3, ESLint 10.16, typescript-eslint 8.75, Prettier 3.10 y jscpd 5.4 | Pruebas automáticas (sección 5.2) y verificación de la guía de estilo                                                                                     |
| Entorno       | Docker Compose y GitHub Actions                                                                                  | La misma verificación en cada equipo y en cada pull request                                                                                               |

_Nota._ Elaboración propia. Versiones tomadas de `package-lock.json`.

:::

## 5.2. Pruebas

El miniproducto tiene 111 pruebas automáticas escritas con Vitest, agrupadas según las capas del
diseño (**Tabla 5**). Las del backend usan una base SQLite en memoria, de modo que cada una empieza
con datos limpios; las del frontend usan los componentes como lo haría la recepcionista: escriben
en el formulario, pulsan botones y confirman el borrado. Cada regla del negocio tiene al menos una
prueba con un dato válido y otra con uno inválido (R-P01), y las de la sesión comprueban, por
ejemplo, que la lista de socios responde 401 sin sesión iniciada.

::: tabla

**Tabla 5.** Pruebas automáticas del miniproducto por grupo

| Grupo        | Pruebas | Qué comprueban                         |
| ------------ | ------: | -------------------------------------- |
| Negocio      |      36 | Reglas del socio, fechas y servicio    |
| API y sesión |      24 | Respuestas HTTP, login y sesión        |
| Pantallas    |      14 | Formulario, tabla, alerta y navegación |
| Casos        |      16 | Mismo resultado antes y después (4.3)  |
| Herramientas |      21 | ESLint, infraestructura y templates    |
| **Total**    | **111** |                                        |

_Nota._ Elaboración propia con el resultado de `npm run test`.

:::

## 5.3. Capturas de pantalla

La **Figura 2** muestra dos pantallas del miniproducto. A la izquierda, el ingreso del personal con
una contraseña incorrecta: el mensaje no indica cuál de los dos datos falló. A la derecha, la
pantalla de socios: la alerta lista las membresías por renovar y la columna de días indica cuánto
falta para cada vencimiento.

::: figura

![](../capturas/captura_login.png){width=7.4cm} ![](../capturas/captura_socios.png){width=7.4cm}

**Figura 2.** Pantallas de inicio de sesión (izquierda) y de socios con la alerta de renovación (derecha)

_Nota._ Capturas propias del miniproducto.

:::

## 5.4. Video tutorial y presentación

**Video tutorial.** El video dura 8 minutos y 13 segundos y sigue las cuatro partes de la guía del
curso en diez escenas: presentación del equipo (escenas 1 y 2), el problema con los tres casos y
sus 58 violaciones (3 y 4), el enfoque con la guía de estilo y la refactorización (5 y 6), la
demostración de las capas, de la aplicación y de la verificación en Docker y GitHub Actions (7 a 9)
y el cierre con las respuestas a las preguntas guía y la lección de cada integrante (10). Se
programó con Remotion, una biblioteca que arma videos con componentes de React, a partir del guion
de `docs/guion_video.md`; las animaciones muestran el código real de `casos_refactorizacion/`.

La narración la hace Claude, un asistente de inteligencia artificial, con una sola voz sintética
(una voz de varón, `es-MX-JorgeNeural`, generada con edge-tts). El video lo declara al inicio, en pantalla con la
marca "Narra Claude · voz IA" y en los créditos. En cada parte aparece el integrante que la
desarrolló, con su nombre, lo que hizo y subtítulos; si un integrante graba su clip, este reemplaza
a la narración sin cambiar el resto del video. Para difundir el trabajo en redes, el equipo preparó
además un resumen vertical de un minuto (1080 × 1920), con la misma voz y animaciones para cada
dato: el problema, la guía, la refactorización, la aplicación y el equipo.

**Presentación.** Para la exposición, el equipo preparó una presentación de 21 diapositivas en
HTML (`docs/presentacion/index.html`) que resume el informe. Cada diapositiva indica quién la
presenta y tiene notas para el expositor; se recorre con el teclado y la diapositiva de los casos
permite alternar entre el código de antes y el de después.
