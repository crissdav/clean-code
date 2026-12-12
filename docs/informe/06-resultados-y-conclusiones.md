# VI. Resultados y conclusiones

**Resultados.**

| Indicador                                                | Resultado                                                                                 |
| -------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| Reglas de la guía de estilo                              | 35: 22 se verifican con herramientas, total o parcialmente, y 13 con la lista de revisión |
| Errores de ESLint, TypeScript y jscpd en el miniproducto | 0 (incluidos los templates)                                                               |
| Pruebas automatizadas                                    | 111, todas aprobadas                                                                      |
| Violaciones de ESLint en los casos, antes → después      | 58 → 0                                                                                    |
| Función más larga del caso 3                             | 34 → 15 líneas                                                                            |
| Líneas duplicadas del caso 2                             | 13 → 2                                                                                    |
| Video tutorial                                           | 8 min 13 s en 10 escenas, con subtítulos y los cinco integrantes nombrados en su parte    |
| Presentación                                             | 21 diapositivas en HTML, con el expositor de cada parte                                   |

**Conclusiones.**

1. Un estándar solo se cumple si se verifica de forma automática. Convertir la guía en reglas de ESLint con límites numéricos permitió detectar cinco incumplimientos en el propio código del equipo que nadie había visto.
2. Ninguna herramienta cubre todo: ESLint no vio la duplicación del caso 2, que sí encontró jscpd, y ninguna herramienta juzga si un nombre válido es expresivo. La revisión humana sigue siendo necesaria.
3. Las pruebas son la condición para refactorizar con seguridad. Las 16 pruebas de los casos demostraron que las tres refactorizaciones conservaron el comportamiento.
4. Los templates por capa convierten la guía en algo práctico: una entidad nueva nace cumpliendo las reglas en lugar de corregirse después.
5. DRY, KISS y YAGNI también se contradicen a veces: repetir el tipo `Socio` en el frontend va contra DRY, pero el equipo eligió KISS y dejó escrita la razón.

**Lecciones aprendidas.**

- **Nicole Diaz:** "Aprendí que un caso raro, como el 31 de enero, encuentra errores que nadie
  ve." Las pruebas del vencimiento pasaban con fechas típicas; el error apareció al probar a
  propósito el fin de mes, y desde entonces cada regla se prueba también en sus bordes.
- **Juan Guevara:** "Aprendí que una regla del linter también se prueba, porque puede verse activa
  sin revisar nada." La regla R-N03 no se aplicaba a las props declaradas como funciones, y solo
  lo reveló una prueba con un ejemplo que ESLint debía rechazar.
- **Lourdes Lopez:** "Aprendí que refactorizar sin una prueba es adivinar." En los tres casos
  escribí primero la prueba que compara `antes.ts` con `despues.ts`; gracias a ella pude dividir la
  función de 34 líneas del caso 3 en cuatro partes sabiendo, en cada paso, que el resultado no
  había cambiado.
- **Nicol Vasquez:** "Aprendí que proteger solo la pantalla es como cerrar la puerta y dejar la
  ventana abierta: la seguridad va en el backend." Ocultar la pantalla de socios no bastaba, porque
  la API respondía a cualquiera; ahora rechaza con 401 toda petición sin una sesión válida.
- **Leandro Dávila:** "Aprendí que 'en mi computadora funciona' no es una prueba." El proyecto
  pasaba la verificación en mi equipo, pero al clonarlo en Windows Prettier rechazó 62 archivos
  por los saltos de línea; un archivo `.gitattributes` y la misma verificación en Docker y en GitHub
  Actions hicieron que el resultado sea igual en las cinco computadoras.
