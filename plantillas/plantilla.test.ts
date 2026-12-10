/**
 * TEMPLATE · Prueba unitaria: preparar / actuar / verificar.
 * Nombre: "<acción> <condición> <resultado esperado>", en español.
 */
import { describe, expect, it } from 'vitest';

import { EntidadInvalidaError, crearEntidad } from './negocio.plantilla.ts';

describe('Entidad', () => {
  it('crear una entidad sin nombre lanza EntidadInvalidaError', () => {
    const datosInvalidos = { identificador: 'E-1', nombre: '' };

    const crear = () => crearEntidad(datosInvalidos);

    expect(crear).toThrow(EntidadInvalidaError);
  });
});
