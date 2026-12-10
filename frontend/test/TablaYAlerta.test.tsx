import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { AlertaReposicion } from '../src/componentes/AlertaReposicion.tsx';
import { TablaProductos } from '../src/componentes/TablaProductos.tsx';
import type { Producto } from '../src/tipos/producto.ts';

const UREA: Producto = {
  codigo: 'FER-010',
  nombre: 'Urea agrícola',
  categoria: 'fertilizantes',
  precioUnitario: 145.9,
  stock: 2,
};

describe('TablaProductos y AlertaReposicion', () => {
  it('muestra un mensaje cuando no hay productos', () => {
    render(<TablaProductos productos={[]} alEditar={vi.fn()} alEliminar={vi.fn()} />);

    expect(screen.getByText('Aún no hay productos registrados.')).toBeInTheDocument();
  });

  it('muestra el precio con dos decimales', () => {
    render(<TablaProductos productos={[UREA]} alEditar={vi.fn()} alEliminar={vi.fn()} />);

    expect(screen.getByText('145.90')).toBeInTheDocument();
  });

  it('la alerta lista los productos por reponer y se oculta si no hay', () => {
    const { rerender } = render(<AlertaReposicion productos={[UREA]} />);
    expect(screen.getByText('Productos por reponer: Urea agrícola')).toBeInTheDocument();

    rerender(<AlertaReposicion productos={[]} />);
    expect(screen.queryByText(/Productos por reponer/)).not.toBeInTheDocument();
  });
});
