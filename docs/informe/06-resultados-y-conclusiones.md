# 6. Resultados y conclusiones

**Resultados.**

| Indicador                                                | Resultado                                                                              |
| -------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| Reglas de la guía de estilo                              | 35: 22 se verifican con herramientas, total o parcialmente, y 13 en revisión de código |
| Errores de ESLint, TypeScript y jscpd en el miniproducto | 0 (incluidos los templates)                                                            |
| Pruebas automatizadas                                    | 92, todas aprobadas                                                                    |
| Violaciones de ESLint en los casos, antes → después      | 58 → 0                                                                                 |
| Función más larga del caso 3                             | 34 → 15 líneas                                                                         |
| Líneas duplicadas del caso 2                             | 13 → 2                                                                                 |

**Conclusiones.**

1. Un estándar solo se cumple si se verifica de forma automática. Convertir la guía en reglas de ESLint con límites numéricos permitió detectar 8 errores en el propio código del equipo que nadie había visto.
2. Ninguna herramienta cubre todo: ESLint no vio la duplicación del caso 2, que sí encontró jscpd, y ninguna herramienta juzga si un nombre válido es expresivo. La revisión humana sigue siendo necesaria.
3. Las pruebas son la condición para refactorizar con seguridad. Las 16 pruebas de los casos demostraron que las tres refactorizaciones conservaron el comportamiento.
4. Los templates por capa convierten la guía en algo práctico: una entidad nueva nace cumpliendo las reglas en lugar de corregirse después.
5. DRY, KISS y YAGNI también se contradicen a veces: repetir el tipo `Socio` en el frontend va contra DRY, pero el equipo eligió KISS y dejó escrita la razón.

**Lecciones aprendidas.** (Completar: una por integrante.)

- **Nicole Diaz:** "Aprendí que un caso raro, como el 31 de enero, encuentra errores que nadie ve."
  Todas las pruebas del vencimiento usaban fechas de inicio a comienzo o a mitad de mes, y pasaban,
  pero un plan mensual iniciado el 31 de enero vencía el 3 de marzo. El error apareció recién al
  probar a propósito un caso límite: fin de mes y año bisiesto. Desde entonces, cada regla se prueba
  también en sus bordes, no solo con datos típicos.
- **Juan Guevara:** "Aprendí que una regla del linter también se prueba, porque puede verse activa
  sin revisar nada." Al escribir la prueba de la guía de estilo, descubrí que la regla de nombres
  R-N03 no se aplicaba a las props declaradas como funciones, porque ESLint las clasifica como
  métodos y no como propiedades. La configuración se veía bien y la verificación salía en verde,
  pero esa parte de la regla no hacía nada. Desde entonces, cada regla nueva entra acompañada de un
  ejemplo que ESLint debe rechazar.
