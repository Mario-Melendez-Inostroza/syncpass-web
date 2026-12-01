import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { ErrorCaja } from './ErrorCaja';

describe('ErrorCaja', () => {
  it('muestra el mensaje del error como alerta', async () => {
    const screen = await render(<ErrorCaja error={new Error('Sin conexión con el servidor')} />);

    const alerta = screen.getByRole('alert');
    await expect.element(alerta).toBeInTheDocument();
    expect(alerta.element().textContent).toContain('Sin conexión con el servidor');
  });

  it('sin función de reintento no ofrece el botón', async () => {
    const screen = await render(<ErrorCaja error={new Error('x')} />);

    await expect.element(screen.getByRole('button', { name: 'Reintentar' })).not.toBeInTheDocument();
  });

  it('con función de reintento ofrece el botón y la llama al pulsarlo', async () => {
    const reintentar = vi.fn();
    const screen = await render(<ErrorCaja error={new Error('x')} onReintentar={reintentar} />);

    await screen.getByRole('button', { name: 'Reintentar' }).click();

    expect(reintentar).toHaveBeenCalledTimes(1);
  });
});
