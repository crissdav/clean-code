/** Pantalla principal: coordina la tabla, el formulario y la alerta de reposición. */
import { useState } from 'react';

import { AlertaReposicion } from './componentes/AlertaReposicion.tsx';
import { FormularioProducto } from './componentes/FormularioProducto.tsx';
import { TablaProductos } from './componentes/TablaProductos.tsx';
import { useProductos } from './servicios/useProductos.ts';
import type { Producto } from './tipos/producto.ts';

type Edicion = { modo: 'cerrado' } | { modo: 'nuevo' } | { modo: 'editar'; producto: Producto };

/** Componente raíz de AgroTienda. */
export function App() {
  const { productos, porReponer, error, guardar, eliminar } = useProductos();
  const [edicion, setEdicion] = useState<Edicion>({ modo: 'cerrado' });

  const alGuardar = async (producto: Producto) => {
    const guardado = await guardar(producto, edicion.modo === 'nuevo');
    if (guardado) {
      setEdicion({ modo: 'cerrado' });
    }
  };

  return (
    <main>
      <h1>AgroTienda · Gestión de productos</h1>
      {error && <p className="error">{error}</p>}
      <AlertaReposicion productos={porReponer} />
      {edicion.modo === 'cerrado' ? (
        <button onClick={() => setEdicion({ modo: 'nuevo' })}>+ Registrar producto</button>
      ) : (
        <FormularioProducto
          productoInicial={edicion.modo === 'editar' ? edicion.producto : undefined}
          alGuardar={alGuardar}
          alCancelar={() => setEdicion({ modo: 'cerrado' })}
        />
      )}
      <TablaProductos
        productos={productos}
        alEditar={(producto) => setEdicion({ modo: 'editar', producto })}
        alEliminar={eliminar}
      />
    </main>
  );
}
