import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';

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
  diasParaVencer: 31,
};

describe('TablaSocios y AlertaRenovacion', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('muestra un mensaje cuando no hay socios', () => {
    render(<TablaSocios socios={[]} alEditar={vi.fn()} alEliminar={vi.fn()} />);

    expect(screen.getByText('Aún no hay socios registrados.')).toBeInTheDocument();
  });

  it('muestra la fecha de vencimiento de la membresía', () => {
    render(<TablaSocios socios={[ANA]} alEditar={vi.fn()} alEliminar={vi.fn()} />);

    expect(screen.getByText('2027-01-01')).toBeInTheDocument();
  });

  it('muestra los días que faltan para que venza la membresía', () => {
    render(<TablaSocios socios={[ANA]} alEditar={vi.fn()} alEliminar={vi.fn()} />);

    expect(screen.getByRole('columnheader', { name: 'Días' })).toBeInTheDocument();
    expect(screen.getByRole('cell', { name: '31' })).toBeInTheDocument();
  });

  it('no elimina al socio si el usuario cancela la confirmación', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(false);
    const alEliminar = vi.fn();
    render(<TablaSocios socios={[ANA]} alEditar={vi.fn()} alEliminar={alEliminar} />);

    await userEvent.click(screen.getByRole('button', { name: 'Eliminar' }));

    expect(alEliminar).not.toHaveBeenCalled();
  });

  it('elimina al socio si el usuario acepta la confirmación que muestra su nombre', async () => {
    const confirmar = vi.spyOn(window, 'confirm').mockReturnValue(true);
    const alEliminar = vi.fn();
    render(<TablaSocios socios={[ANA]} alEditar={vi.fn()} alEliminar={alEliminar} />);

    await userEvent.click(screen.getByRole('button', { name: 'Eliminar' }));

    expect(confirmar).toHaveBeenCalledWith(expect.stringContaining('Ana Torres'));
    expect(alEliminar).toHaveBeenCalledWith('71234567');
  });

  it('la alerta lista las membresías por renovar y se oculta si no hay', () => {
    const { rerender } = render(<AlertaRenovacion socios={[ANA]} />);
    expect(screen.getByText('Membresías por renovar: Ana Torres')).toBeInTheDocument();

    rerender(<AlertaRenovacion socios={[]} />);
    expect(screen.queryByText(/Membresías por renovar/)).not.toBeInTheDocument();
  });
});
