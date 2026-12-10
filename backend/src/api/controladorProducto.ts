/**
 * Adaptador HTTP del CRUD de productos.
 *
 * Solo traduce peticiones a llamadas del servicio y resultados a JSON.
 * No contiene reglas del negocio ni SQL (R-A01).
 */
import { type Request, type Response, Router } from 'express';

import { crearProducto } from '../negocio/producto.ts';
import type { ServicioProducto } from '../negocio/servicioProducto.ts';
import { HTTP_CREADO, HTTP_SIN_CONTENIDO } from './codigosHttp.ts';

type PeticionConCodigo = Request<{ codigo: string }>;

/** Atiende las peticiones HTTP de productos. */
export class ControladorProducto {
  /** Recibe el servicio de negocio que atenderá cada petición. */
  constructor(private readonly servicio: ServicioProducto) {}

  /** GET /api/productos */
  listar = (_peticion: Request, respuesta: Response): void => {
    respuesta.json(this.servicio.listarProductos());
  };

  /** GET /api/productos/por-reponer */
  listarPorReponer = (_peticion: Request, respuesta: Response): void => {
    respuesta.json(this.servicio.listarProductosPorReponer());
  };

  /** GET /api/productos/:codigo */
  obtener = (peticion: PeticionConCodigo, respuesta: Response): void => {
    respuesta.json(this.servicio.obtenerProducto(peticion.params.codigo));
  };

  /** POST /api/productos */
  registrar = (peticion: Request, respuesta: Response): void => {
    const producto = crearProducto(peticion.body);
    this.servicio.registrarProducto(producto);
    respuesta.status(HTTP_CREADO).json(producto);
  };

  /** PUT /api/productos/:codigo */
  actualizar = (peticion: PeticionConCodigo, respuesta: Response): void => {
    const producto = crearProducto({ ...peticion.body, codigo: peticion.params.codigo });
    this.servicio.actualizarProducto(producto);
    respuesta.json(producto);
  };

  /** DELETE /api/productos/:codigo */
  eliminar = (peticion: PeticionConCodigo, respuesta: Response): void => {
    this.servicio.eliminarProducto(peticion.params.codigo);
    respuesta.status(HTTP_SIN_CONTENIDO).end();
  };
}

/** Asocia cada URL con un método del controlador. */
export function crearRutasProductos(servicio: ServicioProducto): Router {
  const controlador = new ControladorProducto(servicio);
  return Router()
    .get('/', controlador.listar)
    .get('/por-reponer', controlador.listarPorReponer)
    .get('/:codigo', controlador.obtener)
    .post('/', controlador.registrar)
    .put('/:codigo', controlador.actualizar)
    .delete('/:codigo', controlador.eliminar);
}
