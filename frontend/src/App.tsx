/** Pantalla principal: coordina la tabla, el formulario y la alerta de renovación. */
import { useState } from 'react';

import { AlertaRenovacion } from './componentes/AlertaRenovacion.tsx';
import { FormularioSocio } from './componentes/FormularioSocio.tsx';
import { TablaSocios } from './componentes/TablaSocios.tsx';
import { useSocios } from './servicios/useSocios.ts';
import type { DatosDeSocio, Socio } from './tipos/socio.ts';

type Edicion = { modo: 'cerrado' } | { modo: 'nuevo' } | { modo: 'editar'; socio: Socio };

/** Componente raíz de FitSelva Gym. */
export function App() {
  const { socios, porRenovar, error, guardar, eliminar } = useSocios();
  const [edicion, setEdicion] = useState<Edicion>({ modo: 'cerrado' });

  const alGuardar = async (socio: DatosDeSocio) => {
    const guardado = await guardar(socio, edicion.modo === 'nuevo');
    if (guardado) {
      setEdicion({ modo: 'cerrado' });
    }
  };

  return (
    <main>
      <h1>FitSelva Gym · Socios y membresías</h1>
      {error && <p className="error">{error}</p>}
      <AlertaRenovacion socios={porRenovar} />
      {edicion.modo === 'cerrado' ? (
        <button className="boton-primario" onClick={() => setEdicion({ modo: 'nuevo' })}>
          + Registrar socio
        </button>
      ) : (
        <FormularioSocio
          socioInicial={edicion.modo === 'editar' ? edicion.socio : undefined}
          alGuardar={alGuardar}
          alCancelar={() => setEdicion({ modo: 'cerrado' })}
        />
      )}
      <TablaSocios
        socios={socios}
        alEditar={(socio) => setEdicion({ modo: 'editar', socio })}
        alEliminar={eliminar}
      />
    </main>
  );
}
