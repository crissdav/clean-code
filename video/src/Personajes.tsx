import { AbsoluteFill } from 'remotion';
import { Fondo } from './Fondo';
import { EQUIPO, Persona, type Estado } from './Persona';

const ESTADOS: Estado[] = ['escribiendo', 'frustrado', 'confundido', 'feliz', 'agobiado'];

// Muestra de los personajes en cada estado, para revisar el diseño.
export const Personajes = () => (
  <AbsoluteFill>
    <Fondo />
    <AbsoluteFill
      style={{ flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center' }}
    >
      {ESTADOS.map((estado, indice) => (
        <Persona
          key={estado}
          aspecto={EQUIPO[indice]}
          estado={estado}
          conLaptop={estado === 'escribiendo'}
        />
      ))}
    </AbsoluteFill>
  </AbsoluteFill>
);
