import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { App } from '../src/App.tsx';

const PLANES = [
  { plan: 'mensual', meses: 1, precio: 80 },
  { plan: 'anual', meses: 12, precio: 720 },
];
const SESION = { token: 'token-de-prueba', usuario: 'admin' };

/** Simula la API: cada "MÉTODO url" responde con su código y cuerpo; lo demás, con una lista vacía. */
function simularApi(respuestas: Record<string, [number, unknown]>) {
  const fetchFalso = vi.fn(async (url: string, opciones: RequestInit = {}) => {
    const [codigo, cuerpo] = respuestas[`${opciones.method ?? 'GET'} ${url}`] ?? [200, []];
    return new Response(codigo === 204 ? null : JSON.stringify(cuerpo), { status: codigo });
  });
  vi.stubGlobal('fetch', fetchFalso);
  return fetchFalso;
}

/** Muestra la aplicación como si el navegador estuviera en esa dirección. */
function abrirEn(ruta: string) {
  window.history.pushState(null, '', ruta);
  render(<App />);
}

describe('navegación entre la landing, el login y los socios', () => {
  afterEach(() => {
    sessionStorage.clear();
    vi.unstubAllGlobals();
  });

  it('muestra la landing con los planes y su precio', async () => {
    simularApi({ 'GET /api/planes': [200, PLANES] });

    abrirEn('/');

    expect(await screen.findByText('S/ 720')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('FitSelva Gym');
  });

  it('pide iniciar sesión si se entra a /socios sin sesión', () => {
    simularApi({});

    abrirEn('/socios');

    expect(screen.getByRole('heading', { name: 'Iniciar sesión' })).toBeInTheDocument();
  });

  it('inicia sesión, muestra los socios y envía el token a la API', async () => {
    const fetchFalso = simularApi({ 'POST /api/auth/login': [200, SESION] });
    abrirEn('/login');

    await userEvent.type(screen.getByLabelText('Usuario'), 'admin');
    await userEvent.type(screen.getByLabelText('Contraseña'), 'clave-de-prueba');
    await userEvent.click(screen.getByRole('button', { name: 'Ingresar' }));

    expect(await screen.findByRole('heading', { name: 'Socios y membresías' })).toBeInTheDocument();
    expect(window.location.pathname).toBe('/socios');
    const [, opciones] = fetchFalso.mock.calls.find(([url]) => url === '/api/socios') ?? [];
    expect(opciones?.headers).toMatchObject({ Authorization: 'Bearer token-de-prueba' });
  });

  it('muestra el error si la contraseña es incorrecta', async () => {
    simularApi({ 'POST /api/auth/login': [401, { error: 'Usuario o contraseña incorrectos' }] });
    abrirEn('/login');

    await userEvent.type(screen.getByLabelText('Usuario'), 'admin');
    await userEvent.click(screen.getByRole('button', { name: 'Ingresar' }));

    expect(await screen.findByText('Usuario o contraseña incorrectos')).toBeInTheDocument();
  });

  it('cierra la sesión y vuelve a la landing', async () => {
    simularApi({ 'POST /api/auth/logout': [204, null] });
    sessionStorage.setItem('fitselva.sesion', JSON.stringify(SESION));
    abrirEn('/socios');

    await userEvent.click(screen.getByRole('button', { name: 'Cerrar sesión' }));

    expect(await screen.findByRole('link', { name: 'Ver planes' })).toBeInTheDocument();
    expect(sessionStorage.length).toBe(0);
  });

  it('lleva al login si el servidor rechaza una sesión vencida', async () => {
    simularApi({ 'GET /api/socios': [401, { error: 'Inicia sesión para continuar' }] });
    sessionStorage.setItem('fitselva.sesion', JSON.stringify(SESION));

    abrirEn('/socios');

    expect(await screen.findByRole('heading', { name: 'Iniciar sesión' })).toBeInTheDocument();
    expect(window.location.pathname).toBe('/login');
  });
});
