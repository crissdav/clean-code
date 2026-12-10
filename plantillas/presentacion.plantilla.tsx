/**
 * TEMPLATE · Capa de presentación (React): cliente de la API y componente.
 * El componente recibe datos y callbacks por props; nunca llama a fetch directamente.
 */
import type { Entidad } from './negocio.plantilla.ts';

const URL_ENTIDADES = '/api/entidades';

/** Pide una entidad a la API. PENDIENTE: mover a frontend/src/servicios/. */
export async function obtenerEntidad(identificador: string): Promise<Entidad> {
  const respuesta = await fetch(`${URL_ENTIDADES}/${encodeURIComponent(identificador)}`);
  return (await respuesta.json()) as Entidad;
}

interface PropiedadesFichaEntidad {
  entidad: Entidad;
  alEditar: (entidad: Entidad) => void;
}

/** Muestra una entidad. PENDIENTE: mover a frontend/src/componentes/. */
export function FichaEntidad({ entidad, alEditar }: PropiedadesFichaEntidad) {
  return (
    <article>
      <h2>{entidad.nombre}</h2>
      <button onClick={() => alEditar(entidad)}>Editar</button>
    </article>
  );
}
