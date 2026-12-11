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

El miniproducto tiene 111 pruebas automáticas escritas con Vitest, repartidas en cinco grupos que
siguen las capas del diseño (tabla 5). Las pruebas del backend usan una base SQLite en memoria, de
modo que cada una empieza con datos limpios y no toca la base real; las del frontend dibujan los
componentes en un navegador simulado (jsdom) y los usan como lo haría la recepcionista: escriben
en el formulario, pulsan botones y confirman el borrado. Cada regla del negocio de la sección 3
tiene al menos una prueba con un dato válido y otra con uno inválido (R-P01).

**Tabla 5**
_Pruebas automáticas del miniproducto por grupo_

| Grupo        | Pruebas | Qué comprueban                         |
| ------------ | ------: | -------------------------------------- |
| Negocio      |      36 | Reglas del socio, fechas y servicio    |
| API y sesión |      24 | Respuestas HTTP, login y sesión        |
| Pantallas    |      14 | Formulario, tabla, alerta y navegación |
| Casos        |      16 | Mismo resultado antes y después (4.3)  |
| Herramientas |      21 | ESLint, infraestructura y templates    |
| **Total**    | **111** |                                        |

_Nota._ Elaboración propia con el resultado de `npm run test`.

Las pruebas forman parte de `npm run verificar`, así que corren antes de cada commit y en cada pull
request; ninguna puede fallar para que un cambio entre a `main`. Las de la sesión se agregaron junto
con el login: comprueban, por ejemplo, que la lista de socios responde 401 sin sesión iniciada y
que una contraseña incorrecta recibe un mensaje genérico, sin revelar si el usuario existe.

## 5.3 Capturas de pantalla

La figura 3 muestra el ingreso del personal con una contraseña incorrecta: el mensaje no indica
cuál de los dos datos falló. La figura 4 muestra la pantalla de socios ya con la sesión iniciada:
la alerta lista las membresías por renovar y la columna de días indica cuánto falta para cada
vencimiento.

::: figura

**Figura 3**
_Pantalla de inicio de sesión con credenciales incorrectas_

![](../capturas/captura_login.png){width=12cm}

_Nota._ Captura propia del miniproducto.

:::

::: figura

**Figura 4**
_Pantalla de socios y membresías con la alerta de renovación_

![](../capturas/captura_socios.png){width=12cm}

_Nota._ Captura propia del miniproducto.

:::
