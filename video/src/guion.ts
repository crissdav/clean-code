// Datos del guion (docs/guion_video.md) que usa el video: escenas grabadas y la duración de cada
// parte. Los textos que se dicen están en textos.ts.
import { MEDIOS } from './medios';
import { INTEGRANTES, type Frase, type Integrante } from './textos';

export { INTEGRANTES, type Integrante };

export const CUADROS_POR_SEGUNDO = 30;
export const CUADROS_DE_TRANSICION = 15;
// Pausa al final de cada grabación, para que la última palabra no se corte con la transición.
const SEGUNDOS_DE_RESPIRO = 0.6;

// Se muestra al final del video. Se completa cuando el repositorio tenga su URL definitiva.
export const URL_DEL_REPOSITORIO = 'github.com/crissdav/clean-code';

export interface Medio {
  archivo: string;
  segundos: number;
  /** Narración de Claude generada con generarVoces.mjs (no es la grabación del integrante). */
  sintetica?: boolean;
  /** Subtítulos de la voz generada, en cuadros desde el inicio del audio. */
  frases?: Frase[];
}

export interface EscenaGrabada {
  numero: number;
  clip: string;
  integrante: string;
  titulo: string;
  sobreimpreso: string;
  queGrabar: string;
  texto: string;
  segundosDelGuion: number;
}

// Escenas que graba un integrante con su voz y su pantalla (🎤 en el guion).
export const ESCENAS_GRABADAS: EscenaGrabada[] = [
  {
    numero: 4,
    clip: 'escena04',
    integrante: 'lourdes',
    titulo: 'Medir el problema',
    sobreimpreso: '58 violaciones antes de refactorizar',
    queGrabar: 'Terminal con npm run medir-casos, enfocando la columna "antes".',
    texto:
      'No queríamos decir "este código es feo" sin pruebas. Por eso medimos: antes de refactorizar hay 58 violaciones en total, una función de 34 líneas y 13 líneas duplicadas en el segundo caso.',
    segundosDelGuion: 45,
  },
  {
    numero: 5,
    clip: 'escena05',
    integrante: 'juan',
    titulo: 'Los estándares que adoptamos',
    sobreimpreso: '35 reglas · 22 verificadas automáticamente',
    queGrabar: 'GUIA_ESTILO.md, eslint.config.js y npm run verificar fallando a propósito.',
    texto:
      'Nuestra guía tiene 35 reglas, cada una con un código y una razón. Lo que puede revisar una máquina no se le deja a una persona: 22 reglas las comprueban ESLint, Prettier, TypeScript y jscpd.',
    segundosDelGuion: 60,
  },
  {
    numero: 7,
    clip: 'escena07',
    integrante: 'nicole',
    titulo: 'Arquitectura y templates',
    sobreimpreso: 'Presentación · Negocio · Datos',
    queGrabar: 'Carpetas api/, negocio/ y datos/; el import de Express en rojo; plantillas/.',
    texto:
      'Imagínense el gimnasio por dentro: la API es la recepcionista, el negocio es el entrenador que sabe las reglas y los datos son el archivador.',
    segundosDelGuion: 75,
  },
  {
    numero: 8,
    clip: 'escena08',
    integrante: 'nicol',
    titulo: 'La aplicación funcionando',
    sobreimpreso: 'La vitrina, la puerta y la recepción',
    queGrabar: 'Landing, login incorrecto y correcto, registrar, error de validación y alerta.',
    texto:
      'Nicole les mostró el gimnasio por dentro; yo les muestro la puerta, o sea, lo que ve la gente. Esta landing es la vitrina del gym.',
    segundosDelGuion: 75,
  },
  {
    numero: 9,
    clip: 'escena09',
    integrante: 'leandro',
    titulo: 'Verificación automática',
    sobreimpreso: 'Una sola orden verifica todo · 111 pruebas',
    queGrabar: 'docker compose run --rm calidad en verde, la prueba de infraestructura y Actions.',
    texto:
      'Todo corre en Docker, así que funciona igual en las cinco computadoras. Con una sola orden se revisa el formato, el linter, los tipos, la duplicación y las pruebas.',
    segundosDelGuion: 60,
  },
];

// Segunda parte de la escena 6: Lourdes explica las pruebas con su voz y su pantalla.
export const CLIP_DE_LA_ESCENA6: EscenaGrabada = {
  numero: 6,
  clip: 'escena06-lourdes',
  integrante: 'lourdes',
  titulo: 'Refactorizar sin romper',
  sobreimpreso: '58 → 0 violaciones',
  queGrabar: 'Pantalla con casos.test.ts en verde.',
  texto:
    'Antes de tocar nada, escribimos pruebas que comparan el resultado de la versión antigua con la nueva. Son 16 pruebas, y mientras estén en verde sabemos que no rompimos nada.',
  segundosDelGuion: 20,
};

export function buscarIntegrante(clave: string): Integrante {
  const integrante = INTEGRANTES.find((candidato) => candidato.clave === clave);
  if (!integrante) throw new Error(`No existe el integrante ${clave}`);
  return integrante;
}

export function colorDe(clave: string): number {
  return INTEGRANTES.findIndex((integrante) => integrante.clave === clave);
}

/** Devuelve el audio o clip grabado con esa clave (por ejemplo, "clips/escena04"), si existe. */
export function buscarMedio(clave: string): Medio | undefined {
  return MEDIOS[clave];
}

/** Cuadros que dura una parte: lo que dure su grabación o, si aún no existe, los segundos dados. */
export function cuadrosDe(clave: string, segundosSinGrabacion: number): number {
  const medio = buscarMedio(clave);
  const segundos = medio ? medio.segundos + SEGUNDOS_DE_RESPIRO : segundosSinGrabacion;
  return Math.ceil(segundos * CUADROS_POR_SEGUNDO);
}

/** Una animación narrada dura lo que su animación o, si la narración es más larga, lo que dure esta. */
export function cuadrosNarrados(claveDelAudio: string, cuadrosDeLaAnimacion: number): number {
  return Math.max(cuadrosDeLaAnimacion, cuadrosDe(claveDelAudio, 0));
}
