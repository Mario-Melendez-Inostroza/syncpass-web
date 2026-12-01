import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';
import { Cargando } from './Cargando';

describe('Cargando', () => {
  it('por defecto dice "Cargando…" y se anuncia como estado', async () => {
    const screen = await render(<Cargando />);

    await expect.element(screen.getByRole('status')).toBeInTheDocument();
    expect(screen.getByRole('status').element().textContent).toBe('Cargando…');
  });

  it('acepta un texto propio', async () => {
    const screen = await render(<Cargando texto="Cargando el quórum…" />);

    expect(screen.getByRole('status').element().textContent).toBe('Cargando el quórum…');
  });
});
