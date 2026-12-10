// Caso 2 (antes): la misma lógica copiada en la venta, la compra y la devolución.
export function registrarVenta(inventario: any, codigo: string, cantidad: number) {
  if (inventario[codigo] === undefined) {
    console.log('Error: producto no existe');
    return false;
  }
  if (cantidad <= 0) {
    console.log('Error: cantidad invalida');
    return false;
  }
  if (inventario[codigo] - cantidad < 0) {
    console.log('Error: stock insuficiente');
    return false;
  }
  inventario[codigo] = inventario[codigo] - cantidad;
  console.log('Movimiento registrado: ' + codigo + ' ' + -cantidad);
  return true;
}

export function registrarCompra(inventario: any, codigo: string, cantidad: number) {
  if (inventario[codigo] === undefined) {
    console.log('Error: producto no existe');
    return false;
  }
  if (cantidad <= 0) {
    console.log('Error: cantidad invalida');
    return false;
  }
  inventario[codigo] = inventario[codigo] + cantidad;
  console.log('Movimiento registrado: ' + codigo + ' ' + cantidad);
  return true;
}

export function registrarDevolucion(inventario: any, codigo: string, cantidad: number) {
  if (inventario[codigo] === undefined) {
    console.log('Error: producto no existe');
    return false;
  }
  if (cantidad <= 0) {
    console.log('Error: cantidad invalida');
    return false;
  }
  inventario[codigo] = inventario[codigo] + cantidad;
  console.log('Movimiento registrado: ' + codigo + ' ' + cantidad);
  return true;
}
