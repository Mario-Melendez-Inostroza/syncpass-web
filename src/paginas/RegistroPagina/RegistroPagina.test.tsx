import { beforeEach, describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';
import App from '../../App/App';
import { sesion } from '../../auth/sesion';
import { json, jwtDePrueba, simularFetch, sobre, ir, perfil, taller, type LlamadaFetch } from '../../test/ayudas';

beforeEach(() => {
  sesion.limpiar();
  ir('#/');
});

describe('registro del asistente', () => {
  it('el ingreso ofrece crear una cuenta de asistente', async () => {
    ir('#/ingresar');
    const screen = await render(<App />);

    await screen.getByRole('link', { name: /crear mi cuenta/i }).click();

    await expect.element(screen.getByText('Crear mi cuenta de asistente', { exact: true })).toBeInTheDocument();
    expect(window.location.hash).toBe('#/registro');
  });

  it('valida el correo y la contraseña antes de llamar al servidor', async () => {
    const { doble } = simularFetch(() => json(sobre(null)));
    ir('#/registro');
    const screen = await render(<App />);

    await screen.getByLabelText('Correo').fill('sin-arroba');
    await screen.getByRole('button', { name: 'Crear cuenta' }).click();
    await expect.poll(() => screen.getByRole('alert').element().textContent).toContain('correo válido');

    await screen.getByLabelText('Correo').clear();
    await screen.getByLabelText('Correo').fill('vecina@example.com');
    await screen.getByLabelText(/Contraseña/).fill('corta');
    await screen.getByRole('button', { name: 'Crear cuenta' }).click();
    await expect.poll(() => screen.getByRole('alert').element().textContent).toContain('8 caracteres');
    expect(doble).not.toHaveBeenCalled();
  });

  it('crea la cuenta con el tipo elegido, inicia sesión sola y muestra los talleres', async () => {
    const llamadas: LlamadaFetch[] = [];
    simularFetch((l) => {
      llamadas.push(l);
      if (l.url.endsWith('/api/auth/registro-asistente')) return json(sobre(perfil));
      if (l.url.endsWith('/api/auth/login')) {
        return json(sobre({ accessToken: 'acc', idToken: jwtDePrueba({ grupos: ['ASISTENTE'] }), refreshToken: 'ref' }));
      }
      return json(sobre([taller()]));
    });
    ir('#/registro');
    const screen = await render(<App />);

    await screen.getByLabelText('Correo').fill('vecina@example.com');
    await screen.getByLabelText(/Contraseña/).fill('Clave-segura-1');
    await screen.getByLabelText(/^Soy/).selectOptions('ESTUDIANTE');
    await screen.getByRole('button', { name: 'Crear cuenta' }).click();

    await expect.element(screen.getByText('Taller de correo electrónico', { exact: true })).toBeInTheDocument();
    const registro = llamadas.find((l) => l.url.endsWith('/api/auth/registro-asistente'))!;
    expect(registro.metodo).toBe('POST');
    expect(registro.cuerpo).toEqual({ email: 'vecina@example.com', password: 'Clave-segura-1', tipo: 'ESTUDIANTE' });
  });

  it('muestra el error del servidor si el correo ya existe', async () => {
    simularFetch(() => json({ error: 'CONFLICT', mensaje: 'Ese correo ya está registrado.', status: 409 }, 409));
    ir('#/registro');
    const screen = await render(<App />);

    await screen.getByLabelText('Correo').fill('vecina@example.com');
    await screen.getByLabelText(/Contraseña/).fill('Clave-segura-1');
    await screen.getByRole('button', { name: 'Crear cuenta' }).click();

    await expect.element(screen.getByRole('alert')).toHaveTextContent('Ese correo ya está registrado.');
  });
});
