/** Composición de la aplicación: conecta las capas API, negocio y datos. */
import express, { type Express } from 'express';

import { crearRutasAutenticacion, exigirSesion } from './api/controladorAutenticacion.ts';
import { crearRutasPlanes } from './api/controladorPlanes.ts';
import { crearRutasSocios } from './api/controladorSocio.ts';
import { manejarErrores } from './api/manejadorDeErrores.ts';
import { RepositorioSocio } from './datos/repositorioSocio.ts';
import { RepositorioUsuario } from './datos/repositorioUsuario.ts';
import { type DatosDeAcceso, ServicioAutenticacion } from './negocio/servicioAutenticacion.ts';
import { ServicioSocio } from './negocio/servicioSocio.ts';

/**
 * Crea la aplicación Express con sus dependencias ya inyectadas (R-A02).
 * Si llega un usuario inicial, lo registra para poder iniciar sesión la primera vez.
 */
export function crearApp(rutaBaseDeDatos: string, usuarioInicial?: DatosDeAcceso): Express {
  const servicio = new ServicioSocio(new RepositorioSocio(rutaBaseDeDatos));
  const autenticacion = new ServicioAutenticacion(new RepositorioUsuario(rutaBaseDeDatos));
  if (usuarioInicial) {
    autenticacion.registrarUsuarioSiNoExiste(usuarioInicial);
  }
  return express()
    .use(express.json())
    .use('/api/planes', crearRutasPlanes())
    .use('/api/auth', crearRutasAutenticacion(autenticacion))
    .use('/api/socios', exigirSesion(autenticacion), crearRutasSocios(servicio))
    .use(manejarErrores);
}
