/**
 * TEMPLATE · Capa de negocio: entidad, validación, errores y servicio.
 * PENDIENTE: reemplazar "Entidad" por el concepto del negocio (p. ej. ClaseGrupal).
 * Ejemplo real: backend/src/negocio/socio.ts y servicioSocio.ts.
 */
// PENDIENTE: al copiar a backend/src/negocio/, importe desde './errores.ts'.
import { ReglaDeNegocioError } from '../backend/src/negocio/errores.ts';

/**
 * Los datos de la entidad no cumplen las reglas del negocio.
 * Extiende de ReglaDeNegocioError para que su "name" sea el de la clase y la API lo traduzca.
 * PENDIENTE: moverlo a errores.ts y registrarlo en api/manejadorDeErrores.ts (HTTP 400).
 */
export class EntidadInvalidaError extends ReglaDeNegocioError {}

/** No existe una entidad con el identificador buscado (registrarlo como HTTP 404). */
export class EntidadNoEncontradaError extends ReglaDeNegocioError {}

/** Ya existe una entidad con el mismo identificador (registrarlo como HTTP 409). */
export class EntidadDuplicadaError extends ReglaDeNegocioError {}

export const LONGITUD_MAXIMA_NOMBRE_ENTIDAD = 60;

/** PENDIENTE: describir en una línea qué representa la entidad. */
export interface Entidad {
  readonly identificador: string;
  readonly nombre: string;
}

/** Datos sin validar, tal como llegan desde fuera del negocio (por ejemplo, el cuerpo HTTP). */
export type DatosEntidad = Record<keyof Entidad, unknown>;

/** Devuelve los mensajes de las reglas que no se cumplen; vacío si los datos son válidos. */
export function validarEntidad(datos: DatosEntidad): string[] {
  const nombre = String(datos.nombre ?? '').trim();
  const reglas: [boolean, string][] = [
    [String(datos.identificador ?? '').trim() !== '', 'El identificador es obligatorio'],
    [
      nombre !== '' && nombre.length <= LONGITUD_MAXIMA_NOMBRE_ENTIDAD,
      `El nombre debe tener entre 1 y ${LONGITUD_MAXIMA_NOMBRE_ENTIDAD} caracteres`,
    ],
  ];
  return reglas.filter(([cumpleRegla]) => !cumpleRegla).map(([, mensaje]) => mensaje);
}

/**
 * Crea una entidad válida e inmutable.
 *
 * @throws {EntidadInvalidaError} Si algún dato no cumple las reglas.
 */
export function crearEntidad(datos: DatosEntidad): Entidad {
  const errores = validarEntidad(datos);
  if (errores.length > 0) {
    throw new EntidadInvalidaError(errores.join('; '));
  }
  return Object.freeze({
    identificador: String(datos.identificador).trim(),
    nombre: String(datos.nombre).trim(),
  });
}

/** Contrato que la capa de datos debe cumplir para este servicio. */
export interface RepositorioDeEntidades {
  buscarPorIdentificador(identificador: string): Entidad | undefined;
  listarTodas(): Entidad[];
  guardar(entidad: Entidad): void;
}

/** Casos de uso de la entidad. No conoce Express, React ni SQL (R-A01). */
export class ServicioEntidad {
  /** Recibe el repositorio por inyección de dependencias (R-A02). */
  constructor(private readonly repositorio: RepositorioDeEntidades) {}

  /**
   * Registra una entidad nueva.
   *
   * @throws {EntidadDuplicadaError} Si el identificador ya existe.
   */
  registrarEntidad(entidad: Entidad): void {
    if (this.repositorio.buscarPorIdentificador(entidad.identificador)) {
      throw new EntidadDuplicadaError(`Ya existe ${entidad.identificador}`);
    }
    this.repositorio.guardar(entidad);
  }

  /**
   * Devuelve la entidad pedida.
   *
   * @throws {EntidadNoEncontradaError} Si el identificador no existe.
   */
  obtenerEntidad(identificador: string): Entidad {
    const entidad = this.repositorio.buscarPorIdentificador(identificador);
    if (!entidad) {
      throw new EntidadNoEncontradaError(`No existe ${identificador}`);
    }
    return entidad;
  }

  /** Devuelve todas las entidades registradas. */
  listarEntidades(): Entidad[] {
    return this.repositorio.listarTodas();
  }
}
