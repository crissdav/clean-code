/** Tabla con los productos registrados y sus acciones. */
import type { Producto } from '../tipos/producto.ts';

const DECIMALES_DE_PRECIO = 2;

interface PropiedadesTabla {
  productos: Producto[];
  alEditar: (producto: Producto) => void;
  alEliminar: (codigo: string) => void;
}

/** Muestra una fila por producto, o un mensaje si la lista está vacía. */
export function TablaProductos({ productos, alEditar, alEliminar }: PropiedadesTabla) {
  return (
    <table>
      <thead>
        <tr>
          <th>Código</th>
          <th>Nombre</th>
          <th>Categoría</th>
          <th>Precio (S/)</th>
          <th>Stock</th>
          <th aria-label="Acciones" />
        </tr>
      </thead>
      <tbody>
        {productos.length === 0 && (
          <tr>
            <td colSpan={6}>Aún no hay productos registrados.</td>
          </tr>
        )}
        {productos.map((producto) => (
          <tr key={producto.codigo}>
            <td>{producto.codigo}</td>
            <td>{producto.nombre}</td>
            <td>{producto.categoria}</td>
            <td>{producto.precioUnitario.toFixed(DECIMALES_DE_PRECIO)}</td>
            <td>{producto.stock}</td>
            <td>
              <button onClick={() => alEditar(producto)}>Editar</button>
              <button onClick={() => alEliminar(producto.codigo)}>Eliminar</button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
