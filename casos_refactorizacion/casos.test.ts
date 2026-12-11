/** Comprueba que cada refactorización conserva el comportamiento del código original. */
import { DatabaseSync } from 'node:sqlite';
import { describe, expect, it, vi } from 'vitest';

import * as caso1Antes from './caso1_nombres/antes.ts';
import * as caso1Despues from './caso1_nombres/despues.ts';
import * as caso2Antes from './caso2_duplicacion/antes.ts';
import * as caso2Despues from './caso2_duplicacion/despues.ts';
import * as caso3Antes from './caso3_funcion_larga/antes.ts';
import * as caso3Despues from './caso3_funcion_larga/despues.ts';

const LINEAS: caso1Despues.LineaDeCobro[] = [
  ['Membresía mensual', 80, 3],
  ['Entrenador personal', 150.5, 1],
];
const DNI = '71234567';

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
    [caso2Antes.registrarAsistencia, caso2Despues.registrarAsistencia, 7],
    [caso2Antes.registrarCompraDePaquete, caso2Despues.registrarIngresoDeClases, 13],
    [caso2Antes.registrarBonificacion, caso2Despues.registrarIngresoDeClases, 13],
  ])('deja el mismo saldo antes y después', (funcionAntes, funcionDespues, saldoEsperado) => {
    const saldosAntes = { [DNI]: 10 };
    const saldosDespues = { [DNI]: 10 };

    funcionAntes(saldosAntes, DNI, 3);
    funcionDespues(saldosDespues, DNI, 3);

    expect(saldosDespues).toEqual(saldosAntes);
    expect(saldosDespues[DNI]).toBe(saldoEsperado);
  });

  it.each([
    ['00000000', 1],
    [DNI, 0],
    [DNI, 99],
  ])('rechaza el movimiento inválido %s x %s en ambas versiones', (dni, clases) => {
    expect(caso2Antes.registrarAsistencia({ [DNI]: 10 }, dni, clases)).toBe(false);
    expect(() => caso2Despues.registrarAsistencia({ [DNI]: 10 }, dni, clases)).toThrow(
      caso2Despues.MovimientoInvalidoError,
    );
  });
});

function crearBaseConClases(): DatabaseSync {
  const db = new DatabaseSync(':memory:');
  db.exec('CREATE TABLE clase (codigo TEXT, precio REAL, cupos INTEGER)');
  db.exec("INSERT INTO clase VALUES ('SPIN-01', 12.5, 20), ('CROSS-02', 18.9, 3)");
  return db;
}

describe('Caso 3: función larga', () => {
  const consultaCupos = 'SELECT codigo, cupos FROM clase ORDER BY codigo';

  it('da el mismo comprobante y los mismos cupos antes y después', () => {
    const [dbAntes, dbDespues] = [crearBaseConClases(), crearBaseConClases()];
    const lineas: caso3Despues.LineaDeInscripcion[] = [
      ['SPIN-01', 4],
      ['CROSS-02', 1],
    ];

    const comprobanteAntes = caso3Antes.procesar(dbAntes, 'Club Deportivo Huallaga', lineas, 'F');
    const comprobanteDespues = caso3Despues.procesarInscripcion(
      dbDespues,
      'Club Deportivo Huallaga',
      lineas,
      'F',
    );

    expect(comprobanteDespues).toBe(comprobanteAntes);
    expect(dbDespues.prepare(consultaCupos).all()).toEqual(dbAntes.prepare(consultaCupos).all());
  });

  it('después ya no permite inyección SQL', () => {
    const db = crearBaseConClases();

    expect(() =>
      caso3Despues.procesarInscripcion(db, 'Cliente', [["x' OR '1'='1", 1]], 'B'),
    ).toThrow(caso3Despues.InscripcionInvalidaError);
  });
});

interface InscripcionInvalida {
  motivo: string;
  cliente: string;
  lineas: caso3Despues.LineaDeInscripcion[];
  tipo: string;
  codigoAntes: number;
}

const INSCRIPCIONES_INVALIDAS: InscripcionInvalida[] = [
  { motivo: 'sin cliente', cliente: '', lineas: [['SPIN-01', 1]], tipo: 'F', codigoAntes: -1 },
  { motivo: 'sin clases', cliente: 'Cliente', lineas: [], tipo: 'F', codigoAntes: -2 },
  {
    motivo: 'con una clase inexistente',
    cliente: 'Cliente',
    lineas: [['YOGA-09', 1]],
    tipo: 'B',
    codigoAntes: -3,
  },
  {
    motivo: 'sin cupos suficientes',
    cliente: 'Cliente',
    lineas: [['CROSS-02', 5]],
    tipo: 'B',
    codigoAntes: -4,
  },
  {
    motivo: 'con un comprobante desconocido',
    cliente: 'Cliente',
    lineas: [['SPIN-01', 1]],
    tipo: 'X',
    codigoAntes: -5,
  },
];

describe('Caso 3: inscripciones inválidas', () => {
  const consultaCupos = 'SELECT codigo, cupos FROM clase ORDER BY codigo';

  it.each(INSCRIPCIONES_INVALIDAS)(
    'rechaza la inscripción $motivo en ambas versiones sin tocar los cupos',
    ({ cliente, lineas, tipo, codigoAntes }) => {
      const [dbAntes, dbDespues] = [crearBaseConClases(), crearBaseConClases()];
      const cuposIniciales = dbDespues.prepare(consultaCupos).all();

      const resultadoAntes = caso3Antes.procesar(dbAntes, cliente, lineas, tipo);

      expect(resultadoAntes).toBe(codigoAntes);
      expect(() => caso3Despues.procesarInscripcion(dbDespues, cliente, lineas, tipo)).toThrow(
        caso3Despues.InscripcionInvalidaError,
      );
      expect(dbDespues.prepare(consultaCupos).all()).toEqual(cuposIniciales);
    },
  );
});
