import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';
import { Card } from './Card';

describe('Card', () => {
  it('muestra su contenido dentro de una sección', async () => {
    const screen = await render(
      <Card>
        <p>Contenido</p>
      </Card>,
    );

    const texto = screen.getByText('Contenido', { exact: true });
    await expect.element(texto).toBeInTheDocument();
    expect(texto.element().closest('section')).not.toBeNull();
  });

  it('agrega la clase extra sin perder el estilo base', async () => {
    const { container } = await render(<Card className="mt-4">x</Card>);

    const seccion = container.querySelector('section')!;
    expect(seccion.className).toContain('mt-4');
    expect(seccion.className).toContain('rounded-2xl');
  });
});
