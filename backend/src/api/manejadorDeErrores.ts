/** Traduce los errores del negocio a respuestas HTTP en un solo lugar (R-D01). */
import type { NextFunction, Request, Response } from 'express';

import {
  CodigoDuplicadoError,
  ProductoInvalidoError,
  ProductoNoEncontradoError,
} from '../negocio/errores.ts';
import {
  HTTP_CONFLICTO,
  HTTP_ERROR_INTERNO,
  HTTP_NO_ENCONTRADO,
  HTTP_SOLICITUD_INVALIDA,
} from './codigosHttp.ts';

const CODIGO_HTTP_POR_ERROR = new Map<string, number>([
  [ProductoInvalidoError.name, HTTP_SOLICITUD_INVALIDA],
  [ProductoNoEncontradoError.name, HTTP_NO_ENCONTRADO],
  [CodigoDuplicadoError.name, HTTP_CONFLICTO],
]);

/** Middleware de Express que responde { error: mensaje } con el código adecuado. */
export function manejarErrores(
  error: Error,
  _peticion: Request,
  respuesta: Response,
  _siguiente: NextFunction,
): void {
  const codigoHttp = CODIGO_HTTP_POR_ERROR.get(error.name) ?? HTTP_ERROR_INTERNO;
  const mensaje = codigoHttp === HTTP_ERROR_INTERNO ? 'Error interno del servidor' : error.message;
  respuesta.status(codigoHttp).json({ error: mensaje });
}
