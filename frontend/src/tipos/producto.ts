/**
 * Contrato del producto tal como lo expone la API.
 *
 * Se repite aquí a propósito en lugar de compartir un paquete con el backend:
 * para dos aplicaciones pequeñas, un paquete compartido agrega más complejidad
 * de la que ahorra (KISS sobre DRY, ver GUIA_ESTILO.md R-D02).
 */
export const CATEGORIAS = ['semillas', 'fertilizantes', 'herramientas', 'veterinaria'] as const;

export type Categoria = (typeof CATEGORIAS)[number];

export interface Producto {
  codigo: string;
  nombre: string;
  categoria: Categoria;
  precioUnitario: number;
  stock: number;
}
