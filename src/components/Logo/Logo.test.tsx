import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';
import { Logo } from './Logo';

describe('Logo', () => {
  it('es una imagen con el texto alternativo "SyncPass"', async () => {
    const screen = await render(<Logo />);

    const imagen = screen.getByRole('img', { name: 'SyncPass' });
    await expect.element(imagen).toBeInTheDocument();
    await expect.element(imagen).toHaveAttribute('src');
  });

  it.each([
    ['normal', 'h-9'],
    ['pequeno', 'h-8'],
    ['grande', 'h-16'],
  ] as const)('el tamaño %s usa la altura %s', async (tamano, clase) => {
    const screen = await render(<Logo tamano={tamano} />);

    expect(screen.getByRole('img', { name: 'SyncPass' }).element().className).toContain(clase);
  });
});
