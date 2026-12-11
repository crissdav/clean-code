import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { AlertaRenovacion } from '../src/componentes/AlertaRenovacion.tsx';
import { TablaSocios } from '../src/componentes/TablaSocios.tsx';
import type { Socio } from '../src/tipos/socio.ts';

const ANA: Socio = {
  dni: '71234567',
  nombre: 'Ana Torres',
  edad: 22,
  plan: 'mensual',
  fechaInicio: '2026-12-01',
  fechaVencimiento: '2027-01-01',
  precio: 80,
};

describe('TablaSocios y AlertaRenovacion', () => {
  it('muestra un mensaje cuando no hay socios', () => {
    render(<TablaSocios socios={[]} alEditar={vi.fn()} alEliminar={vi.fn()} />);

    expect(screen.getByText('Aún no hay socios registrados.')).toBeInTheDocument();
  });

  it('muestra la fecha de vencimiento de la membresía', () => {
    render(<TablaSocios socios={[ANA]} alEditar={vi.fn()} alEliminar={vi.fn()} />);

    expect(screen.getByText('2027-01-01')).toBeInTheDocument();
  });

  it('la alerta lista las membresías por renovar y se oculta si no hay', () => {
    const { rerender } = render(<AlertaRenovacion socios={[ANA]} />);
    expect(screen.getByText('Membresías por renovar: Ana Torres')).toBeInTheDocument();

    rerender(<AlertaRenovacion socios={[]} />);
    expect(screen.queryByText(/Membresías por renovar/)).not.toBeInTheDocument();
  });
});
