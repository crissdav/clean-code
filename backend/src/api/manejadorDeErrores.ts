/** Traduce los errores del negocio a respuestas HTTP en un solo lugar (R-D01). */
import type { NextFunction, Request, Response } from 'express';

import {
  CredencialesInvalidasError,
  DniDuplicadoError,
  SesionInvalidaError,
  SocioInvalidoError,
  SocioNoEncontradoError,
} from '../negocio/errores.ts';
import {
  HTTP_CONFLICTO,
  HTTP_ERROR_INTERNO,
  HTTP_NO_AUTORIZADO,
  HTTP_NO_ENCONTRADO,
  HTTP_SOLICITUD_INVALIDA,
} from './codigosHttp.ts';

const CODIGO_HTTP_POR_ERROR = new Map<string, number>([
  [SocioInvalidoError.name, HTTP_SOLICITUD_INVALIDA],
  [SocioNoEncontradoError.name, HTTP_NO_ENCONTRADO],
  [DniDuplicadoError.name, HTTP_CONFLICTO],
  [CredencialesInvalidasError.name, HTTP_NO_AUTORIZADO],
  [SesionInvalidaError.name, HTTP_NO_AUTORIZADO],
]);
// express.json() marca así el error cuando el cuerpo de la petición no es un JSON válido.
const TIPO_JSON_INVALIDO = 'entity.parse.failed';

/** Error tal como llega al middleware; los de express.json() traen además un "type". */
type ErrorRecibido = Error & { type?: string };

/** Devuelve el código HTTP y el mensaje que corresponden al error. */
function traducirError(error: ErrorRecibido): [codigoHttp: number, mensaje: string] {
  if (error.type === TIPO_JSON_INVALIDO) {
    return [HTTP_SOLICITUD_INVALIDA, 'El cuerpo de la petición no es un JSON válido'];
  }
  const codigoHttp = CODIGO_HTTP_POR_ERROR.get(error.name);
  return codigoHttp === undefined
    ? [HTTP_ERROR_INTERNO, 'Error interno del servidor']
    : [codigoHttp, error.message];
}

/** Middleware de Express que responde { error: mensaje } con el código adecuado. */
export function manejarErrores(
  error: ErrorRecibido,
  _peticion: Request,
  respuesta: Response,
  _siguiente: NextFunction,
): void {
  const [codigoHttp, mensaje] = traducirError(error);
  if (codigoHttp === HTTP_ERROR_INTERNO) {
    // Al usuario no se le muestran detalles internos, pero el equipo necesita verlos en el registro.
    console.error(error);
  }
  respuesta.status(codigoHttp).json({ error: mensaje });
}
