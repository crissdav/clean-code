/** Aviso con los productos que llegaron al stock mínimo. */
import type { Producto } from '../tipos/producto.ts';

interface PropiedadesAlerta {
  productos: Producto[];
}

/** Muestra la alerta solo si hay productos por reponer. */
export function AlertaReposicion({ productos }: PropiedadesAlerta) {
  if (productos.length === 0) {
    return null;
  }
  const nombres = productos.map((producto) => producto.nombre).join(', ');
  return <p className="alerta">Productos por reponer: {nombres}</p>;
}
