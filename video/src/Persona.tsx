import { interpolate, useCurrentFrame } from 'remotion';
import { COLOR, FUENTE } from './tema';

export type Estado = 'escribiendo' | 'frustrado' | 'confundido' | 'feliz' | 'agobiado' | 'hablando';

export interface Aspecto {
  camiseta: string;
  piel: string;
  pelo: string;
  peinado: 'corto' | 'largo' | 'cola';
}

export const EQUIPO: Aspecto[] = [
  { camiseta: COLOR.verde, piel: '#c68b59', pelo: '#2b1d14', peinado: 'corto' },
  { camiseta: COLOR.violeta, piel: '#e0ac7e', pelo: '#3b2416', peinado: 'largo' },
  { camiseta: COLOR.azul, piel: '#b97a4f', pelo: '#111111', peinado: 'corto' },
  { camiseta: COLOR.rojo, piel: '#d9a07a', pelo: '#5a3a22', peinado: 'cola' },
  { camiseta: COLOR.ambar, piel: '#c98f63', pelo: '#1d1d1d', peinado: 'largo' },
];

const HOMBRO_IZQUIERDO = { x: 82, y: 218 };
const HOMBRO_DERECHO = { x: 158, y: 218 };

function posicionDeManos(estado: Estado, cuadro: number) {
  const vaiven = Math.sin(cuadro / 2.2) * 6;
  switch (estado) {
    case 'escribiendo':
      return [
        { x: 92, y: 282 + vaiven },
        { x: 148, y: 282 - vaiven },
      ];
    case 'frustrado':
      return [
        { x: 66, y: 100 + vaiven * 0.4 },
        { x: 174, y: 100 - vaiven * 0.4 },
      ];
    case 'confundido':
      return [
        { x: 70, y: 300 },
        { x: 176, y: 64 + Math.sin(cuadro / 3) * 8 },
      ];
    case 'hablando':
      return [
        { x: 74, y: 300 },
        { x: 188, y: 228 + Math.sin(cuadro / 9) * 14 },
      ];
    case 'feliz':
      return [
        { x: 34, y: 60 + vaiven },
        { x: 206, y: 60 - vaiven },
      ];
    default:
      return [
        { x: 58, y: 160 },
        { x: 182, y: 160 },
      ];
  }
}

const Brazo = ({
  hombro,
  mano,
  camiseta,
  piel,
}: {
  hombro: { x: number; y: number };
  mano: { x: number; y: number };
  camiseta: string;
  piel: string;
}) => (
  <g>
    <line
      x1={hombro.x}
      y1={hombro.y}
      x2={mano.x}
      y2={mano.y}
      stroke={camiseta}
      strokeWidth={26}
      strokeLinecap="round"
    />
    <circle cx={mano.x} cy={mano.y} r={14} fill={piel} />
  </g>
);

const Pelo = ({ aspecto }: { aspecto: Aspecto }) => {
  if (aspecto.peinado === 'largo') {
    return (
      <path
        d="M58 128 Q52 50 120 52 Q188 50 182 128 L186 200 Q170 186 166 140 Q150 86 120 84 Q90 86 74 140 Q70 186 54 200 Z"
        fill={aspecto.pelo}
      />
    );
  }
  if (aspecto.peinado === 'cola') {
    return (
      <g fill={aspecto.pelo}>
        <path d="M60 120 Q58 54 120 54 Q182 54 180 120 Q160 82 120 84 Q80 82 60 120 Z" />
        <ellipse cx={186} cy={108} rx={16} ry={34} transform="rotate(20 186 108)" />
      </g>
    );
  }
  return (
    <path
      d="M62 118 Q60 56 120 56 Q180 56 178 118 Q168 88 140 84 Q120 96 96 86 Q72 90 62 118 Z"
      fill={aspecto.pelo}
    />
  );
};

const Cara = ({ estado, cuadro }: { estado: Estado; cuadro: number }) => {
  const parpadeo = cuadro % 96 < 4 ? 0.1 : 1;
  const tinta = '#1a1a1a';
  if (estado === 'frustrado' || estado === 'agobiado') {
    return (
      <g stroke={tinta} strokeWidth={5} strokeLinecap="round" fill="none">
        <path d="M88 112 L110 120 M152 112 L130 120" />
        <path d="M94 128 L104 134 L94 140 M146 128 L136 134 L146 140" />
        {estado === 'frustrado' ? (
          <path d="M100 160 Q106 152 112 160 Q118 168 124 160 Q130 152 136 160 Q140 166 142 162" />
        ) : (
          <ellipse cx={120} cy={162} rx={12} ry={14} fill={tinta} stroke="none" />
        )}
      </g>
    );
  }
  if (estado === 'feliz') {
    return (
      <g stroke={tinta} strokeWidth={5} strokeLinecap="round" fill="none">
        <path d="M92 132 Q100 122 108 132 M132 132 Q140 122 148 132" />
        <path d="M100 152 Q120 174 140 152" fill="#7f1d1d" />
      </g>
    );
  }
  return (
    <g>
      <g stroke={tinta} strokeWidth={5} strokeLinecap="round">
        <line
          x1={88}
          y1={estado === 'confundido' ? 104 : 114}
          x2={110}
          y2={estado === 'confundido' ? 100 : 112}
        />
        <line x1={130} y1={112} x2={152} y2={114} />
      </g>
      <ellipse cx={100} cy={132} rx={6} ry={8 * parpadeo} fill={tinta} />
      <ellipse
        cx={140}
        cy={132}
        rx={estado === 'confundido' ? 9 : 6}
        ry={(estado === 'confundido' ? 11 : 8) * parpadeo}
        fill={tinta}
      />
      {estado === 'confundido' && <circle cx={128} cy={160} r={7} fill={tinta} />}
      {estado === 'hablando' && (
        <ellipse
          cx={120}
          cy={160}
          rx={12}
          ry={3 + Math.abs(Math.sin(cuadro / 2.6)) * 9}
          fill="#7f1d1d"
          stroke={tinta}
          strokeWidth={4}
        />
      )}
      {estado !== 'confundido' && estado !== 'hablando' && (
        <path
          d="M108 158 Q120 164 132 158"
          stroke={tinta}
          strokeWidth={5}
          strokeLinecap="round"
          fill="none"
        />
      )}
    </g>
  );
};

const Efectos = ({ estado, cuadro }: { estado: Estado; cuadro: number }) => {
  if (estado === 'frustrado' || estado === 'agobiado') {
    const caida = (cuadro * 2.5) % 60;
    const pulso = 1 + Math.sin(cuadro / 3) * 0.15;
    return (
      <g>
        <path
          d={`M186 ${88 + caida} q-10 16 0 22 q10 -6 0 -22 z`}
          fill={COLOR.cian}
          opacity={1 - caida / 60}
        />
        <g
          transform={`translate(196 40) scale(${pulso})`}
          stroke={COLOR.rojoFuerte}
          strokeWidth={6}
          strokeLinecap="round"
        >
          <path
            d="M-14 -4 Q-4 -4 -4 -14 M14 -4 Q4 -4 4 -14 M-14 4 Q-4 4 -4 14 M14 4 Q4 4 4 14"
            fill="none"
          />
        </g>
      </g>
    );
  }
  if (estado === 'confundido') {
    return (
      <g fontFamily={FUENTE} fontWeight={900} fill={COLOR.ambar}>
        {[0, 1, 2].map((indice) => {
          const vida = (cuadro + indice * 20) % 60;
          return (
            <text
              key={indice}
              x={150 + indice * 26}
              y={60 - vida}
              fontSize={34 + indice * 4}
              opacity={1 - vida / 60}
            >
              ?
            </text>
          );
        })}
      </g>
    );
  }
  if (estado === 'feliz') {
    return (
      <g fill={COLOR.ambar}>
        {[0, 1, 2, 3].map((indice) => {
          const brillo = 0.5 + Math.sin(cuadro / 4 + indice) * 0.5;
          return (
            <circle
              key={indice}
              cx={30 + indice * 60}
              cy={30 + (indice % 2) * 20}
              r={6 * brillo + 2}
              opacity={brillo}
            />
          );
        })}
      </g>
    );
  }
  return null;
};

const Laptop = ({ cuadro }: { cuadro: number }) => (
  <g>
    <path d="M58 250 L182 250 L196 318 L44 318 Z" fill="#cbd5e1" />
    <rect x={44} y={312} width={152} height={8} rx={4} fill="#94a3b8" />
    <circle
      cx={120}
      cy={282}
      r={9}
      fill={COLOR.verdeVivo}
      opacity={0.5 + Math.sin(cuadro / 6) * 0.3}
    />
  </g>
);

interface PropiedadesPersona {
  aspecto: Aspecto;
  estado: Estado;
  tamano?: number;
  desfase?: number;
  conLaptop?: boolean;
}

// Personaje plano dibujado en SVG. Cambia de cara, brazos y efectos según su estado.
export const Persona = ({
  aspecto,
  estado,
  tamano = 240,
  desfase = 0,
  conLaptop = false,
}: PropiedadesPersona) => {
  const cuadro = useCurrentFrame() + desfase;
  const [manoIzquierda, manoDerecha] = posicionDeManos(estado, cuadro);
  const temblor = estado === 'frustrado' || estado === 'agobiado' ? Math.sin(cuadro * 1.7) * 4 : 0;
  const salto =
    estado === 'feliz' ? -Math.abs(Math.sin(cuadro / 5)) * 18 : Math.sin(cuadro / 14) * 2;
  const inclinacion =
    estado === 'confundido' ? interpolate(Math.sin(cuadro / 10), [-1, 1], [-6, 2]) : 0;
  return (
    <svg
      width={tamano}
      height={tamano * (320 / 240)}
      viewBox="0 0 240 330"
      style={{ overflow: 'visible' }}
    >
      <ellipse cx={120} cy={322} rx={80} ry={10} fill="rgba(0,0,0,0.35)" />
      <g transform={`translate(${temblor} ${salto}) rotate(${inclinacion} 120 220)`}>
        <path d="M64 330 Q60 214 120 206 Q180 214 176 330 Z" fill={aspecto.camiseta} />
        <rect x={108} y={168} width={24} height={30} fill={aspecto.piel} />
        <circle cx={120} cy={124} r={60} fill={aspecto.piel} />
        <Pelo aspecto={aspecto} />
        <Cara estado={estado} cuadro={cuadro} />
        {conLaptop && <Laptop cuadro={cuadro} />}
        <Brazo
          hombro={HOMBRO_IZQUIERDO}
          mano={manoIzquierda}
          camiseta={aspecto.camiseta}
          piel={aspecto.piel}
        />
        <Brazo
          hombro={HOMBRO_DERECHO}
          mano={manoDerecha}
          camiseta={aspecto.camiseta}
          piel={aspecto.piel}
        />
        <Efectos estado={estado} cuadro={cuadro} />
      </g>
    </svg>
  );
};
