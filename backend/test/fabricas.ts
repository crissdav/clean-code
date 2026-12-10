import { type DatosProducto, type Producto, crearProducto } from '../src/negocio/producto.ts';

export const DATOS_VALIDOS: DatosProducto = {
  codigo: 'SEM-001',
  nombre: 'Semilla de maíz amarillo',
  categoria: 'semillas',
  precioUnitario: 12.5,
  stock: 40,
};

export function crearProductoDePrueba(cambios: Partial<DatosProducto> = {}): Producto {
  return crearProducto({ ...DATOS_VALIDOS, ...cambios });
}
