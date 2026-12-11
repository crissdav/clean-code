/** Entidad Socio, su membresía y sus reglas de validación (capa de negocio). */
import { SocioInvalidoError } from './errores.ts';
import { contarDiasEntre, esFechaValida, sumarMeses } from './fechas.ts';

export const PLANES_VALIDOS = ['mensual', 'trimestral', 'semestral', 'anual'] as const;
export type Plan = (typeof PLANES_VALIDOS)[number];

/** Duración en meses y precio en soles de un plan de membresía. */
export interface CondicionesDelPlan {
  readonly meses: number;
  readonly precio: number;
}

/**
 * Catálogo de planes: la única fuente de su duración y su precio (R-D01).
 * Precios de referencia de un gimnasio de Tingo María; los planes largos salen más baratos por mes.
 */
export const CONDICIONES_POR_PLAN: Readonly<Record<Plan, CondicionesDelPlan>> = {
  mensual: { meses: 1, precio: 80 },
  trimestral: { meses: 3, precio: 210 },
  semestral: { meses: 6, precio: 390 },
  anual: { meses: 12, precio: 720 },
};
/** Plan con su duración y su precio, como se muestra al público. */
export interface PlanDeMembresia extends CondicionesDelPlan {
  readonly plan: Plan;
}

/** Devuelve los planes en el orden del catálogo, del más corto al más largo. */
export function listarPlanes(): PlanDeMembresia[] {
  return PLANES_VALIDOS.map((plan) => ({ plan, ...CONDICIONES_POR_PLAN[plan] }));
}

export const LONGITUD_MAXIMA_NOMBRE = 80;
// Desde los 14 años se admite con autorización de los padres; después de los 90 se pide evaluación médica.
export const EDAD_MINIMA = 14;
export const EDAD_MAXIMA = 90;
export const DIAS_DE_AVISO_DE_VENCIMIENTO = 7;
const PATRON_DNI = /^\d{8}$/;
// Letras de cualquier idioma (tildes y ñ incluidas), separadas por espacios, apóstrofos o guiones.
const PATRON_NOMBRE = /^\p{L}+(?:[ '-]\p{L}+)*$/u;

/** Socio del gimnasio con su membresía vigente. Fechas en formato "AAAA-MM-DD". */
export interface Socio {
  readonly dni: string;
  readonly nombre: string;
  readonly edad: number;
  readonly plan: Plan;
  readonly fechaInicio: string;
  readonly fechaVencimiento: string;
  /** Soles cobrados al registrar o renovar; no cambia si después sube la tarifa. */
  readonly precio: number;
}

/** Datos sin validar, tal como llegan desde fuera del negocio. Vencimiento y precio se calculan. */
export type DatosSocio = Record<Exclude<keyof Socio, 'fechaVencimiento' | 'precio'>, unknown>;

/** Indica si el valor es un número entero dentro del rango, ambos extremos incluidos. */
function esEnteroEntre(valor: unknown, minimo: number, maximo: number): boolean {
  const numero = Number(valor);
  return Number.isInteger(numero) && numero >= minimo && numero <= maximo;
}

/** Quita los espacios de los extremos y deja uno solo entre palabras. */
function normalizarNombre(nombre: unknown): string {
  return String(nombre ?? '')
    .trim()
    .replace(/\s+/g, ' ');
}

/** Devuelve los mensajes de las reglas que no se cumplen; vacío si los datos son válidos. */
export function validarDatosSocio(datos: DatosSocio): string[] {
  const nombre = normalizarNombre(datos.nombre);
  const reglas: [boolean, string][] = [
    [PATRON_DNI.test(String(datos.dni ?? '').trim()), 'El DNI debe tener 8 dígitos'],
    [
      esEnteroEntre(nombre.length, 1, LONGITUD_MAXIMA_NOMBRE),
      `El nombre debe tener entre 1 y ${LONGITUD_MAXIMA_NOMBRE} caracteres`,
    ],
    [
      nombre === '' || PATRON_NOMBRE.test(nombre),
      'El nombre solo puede tener letras, espacios, apóstrofos y guiones',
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
 * Crea un socio válido a partir de datos externos y calcula el vencimiento y el precio de su
 * membresía según el plan.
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
  const { meses, precio } = CONDICIONES_POR_PLAN[plan];
  return Object.freeze({
    dni: String(datos.dni).trim(),
    nombre: normalizarNombre(datos.nombre),
    edad: Number(datos.edad),
    plan,
    fechaInicio,
    fechaVencimiento: sumarMeses(fechaInicio, meses),
    precio,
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
