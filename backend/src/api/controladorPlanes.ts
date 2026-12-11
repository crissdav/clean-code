/** Adaptador HTTP del catálogo de planes. Es público: la landing lo muestra sin iniciar sesión. */
import { type Request, type Response, Router } from 'express';

import { listarPlanes } from '../negocio/socio.ts';

/** GET /api/planes: duración y precio de cada plan, tomados del único catálogo (R-D01). */
function responderPlanes(_peticion: Request, respuesta: Response): void {
  respuesta.json(listarPlanes());
}

/** Asocia la URL del catálogo con su respuesta. */
export function crearRutasPlanes(): Router {
  return Router().get('/', responderPlanes);
}
