import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  random,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { Fondo } from './Fondo';
import { EQUIPO, Persona, type Estado } from './Persona';
import { Subtitulos, type Frase } from './Subtitulos';
import { COLOR, FUENTE, MONO } from './tema';

const NOMBRES_DISTINTOS = ['fecVenc', 'fecha_venc', 'FV', 'fechaVencimiento', 'x1'];
const POSICIONES_X = [250, 605, 960, 1315, 1670];
const INICIO_CAOS = 150;
const INICIO_PORTADA = 250;

const FRASES: Frase[] = [
  {
    desde: 10,
    hasta: 150,
    texto:
      'Cuando cinco personas escriben un mismo sistema, cada una tiene su propia forma de nombrar, de ordenar y de comentar el código.',
  },
  {
    desde: 150,
    hasta: 250,
    texto: 'Con el tiempo, ese sistema se vuelve difícil de leer y de cambiar.',
  },
  {
    desde: 250,
    hasta: 370,
    texto:
      'En este video mostramos cómo nuestro equipo adoptó un estándar de codificación y cómo lo verificamos de forma automática,',
  },
  {
    desde: 370,
    hasta: 480,
    texto:
      'y qué mejoró al refactorizar código con malas prácticas, usando como caso FitSelva Gym, un gimnasio de Tingo María.',
  },
];

function estadoEnElCaos(indice: number, cuadro: number): Estado {
  if (cuadro < INICIO_CAOS + 20 + indice * 6) return 'escribiendo';
  return indice % 2 === 0 ? 'frustrado' : 'confundido';
}

const CincoPersonas = () => {
  const cuadro = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sacudida = cuadro > INICIO_CAOS + 25 ? Math.sin(cuadro * 2.3) * 7 : 0;
  const salida = interpolate(cuadro, [INICIO_PORTADA - 15, INICIO_PORTADA], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const titulo = spring({ frame: cuadro - 5, fps, config: { damping: 14 } });
  const caja = spring({ frame: cuadro - INICIO_CAOS - 10, fps, config: { damping: 9 } });
  return (
    <AbsoluteFill style={{ opacity: salida, transform: `translateX(${sacudida}px)` }}>
      <div
        style={{
          position: 'absolute',
          top: 70,
          width: '100%',
          textAlign: 'center',
          fontFamily: FUENTE,
          fontWeight: 900,
          fontSize: 84,
          color: COLOR.blanco,
          opacity: titulo,
          transform: `scale(${0.8 + titulo * 0.2})`,
        }}
      >
        5 personas · <span style={{ color: COLOR.verdeVivo }}>1 sistema</span>
      </div>
      {POSICIONES_X.map((x, indice) => {
        const aparece = spring({ frame: cuadro - indice * 7, fps, config: { damping: 13 } });
        const globo = spring({ frame: cuadro - 30 - indice * 14, fps, config: { damping: 10 } });
        const viaje = interpolate(cuadro, [INICIO_CAOS, INICIO_CAOS + 25], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: Easing.in(Easing.cubic),
        });
        const giro = (random(`g${indice}`) - 0.5) * 50;
        return (
          <div key={indice}>
            <div
              style={{
                position: 'absolute',
                left: x - 130,
                top: 440,
                transform: `scale(${aparece})`,
              }}
            >
              <Persona
                aspecto={EQUIPO[indice]}
                estado={estadoEnElCaos(indice, cuadro)}
                tamano={260}
                desfase={indice * 9}
                conLaptop={cuadro < INICIO_CAOS + 20}
              />
            </div>
            <div
              style={{
                position: 'absolute',
                left: x + (960 - x) * viaje,
                top: 330 + (380 - 330) * viaje,
                transform: `translate(-50%, -50%) scale(${globo * (1 - viaje * 0.4)}) rotate(${giro * viaje}deg)`,
                padding: '14px 24px',
                borderRadius: 16,
                background: COLOR.editor,
                border: `2px solid ${EQUIPO[indice].camiseta}`,
                fontFamily: MONO,
                fontSize: 38,
                fontWeight: 700,
                color: EQUIPO[indice].camiseta,
                whiteSpace: 'nowrap',
                opacity: 1 - viaje,
              }}
            >
              {NOMBRES_DISTINTOS[indice]}
            </div>
          </div>
        );
      })}
      <div
        style={{
          position: 'absolute',
          left: 960,
          top: 330,
          transform: `translate(-50%, -50%) scale(${caja}) rotate(${Math.sin(cuadro) * 2}deg)`,
          width: 820,
          padding: '24px 30px',
          borderRadius: 22,
          background: 'rgba(239,68,68,0.15)',
          border: `3px solid ${COLOR.rojoFuerte}`,
          fontFamily: MONO,
          fontSize: 30,
          lineHeight: 1.45,
          color: COLOR.rojo,
          boxShadow: `0 0 80px rgba(239,68,68,${0.3 + Math.sin(cuadro / 3) * 0.15})`,
        }}
      >
        <div
          style={{
            fontFamily: FUENTE,
            fontWeight: 900,
            fontSize: 34,
            color: COLOR.blanco,
            marginBottom: 10,
          }}
        >
          💥 sistema.ts
        </div>
        if (fecVenc &lt; FV) x1 = fecha_venc;
        <br />
        fechaVencimiento = calc(l, d, t); // ???
      </div>
    </AbsoluteFill>
  );
};

const Revelar = ({
  texto,
  desde,
  tamano,
  color = COLOR.blanco,
  peso = 900,
}: {
  texto: string;
  desde: number;
  tamano: number;
  color?: string;
  peso?: number;
}) => {
  const cuadro = useCurrentFrame();
  const avance = interpolate(cuadro - desde, [0, 20], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.back(1.4)),
  });
  return (
    <div style={{ overflow: 'hidden', lineHeight: 1.05, paddingBottom: 10 }}>
      <div
        style={{
          fontFamily: FUENTE,
          fontSize: tamano,
          fontWeight: peso,
          color,
          letterSpacing: -2,
          transform: `translateY(${(1 - avance) * 110}%)`,
        }}
      >
        {texto}
      </div>
    </div>
  );
};

const Portada = () => {
  const cuadro = useCurrentFrame() - INICIO_PORTADA;
  const { fps } = useVideoConfig();
  if (cuadro < 0) return null;
  const logos = spring({ frame: cuadro, fps, config: { damping: 12 } });
  const linea = interpolate(cuadro, [10, 40], [0, 600], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });
  const caso = spring({ frame: cuadro - 120, fps, config: { damping: 10 } });
  return (
    <AbsoluteFill style={{ padding: '80px 130px' }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 28,
          opacity: logos,
          transform: `translateY(${(1 - logos) * -40}px)`,
        }}
      >
        <Img src={staticFile('logo-unas.png')} style={{ height: 120 }} />
        <Img src={staticFile('logo-informatica.png')} style={{ height: 120 }} />
        <div
          style={{
            fontFamily: FUENTE,
            color: COLOR.gris,
            fontSize: 32,
            lineHeight: 1.35,
            marginLeft: 12,
          }}
        >
          Universidad Nacional Agraria de la Selva
          <br />
          Diseño Detallado de Software · 2026-II
        </div>
      </div>
      <div
        style={{
          height: 6,
          width: linea,
          background: `linear-gradient(90deg, ${COLOR.verdeVivo}, ${COLOR.cian})`,
          borderRadius: 3,
          margin: '44px 0 26px',
        }}
      />
      <Revelar texto="Código limpio" desde={15} tamano={160} />
      <Revelar
        texto="y estándares de codificación"
        desde={25}
        tamano={96}
        color={COLOR.verdeVivo}
        peso={800}
      />
      <div style={{ display: 'flex', gap: 16, marginTop: 40, flexWrap: 'wrap', width: 1200 }}>
        {['Leandro', 'Lourdes', 'Juan', 'Nicole', 'Nicol'].map((nombre, indice) => {
          const entrada = spring({ frame: cuadro - 50 - indice * 6, fps, config: { damping: 12 } });
          return (
            <div
              key={nombre}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                padding: '12px 26px 12px 14px',
                borderRadius: 999,
                background: 'rgba(255,255,255,0.08)',
                border: `2px solid ${EQUIPO[indice].camiseta}`,
                fontFamily: FUENTE,
                fontWeight: 800,
                fontSize: 34,
                color: COLOR.blanco,
                transform: `scale(${entrada})`,
              }}
            >
              <span
                style={{
                  width: 22,
                  height: 22,
                  borderRadius: 11,
                  background: EQUIPO[indice].camiseta,
                }}
              />
              {nombre}
            </div>
          );
        })}
      </div>
      <div
        style={{
          position: 'absolute',
          right: 90,
          top: 50,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 10,
        }}
      >
        <div
          style={{
            padding: '22px 34px',
            borderRadius: 24,
            background: `linear-gradient(135deg, ${COLOR.verde}, #15803d)`,
            fontFamily: FUENTE,
            color: COLOR.blanco,
            textAlign: 'center',
            transform: `scale(${caso}) rotate(${(1 - caso) * -12}deg)`,
            boxShadow: '0 25px 70px rgba(34,197,94,0.45)',
          }}
        >
          <div style={{ fontSize: 24, opacity: 0.85 }}>Caso de negocio</div>
          <div style={{ fontSize: 50, fontWeight: 900 }}>🏋️ FitSelva Gym</div>
          <div style={{ fontSize: 26, opacity: 0.9 }}>Tingo María</div>
        </div>
        <div style={{ display: 'flex', transform: `scale(${caso})` }}>
          <Persona aspecto={EQUIPO[0]} estado="feliz" tamano={150} />
          <Persona aspecto={EQUIPO[3]} estado="feliz" tamano={150} desfase={7} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const Escena1 = () => {
  const cuadro = useCurrentFrame();
  const enCaos = cuadro > INICIO_CAOS + 20 && cuadro < INICIO_PORTADA;
  return (
    <AbsoluteFill>
      <Fondo tinte={enCaos ? 'alerta' : 'normal'} />
      <CincoPersonas />
      <Portada />
      <Subtitulos frases={FRASES} />
    </AbsoluteFill>
  );
};
