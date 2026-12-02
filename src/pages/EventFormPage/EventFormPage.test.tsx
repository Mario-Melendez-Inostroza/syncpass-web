import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import App from '../../App/App';
import { API_BASE_URL } from '../../config/config';
import { json, sobre, textoDe, ir, servidor, llamadasDe, iniciarComoCoordinador } from '../../test/helpers';

beforeEach(() => {
  ir('#/');
  iniciarComoCoordinador();
});

describe('formulario de evento', () => {
  it('crea un evento desde un proyecto: viene preseleccionado, convierte la hora a UTC y usa el radio por defecto', async () => {
    const { llamadas } = servidor();
    ir('#/proyectos/1/eventos/nuevo');
    const screen = await render(<App />);

    await expect.element(screen.getByLabelText(/^Proyecto/)).toHaveValue('1');
    await screen.getByLabelText('Nombre del evento').fill('Taller de compostaje');
    await screen.getByLabelText('Fecha y hora').fill('2026-11-20T15:00');
    await screen.getByLabelText('Cupos máximos (opcional)').fill('25');
    await screen.getByLabelText('Latitud').fill('-33,45');
    await screen.getByLabelText('Longitud').fill('-70.66');
    await screen.getByRole('button', { name: 'Guardar evento' }).click();

    await vi.waitFor(() => expect(llamadasDe(llamadas, 'POST')).toHaveLength(1));
    expect(llamadasDe(llamadas, 'POST')[0].url).toBe(`${API_BASE_URL}/api/eventos`);
    expect(llamadasDe(llamadas, 'POST')[0].cuerpo).toEqual({
      proyectoId: 1,
      nombre: 'Taller de compostaje',
      fechaHoraProgramada: new Date('2026-11-20T15:00').toISOString(),
      cuposMaximos: 25,
      quorumMinimo: null,
      recinto: null,
      latitud: -33.45,
      longitud: -70.66,
      radioMetros: 200,
    });
    await vi.waitFor(() => expect(window.location.hash).toBe('#/'));
  });

  it.each([
    ['solo la latitud', '-33.45', '', 'juntas'],
    ['una latitud fuera de rango', '95', '-70', 'entre -90 y 90'],
    ['coordenadas que no son números', 'abc', '-70', 'deben ser números'],
  ])('rechaza %s antes de enviar', async (_caso, lat, lon, mensaje) => {
    const { llamadas } = servidor();
    ir('#/proyectos/1/eventos/nuevo');
    const screen = await render(<App />);

    await screen.getByLabelText('Nombre del evento').fill('Taller');
    await screen.getByLabelText('Fecha y hora').fill('2026-11-20T15:00');
    if (lat) await screen.getByLabelText('Latitud').fill(lat);
    if (lon) await screen.getByLabelText('Longitud').fill(lon);
    await screen.getByRole('button', { name: 'Guardar evento' }).click();

    await expect.poll(textoDe(screen.getByRole('alert'))).toContain(mensaje);
    expect(llamadasDe(llamadas, 'POST')).toHaveLength(0);
  });

  it('cupos en cero y radio inválido se rechazan', async () => {
    servidor();
    ir('#/proyectos/1/eventos/nuevo');
    const screen = await render(<App />);

    await screen.getByLabelText('Nombre del evento').fill('Taller');
    await screen.getByLabelText('Fecha y hora').fill('2026-11-20T15:00');
    await screen.getByLabelText('Cupos máximos (opcional)').fill('0');
    await screen.getByRole('button', { name: 'Guardar evento' }).click();
    await expect.poll(textoDe(screen.getByRole('alert'))).toContain('cupos deben ser un número entero mayor que 0');

    await screen.getByLabelText('Cupos máximos (opcional)').clear();
    await screen.getByLabelText('Radio (metros)').clear();
    await screen.getByLabelText('Radio (metros)').fill('-5');
    await screen.getByRole('button', { name: 'Guardar evento' }).click();
    await expect.poll(textoDe(screen.getByRole('alert'))).toContain('radio debe ser un número entero');
  });

  it('editar: rellena el evento, incluida la hora local, y envía un PUT', async () => {
    const { llamadas } = servidor();
    ir('#/eventos/12/editar');
    const screen = await render(<App />);

    await expect.element(screen.getByLabelText('Nombre del evento')).toHaveValue('Taller de correo electrónico');
    await expect.element(screen.getByLabelText('Cupos máximos (opcional)')).toHaveValue('30');
    await expect.element(screen.getByLabelText('Latitud')).toHaveValue('-33.5121');
    await screen.getByRole('button', { name: 'Guardar evento' }).click();

    await vi.waitFor(() => expect(llamadasDe(llamadas, 'PUT')).toHaveLength(1));
    expect(llamadasDe(llamadas, 'PUT')[0].url).toBe(`${API_BASE_URL}/api/eventos/12`);
    // La hora sobrevive al ida y vuelta por el formulario sin correrse.
    expect(llamadasDe(llamadas, 'PUT')[0].cuerpo).toMatchObject({
      proyectoId: 1,
      fechaHoraProgramada: '2026-10-28T15:00:00.000Z',
      radioMetros: 200,
    });
  });

  it('eliminar un evento con asistencias muestra el 409 del servidor', async () => {
    servidor((l) =>
      l.metodo === 'DELETE'
        ? json({ error: 'CONFLICT', mensaje: 'El evento ya tiene asistencias registradas y no se puede eliminar', status: 409 }, 409)
        : undefined,
    );
    ir('#/eventos/12/editar');
    const screen = await render(<App />);

    await screen.getByRole('button', { name: 'Eliminar evento' }).click();
    await screen.getByRole('button', { name: 'Sí, eliminar' }).click();

    await expect.poll(textoDe(screen.getByRole('alert'))).toContain('ya tiene asistencias registradas');
    expect(window.location.hash).toBe('#/eventos/12/editar');
  });

  it('sin ningún proyecto explica que primero hay que crear uno', async () => {
    servidor((l) =>
      l.url.endsWith('/api/sync/catalogo') ? json(sobre({ servidorEn: 'x', proyectos: [], eventos: [], asistentes: [] })) : undefined,
    );
    ir('#/proyectos/1/eventos/nuevo');
    const screen = await render(<App />);

    await expect.poll(textoDe(screen.getByRole('alert'))).toContain('Primero crea un proyecto');
  });

  it('una dirección con un id inválido es "página no encontrada"', async () => {
    servidor();
    ir('#/eventos/abc/editar');
    const screen = await render(<App />);

    await expect.element(screen.getByText('Página no encontrada')).toBeInTheDocument();
  });
});

describe('quórum mínimo en el formulario del evento', () => {
  it('el formulario envía el mínimo y rechaza uno mayor que los cupos o no entero', async () => {
    const { llamadas } = servidor((l) => (l.metodo === 'POST' ? json(sobre({ id: 99 }), 201) : undefined));
    ir('#/proyectos/1/eventos/nuevo');
    const screen = await render(<App />);

    await screen.getByLabelText('Nombre del evento').fill('Taller');
    await screen.getByLabelText('Fecha y hora').fill('2026-11-20T15:00');
    await screen.getByLabelText('Cupos máximos (opcional)').fill('25');

    await screen.getByLabelText('Quórum mínimo (opcional)').fill('30');
    await screen.getByRole('button', { name: 'Guardar evento' }).click();
    await expect.poll(textoDe(screen.getByRole('alert'))).toContain('El quórum mínimo no puede superar los cupos máximos.');

    await screen.getByLabelText('Quórum mínimo (opcional)').fill('0');
    await screen.getByRole('button', { name: 'Guardar evento' }).click();
    await expect.poll(textoDe(screen.getByRole('alert'))).toContain('El quórum mínimo debe ser un número entero mayor que 0.');
    expect(llamadasDe(llamadas, 'POST')).toHaveLength(0);

    await screen.getByLabelText('Quórum mínimo (opcional)').fill('15');
    await screen.getByRole('button', { name: 'Guardar evento' }).click();
    await vi.waitFor(() => expect(llamadasDe(llamadas, 'POST')).toHaveLength(1));
    expect(llamadasDe(llamadas, 'POST')[0].cuerpo).toMatchObject({ cuposMaximos: 25, quorumMinimo: 15 });
  });
});
