# Plan de trabajo · Tema 3: Código limpio y estándares de codificación

Versión del 10 de diciembre de 2026

## Qué entregamos

El tema 3 pide tres productos (miniproducto, video e informe) que valen 65 de los 100 puntos; los otros 35 son profundidad de la investigación (25) y trabajo en equipo (10).

| Producto                   | Partes que pide la guía                                                                                                                                                                                                                                           | Peso                           | Punto de partida                                                                                                             |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------ | ---------------------------------------------------------------------------------------------------------------------------- |
| Miniproducto (repositorio) | Guía de estilo del equipo · templates de código por capa (presentación, negocio, datos) · CRUD que los use · README de instalación · historial de commits con el aporte de cada integrante · coherencia con los diseños de datos y GUI de las unidades anteriores | 25 %                           | Borrador listo en `agrotienda.zip` (TypeScript: React + Node/Express + SQLite): 38 pruebas y `npm run verificar` sin errores |
| Casos de refactorización   | 2 o 3 fragmentos con malas prácticas (nombres ambiguos, duplicación, funciones largas), antes y después                                                                                                                                                           | dentro de investigación (25 %) | 3 casos listos en TypeScript, con pruebas y métricas (58 → 0 violaciones)                                                    |
| Video tutorial             | 8 a 12 min en 5 partes: presentación, problema, enfoque, demostración, cierre · todos con voz y cámara                                                                                                                                                            | 20 %                           | Guion en `docs/guion_video.md`                                                                                               |
| Informe                    | 9 secciones, 10 a 15 páginas, APA: carátula, introducción, marco teórico, caso, desarrollo, miniproducto, resultados, referencias, anexos                                                                                                                         | 20 %                           | Borrador completo en el documento "Informe de investigación · Tema 3" (faltan nombres, 3 capturas y enlaces)                 |

El informe debe responder las tres preguntas guía: qué estándares adoptamos y por qué, cómo verificamos que el código los cumple, y qué código refactorizamos y qué mejoró.

**Importante:** el borrador no tiene historial de Git a propósito. Cada integrante sube su propia parte con sus commits, porque la guía evalúa el aporte individual en el historial.

## Roles

Cada integrante es dueño de un área de punta a punta: su código y sus commits, su sección del informe y su parte del video. Así el aporte de cada uno se ve en los tres productos.

| Integrante                                      | Área                                     | En el repositorio                                                                                                     | En el informe                                                                        | En el video                                                     |
| ----------------------------------------------- | ---------------------------------------- | --------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ | --------------------------------------------------------------- |
| Dávila Isidro, Cristopher Leandro (coordinador) | Guía de estilo y verificación            | `GUIA_ESTILO.md`, `eslint.config.js`, `.prettierrc.json`, `.jscpd.json`, `package.json`, integración continua, README | 1. Introducción · 4.1 Estándares · 4.2 Verificación · integrar y revisar formato APA | 1. Presentación (1 min)                                         |
| Lopez González, Lourdes Xiomara                 | Investigación y casos de refactorización | `casos_refactorizacion/`, `scripts/medirCasos.mjs`                                                                    | 2. Marco teórico · 4.3 Casos antes y después                                         | 2. Problema (2 min)                                             |
| Guevara Cuchilla, Juan Alfredo                  | Negocio y API (backend)                  | `backend/src/negocio/`, `backend/src/api/`, `negocio.plantilla.ts`, `api.plantilla.ts`, pruebas del backend           | 3. Caso de negocio · 5.2 Pruebas                                                     | 3. Enfoque (3 min, con Leandro)                                 |
| Diaz Guzman, Nicole Geraldine                   | Capa de datos (backend)                  | `backend/src/datos/`, `datos.plantilla.ts`; alinear la tabla con el modelo de datos de las unidades anteriores        | 5.1 Diseño y diagrama de capas · 7. Referencias                                      | 4. Demostración: código (1,5 min)                               |
| Vasquez Serafin, Nicol Angely                   | Capa de presentación (React)             | `frontend/src/`, `presentacion.plantilla.tsx`, pruebas del frontend; alinear las pantallas con el prototipo GUI       | 5.3 Capturas · 6. Resultados y conclusiones · 8. Anexos                              | 4. Demostración: app en ejecución (1,5 min) · edición del video |

La revisión de código es cruzada: cada cambio lo aprueba otro integrante con la lista de revisión de la guía (sección 9). Propuesta de parejas: Leandro revisa a Lourdes, Lourdes a Juan, Juan a Nicole, Nicole a Nicol y Nicol a Leandro. El cierre del video (1 min) lo hacen los cinco, una lección aprendida cada uno.

## Tareas

18 tareas en 5 fases; cada una tiene un solo responsable y dice de qué tarea depende para que nadie quede esperando sin saberlo.

| #   | Tarea                                                                                                                                                           | Responsable     | Depende de  | Fase               | Estado    |
| --- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------- | ----------- | ------------------ | --------- |
| 1   | Confirmar el caso de negocio asignado; si no es AgroTienda, decidir cómo adaptar el borrador (la tecnología ya está decidida: TypeScript, React, Node y Docker) | Todos (reunión) | —           | F0 Acuerdos        | Pendiente |
| 2   | Crear el repositorio en GitHub, agregar a los 5 y subir la estructura base y el README                                                                          | Leandro Dávila  | 1           | F0 Acuerdos        | Pendiente |
| 3   | Leer y fichar fuentes: Martin (2009), documentación de ESLint, TypeScript y React, Fowler (2018), ISO/IEC 25010                                                 | Lourdes Lopez   | 1           | F1 Investigación   | Pendiente |
| 4   | Revisar la guía de estilo con el equipo y aprobar las reglas y sus límites                                                                                      | Leandro Dávila  | 1           | F1 Investigación   | Pendiente |
| 5   | Subir `eslint.config.js`, `npm run verificar` y la integración continua                                                                                         | Leandro Dávila  | 2, 4        | F2 Construcción    | Pendiente |
| 6   | Capas de negocio y API del backend, sus templates y sus pruebas                                                                                                 | Juan Guevara    | 2, 4        | F2 Construcción    | Pendiente |
| 7   | Capa de datos y su template, alineada con el modelo de datos de unidades anteriores                                                                             | Nicole Diaz     | 6           | F2 Construcción    | Pendiente |
| 8   | Frontend en React y su template, alineada con el prototipo GUI                                                                                                  | Nicol Vasquez   | 6           | F2 Construcción    | Pendiente |
| 9   | Casos de refactorización con código del propio caso, pruebas y métricas                                                                                         | Lourdes Lopez   | 3, 5        | F2 Construcción    | Pendiente |
| 10  | Revisión cruzada de código y `verificar.sh` en verde en `main`                                                                                                  | Todos           | 5 a 9       | F2 Construcción    | Pendiente |
| 11  | Informe: introducción, 4.1 y 4.2                                                                                                                                | Leandro Dávila  | 4, 5        | F3 Informe y video | Pendiente |
| 12  | Informe: marco teórico y 4.3                                                                                                                                    | Lourdes Lopez   | 3, 9        | F3 Informe y video | Pendiente |
| 13  | Informe: caso de negocio y 5.2                                                                                                                                  | Juan Guevara    | 6           | F3 Informe y video | Pendiente |
| 14  | Informe: 5.1 diseño y referencias APA                                                                                                                           | Nicole Diaz     | 7           | F3 Informe y video | Pendiente |
| 15  | Informe: capturas, resultados y conclusiones, anexos                                                                                                            | Nicol Vasquez   | 10          | F3 Informe y video | Pendiente |
| 16  | Grabar el video según el guion, cada uno su parte                                                                                                               | Todos           | 10          | F3 Informe y video | Pendiente |
| 17  | Editar el video (8 a 12 min) y subirlo con permiso de visualización                                                                                             | Nicol Vasquez   | 16          | F4 Cierre          | Pendiente |
| 18  | Integrar el informe, revisar APA y 10 a 15 páginas, poner enlaces y entregar                                                                                    | Leandro Dávila  | 11 a 15, 17 | F4 Cierre          | Pendiente |

## Fases y acuerdos

Las fases van en orden y la fecha de entrega aún no está definida; al conocerla se reparte el tiempo con esta proporción.

1. **F0 Acuerdos (10 % del tiempo):** caso de negocio, lenguaje y repositorio creado.
2. **F1 Investigación (20 %):** fuentes fichadas y guía de estilo aprobada por los cinco.
3. **F2 Construcción (35 %):** cada capa subida por su responsable, casos refactorizados y `verificar.sh` en verde.
4. **F3 Informe y video (25 %):** cada uno redacta su sección y graba su parte.
5. **F4 Cierre (10 %):** video editado, informe integrado y entrega.

**Acuerdos del equipo**

- Cada integrante hace commits con su propia cuenta de GitHub y mensajes que citan la regla aplicada, por ejemplo `refactor: extrae validar_movimiento (R-D01)`.
- Nadie sube directo a `main`: se trabaja en una rama y otro integrante revisa antes de unir.
- El estado de cada tarea se actualiza en la tabla de arriba.

**Preguntas abiertas**

- ¿Cuál es la fecha de entrega?
- ¿Cuál es el caso de negocio asignado y en qué lenguaje lo trabajó el equipo en las unidades anteriores?
- Los roles se asignaron en el orden de la lista de integrantes; pueden intercambiarlos si alguien prefiere otra área.
