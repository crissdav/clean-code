import { describe, expect, it } from 'vitest';

import { ProductoInvalidoError } from '../src/negocio/errores.ts';
import { requiereReposicion } from '../src/negocio/producto.ts';
import { crearProductoDePrueba } from './fabricas.ts';

describe('Producto', () => {
  it('crea un producto válido y normaliza el código a mayúsculas', () => {
    const producto = crearProductoDePrueba({ codigo: ' sem-001 ' });

    expect(producto.codigo).toBe('SEM-001');
  });

  it.each([
    { codigo: '  ' },
    { nombre: '' },
    { nombre: 'x'.repeat(81) },
    { categoria: 'juguetes' },
    { precioUnitario: 0 },
    { stock: -1 },
    { stock: 2.5 },
  ])('rechaza datos inválidos: %o', (datosInvalidos) => {
    expect(() => crearProductoDePrueba(datosInvalidos)).toThrow(ProductoInvalidoError);
  });

  it('requiere reposición con 5 unidades o menos', () => {
    expect(requiereReposicion(crearProductoDePrueba({ stock: 5 }))).toBe(true);
    expect(requiereReposicion(crearProductoDePrueba({ stock: 6 }))).toBe(false);
  });
});
