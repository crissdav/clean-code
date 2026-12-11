/**
 * Caso 2 (después): la validación vive en un solo lugar (DRY) y los errores son excepciones.
 * Mostrar mensajes al usuario es tarea de la presentación, por eso aquí no hay console.log.
 */

/** Clases grupales que le quedan a cada socio, por DNI. */
export type SaldoDeClases = Record<string, number>;

/** El movimiento de clases no se puede realizar. */
export class MovimientoInvalidoError extends Error {}

/**
 * Verifica que el socio exista y que la cantidad de clases sea positiva.
 * @throws {MovimientoInvalidoError} Si el socio no existe o la cantidad no es positiva.
 */
export function validarMovimiento(saldos: SaldoDeClases, dni: string, clases: number) {
  if (!(dni in saldos)) {
    throw new MovimientoInvalidoError(`El socio ${dni} no existe`);
  }
  if (clases <= 0) {
    throw new MovimientoInvalidoError('La cantidad de clases debe ser mayor que cero');
  }
}

/**
 * Descuenta del saldo las clases a las que asistió el socio.
 * @throws {MovimientoInvalidoError} Si el movimiento no es válido o faltan clases.
 */
export function registrarAsistencia(saldos: SaldoDeClases, dni: string, clases: number) {
  validarMovimiento(saldos, dni, clases);
  if (saldos[dni]! < clases) {
    throw new MovimientoInvalidoError(`El socio ${dni} no tiene clases suficientes`);
  }
  saldos[dni]! -= clases;
}

/** Suma al saldo las clases compradas en un paquete o regaladas como bonificación. */
export function registrarIngresoDeClases(saldos: SaldoDeClases, dni: string, clases: number) {
  validarMovimiento(saldos, dni, clases);
  saldos[dni]! += clases;
}
