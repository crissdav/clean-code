import { beforeEach, describe, expect, it } from 'vitest';

import { RepositorioSocio } from '../src/datos/repositorioSocio.ts';
import { DniDuplicadoError, SocioNoEncontradoError } from '../src/negocio/errores.ts';
import { ServicioSocio } from '../src/negocio/servicioSocio.ts';
import { crearSocioDePrueba } from './fabricas.ts';

describe('ServicioSocio', () => {
  let servicio: ServicioSocio;

  beforeEach(() => {
    servicio = new ServicioSocio(new RepositorioSocio(':memory:'));
  });

  it('registra y obtiene un socio', () => {
    servicio.registrarSocio(crearSocioDePrueba());

    expect(servicio.obtenerSocio('71234567').nombre).toBe('Ana Torres Ríos');
  });

  it('guarda el precio del plan y lo recupera de la base de datos', () => {
    servicio.registrarSocio(crearSocioDePrueba({ plan: 'semestral' }));

    expect(servicio.obtenerSocio('71234567').precio).toBe(390);
  });

  it('rechaza un DNI duplicado', () => {
    servicio.registrarSocio(crearSocioDePrueba());

    expect(() => servicio.registrarSocio(crearSocioDePrueba())).toThrow(DniDuplicadoError);
  });

  it('renueva el plan de un socio existente', () => {
    servicio.registrarSocio(crearSocioDePrueba());

    servicio.actualizarSocio(crearSocioDePrueba({ plan: 'anual' }));

    expect(servicio.obtenerSocio('71234567').fechaVencimiento).toBe('2027-12-01');
  });

  it('no actualiza un socio inexistente', () => {
    expect(() => servicio.actualizarSocio(crearSocioDePrueba())).toThrow(SocioNoEncontradoError);
  });

  it('elimina un socio', () => {
    servicio.registrarSocio(crearSocioDePrueba());

    servicio.eliminarSocio('71234567');

    expect(servicio.listarSocios()).toEqual([]);
  });

  it('lista solo los socios con membresía por renovar', () => {
    servicio.registrarSocio(crearSocioDePrueba({ dni: '71234567', plan: 'mensual' }));
    servicio.registrarSocio(crearSocioDePrueba({ dni: '70000001', plan: 'anual' }));

    const dnis = servicio.listarSociosPorRenovar('2026-12-28').map((socio) => socio.dni);

    expect(dnis).toEqual(['71234567']);
  });
});
