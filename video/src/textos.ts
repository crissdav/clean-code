// Todo lo que se dice en el video: integrantes, narración y lo que Claude cuenta de cada uno.
// Lo usan las escenas (subtítulos) y generarVoces.mjs (audios), así que no importa nada:
// Node lo lee directo. El texto sale de docs/guion_video.md; si cambia el guion, se cambia aquí.

/** Un tramo de subtítulo, en cuadros desde el inicio de su parte. */
export interface Frase {
  desde: number;
  hasta: number;
  texto: string;
}

export interface Integrante {
  clave: string;
  nombre: string;
  corto: string;
  area: string;
  presentacion: string;
  leccion: string;
  /** Lo que pasó y le dejó la lección (capítulo VI del informe), para la narración. */
  historia: string;
}

/** Voz neuronal de edge-tts y velocidad de lectura. */
export interface Voz {
  voz: string;
  velocidad: string;
}

// Claude narra todo el video con una sola voz, un poco más rápida que la normal.
export const NARRADOR: Voz = { voz: 'es-MX-JorgeNeural', velocidad: '+15%' };

// Mismo orden que los colores de EQUIPO en Persona.tsx.
export const INTEGRANTES: Integrante[] = [
  {
    clave: 'leandro',
    nombre: 'Cristopher Leandro Dávila',
    corto: 'Leandro',
    area: 'Repositorio, Docker e integración',
    presentacion:
      'Este es el equipo que hizo el trabajo. Cristopher Leandro Dávila coordinó el repositorio, Docker y la integración, y armó el informe y este video.',
    leccion: "Aprendí que 'en mi computadora funciona' no es una prueba.",
    historia:
      'Al clonar el proyecto en Windows, Prettier rechazó 62 archivos por los saltos de línea; ahora todo se verifica igual en Docker y en GitHub.',
  },
  {
    clave: 'lourdes',
    nombre: 'Lourdes Lopez',
    corto: 'Lourdes',
    area: 'Investigación y refactorización',
    presentacion:
      'Lourdes Lopez investigó el tema, escribió el marco teórico y refactorizó los tres casos con sus pruebas.',
    leccion: 'Aprendí que refactorizar sin una prueba es adivinar.',
    historia:
      'Gracias a sus pruebas pudo dividir la función de 34 líneas sabiendo, en cada paso, que el resultado no cambiaba.',
  },
  {
    clave: 'juan',
    nombre: 'Juan Guevara',
    corto: 'Juan',
    area: 'Guía de estilo y verificación',
    presentacion:
      'Juan Guevara armó la guía de estilo de 35 reglas y las herramientas que la verifican.',
    leccion:
      'Aprendí que una regla del linter también se prueba: puede verse activa sin revisar nada.',
    historia:
      'La regla de nombres no se aplicaba a las props, y solo lo reveló una prueba que ESLint debía rechazar.',
  },
  {
    clave: 'nicole',
    nombre: 'Nicole Diaz',
    corto: 'Nicole',
    area: 'Backend por capas y templates',
    presentacion:
      'Nicole Diaz desarrolló el backend por capas, las reglas del socio y los templates.',
    leccion: 'Aprendí que un caso raro, como el 31 de enero, encuentra errores que nadie ve.',
    historia: 'Desde entonces, cada regla se prueba también en sus bordes.',
  },
  {
    clave: 'nicol',
    nombre: 'Nicol Vasquez',
    corto: 'Nicol',
    area: 'Interfaz en React',
    presentacion:
      'Nicol Vasquez desarrolló la interfaz en React: la landing, el login y la pantalla de socios, con su template.',
    leccion:
      'Aprendí que proteger solo la pantalla es como cerrar la puerta y dejar la ventana abierta: la seguridad va en el backend.',
    historia: 'Ahora la API rechaza toda petición que no tenga una sesión válida.',
  },
];

// Narración de las escenas animadas (voz del narrador), con el cuadro en que se dice cada frase.
export const NARRACION = {
  escena01: [
    { desde: 8, hasta: 60, texto: 'Hola, soy Claude, y voy a narrar este video.' },
    {
      desde: 60,
      hasta: 150,
      texto:
        'Cuando cinco personas escriben un mismo sistema, cada una tiene su propia forma de nombrar, de ordenar y de comentar el código.',
    },
    {
      desde: 150,
      hasta: 250,
      texto: 'Con el tiempo, ese sistema se vuelve difícil de leer y de cambiar.',
    },
    {
      desde: 250,
      hasta: 370,
      texto:
        'En este video mostramos cómo nuestro equipo adoptó un estándar de codificación y cómo lo verificamos de forma automática,',
    },
    {
      desde: 370,
      hasta: 480,
      texto:
        'y qué mejoró al refactorizar código con malas prácticas, usando como caso FitSelva Gym, un gimnasio de Tingo María.',
    },
  ],
  // La escena 3 tiene cuatro partes (encabezado y tres casos); los cuadros cuentan desde cada caso.
  escena03: {
    caso1: [
      {
        desde: 10,
        hasta: 90,
        texto: 'Partimos de tres fragmentos con malas prácticas muy comunes.',
      },
      {
        desde: 90,
        hasta: 330,
        texto:
          'En el primero, una función llamada calc recibe parámetros l, d y t: nadie sabe qué calcula sin leerla entera.',
      },
    ],
    caso2: [
      {
        desde: 10,
        hasta: 165,
        texto:
          'En el segundo, la misma validación está copiada en tres funciones que manejan las clases grupales de cada socio;',
      },
      {
        desde: 165,
        hasta: 360,
        texto: 'si cambia una regla, hay que acordarse de cambiarla en los tres lugares.',
      },
    ],
    caso3: [
      {
        desde: 10,
        hasta: 150,
        texto:
          'En el tercero, una sola función valida, calcula, arma una consulta SQL concatenando texto y guarda en la base de datos,',
      },
      {
        desde: 150,
        hasta: 300,
        texto:
          'y cuando algo falla devuelve un número del -1 al -5 que nadie recuerda qué significa.',
      },
      {
        desde: 300,
        hasta: 420,
        texto: 'Hace demasiadas cosas, y además es vulnerable a inyección SQL.',
      },
    ],
  },
  escena06: [
    {
      desde: 5,
      hasta: 118,
      texto: 'Refactorizar es cambiar la estructura del código sin cambiar lo que hace.',
    },
    {
      desde: 125,
      hasta: 330,
      texto:
        'calc se dividió en calcularSubtotal, aplicarDescuento y calcularTotalConIgv, con nombres que se explican solos,',
    },
    { desde: 330, hasta: 478, texto: 'y el 1.18 pasó a ser la constante TASA_IGV.' },
    {
      desde: 485,
      hasta: 660,
      texto: 'La validación duplicada quedó en una sola función, validarMovimiento,',
    },
    {
      desde: 660,
      hasta: 838,
      texto: 'y la compra de paquete y la bonificación, que eran idénticas, se unieron en una.',
    },
    {
      desde: 845,
      hasta: 1040,
      texto:
        'Y la función larga de 34 líneas se dividió en pasos pequeños: la más larga ahora tiene 15,',
    },
    {
      desde: 1040,
      hasta: 1228,
      texto: 'los errores son excepciones con mensaje y la consulta SQL es parametrizada.',
    },
  ],
  escena10: [
    { desde: 5, hasta: 90, texto: 'Respondimos tres preguntas.' },
    {
      desde: 90,
      hasta: 250,
      texto: 'Qué estándares adoptamos: una guía de 35 reglas basada en código limpio.',
    },
    {
      desde: 250,
      hasta: 420,
      texto: 'Cómo los verificamos: con herramientas automáticas que corren en Docker y en GitHub.',
    },
    {
      desde: 420,
      hasta: 655,
      texto:
        'Y qué mejoró: el código refactorizado pasó de 58 violaciones a cero, con menos duplicación y funciones más cortas, sin cambiar su comportamiento.',
    },
  ],
} satisfies Record<string, Frase[] | Record<string, Frase[]>>;

/** Lo que Claude cuenta en la escena de cada integrante (escenas 4 a 9), según el guion. */
export const LOCUCIONES: { clip: string; integrante: string; texto: string }[] = [
  {
    clip: 'escena04',
    integrante: 'lourdes',
    texto:
      'Lourdes muestra cómo se midió el problema. El equipo no quería decir "este código es feo" sin pruebas, así que lo midió. Un script pasa el linter de la guía sobre cada caso: antes de refactorizar hay 58 violaciones en total, una función de 34 líneas y 13 líneas duplicadas en el segundo caso. Lo que más se repite son los números mágicos, con 13 casos, y los console.log para avisar errores, con 10. Ese es el punto de partida.',
  },
  {
    clip: 'escena05',
    integrante: 'juan',
    texto:
      'Juan presenta la guía de estilo. Tiene 35 reglas: nombres, formato, funciones, comentarios, diseño, arquitectura, seguridad, React, pruebas y Git. Cada una tiene un código, como R-E01, y una razón. Los límites salen de Clean Code de Robert Martin: funciones de máximo 40 líneas, complejidad de 5 y cuatro parámetros como máximo. El criterio fue: lo que puede revisar una máquina, no se le deja a una persona. Por eso 22 reglas las comprueban ESLint, Prettier, TypeScript y jscpd, incluso que la capa de negocio no dependa de Express. Y para confiar en el verificador, Juan también lo probó: si alguien desactiva una regla, una prueba falla y npm run verificar se pone en rojo.',
  },
  {
    clip: 'escena06-lourdes',
    integrante: 'lourdes',
    texto:
      'Antes de tocar nada, Lourdes escribió pruebas que comparan el resultado de la versión antigua con la nueva, con datos correctos y también con datos inválidos. Son 16 pruebas, y mientras estén en verde, nada se rompió. Al terminar, las violaciones bajaron de 58 a cero.',
  },
  {
    clip: 'escena07',
    integrante: 'nicole',
    texto:
      'Nicole explica el sistema por dentro, como si fuera el gimnasio. Hay una recepción, un entrenador que sabe todas las reglas y un archivador donde se guardan las fichas. El sistema está armado igual: por capas. La API es la recepcionista: recibe el pedido, se lo pasa a quien corresponde y devuelve la respuesta, sin decidir nada. El negocio es el entrenador: sabe que el DNI tiene 8 dígitos, que hay que tener mínimo 14 años y cuánto cuesta cada plan. Las reglas viven ahí, y en ningún otro lado. Los datos son el archivador: solo guardan y sacan fichas, sin opinar. Si alguien mete Express en el negocio, ESLint lo marca en rojo al instante: las capas no las cuida la buena voluntad, las cuida una máquina. Y los templates son como un molde de galletas: para registrar clases grupales, se copia el molde, se cambia el nombre y listo, ya cumple la guía, con sus pruebas. Por cierto, el entrenador antes contaba mal: si alguien se inscribía el 31 de enero, le regalaba tres días gratis. Una prueba lo descubrió y ya está corregido. Así, aunque sean cinco programando, el código parece escrito por una sola persona.',
  },
  {
    clip: 'escena08',
    integrante: 'nicol',
    texto:
      'Nicol muestra la puerta del gimnasio: lo que ve la gente. La landing es la vitrina, y sus precios no están escritos en la pantalla: se los pide al backend, así que se cambian en un solo sitio. Al sistema solo entra el personal. Con una contraseña equivocada la puerta no se abre, y el mensaje ni siquiera dice qué falló, para no dar pistas. Con la correcta, el sistema entrega un token, como la pulsera de un concierto: con él se pasa a todas las zonas sin volver a identificarse. Al registrar un socio, el sistema calcula solo cuándo vence. ¿Un DNI de tres números y doce años? Rechazado, y no lo rechaza la pantalla: lo rechaza la capa de negocio. El cartel amarillo avisa qué planes vencen en siete días o menos. Al salir, se corta la pulsera. Y un detalle por dentro: solo una pieza del código habla con el backend; si otra lo intenta, ESLint la marca en rojo.',
  },
  {
    clip: 'escena09',
    integrante: 'leandro',
    texto:
      'Leandro muestra la verificación automática. Todo corre en Docker, así que funciona igual en las cinco computadoras. Con una sola orden se revisa el formato, el linter, los tipos, la duplicación y las 111 pruebas. GitHub Actions repite esa verificación en cada push. Y para que nadie la cambie por error en un solo lugar, una prueba comprueba que la computadora, Docker y GitHub Actions ejecutan exactamente la misma verificación con la misma versión de Node. El historial muestra el aporte de cada integrante.',
  },
];

/** Despedida de Claude, sobre el "¡Gracias!" del final. */
export const CIERRE =
  'Este trabajo lo hicieron Cristopher Leandro Dávila, Lourdes Lopez, Juan Guevara, Nicole Diaz y Nicol Vasquez, para el curso de Diseño Detallado de Software de la UNAS. Yo soy Claude, y fui el narrador de este video. ¡Gracias por vernos!';

// Cuadros que dura cada animación narrada sin estirar (la escena 3, por partes). Si la voz no
// entra en el tiempo de una frase, generarVoces.mjs estira toda la escena con el mismo factor.
export const CUADROS_SIN_ESTIRAR = {
  escena01: 480,
  escena03: [90, 330, 360, 420],
  escena06: 1410,
  escena10: 660,
};
