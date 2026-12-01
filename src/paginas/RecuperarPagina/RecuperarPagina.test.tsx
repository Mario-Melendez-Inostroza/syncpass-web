import { beforeEach, describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';
import App from '../../App/App';
import { sesion } from '../../auth/sesion';
import { ir, json, simularFetch, sobre, type LlamadaFetch } from '../../test/ayudas';

beforeEach(() => {
  sesion.limpiar();
});

describe('recuperar contraseña', () => {
  it('el ingreso ofrece recuperar la contraseña', async () => {
    ir('#/ingresar');
    const screen = await render(<App />);

    await screen.getByRole('link', { name: /olvidé mi contraseña/i }).click();

    await expect.element(screen.getByText('Recuperar mi contraseña', { exact: true })).toBeInTheDocument();
    expect(window.location.hash).toBe('#/recuperar');
  });

  it('valida el correo antes de pedir el código', async () => {
    const { doble } = simularFetch(() => json(sobre(null)));
    ir('#/recuperar');
    const screen = await render(<App />);

    await screen.getByLabelText('Correo').fill('sin-arroba');
    await screen.getByRole('button', { name: 'Enviarme el código' }).click();

    await expect.poll(() => screen.getByRole('alert').element().textContent).toContain('correo válido');
    expect(doble).not.toHaveBeenCalled();
  });

  it('pide el código, valida los datos nuevos y cambia la contraseña', async () => {
    const llamadas: LlamadaFetch[] = [];
    simularFetch((l) => {
      llamadas.push(l);
      return json(sobre(null));
    });
    ir('#/recuperar');
    const screen = await render(<App />);

    await screen.getByLabelText('Correo').fill('vecina@example.com');
    await screen.getByRole('button', { name: 'Enviarme el código' }).click();
    await expect.element(screen.getByLabelText('Código de 6 dígitos')).toBeInTheDocument();
    expect(llamadas[0].url.endsWith('/api/auth/olvide-contrasena/solicitar')).toBe(true);
    expect(llamadas[0].cuerpo).toEqual({ email: 'vecina@example.com' });
    expect(llamadas[0].cabeceras.Authorization).toBeUndefined();

    await screen.getByLabelText('Código de 6 dígitos').fill('12');
    await screen.getByLabelText(/Contraseña nueva/).fill('Nueva-clave-1');
    await screen.getByRole('button', { name: 'Cambiar contraseña' }).click();
    await expect.poll(() => screen.getByRole('alert').element().textContent).toContain('6 dígitos');
    expect(llamadas).toHaveLength(1);

    await screen.getByLabelText('Código de 6 dígitos').fill('123456');
    await screen.getByLabelText(/Contraseña nueva/).fill('corta');
    await screen.getByRole('button', { name: 'Cambiar contraseña' }).click();
    await expect.poll(() => screen.getByRole('alert').element().textContent).toContain('8 caracteres');
    expect(llamadas).toHaveLength(1);

    await screen.getByLabelText(/Contraseña nueva/).fill('Nueva-clave-1');
    await screen.getByRole('button', { name: 'Cambiar contraseña' }).click();

    await expect.element(screen.getByText(/Contraseña actualizada/)).toBeInTheDocument();
    expect(llamadas[1].url.endsWith('/api/auth/olvide-contrasena/confirmar')).toBe(true);
    expect(llamadas[1].cuerpo).toEqual({ email: 'vecina@example.com', codigo: '123456', nuevaContrasena: 'Nueva-clave-1' });
  });

  it('muestra el mensaje del servidor si el código es incorrecto y deja reintentar', async () => {
    simularFetch((l) =>
      l.url.endsWith('/confirmar')
        ? json({ error: 'CODIGO_INVALIDO', mensaje: 'El código es incorrecto o venció', status: 400 }, 400)
        : json(sobre(null)),
    );
    ir('#/recuperar');
    const screen = await render(<App />);
    await screen.getByLabelText('Correo').fill('vecina@example.com');
    await screen.getByRole('button', { name: 'Enviarme el código' }).click();
    await screen.getByLabelText('Código de 6 dígitos').fill('000000');
    await screen.getByLabelText(/Contraseña nueva/).fill('Nueva-clave-1');

    await screen.getByRole('button', { name: 'Cambiar contraseña' }).click();

    await expect.poll(() => screen.getByRole('alert').element().textContent).toContain('incorrecto o venció');
    await expect.element(screen.getByRole('button', { name: 'Cambiar contraseña' })).toBeEnabled();
  });
});
