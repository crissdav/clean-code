/**
 * TEMPLATE · Capa de presentación (React): tabla de una entidad con sus acciones.
 * Copie a frontend/src/componentes/TablaEntidades.tsx, reemplace Entidad/entidad y complete
 * lo marcado con PENDIENTE. Ejemplo real: TablaSocios.tsx.
 *
 * La llamada a la API no va aquí, sino en frontend/src/servicios/ (R-A01): copie apiSocios.ts
 * (rutas de la API, que usan enviar() de clienteHttp.ts) y useSocios.ts (estado y acciones). Así
 * el componente solo muestra datos y avisa por callbacks, y se prueba sin levantar el servidor.
 */
import type { Entidad } from './negocio.plantilla.ts'; // PENDIENTE: importe desde '../tipos/'.

// R-N05: el mensaje de lista vacía ocupa todas las columnas; con nombre se entiende el colSpan.
const CANTIDAD_DE_COLUMNAS = 3;

// R-R02: las props tienen tipo y su nombre dice de qué componente son.
// R-N03: los eventos empiezan con "al" + verbo, para distinguirlos de los datos.
interface PropiedadesTabla {
  entidades: Entidad[];
  alEditar: (entidad: Entidad) => void;
  alEliminar: (identificador: string) => void;
}

// R-R01: un solo componente exportado, con nombre y llamado igual que el archivo.
/** Muestra una fila por entidad, o un mensaje si la lista está vacía. */
export function TablaEntidades({ entidades, alEditar, alEliminar }: PropiedadesTabla) {
  return (
    <table>
      <thead>
        <tr>
          <th>Identificador</th>
          <th>Nombre</th>
          <th aria-label="Acciones" />
        </tr>
      </thead>
      <tbody>
        {entidades.length === 0 && (
          <tr>
            <td colSpan={CANTIDAD_DE_COLUMNAS}>Aún no hay registros.</td>
          </tr>
        )}
        {/* R-R04: key del dominio; con el índice, React confunde filas al borrar una. */}
        {entidades.map((entidad) => (
          <FilaEntidad
            key={entidad.identificador}
            entidad={entidad}
            alEditar={alEditar}
            alEliminar={alEliminar}
          />
        ))}
      </tbody>
    </table>
  );
}

// R-D01: Pick reutiliza los callbacks de la tabla en lugar de declararlos otra vez.
interface PropiedadesFila extends Pick<PropiedadesTabla, 'alEditar' | 'alEliminar'> {
  entidad: Entidad;
}

// R-E01 y R-R01: la fila es un auxiliar sin export; así cada componente hace una sola cosa.
/** Una fila con sus acciones; eliminar pide confirmación porque no se puede deshacer. */
function FilaEntidad({ entidad, alEditar, alEliminar }: PropiedadesFila) {
  const confirmarEliminacion = () => {
    if (window.confirm(`¿Seguro que quieres eliminar ${entidad.nombre}?`)) {
      alEliminar(entidad.identificador);
    }
  };
  // Cada botón lleva su clase para que estilos.css no dependa del orden en que aparecen.
  return (
    <tr>
      <td>{entidad.identificador}</td>
      <td>{entidad.nombre}</td>
      <td>
        <button className="boton-editar" onClick={() => alEditar(entidad)}>
          Editar
        </button>
        <button className="boton-eliminar" onClick={confirmarEliminacion}>
          Eliminar
        </button>
      </td>
    </tr>
  );
}
