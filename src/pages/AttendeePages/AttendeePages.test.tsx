import { beforeEach, describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';
import App from '../../App/App';
import { sesion } from '../../auth/session';
import { json, simularFetch, sobre, ir, entrarComoAsistente, perfil, taller } from '../../test/helpers';

beforeEach(() => {
  sesion.limpiar();
  ir('#/');
});

describe('panel del asistente', () => {
  it('solo ve Talleres y Mi credencial, no las pantallas del equipo', async () => {
    entrarComoAsistente();
    simularFetch(() => json(sobre([taller()])));
    const screen = await render(<App />);

    await expect.element(screen.getByText('Taller de correo electrónico', { exact: true })).toBeInTheDocument();
    await expect.element(screen.getByText('Asistente', { exact: true })).toBeInTheDocument();
    await expect.element(screen.getByRole('link', { name: 'Mi credencial' })).toBeInTheDocument();
    await expect.element(screen.getByRole('link', { name: 'Informes', exact: true })).not.toBeInTheDocument();
    await expect.element(screen.getByRole('link', { name: 'Asistentes', exact: true })).not.toBeInTheDocument();
  });

  it('una dirección del equipo no le muestra datos: es "no encontrada"', async () => {
    entrarComoAsistente();
    simularFetch(() => json(sobre([])));
    ir('#/informes');
    const screen = await render(<App />);

    await expect.element(screen.getByText('Página no encontrada', { exact: true })).toBeInTheDocument();
  });

  it('se inscribe y se refresca la lista con el cupo ocupado', async () => {
    entrarComoAsistente();
    let inscrito = false;
    const { llamadas } = simularFetch((l) => {
      if (l.url.endsWith('/inscripcion') && l.metodo === 'POST') {
        inscrito = true;
        return json(sobre(null), 201);
      }
      return json(sobre([taller(inscrito ? { inscrito: true, cuposDisponibles: 25 } : {})]));
    });
    const screen = await render(<App />);

    await screen.getByRole('button', { name: 'Inscribirme' }).click();

    await expect.element(screen.getByRole('button', { name: 'Cancelar inscripción' })).toBeInTheDocument();
    await expect.element(screen.getByText('Inscrito', { exact: true })).toBeInTheDocument();
    expect(llamadas.some((l) => l.metodo === 'POST' && l.url.endsWith('/api/mi/talleres/12/inscripcion'))).toBe(true);
  });

  it('muestra el 409 del servidor y no permite inscribirse en un taller sin cupos', async () => {
    entrarComoAsistente();
    simularFetch((l) =>
      l.metodo === 'POST'
        ? json({ error: 'CONFLICT', mensaje: 'Ya estás inscrito en este taller.', status: 409 }, 409)
        : json(sobre([taller(), taller({ id: 13, nombre: 'Taller lleno', cuposDisponibles: 0 })])),
    );
    const screen = await render(<App />);

    const botones = screen.getByRole('button', { name: 'Inscribirme' });
    await botones.first().click();
    await expect.element(screen.getByRole('alert')).toHaveTextContent('Ya estás inscrito en este taller.');
    await expect.element(screen.getByText('Sin cupos disponibles', { exact: true })).toBeInTheDocument();
    await expect.element(botones.nth(1)).toBeDisabled();
  });

  it('Mi credencial muestra el QR con el formato que lee la app del monitor y el código', async () => {
    entrarComoAsistente();
    simularFetch(() => json(sobre(perfil)));
    ir('#/credencial');
    const screen = await render(<App />);

    await expect.element(screen.getByText('REG-AB12CD34', { exact: true })).toBeInTheDocument();
    const qr = screen.getByRole('img', { name: 'Mi código QR REG-AB12CD34' }).element();
    expect(qr.querySelector('path')?.getAttribute('d')).toMatch(/^M\d+ \d+h1v1h-1z/);
    await expect.element(screen.getByText(/Vecino · SyncPass/)).toBeInTheDocument();
  });
});
