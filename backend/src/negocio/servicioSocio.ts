/** Casos de uso del CRUD de socios (capa de negocio). */
import { DniDuplicadoError, SocioNoEncontradoError } from './errores.ts';
import { type Socio, requiereRenovacion } from './socio.ts';

/** Contrato que la capa de datos debe cumplir para este servicio. */
export interface RepositorioDeSocios {
  buscarPorDni(dni: string): Socio | undefined;
  listarTodos(): Socio[];
  guardar(socio: Socio): void;
  eliminar(dni: string): void;
}

/**
 * Aplica las reglas del negocio sobre los socios.
 * No conoce Express ni SQL: recibe el repositorio por el constructor (R-A02).
 */
export class ServicioSocio {
  /** Recibe el repositorio que usará para persistir los socios. */
  constructor(private readonly repositorio: RepositorioDeSocios) {}

  /**
   * Registra un socio nuevo.
   *
   * @throws {DniDuplicadoError} Si el DNI ya está registrado.
   */
  registrarSocio(socio: Socio): void {
    if (this.repositorio.buscarPorDni(socio.dni)) {
      throw new DniDuplicadoError(`Ya existe un socio con DNI ${socio.dni}`);
    }
    this.repositorio.guardar(socio);
  }

  /**
   * Devuelve el socio con el DNI indicado.
   *
   * @throws {SocioNoEncontradoError} Si el DNI no existe.
   */
  obtenerSocio(dni: string): Socio {
    const socio = this.repositorio.buscarPorDni(dni);
    if (!socio) {
      throw new SocioNoEncontradoError(`No existe el socio con DNI ${dni}`);
    }
    return socio;
  }

  /** Devuelve todos los socios registrados, ordenados por nombre. */
  listarSocios(): Socio[] {
    return this.repositorio.listarTodos();
  }

  /** Reemplaza los datos de un socio existente (por ejemplo, al renovar su plan). */
  actualizarSocio(socio: Socio): void {
    this.obtenerSocio(socio.dni);
    this.repositorio.guardar(socio);
  }

  /** Elimina un socio existente. */
  eliminarSocio(dni: string): void {
    this.obtenerSocio(dni);
    this.repositorio.eliminar(dni);
  }

  /** Devuelve los socios cuya membresía venció o está por vencer en la fecha indicada. */
  listarSociosPorRenovar(hoy: string): Socio[] {
    return this.listarSocios().filter((socio) => requiereRenovacion(socio, hoy));
  }
}
