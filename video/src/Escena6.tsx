import type { ReactNode } from 'react';
import { useContext } from 'react';
import {
  AbsoluteFill,
  interpolate,
  Series,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { CASO1 } from './codigo';
import { Editor } from './Editor';
import { Fondo } from './Fondo';
import { EQUIPO, Persona } from './Persona';
import { Ritmo } from './Ritmo';
import { Subtitulos, type Frase } from './Subtitulos';
import { COLOR, FUENTE, MONO } from './tema';

// Partes de la animación, en cuadros. La narración del guion se reparte entre ellas.
const PARTES = { intro: 120, caso1: 360, caso2: 360, caso3: 390, final: 180 };
export const CUADROS_DE_LA_ESCENA6 = Object.values(PARTES).reduce((suma, valor) => suma + valor, 0);

const FRASES: Frase[] = [
  {
    desde: 5,
    hasta: 118,
    texto: 'Refactorizar es cambiar la estructura del código sin cambiar lo que hace.',
  },
  {
    desde: 125,
    hasta: 330,
    texto:
      'calc se dividió en calcularSubtotal, aplicarDescuento y calcularTotalConIgv, con nombres que se explican solos,',
  },
  { desde: 330, hasta: 478, texto: 'y el 1.18 pasó a ser la constante TASA_IGV.' },
  {
    desde: 485,
    hasta: 660,
    texto: 'La validación duplicada quedó en una sola función, validarMovimiento,',
  },
  {
    desde: 660,
    hasta: 838,
    texto: 'y la compra de paquete y la bonificación, que eran idénticas, se unieron en una.',
  },
  {
    desde: 845,
    hasta: 1040,
    texto:
      'Y la función larga de 34 líneas se dividió en pasos pequeños: la más larga ahora tiene 15,',
  },
  {
    desde: 1040,
    hasta: 1228,
    texto: 'los errores son excepciones con mensaje y la consulta SQL es parametrizada.',
  },
];

function usarEntrada(desde: number, amortiguacion = 12) {
  const cuadro = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: cuadro - desde, fps, config: { damping: amortiguacion } });
}

const Ficha = ({
  texto,
  desde,
  color = COLOR.verdeVivo,
  tamano = 34,
}: {
  texto: string;
  desde: number;
  color?: string;
  tamano?: number;
}) => {
  const entrada = usarEntrada(desde, 10);
  return (
    <div
      style={{
        padding: '14px 26px',
        borderRadius: 16,
        fontFamily: MONO,
        fontWeight: 700,
        fontSize: tamano,
        color,
        background: `${color}1c`,
        border: `3px solid ${color}`,
        opacity: entrada,
        transform: `translateX(${(1 - entrada) * 120}px) scale(${0.8 + entrada * 0.2})`,
        whiteSpace: 'nowrap',
      }}
    >
      {texto}
    </div>
  );
};

/** Insignia "antes → después" con el número que baja contando. */
const Contador = ({
  etiqueta,
  antes,
  desde,
}: {
  etiqueta: string;
  antes: number;
  desde: number;
}) => {
  const cuadro = useCurrentFrame();
  const entrada = usarEntrada(desde, 9);
  const valor = Math.round(
    interpolate(cuadro, [desde + 10, desde + 45], [antes, 0], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }),
  );
  const color = valor === 0 ? COLOR.verdeVivo : COLOR.rojo;
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'baseline',
        gap: 18,
        padding: '18px 34px',
        borderRadius: 24,
        background: 'rgba(5,8,18,0.85)',
        border: `3px solid ${color}`,
        boxShadow: `0 0 50px ${color}55`,
        fontFamily: FUENTE,
        transform: `scale(${entrada}) rotate(${(1 - entrada) * -8}deg)`,
      }}
    >
      <span style={{ fontSize: 32, fontWeight: 700, color: COLOR.gris }}>{etiqueta}</span>
      <span style={{ fontSize: 40, fontWeight: 800, color: COLOR.rojo }}>{antes}</span>
      <span style={{ fontSize: 40, color: COLOR.gris }}>→</span>
      <span style={{ fontSize: 64, fontWeight: 900, color }}>{valor}</span>
    </div>
  );
};

const Titulo = ({ numero, texto }: { numero: string; texto: string }) => {
  const entrada = usarEntrada(0, 14);
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 22,
        fontFamily: FUENTE,
        opacity: entrada,
        transform: `translateX(${(1 - entrada) * -80}px)`,
      }}
    >
      <div
        style={{
          padding: '10px 22px',
          borderRadius: 14,
          background: COLOR.verdeVivo,
          color: COLOR.fondo,
          fontWeight: 900,
          fontSize: 34,
        }}
      >
        {numero}
      </div>
      <div style={{ fontSize: 58, fontWeight: 900, color: COLOR.blanco, letterSpacing: -1 }}>
        {texto}
      </div>
    </div>
  );
};

const Lienzo = ({ children }: { children: ReactNode }) => (
  <AbsoluteFill style={{ padding: '56px 90px 190px', flexDirection: 'column', gap: 36 }}>
    {children}
  </AbsoluteFill>
);

const Intro = () => {
  const titulo = usarEntrada(0, 11);
  const escudo = usarEntrada(30, 8);
  return (
    <AbsoluteFill
      style={{ justifyContent: 'center', alignItems: 'center', gap: 40, fontFamily: FUENTE }}
    >
      <div
        style={{
          fontSize: 120,
          fontWeight: 900,
          color: COLOR.blanco,
          transform: `scale(${titulo})`,
        }}
      >
        Refactorizar sin romper
      </div>
      <div
        style={{
          display: 'flex',
          gap: 30,
          fontSize: 46,
          fontWeight: 800,
          opacity: escudo,
          transform: `translateY(${(1 - escudo) * 40}px)`,
        }}
      >
        <span style={{ color: COLOR.ambar }}>estructura nueva</span>
        <span style={{ color: COLOR.gris }}>+</span>
        <span style={{ color: COLOR.verdeVivo }}>🛡️ mismo comportamiento</span>
      </div>
    </AbsoluteFill>
  );
};

const Caso1 = () => (
  <Lienzo>
    <Titulo numero="Caso 1" texto="Nombres que se explican solos" />
    <div style={{ display: 'flex', gap: 60, alignItems: 'flex-start' }}>
      <Editor
        codigo={CASO1}
        archivo="caso1_nombres/antes.ts"
        ancho={1020}
        tamanoLetra={27}
        cuadrosParaEscribir={20}
        marcas={[
          { tokens: ['calc', 'l', 'd', 't'], desde: 30 },
          { tokens: ['1.18'], desde: 200, color: COLOR.ambar },
        ]}
      />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 22, alignItems: 'flex-start' }}>
        <div style={{ fontFamily: FUENTE, fontSize: 32, fontWeight: 800, color: COLOR.gris }}>
          calc se divide en:
        </div>
        <Ficha texto="calcularSubtotal()" desde={60} />
        <Ficha texto="aplicarDescuento()" desde={95} />
        <Ficha texto="redondearACentimos()" desde={130} />
        <Ficha texto="calcularTotalConIgv()" desde={165} />
        <Ficha texto="const TASA_IGV = 0.18" desde={215} color={COLOR.ambar} />
        <div style={{ marginTop: 16 }}>
          <Contador etiqueta="ESLint" antes={18} desde={270} />
        </div>
      </div>
    </div>
  </Lienzo>
);

const FUNCIONES_DEL_CASO2 = [
  'registrarAsistencia',
  'registrarCompraDePaquete',
  'registrarBonificacion',
];

const Caso2 = () => {
  const cuadro = useCurrentFrame();
  const union = interpolate(cuadro, [70, 120], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const fusion = interpolate(cuadro, [190, 240], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const validador = usarEntrada(115, 9);
  return (
    <Lienzo>
      <Titulo numero="Caso 2" texto="Una regla, un solo lugar" />
      <div style={{ position: 'relative', height: 640 }}>
        {FUNCIONES_DEL_CASO2.map((nombre, indice) => {
          const entrada = usarEntrada(indice * 12, 11);
          const esCopia = indice > 0;
          // La tercera tarjeta se mueve sobre la segunda: eran idénticas y se unen.
          const x = indice * 580 - (indice === 2 ? fusion * 580 : 0);
          const color = esCopia && fusion > 0.5 ? COLOR.verdeVivo : COLOR.rojo;
          return (
            <div
              key={nombre}
              style={{
                position: 'absolute',
                left: x,
                top: 0,
                width: 540,
                padding: '24px 28px',
                borderRadius: 22,
                background: 'rgba(13,19,36,0.92)',
                border: `3px solid ${color}`,
                fontFamily: MONO,
                color: COLOR.blanco,
                opacity: entrada * (indice === 2 ? 1 - fusion * 0.9 : 1),
                transform: `translateY(${(1 - entrada) * 60}px)`,
              }}
            >
              <div style={{ fontSize: 30, fontWeight: 700, color }}>
                {esCopia && fusion > 0.5 ? 'registrarIngresoDeClases' : nombre}
              </div>
              {(union < 0.5
                ? ['✗ ¿socio existe?', '✗ ¿clases > 0?', '✗ console.log']
                : ['✓ validarMovimiento(…)', '✓ lanza una excepción']
              ).map((linea) => (
                <div
                  key={linea}
                  style={{
                    marginTop: 16,
                    fontSize: 30,
                    color: union < 0.5 ? COLOR.rojo : COLOR.verdeVivo,
                    opacity: Math.abs(union - 0.5) * 2,
                  }}
                >
                  {linea}
                </div>
              ))}
            </div>
          );
        })}
        <div
          style={{
            position: 'absolute',
            left: 470,
            top: 330,
            padding: '26px 40px',
            borderRadius: 24,
            background: `${COLOR.verde}22`,
            border: `4px solid ${COLOR.verdeVivo}`,
            fontFamily: MONO,
            fontSize: 38,
            fontWeight: 700,
            color: COLOR.verdeVivo,
            transform: `scale(${validador})`,
            boxShadow: `0 0 70px ${COLOR.verde}66`,
          }}
        >
          function validarMovimiento(saldos, dni, clases)
        </div>
        <div style={{ position: 'absolute', left: 0, top: 500, display: 'flex', gap: 30 }}>
          <Contador etiqueta="Clones de jscpd" antes={3} desde={250} />
          <Contador etiqueta="ESLint" antes={16} desde={275} />
        </div>
      </div>
    </Lienzo>
  );
};

const PASOS_DEL_CASO3 = [
  { nombre: 'validarCabeceraDeInscripcion', color: COLOR.azul },
  { nombre: 'obtenerImporteDeLinea', color: COLOR.violeta },
  { nombre: 'descontarCupos', color: COLOR.cian },
  { nombre: 'armarComprobante', color: COLOR.ambar },
];

const Caso3 = () => {
  const cuadro = useCurrentFrame();
  const division = interpolate(cuadro, [60, 130], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: (valor) => 1 - (1 - valor) ** 3,
  });
  return (
    <Lienzo>
      <Titulo numero="Caso 3" texto="Pasos pequeños y SQL seguro" />
      <div style={{ position: 'relative', height: 640 }}>
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: 420,
            height: 540,
            borderRadius: 22,
            border: `4px solid ${COLOR.rojo}`,
            background: `${COLOR.rojoFuerte}22`,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            fontFamily: FUENTE,
            color: COLOR.blanco,
            opacity: 1 - division,
            transform: `scale(${1 - division * 0.3})`,
          }}
        >
          <div style={{ fontFamily: MONO, fontSize: 40, fontWeight: 700, color: COLOR.rojo }}>
            procesar()
          </div>
          <div style={{ fontSize: 34, marginTop: 16 }}>34 líneas · 5 tareas</div>
        </div>
        {PASOS_DEL_CASO3.map((paso, indice) => (
          <div
            key={paso.nombre}
            style={{
              position: 'absolute',
              left: division * indice * 435,
              top: 40 + (1 - division) * indice * 110,
              width: 420,
              height: 240,
              borderRadius: 22,
              border: `3px solid ${paso.color}`,
              background: 'rgba(13,19,36,0.92)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              padding: '0 16px',
              fontFamily: MONO,
              opacity: division,
            }}
          >
            <div style={{ fontSize: 22, fontWeight: 700, color: paso.color }}>{paso.nombre}()</div>
            <div style={{ fontFamily: FUENTE, fontSize: 28, color: COLOR.gris, marginTop: 10 }}>
              ≤ 15 líneas
            </div>
          </div>
        ))}
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 340,
            display: 'flex',
            flexDirection: 'column',
            gap: 30,
          }}
        >
          <Cambio
            antes={`"… WHERE codigo = '" + codigo + "'"`}
            despues="WHERE codigo = ?"
            desde={170}
          />
          <Cambio antes="return -3;" despues="throw new InscripcionInvalidaError(…)" desde={230} />
        </div>
        <div style={{ position: 'absolute', left: 0, top: 490 }}>
          <Contador etiqueta="ESLint" antes={24} desde={300} />
        </div>
      </div>
    </Lienzo>
  );
};

const Cambio = ({ antes, despues, desde }: { antes: string; despues: string; desde: number }) => {
  const entrada = usarEntrada(desde, 11);
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 22,
        fontFamily: MONO,
        fontSize: 36,
        opacity: entrada,
        transform: `translateX(${(1 - entrada) * -100}px)`,
      }}
    >
      <span style={{ color: COLOR.rojo, textDecoration: 'line-through' }}>{antes}</span>
      <span style={{ fontFamily: FUENTE, color: COLOR.gris }}>→</span>
      <span style={{ color: COLOR.verdeVivo, fontWeight: 700 }}>{despues}</span>
    </div>
  );
};

const Final = () => (
  <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', gap: 40 }}>
    <Contador etiqueta="Violaciones de ESLint" antes={58} desde={5} />
    <div style={{ display: 'flex', alignItems: 'flex-end', gap: 30 }}>
      <Persona aspecto={EQUIPO[1]!} estado="feliz" tamano={220} />
      <Ficha texto="✓ 16 pruebas en verde: el comportamiento no cambió" desde={60} tamano={40} />
      <Persona aspecto={EQUIPO[3]!} estado="feliz" tamano={220} desfase={9} />
    </div>
  </AbsoluteFill>
);

// Escena 6 · Refactorizar sin romper (parte de la voz narrada): los tres casos antes y después.
export const Escena6 = () => {
  const ritmo = useContext(Ritmo);
  const cuadros = (valor: number) => Math.round(valor * ritmo);
  return (
    <AbsoluteFill>
      <Fondo />
      <Series>
        <Series.Sequence durationInFrames={cuadros(PARTES.intro)}>
          <Intro />
        </Series.Sequence>
        <Series.Sequence durationInFrames={cuadros(PARTES.caso1)}>
          <Caso1 />
        </Series.Sequence>
        <Series.Sequence durationInFrames={cuadros(PARTES.caso2)}>
          <Caso2 />
        </Series.Sequence>
        <Series.Sequence durationInFrames={cuadros(PARTES.caso3)}>
          <Caso3 />
        </Series.Sequence>
        <Series.Sequence durationInFrames={cuadros(PARTES.final)}>
          <Final />
        </Series.Sequence>
      </Series>
      <Subtitulos frases={FRASES} />
    </AbsoluteFill>
  );
};
