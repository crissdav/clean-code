/** Hook que concentra el estado de la pantalla de socios y sus llamadas a la API. */
import { useEffect, useState } from 'react';

import type { DatosDeSocio, Socio } from '../tipos/socio.ts';
import * as api from './apiSocios.ts';

/** Listas que muestra la pantalla de socios. */
interface ListasDeSocios {
  socios: Socio[];
  porRenovar: Socio[];
}

/** Estado y acciones que la pantalla de socios necesita. */
export interface EstadoSocios extends ListasDeSocios {
  error: string | undefined;
  guardar: (socio: DatosDeSocio, esNuevo: boolean) => Promise<boolean>;
  eliminar: (dni: string) => Promise<void>;
}

const LISTAS_VACIAS: ListasDeSocios = { socios: [], porRenovar: [] };

/** Pide a la API las dos listas en paralelo. */
async function cargarListas(): Promise<ListasDeSocios> {
  const [socios, porRenovar] = await Promise.all([
    api.listarSocios(),
    api.listarSociosPorRenovar(),
  ]);
  return { socios, porRenovar };
}

/** Carga los socios y expone las acciones del CRUD. */
export function useSocios(): EstadoSocios {
  const [listas, setListas] = useState<ListasDeSocios>(LISTAS_VACIAS);
  const [error, setError] = useState<string>();

  useEffect(() => {
    let vigente = true;
    cargarListas()
      .then((nuevasListas) => vigente && setListas(nuevasListas))
      .catch((causa: Error) => setError(causa.message));
    return () => {
      vigente = false;
    };
  }, []);

  const ejecutar = async (accion: () => Promise<unknown>): Promise<boolean> => {
    try {
      await accion();
      setError(undefined);
      setListas(await cargarListas());
      return true;
    } catch (causa) {
      setError((causa as Error).message);
      return false;
    }
  };

  return {
    ...listas,
    error,
    guardar: (socio, esNuevo) =>
      ejecutar(() => (esNuevo ? api.registrarSocio(socio) : api.actualizarSocio(socio))),
    eliminar: async (dni) => {
      await ejecutar(() => api.eliminarSocio(dni));
    },
  };
}
