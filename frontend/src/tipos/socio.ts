/**
 * Contrato del socio tal como lo expone la API.
 *
 * Se repite aquí a propósito en lugar de compartir un paquete con el backend:
 * para dos aplicaciones pequeñas, un paquete compartido agrega más complejidad
 * de la que ahorra (KISS sobre DRY, ver GUIA_ESTILO.md R-D02).
 */
export const PLANES = ['mensual', 'trimestral', 'semestral', 'anual'] as const;

export type Plan = (typeof PLANES)[number];

/** Socio con su membresía; las fechas llegan como "AAAA-MM-DD". */
export interface Socio {
  dni: string;
  nombre: string;
  edad: number;
  plan: Plan;
  fechaInicio: string;
  fechaVencimiento: string;
  /** Soles cobrados al registrar o renovar; no cambia si después sube la tarifa. */
  precio: number;
  /** Días que le quedan a la membresía en la fecha de la consulta; negativo si ya venció. */
  diasParaVencer: number;
}

/** Lo que el usuario escribe en el formulario; el backend calcula el vencimiento, precio y días. */
export type DatosDeSocio = Omit<Socio, 'fechaVencimiento' | 'precio' | 'diasParaVencer'>;

/** Plan con su duración en meses y su precio en soles, como lo devuelve GET /api/planes. */
export interface PlanDeMembresia {
  plan: Plan;
  meses: number;
  precio: number;
}
