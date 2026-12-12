// Video vertical (1080 × 1920) de un minuto para Reels, TikTok o Shorts: el mismo trabajo en siete
// escenas, con cada objeto animado y la narración de Claude de generarVozVertical.mjs. La duración
// de cada escena sale de public/vertical/narracion.json, que se lee antes de renderizar.
import { linearTiming, TransitionSeries } from '@remotion/transitions';
import { fade } from '@remotion/transitions/fade';
import { slide } from '@remotion/transitions/slide';
import type { ReactNode } from 'react';
import {
  AbsoluteFill,
  Html5Audio,
  Img,
  interpolate,
  random,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
  type CalculateMetadataFunction,
} from 'remotion';
import { EQUIPO, Persona } from './Persona';
import { COLOR, FUENTE, MONO } from './tema';
import type { Frase } from './textos';
import { ESCENAS_VERTICALES } from './textosVertical';

export const ANCHO_VERTICAL = 1080;
export const ALTO_VERTICAL = 1920;
const CUADROS_DE_TRANSICION = 10;
const CUADROS_DE_RESPIRO = 6; // pausa corta entre escenas, para que la voz siga fluida
const CUADROS_POR_DEFECTO = 240; // si aún no se generó la narración

interface NarracionDeEscena {
  cuadros: number;
  frases: Frase[];
}

export interface PropiedadesVertical {
  [clave: string]: unknown;
  narracion: Record<string, NarracionDeEscena>;
}

const cuadrosDeEscena = (narracion: PropiedadesVertical['narracion'], clave: string) =>
  (narracion[clave]?.cuadros ?? CUADROS_POR_DEFECTO) + CUADROS_DE_TRANSICION + CUADROS_DE_RESPIRO;

export const calcularVertical: CalculateMetadataFunction<PropiedadesVertical> = async () => {
  const respuesta = await fetch(staticFile('vertical/narracion.json'));
  const narracion = respuesta.ok
    ? ((await respuesta.json()) as PropiedadesVertical['narracion'])
    : {};
  const total = ESCENAS_VERTICALES.reduce(
    (suma, escena) => suma + cuadrosDeEscena(narracion, escena.clave),
    0,
  );
  const transiciones = (ESCENAS_VERTICALES.length - 1) * CUADROS_DE_TRANSICION;
  return { durationInFrames: total - transiciones, props: { narracion } };
};

// --- Animaciones comunes ---------------------------------------------------------------------

/** Rebote de 0 a 1 que empieza en el cuadro "desde". */
function useRebote(desde: number, rigidez = 140) {
  const cuadro = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: cuadro - desde, fps, config: { damping: 13, stiffness: rigidez } });
}

/** Número que sube (o baja) de "inicio" a "fin" entre dos cuadros. */
function useConteo(inicio: number, fin: number, desde: number, hasta: number) {
  const cuadro = useCurrentFrame();
  return Math.round(
    interpolate(cuadro, [desde, hasta], [inicio, fin], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }),
  );
}

/** Aparece subiendo y creciendo, con un retraso. */
const Entra = ({
  desde,
  children,
  desde_x = 0,
}: {
  desde: number;
  children: ReactNode;
  desde_x?: number;
}) => {
  const avance = useRebote(desde);
  return (
    <div
      style={{
        opacity: Math.min(1, avance * 1.4),
        transform: `translate(${(1 - avance) * desde_x}px, ${(1 - avance) * 60}px) scale(${0.7 + avance * 0.3})`,
      }}
    >
      {children}
    </div>
  );
};

const PARTICULAS = Array.from({ length: 30 }, (_, indice) => ({
  x: random(`vx${indice}`) * ANCHO_VERTICAL,
  y: random(`vy${indice}`) * ALTO_VERTICAL,
  tamano: 4 + random(`vt${indice}`) * 7,
  velocidad: 0.4 + random(`vv${indice}`) * 0.9,
  color: [COLOR.verde, COLOR.cian, COLOR.violeta][indice % 3],
}));

const FondoVertical = () => {
  const cuadro = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: COLOR.fondo }}>
      {PARTICULAS.map((particula, indice) => (
        <div
          key={indice}
          style={{
            position: 'absolute',
            left: particula.x,
            top: ((particula.y - cuadro * particula.velocidad * 2 + 2100) % 2100) - 90,
            width: particula.tamano,
            height: particula.tamano,
            borderRadius: '50%',
            background: particula.color,
            opacity: 0.4,
          }}
        />
      ))}
    </AbsoluteFill>
  );
};

/** Subtítulos grandes y centrados, por encima de la zona que tapan los botones de las apps. */
const SubtitulosVerticales = ({ frases }: { frases: Frase[] }) => {
  const cuadro = useCurrentFrame();
  const actual = frases.find((frase) => cuadro >= frase.desde && cuadro < frase.hasta);
  if (!actual) return null;
  const palabras = actual.texto.split(' ');
  const duracion = actual.hasta - actual.desde;
  const encendidas = interpolate(
    cuadro - actual.desde,
    [0, duracion * 0.85],
    [0, palabras.length],
    {
      extrapolateRight: 'clamp',
    },
  );
  const entrada = interpolate(cuadro - actual.desde, [0, 6], [0, 1], { extrapolateRight: 'clamp' });
  return (
    <div
      style={{
        position: 'absolute',
        left: 70,
        right: 70,
        top: 1420,
        padding: '26px 34px',
        borderRadius: 26,
        background: COLOR.editor,
        border: `2px solid ${COLOR.fondo2}`,
        fontFamily: FUENTE,
        fontSize: 50,
        fontWeight: 800,
        lineHeight: 1.25,
        textAlign: 'center',
        opacity: entrada,
        transform: `translateY(${(1 - entrada) * 20}px)`,
      }}
    >
      {palabras.map((palabra, posicion) => (
        <span key={posicion} style={{ color: posicion < encendidas ? COLOR.blanco : '#4b5675' }}>
          {palabra}{' '}
        </span>
      ))}
    </div>
  );
};

const Titulo = ({ desde = 0, children }: { desde?: number; children: ReactNode }) => (
  <Entra desde={desde}>
    <div
      style={{
        fontFamily: FUENTE,
        fontSize: 92,
        fontWeight: 900,
        color: COLOR.blanco,
        textAlign: 'center',
        lineHeight: 1.05,
      }}
    >
      {children}
    </div>
  </Entra>
);

const Chip = ({
  color,
  children,
  grande = false,
}: {
  color: string;
  children: ReactNode;
  grande?: boolean;
}) => (
  <div
    style={{
      display: 'inline-block',
      padding: grande ? '18px 34px' : '12px 26px',
      borderRadius: 999,
      border: `3px solid ${color}`,
      color,
      background: COLOR.editor,
      fontFamily: MONO,
      fontWeight: 700,
      fontSize: grande ? 46 : 38,
    }}
  >
    {children}
  </div>
);

const Escenario = ({ children }: { children: ReactNode }) => (
  <AbsoluteFill
    style={{ alignItems: 'center', paddingTop: 230, paddingLeft: 70, paddingRight: 70, gap: 46 }}
  >
    {children}
  </AbsoluteFill>
);

// Inicio de la segunda oración de una escena, para que lo que se dice aparezca al decirlo.
const inicioDe = (frases: Frase[], indice: number) => frases[indice]?.desde ?? 0;

// --- Escenas ---------------------------------------------------------------------------------

const Gancho = () => {
  const cuadro = useCurrentFrame();
  const subrayado = interpolate(cuadro, [40, 70], [0, 100], { extrapolateRight: 'clamp' });
  return (
    <Escenario>
      <div style={{ display: 'flex', gap: 40, marginTop: 60 }}>
        {['logo-unas.png', 'logo-informatica.png'].map((logo, indice) => (
          <Entra key={logo} desde={indice * 6}>
            <Img src={staticFile(logo)} style={{ height: 200 }} />
          </Entra>
        ))}
      </div>
      <div style={{ marginTop: 80 }}>
        <Titulo desde={14}>Código</Titulo>
        <Titulo desde={24}>
          <span style={{ color: COLOR.verde }}>limpio</span>
        </Titulo>
        <div
          style={{
            height: 14,
            width: `${subrayado}%`,
            margin: '18px auto 0',
            borderRadius: 7,
            background: COLOR.verde,
          }}
        />
      </div>
      <Entra desde={60}>
        <Chip color={COLOR.ambar}>Tema 3 · UNAS</Chip>
      </Entra>
      <Entra desde={90}>
        <Chip color={COLOR.cian}>🔊 Narra Claude · voz IA</Chip>
      </Entra>
    </Escenario>
  );
};

const NOMBRES_DE_LA_FECHA = ['fecVenc', 'fecha_venc', 'FV', 'fechaVencimiento', 'x1'];
const VIOLACIONES_POR_CASO = [
  { caso: 'Caso 1 · nombres', cantidad: 18 },
  { caso: 'Caso 2 · duplicación', cantidad: 16 },
  { caso: 'Caso 3 · función larga', cantidad: 24 },
];
const MAXIMO_DE_VIOLACIONES = 24;

const Problema = ({ frases }: { frases: Frase[] }) => {
  const cuadro = useCurrentFrame();
  const segunda = inicioDe(frases, 1);
  const total = useConteo(0, 58, segunda + 10, segunda + 60);
  const salida = interpolate(cuadro, [segunda - 10, segunda + 5], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  return (
    <Escenario>
      <Titulo>
        5 personas,
        <br />
        <span style={{ color: COLOR.rojo }}>1 fecha</span>
      </Titulo>
      {cuadro < segunda + 5 ? (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 18,
            opacity: salida,
            width: '100%',
          }}
        >
          {NOMBRES_DE_LA_FECHA.map((nombre, indice) => (
            <Entra key={nombre} desde={15 + indice * 12} desde_x={indice % 2 === 0 ? -300 : 300}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 30 }}>
                <div style={{ width: 150, height: 160, overflow: 'hidden' }}>
                  <Persona
                    aspecto={EQUIPO[indice]!}
                    estado="confundido"
                    tamano={150}
                    desfase={indice * 9}
                  />
                </div>
                <Chip color={EQUIPO[indice]!.camiseta}>{nombre}</Chip>
              </div>
            </Entra>
          ))}
        </div>
      ) : (
        <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 34 }}>
          <Entra desde={segunda + 5}>
            <div style={{ textAlign: 'center', fontFamily: FUENTE, color: COLOR.rojo }}>
              <div style={{ fontSize: 230, fontWeight: 900, lineHeight: 1 }}>{total}</div>
              <div style={{ fontSize: 50, fontWeight: 700 }}>violaciones de las reglas</div>
            </div>
          </Entra>
          {VIOLACIONES_POR_CASO.map((fila, indice) => (
            <Barra
              key={fila.caso}
              etiqueta={fila.caso}
              valor={fila.cantidad}
              maximo={MAXIMO_DE_VIOLACIONES}
              color={COLOR.rojo}
              desde={segunda + 20 + indice * 12}
            />
          ))}
        </div>
      )}
    </Escenario>
  );
};

/** Barra horizontal que crece hasta su valor, con la cifra contando al lado. */
const Barra = ({
  etiqueta,
  valor,
  maximo,
  color,
  desde,
}: {
  etiqueta: string;
  valor: number;
  maximo: number;
  color: string;
  desde: number;
}) => {
  const avance = useRebote(desde, 90);
  return (
    <div style={{ fontFamily: FUENTE }}>
      <div style={{ color: COLOR.gris, fontSize: 36, fontWeight: 600, marginBottom: 8 }}>
        {etiqueta}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
        <div
          style={{
            height: 52,
            width: `${(valor / maximo) * 78 * avance}%`,
            borderRadius: 14,
            background: color,
          }}
        />
        <div style={{ color, fontSize: 48, fontWeight: 900 }}>
          {Math.round(valor * Math.min(1, avance))}
        </div>
      </div>
    </div>
  );
};

const HERRAMIENTAS = [
  { nombre: 'ESLint', color: COLOR.violeta },
  { nombre: 'Prettier', color: COLOR.rojo },
  { nombre: 'TypeScript', color: COLOR.azul },
  { nombre: 'jscpd', color: COLOR.ambar },
];

const Guia = ({ frases }: { frases: Frase[] }) => {
  const cuadro = useCurrentFrame();
  const segunda = inicioDe(frases, 1);
  const reglas = useConteo(0, 35, 10, 55);
  const circulo = 2 * Math.PI * 190;
  const verde = interpolate(cuadro, [segunda, segunda + 40], [0, 22 / 35], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const ambar = interpolate(cuadro, [segunda + 30, segunda + 60], [0, 13 / 35], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  return (
    <Escenario>
      <Titulo>
        Una guía de
        <br />
        <span style={{ color: COLOR.verde }}>{reglas} reglas</span>
      </Titulo>
      <Entra desde={20}>
        <svg width={460} height={460} viewBox="0 0 460 460">
          <circle cx={230} cy={230} r={190} fill="none" stroke={COLOR.fondo2} strokeWidth={56} />
          <circle
            cx={230}
            cy={230}
            r={190}
            fill="none"
            stroke={COLOR.verde}
            strokeWidth={56}
            strokeDasharray={`${verde * circulo} ${circulo}`}
            transform="rotate(-90 230 230)"
          />
          <circle
            cx={230}
            cy={230}
            r={190}
            fill="none"
            stroke={COLOR.ambar}
            strokeWidth={56}
            strokeDasharray={`${ambar * circulo} ${circulo}`}
            strokeDashoffset={-verde * circulo}
            transform="rotate(-90 230 230)"
          />
          <text
            x={230}
            y={250}
            textAnchor="middle"
            fill={COLOR.blanco}
            fontFamily={FUENTE}
            fontSize={110}
            fontWeight={900}
          >
            {Math.round(verde * 35)}
          </text>
          <text
            x={230}
            y={310}
            textAnchor="middle"
            fill={COLOR.gris}
            fontFamily={FUENTE}
            fontSize={34}
            fontWeight={600}
          >
            automáticas
          </text>
        </svg>
      </Entra>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 22 }}>
        {HERRAMIENTAS.map((herramienta, indice) => (
          <Entra key={herramienta.nombre} desde={segunda + 25 + indice * 9}>
            <Chip color={herramienta.color} grande>
              {herramienta.nombre}
            </Chip>
          </Entra>
        ))}
      </div>
      <Entra desde={segunda + 65}>
        <div style={{ fontFamily: FUENTE, fontSize: 38, color: COLOR.ambar, fontWeight: 700 }}>
          + 13 con lista de revisión
        </div>
      </Entra>
    </Escenario>
  );
};

const CODIGO_ANTES = [
  'function calc(l, d, t) {',
  '  var x = 0;',
  '  if (t == 1) x = x - x * d;',
  '  var r = x * 1.18;',
];
const CODIGO_DESPUES = [
  'const TASA_IGV = 0.18;',
  'function calcularTotalConIgv(',
  '  lineas, descuento, tipo,',
  ') { … }',
];
const METRICAS = [
  { etiqueta: 'Violaciones', antes: 58, despues: 0 },
  { etiqueta: 'Función más larga (líneas)', antes: 34, despues: 15 },
  { etiqueta: 'Líneas repetidas', antes: 18, despues: 5 },
];

const Refactorizacion = ({ frases }: { frases: Frase[] }) => {
  const cuadro = useCurrentFrame();
  const segunda = inicioDe(frases, 1);
  const giro = interpolate(cuadro, [70, 90], [0, 180], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const despues = giro > 90;
  const color = despues ? COLOR.verde : COLOR.rojo;
  return (
    <Escenario>
      <Titulo>
        Antes <span style={{ color: COLOR.gris }}>→</span>{' '}
        <span style={{ color: COLOR.verde }}>después</span>
      </Titulo>
      <Entra desde={10}>
        <div
          style={{
            width: 900,
            padding: '30px 36px',
            borderRadius: 26,
            border: `4px solid ${color}`,
            background: COLOR.editor,
            transform: `rotateY(${despues ? giro - 180 : giro}deg)`,
          }}
        >
          <div
            style={{ fontFamily: FUENTE, fontWeight: 800, fontSize: 36, color, marginBottom: 14 }}
          >
            {despues ? '✓ despues.ts' : '✗ antes.ts'}
          </div>
          {(despues ? CODIGO_DESPUES : CODIGO_ANTES).map((linea) => (
            <div
              key={linea}
              style={{ fontFamily: MONO, fontSize: 34, color: COLOR.blanco, whiteSpace: 'pre' }}
            >
              {linea}
            </div>
          ))}
        </div>
      </Entra>
      <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 26 }}>
        {METRICAS.map((metrica, indice) => (
          <Metrica key={metrica.etiqueta} {...metrica} desde={segunda + indice * 22} />
        ))}
      </div>
    </Escenario>
  );
};

/** Barra que se encoge del valor de antes al de después. */
const Metrica = ({
  etiqueta,
  antes,
  despues,
  desde,
}: {
  etiqueta: string;
  antes: number;
  despues: number;
  desde: number;
}) => {
  const aparece = useRebote(desde - 15);
  const valor = useConteo(antes, despues, desde, desde + 35);
  const ancho = (valor / antes) * 70;
  return (
    <div style={{ fontFamily: FUENTE, opacity: Math.min(1, aparece * 1.4) }}>
      <div style={{ color: COLOR.gris, fontSize: 34, fontWeight: 600, marginBottom: 6 }}>
        {etiqueta}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
        <div
          style={{
            height: 46,
            width: `${Math.max(ancho, 1.5) * aparece}%`,
            borderRadius: 12,
            background: valor === despues ? COLOR.verde : COLOR.rojo,
          }}
        />
        <div style={{ color: COLOR.blanco, fontSize: 46, fontWeight: 900 }}>
          {antes} → <span style={{ color: COLOR.verde }}>{valor}</span>
        </div>
      </div>
    </div>
  );
};

const CAPAS = [
  { nombre: 'Presentación', tecnologia: 'React', color: COLOR.azul },
  { nombre: 'API', tecnologia: 'Express', color: COLOR.ambar },
  { nombre: 'Negocio', tecnologia: 'reglas', color: COLOR.verde },
  { nombre: 'Datos', tecnologia: 'SQLite', color: COLOR.violeta },
];
const PRUEBAS = 111;
const PRUEBAS_POR_FILA = 15;

const Aplicacion = ({ frases }: { frases: Frase[] }) => {
  const cuadro = useCurrentFrame();
  const segunda = inicioDe(frases, 1);
  const verdes = useConteo(0, PRUEBAS, segunda + 10, segunda + 75);
  return (
    <Escenario>
      <Titulo>
        <span style={{ color: COLOR.verde }}>FitSelva</span> Gym
      </Titulo>
      <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 14 }}>
        {CAPAS.map((capa, indice) => (
          <Entra key={capa.nombre} desde={15 + indice * 12} desde_x={indice % 2 === 0 ? -400 : 400}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                padding: '24px 34px',
                borderRadius: 22,
                background: COLOR.editor,
                borderLeft: `14px solid ${capa.color}`,
                fontFamily: FUENTE,
                fontSize: 44,
                fontWeight: 800,
              }}
            >
              <span style={{ color: COLOR.blanco }}>{capa.nombre}</span>
              <span style={{ color: capa.color }}>{capa.tecnologia}</span>
            </div>
          </Entra>
        ))}
      </div>
      <Entra desde={segunda}>
        <div style={{ textAlign: 'center', fontFamily: FUENTE }}>
          <span style={{ fontSize: 110, fontWeight: 900, color: COLOR.verde }}>{verdes}</span>
          <span style={{ fontSize: 46, fontWeight: 700, color: COLOR.blanco }}> pruebas ✓</span>
        </div>
      </Entra>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${PRUEBAS_POR_FILA}, 40px)`,
          gap: 10,
          opacity: cuadro >= segunda ? 1 : 0,
        }}
      >
        {Array.from({ length: PRUEBAS }, (_, indice) => (
          <div
            key={indice}
            style={{
              width: 40,
              height: 22,
              borderRadius: 6,
              background: indice < verdes ? COLOR.verde : COLOR.fondo2,
            }}
          />
        ))}
      </div>
    </Escenario>
  );
};

const NOMBRES_DEL_EQUIPO = [
  'Cristopher Leandro Dávila',
  'Lourdes Lopez',
  'Juan Guevara',
  'Nicole Diaz',
  'Nicol Vasquez',
];

const Equipo = ({ frases }: { frases: Frase[] }) => {
  const final = frases[0]?.hasta ?? 180;
  return (
    <Escenario>
      <Titulo>El equipo</Titulo>
      <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 16 }}>
        {NOMBRES_DEL_EQUIPO.map((nombre, indice) => (
          <Entra
            key={nombre}
            desde={18 + (indice * (final - 40)) / NOMBRES_DEL_EQUIPO.length}
            desde_x={300}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 26,
                padding: '6px 26px',
                borderRadius: 24,
                background: COLOR.editor,
                border: `3px solid ${EQUIPO[indice]!.camiseta}`,
              }}
            >
              <div style={{ width: 130, height: 150, overflow: 'hidden' }}>
                <Persona
                  aspecto={EQUIPO[indice]!}
                  estado="feliz"
                  tamano={130}
                  desfase={indice * 7}
                />
              </div>
              <div
                style={{ fontFamily: FUENTE, fontSize: 46, fontWeight: 800, color: COLOR.blanco }}
              >
                {nombre}
              </div>
            </div>
          </Entra>
        ))}
      </div>
    </Escenario>
  );
};

const Cierre = () => {
  const cuadro = useCurrentFrame();
  const enlace = 'github.com/crissdav/clean-code';
  const letras = Math.round(
    interpolate(cuadro, [25, 70], [0, enlace.length], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }),
  );
  return (
    <Escenario>
      <div style={{ display: 'flex', gap: 40, marginTop: 120 }}>
        {['logo-unas.png', 'logo-informatica.png'].map((logo, indice) => (
          <Entra key={logo} desde={indice * 6}>
            <Img src={staticFile(logo)} style={{ height: 180 }} />
          </Entra>
        ))}
      </div>
      <Titulo desde={10}>
        <span style={{ fontSize: 140 }}>¡Gracias!</span>
      </Titulo>
      <div style={{ fontFamily: MONO, fontSize: 40, color: COLOR.verde, minHeight: 50 }}>
        {enlace.slice(0, letras)}
      </div>
      <Entra desde={40}>
        <Chip color={COLOR.cian}>Narró: Claude · voz IA</Chip>
      </Entra>
    </Escenario>
  );
};

const COMPONENTES: Record<string, (props: { frases: Frase[] }) => ReactNode> = {
  gancho: Gancho,
  problema: Problema,
  guia: Guia,
  refactorizacion: Refactorizacion,
  aplicacion: Aplicacion,
  equipo: Equipo,
  cierre: Cierre,
};

const TRANSICIONES = [
  slide({ direction: 'from-bottom' }),
  slide({ direction: 'from-right' }),
  fade(),
  slide({ direction: 'from-left' }),
  slide({ direction: 'from-bottom' }),
  fade(),
];

export const VideoVertical = ({ narracion }: PropiedadesVertical) => (
  <AbsoluteFill style={{ background: COLOR.fondo }}>
    <FondoVertical />
    <TransitionSeries>
      {ESCENAS_VERTICALES.flatMap((escena, indice) => {
        const Escena = COMPONENTES[escena.clave]!;
        const frases = narracion[escena.clave]?.frases ?? [];
        const partes = [
          <TransitionSeries.Sequence
            key={escena.clave}
            durationInFrames={cuadrosDeEscena(narracion, escena.clave)}
          >
            {narracion[escena.clave] && (
              <Html5Audio src={staticFile(`vertical/${escena.clave}.tts.wav`)} />
            )}
            <Escena frases={frases} />
            <SubtitulosVerticales frases={frases} />
          </TransitionSeries.Sequence>,
        ];
        if (indice < ESCENAS_VERTICALES.length - 1) {
          partes.push(
            <TransitionSeries.Transition
              key={`${escena.clave}-transicion`}
              presentation={TRANSICIONES[indice]!}
              timing={linearTiming({ durationInFrames: CUADROS_DE_TRANSICION })}
            />,
          );
        }
        return partes;
      })}
    </TransitionSeries>
  </AbsoluteFill>
);
