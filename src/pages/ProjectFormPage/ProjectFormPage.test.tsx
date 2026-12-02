import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import App from '../../App/App';
import { API_BASE_URL } from '../../config/config';
import { json, textoDe, ir, servidor, llamadasDe, iniciarComoCoordinador, proyectoEntrada } from '../../test/helpers';

beforeEach(() => {
  ir('#/');
  iniciarComoCoordinador();
});

describe('formulario de proyecto', () => {
  it('crea un proyecto: valida, envía el cuerpo correcto y vuelve a la lista', async () => {
    const { llamadas } = servidor();
    ir('#/proyectos/nuevo');
    const screen = await render(<App />);

    await screen.getByLabelText('Título').fill('  Huerta comunitaria ');
    await screen.getByLabelText('Área temática').fill('emprendimiento');
    await screen.getByLabelText('Unidad vecinal').fill('UV-5');
    await screen.getByLabelText('Fecha de inicio').fill('2026-09-01');
    await screen.getByRole('button', { name: 'Guardar proyecto' }).click();

    await vi.waitFor(() => expect(llamadasDe(llamadas, 'POST')).toHaveLength(1));
    expect(llamadasDe(llamadas, 'POST')[0].cuerpo).toEqual(proyectoEntrada);
    await vi.waitFor(() => expect(window.location.hash).toBe('#/'));
  });

  it('con campos obligatorios vacíos avisa y NO llama al servidor', async () => {
    const { llamadas } = servidor();
    ir('#/proyectos/nuevo');
    const screen = await render(<App />);

    await screen.getByRole('button', { name: 'Guardar proyecto' }).click();

    await expect.poll(textoDe(screen.getByRole('alert'))).toContain('Escribe el título del proyecto.');
    expect(llamadasDe(llamadas, 'POST')).toHaveLength(0);
  });

  it('una fecha de término anterior a la de inicio se rechaza antes de enviar', async () => {
    const { llamadas } = servidor();
    ir('#/proyectos/nuevo');
    const screen = await render(<App />);

    await screen.getByLabelText('Título').fill('X');
    await screen.getByLabelText('Área temática').fill('a');
    await screen.getByLabelText('Unidad vecinal').fill('b');
    await screen.getByLabelText('Fecha de inicio').fill('2026-12-01');
    await screen.getByLabelText('Fecha de término (opcional)').fill('2026-09-01');
    await screen.getByRole('button', { name: 'Guardar proyecto' }).click();

    await expect.poll(textoDe(screen.getByRole('alert'))).toContain('anterior a la de inicio');
    expect(llamadasDe(llamadas, 'POST')).toHaveLength(0);
  });

  it('editar: rellena el formulario con el proyecto y envía un PUT', async () => {
    const { llamadas } = servidor();
    ir('#/proyectos/1/editar');
    const screen = await render(<App />);

    const titulo = screen.getByLabelText('Título');
    await expect.element(titulo).toBeInTheDocument();
    await expect.element(titulo).toHaveValue('Alfabetización digital');
    await expect.element(screen.getByLabelText(/^Estado/)).toHaveValue('EN_CURSO');
        await titulo.fill('Alfabetización 2.0');
    await screen.getByRole('button', { name: 'Guardar proyecto' }).click();

    await vi.waitFor(() => expect(llamadasDe(llamadas, 'PUT')).toHaveLength(1));
    expect(llamadasDe(llamadas, 'PUT')[0].url).toBe(`${API_BASE_URL}/api/proyectos/1`);
    expect(llamadasDe(llamadas, 'PUT')[0].cuerpo).toMatchObject({ titulo: 'Alfabetización 2.0', estado: 'EN_CURSO' });
  });

  it('eliminar pide confirmación y un 409 del servidor se muestra tal cual, sin cerrar el formulario', async () => {
    const { llamadas } = servidor((l) =>
      l.metodo === 'DELETE'
        ? json({ error: 'CONFLICT', mensaje: 'El proyecto tiene eventos; elimínalos primero', status: 409 }, 409)
        : undefined,
    );
    ir('#/proyectos/1/editar');
    const screen = await render(<App />);

    await screen.getByRole('button', { name: 'Eliminar proyecto' }).click();
    expect(llamadasDe(llamadas, 'DELETE')).toHaveLength(0);
    await screen.getByRole('button', { name: 'Sí, eliminar' }).click();

    await expect.poll(textoDe(screen.getByRole('alert'))).toContain('El proyecto tiene eventos; elimínalos primero');
    await expect.element(screen.getByLabelText('Título')).toBeInTheDocument();
    expect(window.location.hash).toBe('#/proyectos/1/editar');
  });

  it('eliminar un proyecto vacío vuelve a la lista', async () => {
    const { llamadas } = servidor();
    ir('#/proyectos/1/editar');
    const screen = await render(<App />);

    await screen.getByRole('button', { name: 'Eliminar proyecto' }).click();
    await screen.getByRole('button', { name: 'Sí, eliminar' }).click();

    await vi.waitFor(() => expect(llamadasDe(llamadas, 'DELETE')).toHaveLength(1));
    await vi.waitFor(() => expect(window.location.hash).toBe('#/'));
  });

  it('un proyecto que no existe lo dice en lugar de mostrar un formulario vacío', async () => {
    servidor();
    ir('#/proyectos/999/editar');
    const screen = await render(<App />);

    await expect.poll(textoDe(screen.getByRole('alert'))).toContain('El proyecto no existe.');
  });
});
