/**
 * TEMPLATE · Capa de datos: repositorio SQLite de una entidad.
 * PENDIENTE: reemplazar "entidad" por la tabla real y ajustar las columnas.
 */
import { DatabaseSync } from 'node:sqlite';

import type { Entidad, RepositorioDeEntidades } from './negocio.plantilla.ts';

const SQL_CREAR_TABLA =
  'CREATE TABLE IF NOT EXISTS entidad (identificador TEXT PRIMARY KEY, nombre TEXT NOT NULL)';
const SQL_BUSCAR = 'SELECT identificador, nombre FROM entidad WHERE identificador = ?';
const SQL_GUARDAR = 'INSERT OR REPLACE INTO entidad (identificador, nombre) VALUES (?, ?)';

/** Guarda y recupera entidades. Toda consulta es constante y parametrizada (R-S01). */
export class RepositorioEntidad implements RepositorioDeEntidades {
  private readonly conexion: DatabaseSync;

  /** Abre la base indicada y crea la tabla si no existe. */
  constructor(rutaBaseDeDatos: string) {
    this.conexion = new DatabaseSync(rutaBaseDeDatos);
    this.conexion.exec(SQL_CREAR_TABLA);
  }

  /** Devuelve la entidad o undefined si no existe. */
  buscarPorIdentificador(identificador: string): Entidad | undefined {
    return this.conexion.prepare(SQL_BUSCAR).get(identificador) as Entidad | undefined;
  }

  /** Inserta la entidad o reemplaza la que tenga el mismo identificador. */
  guardar(entidad: Entidad): void {
    this.conexion.prepare(SQL_GUARDAR).run(entidad.identificador, entidad.nombre);
  }
}
