/** Campo de formulario con su etiqueta, para no repetir el mismo marcado en cada input (R-D01). */
import type { InputHTMLAttributes } from 'react';

interface PropiedadesCampo extends InputHTMLAttributes<HTMLInputElement> {
  etiqueta: string;
}

/** Muestra una etiqueta con su input asociado. */
export function Campo({ etiqueta, ...propiedadesInput }: PropiedadesCampo) {
  return (
    <label>
      {etiqueta}
      <input {...propiedadesInput} />
    </label>
  );
}
