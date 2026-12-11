/**
 * Operaciones con fechas de calendario en formato ISO "AAAA-MM-DD" (capa de negocio).
 *
 * Se trabaja en UTC para que el resultado no dependa de la zona horaria del servidor.
 */
const PATRON_FECHA_ISO = /^\d{4}-\d{2}-\d{2}$/;
const LONGITUD_FECHA_ISO = 10;
const MILISEGUNDOS_POR_DIA = 86_400_000;
const MILISEGUNDOS_POR_MINUTO = 60_000;

/** Convierte "AAAA-MM-DD" en una fecha UTC a medianoche. */
function aFechaUtc(fecha: string): Date {
  return new Date(`${fecha}T00:00:00Z`);
}

/** Indica si el texto es una fecha de calendario real, por ejemplo "2026-02-28". */
export function esFechaValida(texto: string): boolean {
  if (!PATRON_FECHA_ISO.test(texto)) {
    return false;
  }
  const fecha = aFechaUtc(texto);
  return !Number.isNaN(fecha.getTime()) && fecha.toISOString().startsWith(texto);
}

/** Suma meses a una fecha; si el día no existe en el mes destino, usa el último día de ese mes. */
export function sumarMeses(fecha: string, meses: number): string {
  const inicio = aFechaUtc(fecha);
  const anio = inicio.getUTCFullYear();
  const mesDestino = inicio.getUTCMonth() + meses;
  // El día 0 del mes siguiente es el último día del mes destino (28, 29, 30 o 31).
  const ultimoDiaDelMes = new Date(Date.UTC(anio, mesDestino + 1, 0)).getUTCDate();
  const dia = Math.min(inicio.getUTCDate(), ultimoDiaDelMes);
  return new Date(Date.UTC(anio, mesDestino, dia)).toISOString().slice(0, LONGITUD_FECHA_ISO);
}

/** Días que van de una fecha a otra; negativo si la segunda es anterior. */
export function contarDiasEntre(desde: string, hasta: string): number {
  return Math.round(
    (aFechaUtc(hasta).getTime() - aFechaUtc(desde).getTime()) / MILISEGUNDOS_POR_DIA,
  );
}

/** Fecha de hoy en "AAAA-MM-DD" según la zona horaria del servidor. */
export function obtenerFechaDeHoy(): string {
  const hoy = new Date();
  const desfaseEnMilisegundos = hoy.getTimezoneOffset() * MILISEGUNDOS_POR_MINUTO;
  return new Date(hoy.getTime() - desfaseEnMilisegundos).toISOString().slice(0, LONGITUD_FECHA_ISO);
}
