/** Cliente HTTP del inicio y cierre de sesión. */
import { enviar } from './clienteHttp.ts';
import { type Sesion, borrarSesion, guardarSesion } from './sesion.ts';

const URL_AUTENTICACION = '/api/auth';

/** Inicia sesión y la guarda para las siguientes peticiones. */
export async function iniciarSesion(usuario: string, contrasena: string): Promise<Sesion> {
  const sesion = await enviar<Sesion>(`${URL_AUTENTICACION}/login`, {
    method: 'POST',
    body: JSON.stringify({ usuario, contrasena }),
  });
  guardarSesion(sesion);
  return sesion;
}

/** Avisa al servidor que cierre la sesión y la borra del navegador. */
export async function cerrarSesion(): Promise<void> {
  // Si el aviso falla (sin red o sesión ya vencida), igual se sale: el token deja de usarse aquí.
  await enviar<void>(`${URL_AUTENTICACION}/logout`, { method: 'POST' }).catch(() => undefined);
  borrarSesion();
}
