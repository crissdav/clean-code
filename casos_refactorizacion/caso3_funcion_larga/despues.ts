/** Caso 3 (después): cada función hace una sola cosa y los errores son excepciones. */
import type { DatabaseSync } from 'node:sqlite';

const TASA_IGV = 0.18;
const CENTIMOS_POR_SOL = 100;
const TITULO_POR_COMPROBANTE: Record<string, string> = { F: 'FACTURA', B: 'BOLETA' };
const SQL_PRECIO_Y_CUPOS = 'SELECT precio, cupos FROM clase WHERE codigo = ?';
const SQL_DESCONTAR_CUPOS = 'UPDATE clase SET cupos = cupos - ? WHERE codigo = ?';

/** Una clase grupal (spinning, crossfit, baile...) y cuántos cupos se reservan. */
export type LineaDeInscripcion = [codigoClase: string, cupos: number];

/** La inscripción no cumple las reglas del negocio. */
export class InscripcionInvalidaError extends Error {}

/** Valida la inscripción a clases grupales, descuenta los cupos y devuelve el comprobante. */
export function procesarInscripcion(
  db: DatabaseSync,
  cliente: string,
  lineas: LineaDeInscripcion[],
  tipo: string,
): string {
  validarCabeceraDeInscripcion(cliente, lineas, tipo);
  const subtotal = lineas.reduce(
    (suma, [codigo, cupos]) => suma + obtenerImporteDeLinea(db, codigo, cupos),
    0,
  );
  const total = Math.round(subtotal * (1 + TASA_IGV) * CENTIMOS_POR_SOL) / CENTIMOS_POR_SOL;
  descontarCupos(db, lineas);
  return armarComprobante(TITULO_POR_COMPROBANTE[tipo]!, cliente, lineas, total);
}

/**
 * Verifica el cliente, que haya clases y que el tipo de comprobante exista.
 * @throws {InscripcionInvalidaError} Si falta el cliente, no hay clases o el tipo no existe.
 */
export function validarCabeceraDeInscripcion(
  cliente: string,
  lineas: LineaDeInscripcion[],
  tipo: string,
) {
  if (!cliente) {
    throw new InscripcionInvalidaError('El cliente es obligatorio');
  }
  if (lineas.length === 0) {
    throw new InscripcionInvalidaError('La inscripción no tiene clases');
  }
  if (!(tipo in TITULO_POR_COMPROBANTE)) {
    throw new InscripcionInvalidaError(`Tipo de comprobante desconocido: ${tipo}`);
  }
}

/**
 * Devuelve precio por cupos, verificando que la clase exista y tenga cupos libres.
 * @throws {InscripcionInvalidaError} Si la clase no existe o no le quedan cupos.
 */
export function obtenerImporteDeLinea(db: DatabaseSync, codigo: string, cupos: number) {
  const fila = db.prepare(SQL_PRECIO_Y_CUPOS).get(codigo) as
    { precio: number; cupos: number } | undefined;
  if (!fila) {
    throw new InscripcionInvalidaError(`La clase ${codigo} no existe`);
  }
  if (fila.cupos < cupos) {
    throw new InscripcionInvalidaError(`No hay cupos suficientes en ${codigo}`);
  }
  return fila.precio * cupos;
}

/** Resta los cupos reservados de cada clase. */
export function descontarCupos(db: DatabaseSync, lineas: LineaDeInscripcion[]): void {
  const descontar = db.prepare(SQL_DESCONTAR_CUPOS);
  lineas.forEach(([codigo, cupos]) => descontar.run(cupos, codigo));
}

/** Devuelve el comprobante como texto, una línea por clase. */
export function armarComprobante(
  titulo: string,
  cliente: string,
  lineas: LineaDeInscripcion[],
  total: number,
): string {
  const detalle = lineas.map(([codigo, cupos]) => `${codigo} x ${cupos}`);
  return [titulo, `Cliente: ${cliente}`, ...detalle, `Total: ${total}`].join('\n');
}
