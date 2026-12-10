/** Caso 1 (después): nombres que revelan intención y constantes con nombre. */

const TASA_IGV = 0.18;
const CENTIMOS_POR_SOL = 100;

export type LineaDeVenta = [producto: string, precioUnitario: number, cantidad: number];

export enum TipoDeDescuento {
  Ninguno = 0,
  Porcentual = 1,
  MontoFijo = 2,
}

/** Suma precio unitario por cantidad de cada línea de la venta. */
export function calcularSubtotal(lineas: LineaDeVenta[]): number {
  return lineas.reduce((suma, [, precioUnitario, cantidad]) => suma + precioUnitario * cantidad, 0);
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

/** Calcula el total a cobrar: subtotal, menos descuento, más IGV. */
export function calcularTotalConIgv(
  lineas: LineaDeVenta[],
  descuento: number,
  tipo: TipoDeDescuento,
): number {
  const subtotalConDescuento = aplicarDescuento(calcularSubtotal(lineas), descuento, tipo);
  return redondearACentimos(subtotalConDescuento * (1 + TASA_IGV));
}
