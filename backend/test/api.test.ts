import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';

import { crearApp } from '../src/app.ts';

const PRODUCTO_VALIDO = {
  codigo: 'fer-010',
  nombre: 'Urea agrícola 50 kg',
  categoria: 'fertilizantes',
  precioUnitario: 145.9,
  stock: 12,
};

describe('API /api/productos', () => {
  let api: ReturnType<typeof request>;

  beforeEach(() => {
    api = request(crearApp(':memory:'));
  });

  it('empieza con la lista vacía', async () => {
    const respuesta = await api.get('/api/productos');

    expect(respuesta.status).toBe(200);
    expect(respuesta.body).toEqual([]);
  });

  it('registra un producto y responde 201', async () => {
    const respuesta = await api.post('/api/productos').send(PRODUCTO_VALIDO);

    expect(respuesta.status).toBe(201);
    expect(respuesta.body.codigo).toBe('FER-010');
  });

  it('responde 400 con el mensaje de la regla incumplida', async () => {
    const respuesta = await api
      .post('/api/productos')
      .send({ ...PRODUCTO_VALIDO, precioUnitario: -1 });

    expect(respuesta.status).toBe(400);
    expect(respuesta.body.error).toBe('El precio unitario debe ser mayor que cero');
  });

  it('responde 409 si el código ya existe', async () => {
    await api.post('/api/productos').send(PRODUCTO_VALIDO);

    const respuesta = await api.post('/api/productos').send(PRODUCTO_VALIDO);

    expect(respuesta.status).toBe(409);
  });

  it('actualiza, alerta reposición y elimina', async () => {
    await api.post('/api/productos').send(PRODUCTO_VALIDO);

    await api.put('/api/productos/FER-010').send({ ...PRODUCTO_VALIDO, stock: 2 });
    const porReponer = await api.get('/api/productos/por-reponer');
    expect(porReponer.body.map((producto: { codigo: string }) => producto.codigo)).toEqual([
      'FER-010',
    ]);

    const eliminado = await api.delete('/api/productos/FER-010');
    expect(eliminado.status).toBe(204);
  });

  it('responde 404 para un producto inexistente', async () => {
    const respuesta = await api.get('/api/productos/NO-EXISTE');

    expect(respuesta.status).toBe(404);
  });
});
