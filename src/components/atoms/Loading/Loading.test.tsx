import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';
import { Loading } from './Loading';

describe('Loading', () => {
  it('por defecto dice "Cargando…" y se anuncia como estado', async () => {
    const screen = await render(<Loading />);

    await expect.element(screen.getByRole('status')).toBeInTheDocument();
    expect(screen.getByRole('status').element().textContent).toBe('Cargando…');
  });

  it('acepta un texto propio', async () => {
    const screen = await render(<Loading texto="Cargando el quórum…" />);

    expect(screen.getByRole('status').element().textContent).toBe('Cargando el quórum…');
  });
});
