/** Formulario para registrar un socio o editar (renovar) su membresía. */
import { type FormEvent, useState } from 'react';

import { type DatosDeSocio, PLANES, type Plan } from '../tipos/socio.ts';
import { Campo } from './Campo.tsx';

const SOCIO_VACIO: DatosDeSocio = {
  dni: '',
  nombre: '',
  edad: 0,
  plan: 'mensual',
  fechaInicio: '',
};

interface PropiedadesFormulario {
  socioInicial?: DatosDeSocio;
  alGuardar: (socio: DatosDeSocio) => void;
  alCancelar: () => void;
}

/** Captura los datos del socio; las reglas del negocio las valida el backend. */
export function FormularioSocio({ socioInicial, alGuardar, alCancelar }: PropiedadesFormulario) {
  const esNuevo = socioInicial === undefined;
  const [socio, setSocio] = useState<DatosDeSocio>(socioInicial ?? SOCIO_VACIO);
  const enviar = (evento: FormEvent) => {
    evento.preventDefault();
    alGuardar(socio);
  };

  return (
    <form onSubmit={enviar}>
      <h2>{esNuevo ? 'Registrar' : 'Editar'} socio</h2>
      <CamposDeSocio socio={socio} esNuevo={esNuevo} alCambiar={setSocio} />
      <button type="submit" className="boton-primario">
        Guardar
      </button>
      <button type="button" className="boton-secundario" onClick={alCancelar}>
        Cancelar
      </button>
    </form>
  );
}

interface PropiedadesCampos {
  socio: DatosDeSocio;
  esNuevo: boolean;
  alCambiar: (socio: DatosDeSocio) => void;
}

/** Los cinco campos del socio; el DNI solo se escribe al registrar. */
function CamposDeSocio({ socio, esNuevo, alCambiar }: PropiedadesCampos) {
  const cambiar = (campo: keyof DatosDeSocio, valor: string | number) =>
    alCambiar({ ...socio, [campo]: valor });
  return (
    <>
      <Campo
        etiqueta="DNI"
        inputMode="numeric"
        value={socio.dni}
        disabled={!esNuevo}
        onChange={(e) => cambiar('dni', e.target.value)}
      />
      <Campo
        etiqueta="Nombre completo"
        value={socio.nombre}
        onChange={(e) => cambiar('nombre', e.target.value)}
      />
      <Campo
        etiqueta="Edad"
        type="number"
        value={socio.edad}
        onChange={(e) => cambiar('edad', e.target.valueAsNumber)}
      />
      <SelectorPlan valor={socio.plan} alCambiar={(plan) => cambiar('plan', plan)} />
      <Campo
        etiqueta="Fecha de inicio"
        type="date"
        value={socio.fechaInicio}
        onChange={(e) => cambiar('fechaInicio', e.target.value)}
      />
    </>
  );
}

interface PropiedadesSelector {
  valor: Plan;
  alCambiar: (plan: Plan) => void;
}

/** Lista desplegable con los planes de membresía. */
function SelectorPlan({ valor, alCambiar }: PropiedadesSelector) {
  return (
    <label>
      Plan
      <select value={valor} onChange={(e) => alCambiar(e.target.value as Plan)}>
        {PLANES.map((plan) => (
          <option key={plan}>{plan}</option>
        ))}
      </select>
    </label>
  );
}
