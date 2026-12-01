import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import App from '../../App/App';
import { API_BASE_URL } from '../../config/config';
import { json, sobre, textoDe, ir, servidor, llamadasDe, iniciarComoCoordinador, cifraDe } from '../../test/helpers';

beforeEach(() => {
  ir('#/');
  iniciarComoCoordinador();
});

describe('pantalla de asistentes', () => {
  it('lista a los asistentes con sus cifras y marca a los creados en terreno', async () => {
    servidor();
    ir('#/asistentes');
    const screen = await render(<App />);

    const tabla = screen.getByRole('table', { name: 'Lista de asistentes' });
    await expect.element(tabla).toBeInTheDocument();
    expect(tabla.getByRole('row').elements()).toHaveLength(4); // cabecera + 3
    const fila = tabla.getByText('TER-9F1C7E62AAAA', { exact: true }).element().closest('tr')!;
    expect(fila.textContent).toContain('En terreno');
    await expect.poll(cifraDe(screen.getByText('Creados en terreno', { exact: true }))).toContain('1');
  });

  it('filtra por código, tipo e inscripción', async () => {
    servidor();
    ir('#/asistentes');
    const screen = await render(<App />);
    const tabla = screen.getByRole('table', { name: 'Lista de asistentes' });
    await expect.element(tabla).toBeInTheDocument();

    await screen.getByLabelText(/^Filtrar por tipo/).selectOptions('VECINO');
    await expect.poll(() => tabla.getByRole('row').elements().length).toBe(3);

    await screen.getByLabelText(/^Filtrar por inscripción/).selectOptions('SIN_INSCRIPCION');
    await expect.poll(() => tabla.getByRole('row').elements().length).toBe(2);
    await expect.element(tabla.getByText('TER-9F1C7E62AAAA', { exact: true })).toBeInTheDocument();

    await screen.getByLabelText('Buscar por código').fill('INS-');
    await expect.element(screen.getByText('Ningún asistente coincide con los filtros.', { exact: true })).toBeInTheDocument();
  });

  it('agrega inscritos en lote y recarga la lista', async () => {
    const { llamadas } = servidor();
    ir('#/asistentes');
    const screen = await render(<App />);
    await expect.element(screen.getByRole('table', { name: 'Lista de asistentes' })).toBeInTheDocument();

    await screen.getByLabelText(/^Tipo/).selectOptions('ESTUDIANTE');
    await screen.getByLabelText('Cantidad').fill('5');
    await screen.getByRole('button', { name: 'Agregar', exact: true }).click();

    await expect.poll(textoDe(screen.getByRole('status'))).toContain('INS-000009');
    expect(llamadasDe(llamadas, 'POST')[0].cuerpo).toEqual({ tipo: 'ESTUDIANTE', estadoInscripcion: 'INSCRITO', cantidad: 5 });
    await vi.waitFor(() => expect(llamadasDe(llamadas, 'GET').filter((l) => l.url.endsWith('/api/asistentes'))).toHaveLength(2));
  });

  it.each(['0', '201', 'abc', '2,5'])('rechaza la cantidad %s sin llamar al servidor', async (cantidad) => {
    const { llamadas } = servidor();
    ir('#/asistentes');
    const screen = await render(<App />);
    await expect.element(screen.getByRole('table', { name: 'Lista de asistentes' })).toBeInTheDocument();

    await screen.getByLabelText('Cantidad').fill(cantidad);
    await screen.getByRole('button', { name: 'Agregar', exact: true }).click();

    await expect.poll(textoDe(screen.getByRole('alert'))).toContain('entre 1 y 200');
    expect(llamadasDe(llamadas, 'POST')).toHaveLength(0);
  });

  it('edita el tipo y la inscripción de un asistente', async () => {
    const { llamadas } = servidor();
    ir('#/asistentes');
    const screen = await render(<App />);
    await expect.element(screen.getByRole('table', { name: 'Lista de asistentes' })).toBeInTheDocument();

    await screen.getByRole('button', { name: 'Editar INS-000002' }).click();
    await screen.getByLabelText('Tipo de INS-000002').selectOptions('DOCENTE');
    await screen.getByLabelText('Inscripción de INS-000002').selectOptions('SIN_INSCRIPCION');
    await screen.getByRole('button', { name: 'Guardar', exact: true }).click();

    await vi.waitFor(() => expect(llamadasDe(llamadas, 'PUT')).toHaveLength(1));
    expect(llamadasDe(llamadas, 'PUT')[0].url).toBe(`${API_BASE_URL}/api/asistentes/2`);
    expect(llamadasDe(llamadas, 'PUT')[0].cuerpo).toEqual({ tipo: 'DOCENTE', estadoInscripcion: 'SIN_INSCRIPCION' });
    await expect.poll(textoDe(screen.getByRole('status'))).toContain('Se actualizó INS-000002.');
  });

  it('eliminar pide confirmación y un "No" no borra nada', async () => {
    const { llamadas } = servidor();
    ir('#/asistentes');
    const screen = await render(<App />);
    await expect.element(screen.getByRole('table', { name: 'Lista de asistentes' })).toBeInTheDocument();

    await screen.getByRole('button', { name: 'Eliminar INS-000002' }).click();
    await expect.element(screen.getByText('¿Eliminar INS-000002?', { exact: true })).toBeInTheDocument();
    await screen.getByRole('button', { name: 'No', exact: true }).click();
    expect(llamadasDe(llamadas, 'DELETE')).toHaveLength(0);

    await screen.getByRole('button', { name: 'Eliminar INS-000002' }).click();
    await screen.getByRole('button', { name: 'Sí, eliminar' }).click();
    await vi.waitFor(() => expect(llamadasDe(llamadas, 'DELETE')).toHaveLength(1));
    expect(llamadasDe(llamadas, 'DELETE')[0].url).toBe(`${API_BASE_URL}/api/asistentes/2`);
  });

  it('un 409 (tiene asistencias) se muestra con el mensaje del servidor', async () => {
    servidor((l) =>
      l.metodo === 'DELETE'
        ? json({ error: 'CONFLICT', mensaje: 'El asistente tiene asistencias registradas', status: 409 }, 409)
        : undefined,
    );
    ir('#/asistentes');
    const screen = await render(<App />);
    await expect.element(screen.getByRole('table', { name: 'Lista de asistentes' })).toBeInTheDocument();

    await screen.getByRole('button', { name: 'Eliminar INS-000001' }).click();
    await screen.getByRole('button', { name: 'Sí, eliminar' }).click();

    await expect.poll(textoDe(screen.getByRole('alert'))).toContain('El asistente tiene asistencias registradas');
    await expect.element(screen.getByText('¿Eliminar INS-000001?', { exact: true })).not.toBeInTheDocument();
  });

  it('sin asistentes lo explica', async () => {
    servidor((l) => (l.url.endsWith('/api/asistentes') && l.metodo === 'GET' ? json(sobre([])) : undefined));
    ir('#/asistentes');
    const screen = await render(<App />);

    await expect.element(screen.getByText(/Todavía no hay asistentes/)).toBeInTheDocument();
  });
});
