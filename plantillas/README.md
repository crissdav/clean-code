# Templates de código por capa

Para agregar una entidad nueva del caso de negocio (por ejemplo `ClaseGrupal`),
copie el template de cada capa a su carpeta, reemplace `Entidad`/`entidad` por el
nombre real y complete lo marcado con `PENDIENTE`.

| Capa                 | Template                     | Destino                            | Ejemplo real                   |
| -------------------- | ---------------------------- | ---------------------------------- | ------------------------------ |
| Presentación (React) | `presentacion.plantilla.tsx` | `frontend/src/componentes/`        | `TablaSocios.tsx`              |
| API (backend)        | `api.plantilla.ts`           | `backend/src/api/`                 | `controladorSocio.ts`          |
| Negocio              | `negocio.plantilla.ts`       | `backend/src/negocio/`             | `socio.ts`, `servicioSocio.ts` |
| Datos                | `datos.plantilla.ts`         | `backend/src/datos/`               | `repositorioSocio.ts`          |
| Pruebas              | `plantilla.test.ts`          | `backend/test/` o `frontend/test/` | `servicioSocio.test.ts`        |

El template de presentación solo trae el componente. La llamada a la API no tiene template: se
copia de los ejemplos reales `apiSocios.ts` (rutas de la API) y `useSocios.ts` (estado y acciones),
porque los componentes y las páginas nunca llaman a fetch (R-A01). Ninguno de los dos llama a
`fetch` directamente: usan `enviar()` de `clienteHttp.ts`, que agrega el token de la sesión y
traduce los errores en un solo lugar.

## Pasos para una entidad nueva en el backend

1. **Negocio.** Copie la entidad, `validarEntidad`, `crearEntidad` y el servicio. Mueva las
   clases de error a `negocio/errores.ts`: deben extender de `ReglaDeNegocioError`, que les pone
   el nombre de su clase. Si extendieran de `Error` directamente, la API respondería 500.
2. **Datos.** Copie el repositorio, escriba la tabla y convierta cada fila con su función
   `filaA…`. Las consultas son constantes con `?` (R-S01).
3. **API.** Copie el controlador y sus rutas, y móntelas en `backend/src/app.ts` antes de
   `manejarErrores`.
4. **Errores.** Agregue cada error nuevo al mapa `CODIGO_HTTP_POR_ERROR` de
   `api/manejadorDeErrores.ts` (400, 404 o 409).
5. **Pruebas.** Copie `plantilla.test.ts`: al menos una prueba por regla y por endpoint (R-P01).

Los templates pasan ESLint, Prettier, el compilador de TypeScript y sus propias pruebas, igual
que el resto del código, así que copiar uno nunca introduce una violación de la guía.
