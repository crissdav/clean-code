/** Acceso a datos de usuarios con SQLite (capa de datos). */
import { DatabaseSync } from 'node:sqlite';

import type { RepositorioDeUsuarios, Usuario } from '../negocio/servicioAutenticacion.ts';

const SQL_CREAR_TABLA = `
  CREATE TABLE IF NOT EXISTS usuario (
    nombre_usuario     TEXT PRIMARY KEY,
    contrasena_cifrada TEXT NOT NULL
  )`;
const COLUMNAS = 'nombre_usuario, contrasena_cifrada';
const SQL_BUSCAR_POR_NOMBRE = `SELECT ${COLUMNAS} FROM usuario WHERE nombre_usuario = ?`;
const SQL_GUARDAR = `INSERT OR REPLACE INTO usuario (${COLUMNAS}) VALUES (?, ?)`;

/** Fila tal como la devuelve SQLite (columnas en snake_case). */
interface FilaUsuario {
  nombre_usuario: string;
  contrasena_cifrada: string;
}

/**
 * Guarda y recupera usuarios. Solo guarda la contraseña ya cifrada por el negocio.
 * Toda consulta es una constante con parámetros "?" (R-S01).
 */
export class RepositorioUsuario implements RepositorioDeUsuarios {
  private readonly conexion: DatabaseSync;

  /** Abre la base indicada y crea la tabla si no existe. Use ":memory:" en pruebas. */
  constructor(rutaBaseDeDatos: string) {
    this.conexion = new DatabaseSync(rutaBaseDeDatos);
    this.conexion.exec(SQL_CREAR_TABLA);
  }

  /** Devuelve el usuario o undefined si no existe. */
  buscarPorNombre(nombreUsuario: string): Usuario | undefined {
    const fila = this.conexion.prepare(SQL_BUSCAR_POR_NOMBRE).get(nombreUsuario);
    return fila ? filaAUsuario(fila as unknown as FilaUsuario) : undefined;
  }

  /** Inserta el usuario o reemplaza el que tenga el mismo nombre. */
  guardar(usuario: Usuario): void {
    this.conexion.prepare(SQL_GUARDAR).run(usuario.nombreUsuario, usuario.contrasenaCifrada);
  }
}

/** Convierte una fila de la tabla en un Usuario del negocio. */
function filaAUsuario(fila: FilaUsuario): Usuario {
  return { nombreUsuario: fila.nombre_usuario, contrasenaCifrada: fila.contrasena_cifrada };
}
