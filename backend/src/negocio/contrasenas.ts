/**
 * Cifrado de contraseñas con scrypt (capa de negocio).
 *
 * Se usa node:crypto, que viene con Node, en lugar de una librería externa (R-D02).
 * Nunca se guarda la contraseña: solo una sal aleatoria y el resultado de scrypt.
 */
import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';

const BYTES_DE_SAL = 16;
const BYTES_DE_CLAVE = 64;
const SEPARADOR = ':';

/** Devuelve "sal:clave" en hexadecimal; dos llamadas con la misma contraseña dan textos distintos. */
export function cifrarContrasena(contrasena: string): string {
  const sal = randomBytes(BYTES_DE_SAL).toString('hex');
  const clave = scryptSync(contrasena, sal, BYTES_DE_CLAVE).toString('hex');
  return `${sal}${SEPARADOR}${clave}`;
}

/** Indica si la contraseña corresponde al texto que devolvió cifrarContrasena. */
export function verificarContrasena(contrasena: string, cifrada: string): boolean {
  const [sal = '', claveGuardada = ''] = cifrada.split(SEPARADOR);
  const esperada = Buffer.from(claveGuardada, 'hex');
  const calculada = scryptSync(contrasena, sal, BYTES_DE_CLAVE);
  // timingSafeEqual tarda lo mismo acierte o no, para no dar pistas a quien prueba contraseñas.
  return esperada.length === calculada.length && timingSafeEqual(esperada, calculada);
}
