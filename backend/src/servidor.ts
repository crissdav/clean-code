/** Punto de entrada del backend. La configuración se lee de variables de entorno (R-S02). */
import { crearApp } from './app.ts';

const PUERTO_POR_DEFECTO = 3000;
const puerto = Number(process.env.PUERTO ?? PUERTO_POR_DEFECTO);
const rutaBaseDeDatos = process.env.RUTA_BD ?? 'gimnasio.db';
// Usuario con el que se entra la primera vez; se define en .env (ver .env.example), nunca en el código.
const usuario = process.env.USUARIO_ADMIN ?? '';
const contrasena = process.env.CONTRASENA_ADMIN ?? '';
const usuarioInicial = usuario && contrasena ? { usuario, contrasena } : undefined;

if (!usuarioInicial) {
  console.info('Sin usuario inicial: define USUARIO_ADMIN y CONTRASENA_ADMIN en el archivo .env');
}
crearApp(rutaBaseDeDatos, usuarioInicial).listen(puerto, () => {
  console.info(`API de FitSelva Gym en http://localhost:${puerto}/api`);
});
