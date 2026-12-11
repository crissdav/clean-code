/** Hook que carga el catálogo de planes para la landing. */
import { useEffect, useState } from 'react';

import type { PlanDeMembresia } from '../tipos/socio.ts';
import { listarPlanes } from './apiPlanes.ts';

/** Devuelve los planes; mientras cargan, o si la API falla, la lista queda vacía. */
export function usePlanes(): PlanDeMembresia[] {
  const [planes, setPlanes] = useState<PlanDeMembresia[]>([]);

  useEffect(() => {
    let vigente = true;
    // La landing se puede ver sin planes: si la API no responde, simplemente no se muestran.
    listarPlanes()
      .then((cargados) => vigente && setPlanes(cargados))
      .catch(() => vigente && setPlanes([]));
    return () => {
      vigente = false;
    };
  }, []);

  return planes;
}
