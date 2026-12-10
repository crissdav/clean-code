/** Entidad Socio, su membresía y sus reglas de validación (capa de negocio). */
import { SocioInvalidoError } from './errores.ts';
import { contarDiasEntre, esFechaValida, sumarMeses } from './fechas.ts';

export const PLANES_VALIDOS = ['mensual', 'trimestral', 'semestral', 'anual'] as const;
export type Plan = (typeof PLANES_VALIDOS)[number];

/** Duración de cada plan de membresía, en meses. */
export const MESES_POR_PLAN: Readonly<Record<Plan, number>> = {
  mensual: 1,
  trimestral: 3,
  semestral: 6,
  anual: 12,
};
export const LONGITUD_MAXIMA_NOMBRE = 80;
export const EDAD_MINIMA = 14;
export const EDAD_MAXIMA = 90;
export const DIAS_DE_AVISO_DE_VENCIMIENTO = 7;
const PATRON_DNI = /^\d{8}$/;

/** Socio del gimnasio con su membresía vigente. Fechas en formato "AAAA-MM-DD". */
export interface Socio {
  readonly dni: string;
  readonly nombre: string;
  readonly edad: number;
  readonly plan: Plan;
  readonly fechaInicio: string;
  readonly fechaVencimiento: string;
}

/** Datos sin validar, tal como llegan desde fuera del negocio. El vencimiento se calcula. */
export type DatosSocio = Record<Exclude<keyof Socio, 'fechaVencimiento'>, unknown>;

/** Indica si el valor es un número entero dentro del rango, ambos extremos incluidos. */
function esEnteroEntre(valor: unknown, minimo: number, maximo: number): boolean {
  const numero = Number(valor);
  return Number.isInteger(numero) && numero >= minimo && numero <= maximo;
}

/** Devuelve los mensajes de las reglas que no se cumplen; vacío si los datos son válidos. */
export function validarDatosSocio(datos: DatosSocio): string[] {
  const longitudNombre = String(datos.nombre ?? '').trim().length;
  const reglas: [boolean, string][] = [
    [PATRON_DNI.test(String(datos.dni ?? '').trim()), 'El DNI debe tener 8 dígitos'],
    [
      esEnteroEntre(longitudNombre, 1, LONGITUD_MAXIMA_NOMBRE),
      `El nombre debe tener entre 1 y ${LONGITUD_MAXIMA_NOMBRE} caracteres`,
    ],
    [
      esEnteroEntre(datos.edad, EDAD_MINIMA, EDAD_MAXIMA),
      `La edad debe estar entre ${EDAD_MINIMA} y ${EDAD_MAXIMA} años`,
    ],
    [
      PLANES_VALIDOS.includes(datos.plan as Plan),
      `El plan debe ser uno de: ${PLANES_VALIDOS.join(', ')}`,
    ],
    [esFechaValida(String(datos.fechaInicio ?? '')), 'La fecha de inicio no es válida'],
  ];
  return reglas.filter(([cumpleRegla]) => !cumpleRegla).map(([, mensaje]) => mensaje);
}

/**
 * Crea un socio válido a partir de datos externos y calcula el vencimiento de su membresía.
 *
 * @throws {SocioInvalidoError} Si algún dato no cumple las reglas del negocio.
 */
export function crearSocio(datos: DatosSocio): Socio {
  const errores = validarDatosSocio(datos);
  if (errores.length > 0) {
    throw new SocioInvalidoError(errores.join('; '));
  }
  const plan = datos.plan as Plan;
  const fechaInicio = String(datos.fechaInicio);
  return Object.freeze({
    dni: String(datos.dni).trim(),
    nombre: String(datos.nombre).trim(),
    edad: Number(datos.edad),
    plan,
    fechaInicio,
    fechaVencimiento: sumarMeses(fechaInicio, MESES_POR_PLAN[plan]),
  });
}

/** Días que le quedan a la membresía; negativo si ya venció. */
export function contarDiasParaVencer(socio: Socio, hoy: string): number {
  return contarDiasEntre(hoy, socio.fechaVencimiento);
}

/** Indica si la membresía ya venció o vence dentro de los días de aviso. */
export function requiereRenovacion(socio: Socio, hoy: string): boolean {
  return contarDiasParaVencer(socio, hoy) <= DIAS_DE_AVISO_DE_VENCIMIENTO;
}
