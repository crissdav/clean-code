# Templates de código por capa

Para agregar una entidad nueva del caso de negocio (por ejemplo `Proveedor`),
copie el template de cada capa a su carpeta, reemplace `Entidad`/`entidad` por el
nombre real y complete lo marcado con `PENDIENTE`.

| Capa                 | Template                     | Destino                                                 | Ejemplo real                            |
| -------------------- | ---------------------------- | ------------------------------------------------------- | --------------------------------------- |
| Presentación (React) | `presentacion.plantilla.tsx` | `frontend/src/componentes/` y `frontend/src/servicios/` | `TablaProductos.tsx`, `apiProductos.ts` |
| API (backend)        | `api.plantilla.ts`           | `backend/src/api/`                                      | `controladorProducto.ts`                |
| Negocio              | `negocio.plantilla.ts`       | `backend/src/negocio/`                                  | `producto.ts`, `servicioProducto.ts`    |
| Datos                | `datos.plantilla.ts`         | `backend/src/datos/`                                    | `repositorioProducto.ts`                |
| Pruebas              | `plantilla.test.ts`          | `backend/test/` o `frontend/test/`                      | `servicioProducto.test.ts`              |

Los templates pasan ESLint, Prettier y el compilador de TypeScript igual que el
resto del código, así que copiar uno nunca introduce una violación de la guía.
