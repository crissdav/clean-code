import { describe, expect, it } from 'vitest';

import { contarDiasEntre, esFechaValida, sumarMeses } from '../src/negocio/fechas.ts';

describe('fechas', () => {
  it.each(['2026-02-28', '2028-02-29'])('acepta la fecha real %s', (fecha) => {
    expect(esFechaValida(fecha)).toBe(true);
  });

  it.each(['2026-02-30', '2026-13-01', '01/12/2026', ''])('rechaza %o', (texto) => {
    expect(esFechaValida(texto)).toBe(false);
  });

  it('suma meses, incluso cruzando de año', () => {
    expect(sumarMeses('2026-12-01', 1)).toBe('2027-01-01');
    expect(sumarMeses('2026-01-15', 12)).toBe('2027-01-15');
  });

  it('cuenta días hacia adelante y hacia atrás', () => {
    expect(contarDiasEntre('2026-12-01', '2026-12-08')).toBe(7);
    expect(contarDiasEntre('2026-12-08', '2026-12-01')).toBe(-7);
  });
});
