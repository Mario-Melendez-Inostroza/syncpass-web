import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';
import { Barra } from './Barra';

describe('Barra', () => {
  it('expone el progreso como barra accesible con su valor y su máximo', async () => {
    const screen = await render(<Barra etiqueta="Cupos ocupados" valor={18} maximo={30} />);

    const barra = screen.getByRole('progressbar', { name: 'Cupos ocupados' });
    await expect.element(barra).toHaveAttribute('aria-valuenow', '18');
    await expect.element(barra).toHaveAttribute('aria-valuemax', '30');
    await expect.element(barra).toHaveAttribute('aria-valuemin', '0');
  });

  it('también escribe el valor como texto, para quien no ve la barra', async () => {
    const screen = await render(<Barra etiqueta="Cupos ocupados" valor={18} maximo={30} />);

    await expect.element(screen.getByText('18 de 30', { exact: true })).toBeInTheDocument();
  });

  it('usa el detalle cuando se indica', async () => {
    const screen = await render(<Barra etiqueta="Dentro del radio" valor={16} maximo={18} detalle="16 (89 %)" />);

    await expect.element(screen.getByText('16 (89 %)', { exact: true })).toBeInTheDocument();
  });

  it('el ancho de la barra es el porcentaje, sin pasar de 100 %', async () => {
    const { container, rerender } = await render(<Barra etiqueta="x" valor={15} maximo={30} />);
    const relleno = () => container.querySelector<HTMLElement>('[role="progressbar"] > div')!;
    expect(relleno().style.width).toBe('50%');

    await rerender(<Barra etiqueta="x" valor={99} maximo={30} />);
    expect(relleno().style.width).toBe('100%');
  });

  it('con máximo 0 no divide por cero: queda en 0 %', async () => {
    const { container } = await render(<Barra etiqueta="x" valor={5} maximo={0} />);

    expect(container.querySelector<HTMLElement>('[role="progressbar"] > div')!.style.width).toBe('0%');
  });
});
