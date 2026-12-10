/** Composición de la aplicación: conecta las capas API, negocio y datos. */
import express, { type Express } from 'express';

import { crearRutasSocios } from './api/controladorSocio.ts';
import { manejarErrores } from './api/manejadorDeErrores.ts';
import { RepositorioSocio } from './datos/repositorioSocio.ts';
import { ServicioSocio } from './negocio/servicioSocio.ts';

/** Crea la aplicación Express con sus dependencias ya inyectadas (R-A02). */
export function crearApp(rutaBaseDeDatos: string): Express {
  const servicio = new ServicioSocio(new RepositorioSocio(rutaBaseDeDatos));
  return express()
    .use(express.json())
    .use('/api/socios', crearRutasSocios(servicio))
    .use(manejarErrores);
}
