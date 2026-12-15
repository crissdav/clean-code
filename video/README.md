# Video del Tema 3 (Remotion)

El video se arma con [Remotion](https://www.remotion.dev/) (React + TypeScript) a partir de
[`docs/guion_video.md`](../docs/guion_video.md). Tiene las 10 escenas del guion:

| Escena                      | Cómo se hace                                                   | Estado             |
| --------------------------- | -------------------------------------------------------------- | ------------------ |
| 1 · Portada                 | Animación + narración                                          | Animada, con voz   |
| 2 · El equipo               | Claude presenta a cada integrante y lo que hizo                | Narrada por Claude |
| 3 · El problema             | Animación + narración (código real de `casos_refactorizacion`) | Animada, con voz   |
| 4, 5, 7, 8, 9               | Claude narra la parte de cada integrante, con su nombre        | Narrada por Claude |
| 6 · Refactorizar sin romper | Animación + narración, y luego el clip de Lourdes (🎤)         | Animada, con voz   |
| 10 · Cierre                 | Animación + narración, la lección de cada uno (🎤) y "Gracias" | Animada, con voz   |

El video dura 8:22. Lo narra Claude con una sola voz de IA: se presenta al inicio, nombra a cada
integrante con lo que hizo y, en el cierre, dice quiénes hicieron el trabajo. En las partes de cada
integrante se ve su personaje con subtítulos y la marca "🔊 Narra Claude · voz IA". Si alguien graba
su clip real, ese reemplaza a la narración y la marca desaparece. Si falta un
archivo, su lugar muestra qué grabar, quién lo graba, qué decir y con qué nombre guardarlo.

## Cómo usarlo

```bash
cd video
npm install          # solo la primera vez
npm run voces        # genera la narración de Claude (necesita internet y Python)
npm run estudio      # abre el editor en el navegador para ver las escenas
npm run render       # genera out/video-completo.mp4 (Full HD)
npm run render:escena Escena6 out/escena6.mp4   # una sola composición, para revisarla rápido
npm run codigo       # vuelve a copiar el código de casos_refactorizacion/*/antes.ts
npm run voces:vertical   # narración del video vertical (una pasada por escena)
npm run render:vertical  # genera out/video-vertical.mp4 (1080 × 1920)
```

## Video vertical

`VideoVertical` es un resumen de un minuto en formato 1080 × 1920 para Reels, TikTok o Shorts, con
la misma voz: el problema, la guía, la refactorización, la aplicación, el equipo y el cierre. Cada
objeto entra animado (contadores, un gráfico de anillo con las 22 reglas automáticas, barras que se
encogen de antes a después y las 111 pruebas que se van poniendo en verde). Los textos están en
`src/textosVertical.ts`; cada escena se lee de corrido en una sola pasada para que la voz suene
fluida, y edge-tts indica dónde empieza cada oración para colocar los subtítulos
(`public/vertical/narracion.json`).

## Narración de Claude

`npm run voces` genera la narración con [edge-tts](https://github.com/rany2/edge-tts), que usa
las voces neuronales de Microsoft: una sola voz de varón, `es-MX-JorgeNeural`, un 15 % más rápida
(`NARRADOR` en `src/textos.ts`). Antes, una vez: `pip install edge-tts`. Necesita internet y
envía los textos del guion, con los nombres del equipo, al servicio de Microsoft. Cada frase se sintetiza aparte y se coloca en el cuadro
en que aparece su subtítulo; si una frase no entra en su tiempo, toda la escena se estira con el
mismo factor, así la animación y la voz siguen juntas. Los archivos terminan en `.tts.wav` y los
subtítulos de cada clip van en un `.tts.json` al lado. Los textos son los del guion; las siglas y
los nombres en inglés se leen con la pronunciación de `PRONUNCIACION` en `generarVoces.mjs`.

## Audios y clips reales

1. Cada archivo va en `public/audios/` o `public/clips/` con **este nombre exacto** (la extensión
   puede ser `.mp3`, `.wav`, `.m4a`, `.mp4`, `.mov` o `.webm`):

   | Archivo                                                          | Qué es                              |
   | ---------------------------------------------------------------- | ----------------------------------- |
   | `audios/escena01`, `escena03`, `escena06`, `escena10`            | Narración de las partes "Voz IA"    |
   | `clips/escena02-leandro` … `escena02-nicol`                      | Presentación de cada integrante     |
   | `clips/escena04`, `escena05`, `escena07`, `escena08`, `escena09` | Clip de la escena (🎤)              |
   | `clips/escena06-lourdes`                                         | Lourdes explica las pruebas         |
   | `clips/escena10-leandro` … `escena10-nicol`                      | La lección de cada integrante (5 s) |

2. Ejecutar `npm run medios`. Mide cada archivo y **cada escena pasa a durar lo que dura su
   grabación**; los subtítulos de las narraciones se estiran al mismo ritmo. `npm run estudio` y
   `npm run render` lo ejecutan solos.
3. Los audios y clips **no se suben al repositorio** (están en `.gitignore` porque pesan mucho):
   se comparten por Drive.

Recomendaciones para grabar: 1080p, audio limpio y sin eco, letra del editor de 16 px o más.

## Archivos

| Archivo                                | Qué tiene                                                    |
| -------------------------------------- | ------------------------------------------------------------ |
| `src/textos.ts`                        | Lo que se dice: integrantes, narración, clips y el narrador  |
| `src/guion.ts`                         | Escenas grabadas y duraciones                                |
| `generarVoces.mjs`, `voces.py`         | Generan la narración con edge-tts (`npm run voces`)          |
| `src/VideoCompleto.tsx`                | Las 10 escenas en orden, con sus transiciones                |
| `src/Escena1.tsx`, `Escena3.tsx`       | Portada y el problema (los tres casos)                       |
| `src/Escena6.tsx`, `Escena10.tsx`      | Antes y después, y el cierre con las lecciones               |
| `src/Escena2.tsx`, `EscenaGrabada.tsx` | Escenas con clips: rótulo con el nombre y texto sobreimpreso |
| `src/Grabacion.tsx`                    | Reproduce un clip, una voz o una narración, o avisa si falta |
| `src/Persona.tsx`                      | Personajes animados (escribiendo, frustrado, feliz…)         |
| `src/Editor.tsx`, `Llamada.tsx`        | Editor de código con colores y globos que explican           |
| `src/Subtitulos.tsx`, `Ritmo.ts`       | Subtítulos de la narración y su ritmo                        |
| `src/medios.ts`, `src/codigo.ts`       | Generados con `npm run medios` y `npm run codigo`            |

`out/` está en `.gitignore`: el video final se sube a YouTube o Drive (T25), no al repositorio.
