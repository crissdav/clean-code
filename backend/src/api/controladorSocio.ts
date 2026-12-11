/**
 * Adaptador HTTP del CRUD de socios.
 *
 * Solo traduce peticiones a llamadas del servicio y resultados a JSON.
 * No contiene reglas del negocio ni SQL (R-A01).
 */
import { type Request, type Response, Router } from 'express';

import { esFechaValida, obtenerFechaDeHoy } from '../negocio/fechas.ts';
import type { ServicioSocio } from '../negocio/servicioSocio.ts';
import { type Socio, contarDiasParaVencer, crearSocio } from '../negocio/socio.ts';
import { HTTP_CREADO, HTTP_SIN_CONTENIDO } from './codigosHttp.ts';

type PeticionConDni = Request<{ dni: string }>;

/** Usa la fecha "?hoy=AAAA-MM-DD" si llega y es válida (útil en pruebas); si no, la de hoy. */
function leerFechaDeReferencia(peticion: Request): string {
  const hoy = String(peticion.query.hoy ?? '');
  return esFechaValida(hoy) ? hoy : obtenerFechaDeHoy();
}

/** Agrega al socio los días que le faltan para vencer; la cuenta la hace el negocio (R-D01). */
function conDiasParaVencer(socio: Socio, hoy: string) {
  return { ...socio, diasParaVencer: contarDiasParaVencer(socio, hoy) };
}

/** Atiende las peticiones HTTP de socios. */
export class ControladorSocio {
  /** Recibe el servicio de negocio que atenderá cada petición. */
  constructor(private readonly servicio: ServicioSocio) {}

  /** GET /api/socios */
  listar = (peticion: Request, respuesta: Response): void => {
    const hoy = leerFechaDeReferencia(peticion);
    const socios = this.servicio.listarSocios();
    respuesta.json(socios.map((socio) => conDiasParaVencer(socio, hoy)));
  };

  /** GET /api/socios/por-renovar */
  listarPorRenovar = (peticion: Request, respuesta: Response): void => {
    const hoy = leerFechaDeReferencia(peticion);
    const socios = this.servicio.listarSociosPorRenovar(hoy);
    respuesta.json(socios.map((socio) => conDiasParaVencer(socio, hoy)));
  };

  /** GET /api/socios/:dni */
  obtener = (peticion: PeticionConDni, respuesta: Response): void => {
    const socio = this.servicio.obtenerSocio(peticion.params.dni);
    respuesta.json(conDiasParaVencer(socio, leerFechaDeReferencia(peticion)));
  };

  /** POST /api/socios. Sin cuerpo, el negocio responde qué datos faltan. */
  registrar = (peticion: Request, respuesta: Response): void => {
    const socio = crearSocio({ ...peticion.body });
    this.servicio.registrarSocio(socio);
    respuesta.status(HTTP_CREADO).json(conDiasParaVencer(socio, leerFechaDeReferencia(peticion)));
  };

  /** PUT /api/socios/:dni */
  actualizar = (peticion: PeticionConDni, respuesta: Response): void => {
    const socio = crearSocio({ ...peticion.body, dni: peticion.params.dni });
    this.servicio.actualizarSocio(socio);
    respuesta.json(conDiasParaVencer(socio, leerFechaDeReferencia(peticion)));
  };

  /** DELETE /api/socios/:dni */
  eliminar = (peticion: PeticionConDni, respuesta: Response): void => {
    this.servicio.eliminarSocio(peticion.params.dni);
    respuesta.status(HTTP_SIN_CONTENIDO).end();
  };
}

/** Asocia cada URL con un método del controlador. */
export function crearRutasSocios(servicio: ServicioSocio): Router {
  const controlador = new ControladorSocio(servicio);
  return Router()
    .get('/', controlador.listar)
    .get('/por-renovar', controlador.listarPorRenovar)
    .get('/:dni', controlador.obtener)
    .post('/', controlador.registrar)
    .put('/:dni', controlador.actualizar)
    .delete('/:dni', controlador.eliminar);
}
