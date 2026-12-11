# 3. Caso de negocio

FitSelva Gym es un gimnasio de Tingo María, de nombre ficticio. Como en muchos gimnasios pequeños
de la ciudad, sus socios pagan una membresía por un periodo fijo y la recepción necesita saber
quién está al día y a quién recordarle que renueve. Llevar ese control en un cuaderno o en una hoja
de cálculo facilita errores: contar mal los meses, olvidar un aviso o registrar dos veces a la
misma persona. El caso es pequeño a propósito, porque el objetivo no es un sistema completo de
gestión, sino mostrar cómo se aplica y se verifica un estándar de codificación en código real.

**Alcance.** El sistema registra, consulta, actualiza (o renueva) y elimina socios; calcula la
fecha de vencimiento y el precio de cada membresía, y avisa qué membresías vencieron o vencen en
los próximos siete días. Solo el personal del gimnasio puede gestionar socios, después de iniciar
sesión; el público ve una página de inicio con los planes y sus precios. Quedan fuera los pagos,
la asistencia y las clases grupales.

**Planes.** Hay cuatro planes, con precios de referencia que bajan el costo mensual a mayor
permanencia: mensual (S/ 80), trimestral (S/ 210), semestral (S/ 390) y anual (S/ 720). Duración y
precio están en un solo lugar del código, `CONDICIONES_POR_PLAN` (R-D01). El precio se guarda con
cada socio al registrarlo o renovarlo, de modo que una subida de tarifa no altera lo que ya pagó.

**Reglas del negocio.** Viven en la capa de negocio y cada una tiene al menos una prueba (R-P01):

1. El DNI tiene 8 dígitos y no se repite.
2. El nombre tiene de 1 a 80 caracteres: letras (con tildes y ñ), espacios, apóstrofos y guiones.
3. La edad es un entero entre 14 (con autorización de los padres) y 90 años.
4. El plan es uno de los cuatro anteriores y la fecha de inicio es una fecha real.
5. El vencimiento es la fecha de inicio más los meses del plan; si ese día no existe en el mes de
   destino, vence el último día de ese mes.
6. Una membresía requiere renovación si le quedan siete días o menos, o si ya venció.

Si un dato incumple una regla, no se guarda nada y el sistema informa todas las reglas
incumplidas a la vez, por ejemplo "La edad debe estar entre 14 y 90 años".

La regla 5 muestra por qué cada regla necesita su prueba. En la primera versión, un plan mensual
iniciado el 31 de enero vencía el 3 de marzo, porque JavaScript desborda al mes siguiente cuando
el día no existe. Ninguna prueba lo detectaba. Durante la tarea T09 se escribió primero una prueba
con fechas de fin de mes, que falló, y luego se corrigió `sumarMeses`, como pide la regla R-P03.
