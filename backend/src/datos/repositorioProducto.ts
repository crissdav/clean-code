/** Acceso a datos de productos con SQLite (capa de datos). */
import { DatabaseSync } from 'node:sqlite';

import type { Categoria, Producto } from '../negocio/producto.ts';
import type { RepositorioDeProductos } from '../negocio/servicioProducto.ts';

const SQL_CREAR_TABLA = `
  CREATE TABLE IF NOT EXISTS producto (
    codigo          TEXT PRIMARY KEY,
    nombre          TEXT NOT NULL,
    categoria       TEXT NOT NULL,
    precio_unitario REAL NOT NULL CHECK (precio_unitario > 0),
    stock           INTEGER NOT NULL CHECK (stock >= 0)
  )`;
const SQL_BUSCAR_POR_CODIGO =
  'SELECT codigo, nombre, categoria, precio_unitario, stock FROM producto WHERE codigo = ?';
const SQL_LISTAR_TODOS =
  'SELECT codigo, nombre, categoria, precio_unitario, stock FROM producto ORDER BY nombre';
const SQL_GUARDAR =
  'INSERT OR REPLACE INTO producto (codigo, nombre, categoria, precio_unitario, stock) ' +
  'VALUES (?, ?, ?, ?, ?)';
const SQL_ELIMINAR = 'DELETE FROM producto WHERE codigo = ?';

/** Fila tal como la devuelve SQLite (columnas en snake_case). */
interface FilaProducto {
  codigo: string;
  nombre: string;
  categoria: string;
  precio_unitario: number;
  stock: number;
}

/**
 * Guarda y recupera productos de una base SQLite.
 * Toda consulta es una constante con parámetros "?" (R-S01).
 */
export class RepositorioProducto implements RepositorioDeProductos {
  private readonly conexion: DatabaseSync;

  /** Abre la base indicada y crea la tabla si no existe. Use ":memory:" en pruebas. */
  constructor(rutaBaseDeDatos: string) {
    this.conexion = new DatabaseSync(rutaBaseDeDatos);
    this.conexion.exec(SQL_CREAR_TABLA);
  }

  /** Devuelve el producto o undefined si no existe. */
  buscarPorCodigo(codigo: string): Producto | undefined {
    const fila = this.conexion.prepare(SQL_BUSCAR_POR_CODIGO).get(codigo);
    return fila ? filaAProducto(fila as unknown as FilaProducto) : undefined;
  }

  /** Devuelve todos los productos ordenados por nombre. */
  listarTodos(): Producto[] {
    const filas = this.conexion.prepare(SQL_LISTAR_TODOS).all();
    return filas.map((fila) => filaAProducto(fila as unknown as FilaProducto));
  }

  /** Inserta el producto o reemplaza el que tenga el mismo código. */
  guardar(producto: Producto): void {
    this.conexion
      .prepare(SQL_GUARDAR)
      .run(
        producto.codigo,
        producto.nombre,
        producto.categoria,
        producto.precioUnitario,
        producto.stock,
      );
  }

  /** Elimina el producto con el código indicado. */
  eliminar(codigo: string): void {
    this.conexion.prepare(SQL_ELIMINAR).run(codigo);
  }
}

/** Convierte una fila de la tabla en una entidad Producto. */
function filaAProducto(fila: FilaProducto): Producto {
  return {
    codigo: fila.codigo,
    nombre: fila.nombre,
    categoria: fila.categoria as Categoria,
    precioUnitario: fila.precio_unitario,
    stock: fila.stock,
  };
}
