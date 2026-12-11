import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';

import { crearApp } from '../src/app.ts';

const SOCIO_VALIDO = {
  dni: '71234567',
  nombre: 'Ana Torres Ríos',
  edad: 22,
  plan: 'mensual',
  fechaInicio: '2026-12-01',
};

const ADMIN = { usuario: 'admin', contrasena: 'clave-de-prueba' };

/** Inicia sesión y devuelve un agente que envía el token en cada petición. */
async function crearAgenteConSesion() {
  const app = crearApp(':memory:', ADMIN);
  const sesion = await request(app).post('/api/auth/login').send(ADMIN);
  return request.agent(app).set('Authorization', `Bearer ${sesion.body.token}`);
}

describe('API /api/socios', () => {
  let api: Awaited<ReturnType<typeof crearAgenteConSesion>>;

  beforeEach(async () => {
    api = await crearAgenteConSesion();
  });

  it('empieza con la lista vacía', async () => {
    const respuesta = await api.get('/api/socios');

    expect(respuesta.status).toBe(200);
    expect(respuesta.body).toEqual([]);
  });

  it('registra un socio, calcula su vencimiento y responde 201', async () => {
    const respuesta = await api.post('/api/socios').send(SOCIO_VALIDO);

    expect(respuesta.status).toBe(201);
    expect(respuesta.body.fechaVencimiento).toBe('2027-01-01');
  });

  it('responde 400 con el mensaje de la regla incumplida', async () => {
    const respuesta = await api.post('/api/socios').send({ ...SOCIO_VALIDO, edad: 10 });

    expect(respuesta.status).toBe(400);
    expect(respuesta.body.error).toBe('La edad debe estar entre 14 y 90 años');
  });

  it('responde 409 si el DNI ya existe', async () => {
    await api.post('/api/socios').send(SOCIO_VALIDO);

    const respuesta = await api.post('/api/socios').send(SOCIO_VALIDO);

    expect(respuesta.status).toBe(409);
  });

  it('avisa la renovación, renueva el plan y elimina', async () => {
    await api.post('/api/socios').send(SOCIO_VALIDO);

    const porRenovar = await api.get('/api/socios/por-renovar?hoy=2026-12-28');
    expect(porRenovar.body.map((socio: { dni: string }) => socio.dni)).toEqual(['71234567']);

    await api.put('/api/socios/71234567').send({ ...SOCIO_VALIDO, plan: 'anual' });
    const despuesDeRenovar = await api.get('/api/socios/por-renovar?hoy=2026-12-28');
    expect(despuesDeRenovar.body).toEqual([]);

    const eliminado = await api.delete('/api/socios/71234567');
    expect(eliminado.status).toBe(204);
  });

  it('devuelve el precio del plan al registrar', async () => {
    const respuesta = await api.post('/api/socios').send({ ...SOCIO_VALIDO, plan: 'trimestral' });

    expect(respuesta.body.precio).toBe(210);
  });

  it('devuelve los días que faltan para vencer según la fecha de referencia', async () => {
    await api.post('/api/socios').send(SOCIO_VALIDO);

    const respuesta = await api.get('/api/socios?hoy=2026-12-28');

    expect(respuesta.body[0].diasParaVencer).toBe(4);
  });

  it('responde 400 si el cuerpo no es un JSON válido', async () => {
    const respuesta = await api
      .post('/api/socios')
      .set('Content-Type', 'application/json')
      .send('{"dni":');

    expect(respuesta.status).toBe(400);
    expect(respuesta.body.error).toBe('El cuerpo de la petición no es un JSON válido');
  });

  it('responde 400 con las reglas incumplidas si la petición llega sin cuerpo', async () => {
    const respuesta = await api.post('/api/socios');

    expect(respuesta.status).toBe(400);
    expect(respuesta.body.error).toContain('El DNI debe tener 8 dígitos');
  });

  it('responde 404 al actualizar o eliminar un socio inexistente', async () => {
    const actualizado = await api.put('/api/socios/00000000').send(SOCIO_VALIDO);
    const eliminado = await api.delete('/api/socios/00000000');

    expect([actualizado.status, eliminado.status]).toEqual([404, 404]);
  });

  it('responde 404 para un socio inexistente', async () => {
    const respuesta = await api.get('/api/socios/00000000');

    expect(respuesta.status).toBe(404);
  });
});

describe('API /api/auth y rutas protegidas', () => {
  let api: ReturnType<typeof request>;

  beforeEach(() => {
    api = request(crearApp(':memory:', ADMIN));
  });

  it('responde 401 si se pide la lista de socios sin iniciar sesión', async () => {
    const respuesta = await api.get('/api/socios');

    expect(respuesta.status).toBe(401);
    expect(respuesta.body.error).toBe('Inicia sesión para continuar');
  });

  it('inicia sesión y devuelve un token', async () => {
    const respuesta = await api.post('/api/auth/login').send(ADMIN);

    expect(respuesta.status).toBe(200);
    expect(respuesta.body.usuario).toBe('admin');
    expect(respuesta.body.token).toMatch(/^[0-9a-f]{64}$/);
  });

  it('responde 401 con un mensaje genérico si la contraseña es incorrecta', async () => {
    const respuesta = await api.post('/api/auth/login').send({ ...ADMIN, contrasena: 'otra' });

    expect(respuesta.status).toBe(401);
    expect(respuesta.body.error).toBe('Usuario o contraseña incorrectos');
  });

  it('cierra la sesión y el token deja de servir', async () => {
    const sesion = await api.post('/api/auth/login').send(ADMIN);
    const cabecera = `Bearer ${sesion.body.token}`;

    const cierre = await api.post('/api/auth/logout').set('Authorization', cabecera);
    const despues = await api.get('/api/socios').set('Authorization', cabecera);

    expect([cierre.status, despues.status]).toEqual([204, 401]);
  });

  it('muestra los planes con su precio sin iniciar sesión', async () => {
    const respuesta = await api.get('/api/planes');

    expect(respuesta.status).toBe(200);
    expect(respuesta.body[0]).toEqual({ plan: 'mensual', meses: 1, precio: 80 });
  });
});
