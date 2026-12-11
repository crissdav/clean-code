import type { ReactNode } from 'react';
import { AbsoluteFill } from 'remotion';
import { linearTiming, TransitionSeries, type TransitionPresentation } from '@remotion/transitions';
import { fade } from '@remotion/transitions/fade';
import { slide } from '@remotion/transitions/slide';
import { wipe } from '@remotion/transitions/wipe';
import { Escena1 } from './Escena1';
import { CUADROS_DE_LA_ESCENA2, Escena2 } from './Escena2';
import { Caso1, Caso2, Caso3, Encabezado } from './Escena3';
import { CUADROS_DE_LA_ESCENA6, Escena6 } from './Escena6';
import {
  CUADROS_DE_LAS_LECCIONES,
  CUADROS_DE_LAS_PREGUNTAS,
  CUADROS_DEL_AGRADECIMIENTO,
  Escena10,
} from './Escena10';
import { EscenaGrabada } from './EscenaGrabada';
import { Narracion } from './Grabacion';
import {
  CLIP_DE_LA_ESCENA6,
  CUADROS_DE_TRANSICION,
  cuadrosDe,
  cuadrosNarrados,
  ESCENAS_GRABADAS,
  type EscenaGrabada as DatosGrabados,
} from './guion';
import { Ritmo } from './Ritmo';

const CUADROS_DE_LA_ESCENA1 = 480;
const PARTES_DE_LA_ESCENA3 = [
  { cuadros: 90, Contenido: Encabezado },
  { cuadros: 330, Contenido: Caso1 },
  { cuadros: 360, Contenido: Caso2 },
  { cuadros: 420, Contenido: Caso3 },
];
const TRANSICION = linearTiming({ durationInFrames: CUADROS_DE_TRANSICION });
const PRESENTACIONES: TransitionPresentation<Record<string, unknown>>[] = [
  wipe({ direction: 'from-left' }) as TransitionPresentation<Record<string, unknown>>,
  slide({ direction: 'from-right' }) as TransitionPresentation<Record<string, unknown>>,
  fade() as TransitionPresentation<Record<string, unknown>>,
  slide({ direction: 'from-bottom' }) as TransitionPresentation<Record<string, unknown>>,
];

interface Bloque {
  nombre: string;
  cuadros: number;
  contenido: ReactNode;
}

/** Una animación con voz narrada: dura lo que la narración y estira sus subtítulos a su ritmo. */
function bloqueNarrado(
  nombre: string,
  audio: string,
  cuadrosBase: number,
  contenido: ReactNode,
): Bloque {
  const cuadros = cuadrosNarrados(audio, cuadrosBase);
  return {
    nombre,
    cuadros,
    contenido: (
      <Ritmo.Provider value={cuadros / cuadrosBase}>
        <Narracion clave={audio} />
        {contenido}
      </Ritmo.Provider>
    ),
  };
}

function bloqueGrabado(escena: DatosGrabados): Bloque {
  return {
    nombre: `Escena ${escena.numero} · ${escena.titulo}`,
    cuadros: cuadrosDe(`clips/${escena.clip}`, escena.segundosDelGuion),
    contenido: <EscenaGrabada escena={escena} />,
  };
}

function bloqueDeLaEscena3(): Bloque {
  const base = PARTES_DE_LA_ESCENA3.reduce((suma, parte) => suma + parte.cuadros, 0);
  const transiciones = CUADROS_DE_TRANSICION * (PARTES_DE_LA_ESCENA3.length - 1);
  const cuadros = cuadrosNarrados('audios/escena03', base - transiciones);
  const ritmo = (cuadros + transiciones) / base;
  const partes = PARTES_DE_LA_ESCENA3.map((parte) => ({
    ...parte,
    cuadros: Math.round(parte.cuadros * ritmo),
  }));
  return {
    nombre: 'Escena 3 · El problema',
    cuadros: partes.reduce((suma, parte) => suma + parte.cuadros, 0) - transiciones,
    contenido: (
      <Ritmo.Provider value={ritmo}>
        <Narracion clave="audios/escena03" />
        <TransitionSeries>
          {partes.flatMap(({ cuadros: duracion, Contenido }, indice) => [
            indice > 0 && (
              <TransitionSeries.Transition
                key={`transicion${indice}`}
                presentation={PRESENTACIONES[indice % PRESENTACIONES.length]!}
                timing={TRANSICION}
              />
            ),
            <TransitionSeries.Sequence key={`parte${indice}`} durationInFrames={duracion}>
              <Contenido />
            </TransitionSeries.Sequence>,
          ])}
        </TransitionSeries>
      </Ritmo.Provider>
    ),
  };
}

function bloqueDeLaEscena10(): Bloque {
  const preguntas = cuadrosNarrados('audios/escena10', CUADROS_DE_LAS_PREGUNTAS);
  return {
    nombre: 'Escena 10 · Cierre',
    cuadros: preguntas + CUADROS_DE_LAS_LECCIONES + CUADROS_DEL_AGRADECIMIENTO,
    contenido: (
      <Ritmo.Provider value={preguntas / CUADROS_DE_LAS_PREGUNTAS}>
        <Escena10 />
      </Ritmo.Provider>
    ),
  };
}

const grabada = (numero: number) =>
  bloqueGrabado(ESCENAS_GRABADAS.find((escena) => escena.numero === numero)!);

// Las 10 escenas del guion en orden. La escena 10 trae su narración dentro, solo en las preguntas.
export const BLOQUES: Bloque[] = [
  bloqueNarrado('Escena 1 · Portada', 'audios/escena01', CUADROS_DE_LA_ESCENA1, <Escena1 />),
  { nombre: 'Escena 2 · El equipo', cuadros: CUADROS_DE_LA_ESCENA2, contenido: <Escena2 /> },
  bloqueDeLaEscena3(),
  grabada(4),
  grabada(5),
  bloqueNarrado(
    'Escena 6 · Refactorizar sin romper',
    'audios/escena06',
    CUADROS_DE_LA_ESCENA6,
    <Escena6 />,
  ),
  bloqueGrabado(CLIP_DE_LA_ESCENA6),
  grabada(7),
  grabada(8),
  grabada(9),
  bloqueDeLaEscena10(),
];

export const CUADROS_DEL_VIDEO =
  BLOQUES.reduce((suma, bloque) => suma + bloque.cuadros, 0) -
  CUADROS_DE_TRANSICION * (BLOQUES.length - 1);

export const VideoCompleto = () => (
  <AbsoluteFill style={{ background: '#000' }}>
    <TransitionSeries>
      {BLOQUES.flatMap((bloque, indice) => [
        indice > 0 && (
          <TransitionSeries.Transition
            key={`transicion${indice}`}
            presentation={PRESENTACIONES[indice % PRESENTACIONES.length]!}
            timing={TRANSICION}
          />
        ),
        <TransitionSeries.Sequence key={bloque.nombre} durationInFrames={bloque.cuadros}>
          {bloque.contenido}
        </TransitionSeries.Sequence>,
      ])}
    </TransitionSeries>
  </AbsoluteFill>
);
