/** Barra superior con la marca del gimnasio y las acciones de cada pantalla. */
import type { MouseEvent, ReactNode } from 'react';

interface PropiedadesBarraSuperior {
  alIrAlInicio: () => void;
  children?: ReactNode;
}

/** Muestra la marca, que lleva al inicio, y a la derecha los botones que reciba. */
export function BarraSuperior({ alIrAlInicio, children }: PropiedadesBarraSuperior) {
  const irAlInicio = (evento: MouseEvent) => {
    // El enlace conserva href="/" para abrirlo en otra pestaña; aquí se navega sin recargar.
    evento.preventDefault();
    alIrAlInicio();
  };
  return (
    <header className="barra-superior">
      <a className="marca" href="/" onClick={irAlInicio}>
        <IconoPesa />
        FitSelva <span className="marca-acento">Gym</span>
      </a>
      <nav className="barra-acciones" aria-label="Acciones">
        {children}
      </nav>
    </header>
  );
}

/** Pesa dibujada con rectángulos; es decorativa, por eso se oculta a los lectores de pantalla. */
function IconoPesa() {
  return (
    <svg className="marca-icono" viewBox="0 0 24 24" aria-hidden="true">
      <rect x="1" y="8" width="3" height="8" rx="1" />
      <rect x="4" y="5" width="3" height="14" rx="1" />
      <rect x="7" y="11" width="10" height="2" />
      <rect x="17" y="5" width="3" height="14" rx="1" />
      <rect x="20" y="8" width="3" height="8" rx="1" />
    </svg>
  );
}
