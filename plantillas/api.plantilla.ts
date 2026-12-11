/**
 * TEMPLATE · Adaptador HTTP (backend) de una entidad.
 * Solo traduce HTTP <-> servicio; los errores los traduce api/manejadorDeErrores.ts.
 * Ejemplo real: backend/src/api/controladorSocio.ts.
 */
import { type Request, type Response, Router } from 'express';

// PENDIENTE: al copiar a backend/src/api/, importe desde './codigosHttp.ts'.
import { HTTP_CREADO } from '../backend/src/api/codigosHttp.ts';
import { type ServicioEntidad, crearEntidad } from './negocio.plantilla.ts';

/** Atiende las peticiones HTTP de la entidad. */
export class ControladorEntidad {
  /** Recibe el servicio de negocio que atenderá cada petición. */
  constructor(private readonly servicio: ServicioEntidad) {}

  /** GET /api/entidades */
  listar = (_peticion: Request, respuesta: Response): void => {
    respuesta.json(this.servicio.listarEntidades());
  };

  /** GET /api/entidades/:identificador */
  obtener = (peticion: Request<{ identificador: string }>, respuesta: Response): void => {
    respuesta.json(this.servicio.obtenerEntidad(peticion.params.identificador));
  };

  /** POST /api/entidades. Se copia el cuerpo para que una petición vacía llegue como {}. */
  registrar = (peticion: Request, respuesta: Response): void => {
    const entidad = crearEntidad({ ...peticion.body });
    this.servicio.registrarEntidad(entidad);
    respuesta.status(HTTP_CREADO).json(entidad);
  };
}

/**
 * Asocia cada URL con un método del controlador.
 * PENDIENTE: montarlo en backend/src/app.ts, antes de manejarErrores.
 */
export function crearRutasEntidades(servicio: ServicioEntidad): Router {
  const controlador = new ControladorEntidad(servicio);
  return Router()
    .get('/', controlador.listar)
    .get('/:identificador', controlador.obtener)
    .post('/', controlador.registrar);
}
