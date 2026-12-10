import { beforeEach, describe, expect, it } from 'vitest';

import { RepositorioProducto } from '../src/datos/repositorioProducto.ts';
import { CodigoDuplicadoError, ProductoNoEncontradoError } from '../src/negocio/errores.ts';
import { ServicioProducto } from '../src/negocio/servicioProducto.ts';
import { crearProductoDePrueba } from './fabricas.ts';

describe('ServicioProducto', () => {
  let servicio: ServicioProducto;

  beforeEach(() => {
    servicio = new ServicioProducto(new RepositorioProducto(':memory:'));
  });

  it('registra y obtiene un producto', () => {
    servicio.registrarProducto(crearProductoDePrueba());

    expect(servicio.obtenerProducto('SEM-001').nombre).toBe('Semilla de maíz amarillo');
  });

  it('rechaza un código duplicado', () => {
    servicio.registrarProducto(crearProductoDePrueba());

    expect(() => servicio.registrarProducto(crearProductoDePrueba())).toThrow(CodigoDuplicadoError);
  });

  it('actualiza los datos de un producto existente', () => {
    servicio.registrarProducto(crearProductoDePrueba());

    servicio.actualizarProducto(crearProductoDePrueba({ stock: 3 }));

    expect(servicio.obtenerProducto('SEM-001').stock).toBe(3);
  });

  it('no actualiza un producto inexistente', () => {
    expect(() => servicio.actualizarProducto(crearProductoDePrueba())).toThrow(
      ProductoNoEncontradoError,
    );
  });

  it('elimina un producto', () => {
    servicio.registrarProducto(crearProductoDePrueba());

    servicio.eliminarProducto('SEM-001');

    expect(servicio.listarProductos()).toEqual([]);
  });

  it('lista solo los productos por reponer', () => {
    servicio.registrarProducto(crearProductoDePrueba({ codigo: 'SEM-001', stock: 2 }));
    servicio.registrarProducto(crearProductoDePrueba({ codigo: 'SEM-002', stock: 50 }));

    const codigos = servicio.listarProductosPorReponer().map((producto) => producto.codigo);

    expect(codigos).toEqual(['SEM-001']);
  });
});
