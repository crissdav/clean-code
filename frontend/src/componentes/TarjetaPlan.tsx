/** Tarjeta de un plan de membresía para la landing. */
import type { PlanDeMembresia } from '../tipos/socio.ts';

interface PropiedadesTarjetaPlan {
  plan: PlanDeMembresia;
}

/** Muestra el nombre del plan, su duración y su precio en soles. */
export function TarjetaPlan({ plan }: PropiedadesTarjetaPlan) {
  const duracion = plan.meses === 1 ? '1 mes' : `${plan.meses} meses`;
  return (
    <li className="tarjeta-plan">
      <h3>{plan.plan}</h3>
      <p className="tarjeta-plan-precio">S/ {plan.precio}</p>
      <p className="tarjeta-plan-duracion">{duracion}</p>
    </li>
  );
}
