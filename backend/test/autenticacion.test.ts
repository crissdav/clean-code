import { beforeEach, describe, expect, it } from 'vitest';

import { RepositorioUsuario } from '../src/datos/repositorioUsuario.ts';
import { cifrarContrasena, verificarContrasena } from '../src/negocio/contrasenas.ts';
import { CredencialesInvalidasError, SesionInvalidaError } from '../src/negocio/errores.ts';
import { ServicioAutenticacion } from '../src/negocio/servicioAutenticacion.ts';

const ADMIN = { usuario: 'admin', contrasena: 'clave-de-prueba' };
const NUEVE_HORAS = 9 * 3_600_000;

describe('contraseñas', () => {
  it('no guarda la contraseña y la reconoce al verificar', () => {
    const cifrada = cifrarContrasena('secreta');

    expect(cifrada).not.toContain('secreta');
    expect(verificarContrasena('secreta', cifrada)).toBe(true);
    expect(verificarContrasena('otra', cifrada)).toBe(false);
  });

  it('cifra distinto la misma contraseña gracias a la sal', () => {
    expect(cifrarContrasena('secreta')).not.toBe(cifrarContrasena('secreta'));
  });
});

describe('ServicioAutenticacion', () => {
  let ahora: number;
  let servicio: ServicioAutenticacion;

  beforeEach(() => {
    ahora = 0;
    servicio = new ServicioAutenticacion(new RepositorioUsuario(':memory:'), () => ahora);
    servicio.registrarUsuarioSiNoExiste(ADMIN);
  });

  it('abre una sesión con las credenciales correctas', () => {
    const sesion = servicio.iniciarSesion(ADMIN);

    expect(servicio.validarSesion(sesion.token)).toBe('admin');
  });

  it('rechaza una contraseña incorrecta o un usuario inexistente', () => {
    const contrasenaIncorrecta = { ...ADMIN, contrasena: 'otra' };
    const usuarioInexistente = { ...ADMIN, usuario: 'nadie' };

    expect(() => servicio.iniciarSesion(contrasenaIncorrecta)).toThrow(CredencialesInvalidasError);
    expect(() => servicio.iniciarSesion(usuarioInexistente)).toThrow(CredencialesInvalidasError);
  });

  it('no cambia la contraseña si el usuario inicial ya existe', () => {
    servicio.registrarUsuarioSiNoExiste({ ...ADMIN, contrasena: 'nueva' });

    expect(servicio.iniciarSesion(ADMIN).usuario).toBe('admin');
  });

  it('exige usuario y contraseña para el usuario inicial', () => {
    expect(() => servicio.registrarUsuarioSiNoExiste({ usuario: 'admin', contrasena: '' })).toThrow(
      CredencialesInvalidasError,
    );
  });

  it('cierra la sesión', () => {
    const sesion = servicio.iniciarSesion(ADMIN);

    servicio.cerrarSesion(sesion.token);

    expect(() => servicio.validarSesion(sesion.token)).toThrow(SesionInvalidaError);
  });

  it('vence la sesión después de 8 horas', () => {
    const sesion = servicio.iniciarSesion(ADMIN);

    ahora = NUEVE_HORAS;

    expect(() => servicio.validarSesion(sesion.token)).toThrow(SesionInvalidaError);
  });
});
