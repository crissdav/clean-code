/**
 * TEMPLATE · Capa de datos: repositorio SQLite de una entidad.
 * PENDIENTE: reemplazar "entidad" por la tabla real y ajustar las columnas.
 * Ejemplo real: backend/src/datos/repositorioSocio.ts.
 */
import { DatabaseSync } from 'node:sqlite';

import type { Entidad, RepositorioDeEntidades } from './negocio.plantilla.ts';

const SQL_CREAR_TABLA = `
  CREATE TABLE IF NOT EXISTS entidad (
    identificador TEXT PRIMARY KEY,
    nombre        TEXT NOT NULL
  )`;
const COLUMNAS = 'identificador, nombre';
const SQL_BUSCAR = `SELECT ${COLUMNAS} FROM entidad WHERE identificador = ?`;
const SQL_LISTAR = `SELECT ${COLUMNAS} FROM entidad ORDER BY nombre`;
const SQL_GUARDAR = `INSERT OR REPLACE INTO entidad (${COLUMNAS}) VALUES (?, ?)`;

/** Fila tal como la devuelve SQLite (columnas en snake_case si tienen varias palabras). */
interface FilaEntidad {
  identificador: string;
  nombre: string;
}

/**
 * Guarda y recupera entidades. Solo lee y escribe: las reglas están en el negocio (R-A01).
 * Toda consulta es una constante con parámetros "?" (R-S01).
 */
export class RepositorioEntidad implements RepositorioDeEntidades {
  private readonly conexion: DatabaseSync;

  /** Abre la base indicada y crea la tabla si no existe. Use ":memory:" en pruebas. */
  constructor(rutaBaseDeDatos: string) {
    this.conexion = new DatabaseSync(rutaBaseDeDatos);
    this.conexion.exec(SQL_CREAR_TABLA);
  }

  /** Devuelve la entidad o undefined si no existe. */
  buscarPorIdentificador(identificador: string): Entidad | undefined {
    const fila = this.conexion.prepare(SQL_BUSCAR).get(identificador);
    return fila ? filaAEntidad(fila as unknown as FilaEntidad) : undefined;
  }

  /** Devuelve todas las entidades ordenadas por nombre. */
  listarTodas(): Entidad[] {
    const filas = this.conexion.prepare(SQL_LISTAR).all();
    return filas.map((fila) => filaAEntidad(fila as unknown as FilaEntidad));
  }

  /** Inserta la entidad o reemplaza la que tenga el mismo identificador. */
  guardar(entidad: Entidad): void {
    this.conexion.prepare(SQL_GUARDAR).run(entidad.identificador, entidad.nombre);
  }
}

/** Convierte una fila de la tabla en una entidad del negocio (aquí se pasa a camelCase). */
function filaAEntidad(fila: FilaEntidad): Entidad {
  return { identificador: fila.identificador, nombre: fila.nombre };
}
