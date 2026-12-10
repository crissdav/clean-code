/**
 * TEMPLATE · Capa de negocio: entidad, validación, errores y servicio.
 * PENDIENTE: reemplazar "Entidad" por el concepto del negocio (p. ej. Proveedor).
 */

/** Los datos de la entidad no cumplen las reglas del negocio. */
export class EntidadInvalidaError extends Error {}

/** No existe una entidad con el identificador buscado. */
export class EntidadNoEncontradaError extends Error {}

/** PENDIENTE: describir en una línea qué representa la entidad. */
export interface Entidad {
  readonly identificador: string;
  readonly nombre: string;
}

/** Datos sin validar, tal como llegan desde fuera del negocio. */
export type DatosEntidad = Record<keyof Entidad, unknown>;

/** Devuelve los mensajes de las reglas que no se cumplen. */
export function validarEntidad(datos: DatosEntidad): string[] {
  const reglas: [boolean, string][] = [
    [String(datos.identificador ?? '').trim() !== '', 'El identificador es obligatorio'],
    [String(datos.nombre ?? '').trim() !== '', 'El nombre es obligatorio'],
  ];
  return reglas.filter(([cumpleRegla]) => !cumpleRegla).map(([, mensaje]) => mensaje);
}

/**
 * Crea una entidad válida.
 *
 * @throws {EntidadInvalidaError} Si algún dato no cumple las reglas.
 */
export function crearEntidad(datos: DatosEntidad): Entidad {
  const errores = validarEntidad(datos);
  if (errores.length > 0) {
    throw new EntidadInvalidaError(errores.join('; '));
  }
  return Object.freeze({
    identificador: String(datos.identificador),
    nombre: String(datos.nombre),
  });
}

/** Contrato que la capa de datos debe cumplir. */
export interface RepositorioDeEntidades {
  buscarPorIdentificador(identificador: string): Entidad | undefined;
  guardar(entidad: Entidad): void;
}

/** Casos de uso de la entidad. No conoce Express, React ni SQL. */
export class ServicioEntidad {
  /** Recibe el repositorio por inyección de dependencias (R-A02). */
  constructor(private readonly repositorio: RepositorioDeEntidades) {}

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
}
