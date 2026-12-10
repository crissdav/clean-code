/** Caso 3 (después): cada función hace una sola cosa y los errores son excepciones. */
import type { DatabaseSync } from 'node:sqlite';

const TASA_IGV = 0.18;
const CENTIMOS_POR_SOL = 100;
const TITULO_POR_COMPROBANTE: Record<string, string> = { F: 'FACTURA', B: 'BOLETA' };
const SQL_PRECIO_Y_STOCK = 'SELECT precio_unitario, stock FROM producto WHERE codigo = ?';
const SQL_DESCONTAR_STOCK = 'UPDATE producto SET stock = stock - ? WHERE codigo = ?';

export type LineaDeVenta = [codigo: string, cantidad: number];

/** La venta no cumple las reglas del negocio. */
export class VentaInvalidaError extends Error {}

/** Valida la venta, descuenta el stock y devuelve el texto del comprobante. */
export function procesarVenta(
  db: DatabaseSync,
  cliente: string,
  lineas: LineaDeVenta[],
  tipo: string,
): string {
  validarCabeceraDeVenta(cliente, lineas, tipo);
  const subtotal = lineas.reduce(
    (suma, [codigo, cantidad]) => suma + obtenerImporteDeLinea(db, codigo, cantidad),
    0,
  );
  const total = Math.round(subtotal * (1 + TASA_IGV) * CENTIMOS_POR_SOL) / CENTIMOS_POR_SOL;
  descontarStock(db, lineas);
  return armarComprobante(TITULO_POR_COMPROBANTE[tipo]!, cliente, lineas, total);
}

/** Verifica cliente, que haya productos y que el tipo de comprobante exista. */
export function validarCabeceraDeVenta(cliente: string, lineas: LineaDeVenta[], tipo: string) {
  if (!cliente) {
    throw new VentaInvalidaError('El cliente es obligatorio');
  }
  if (lineas.length === 0) {
    throw new VentaInvalidaError('La venta no tiene productos');
  }
  if (!(tipo in TITULO_POR_COMPROBANTE)) {
    throw new VentaInvalidaError(`Tipo de comprobante desconocido: ${tipo}`);
  }
}

/** Devuelve precio por cantidad, verificando existencia y stock del producto. */
export function obtenerImporteDeLinea(db: DatabaseSync, codigo: string, cantidad: number) {
  const fila = db.prepare(SQL_PRECIO_Y_STOCK).get(codigo) as
    { precio_unitario: number; stock: number } | undefined;
  if (!fila) {
    throw new VentaInvalidaError(`El producto ${codigo} no existe`);
  }
  if (fila.stock < cantidad) {
    throw new VentaInvalidaError(`Stock insuficiente de ${codigo}`);
  }
  return fila.precio_unitario * cantidad;
}

/** Resta del stock las cantidades vendidas. */
export function descontarStock(db: DatabaseSync, lineas: LineaDeVenta[]): void {
  const descontar = db.prepare(SQL_DESCONTAR_STOCK);
  lineas.forEach(([codigo, cantidad]) => descontar.run(cantidad, codigo));
}

/** Devuelve el comprobante como texto, una línea por producto. */
export function armarComprobante(
  titulo: string,
  cliente: string,
  lineas: LineaDeVenta[],
  total: number,
): string {
  const detalle = lineas.map(([codigo, cantidad]) => `${codigo} x ${cantidad}`);
  return [titulo, `Cliente: ${cliente}`, ...detalle, `Total: ${total}`].join('\n');
}
