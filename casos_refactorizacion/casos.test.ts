/** Comprueba que cada refactorización conserva el comportamiento del código original. */
import { DatabaseSync } from 'node:sqlite';
import { describe, expect, it, vi } from 'vitest';

import * as caso1Antes from './caso1_nombres/antes.ts';
import * as caso1Despues from './caso1_nombres/despues.ts';
import * as caso2Antes from './caso2_duplicacion/antes.ts';
import * as caso2Despues from './caso2_duplicacion/despues.ts';
import * as caso3Antes from './caso3_funcion_larga/antes.ts';
import * as caso3Despues from './caso3_funcion_larga/despues.ts';

const LINEAS: caso1Despues.LineaDeVenta[] = [
  ['SEM-001', 12.5, 4],
  ['FER-010', 145.9, 1],
];

vi.spyOn(console, 'log').mockImplementation(() => undefined);

describe('Caso 1: nombres', () => {
  it.each([
    [0.1, 1],
    [20, 2],
    [0, 0],
  ])('da el mismo total antes y después (descuento %s, tipo %s)', (descuento, tipo) => {
    expect(caso1Despues.calcularTotalConIgv(LINEAS, descuento, tipo)).toBe(
      caso1Antes.calc(LINEAS, descuento, tipo),
    );
  });
});

describe('Caso 2: duplicación', () => {
  it.each([
    [caso2Antes.registrarVenta, caso2Despues.registrarVenta, 7],
    [caso2Antes.registrarCompra, caso2Despues.registrarEntrada, 13],
    [caso2Antes.registrarDevolucion, caso2Despues.registrarEntrada, 13],
  ])('deja el mismo stock antes y después', (funcionAntes, funcionDespues, stockEsperado) => {
    const inventarioAntes = { 'SEM-001': 10 };
    const inventarioDespues = { 'SEM-001': 10 };

    funcionAntes(inventarioAntes, 'SEM-001', 3);
    funcionDespues(inventarioDespues, 'SEM-001', 3);

    expect(inventarioDespues).toEqual(inventarioAntes);
    expect(inventarioDespues['SEM-001']).toBe(stockEsperado);
  });

  it.each([
    ['NO-EXISTE', 1],
    ['SEM-001', 0],
    ['SEM-001', 99],
  ])('rechaza el movimiento inválido %s x %s en ambas versiones', (codigo, cantidad) => {
    expect(caso2Antes.registrarVenta({ 'SEM-001': 10 }, codigo, cantidad)).toBe(false);
    expect(() => caso2Despues.registrarVenta({ 'SEM-001': 10 }, codigo, cantidad)).toThrow(
      caso2Despues.MovimientoInvalidoError,
    );
  });
});

function crearBaseConProductos(): DatabaseSync {
  const db = new DatabaseSync(':memory:');
  db.exec('CREATE TABLE producto (codigo TEXT, precio_unitario REAL, stock INTEGER)');
  db.exec("INSERT INTO producto VALUES ('SEM-001', 12.5, 40), ('FER-010', 145.9, 3)");
  return db;
}

describe('Caso 3: función larga', () => {
  const consultaStock = 'SELECT codigo, stock FROM producto ORDER BY codigo';

  it('da el mismo comprobante y el mismo stock antes y después', () => {
    const [dbAntes, dbDespues] = [crearBaseConProductos(), crearBaseConProductos()];
    const lineas: caso3Despues.LineaDeVenta[] = [
      ['SEM-001', 4],
      ['FER-010', 1],
    ];

    const comprobanteAntes = caso3Antes.procesar(dbAntes, 'Agrícola Tulumayo', lineas, 'F');
    const comprobanteDespues = caso3Despues.procesarVenta(
      dbDespues,
      'Agrícola Tulumayo',
      lineas,
      'F',
    );

    expect(comprobanteDespues).toBe(comprobanteAntes);
    expect(dbDespues.prepare(consultaStock).all()).toEqual(dbAntes.prepare(consultaStock).all());
  });

  it('después ya no permite inyección SQL', () => {
    const db = crearBaseConProductos();

    expect(() => caso3Despues.procesarVenta(db, 'Cliente', [["x' OR '1'='1", 1]], 'B')).toThrow(
      caso3Despues.VentaInvalidaError,
    );
  });
});
