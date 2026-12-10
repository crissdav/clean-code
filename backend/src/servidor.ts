/** Punto de entrada del backend. La configuración se lee de variables de entorno (R-S02). */
import { crearApp } from './app.ts';

const PUERTO_POR_DEFECTO = 3000;
const puerto = Number(process.env.PUERTO ?? PUERTO_POR_DEFECTO);
const rutaBaseDeDatos = process.env.RUTA_BD ?? 'agrotienda.db';

crearApp(rutaBaseDeDatos).listen(puerto, () => {
  console.info(`API de AgroTienda en http://localhost:${puerto}/api/productos`);
});
