/**
 * Navegación entre las pantallas sin librerías: usa la History API del navegador.
 * Para tres rutas fijas, react-router agregaría una dependencia que no hace falta (KISS, R-D02).
 */
import { useSyncExternalStore } from 'react';

/** Rutas de la aplicación; nginx y Vite devuelven index.html para cualquiera de ellas. */
export const RUTAS = { inicio: '/', login: '/login', socios: '/socios' } as const;

export type Ruta = (typeof RUTAS)[keyof typeof RUTAS];

// El navegador emite "popstate" al usar atrás y adelante; navegar() lo emite también.
const EVENTO_DE_CAMBIO = 'popstate';

/** Cambia la dirección del navegador y avisa a la aplicación para que muestre la nueva pantalla. */
export function navegar(ruta: Ruta): void {
  window.history.pushState(null, '', ruta);
  window.dispatchEvent(new PopStateEvent(EVENTO_DE_CAMBIO));
}

/** Registra la función que React llama cuando cambia la ruta. */
function suscribirse(alCambiar: () => void): () => void {
  window.addEventListener(EVENTO_DE_CAMBIO, alCambiar);
  return () => window.removeEventListener(EVENTO_DE_CAMBIO, alCambiar);
}

/** Devuelve la ruta actual y vuelve a dibujar el componente cuando cambia. */
export function useRutaActual(): string {
  return useSyncExternalStore(suscribirse, () => window.location.pathname);
}
