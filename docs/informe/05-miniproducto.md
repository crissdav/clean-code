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
    componentes["componentes/<br/>TablaSocios, FormularioSocio,<br/>AlertaRenovacion, Campo"]
    servicios["servicios/<br/>useSocios (estado)<br/>apiSocios (cliente HTTP)"]
    componentes --> servicios
  end

  subgraph api["API · backend/src/api (Express)"]
    controlador["controladorSocio<br/>rutas /api/socios"]
    manejador["manejadorDeErrores<br/>error → código HTTP"]
  end

  subgraph negocio["Negocio · backend/src/negocio"]
    servicio["ServicioSocio<br/>casos de uso"]
    socio["socio.ts<br/>entidad, planes y reglas"]
    fechas["fechas.ts"]
    errores["errores.ts"]
    contrato[["RepositorioDeSocios<br/>(interfaz)"]]
    servicio --> socio --> fechas
    servicio --> contrato
  end

  subgraph datos["Datos · backend/src/datos"]
    repositorio["RepositorioSocio"]
  end

  bd[("SQLite<br/>tabla socio")]

  servicios -- "HTTP + JSON" --> controlador
  controlador --> servicio
  manejador --> errores
  repositorio -. "implementa" .-> contrato
  repositorio --> bd
```

_Nota._ Elaboración propia. La flecha punteada indica que la capa de datos implementa una interfaz
definida por la capa de negocio.

**Presentación.** Es la interfaz en React. Los componentes solo muestran datos y capturan lo que
escribe el usuario; no validan reglas del negocio ni llaman a la API directamente. Todo el acceso a
la API está en `servicios/`: `apiSocios.ts` envía las peticiones y `useSocios.ts` guarda el estado
de la pantalla.

**API.** `controladorSocio.ts` asocia cada URL con un caso de uso y convierte el resultado en JSON.
Los errores no se manejan en cada ruta, sino en un solo lugar, `manejadorDeErrores.ts`, que traduce
cada error del negocio al código HTTP que le corresponde (tabla 4). Si ocurre un error inesperado,
responde 500 con un mensaje genérico y registra el detalle en la consola del servidor, para no
mostrar información interna al usuario.

**Negocio.** Contiene las reglas del gimnasio descritas en la sección 3.4: la entidad `Socio`, el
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
_Endpoints de la API de socios_

| Método | Ruta                      | Qué hace                                       | Respuesta correcta | Errores posibles |
| ------ | ------------------------- | ---------------------------------------------- | ------------------ | ---------------- |
| GET    | `/api/socios`             | Lista los socios ordenados por nombre          | 200                | —                |
| GET    | `/api/socios/por-renovar` | Lista las membresías vencidas o por vencer     | 200                | —                |
| GET    | `/api/socios/:dni`        | Devuelve un socio                              | 200                | 404              |
| POST   | `/api/socios`             | Registra un socio y calcula vencimiento/precio | 201                | 400, 409         |
| PUT    | `/api/socios/:dni`        | Actualiza o renueva un socio                   | 200                | 400, 404         |
| DELETE | `/api/socios/:dni`        | Elimina un socio                               | 204                | 404              |

_Nota._ 400: datos que incumplen una regla o JSON mal formado; 404: el DNI no existe; 409: el DNI
ya está registrado.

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

La base de datos tiene una sola tabla, `socio`, con el DNI como clave primaria. Se guardan también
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

### Templates por capa

Para que una entidad nueva siga el mismo diseño, la carpeta `plantillas/` tiene un template por
capa (negocio, datos, API, presentación y pruebas) con los mismos patrones del código de socios:
errores que extienden de `ReglaDeNegocioError`, una interfaz de repositorio definida en el negocio,
consultas parametrizadas y un controlador que no contiene reglas. Los templates pasan la misma
verificación que el resto del código y tienen sus propias pruebas, de modo que copiar uno no
introduce violaciones de la guía. Su `README.md` enumera los pasos para agregar una entidad, como
una futura `ClaseGrupal`.

## 5.2 Pruebas

<!-- PENDIENTE: Nicol (T21). -->

## 5.3 Capturas de pantalla

<!-- PENDIENTE: Nicol (T21). -->

---

<!-- Referencias de esta sección: copiarlas a 07-referencias.md (tarea T23). -->

## Referencias usadas en este capítulo

Fowler, M. (2002). _Patterns of enterprise application architecture_. Addison-Wesley.

Martin, R. C. (2017). _Clean architecture: A craftsman's guide to software structure and design_.
Prentice Hall.
