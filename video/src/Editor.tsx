import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { COLOR, MONO } from './tema';

const PALABRAS_CLAVE = new Set([
  'export',
  'function',
  'var',
  'let',
  'const',
  'for',
  'if',
  'else',
  'return',
  'import',
  'type',
  'from',
  'null',
  'undefined',
  'true',
  'false',
  'new',
]);
const TOKEN = /(\/\/.*$|'[^']*'|"[^"]*"|\b\d+(?:\.\d+)?\b|\b[A-Za-z_]\w*\b|\s+|.)/g;

function colorDe(token: string): string {
  if (token.startsWith('//')) return '#6b7280';
  if (/^['"]/.test(token)) return '#a5d6ff';
  if (/^\d/.test(token)) return '#f2cc60';
  if (PALABRAS_CLAVE.has(token)) return '#ff7b72';
  if (/^[A-Z]/.test(token)) return '#ffa657';
  if (/^[a-z_]/i.test(token)) return '#e6edf3';
  return '#8b949e';
}

export interface Marca {
  tokens: string[];
  desde: number;
  color?: string;
}

export interface LineasResaltadas {
  lineas: number[];
  desde: number;
  color?: string;
}

export interface Enfoque {
  desde: number;
  linea: number;
}

interface PropiedadesEditor {
  alto?: number;
  enfoques?: Enfoque[];
  codigo: string;
  archivo: string;
  ancho: number;
  tamanoLetra?: number;
  cuadrosParaEscribir?: number;
  marcas?: Marca[];
  resaltados?: LineasResaltadas[];
}

// Ventana de editor con colores de sintaxis. El código se "escribe" solo y luego se subrayan
// tokens o se iluminan líneas para señalar problemas.
export const Editor = ({
  codigo,
  archivo,
  ancho,
  tamanoLetra = 26,
  cuadrosParaEscribir = 45,
  marcas = [],
  resaltados = [],
  alto,
  enfoques = [],
}: PropiedadesEditor) => {
  const cuadro = useCurrentFrame();
  const { fps } = useVideoConfig();
  const entrada = spring({ frame: cuadro, fps, config: { damping: 16 } });
  const caracteresVisibles = interpolate(cuadro, [8, 8 + cuadrosParaEscribir], [0, codigo.length], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  let contados = 0;
  const lineas = codigo.split('\n');
  const altoDeLinea = tamanoLetra * 1.5;
  const activo = [...enfoques].reverse().find((enfoque) => cuadro >= enfoque.desde);
  const anterior = activo ? enfoques[enfoques.indexOf(activo) - 1] : undefined;
  const avanceCamara = activo
    ? interpolate(cuadro - activo.desde, [0, 14], [0, 1], {
        extrapolateRight: 'clamp',
        easing: (valor) => 1 - (1 - valor) ** 3,
      })
    : 0;
  const lineaDesde = anterior?.linea ?? 0;
  const lineaActual = activo ? lineaDesde + (activo.linea - lineaDesde) * avanceCamara : 0;
  const desplazamiento = alto ? Math.max(0, lineaActual * altoDeLinea - alto * 0.3) : 0;
  return (
    <div
      style={{
        width: ancho,
        borderRadius: 18,
        overflow: 'hidden',
        background: COLOR.editor,
        border: `1px solid ${COLOR.borde}`,
        boxShadow: '0 40px 120px rgba(0,0,0,0.6), 0 0 0 1px rgba(74,222,128,0.08)',
        transform: `translateY(${(1 - entrada) * 80}px) scale(${0.94 + entrada * 0.06})`,
        opacity: entrada,
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          padding: '14px 18px',
          background: '#161b22',
        }}
      >
        {['#ff5f57', '#febc2e', '#28c840'].map((color) => (
          <div key={color} style={{ width: 14, height: 14, borderRadius: 7, background: color }} />
        ))}
        <span style={{ marginLeft: 14, fontFamily: MONO, fontSize: 22, color: COLOR.gris }}>
          {archivo}
        </span>
      </div>
      <div style={{ height: alto, overflow: 'hidden' }}>
        <div
          style={{
            padding: '18px 0',
            fontFamily: MONO,
            fontSize: tamanoLetra,
            lineHeight: 1.5,
            transform: `translateY(${-desplazamiento}px)`,
          }}
        >
          {lineas.map((linea, numero) => {
            const resaltado = resaltados.find(
              (item) => item.lineas.includes(numero) && cuadro >= item.desde,
            );
            const brillo = resaltado
              ? interpolate(cuadro - resaltado.desde, [0, 10], [0, 1], {
                  extrapolateRight: 'clamp',
                })
              : 0;
            const colorResaltado = resaltado?.color ?? COLOR.rojo;
            const tokens = linea.match(TOKEN) ?? [];
            return (
              <div
                key={numero}
                style={{
                  display: 'flex',
                  whiteSpace: 'pre',
                  padding: '0 20px',
                  background: brillo
                    ? `${colorResaltado}${Math.round(brillo * 40)
                        .toString(16)
                        .padStart(2, '0')}`
                    : 'transparent',
                  boxShadow: brillo ? `inset 4px 0 0 ${colorResaltado}` : 'none',
                }}
              >
                <span
                  style={{
                    width: 44,
                    flexShrink: 0,
                    color: '#484f58',
                    textAlign: 'right',
                    marginRight: 22,
                  }}
                >
                  {numero + 1}
                </span>
                <span>
                  {tokens.map((token, posicion) => {
                    const inicio = contados;
                    contados += token.length;
                    if (inicio >= caracteresVisibles) return null;
                    const visible = token.slice(
                      0,
                      Math.max(0, Math.floor(caracteresVisibles - inicio)),
                    );
                    const marca = marcas.find(
                      (item) => item.tokens.includes(token) && cuadro >= item.desde,
                    );
                    const color = marca?.color ?? COLOR.rojo;
                    return (
                      <span
                        key={posicion}
                        style={{
                          color: marca ? color : colorDe(token),
                          fontWeight: marca ? 700 : 400,
                          textDecoration: marca ? `underline wavy ${color}` : 'none',
                          textUnderlineOffset: 6,
                        }}
                      >
                        {visible}
                      </span>
                    );
                  })}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
