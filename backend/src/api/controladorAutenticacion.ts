/**
 * Adaptador HTTP del inicio de sesión y middleware que protege las rutas privadas.
 * No valida contraseñas ni guarda sesiones: eso lo hace el negocio (R-A01).
 */
import {
  type NextFunction,
  type Request,
  type RequestHandler,
  type Response,
  Router,
} from 'express';

import type { ServicioAutenticacion } from '../negocio/servicioAutenticacion.ts';
import { HTTP_SIN_CONTENIDO } from './codigosHttp.ts';

// El cliente envía "Authorization: Bearer <token>", el formato estándar para tokens (RFC 6750).
const PREFIJO_DEL_TOKEN = 'Bearer ';

/** Devuelve el token de la cabecera Authorization, o texto vacío si no llegó. */
function leerToken(peticion: Request): string {
  const cabecera = peticion.headers.authorization ?? '';
  return cabecera.startsWith(PREFIJO_DEL_TOKEN) ? cabecera.slice(PREFIJO_DEL_TOKEN.length) : '';
}

/** Atiende las peticiones HTTP de inicio y cierre de sesión. */
export class ControladorAutenticacion {
  /** Recibe el servicio de negocio que atenderá cada petición. */
  constructor(private readonly servicio: ServicioAutenticacion) {}

  /** POST /api/auth/login. Se copia el cuerpo para que una petición vacía llegue como {}. */
  iniciarSesion = (peticion: Request, respuesta: Response): void => {
    const { usuario, contrasena } = { ...peticion.body };
    respuesta.json(this.servicio.iniciarSesion({ usuario, contrasena }));
  };

  /** POST /api/auth/logout */
  cerrarSesion = (peticion: Request, respuesta: Response): void => {
    this.servicio.cerrarSesion(leerToken(peticion));
    respuesta.status(HTTP_SIN_CONTENIDO).end();
  };
}

/** Asocia cada URL de autenticación con un método del controlador. */
export function crearRutasAutenticacion(servicio: ServicioAutenticacion): Router {
  const controlador = new ControladorAutenticacion(servicio);
  return Router()
    .post('/login', controlador.iniciarSesion)
    .post('/logout', controlador.cerrarSesion);
}

/** Middleware que deja pasar solo las peticiones con una sesión válida; si no, responde 401. */
export function exigirSesion(servicio: ServicioAutenticacion): RequestHandler {
  return (peticion: Request, _respuesta: Response, siguiente: NextFunction): void => {
    servicio.validarSesion(leerToken(peticion));
    siguiente();
  };
}
