import { createContext } from 'react';

// Cuántas veces más lenta va la narración grabada que la animación (1 = igual). Los subtítulos
// estiran sus tiempos con este valor para seguir a la voz cuando el audio dura más.
export const Ritmo = createContext(1);
