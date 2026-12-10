/** Hook que concentra el estado de la pantalla de productos y sus llamadas a la API. */
import { useEffect, useState } from 'react';

import type { Producto } from '../tipos/producto.ts';
import * as api from './apiProductos.ts';

/** Listas que muestra la pantalla de productos. */
interface ListasDeProductos {
  productos: Producto[];
  porReponer: Producto[];
}

/** Estado y acciones que la pantalla de productos necesita. */
export interface EstadoProductos extends ListasDeProductos {
  error: string | undefined;
  guardar: (producto: Producto, esNuevo: boolean) => Promise<boolean>;
  eliminar: (codigo: string) => Promise<void>;
}

const LISTAS_VACIAS: ListasDeProductos = { productos: [], porReponer: [] };

/** Pide a la API las dos listas en paralelo. */
async function cargarListas(): Promise<ListasDeProductos> {
  const [productos, porReponer] = await Promise.all([
    api.listarProductos(),
    api.listarProductosPorReponer(),
  ]);
  return { productos, porReponer };
}

/** Carga los productos y expone las acciones del CRUD. */
export function useProductos(): EstadoProductos {
  const [listas, setListas] = useState<ListasDeProductos>(LISTAS_VACIAS);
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
    guardar: (producto, esNuevo) =>
      ejecutar(() =>
        esNuevo ? api.registrarProducto(producto) : api.actualizarProducto(producto),
      ),
    eliminar: async (codigo) => {
      await ejecutar(() => api.eliminarProducto(codigo));
    },
  };
}
