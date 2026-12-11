/** Tabla con los socios registrados y sus acciones. */
import type { Socio } from '../tipos/socio.ts';

const CANTIDAD_DE_COLUMNAS = 8;

interface PropiedadesTabla {
  socios: Socio[];
  alEditar: (socio: Socio) => void;
  alEliminar: (dni: string) => void;
}

/** Muestra una fila por socio, o un mensaje si la lista está vacía. */
export function TablaSocios({ socios, alEditar, alEliminar }: PropiedadesTabla) {
  return (
    <table>
      <thead>
        <tr>
          <th>DNI</th>
          <th>Nombre</th>
          <th>Edad</th>
          <th>Plan</th>
          <th>Inicio</th>
          <th>Vence</th>
          <th>Días</th>
          <th aria-label="Acciones" />
        </tr>
      </thead>
      <tbody>
        {socios.length === 0 && (
          <tr>
            <td colSpan={CANTIDAD_DE_COLUMNAS}>Aún no hay socios registrados.</td>
          </tr>
        )}
        {socios.map((socio) => (
          <FilaSocio key={socio.dni} socio={socio} alEditar={alEditar} alEliminar={alEliminar} />
        ))}
      </tbody>
    </table>
  );
}

interface PropiedadesFilaSocio extends Pick<PropiedadesTabla, 'alEditar' | 'alEliminar'> {
  socio: Socio;
}

/** Una fila con los datos del socio; eliminar pide confirmación porque no se puede deshacer. */
function FilaSocio({ socio, alEditar, alEliminar }: PropiedadesFilaSocio) {
  const confirmarEliminacion = () => {
    if (window.confirm(`¿Seguro que quieres eliminar a ${socio.nombre}?`)) {
      alEliminar(socio.dni);
    }
  };
  return (
    <tr>
      <td>{socio.dni}</td>
      <td>{socio.nombre}</td>
      <td>{socio.edad}</td>
      <td>{socio.plan}</td>
      <td>{socio.fechaInicio}</td>
      <td>{socio.fechaVencimiento}</td>
      <td>{socio.diasParaVencer}</td>
      <td>
        <button className="boton-editar" onClick={() => alEditar(socio)}>
          Editar
        </button>
        <button className="boton-eliminar" onClick={confirmarEliminacion}>
          Eliminar
        </button>
      </td>
    </tr>
  );
}
