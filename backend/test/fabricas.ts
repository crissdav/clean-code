import { type DatosSocio, type Socio, crearSocio } from '../src/negocio/socio.ts';

export const DATOS_VALIDOS: DatosSocio = {
  dni: '71234567',
  nombre: 'Ana Torres Ríos',
  edad: 22,
  plan: 'mensual',
  fechaInicio: '2026-12-01',
};

export function crearSocioDePrueba(cambios: Partial<DatosSocio> = {}): Socio {
  return crearSocio({ ...DATOS_VALIDOS, ...cambios });
}
