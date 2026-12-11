import type { ReactNode } from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { CASO1, CASO2, CASO3 } from './codigo';
import { Editor } from './Editor';
import { Fondo } from './Fondo';
import { Llamada } from './Llamada';
import { EQUIPO, Persona } from './Persona';
import { Subtitulos } from './Subtitulos';
import { COLOR, FUENTE, MONO } from './tema';

const Etiqueta = ({ numero, titulo }: { numero: string; titulo: string }) => {
  const cuadro = useCurrentFrame();
  const { fps } = useVideoConfig();
  const entrada = spring({ frame: cuadro, fps, config: { damping: 14 } });
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 22,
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
          fontFamily: FUENTE,
          fontWeight: 900,
          fontSize: 34,
        }}
      >
        {numero}
      </div>
      <div
        style={{
          fontFamily: FUENTE,
          fontSize: 58,
          fontWeight: 900,
          color: COLOR.blanco,
          letterSpacing: -1,
        }}
      >
        {titulo}
      </div>
    </div>
  );
};

export const Encabezado = () => {
  const cuadro = useCurrentFrame();
  const { fps } = useVideoConfig();
  const temas = [
    { texto: 'Nombres ambiguos', color: COLOR.rojo },
    { texto: 'Duplicación', color: COLOR.ambar },
    { texto: 'Funciones largas', color: COLOR.violeta },
  ];
  return (
    <AbsoluteFill>
      <Fondo />
      <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', gap: 50 }}>
        <div
          style={{
            fontFamily: FUENTE,
            fontWeight: 900,
            color: COLOR.blanco,
            fontSize: 110,
            letterSpacing: -2,
            transform: `scale(${spring({ frame: cuadro, fps, config: { damping: 12 } })})`,
          }}
        >
          El problema
        </div>
        <div style={{ display: 'flex', gap: 30 }}>
          {temas.map((tema, posicion) => {
            const entrada = spring({
              frame: cuadro - 12 - posicion * 8,
              fps,
              config: { damping: 9 },
            });
            return (
              <div
                key={tema.texto}
                style={{
                  padding: '26px 44px',
                  borderRadius: 26,
                  fontFamily: FUENTE,
                  fontSize: 58,
                  fontWeight: 900,
                  color: tema.color,
                  background: `${tema.color}1f`,
                  border: `3px solid ${tema.color}`,
                  transform: `scale(${entrada}) rotate(${(1 - entrada) * (posicion - 1) * 14}deg)`,
                }}
              >
                {tema.texto}
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Distribucion = ({
  etiqueta,
  editor,
  derecha,
}: {
  etiqueta: ReactNode;
  editor: ReactNode;
  derecha: ReactNode;
}) => (
  <AbsoluteFill style={{ padding: '56px 90px 170px', flexDirection: 'column', gap: 30 }}>
    {etiqueta}
    <div style={{ display: 'flex', gap: 46, alignItems: 'flex-start' }}>
      {editor}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: 640 }}>
        {derecha}
      </div>
    </div>
  </AbsoluteFill>
);

export const Caso1 = () => {
  const cuadro = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Fondo />
      <Distribucion
        etiqueta={<Etiqueta numero="Caso 1" titulo="Nombres ambiguos y números mágicos" />}
        editor={
          <Editor
            codigo={CASO1}
            archivo="caso1_nombres/antes.ts"
            ancho={1060}
            tamanoLetra={30}
            marcas={[
              { tokens: ['calc'], desde: 95 },
              { tokens: ['l', 'd', 't'], desde: 150 },
              { tokens: ['1.18'], desde: 245, color: COLOR.ambar },
            ]}
            resaltados={[
              { lineas: [0], desde: 95 },
              { lineas: [5, 6], desde: 200, color: COLOR.ambar },
              { lineas: [7], desde: 245, color: COLOR.ambar },
            ]}
          />
        }
        derecha={
          <>
            <Llamada
              pasos={[
                {
                  desde: 95,
                  titulo: 'calc',
                  detalle: '¿Calcula qué? El nombre no lo dice.',
                  icono: '?',
                },
                {
                  desde: 150,
                  titulo: 'l, d, t',
                  detalle: 'Letras sueltas: hay que leer toda la función.',
                  icono: '?',
                },
                {
                  desde: 200,
                  titulo: 't == 1',
                  detalle: '¿Qué significa el 1? ¿Y el 2?',
                  color: COLOR.ambar,
                  icono: '?',
                },
                {
                  desde: 245,
                  titulo: '1.18',
                  detalle: 'Número mágico: es el IGV, pero no lo dice.',
                  color: COLOR.ambar,
                  icono: '!',
                },
              ]}
            />
            <Persona
              aspecto={EQUIPO[2]}
              estado={cuadro < 240 ? 'confundido' : 'frustrado'}
              tamano={290}
            />
          </>
        }
      />
      <Subtitulos
        frases={[
          {
            desde: 10,
            hasta: 90,
            texto: 'Partimos de tres fragmentos con malas prácticas muy comunes.',
          },
          {
            desde: 90,
            hasta: 330,
            texto:
              'En el primero, una función llamada calc recibe parámetros l, d y t: nadie sabe qué calcula sin leerla entera.',
          },
        ]}
      />
    </AbsoluteFill>
  );
};

const VARIANTES_CASO2 = (() => {
  const lineas = CASO2.split('\n');
  const cabecera = (nombre: string) =>
    [`function ${nombre}(saldos, dni, clases) {`, ...lineas.slice(1, 9), '  ...', '}'].join('\n');
  return ['registrarAsistencia', 'registrarCompraDePaquete', 'registrarBonificacion'].map(
    (nombre) => ({ nombre, codigo: cabecera(nombre) }),
  );
})();

const Tecla = ({ texto, desde }: { texto: string; desde: number }) => {
  const cuadro = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pulso = spring({ frame: cuadro - desde, fps, config: { damping: 8 } });
  const hundida = cuadro - desde > 4 && cuadro - desde < 9 ? 6 : 0;
  return (
    <div
      style={{
        padding: '16px 28px',
        borderRadius: 16,
        background: '#e2e8f0',
        color: COLOR.fondo,
        fontFamily: MONO,
        fontWeight: 700,
        fontSize: 40,
        boxShadow: `0 ${10 - hundida}px 0 #94a3b8`,
        transform: `translateY(${hundida}px) scale(${pulso})`,
      }}
    >
      {texto}
    </div>
  );
};

export const Caso2 = () => {
  const cuadro = useCurrentFrame();
  const { fps } = useVideoConfig();
  const regla = spring({ frame: cuadro - 165, fps, config: { damping: 12 } });
  const marcas = ['✓', '✓', '✗'];
  return (
    <AbsoluteFill>
      <Fondo tinte={cuadro > 255 && cuadro < 300 ? 'alerta' : 'normal'} />
      <AbsoluteFill style={{ padding: '56px 70px', flexDirection: 'column', gap: 30 }}>
        <Etiqueta numero="Caso 2" titulo="La misma validación, copiada tres veces" />
        <div style={{ display: 'flex', gap: 30 }}>
          {VARIANTES_CASO2.map((variante, posicion) => {
            const revisado = 200 + posicion * 25;
            const fallo = posicion === 2 && cuadro > revisado;
            const sello = spring({ frame: cuadro - revisado, fps, config: { damping: 9 } });
            return (
              <div
                key={variante.nombre}
                style={{
                  position: 'relative',
                  transform: fallo ? `translateX(${Math.sin(cuadro * 2) * 6}px)` : 'none',
                }}
              >
                <Editor
                  codigo={variante.codigo}
                  archivo={`${variante.nombre}()`}
                  ancho={570}
                  tamanoLetra={19}
                  cuadrosParaEscribir={24 + posicion * 8}
                  resaltados={[
                    {
                      lineas: [1, 2, 3, 4, 5, 6, 7, 8],
                      desde: 55 + posicion * 14,
                      color: fallo ? COLOR.rojoFuerte : COLOR.ambar,
                    },
                  ]}
                />
                {cuadro > revisado && (
                  <div
                    style={{
                      position: 'absolute',
                      top: -26,
                      right: -18,
                      width: 84,
                      height: 84,
                      borderRadius: 42,
                      background: posicion === 2 ? COLOR.rojoFuerte : COLOR.verde,
                      color: COLOR.blanco,
                      fontSize: 52,
                      fontWeight: 900,
                      fontFamily: FUENTE,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      transform: `scale(${sello})`,
                      boxShadow: '0 10px 30px rgba(0,0,0,0.5)',
                    }}
                  >
                    {marcas[posicion]}
                  </div>
                )}
              </div>
            );
          })}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 40, marginTop: 10 }}>
          <Persona
            aspecto={EQUIPO[1]}
            estado={cuadro < 255 ? 'agobiado' : 'frustrado'}
            tamano={250}
          />
          {cuadro < 165 ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
              <Tecla texto="Ctrl + C" desde={60} />
              <Tecla texto="Ctrl + V" desde={80} />
              <Tecla texto="Ctrl + V" desde={100} />
              <div
                style={{
                  fontFamily: FUENTE,
                  fontWeight: 900,
                  fontSize: 72,
                  color: COLOR.ambar,
                  transform: `scale(${spring({ frame: cuadro - 118, fps, config: { damping: 7 } })}) rotate(-6deg)`,
                }}
              >
                × 3
              </div>
            </div>
          ) : (
            <div
              style={{
                padding: '22px 34px',
                borderRadius: 22,
                background: 'rgba(96,165,250,0.16)',
                border: `3px solid ${COLOR.azul}`,
                fontFamily: FUENTE,
                color: COLOR.blanco,
                fontSize: 40,
                fontWeight: 800,
                transform: `translateY(${(1 - regla) * 60}px)`,
                opacity: regla,
              }}
            >
              📢 Nueva regla: la cantidad mínima ahora es 2
              <div style={{ fontSize: 32, fontWeight: 600, color: COLOR.gris, marginTop: 6 }}>
                {cuadro > 255
                  ? '…y una de las copias se quedó sin cambiar 😱'
                  : 'Hay que cambiarla en las tres copias'}
              </div>
            </div>
          )}
        </div>
      </AbsoluteFill>
      <Subtitulos
        frases={[
          {
            desde: 10,
            hasta: 165,
            texto:
              'En el segundo, la misma validación está copiada en tres funciones que manejan las clases grupales de cada socio;',
          },
          {
            desde: 165,
            hasta: 360,
            texto: 'si cambia una regla, hay que acordarse de cambiarla en los tres lugares.',
          },
        ]}
      />
    </AbsoluteFill>
  );
};

const TAREAS = [
  { desde: 50, texto: 'Valida', color: COLOR.azul, lineas: [3, 4] },
  { desde: 95, texto: 'SQL', color: COLOR.rojoFuerte, lineas: [8, 23] },
  { desde: 150, texto: 'IGV', color: COLOR.ambar, lineas: [14, 15, 16, 17, 18] },
  { desde: 190, texto: 'Guarda', color: COLOR.violeta, lineas: [21, 22, 23, 24, 25] },
  {
    desde: 230,
    texto: 'Boleta',
    color: COLOR.verdeVivo,
    lineas: [26, 27, 28, 29, 30, 31, 32, 33, 34],
  },
];

const Malabares = () => {
  const cuadro = useCurrentFrame();
  const visibles = TAREAS.filter((tarea) => cuadro >= tarea.desde);
  const caida = interpolate(cuadro, [300, 330], [0, 500], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: (valor) => valor * valor,
  });
  return (
    <div style={{ position: 'relative', width: 620, height: 470 }}>
      {visibles.map((tarea, indice) => {
        const angulo = cuadro / 9 + (indice * Math.PI * 2) / Math.max(visibles.length, 1);
        const x = 310 + Math.cos(angulo) * 230 - 55;
        const y = 120 + Math.sin(angulo) * 70 - 40 + caida * (1 + indice * 0.2);
        return (
          <div
            key={tarea.texto}
            style={{
              position: 'absolute',
              left: x,
              top: y,
              width: 110,
              height: 80,
              borderRadius: 40,
              background: tarea.color,
              color: COLOR.fondo,
              fontFamily: FUENTE,
              fontWeight: 900,
              fontSize: 28,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: `0 0 24px ${tarea.color}88`,
              transform: `rotate(${caida / 5}deg)`,
            }}
          >
            {tarea.texto}
          </div>
        );
      })}
      <div style={{ position: 'absolute', left: 175, top: 150 }}>
        <Persona
          aspecto={EQUIPO[3]}
          estado={cuadro < 300 ? 'agobiado' : 'frustrado'}
          tamano={270}
        />
      </div>
    </div>
  );
};

export const Caso3 = () => {
  const cuadro = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sello = spring({ frame: cuadro - 320, fps, config: { damping: 8 } });
  const alerta = cuadro > 95 && cuadro < 150;
  return (
    <AbsoluteFill>
      <Fondo tinte={alerta ? 'alerta' : 'normal'} />
      <Distribucion
        etiqueta={<Etiqueta numero="Caso 3" titulo="Una función que hace de todo" />}
        editor={
          <Editor
            codigo={CASO3}
            archivo="caso3_funcion_larga/antes.ts"
            ancho={1060}
            alto={600}
            tamanoLetra={22}
            cuadrosParaEscribir={40}
            enfoques={TAREAS.map((tarea) => ({
              desde: tarea.desde,
              linea: tarea.lineas[0],
            })).concat([{ desde: 265, linea: 10 }])}
            resaltados={[
              ...TAREAS.map((tarea) => ({
                lineas: tarea.lineas,
                desde: tarea.desde,
                color: tarea.color,
              })),
              { lineas: [3, 4, 10, 11, 19], desde: 265, color: COLOR.rojoFuerte },
            ]}
          />
        }
        derecha={
          <>
            <Llamada
              pasos={[
                { desde: 50, titulo: 'Valida', detalle: 'Primera tarea.', color: COLOR.azul },
                {
                  desde: 95,
                  titulo: 'SQL concatenado',
                  detalle: 'Vulnerable a inyección SQL.',
                  color: COLOR.rojoFuerte,
                  icono: '⚠',
                },
                {
                  desde: 150,
                  titulo: 'Calcula el IGV',
                  detalle: 'El 1.18, repetido dos veces.',
                  color: COLOR.ambar,
                },
                { desde: 190, titulo: 'Guarda en la base', color: COLOR.violeta },
                { desde: 230, titulo: 'Arma la boleta', color: COLOR.verdeVivo },
                {
                  desde: 265,
                  titulo: 'return -1 … -5',
                  detalle: '¿Qué error es el -4? Nadie lo recuerda.',
                  color: COLOR.rojoFuerte,
                  icono: '?',
                },
              ]}
            />
            <Malabares />
          </>
        }
      />
      {alerta && (
        <AbsoluteFill
          style={{
            border: `14px solid rgba(239,68,68,${0.4 + Math.sin(cuadro / 2) * 0.3})`,
            pointerEvents: 'none',
          }}
        />
      )}
      <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center' }}>
        <div
          style={{
            padding: '28px 56px',
            borderRadius: 28,
            background: COLOR.rojoFuerte,
            color: COLOR.blanco,
            fontFamily: FUENTE,
            fontSize: 70,
            fontWeight: 900,
            transform: `scale(${sello}) rotate(-5deg)`,
            opacity: sello,
            boxShadow: '0 30px 90px rgba(0,0,0,0.6)',
          }}
        >
          1 función · 34 líneas · 5 tareas
        </div>
      </AbsoluteFill>
      <Subtitulos
        frases={[
          {
            desde: 10,
            hasta: 150,
            texto:
              'En el tercero, una sola función valida, calcula, arma una consulta SQL concatenando texto y guarda en la base de datos,',
          },
          {
            desde: 150,
            hasta: 300,
            texto:
              'y cuando algo falla devuelve un número del -1 al -5 que nadie recuerda qué significa.',
          },
          {
            desde: 300,
            hasta: 420,
            texto: 'Hace demasiadas cosas, y además es vulnerable a inyección SQL.',
          },
        ]}
      />
    </AbsoluteFill>
  );
};
