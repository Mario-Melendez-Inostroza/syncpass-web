import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';
import { Field } from './Field';

describe('Field', () => {
  it('la etiqueta envuelve al control: se encuentra por su nombre', async () => {
    const screen = await render(
      <Field etiqueta="Nombre del evento">
        <input type="text" />
      </Field>,
    );

    await expect.element(screen.getByLabelText('Nombre del evento')).toBeInTheDocument();
  });

  it('sin ayuda no escribe ningún texto extra', async () => {
    const { container } = await render(
      <Field etiqueta="Nombre">
        <input type="text" />
      </Field>,
    );

    expect(container.querySelectorAll('span')).toHaveLength(0);
  });

  it('la ayuda se muestra FUERA de la etiqueta, así no pasa a ser parte del nombre del campo', async () => {
    const screen = await render(
      <Field etiqueta="Radio (metros)" ayuda="Distancia máxima para marcar asistencia.">
        <input type="text" />
      </Field>,
    );

    await expect.element(screen.getByText('Distancia máxima para marcar asistencia.', { exact: true })).toBeInTheDocument();
    // Si la ayuda estuviera dentro de la etiqueta, esta búsqueda exacta no encontraría el campo.
    await expect.element(screen.getByLabelText('Radio (metros)')).toBeInTheDocument();
  });
});
