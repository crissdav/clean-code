/** Cliente HTTP de la API de socios. Los componentes nunca llaman a fetch directamente. */
import type { DatosDeSocio, Socio } from '../tipos/socio.ts';

const URL_SOCIOS = '/api/socios';
const HTTP_SIN_CONTENIDO = 204;

/** Error devuelto por la API, con el mensaje de la regla del negocio incumplida. */
export class RespuestaDeApiError extends Error {}

/** Envía la petición y devuelve el cuerpo JSON, o lanza RespuestaDeApiError si la respuesta falla. */
async function enviar<T>(url: string, opciones: RequestInit = {}): Promise<T> {
  const respuesta = await fetch(url, {
    ...opciones,
    headers: { 'Content-Type': 'application/json' },
  });
  if (!respuesta.ok) {
    const cuerpo = (await respuesta.json()) as { error: string };
    throw new RespuestaDeApiError(cuerpo.error);
  }
  return (respuesta.status === HTTP_SIN_CONTENIDO ? undefined : await respuesta.json()) as T;
}

/** Devuelve todos los socios ordenados por nombre. */
export function listarSocios(): Promise<Socio[]> {
  return enviar<Socio[]>(URL_SOCIOS);
}

/** Devuelve los socios cuya membresía venció o vence en los próximos días. */
export function listarSociosPorRenovar(): Promise<Socio[]> {
  return enviar<Socio[]>(`${URL_SOCIOS}/por-renovar`);
}

/** Registra un socio nuevo. */
export function registrarSocio(socio: DatosDeSocio): Promise<Socio> {
  return enviar<Socio>(URL_SOCIOS, { method: 'POST', body: JSON.stringify(socio) });
}

/** Reemplaza los datos de un socio existente, por ejemplo al renovar su plan. */
export function actualizarSocio(socio: DatosDeSocio): Promise<Socio> {
  const url = `${URL_SOCIOS}/${encodeURIComponent(socio.dni)}`;
  return enviar<Socio>(url, { method: 'PUT', body: JSON.stringify(socio) });
}

/** Elimina el socio con el DNI indicado. */
export function eliminarSocio(dni: string): Promise<void> {
  return enviar<void>(`${URL_SOCIOS}/${encodeURIComponent(dni)}`, { method: 'DELETE' });
}
