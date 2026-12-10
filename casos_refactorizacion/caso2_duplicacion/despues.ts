/**
 * Caso 2 (después): la validación vive en un solo lugar (DRY) y los errores son excepciones.
 * Mostrar mensajes al usuario es tarea de la presentación, por eso aquí no hay console.log.
 */

export type Inventario = Record<string, number>;

/** El movimiento de inventario no se puede realizar. */
export class MovimientoInvalidoError extends Error {}

/** Verifica que el producto exista y que la cantidad sea positiva. */
export function validarMovimiento(inventario: Inventario, codigo: string, cantidad: number) {
  if (!(codigo in inventario)) {
    throw new MovimientoInvalidoError(`El producto ${codigo} no existe`);
  }
  if (cantidad <= 0) {
    throw new MovimientoInvalidoError('La cantidad debe ser mayor que cero');
  }
}

/** Descuenta del stock las unidades vendidas. */
export function registrarVenta(inventario: Inventario, codigo: string, cantidad: number) {
  validarMovimiento(inventario, codigo, cantidad);
  if (inventario[codigo]! < cantidad) {
    throw new MovimientoInvalidoError(`Stock insuficiente de ${codigo}`);
  }
  inventario[codigo]! -= cantidad;
}

/** Suma al stock las unidades compradas o devueltas por un cliente. */
export function registrarEntrada(inventario: Inventario, codigo: string, cantidad: number) {
  validarMovimiento(inventario, codigo, cantidad);
  inventario[codigo]! += cantidad;
}
