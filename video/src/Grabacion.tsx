import { AbsoluteFill, Html5Audio, OffthreadVideo, staticFile, useCurrentFrame } from 'remotion';
import { buscarMedio, colorDe, type Integrante, type Medio } from './guion';
import { EQUIPO, Persona } from './Persona';
import { Subtitulos } from './Subtitulos';
import { COLOR, FUENTE, MONO } from './tema';

const AUDIO = /\.(mp3|wav|m4a|aac|ogg)$/i;

/** El medio es solo voz (sin imagen): se muestra al integrante trabajando, con los subtítulos. */
export const esSoloVoz = (medio: Medio) => AUDIO.test(medio.archivo);

/** Reproduce la narración grabada de una escena, si ya existe en public/audios. */
export const Narracion = ({ clave }: { clave: string }) => {
  const medio = buscarMedio(clave);
  return medio ? <Html5Audio src={staticFile(medio.archivo)} /> : null;
};

interface PropiedadesGrabacion {
  clave: string;
  integrante: Integrante;
  queGrabar: string;
  texto: string;
}

// El clip que grabó un integrante. Si solo hay voz, lo muestra hablando con subtítulos. Mientras no
// exista, muestra qué falta grabar, quién lo graba, el texto que debe decir y dónde guardarlo.
export const Grabacion = ({ clave, integrante, queGrabar, texto }: PropiedadesGrabacion) => {
  const medio = buscarMedio(clave);
  if (medio && esSoloVoz(medio)) return <SoloVoz medio={medio} integrante={integrante} />;
  if (medio) {
    return (
      <AbsoluteFill style={{ background: '#000' }}>
        <OffthreadVideo src={staticFile(medio.archivo)} style={{ width: '100%', height: '100%' }} />
      </AbsoluteFill>
    );
  }
  return (
    <ClipPendiente clave={clave} integrante={integrante} queGrabar={queGrabar} texto={texto} />
  );
};

const SoloVoz = ({ medio, integrante }: { medio: Medio; integrante: Integrante }) => (
  <AbsoluteFill style={{ padding: '170px 120px 170px', flexDirection: 'row', gap: 80 }}>
    <Html5Audio src={staticFile(medio.archivo)} />
    <div style={{ display: 'flex', alignItems: 'center' }}>
      <Persona
        aspecto={EQUIPO[colorDe(integrante.clave)]!}
        estado="escribiendo"
        conLaptop
        tamano={380}
      />
    </div>
    <div style={{ flex: 1, position: 'relative' }}>
      <Subtitulos frases={medio.frases ?? []} grande />
    </div>
    {medio.sintetica && <MarcaDeVozGenerada />}
  </AbsoluteFill>
);

/** Aviso honesto: la voz es de Claude (IA), no la grabación del integrante. */
export const MarcaDeVozGenerada = () => (
  <AbsoluteFill style={{ justifyContent: 'flex-end', alignItems: 'flex-end', padding: 36 }}>
    <div
      style={{
        padding: '8px 18px',
        borderRadius: 14,
        background: 'rgba(5,8,18,0.8)',
        fontFamily: FUENTE,
        fontSize: 22,
        fontWeight: 700,
        color: COLOR.gris,
      }}
    >
      🔊 Narra Claude · voz IA
    </div>
  </AbsoluteFill>
);

const ClipPendiente = ({ clave, integrante, queGrabar, texto }: PropiedadesGrabacion) => {
  const cuadro = useCurrentFrame();
  const color = EQUIPO[colorDe(integrante.clave)]!.camiseta;
  return (
    <AbsoluteFill style={{ padding: '150px 120px 230px', flexDirection: 'row', gap: 70 }}>
      <div style={{ display: 'flex', alignItems: 'flex-end' }}>
        <Persona
          aspecto={EQUIPO[colorDe(integrante.clave)]!}
          estado="escribiendo"
          conLaptop
          tamano={300}
        />
      </div>
      <div
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          gap: 26,
          padding: '40px 48px',
          borderRadius: 30,
          border: `4px dashed ${color}`,
          background: 'rgba(13,19,36,0.75)',
          fontFamily: FUENTE,
          color: COLOR.blanco,
        }}
      >
        <div
          style={{
            fontSize: 30,
            fontWeight: 800,
            color,
            opacity: 0.6 + Math.sin(cuadro / 8) * 0.4,
          }}
        >
          🎤 Clip pendiente · lo graba {integrante.corto}
        </div>
        <div style={{ fontSize: 38, fontWeight: 700, lineHeight: 1.3 }}>{queGrabar}</div>
        <div style={{ fontSize: 30, lineHeight: 1.45, color: '#cbd5e1', fontStyle: 'italic' }}>
          “{texto}”
        </div>
        <div style={{ marginTop: 'auto', fontFamily: MONO, fontSize: 26, color: COLOR.gris }}>
          Guardar como video/public/{clave}.mp4 y ejecutar npm run medios
        </div>
      </div>
    </AbsoluteFill>
  );
};
