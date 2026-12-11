import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { Fondo } from './Fondo';
import { Grabacion } from './Grabacion';
import { buscarIntegrante, colorDe, type EscenaGrabada as Datos, type Integrante } from './guion';
import { EQUIPO } from './Persona';
import { COLOR, FUENTE } from './tema';

const CUADROS_VISIBLES = 180;

/** Aparece al inicio y se va sola: no tapa el clip más de lo necesario. */
function usarPresencia(inicio: number) {
  const cuadro = useCurrentFrame();
  const { fps } = useVideoConfig();
  const entrada = spring({ frame: cuadro - inicio, fps, config: { damping: 14 } });
  const salida = interpolate(cuadro, [CUADROS_VISIBLES, CUADROS_VISIBLES + 15], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  return Math.min(entrada, salida);
}

/** Nombre y área del integrante en la parte de abajo, como en un noticiero. */
export const Rotulo = ({ integrante, inicio = 8 }: { integrante: Integrante; inicio?: number }) => {
  const presencia = usarPresencia(inicio);
  const color = EQUIPO[colorDe(integrante.clave)]!.camiseta;
  return (
    <AbsoluteFill style={{ justifyContent: 'flex-end', padding: '0 0 70px 80px' }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'stretch',
          fontFamily: FUENTE,
          opacity: presencia,
          transform: `translateX(${(1 - presencia) * -120}px)`,
        }}
      >
        <div style={{ width: 14, background: color, borderRadius: '8px 0 0 8px' }} />
        <div
          style={{
            padding: '18px 34px',
            background: 'rgba(5,8,18,0.88)',
            borderRadius: '0 18px 18px 0',
          }}
        >
          <div style={{ fontSize: 46, fontWeight: 900, color: COLOR.blanco }}>
            {integrante.nombre}
          </div>
          <div style={{ fontSize: 30, fontWeight: 600, color }}>{integrante.area}</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** Título de la escena y texto sobreimpreso del guion, arriba. */
const Cabecera = ({
  numero,
  titulo,
  sobreimpreso,
}: {
  numero: number;
  titulo: string;
  sobreimpreso: string;
}) => {
  const presencia = usarPresencia(0);
  return (
    <AbsoluteFill style={{ alignItems: 'center', paddingTop: 46 }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 22,
          padding: '16px 34px',
          borderRadius: 22,
          background: 'rgba(5,8,18,0.88)',
          border: `2px solid ${COLOR.verdeVivo}`,
          fontFamily: FUENTE,
          opacity: presencia,
          transform: `translateY(${(1 - presencia) * -80}px)`,
        }}
      >
        <span style={{ fontSize: 30, fontWeight: 900, color: COLOR.verdeVivo }}>
          {numero} · {titulo}
        </span>
        <span style={{ fontSize: 34, fontWeight: 800, color: COLOR.blanco }}>{sobreimpreso}</span>
      </div>
    </AbsoluteFill>
  );
};

// Escena que graba un integrante (🎤): su clip a pantalla completa con su nombre y el texto
// sobreimpreso del guion.
export const EscenaGrabada = ({ escena }: { escena: Datos }) => {
  const integrante = buscarIntegrante(escena.integrante);
  return (
    <AbsoluteFill>
      <Fondo />
      <Grabacion
        clave={`clips/${escena.clip}`}
        integrante={integrante}
        queGrabar={escena.queGrabar}
        texto={escena.texto}
      />
      <Cabecera numero={escena.numero} titulo={escena.titulo} sobreimpreso={escena.sobreimpreso} />
      <Rotulo integrante={integrante} />
    </AbsoluteFill>
  );
};
