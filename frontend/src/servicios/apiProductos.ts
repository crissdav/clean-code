/** Cliente HTTP de la API de productos. Los componentes nunca llaman a fetch directamente. */
import type { Producto } from '../tipos/producto.ts';

const URL_PRODUCTOS = '/api/productos';
const HTTP_SIN_CONTENIDO = 204;

/** Error devuelto por la API, con el mensaje de la regla del negocio incumplida. */
export class ErrorDeApi extends Error {}

/** Envía la petición y devuelve el cuerpo JSON, o lanza ErrorDeApi si la respuesta falla. */
async function enviar<T>(url: string, opciones: RequestInit = {}): Promise<T> {
  const respuesta = await fetch(url, {
    ...opciones,
    headers: { 'Content-Type': 'application/json' },
  });
  if (!respuesta.ok) {
    const cuerpo = (await respuesta.json()) as { error: string };
    throw new ErrorDeApi(cuerpo.error);
  }
  return (respuesta.status === HTTP_SIN_CONTENIDO ? undefined : await respuesta.json()) as T;
}

/** Devuelve todos los productos ordenados por nombre. */
export function listarProductos(): Promise<Producto[]> {
  return enviar<Producto[]>(URL_PRODUCTOS);
}

/** Devuelve los productos con stock en el mínimo de alerta. */
export function listarProductosPorReponer(): Promise<Producto[]> {
  return enviar<Producto[]>(`${URL_PRODUCTOS}/por-reponer`);
}

/** Registra un producto nuevo. */
export function registrarProducto(producto: Producto): Promise<Producto> {
  return enviar<Producto>(URL_PRODUCTOS, { method: 'POST', body: JSON.stringify(producto) });
}

/** Reemplaza los datos de un producto existente. */
export function actualizarProducto(producto: Producto): Promise<Producto> {
  const url = `${URL_PRODUCTOS}/${encodeURIComponent(producto.codigo)}`;
  return enviar<Producto>(url, { method: 'PUT', body: JSON.stringify(producto) });
}

/** Elimina el producto con el código indicado. */
export function eliminarProducto(codigo: string): Promise<void> {
  return enviar<void>(`${URL_PRODUCTOS}/${encodeURIComponent(codigo)}`, { method: 'DELETE' });
}
