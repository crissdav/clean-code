/** Entidad Producto y sus reglas de validación (capa de negocio). */
import { ProductoInvalidoError } from './errores.ts';

export const CATEGORIAS_VALIDAS = [
  'semillas',
  'fertilizantes',
  'herramientas',
  'veterinaria',
] as const;
export const LONGITUD_MAXIMA_NOMBRE = 80;
export const STOCK_MINIMO_DE_ALERTA = 5;

export type Categoria = (typeof CATEGORIAS_VALIDAS)[number];

/** Producto que vende la tienda agropecuaria. Precio en soles. */
export interface Producto {
  readonly codigo: string;
  readonly nombre: string;
  readonly categoria: Categoria;
  readonly precioUnitario: number;
  readonly stock: number;
}

/** Datos sin validar, tal como llegan desde fuera del negocio. */
export type DatosProducto = Record<keyof Producto, unknown>;

/** Devuelve los mensajes de las reglas que no se cumplen; vacío si los datos son válidos. */
export function validarDatosProducto(datos: DatosProducto): string[] {
  const nombre = String(datos.nombre ?? '').trim();
  const reglas: [boolean, string][] = [
    [String(datos.codigo ?? '').trim() !== '', 'El código es obligatorio'],
    [
      nombre.length > 0 && nombre.length <= LONGITUD_MAXIMA_NOMBRE,
      `El nombre debe tener entre 1 y ${LONGITUD_MAXIMA_NOMBRE} caracteres`,
    ],
    [
      CATEGORIAS_VALIDAS.includes(datos.categoria as Categoria),
      `La categoría debe ser una de: ${CATEGORIAS_VALIDAS.join(', ')}`,
    ],
    [Number(datos.precioUnitario) > 0, 'El precio unitario debe ser mayor que cero'],
    [Number.isInteger(datos.stock) && Number(datos.stock) >= 0, 'El stock no puede ser negativo'],
  ];
  return reglas.filter(([cumpleRegla]) => !cumpleRegla).map(([, mensaje]) => mensaje);
}

/**
 * Crea un producto válido a partir de datos externos.
 *
 * @throws {ProductoInvalidoError} Si algún dato no cumple las reglas del negocio.
 */
export function crearProducto(datos: DatosProducto): Producto {
  const errores = validarDatosProducto(datos);
  if (errores.length > 0) {
    throw new ProductoInvalidoError(errores.join('; '));
  }
  return Object.freeze({
    codigo: String(datos.codigo).trim().toUpperCase(),
    nombre: String(datos.nombre).trim(),
    categoria: datos.categoria as Categoria,
    precioUnitario: Number(datos.precioUnitario),
    stock: Number(datos.stock),
  });
}

/** Indica si el stock del producto llegó al mínimo de alerta. */
export function requiereReposicion(producto: Producto): boolean {
  return producto.stock <= STOCK_MINIMO_DE_ALERTA;
}
