# III. Caso de negocio

FitSelva Gym es un gimnasio de Tingo María, de nombre ficticio. Sus socios pagan una membresía por
un periodo fijo, y la recepción necesita saber quién está al día y a quién recordarle que renueve;
en un cuaderno o una hoja de cálculo es fácil contar mal los meses u olvidar un aviso. El caso es
pequeño a propósito: el objetivo no es un sistema completo, sino mostrar cómo se aplica y se
verifica un estándar de codificación en código real.

**Alcance.** El personal, después de iniciar sesión, registra, consulta, actualiza (o renueva) y
elimina socios; el sistema calcula el vencimiento y el precio de cada membresía y avisa cuáles
vencieron o vencen en siete días o menos. El público solo ve una página de inicio con los planes.
Quedan fuera los pagos, la asistencia y las clases grupales.

**Planes.** Mensual (S/ 80), trimestral (S/ 210), semestral (S/ 390) y anual (S/ 720). Duración y
precio están en un solo lugar del código, `CONDICIONES_POR_PLAN` (R-D01), y el precio se guarda
con cada socio para que una subida de tarifa no altere lo que ya pagó.

**Reglas del negocio.** Cada una tiene al menos una prueba (R-P01):

1. El DNI tiene 8 dígitos y no se repite.
2. El nombre tiene de 1 a 80 caracteres: letras (con tildes y ñ), espacios, apóstrofos y guiones.
3. La edad es un entero entre 14 (con autorización de los padres) y 90 años.
4. El plan es uno de los cuatro anteriores y la fecha de inicio es una fecha real.
5. El vencimiento es la fecha de inicio más los meses del plan; si ese día no existe en el mes de
   destino, vence el último día de ese mes.
6. Una membresía requiere renovación si le quedan siete días o menos, o si ya venció.

Si un dato incumple una regla, no se guarda nada y el sistema informa todas las reglas incumplidas
a la vez. La regla 5 muestra por qué cada regla necesita su prueba: en la primera versión, un plan
mensual iniciado el 31 de enero vencía el 3 de marzo, y ninguna prueba lo detectaba. Se escribió
primero una prueba con fechas de fin de mes, que falló, y luego se corrigió el cálculo (R-P03).
