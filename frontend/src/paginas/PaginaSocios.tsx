/** Pantalla privada: coordina la tabla, el formulario y la alerta de renovación. */
import { useState } from 'react';

import { AlertaRenovacion } from '../componentes/AlertaRenovacion.tsx';
import { BarraSuperior } from '../componentes/BarraSuperior.tsx';
import { FormularioSocio } from '../componentes/FormularioSocio.tsx';
import { TablaSocios } from '../componentes/TablaSocios.tsx';
import { cerrarSesion } from '../servicios/apiAutenticacion.ts';
import { RUTAS, navegar } from '../servicios/navegacion.ts';
import { leerSesion } from '../servicios/sesion.ts';
import { useSocios } from '../servicios/useSocios.ts';
import type { DatosDeSocio, Socio } from '../tipos/socio.ts';

type Edicion = { modo: 'cerrado' } | { modo: 'nuevo' } | { modo: 'editar'; socio: Socio };

/** CRUD de socios; solo se muestra con la sesión iniciada. */
export function PaginaSocios() {
  const { socios, porRenovar, error, guardar, eliminar } = useSocios();
  const [edicion, setEdicion] = useState<Edicion>({ modo: 'cerrado' });

  const alGuardar = async (socio: DatosDeSocio) => {
    const guardado = await guardar(socio, edicion.modo === 'nuevo');
    if (guardado) {
      setEdicion({ modo: 'cerrado' });
    }
  };

  return (
    <>
      <BarraDeSesion />
      <main className="pagina-socios">
        <h1>Socios y membresías</h1>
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
    </>
  );
}

/** Barra superior con el usuario conectado y el botón para salir. */
function BarraDeSesion() {
  const salir = async () => {
    await cerrarSesion();
    navegar(RUTAS.inicio);
  };
  return (
    <BarraSuperior alIrAlInicio={() => navegar(RUTAS.inicio)}>
      <span className="usuario-conectado">{leerSesion()?.usuario}</span>
      <button className="boton-secundario" onClick={salir}>
        Cerrar sesión
      </button>
    </BarraSuperior>
  );
}
