# 5. Miniproducto

## 5.1 Diseño y arquitectura por capas

El miniproducto se divide en tres capas, como pide la guía del curso: **presentación**,
**negocio** y **datos**. A ellas se suma una capa delgada de **API**, que traduce las peticiones
HTTP a llamadas de la capa de negocio. Cada capa tiene una sola responsabilidad y solo conoce a la
capa que está debajo; la figura 1 muestra los módulos de cada una y la dirección de sus
dependencias.

**Figura 1**
_Capas del miniproducto y dependencias entre sus módulos_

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

_Nota._ Elaboración propia. La flecha punteada indica que la capa de datos implementa una interfaz
definida por la capa de negocio.

**Presentación.** Es la interfaz en React, con tres pantallas: la landing pública (`/`), el login
(`/login`) y la pantalla de socios (`/socios`), que solo se muestra con la sesión iniciada. Las
páginas coordinan componentes y servicios; los componentes solo muestran datos y capturan lo que
escribe el usuario. Ninguno valida reglas del negocio ni llama a la API directamente. Todo el
acceso a la API está en `servicios/`: `clienteHttp.ts` es el único que llama a `fetch`, agrega el
token de la sesión y traduce los errores; `apiSocios.ts`, `apiAutenticacion.ts` y `apiPlanes.ts`
definen las rutas, y `useSocios.ts` guarda el estado de la pantalla. El estilo visual se describe
en `docs/estilo_visual.md`.

**API.** `controladorSocio.ts` asocia cada URL con un caso de uso y convierte el resultado en JSON.
Los errores no se manejan en cada ruta, sino en un solo lugar, `manejadorDeErrores.ts`, que traduce
cada error del negocio al código HTTP que le corresponde (tabla 4). Si ocurre un error inesperado,
responde 500 con un mensaje genérico y registra el detalle en la consola del servidor, para no
mostrar información interna al usuario.

**Negocio.** Contiene las reglas del gimnasio descritas en la sección 3: la entidad `Socio`, el
catálogo de planes, el cálculo del vencimiento y del precio, y el servicio con los casos de uso.
Esta capa no importa Express, React ni SQLite; ESLint lo impide con la regla
`no-restricted-imports` (R-A01), de modo que la separación no depende solo de la disciplina del
equipo.

**Datos.** `RepositorioSocio` guarda y lee socios en SQLite con consultas constantes y parámetros
`?` (R-S01), y convierte cada fila de la tabla en una entidad del negocio. No contiene ninguna
regla: no valida edades ni calcula fechas.

### Inversión de dependencias

La capa de negocio necesita guardar socios, pero no debe depender de SQLite. Por eso es la propia
capa de negocio la que define la interfaz `RepositorioDeSocios`, con las cuatro operaciones que
necesita, y la capa de datos la implementa. `ServicioSocio` recibe el repositorio por su
constructor (R-A02) y nunca lo crea. Martin (2017) llama a esto principio de inversión de
dependencias: los detalles, como la base de datos, dependen de las reglas del negocio, y no al
revés. El repositorio sigue el patrón del mismo nombre que describe Fowler (2002): una colección de
objetos del dominio que oculta cómo se guardan.

Esta decisión tiene un efecto directo en las pruebas: el servicio se prueba con una base SQLite en
memoria (`":memory:"`), sin archivos ni servidores, y cambiar SQLite por otra base de datos solo
requeriría escribir otra clase que cumpla la misma interfaz. Las piezas se conectan en un único
lugar, `backend/src/app.ts`.

### Endpoints de la API

**Tabla 4**
_Endpoints de la API_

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

_Nota._ 400: datos que incumplen una regla o JSON mal formado; 401: credenciales incorrectas, o
petición sin una sesión válida (cabecera `Authorization: Bearer <token>`); 404: el DNI no existe;
409: el DNI ya está registrado. Las rutas `/api/socios` pasan antes por el middleware
`exigirSesion`. Las contraseñas se guardan cifradas con scrypt y una sal aleatoria, y la sesión
vence a las 8 horas.

### Flujo de un registro

La figura 2 sigue una petición de registro a través de las capas, en el caso correcto y en el caso
en que un dato incumple una regla.

**Figura 2**
_Secuencia del registro de un socio_

```mermaid
sequenceDiagram
  actor Recepcion as Recepción
  participant UI as FormularioSocio + useSocios
  participant API as controladorSocio
  participant N as socio.ts + ServicioSocio
  participant D as RepositorioSocio
  participant M as manejadorDeErrores

  Recepcion->>UI: completa el formulario y pulsa Guardar
  UI->>API: POST /api/socios (JSON)
  API->>N: crearSocio(datos)
  alt los datos cumplen las reglas
    N-->>API: Socio con vencimiento y precio
    API->>N: registrarSocio(socio)
    N->>D: buscarPorDni(dni) y guardar(socio)
    API-->>UI: 201 + socio
    UI->>API: vuelve a pedir las listas
    UI-->>Recepcion: el socio aparece en la tabla
  else algún dato incumple una regla
    N--)M: lanza SocioInvalidoError
    M-->>UI: 400 + mensaje de la regla
    UI-->>Recepcion: muestra el mensaje de error
  end
```

_Nota._ Elaboración propia.

### Modelo de datos

La tabla principal es `socio`, con el DNI como clave primaria. Se guardan también
la fecha de vencimiento y el precio, aunque los calcula el negocio, por dos razones: la consulta de
membresías por renovar no necesita recalcularlos para cada socio, y el precio debe conservar el
monto que el socio pagó aunque la tarifa cambie después.

| Columna             | Tipo    | Descripción                                          |
| ------------------- | ------- | ---------------------------------------------------- |
| `dni`               | TEXT    | Clave primaria, 8 dígitos                            |
| `nombre`            | TEXT    | Nombre completo                                      |
| `edad`              | INTEGER | Edad en años                                         |
| `plan`              | TEXT    | `mensual`, `trimestral`, `semestral` o `anual`       |
| `fecha_inicio`      | TEXT    | Fecha de inicio, formato `AAAA-MM-DD`                |
| `fecha_vencimiento` | TEXT    | Calculada por el negocio al registrar o renovar      |
| `precio`            | REAL    | Soles cobrados según el plan, al registrar o renovar |

La tabla `usuario` guarda al personal que puede iniciar sesión: `nombre_usuario` (clave primaria)
y `contrasena_cifrada`, con la sal y el resultado de scrypt. Nunca se guarda la contraseña.

### Templates por capa

Para que una entidad nueva siga el mismo diseño, la carpeta `plantillas/` tiene un template por
capa (negocio, datos, API, presentación y pruebas) con los mismos patrones del código de socios:
errores que extienden de `ReglaDeNegocioError`, una interfaz de repositorio definida en el negocio,
consultas parametrizadas y un controlador que no contiene reglas. Los templates pasan la misma
verificación que el resto del código y tienen sus propias pruebas, de modo que copiar uno no
introduce violaciones de la guía. Su `README.md` enumera los pasos para agregar una entidad, como
una futura `ClaseGrupal`.

## 5.2 Pruebas

Las pruebas cumplen la regla R-P01: cada regla del negocio y cada endpoint tiene al menos una. Se
escriben con Vitest, se describen en español y siguen tres bloques: preparar, actuar y verificar
(R-P02). La API se prueba con Supertest sobre una base SQLite en memoria, y la interfaz con Testing
Library, que simula lo que hace el usuario: escribir, hacer clic y leer la pantalla.

**Tabla 5**
_Pruebas automatizadas por capa_

| Capa                     | Qué comprueban                                                         | Pruebas |
| ------------------------ | ---------------------------------------------------------------------- | ------- |
| Negocio                  | Reglas del socio, fechas límite, servicio, contraseñas y sesiones      | 44      |
| API                      | Códigos HTTP, inicio de sesión, rutas protegidas (401) y planes        | 16      |
| Presentación             | Formulario, tabla, confirmación al eliminar y navegación entre páginas | 14      |
| Casos de refactorización | Que cada `antes.ts` y su `despues.ts` den el mismo resultado           | 16      |
| Templates y verificación | Templates, reglas de ESLint y misma verificación en PC, Docker y CI    | 21      |
| **Total**                |                                                                        | **111** |

_Nota._ Elaboración propia a partir de los 12 archivos de prueba del repositorio.

Las pruebas de la interfaz no levantan el servidor: reemplazan `fetch` por una API simulada. Así
comprueban, por ejemplo, que después de iniciar sesión cada petición lleva el token y que, si el
servidor rechaza una sesión vencida, la aplicación vuelve al login. Todas corren con
`docker compose run --rm calidad` (figura 5), y GitHub Actions las repite en cada push.

## 5.3 Capturas de pantalla

La aplicación tiene tres pantallas: la landing pública, el inicio de sesión y la gestión de socios.
Las figuras 3 y 4 muestran la primera y la última; la figura 5, la verificación completa en verde.

**Figura 3**
_Landing pública con los planes y su precio_

![](../capturas/captura_landing.png){width=75%}

_Nota._ Los precios se leen de `GET /api/planes`; no están escritos en React (R-D01).

**Figura 4**
_Pantalla de socios con la alerta de renovación y los días para vencer_

![](../capturas/captura_socios.png){width=75%}

_Nota._ Solo se muestra con la sesión iniciada; eliminar pide confirmación.

**Figura 5**
_Verificación con `docker compose run --rm calidad`_

![](../capturas/captura_calidad.png){width=75%}

_Nota._ Prettier, ESLint, TypeScript, jscpd y las 111 pruebas terminan sin errores.
