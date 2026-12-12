// Lo que dice Claude en el video vertical (1080 × 1920, para Reels, TikTok o Shorts). Como
// textos.ts, no importa nada: lo leen generarVozVertical.mjs (audios) y VideoVertical.tsx.
// Cada escena se lee de corrido (una sola pasada, para que la voz sea fluida) y cada oración es un
// subtítulo; "leido" es cómo se pronuncia cuando no coincide con lo escrito.

export interface OracionVertical {
  texto: string;
  leido?: string;
}

export interface EscenaVertical {
  clave: string;
  oraciones: OracionVertical[];
}

export const ESCENAS_VERTICALES: EscenaVertical[] = [
  {
    clave: 'gancho',
    oraciones: [
      { texto: 'Hola, soy Claude, y voy a narrar este video.' },
      { texto: 'En un minuto, cómo un equipo de la UNAS dejó su código limpio.' },
    ],
  },
  {
    clave: 'problema',
    oraciones: [
      { texto: 'Cinco personas escribían la misma fecha de cinco formas distintas.' },
      {
        texto: 'Y los tres casos de ejemplo sumaban 58 violaciones de las reglas.',
        leido: 'Y los tres casos de ejemplo sumaban cincuenta y ocho violaciones de las reglas.',
      },
    ],
  },
  {
    clave: 'guia',
    oraciones: [
      {
        texto: 'Por eso escribieron una guía de 35 reglas.',
        leido: 'Por eso escribieron una guía de treinta y cinco reglas.',
      },
      {
        texto: '22 las revisa una máquina: ESLint, Prettier, TypeScript y jscpd.',
        leido:
          'Veintidós las revisa una máquina: i es lint, prítier, taip escript y jota ese ce pe de.',
      },
    ],
  },
  {
    clave: 'refactorizacion',
    oraciones: [
      { texto: 'Luego refactorizaron los tres casos, con una prueba antes de cada cambio.' },
      {
        texto: 'Las violaciones bajaron de 58 a 0, y la función más larga, de 34 a 15 líneas.',
        leido:
          'Las violaciones bajaron de cincuenta y ocho a cero, y la función más larga, de treinta y cuatro a quince líneas.',
      },
    ],
  },
  {
    clave: 'aplicacion',
    oraciones: [
      {
        texto: 'El resultado: una aplicación para FitSelva Gym, en capas.',
        leido: 'El resultado: una aplicación para Fit Selva Yim, en capas.',
      },
      {
        texto: 'React, Express y SQLite, con 111 pruebas en verde.',
        leido: 'Riact, Express y es cu lait, con ciento once pruebas en verde.',
      },
    ],
  },
  {
    clave: 'equipo',
    oraciones: [
      {
        texto:
          'Lo hicieron Cristopher Leandro Dávila, Lourdes Lopez, Juan Guevara, Nicole Diaz y Nicol Vasquez.',
      },
    ],
  },
  {
    clave: 'cierre',
    oraciones: [{ texto: 'Yo fui Claude, el narrador.' }, { texto: '¡Gracias por ver!' }],
  },
];
