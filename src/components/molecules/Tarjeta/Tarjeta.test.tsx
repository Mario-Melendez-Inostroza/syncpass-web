import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';
import { Tarjeta } from './Tarjeta';

describe('Tarjeta', () => {
  it('muestra su contenido dentro de una sección', async () => {
    const screen = await render(
      <Tarjeta>
        <p>Contenido</p>
      </Tarjeta>,
    );

    const texto = screen.getByText('Contenido', { exact: true });
    await expect.element(texto).toBeInTheDocument();
    expect(texto.element().closest('section')).not.toBeNull();
  });

  it('agrega la clase extra sin perder el estilo base', async () => {
    const { container } = await render(<Tarjeta className="mt-4">x</Tarjeta>);

    const seccion = container.querySelector('section')!;
    expect(seccion.className).toContain('mt-4');
    expect(seccion.className).toContain('rounded-2xl');
  });
});
