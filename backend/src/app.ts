/** Composición de la aplicación: conecta las capas API, negocio y datos. */
import express, { type Express } from 'express';

import { crearRutasProductos } from './api/controladorProducto.ts';
import { manejarErrores } from './api/manejadorDeErrores.ts';
import { RepositorioProducto } from './datos/repositorioProducto.ts';
import { ServicioProducto } from './negocio/servicioProducto.ts';

/** Crea la aplicación Express con sus dependencias ya inyectadas (R-A02). */
export function crearApp(rutaBaseDeDatos: string): Express {
  const servicio = new ServicioProducto(new RepositorioProducto(rutaBaseDeDatos));
  return express()
    .use(express.json())
    .use('/api/productos', crearRutasProductos(servicio))
    .use(manejarErrores);
}
