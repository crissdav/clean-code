/** Caso 1 (después): nombres que revelan intención y constantes con nombre. */

const TASA_IGV = 0.18;
const CENTIMOS_POR_SOL = 100;

/** Un servicio cobrado: membresía, clases o entrenador, por cierta cantidad de meses. */
export type LineaDeCobro = [servicio: string, precioMensual: number, meses: number];

export enum TipoDeDescuento {
  Ninguno = 0,
  Porcentual = 1,
  MontoFijo = 2,
}

/** Suma precio mensual por meses de cada servicio cobrado. */
export function calcularSubtotal(lineas: LineaDeCobro[]): number {
  return lineas.reduce((suma, [, precioMensual, meses]) => suma + precioMensual * meses, 0);
}

/** Resta el descuento según su tipo: porcentual (0.10 = 10 %) o monto fijo en soles. */
export function aplicarDescuento(subtotal: number, descuento: number, tipo: TipoDeDescuento) {
  if (tipo === TipoDeDescuento.Porcentual) {
    return subtotal * (1 - descuento);
  }
  return tipo === TipoDeDescuento.MontoFijo ? subtotal - descuento : subtotal;
}

/** Redondea un monto a céntimos. */
export function redondearACentimos(monto: number): number {
  return Math.round(monto * CENTIMOS_POR_SOL) / CENTIMOS_POR_SOL;
}

/** Calcula el total a cobrar al socio: subtotal, menos descuento, más IGV. */
export function calcularTotalConIgv(
  lineas: LineaDeCobro[],
  descuento: number,
  tipo: TipoDeDescuento,
): number {
  const subtotalConDescuento = aplicarDescuento(calcularSubtotal(lineas), descuento, tipo);
  return redondearACentimos(subtotalConDescuento * (1 + TASA_IGV));
}
