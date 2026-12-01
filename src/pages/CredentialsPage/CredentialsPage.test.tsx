import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import App from '../../App/App';
import { json, sobre, ir, servidor, iniciarComoCoordinador } from '../../test/helpers';

beforeEach(() => {
  ir('#/');
  iniciarComoCoordinador();
});

describe('credenciales QR', () => {
  it('genera un QR por asistente inscrito con el formato que lee la app', async () => {
    servidor();
    ir('#/asistentes/credenciales');
    const screen = await render(<App />);

    const qr = screen.getByRole('img', { name: 'Código QR de INS-000001' });
    await expect.element(qr).toBeInTheDocument();
    await expect.poll(() => screen.getByRole('img', { name: /Código QR/ }).elements().length).toBe(2); // solo inscritos por defecto
    await expect.element(screen.getByRole('img', { name: /TER-/ })).not.toBeInTheDocument();
    // El dibujo no es vacío: tiene módulos negros.
    expect(qr.element().querySelector('path')?.getAttribute('d')).toMatch(/^M\d+ \d+h1v1h-1z/);
  });

  it('el QR cambia con el asistente y se pueden incluir los sin inscripción', async () => {
    servidor();
    ir('#/asistentes/credenciales');
    const screen = await render(<App />);
    const imgPrimero = screen.getByRole('img', { name: 'Código QR de INS-000001' });
    await expect.element(imgPrimero).toBeInTheDocument();
    const primero = imgPrimero.element().innerHTML;
    const segundo = screen.getByRole('img', { name: 'Código QR de INS-000002' }).element().innerHTML;
    expect(primero).not.toBe(segundo);

    await screen.getByLabelText('Solo inscritos').click();
    await expect.poll(() => screen.getByRole('img', { name: /Código QR/ }).elements().length).toBe(3);
    await screen.getByLabelText(/^Tipo/).selectOptions('ESTUDIANTE');
    await expect.poll(() => screen.getByRole('img', { name: /Código QR/ }).elements().length).toBe(1);
  });

  it('imprime con el botón y no deja imprimir si no hay credenciales', async () => {
    servidor((l) => (l.url.endsWith('/api/asistentes') ? json(sobre([])) : undefined));
    const imprimir = vi.spyOn(window, 'print').mockImplementation(() => {});
    ir('#/asistentes/credenciales');
    const screen = await render(<App />);

    await expect.element(screen.getByText(/No hay asistentes con esos filtros/)).toBeInTheDocument();
    await expect.element(screen.getByRole('button', { name: 'Imprimir' })).toBeDisabled();
    expect(imprimir).not.toHaveBeenCalled();
    imprimir.mockRestore();
  });
});
