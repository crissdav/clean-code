import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { FormularioSocio } from '../src/componentes/FormularioSocio.tsx';

describe('FormularioSocio', () => {
  it('envía los datos escritos al guardar', async () => {
    const alGuardar = vi.fn();
    render(<FormularioSocio alGuardar={alGuardar} alCancelar={vi.fn()} />);

    await userEvent.type(screen.getByLabelText('DNI'), '71234567');
    await userEvent.type(screen.getByLabelText('Nombre completo'), 'Ana Torres');
    await userEvent.selectOptions(screen.getByLabelText('Plan'), 'trimestral');
    await userEvent.click(screen.getByRole('button', { name: 'Guardar' }));

    expect(alGuardar).toHaveBeenCalledWith(
      expect.objectContaining({ dni: '71234567', nombre: 'Ana Torres', plan: 'trimestral' }),
    );
  });

  it('no permite cambiar el DNI al editar', () => {
    const socio = {
      dni: '71234567',
      nombre: 'Ana Torres',
      edad: 22,
      plan: 'mensual' as const,
      fechaInicio: '2026-12-01',
    };
    render(<FormularioSocio socioInicial={socio} alGuardar={vi.fn()} alCancelar={vi.fn()} />);

    expect(screen.getByLabelText('DNI')).toBeDisabled();
    expect(screen.getByRole('heading')).toHaveTextContent('Editar socio');
  });
});
