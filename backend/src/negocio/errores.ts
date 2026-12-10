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

/** Los datos del producto no cumplen las reglas del negocio. */
export class ProductoInvalidoError extends ReglaDeNegocioError {}

/** No existe un producto con el código buscado. */
export class ProductoNoEncontradoError extends ReglaDeNegocioError {}

/** Ya existe un producto registrado con el mismo código. */
export class CodigoDuplicadoError extends ReglaDeNegocioError {}
