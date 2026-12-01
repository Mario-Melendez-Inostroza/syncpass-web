import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import App from './App';
import { sesion } from '../auth/session';
import { catalogoDePrueba, json, jwtDePrueba, simularFetch, sobre, ir, servidor, iniciarComoCoordinador } from '../test/helpers';

beforeEach(() => ir('#/'));

describe('enrutado entre inicio, ingreso y panel', () => {
  it('"Iniciar sesión" abre el formulario de ingreso', async () => {
    const screen = await render(<App />);

    await screen.getByRole('link', { name: /Iniciar sesión/ }).first().click();

    await expect.element(screen.getByLabelText('Correo')).toBeInTheDocument();
    expect(window.location.hash).toBe('#/ingresar');
  });

  it('el ingreso ofrece volver al inicio', async () => {
    ir('#/ingresar');
    const screen = await render(<App />);

    await screen.getByRole('link', { name: /Volver al inicio/ }).click();

    await expect
      .poll(() => screen.getByRole('heading', { level: 1 }).element().textContent)
      .toContain('Proyectos que conectan');
  });

  it('cualquier otra dirección sin sesión sigue pidiendo iniciar sesión', async () => {
    ir('#/eventos/12');
    const screen = await render(<App />);

    await expect.element(screen.getByLabelText('Correo')).toBeInTheDocument();
  });

  it('con sesión la raíz es el panel, no la página de inicio', async () => {
    sesion.guardar({ accessToken: 'a', idToken: jwtDePrueba(), refreshToken: 'r', email: 'docente.demo@example.com' });
    simularFetch(() => json(sobre(catalogoDePrueba)));
    const screen = await render(<App />);

    await expect.element(screen.getByText('Alfabetización digital', { exact: true })).toBeInTheDocument();
    await expect.element(screen.getByText('Proyectos que conectan.')).not.toBeInTheDocument();
  });

  it('un usuario que ya entró y llega a /ingresar es llevado al panel', async () => {
    sesion.guardar({ accessToken: 'a', idToken: jwtDePrueba(), refreshToken: 'r', email: 'docente.demo@example.com' });
    simularFetch(() => json(sobre(catalogoDePrueba)));
    ir('#/ingresar');
    const screen = await render(<App />);

    await expect.element(screen.getByText('Alfabetización digital', { exact: true })).toBeInTheDocument();
    await vi.waitFor(() => expect(window.location.hash).toBe('#/'));
  });

  it('tras iniciar sesión desde la página de inicio se llega al panel', async () => {
    simularFetch((l) =>
      l.url.endsWith('/api/auth/login')
        ? json(sobre({ accessToken: 'acceso-1', idToken: jwtDePrueba(), refreshToken: 'refresh-1' }))
        : json(sobre(catalogoDePrueba)),
    );
    const screen = await render(<App />);

    await screen.getByRole('link', { name: /Iniciar sesión/ }).first().click();
    await screen.getByLabelText('Correo').fill('docente.demo@example.com');
    await screen.getByLabelText('Contraseña', { exact: true }).fill('Clave-de-prueba-1!');
    await screen.getByRole('button', { name: 'Iniciar sesión', exact: true }).click();

    await expect.element(screen.getByText('Alfabetización digital', { exact: true })).toBeInTheDocument();
    await vi.waitFor(() => expect(window.location.hash).toBe('#/'));
  });
});

describe('panel del coordinador: cabecera y menú', () => {
  const entrarComoCoordinador = () => {
    iniciarComoCoordinador();
    simularFetch(() => json(sobre(catalogoDePrueba)));
  };


  it('la cabecera muestra el logo, el menú, el nombre y el rol del usuario', async () => {
    entrarComoCoordinador();
    const screen = await render(<App />);

    await expect.element(screen.getByText('Docente Demo', { exact: true })).toBeInTheDocument();
    await expect.element(screen.getByText('Coordinador', { exact: true })).toBeInTheDocument();
    await expect.element(screen.getByRole('link', { name: 'SyncPass, panel del coordinador' })).toHaveAttribute('href', '#/');
    const menu = screen.getByRole('navigation', { name: 'Panel' });
    await expect.element(menu.getByRole('link', { name: 'Eventos', exact: true })).toHaveAttribute('aria-current', 'page');
    await expect.element(screen.getByRole('button', { name: 'Cerrar sesión' })).toBeInTheDocument();
  });


  it('el menú tiene Eventos, Asistentes e Informes y marca la sección activa', async () => {
    iniciarComoCoordinador();
    servidor();
    ir('#/asistentes');
    const screen = await render(<App />);

    const menu = screen.getByRole('navigation', { name: 'Panel' });
    await expect.element(menu).toBeInTheDocument();
    expect(
      menu
        .getByRole('link')
        .elements()
        .map((a) => a.textContent),
    ).toEqual(['Eventos', 'Asistentes', 'Informes']);
    await expect.element(menu.getByRole('link', { name: 'Asistentes', exact: true })).toHaveAttribute('aria-current', 'page');
    await expect.element(menu.getByRole('link', { name: 'Eventos', exact: true })).not.toHaveAttribute('aria-current');
  });
});
