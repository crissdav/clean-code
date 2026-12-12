import { Composition } from 'remotion';
import { linearTiming, TransitionSeries } from '@remotion/transitions';
import { fade } from '@remotion/transitions/fade';
import { slide } from '@remotion/transitions/slide';
import { wipe } from '@remotion/transitions/wipe';
import { Escena1 } from './Escena1';
import { Caso1, Caso2, Caso3, Encabezado } from './Escena3';
import { CUADROS_DE_LA_ESCENA6, Escena6 } from './Escena6';
import {
  CUADROS_DE_LAS_LECCIONES,
  CUADROS_DE_LAS_PREGUNTAS,
  CUADROS_DEL_AGRADECIMIENTO,
  Escena10,
} from './Escena10';
import { Personajes } from './Personajes';
import { CUADROS_DEL_VIDEO, VideoCompleto } from './VideoCompleto';
import { ALTO_VERTICAL, ANCHO_VERTICAL, calcularVertical, VideoVertical } from './VideoVertical';

const TRANSICION = linearTiming({ durationInFrames: 15 });

const Parte1 = () => (
  <TransitionSeries>
    <TransitionSeries.Sequence durationInFrames={480}>
      <Escena1 />
    </TransitionSeries.Sequence>
    <TransitionSeries.Transition
      presentation={wipe({ direction: 'from-left' })}
      timing={TRANSICION}
    />
    <TransitionSeries.Sequence durationInFrames={90}>
      <Encabezado />
    </TransitionSeries.Sequence>
    <TransitionSeries.Transition
      presentation={slide({ direction: 'from-bottom' })}
      timing={TRANSICION}
    />
    <TransitionSeries.Sequence durationInFrames={330}>
      <Caso1 />
    </TransitionSeries.Sequence>
    <TransitionSeries.Transition
      presentation={slide({ direction: 'from-right' })}
      timing={TRANSICION}
    />
    <TransitionSeries.Sequence durationInFrames={360}>
      <Caso2 />
    </TransitionSeries.Sequence>
    <TransitionSeries.Transition presentation={fade()} timing={TRANSICION} />
    <TransitionSeries.Sequence durationInFrames={420}>
      <Caso3 />
    </TransitionSeries.Sequence>
  </TransitionSeries>
);

export const Raiz = () => (
  <>
    <Composition
      id="VideoCompleto"
      component={VideoCompleto}
      durationInFrames={CUADROS_DEL_VIDEO}
      fps={30}
      width={1920}
      height={1080}
    />
    <Composition
      id="VideoVertical"
      component={VideoVertical}
      calculateMetadata={calcularVertical}
      defaultProps={{ narracion: {} }}
      durationInFrames={1800}
      fps={30}
      width={ANCHO_VERTICAL}
      height={ALTO_VERTICAL}
    />
    <Composition
      id="Escena6"
      component={Escena6}
      durationInFrames={CUADROS_DE_LA_ESCENA6}
      fps={30}
      width={1920}
      height={1080}
    />
    <Composition
      id="Escena10"
      component={Escena10}
      durationInFrames={
        CUADROS_DE_LAS_PREGUNTAS + CUADROS_DE_LAS_LECCIONES + CUADROS_DEL_AGRADECIMIENTO
      }
      fps={30}
      width={1920}
      height={1080}
    />
    <Composition
      id="Parte1"
      component={Parte1}
      durationInFrames={1620}
      fps={30}
      width={1920}
      height={1080}
    />
    <Composition
      id="Personajes"
      component={Personajes}
      durationInFrames={120}
      fps={30}
      width={1920}
      height={1080}
    />
  </>
);
