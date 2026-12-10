/** Aviso con los socios cuya membresía venció o está por vencer. */
import type { Socio } from '../tipos/socio.ts';

interface PropiedadesAlerta {
  socios: Socio[];
}

/** Muestra la alerta solo si hay membresías por renovar. */
export function AlertaRenovacion({ socios }: PropiedadesAlerta) {
  if (socios.length === 0) {
    return null;
  }
  const nombres = socios.map((socio) => socio.nombre).join(', ');
  return <p className="alerta">Membresías por renovar: {nombres}</p>;
}
