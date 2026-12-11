/** Elige la pantalla según la dirección del navegador. */
import { PaginaInicio } from './paginas/PaginaInicio.tsx';
import { PaginaLogin } from './paginas/PaginaLogin.tsx';
import { PaginaSocios } from './paginas/PaginaSocios.tsx';
import { RUTAS, useRutaActual } from './servicios/navegacion.ts';
import { leerSesion } from './servicios/sesion.ts';

/** Componente raíz de FitSelva Gym. */
export function App() {
  const ruta = useRutaActual();
  if (ruta === RUTAS.login) {
    return <PaginaLogin />;
  }
  if (ruta === RUTAS.socios) {
    // Sin sesión, /socios muestra el login; al entrar, la misma dirección muestra los socios.
    return leerSesion() ? <PaginaSocios /> : <PaginaLogin />;
  }
  return <PaginaInicio />;
}
