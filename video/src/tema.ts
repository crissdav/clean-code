import { loadFont as cargarInter } from '@remotion/google-fonts/Inter';
import { loadFont as cargarMono } from '@remotion/google-fonts/JetBrainsMono';

export const { fontFamily: FUENTE } = cargarInter('normal', {
  weights: ['400', '600', '800', '900'],
  subsets: ['latin'],
});
export const { fontFamily: MONO } = cargarMono('normal', {
  weights: ['400', '700'],
  subsets: ['latin'],
});

// Paleta: azul noche de fondo, verde FitSelva como color principal y acentos vivos.
export const COLOR = {
  fondo: '#0a0f1f',
  fondo2: '#121a33',
  verde: '#22c55e',
  verdeVivo: '#4ade80',
  verdeSuave: '#bbf7d0',
  ambar: '#fbbf24',
  rojo: '#fb7185',
  rojoFuerte: '#ef4444',
  azul: '#60a5fa',
  violeta: '#a78bfa',
  cian: '#22d3ee',
  blanco: '#ffffff',
  gris: '#a5b4cf',
  editor: '#0d1324',
  borde: 'rgba(255,255,255,0.14)',
};
