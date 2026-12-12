import { useContext } from 'react';
import {
  AbsoluteFill,
  Html5Audio,
  Img,
  OffthreadVideo,
  Series,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { Fondo } from './Fondo';
import { esSoloVoz, MarcaDeVozGenerada, Narracion } from './Grabacion';
import { buscarMedio, cuadrosDe, INTEGRANTES, URL_DEL_REPOSITORIO, type Integrante } from './guion';
import { EQUIPO, Persona } from './Persona';
import { Ritmo } from './Ritmo';
import { Subtitulos } from './Subtitulos';
import { CUADROS_SIN_ESTIRAR, NARRACION } from './textos';
import { COLOR, FUENTE, MONO } from './tema';

const SEGUNDOS_POR_LECCION = 6;
export const CUADROS_DE_LAS_PREGUNTAS = CUADROS_SIN_ESTIRAR.escena10;
// La despedida dura lo que la voz de Claude, y al menos 7 segundos.
export const CUADROS_DEL_AGRADECIMIENTO = Math.max(210, cuadrosDe('audios/escena10-cierre', 7));

export const LECCIONES = INTEGRANTES.map((integrante, indice) => ({
  integrante,
  indice,
  clave: `clips/escena10-${integrante.clave}`,
  cuadros: cuadrosDe(`clips/escena10-${integrante.clave}`, SEGUNDOS_POR_LECCION),
}));
export const CUADROS_DE_LAS_LECCIONES = LECCIONES.reduce(
  (total, leccion) => total + leccion.cuadros,
  0,
);

const FRASES = NARRACION.escena10;

const PREGUNTAS = [
  {
    desde: 90,
    pregunta: '¿Qué estándares?',
    respuesta: ['Guía de 35 reglas', 'basada en código limpio'],
    color: COLOR.azul,
  },
  {
    desde: 250,
    pregunta: '¿Cómo se verifican?',
    respuesta: ['ESLint · Prettier · TypeScript · jscpd', '111 pruebas en Docker y GitHub Actions'],
    color: COLOR.violeta,
  },
  {
    desde: 420,
    pregunta: '¿Qué mejoró?',
    respuesta: ['58 → 0 violaciones · 34 → 15 líneas', '13 → 2 líneas duplicadas'],
    color: COLOR.verdeVivo,
  },
];

function usarEntrada(desde: number, amortiguacion = 12) {
  const cuadro = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: cuadro - desde, fps, config: { damping: amortiguacion } });
}

const Preguntas = () => {
  const ritmo = useContext(Ritmo);
  return (
    <AbsoluteFill style={{ padding: '80px 120px 200px', justifyContent: 'center', gap: 34 }}>
      {PREGUNTAS.map((fila) => (
        <FilaDePregunta key={fila.pregunta} {...fila} desde={fila.desde * ritmo} />
      ))}
    </AbsoluteFill>
  );
};

const FilaDePregunta = ({
  desde,
  pregunta,
  respuesta,
  color,
}: {
  desde: number;
  pregunta: string;
  respuesta: string[];
  color: string;
}) => {
  const entrada = usarEntrada(desde - 20, 11);
  const respuestaVisible = usarEntrada(desde + 10, 13);
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 40, fontFamily: FUENTE }}>
      <div
        style={{
          width: 640,
          padding: '30px 36px',
          borderRadius: 26,
          background: `${color}22`,
          border: `4px solid ${color}`,
          fontSize: 50,
          fontWeight: 900,
          color,
          whiteSpace: 'nowrap',
          transform: `scale(${entrada}) rotate(${(1 - entrada) * -6}deg)`,
        }}
      >
        {pregunta}
      </div>
      <div
        style={{
          flex: 1,
          opacity: respuestaVisible,
          transform: `translateX(${(1 - respuestaVisible) * 80}px)`,
        }}
      >
        {respuesta.map((linea, posicion) => (
          <div
            key={linea}
            style={{
              fontSize: posicion === 0 ? 52 : 38,
              fontWeight: posicion === 0 ? 900 : 600,
              color: posicion === 0 ? COLOR.blanco : COLOR.gris,
            }}
          >
            {linea}
          </div>
        ))}
      </div>
    </div>
  );
};

const Mosaico = ({ activo }: { activo: number }) => (
  <AbsoluteFill
    style={{
      padding: '0 80px 120px',
      justifyContent: 'center',
      flexDirection: 'column',
      alignItems: 'center',
      gap: 46,
    }}
  >
    <div style={{ display: 'flex', gap: 26, alignItems: 'flex-end', height: 500 }}>
      {LECCIONES.map((leccion) => (
        <Cuadro key={leccion.clave} {...leccion} activo={leccion.indice === activo} />
      ))}
    </div>
    <Cita integrante={LECCIONES[activo]!.integrante} indice={activo} />
    {buscarMedio(LECCIONES[activo]!.clave)?.sintetica && <MarcaDeVozGenerada />}
  </AbsoluteFill>
);

const Cuadro = ({
  integrante,
  indice,
  clave,
  activo,
}: {
  integrante: Integrante;
  indice: number;
  clave: string;
  activo: boolean;
}) => {
  const enfoque = usarEntrada(0, 14);
  const escala = activo ? 0.75 + enfoque * 0.25 : 0.75;
  const color = EQUIPO[indice]!.camiseta;
  const clip = buscarMedio(clave);
  return (
    <div
      style={{
        width: activo ? 520 : 290,
        height: 480,
        borderRadius: 28,
        overflow: 'hidden',
        background: 'rgba(13,19,36,0.92)',
        border: `${activo ? 5 : 2}px solid ${activo ? color : COLOR.borde}`,
        boxShadow: activo ? `0 0 70px ${color}66` : 'none',
        opacity: activo ? 1 : 0.55,
        transform: `scale(${escala})`,
        transformOrigin: 'bottom center',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'flex-end',
        position: 'relative',
        fontFamily: FUENTE,
      }}
    >
      {activo && clip && esSoloVoz(clip) && <Html5Audio src={staticFile(clip.archivo)} />}
      {activo && clip && !esSoloVoz(clip) ? (
        <OffthreadVideo
          src={staticFile(clip.archivo)}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
          }}
        />
      ) : (
        <Persona
          aspecto={EQUIPO[indice]!}
          estado={activo ? 'feliz' : 'escribiendo'}
          tamano={activo ? 290 : 200}
        />
      )}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          padding: '12px 0',
          textAlign: 'center',
          background: 'rgba(5,8,18,0.8)',
          fontSize: 34,
          fontWeight: 900,
          color,
        }}
      >
        {integrante.corto}
      </div>
    </div>
  );
};

const Cita = ({ integrante, indice }: { integrante: Integrante; indice: number }) => {
  const entrada = usarEntrada(6, 13);
  return (
    <div
      style={{
        maxWidth: 1500,
        textAlign: 'center',
        fontFamily: FUENTE,
        fontSize: 54,
        fontWeight: 800,
        lineHeight: 1.25,
        color: COLOR.blanco,
        opacity: entrada,
        transform: `translateY(${(1 - entrada) * 40}px)`,
      }}
    >
      <span style={{ color: EQUIPO[indice]!.camiseta }}>“</span>
      {integrante.leccion}
      <span style={{ color: EQUIPO[indice]!.camiseta }}>”</span>
    </div>
  );
};

const Agradecimiento = () => {
  const titulo = usarEntrada(0, 9);
  const detalle = usarEntrada(25, 13);
  return (
    <AbsoluteFill
      style={{ justifyContent: 'center', alignItems: 'center', gap: 36, fontFamily: FUENTE }}
    >
      <div style={{ display: 'flex', gap: 40, opacity: detalle }}>
        <Img src={staticFile('logo-unas.png')} style={{ height: 170 }} />
        <Img src={staticFile('logo-informatica.png')} style={{ height: 170 }} />
      </div>
      <div
        style={{
          fontSize: 170,
          fontWeight: 900,
          color: COLOR.blanco,
          transform: `scale(${titulo})`,
        }}
      >
        ¡Gracias!
      </div>
      <div style={{ fontFamily: MONO, fontSize: 40, color: COLOR.verdeVivo, opacity: detalle }}>
        {URL_DEL_REPOSITORIO}
      </div>
      <div style={{ fontSize: 34, color: COLOR.gris, opacity: detalle }}>
        Código limpio y estándares de codificación · Diseño Detallado de Software · UNAS 2026-II
      </div>
    </AbsoluteFill>
  );
};

// Escena 10 · Cierre: las tres preguntas respondidas, la lección de cada integrante y el cierre.
export const Escena10 = () => {
  const ritmo = useContext(Ritmo);
  const cuadrosDeLasPreguntas = Math.round(CUADROS_DE_LAS_PREGUNTAS * ritmo);
  return (
    <AbsoluteFill>
      <Fondo />
      <Series>
        <Series.Sequence durationInFrames={cuadrosDeLasPreguntas}>
          <Narracion clave="audios/escena10" />
          <Preguntas />
          <Subtitulos frases={FRASES} />
        </Series.Sequence>
        {LECCIONES.map((leccion) => (
          <Series.Sequence key={leccion.clave} durationInFrames={leccion.cuadros}>
            <Ritmo.Provider value={1}>
              <Mosaico activo={leccion.indice} />
            </Ritmo.Provider>
          </Series.Sequence>
        ))}
        <Series.Sequence durationInFrames={CUADROS_DEL_AGRADECIMIENTO}>
          <Narracion clave="audios/escena10-cierre" />
          <Agradecimiento />
          <Ritmo.Provider value={1}>
            <Subtitulos frases={buscarMedio('audios/escena10-cierre')?.frases ?? []} />
          </Ritmo.Provider>
        </Series.Sequence>
      </Series>
    </AbsoluteFill>
  );
};
