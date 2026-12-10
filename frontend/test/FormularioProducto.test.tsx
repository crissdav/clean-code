import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { FormularioProducto } from '../src/componentes/FormularioProducto.tsx';

describe('FormularioProducto', () => {
  it('envía los datos escritos al guardar', async () => {
    const alGuardar = vi.fn();
    render(<FormularioProducto alGuardar={alGuardar} alCancelar={vi.fn()} />);

    await userEvent.type(screen.getByLabelText('Código'), 'FER-010');
    await userEvent.type(screen.getByLabelText('Nombre'), 'Urea agrícola');
    await userEvent.selectOptions(screen.getByLabelText('Categoría'), 'fertilizantes');
    await userEvent.click(screen.getByRole('button', { name: 'Guardar' }));

    expect(alGuardar).toHaveBeenCalledWith(
      expect.objectContaining({
        codigo: 'FER-010',
        nombre: 'Urea agrícola',
        categoria: 'fertilizantes',
      }),
    );
  });

  it('no permite cambiar el código al editar', () => {
    const producto = {
      codigo: 'SEM-001',
      nombre: 'Semilla',
      categoria: 'semillas' as const,
      precioUnitario: 10,
      stock: 3,
    };
    render(
      <FormularioProducto productoInicial={producto} alGuardar={vi.fn()} alCancelar={vi.fn()} />,
    );

    expect(screen.getByLabelText('Código')).toBeDisabled();
    expect(screen.getByRole('heading')).toHaveTextContent('Editar producto');
  });
});
