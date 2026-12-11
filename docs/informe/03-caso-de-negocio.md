# 3. Caso de negocio

## 3.1 Contexto

FitSelva Gym es un gimnasio de Tingo María, de nombre ficticio, que se tomó como caso para el
miniproducto. Como en muchos gimnasios pequeños de la ciudad, sus socios pagan una membresía por
un periodo fijo y el personal de recepción necesita saber, al empezar el día, quién está al día y
a quién hay que recordarle que renueve. Si ese control se lleva en un cuaderno o en una hoja de
cálculo, es fácil equivocarse al contar los meses, olvidar avisar a un socio antes de que su
membresía venza o registrar dos veces a la misma persona.

El miniproducto resuelve esa necesidad con un sistema de registro de socios y membresías. El
caso es pequeño a propósito: el objetivo del trabajo no es construir un sistema completo de
gestión, sino mostrar cómo un estándar de codificación se aplica y se verifica en un código real,
con reglas del negocio que se puedan probar.

## 3.2 Alcance

El sistema permite:

- **Registrar** un socio con su DNI, nombre, edad, plan y fecha de inicio.
- **Consultar** la lista de socios, ordenada por nombre, y los datos de un socio por su DNI.
- **Actualizar** los datos de un socio, lo que incluye renovar o cambiar su plan.
- **Eliminar** un socio.
- **Calcular** automáticamente la fecha de vencimiento y el precio de la membresía.
- **Avisar** qué membresías vencieron o vencen en los próximos siete días.

Quedan fuera del alcance el registro de pagos, el control de asistencia y la gestión de clases
grupales. Las clases grupales aparecen solo en los casos de refactorización (sección 4.3), como
fragmentos de código de ejemplo, y podrían agregarse después usando los templates por capa.

## 3.3 Planes de membresía

El gimnasio ofrece cuatro planes. Los precios son valores de referencia para un gimnasio de la
ciudad; los planes más largos tienen un costo mensual menor para premiar la permanencia:

- **Mensual:** 1 mes, S/ 80 (S/ 80 por mes).
- **Trimestral:** 3 meses, S/ 210 (S/ 70 por mes).
- **Semestral:** 6 meses, S/ 390 (S/ 65 por mes).
- **Anual:** 12 meses, S/ 720 (S/ 60 por mes).

La duración y el precio de cada plan están escritos en un solo lugar del código, la constante
`CONDICIONES_POR_PLAN` de la capa de negocio, de modo que un cambio de tarifa se hace una sola vez
(regla R-D01). El precio se guarda junto con cada socio en el momento en que se registra o renueva:
si el gimnasio sube sus tarifas, los socios que ya pagaron conservan el monto que pagaron.

## 3.4 Reglas del negocio

Las reglas se implementan en la capa de negocio (`backend/src/negocio/socio.ts` y
`servicioSocio.ts`) y cada una tiene al menos una prueba (regla R-P01):

1. **DNI.** Tiene exactamente 8 dígitos y no puede repetirse: no se registra dos veces a la misma
   persona.
2. **Nombre.** Tiene entre 1 y 80 caracteres y solo contiene letras, espacios, apóstrofos y
   guiones; se aceptan tildes y la letra ñ. Los espacios sobrantes se eliminan.
3. **Edad.** Es un número entero entre 14 y 90 años. Desde los 14 años se admite al socio con
   autorización de sus padres; por encima de los 90, el gimnasio pide una evaluación médica previa.
4. **Plan.** Es uno de los cuatro planes de la sección 3.3.
5. **Fecha de inicio.** Es una fecha de calendario real; por ejemplo, se rechaza el 30 de febrero.
6. **Vencimiento.** Se calcula sumando a la fecha de inicio los meses del plan. Si ese día no
   existe en el mes de destino, la membresía vence el último día de ese mes.
7. **Precio.** Es el del plan elegido, según la sección 3.3.
8. **Aviso de renovación.** Una membresía requiere renovación cuando le quedan siete días o menos,
   o cuando ya venció.

Cuando un dato no cumple una regla, el sistema no guarda nada y responde con un mensaje que dice
qué regla se incumplió, por ejemplo "La edad debe estar entre 14 y 90 años". Si hay varios datos
incorrectos, se informan todos a la vez para que la persona los corrija en un solo intento.

## 3.5 Un error encontrado al revisar las reglas

La regla 6 es un buen ejemplo de por qué cada regla necesita su prueba. En la primera versión del
código, el vencimiento se calculaba sumando meses con la función de fechas de JavaScript, que
desborda al mes siguiente cuando el día no existe: un plan mensual que empezaba el 31 de enero
vencía el **3 de marzo**, y el socio recibía tres días gratis. Las pruebas existentes no lo
detectaban porque todas usaban fechas de inicio a mitad o a comienzo de mes.

Durante la revisión de la capa de negocio (tarea T09) se escribió primero una prueba con fechas de
fin de mes, incluido un año bisiesto, que falló como se esperaba; después se corrigió la función
`sumarMeses` para que use el último día del mes de destino, y la prueba pasó sin que fallara
ninguna de las anteriores. Es la misma secuencia que propone la regla R-P03: fijar el
comportamiento con una prueba y luego cambiar el código.
