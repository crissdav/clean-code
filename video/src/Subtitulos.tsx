import { useContext } from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { Ritmo } from './Ritmo';
import { COLOR, FUENTE } from './tema';
import type { Frase } from './textos';

export type { Frase };

// Subtítulos de la voz de IA: las palabras se encienden a medida que se dicen. Con grande, el
// texto va en grande y sin caja, para las escenas que solo tienen voz (sin video).
export const Subtitulos = ({ frases, grande = false }: { frases: Frase[]; grande?: boolean }) => {
  const ritmo = useContext(Ritmo);
  const cuadro = useCurrentFrame() / ritmo;
  const actual = frases.find((frase) => cuadro >= frase.desde && cuadro < frase.hasta);
  if (!actual) return null;
  const palabras = actual.texto.split(' ');
  const duracion = actual.hasta - actual.desde;
  const progreso = interpolate(cuadro - actual.desde, [0, duracion * 0.75], [0, palabras.length], {
    extrapolateRight: 'clamp',
  });
  const opacidad = interpolate(cuadro - actual.desde, [0, 6, duracion - 6, duracion], [0, 1, 1, 0]);
  const subida = interpolate(cuadro - actual.desde, [0, 8], [20, 0], { extrapolateRight: 'clamp' });
  return (
    <AbsoluteFill
      style={
        grande
          ? { justifyContent: 'center' }
          : { justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 46 }
      }
    >
      <div
        style={{
          maxWidth: 1600,
          padding: grande ? 0 : '20px 38px',
          borderRadius: 20,
          background: grande ? 'none' : 'rgba(5,8,18,0.78)',
          border: grande ? 'none' : `1px solid ${COLOR.borde}`,
          fontFamily: FUENTE,
          fontSize: grande ? 54 : 42,
          fontWeight: grande ? 700 : 600,
          lineHeight: 1.3,
          textAlign: grande ? 'left' : 'center',
          opacity: opacidad,
          transform: `translateY(${subida}px)`,
        }}
      >
        {palabras.map((palabra, posicion) => (
          <span
            key={posicion}
            style={{ color: posicion < progreso ? COLOR.blanco : 'rgba(255,255,255,0.3)' }}
          >
            {palabra}{' '}
          </span>
        ))}
      </div>
    </AbsoluteFill>
  );
};
