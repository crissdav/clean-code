// Datos del guion (docs/guion_video.md) que usa el video: integrantes, escenas grabadas y la
// duración de cada parte. Si cambia el guion, se cambia aquí y en ningún otro archivo.
import { MEDIOS } from './medios';

export const CUADROS_POR_SEGUNDO = 30;
export const CUADROS_DE_TRANSICION = 15;
// Pausa al final de cada grabación, para que la última palabra no se corte con la transición.
const SEGUNDOS_DE_RESPIRO = 0.6;

// Se muestra al final del video. Se completa cuando el repositorio tenga su URL definitiva.
export const URL_DEL_REPOSITORIO = 'github.com/crissdav/clean-code';

export interface Medio {
  archivo: string;
  segundos: number;
}

export interface Integrante {
  clave: string;
  nombre: string;
  corto: string;
  area: string;
  presentacion: string;
  leccion: string;
}

// Mismo orden que los colores de EQUIPO en Persona.tsx.
export const INTEGRANTES: Integrante[] = [
  {
    clave: 'leandro',
    nombre: 'Cristopher Leandro Dávila',
    corto: 'Leandro',
    area: 'Repositorio, Docker e integración',
    presentacion:
      'Soy Cristopher Leandro Dávila; coordiné el repositorio, Docker y la integración.',
    leccion: "Aprendí que 'en mi computadora funciona' no es una prueba.",
  },
  {
    clave: 'lourdes',
    nombre: 'Lourdes Lopez',
    corto: 'Lourdes',
    area: 'Investigación y refactorización',
    presentacion: 'Soy Lourdes Lopez; investigué el tema y refactoricé los casos.',
    leccion: 'Aprendí que refactorizar sin una prueba es adivinar.',
  },
  {
    clave: 'juan',
    nombre: 'Juan Guevara',
    corto: 'Juan',
    area: 'Guía de estilo y verificación',
    presentacion: 'Soy Juan Guevara; armé la guía de estilo y las herramientas de verificación.',
    leccion:
      'Aprendí que una regla del linter también se prueba: puede verse activa sin revisar nada.',
  },
  {
    clave: 'nicole',
    nombre: 'Nicole Diaz',
    corto: 'Nicole',
    area: 'Backend por capas y templates',
    presentacion: 'Soy Nicole Diaz; desarrollé el backend por capas y sus templates.',
    leccion: 'Aprendí que un caso raro, como el 31 de enero, encuentra errores que nadie ve.',
  },
  {
    clave: 'nicol',
    nombre: 'Nicol Vasquez',
    corto: 'Nicol',
    area: 'Interfaz en React',
    presentacion: 'Soy Nicol Vasquez; desarrollé la interfaz en React y su template.',
    leccion:
      'Aprendí que proteger solo la pantalla es como cerrar la puerta y dejar la ventana abierta: la seguridad va en el backend.',
  },
];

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
