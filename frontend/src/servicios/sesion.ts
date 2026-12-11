/**
 * Guarda la sesión en sessionStorage: se borra sola al cerrar la pestaña.
 * Es el único lugar que conoce dónde se guarda el token.
 */

/** Sesión abierta tal como la devuelve POST /api/auth/login. */
export interface Sesion {
  token: string;
  usuario: string;
}

const CLAVE_DE_SESION = 'fitselva.sesion';

/** Guarda la sesión recién abierta. */
export function guardarSesion(sesion: Sesion): void {
  sessionStorage.setItem(CLAVE_DE_SESION, JSON.stringify(sesion));
}

/** Devuelve la sesión guardada, o undefined si no hay ninguna. */
export function leerSesion(): Sesion | undefined {
  const guardada = sessionStorage.getItem(CLAVE_DE_SESION);
  return guardada ? (JSON.parse(guardada) as Sesion) : undefined;
}

/** Borra la sesión, por ejemplo al cerrarla o cuando el servidor la rechaza. */
export function borrarSesion(): void {
  sessionStorage.removeItem(CLAVE_DE_SESION);
}
