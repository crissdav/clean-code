/**
 * Errores de la capa de negocio.
 *
 * La capa API los traduce a códigos HTTP; nunca se usan códigos numéricos ni
 * valores especiales como -1 o null para señalar un error (regla R-E04).
 */

/** Error base de las reglas del negocio. */
export class ReglaDeNegocioError extends Error {
  /** Crea el error con un mensaje para el usuario. */
  constructor(mensaje: string) {
    super(mensaje);
    this.name = new.target.name;
  }
}

/** Los datos del socio no cumplen las reglas del negocio. */
export class SocioInvalidoError extends ReglaDeNegocioError {}

/** No existe un socio con el DNI buscado. */
export class SocioNoEncontradoError extends ReglaDeNegocioError {}

/** Ya existe un socio registrado con el mismo DNI. */
export class DniDuplicadoError extends ReglaDeNegocioError {}

/** El usuario o la contraseña no son correctos. */
export class CredencialesInvalidasError extends ReglaDeNegocioError {}

/** La petición no trae una sesión iniciada, o la sesión ya terminó. */
export class SesionInvalidaError extends ReglaDeNegocioError {}
