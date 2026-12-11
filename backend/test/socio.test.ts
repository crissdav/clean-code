import { describe, expect, it } from 'vitest';

import { SocioInvalidoError } from '../src/negocio/errores.ts';
import { contarDiasParaVencer, requiereRenovacion } from '../src/negocio/socio.ts';
import { crearSocioDePrueba } from './fabricas.ts';

describe('Socio', () => {
  it('crea un socio válido y calcula el vencimiento según el plan', () => {
    expect(crearSocioDePrueba().fechaVencimiento).toBe('2027-01-01');
    expect(crearSocioDePrueba({ plan: 'trimestral' }).fechaVencimiento).toBe('2027-03-01');
  });

  it('cobra el precio del plan elegido', () => {
    expect(crearSocioDePrueba({ plan: 'mensual' }).precio).toBe(80);
    expect(crearSocioDePrueba({ plan: 'anual' }).precio).toBe(720);
  });

  it('acepta nombres con tildes, ñ, apóstrofo y guion', () => {
    const socio = crearSocioDePrueba({ nombre: "María Ñahui D'Angelo-Ríos" });

    expect(socio.nombre).toBe("María Ñahui D'Angelo-Ríos");
  });

  it('quita los espacios del DNI y del nombre', () => {
    const socio = crearSocioDePrueba({ dni: ' 71234567 ', nombre: '  Ana  ' });

    expect([socio.dni, socio.nombre]).toEqual(['71234567', 'Ana']);
  });

  it.each([
    { dni: '1234567' },
    { dni: '7123456A' },
    { nombre: '' },
    { nombre: 'x'.repeat(81) },
    { nombre: 'Ana 123' },
    { nombre: '   ' },
    { edad: 13 },
    { edad: 91 },
    { edad: 20.5 },
    { plan: 'diario' },
    { fechaInicio: '2026-02-30' },
  ])('rechaza datos inválidos: %o', (datosInvalidos) => {
    expect(() => crearSocioDePrueba(datosInvalidos)).toThrow(SocioInvalidoError);
  });

  it('cuenta los días que faltan para vencer', () => {
    expect(contarDiasParaVencer(crearSocioDePrueba(), '2026-12-25')).toBe(7);
  });

  it('requiere renovación desde 7 días antes del vencimiento y después de vencer', () => {
    const socio = crearSocioDePrueba();

    expect(requiereRenovacion(socio, '2026-12-24')).toBe(false);
    expect(requiereRenovacion(socio, '2026-12-25')).toBe(true);
    expect(requiereRenovacion(socio, '2027-01-10')).toBe(true);
  });
});
