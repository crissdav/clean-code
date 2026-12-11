# Video del Tema 3 (Remotion)

Animaciones del video hechas con [Remotion](https://www.remotion.dev/) (React + TypeScript),
a partir de [`docs/guion_video.md`](../docs/guion_video.md). Por ahora incluye la **parte 1**:
escena 1 (portada) y escena 3 (el problema, con el código real de `casos_refactorizacion/`).

## Cómo usarlo

```bash
cd video
npm install          # solo la primera vez
npm run estudio      # abre el editor en el navegador para ver y ajustar las escenas
npm run render       # genera out/parte1.mp4 (Full HD, unos 54 s)
npm run codigo       # vuelve a copiar el código de casos_refactorizacion/*/antes.ts
```

## Archivos

| Archivo              | Qué tiene                                                          |
| -------------------- | ------------------------------------------------------------------ |
| `src/Raiz.tsx`       | Orden de las escenas, duración y transiciones                      |
| `src/Escena1.tsx`    | Cinco personas, el código que se enreda y la portada               |
| `src/Escena3.tsx`    | Los tres casos del problema                                        |
| `src/Persona.tsx`    | Personajes animados (escribiendo, frustrado, confundido, feliz…)   |
| `src/Editor.tsx`     | Editor de código con colores, subrayados y cámara que sigue líneas |
| `src/Subtitulos.tsx` | Subtítulos de la voz de IA                                         |
| `src/tema.ts`        | Colores y fuentes                                                  |
| `src/codigo.ts`      | Código de los casos (generado con `npm run codigo`)                |

`out/` está en `.gitignore`: el video final se sube a YouTube o Drive (T25), no al repositorio.
