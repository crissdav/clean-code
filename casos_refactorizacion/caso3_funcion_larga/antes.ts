// Caso 3 (antes): una función larga que valida, calcula, persiste y arma el comprobante.
import type { DatabaseSync } from 'node:sqlite';

export function procesar(db: DatabaseSync, cliente: string, items: any[], tipo: string) {
  if (cliente == null || cliente == '') return -1;
  if (items.length == 0) return -2;
  let total = 0;
  for (let i = 0; i < items.length; i++) {
    const fila: any = db
      .prepare("SELECT precio_unitario, stock FROM producto WHERE codigo = '" + items[i][0] + "'")
      .get();
    if (!fila) return -3;
    if (fila.stock < items[i][1]) return -4;
    total = total + fila.precio_unitario * items[i][1];
  }
  if (tipo == 'F') {
    total = total * 1.18;
  } else if (tipo == 'B') {
    total = total * 1.18;
  } else {
    return -5;
  }
  for (let i = 0; i < items.length; i++) {
    db.exec(
      'UPDATE producto SET stock = stock - ' + items[i][1] + " WHERE codigo = '" + items[i][0] + "'",
    );
  }
  let texto = '';
  if (tipo == 'F') texto = texto + 'FACTURA\n';
  else texto = texto + 'BOLETA\n';
  texto = texto + 'Cliente: ' + cliente + '\n';
  for (let i = 0; i < items.length; i++) {
    texto = texto + items[i][0] + ' x ' + items[i][1] + '\n';
  }
  texto = texto + 'Total: ' + Math.round(total * 100) / 100;
  return texto;
}
