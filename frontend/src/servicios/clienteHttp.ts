/**
 * Único lugar que llama a fetch: agrega el token de la sesión y traduce los errores de la API.
 * Lo usan apiSocios, apiAutenticacion y apiPlanes, para no repetir esta lógica (R-D01).
 */
import { RUTAS, navegar } from './navegacion.ts';
import { borrarSesion, leerSesion } from './sesion.ts';

const HTTP_SIN_CONTENIDO = 204;
const HTTP_NO_AUTORIZADO = 401;

/** Error devuelto por la API, con el mensaje de la regla del negocio incumplida. */
export class RespuestaDeApiError extends Error {}

/** Cabeceras de la petición; si hay sesión, envía su token como "Bearer". */
function crearCabeceras(token: string | undefined): HeadersInit {
  const cabeceras: Record<string, string> = { 'Content-Type': 'application/json' };
  if (token) {
    cabeceras.Authorization = `Bearer ${token}`;
  }
  return cabeceras;
}

/**
 * Lanza el error de la API. Si el servidor rechazó una sesión que sí se envió, la borra y lleva
 * al login, porque la sesión venció o se cerró en el servidor.
 *
 * @throws {RespuestaDeApiError} Siempre, con el mensaje que devolvió la API.
 */
async function rechazarRespuesta(respuesta: Response, seEnvioToken: boolean): Promise<never> {
  const cuerpo = (await respuesta.json()) as { error: string };
  if (seEnvioToken && respuesta.status === HTTP_NO_AUTORIZADO) {
    borrarSesion();
    navegar(RUTAS.login);
  }
  throw new RespuestaDeApiError(cuerpo.error);
}

/**
 * Envía la petición con el token de la sesión, si hay, y devuelve el cuerpo JSON.
 *
 * @throws {RespuestaDeApiError} Si la respuesta no es correcta.
 */
export async function enviar<T>(url: string, opciones: RequestInit = {}): Promise<T> {
  const token = leerSesion()?.token;
  const respuesta = await fetch(url, { ...opciones, headers: crearCabeceras(token) });
  if (!respuesta.ok) {
    return rechazarRespuesta(respuesta, token !== undefined);
  }
  return (respuesta.status === HTTP_SIN_CONTENIDO ? undefined : await respuesta.json()) as T;
}
