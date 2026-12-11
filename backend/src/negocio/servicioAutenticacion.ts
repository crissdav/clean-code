/** Usuarios del sistema e inicio de sesión (capa de negocio). */
import { randomBytes } from 'node:crypto';

import { cifrarContrasena, verificarContrasena } from './contrasenas.ts';
import { CredencialesInvalidasError, SesionInvalidaError } from './errores.ts';

const HORAS_DE_SESION = 8;
const MILISEGUNDOS_POR_HORA = 3_600_000;
const DURACION_DE_SESION = HORAS_DE_SESION * MILISEGUNDOS_POR_HORA;
const BYTES_DE_TOKEN = 32;
// El mismo mensaje para usuario y contraseña: así no se revela qué usuarios existen.
const MENSAJE_CREDENCIALES_INVALIDAS = 'Usuario o contraseña incorrectos';

/** Persona que puede entrar a la pantalla de socios. */
export interface Usuario {
  readonly nombreUsuario: string;
  readonly contrasenaCifrada: string;
}

/** Usuario y contraseña sin validar, tal como llegan desde fuera del negocio. */
export interface DatosDeAcceso {
  readonly usuario: unknown;
  readonly contrasena: unknown;
}

/** Sesión abierta: el token que el cliente envía en cada petición. */
export interface Sesion {
  readonly token: string;
  readonly usuario: string;
}

/** Contrato que la capa de datos debe cumplir para este servicio. */
export interface RepositorioDeUsuarios {
  buscarPorNombre(nombreUsuario: string): Usuario | undefined;
  guardar(usuario: Usuario): void;
}

/** Sesión guardada en memoria; termina al cerrarla, al vencer o al reiniciar el servidor. */
interface SesionAbierta {
  readonly usuario: string;
  readonly venceEn: number;
}

/** Convierte los datos externos en texto; el usuario sin espacios en los extremos. */
function leerDatosDeAcceso(datos: DatosDeAcceso): { usuario: string; contrasena: string } {
  return {
    usuario: String(datos.usuario ?? '').trim(),
    contrasena: String(datos.contrasena ?? ''),
  };
}

/**
 * Registra usuarios, abre y cierra sesiones.
 * Recibe el repositorio y el reloj por el constructor (R-A02); el reloj se cambia en las pruebas.
 */
export class ServicioAutenticacion {
  private readonly sesiones = new Map<string, SesionAbierta>();

  /** Recibe el repositorio de usuarios y la función que da la hora actual en milisegundos. */
  constructor(
    private readonly repositorio: RepositorioDeUsuarios,
    private readonly obtenerAhora: () => number = Date.now,
  ) {}

  /**
   * Crea el usuario inicial si todavía no existe; si ya existe, no cambia su contraseña.
   *
   * @throws {CredencialesInvalidasError} Si el usuario o la contraseña están vacíos.
   */
  registrarUsuarioSiNoExiste(datos: DatosDeAcceso): void {
    const { usuario, contrasena } = leerDatosDeAcceso(datos);
    if (usuario === '' || contrasena === '') {
      throw new CredencialesInvalidasError('El usuario inicial necesita usuario y contraseña');
    }
    if (!this.repositorio.buscarPorNombre(usuario)) {
      this.repositorio.guardar({
        nombreUsuario: usuario,
        contrasenaCifrada: cifrarContrasena(contrasena),
      });
    }
  }

  /**
   * Abre una sesión si el usuario existe y la contraseña es correcta.
   *
   * @throws {CredencialesInvalidasError} Si el usuario no existe o la contraseña no coincide.
   */
  iniciarSesion(datos: DatosDeAcceso): Sesion {
    const { usuario, contrasena } = leerDatosDeAcceso(datos);
    const registrado = this.repositorio.buscarPorNombre(usuario);
    if (!registrado || !verificarContrasena(contrasena, registrado.contrasenaCifrada)) {
      throw new CredencialesInvalidasError(MENSAJE_CREDENCIALES_INVALIDAS);
    }
    const token = randomBytes(BYTES_DE_TOKEN).toString('hex');
    this.sesiones.set(token, { usuario, venceEn: this.obtenerAhora() + DURACION_DE_SESION });
    return { token, usuario };
  }

  /**
   * Devuelve el usuario dueño de la sesión.
   *
   * @throws {SesionInvalidaError} Si el token no existe o la sesión ya venció.
   */
  validarSesion(token: string): string {
    const sesion = this.sesiones.get(token);
    if (!sesion || sesion.venceEn <= this.obtenerAhora()) {
      this.sesiones.delete(token);
      throw new SesionInvalidaError('Inicia sesión para continuar');
    }
    return sesion.usuario;
  }

  /** Cierra la sesión; si ya estaba cerrada, no hace nada. */
  cerrarSesion(token: string): void {
    this.sesiones.delete(token);
  }
}
