/**
 * TEMPLATE · Pruebas: preparar / actuar / verificar (R-P02).
 * Nombre: "<acción> <condición> <resultado esperado>", en español.
 * Ejemplo real: backend/test/socio.test.ts y servicioSocio.test.ts.
 */
import { beforeEach, describe, expect, it } from 'vitest';

import { RepositorioEntidad } from './datos.plantilla.ts';
import {
  EntidadDuplicadaError,
  EntidadInvalidaError,
  EntidadNoEncontradaError,
  ServicioEntidad,
  crearEntidad,
} from './negocio.plantilla.ts';

const DATOS_VALIDOS = { identificador: 'E-1', nombre: 'Entidad de prueba' };

describe('Entidad', () => {
  it('crear una entidad sin nombre lanza EntidadInvalidaError', () => {
    const datosInvalidos = { ...DATOS_VALIDOS, nombre: '' };

    const crear = () => crearEntidad(datosInvalidos);

    expect(crear).toThrow(EntidadInvalidaError);
  });

  it('el error lleva el nombre de su clase, que es lo que usa la API para traducirlo', () => {
    const error = new EntidadInvalidaError('mensaje');

    expect(error.name).toBe('EntidadInvalidaError');
  });
});

describe('ServicioEntidad', () => {
  let servicio: ServicioEntidad;

  beforeEach(() => {
    servicio = new ServicioEntidad(new RepositorioEntidad(':memory:'));
  });

  it('registrar y obtener devuelve la misma entidad', () => {
    servicio.registrarEntidad(crearEntidad(DATOS_VALIDOS));

    const entidad = servicio.obtenerEntidad('E-1');

    expect(entidad).toEqual(DATOS_VALIDOS);
  });

  it('registrar un identificador repetido lanza EntidadDuplicadaError', () => {
    servicio.registrarEntidad(crearEntidad(DATOS_VALIDOS));

    const registrarOtraVez = () => servicio.registrarEntidad(crearEntidad(DATOS_VALIDOS));

    expect(registrarOtraVez).toThrow(EntidadDuplicadaError);
  });

  it('obtener un identificador inexistente lanza EntidadNoEncontradaError', () => {
    expect(() => servicio.obtenerEntidad('E-9')).toThrow(EntidadNoEncontradaError);
  });
});
