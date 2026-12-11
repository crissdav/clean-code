# Informe de investigación · Tema 3: Código limpio y estándares de codificación

Versión: borrador del 10 de diciembre de 2026 · Equipo del Tema 3

## Carátula

| Dato            | Valor                                                                                                                                                                |
| --------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Universidad     | Universidad Nacional Agraria de la Selva (UNAS)                                                                                                                      |
| Curso           | Diseño Detallado de Software (IS040603), ciclo VI, semestre 2026-II                                                                                                  |
| Unidad          | IV: Diseño de aplicación, integración y calidad (sesiones S27 y S28)                                                                                                 |
| Tema            | 3. Código limpio y estándares de codificación                                                                                                                        |
| Caso de negocio | FitSelva Gym: gestión de socios y membresías de un gimnasio de Tingo María                                                                                           |
| Integrantes     | Dávila Isidro, Cristopher Leandro · Lopez González, Lourdes Xiomara · Guevara Cuchilla, Juan Alfredo · Diaz Guzman, Nicole Geraldine · Vasquez Serafin, Nicol Angely |
| Docente         | (completar)                                                                                                                                                          |
| Fecha           | Tingo María, diciembre de 2026                                                                                                                                       |

**Supuestos de este borrador (revisar antes de entregar):**

1. **Caso de negocio.** El equipo eligió un gimnasio (FitSelva Gym, nombre ficticio) con un CRUD de socios y sus membresías. Si el curso exige el caso de las unidades anteriores, se cambian la entidad `Socio` y los textos; la guía de estilo, los templates y los casos siguen sirviendo.
2. **Tecnología.** El equipo eligió TypeScript, con un backend en Node.js + Express y un frontend en React. La base de datos es SQLite mediante el módulo `node:sqlite` incluido en Node, para no instalar un servidor de base de datos.
3. **Coherencia con las unidades anteriores.** No se tuvo acceso al modelo de datos ni a los prototipos GUI del equipo; la tabla `socio` y las pantallas son una propuesta mínima que se debe alinear con ellos.
4. **Capturas y enlaces.** Hay dos capturas de la aplicación en `docs/capturas`; las demás capturas, el enlace al repositorio y el enlace al video quedan marcados para completar.
