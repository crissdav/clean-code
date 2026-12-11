# Estilo visual de FitSelva Gym

La interfaz usa un **fondo oscuro con acentos magenta**, inspirado en las landings de gimnasios:
títulos grandes en mayúsculas, botones rectos y fotos en blanco y negro. Todos los estilos están en
`frontend/src/estilos.css` y los colores se definen una sola vez, en `:root` (R-D01).

![Landing](capturas/captura_landing.png)

## Pantallas

| Ruta      | Pantalla                   | Quién la ve                 | Contenido                                                         |
| --------- | -------------------------- | --------------------------- | ----------------------------------------------------------------- |
| `/`       | `paginas/PaginaInicio.tsx` | Cualquier visitante         | Portada con la foto, lema y los 4 planes con su precio            |
| `/login`  | `paginas/PaginaLogin.tsx`  | El personal del gimnasio    | Usuario y contraseña; muestra el error si no coinciden            |
| `/socios` | `paginas/PaginaSocios.tsx` | Solo con la sesión iniciada | Alerta de renovación, formulario y tabla de socios; cerrar sesión |

Si alguien entra a `/socios` sin sesión, la misma dirección muestra el login, y al entrar muestra
los socios. Si la sesión vence mientras se usa la pantalla, la aplicación la borra y vuelve al
login.

## Paleta

| Variable              | Color     | Uso                                                        |
| --------------------- | --------- | ---------------------------------------------------------- |
| `--color-fondo`       | `#0e1016` | Fondo de la página y de los campos                         |
| `--color-superficie`  | `#171a23` | Tarjetas: formulario, login, tabla y planes                |
| `--color-borde`       | `#2c3140` | Bordes y separadores de filas                              |
| `--color-texto`       | `#f4f4f8` | Texto principal                                            |
| `--color-texto-suave` | `#a9afc2` | Etiquetas, textos secundarios y mensaje de lista vacía     |
| `--color-magenta`     | `#d1105a` | Botón principal, encabezado de la tabla, bordes de tarjeta |
| `--color-rosa`        | `#ff4f8b` | Precios, botón Eliminar y foco del teclado                 |
| `--color-alerta`      | `#ffb020` | Alerta de membresías por renovar                           |
| `--color-error`       | `#ff8a80` | Mensajes de error                                          |

Los degradados `--degradado-marca` (título de la portada) y `--degradado-barra` (barra superior)
van del magenta al rosa y del magenta al fondo.

## Accesibilidad (WCAG 2.2)

- **Contraste.** Cada pareja de texto y fondo supera 4.5:1 (nivel AA): blanco sobre magenta 5.3:1,
  texto suave sobre las tarjetas 7.9:1, rosa sobre las tarjetas 5.6:1 y texto oscuro sobre la
  alerta 10.3:1.
- **Teclado.** Todo elemento con foco muestra un contorno rosa de 3 px (`:focus-visible`).
- **Imágenes.** La foto de la portada tiene un texto alternativo que describe la escena; la pesa
  del logo es decorativa y se oculta a los lectores de pantalla (`aria-hidden`).
- **Formularios.** Cada campo está dentro de su `label`, y el login usa `autoComplete` para que el
  navegador recuerde el usuario.

## Tipografía y componentes

- **Fuente del sistema** (`Segoe UI`, `Roboto`…): no se descarga ninguna fuente externa.
- **Títulos** en mayúsculas, peso 800 y espaciado amplio; el tamaño se adapta a la pantalla con
  `clamp()`.
- **Botones** por clase, no por posición: `boton-primario` (magenta), `boton-secundario` (borde
  claro), `boton-editar` y `boton-eliminar` (rosa, se rellena al pasar el mouse).
- **Barra superior** (`componentes/BarraSuperior.tsx`): logo que lleva al inicio y, a la derecha,
  las acciones de cada pantalla.
- **Tarjetas** de formulario, login y planes con una franja magenta arriba.

## Celulares

Por debajo de 800 px la portada pasa a una columna con la foto debajo del texto, la barra superior
reduce su tamaño y la tabla de socios se desliza de lado en lugar de apretar sus ocho columnas.

## Decisiones

| Decisión                                       | Por qué                                                                                                     |
| ---------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| Navegación propia en `servicios/navegacion.ts` | Son tres rutas fijas; `react-router` agregaría una dependencia que no hace falta (KISS, R-D02)              |
| Los planes se piden a `GET /api/planes`        | El precio vive solo en el catálogo del backend; escribirlo también en React duplicaría la regla (R-D01)     |
| Un solo `clienteHttp.ts` llama a `fetch`       | Agrega el token y traduce los errores en un lugar; antes esa lógica estaba solo en `apiSocios.ts` (R-D01)   |
| La sesión se guarda en `sessionStorage`        | Se borra al cerrar la pestaña; el servidor además la vence a las 8 horas                                    |
| Las páginas van en `frontend/src/paginas/`     | Coordinan componentes y servicios; ESLint les prohíbe llamar a `fetch`, igual que a los componentes (R-A01) |
