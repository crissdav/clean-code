import { AbsoluteFill, Series } from 'remotion';
import { Rotulo } from './EscenaGrabada';
import { Fondo } from './Fondo';
import { Grabacion } from './Grabacion';
import { cuadrosDe, INTEGRANTES } from './guion';
import { COLOR, FUENTE } from './tema';

const SEGUNDOS_POR_INTEGRANTE = 9;

export const PARTES_DE_LA_ESCENA2 = INTEGRANTES.map((integrante) => ({
  integrante,
  clave: `clips/escena02-${integrante.clave}`,
  cuadros: cuadrosDe(`clips/escena02-${integrante.clave}`, SEGUNDOS_POR_INTEGRANTE),
}));

export const CUADROS_DE_LA_ESCENA2 = PARTES_DE_LA_ESCENA2.reduce(
  (total, parte) => total + parte.cuadros,
  0,
);

// Escena 2 · El equipo (🎤 los cinco): cada integrante se presenta con su clip.
export const Escena2 = () => (
  <AbsoluteFill>
    <Fondo />
    <Series>
      {PARTES_DE_LA_ESCENA2.map(({ integrante, clave, cuadros }) => (
        <Series.Sequence key={clave} durationInFrames={cuadros}>
          <Grabacion
            clave={clave}
            integrante={integrante}
            queGrabar="Tu cámara o tu pantalla abierta en la carpeta de tu área."
            texto={integrante.presentacion}
          />
          <Rotulo integrante={integrante} inicio={4} />
        </Series.Sequence>
      ))}
    </Series>
    <AbsoluteFill style={{ alignItems: 'center', paddingTop: 46 }}>
      <div
        style={{
          padding: '14px 32px',
          borderRadius: 22,
          background: 'rgba(5,8,18,0.88)',
          border: `2px solid ${COLOR.verdeVivo}`,
          fontFamily: FUENTE,
          fontSize: 34,
          fontWeight: 900,
          color: COLOR.verdeVivo,
        }}
      >
        2 · El equipo
      </div>
    </AbsoluteFill>
  </AbsoluteFill>
);
