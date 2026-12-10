// Caso 2 (antes): la misma lógica copiada en la asistencia, la compra de paquete y la bonificación.
export function registrarAsistencia(saldos: any, dni: string, clases: number) {
  if (saldos[dni] === undefined) {
    console.log('Error: socio no existe');
    return false;
  }
  if (clases <= 0) {
    console.log('Error: cantidad invalida');
    return false;
  }
  if (saldos[dni] - clases < 0) {
    console.log('Error: clases insuficientes');
    return false;
  }
  saldos[dni] = saldos[dni] - clases;
  console.log('Movimiento registrado: ' + dni + ' ' + -clases);
  return true;
}

export function registrarCompraDePaquete(saldos: any, dni: string, clases: number) {
  if (saldos[dni] === undefined) {
    console.log('Error: socio no existe');
    return false;
  }
  if (clases <= 0) {
    console.log('Error: cantidad invalida');
    return false;
  }
  saldos[dni] = saldos[dni] + clases;
  console.log('Movimiento registrado: ' + dni + ' ' + clases);
  return true;
}

export function registrarBonificacion(saldos: any, dni: string, clases: number) {
  if (saldos[dni] === undefined) {
    console.log('Error: socio no existe');
    return false;
  }
  if (clases <= 0) {
    console.log('Error: cantidad invalida');
    return false;
  }
  saldos[dni] = saldos[dni] + clases;
  console.log('Movimiento registrado: ' + dni + ' ' + clases);
  return true;
}
