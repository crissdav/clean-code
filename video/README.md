# Video del Tema 3 (Remotion)

El video se arma con [Remotion](https://www.remotion.dev/) (React + TypeScript) a partir de
[`docs/guion_video.md`](../docs/guion_video.md). Tiene las 10 escenas del guion:

| Escena                      | Cómo se hace                                                   | Estado                |
| --------------------------- | -------------------------------------------------------------- | --------------------- |
| 1 · Portada                 | Animación + narración                                          | Animada               |
| 2 · El equipo               | Un clip de cada integrante (🎤)                                | Faltan los 5 clips    |
| 3 · El problema             | Animación + narración (código real de `casos_refactorizacion`) | Animada               |
| 4, 5, 7, 8, 9               | Clip del integrante (🎤) con su nombre y el texto del guion    | Faltan los clips      |
| 6 · Refactorizar sin romper | Animación + narración, y luego el clip de Lourdes (🎤)         | Animada; falta clip   |
| 10 · Cierre                 | Animación + narración, la lección de cada uno (🎤) y "Gracias" | Animada; faltan clips |

Mientras falte un clip, su lugar muestra qué grabar, quién lo graba, qué decir y con qué nombre
guardarlo. Sin audios ni clips, el video dura unos 9 minutos.

## Cómo usarlo

```bash
cd video
npm install          # solo la primera vez
npm run estudio      # abre el editor en el navegador para ver las escenas
npm run render       # genera out/video-completo.mp4 (Full HD)
npm run render:escena Escena6 out/escena6.mp4   # una sola composición, para revisarla rápido
npm run codigo       # vuelve a copiar el código de casos_refactorizacion/*/antes.ts
```

## Audios y clips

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
| `src/guion.ts`                         | Integrantes, escenas grabadas, textos y duraciones           |
| `src/VideoCompleto.tsx`                | Las 10 escenas en orden, con sus transiciones                |
| `src/Escena1.tsx`, `Escena3.tsx`       | Portada y el problema (los tres casos)                       |
| `src/Escena6.tsx`, `Escena10.tsx`      | Antes y después, y el cierre con las lecciones               |
| `src/Escena2.tsx`, `EscenaGrabada.tsx` | Escenas con clips: rótulo con el nombre y texto sobreimpreso |
| `src/Grabacion.tsx`                    | Reproduce un clip o una narración, o avisa que falta         |
| `src/Persona.tsx`                      | Personajes animados (escribiendo, frustrado, feliz…)         |
| `src/Editor.tsx`, `Llamada.tsx`        | Editor de código con colores y globos que explican           |
| `src/Subtitulos.tsx`, `Ritmo.ts`       | Subtítulos de la narración y su ritmo                        |
| `src/medios.ts`, `src/codigo.ts`       | Generados con `npm run medios` y `npm run codigo`            |

`out/` está en `.gitignore`: el video final se sube a YouTube o Drive (T25), no al repositorio.
