import { beforeEach, describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';
import App from '../../App/App';
import { sesion } from '../../auth/session';
import { json, jwtDePrueba, sobre, textoDe, ir, servidor } from '../../test/helpers';

beforeEach(() => ir('#/'));

describe('login', () => {
  // Sin sesión la raíz es la página de inicio; el formulario de ingreso vive en /ingresar.
  beforeEach(() => ir('#/ingresar'));

  it('sin sesión se ve el login, también en una dirección interna', async () => {
    ir('#/eventos/12');
    const screen = await render(<App />);

    await expect.element(screen.getByRole('heading', { name: 'SyncPass', exact: true })).toBeInTheDocument();
    await expect.element(screen.getByLabelText('Correo')).toBeInTheDocument();
    await expect.element(screen.getByLabelText('Contraseña', { exact: true })).toBeInTheDocument();
  });

  it('con los campos vacíos avisa y NO llama al servidor', async () => {
    const { doble } = servidor();
    const screen = await render(<App />);

    await screen.getByRole('button', { name: 'Iniciar sesión' }).click();

    await expect.poll(textoDe(screen.getByRole('alert'))).toContain('Escribe tu correo y tu contraseña');
    expect(doble).not.toHaveBeenCalled();
  });

  it('un login rechazado muestra el mensaje del backend', async () => {
    servidor((l) =>
      l.url.endsWith('/api/auth/login') ? json({ error: 'UNAUTHORIZED', mensaje: 'Credenciales inválidas', status: 401 }, 401) : undefined,
    );
    const screen = await render(<App />);

    await screen.getByLabelText('Correo').fill('docente.demo@example.com');
    await screen.getByLabelText('Contraseña', { exact: true }).fill('mala');
    await screen.getByRole('button', { name: 'Iniciar sesión' }).click();

    await expect.poll(textoDe(screen.getByRole('alert'))).toContain('Credenciales inválidas');
    expect(sesion.leer()).toBeNull();
  });

  it('un monitor recibe la explicación y no entra', async () => {
    servidor((l) =>
      l.url.endsWith('/api/auth/login')
        ? json(sobre({ accessToken: 'a', idToken: jwtDePrueba({ grupos: ['MONITOR'] }), refreshToken: 'r' }))
        : undefined,
    );
    const screen = await render(<App />);

    await screen.getByLabelText('Correo').fill('monitor.demo@example.com');
    await screen.getByLabelText('Contraseña', { exact: true }).fill('Clave-de-prueba-1!');
    await screen.getByRole('button', { name: 'Iniciar sesión' }).click();

    await expect.poll(textoDe(screen.getByRole('alert'))).toContain('usa la app Android');
    await expect.element(screen.getByText('Eventos', { exact: true })).not.toBeInTheDocument();
  });

  it('un login correcto lleva a la lista de eventos, de punta a punta', async () => {
    servidor((l) =>
      l.url.endsWith('/api/auth/login')
        ? json(sobre({ accessToken: 'acceso-1', idToken: jwtDePrueba(), refreshToken: 'refresh-1' }))
        : undefined,
    );
    const screen = await render(<App />);

    await screen.getByLabelText('Correo').fill('docente.demo@example.com');
    await screen.getByLabelText('Contraseña', { exact: true }).fill('Clave-de-prueba-1!');
    await screen.getByRole('button', { name: 'Iniciar sesión' }).click();

    await expect.element(screen.getByText('Alfabetización digital', { exact: true })).toBeInTheDocument();
    expect(sesion.leer()?.accessToken).toBe('acceso-1');
  });
});
