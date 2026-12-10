/** Casos de uso del CRUD de productos (capa de negocio). */
import { CodigoDuplicadoError, ProductoNoEncontradoError } from './errores.ts';
import { type Producto, requiereReposicion } from './producto.ts';

/** Contrato que la capa de datos debe cumplir para este servicio. */
export interface RepositorioDeProductos {
  buscarPorCodigo(codigo: string): Producto | undefined;
  listarTodos(): Producto[];
  guardar(producto: Producto): void;
  eliminar(codigo: string): void;
}

/**
 * Aplica las reglas del negocio sobre los productos.
 * No conoce Express ni SQL: recibe el repositorio por el constructor (R-A02).
 */
export class ServicioProducto {
  /** Recibe el repositorio que usará para persistir los productos. */
  constructor(private readonly repositorio: RepositorioDeProductos) {}

  /**
   * Registra un producto nuevo.
   *
   * @throws {CodigoDuplicadoError} Si el código ya está registrado.
   */
  registrarProducto(producto: Producto): void {
    if (this.repositorio.buscarPorCodigo(producto.codigo)) {
      throw new CodigoDuplicadoError(`Ya existe un producto con código ${producto.codigo}`);
    }
    this.repositorio.guardar(producto);
  }

  /**
   * Devuelve el producto con el código indicado.
   *
   * @throws {ProductoNoEncontradoError} Si el código no existe.
   */
  obtenerProducto(codigo: string): Producto {
    const producto = this.repositorio.buscarPorCodigo(codigo);
    if (!producto) {
      throw new ProductoNoEncontradoError(`No existe el producto ${codigo}`);
    }
    return producto;
  }

  /** Devuelve todos los productos registrados, ordenados por nombre. */
  listarProductos(): Producto[] {
    return this.repositorio.listarTodos();
  }

  /** Reemplaza los datos de un producto existente. */
  actualizarProducto(producto: Producto): void {
    this.obtenerProducto(producto.codigo);
    this.repositorio.guardar(producto);
  }

  /** Elimina un producto existente. */
  eliminarProducto(codigo: string): void {
    this.obtenerProducto(codigo);
    this.repositorio.eliminar(codigo);
  }

  /** Devuelve los productos cuyo stock llegó al mínimo de alerta. */
  listarProductosPorReponer(): Producto[] {
    return this.listarProductos().filter(requiereReposicion);
  }
}
