/** Tabla con los socios registrados y sus acciones. */
import type { Socio } from '../tipos/socio.ts';

const CANTIDAD_DE_COLUMNAS = 7;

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
          <tr key={socio.dni}>
            <td>{socio.dni}</td>
            <td>{socio.nombre}</td>
            <td>{socio.edad}</td>
            <td>{socio.plan}</td>
            <td>{socio.fechaInicio}</td>
            <td>{socio.fechaVencimiento}</td>
            <td>
              <button onClick={() => alEditar(socio)}>Editar</button>
              <button onClick={() => alEliminar(socio.dni)}>Eliminar</button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
