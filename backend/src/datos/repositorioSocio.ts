/** Acceso a datos de socios con SQLite (capa de datos). */
import { DatabaseSync } from 'node:sqlite';

import type { RepositorioDeSocios } from '../negocio/servicioSocio.ts';
import type { Plan, Socio } from '../negocio/socio.ts';

const SQL_CREAR_TABLA = `
  CREATE TABLE IF NOT EXISTS socio (
    dni               TEXT PRIMARY KEY,
    nombre            TEXT NOT NULL,
    edad              INTEGER NOT NULL CHECK (edad > 0),
    plan              TEXT NOT NULL,
    fecha_inicio      TEXT NOT NULL,
    fecha_vencimiento TEXT NOT NULL,
    precio            REAL NOT NULL
  )`;
const COLUMNAS = 'dni, nombre, edad, plan, fecha_inicio, fecha_vencimiento, precio';
const SQL_BUSCAR_POR_DNI = `SELECT ${COLUMNAS} FROM socio WHERE dni = ?`;
const SQL_LISTAR_TODOS = `SELECT ${COLUMNAS} FROM socio ORDER BY nombre`;
const SQL_GUARDAR = `INSERT OR REPLACE INTO socio (${COLUMNAS}) VALUES (?, ?, ?, ?, ?, ?, ?)`;
const SQL_ELIMINAR = 'DELETE FROM socio WHERE dni = ?';

/** Fila tal como la devuelve SQLite (columnas en snake_case). */
interface FilaSocio {
  dni: string;
  nombre: string;
  edad: number;
  plan: string;
  fecha_inicio: string;
  fecha_vencimiento: string;
  precio: number;
}

/**
 * Guarda y recupera socios de una base SQLite.
 * Toda consulta es una constante con parámetros "?" (R-S01).
 */
export class RepositorioSocio implements RepositorioDeSocios {
  private readonly conexion: DatabaseSync;

  /** Abre la base indicada y crea la tabla si no existe. Use ":memory:" en pruebas. */
  constructor(rutaBaseDeDatos: string) {
    this.conexion = new DatabaseSync(rutaBaseDeDatos);
    this.conexion.exec(SQL_CREAR_TABLA);
  }

  /** Devuelve el socio o undefined si no existe. */
  buscarPorDni(dni: string): Socio | undefined {
    const fila = this.conexion.prepare(SQL_BUSCAR_POR_DNI).get(dni);
    return fila ? filaASocio(fila as unknown as FilaSocio) : undefined;
  }

  /** Devuelve todos los socios ordenados por nombre. */
  listarTodos(): Socio[] {
    const filas = this.conexion.prepare(SQL_LISTAR_TODOS).all();
    return filas.map((fila) => filaASocio(fila as unknown as FilaSocio));
  }

  /** Inserta el socio o reemplaza el que tenga el mismo DNI. */
  guardar(socio: Socio): void {
    this.conexion
      .prepare(SQL_GUARDAR)
      .run(
        socio.dni,
        socio.nombre,
        socio.edad,
        socio.plan,
        socio.fechaInicio,
        socio.fechaVencimiento,
        socio.precio,
      );
  }

  /** Elimina el socio con el DNI indicado. */
  eliminar(dni: string): void {
    this.conexion.prepare(SQL_ELIMINAR).run(dni);
  }
}

/** Convierte una fila de la tabla en una entidad Socio. */
function filaASocio(fila: FilaSocio): Socio {
  return {
    dni: fila.dni,
    nombre: fila.nombre,
    edad: fila.edad,
    plan: fila.plan as Plan,
    fechaInicio: fila.fecha_inicio,
    fechaVencimiento: fila.fecha_vencimiento,
    precio: fila.precio,
  };
}
