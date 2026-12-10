/**
 * TEMPLATE · Adaptador HTTP (backend) de una entidad.
 * Solo traduce HTTP <-> servicio; los errores los traduce el manejador central.
 */
import { type Request, type Response, Router } from 'express';

import type { ServicioEntidad } from './negocio.plantilla.ts';

/** Atiende las peticiones HTTP de la entidad. */
export class ControladorEntidad {
  /** Recibe el servicio de negocio que atenderá cada petición. */
  constructor(private readonly servicio: ServicioEntidad) {}

  /** GET /api/entidades/:identificador */
  obtener = (peticion: Request<{ identificador: string }>, respuesta: Response): void => {
    respuesta.json(this.servicio.obtenerEntidad(peticion.params.identificador));
  };
}

/** Asocia cada URL con un método del controlador. */
export function crearRutasEntidades(servicio: ServicioEntidad): Router {
  const controlador = new ControladorEntidad(servicio);
  return Router().get('/:identificador', controlador.obtener);
}
