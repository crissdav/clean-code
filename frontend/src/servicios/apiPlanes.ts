/** Cliente HTTP del catálogo público de planes. */
import type { PlanDeMembresia } from '../tipos/socio.ts';
import { enviar } from './clienteHttp.ts';

/** Devuelve los planes con su duración y su precio, tal como los define el backend. */
export function listarPlanes(): Promise<PlanDeMembresia[]> {
  return enviar<PlanDeMembresia[]>('/api/planes');
}
