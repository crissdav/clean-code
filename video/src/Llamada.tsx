import { spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { COLOR, FUENTE } from './tema';

export interface Paso {
  desde: number;
  titulo: string;
  detalle?: string;
  color?: string;
  icono?: string;
}

// Un solo globo grande que cambia en cada paso: siempre explica lo que se está señalando.
export const Llamada = ({ pasos }: { pasos: Paso[] }) => {
  const cuadro = useCurrentFrame();
  const { fps } = useVideoConfig();
  const actual = [...pasos].reverse().find((paso) => cuadro >= paso.desde);
  if (!actual) return <div style={{ height: 230 }} />;
  const entrada = spring({ frame: cuadro - actual.desde, fps, config: { damping: 11 } });
  const color = actual.color ?? COLOR.rojo;
  const numero = pasos.indexOf(actual) + 1;
  return (
    <div style={{ height: 230 }}>
      <div
        style={{
          padding: '26px 30px',
          borderRadius: 26,
          background: 'rgba(13,19,36,0.92)',
          border: `3px solid ${color}`,
          boxShadow: `0 0 60px ${color}44`,
          fontFamily: FUENTE,
          color: COLOR.blanco,
          transform: `scale(${0.7 + entrada * 0.3}) rotate(${(1 - entrada) * 4}deg)`,
          opacity: entrada,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div
            style={{
              minWidth: 60,
              height: 60,
              borderRadius: 18,
              background: color,
              color: COLOR.fondo,
              fontSize: 34,
              fontWeight: 900,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {actual.icono ?? numero}
          </div>
          <div style={{ fontSize: 46, fontWeight: 900, color, lineHeight: 1.05 }}>
            {actual.titulo}
          </div>
        </div>
        {actual.detalle && (
          <div style={{ fontSize: 32, marginTop: 14, lineHeight: 1.3, color: '#e2e8f0' }}>
            {actual.detalle}
          </div>
        )}
      </div>
    </div>
  );
};
