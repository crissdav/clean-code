import { AbsoluteFill, interpolate, random, useCurrentFrame } from 'remotion';
import { COLOR } from './tema';

const PARTICULAS = Array.from({ length: 26 }, (_, indice) => ({
  x: random(`x${indice}`) * 1920,
  y: random(`y${indice}`) * 1080,
  tamano: 3 + random(`t${indice}`) * 6,
  velocidad: 0.3 + random(`v${indice}`) * 0.8,
  color: [COLOR.verde, COLOR.cian, COLOR.violeta][indice % 3],
}));

// Fondo común: degradado azul noche, manchas de color que se mueven y partículas que suben.
export const Fondo = ({ tinte = 'normal' }: { tinte?: 'normal' | 'alerta' }) => {
  const cuadro = useCurrentFrame();
  const giro = cuadro / 60;
  const alerta = tinte === 'alerta';
  return (
    <AbsoluteFill
      style={{ background: `linear-gradient(160deg, ${COLOR.fondo2} 0%, ${COLOR.fondo} 60%)` }}
    >
      <AbsoluteFill
        style={{
          background: `radial-gradient(700px 500px at ${30 + Math.sin(giro) * 10}% ${25 + Math.cos(giro) * 8}%, ${alerta ? 'rgba(239,68,68,0.35)' : 'rgba(34,197,94,0.28)'} 0%, transparent 70%),
            radial-gradient(800px 600px at ${75 + Math.cos(giro) * 8}% ${80 + Math.sin(giro) * 6}%, rgba(167,139,250,0.22) 0%, transparent 70%)`,
        }}
      />
      {PARTICULAS.map((particula, indice) => (
        <div
          key={indice}
          style={{
            position: 'absolute',
            left: particula.x,
            top: ((particula.y - cuadro * particula.velocidad * 2 + 1200) % 1200) - 60,
            width: particula.tamano,
            height: particula.tamano,
            borderRadius: '50%',
            background: particula.color,
            opacity: 0.35,
            filter: 'blur(1px)',
          }}
        />
      ))}
      <AbsoluteFill
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.035) 1px, transparent 1px)',
          backgroundSize: '90px 90px',
          backgroundPosition: `0px ${(cuadro * 0.8) % 90}px`,
          maskImage: 'radial-gradient(ellipse at center, black 20%, transparent 75%)',
          opacity: interpolate(cuadro, [0, 20], [0, 1], { extrapolateRight: 'clamp' }),
        }}
      />
    </AbsoluteFill>
  );
};
