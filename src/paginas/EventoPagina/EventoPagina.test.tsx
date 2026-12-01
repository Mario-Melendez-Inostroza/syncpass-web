import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import App from '../../App/App';
import { REFRESCO_QUORUM_MS } from '../../config/config';
import { json, resumenDePrueba, sobre, textoDe, ir, servidor, iniciarComoCoordinador, type LlamadaFetch } from '../../test/ayudas';

beforeEach(() => {
  ir('#/');
  iniciarComoCoordinador();
});

describe('quórum del evento', () => {
  it('muestra la asistencia, la ubicación y la satisfacción', async () => {
    iniciarComoCoordinador();
    servidor();
    ir('#/eventos/12');
    const screen = await render(<App />);

    await expect.element(screen.getByRole('heading', { name: 'Taller de correo electrónico', exact: true })).toBeInTheDocument();
    await expect.element(screen.getByText('de 30 cupos', { exact: true })).toBeInTheDocument();
    await expect.element(screen.getByRole('progressbar', { name: 'Cupos ocupados', exact: true })).toHaveAttribute('aria-valuenow', '18');
    await expect
      .element(screen.getByRole('progressbar', { name: 'Dentro del radio del evento', exact: true }))
      .toHaveAttribute('aria-valuenow', '16');
    await expect.element(screen.getByRole('progressbar', { name: 'Fuera del radio', exact: true })).toHaveAttribute('aria-valuenow', '1');
    await expect.element(screen.getByText('4,4 / 5', { exact: true })).toBeInTheDocument();
    await expect.element(screen.getByText('4,1 / 5', { exact: true })).toBeInTheDocument();
    await expect.element(screen.getByText('14', { exact: true })).toBeInTheDocument();
    await expect.element(screen.getByText(/78 % de los marcados/)).toBeInTheDocument();
  });

  it('un evento sin cupo definido ni encuestas no rompe y lo explica', async () => {
    iniciarComoCoordinador();
    servidor((l) =>
      /\/resumen$/.test(l.url)
        ? json(
            sobre({
              ...resumenDePrueba,
              cuposMaximos: null,
              totalMarcados: 0,
              validas: 0,
              fueraDeRadio: 0,
              sinUbicacion: 0,
              encuestasRecibidas: 0,
              satisfaccionPromedio: null,
              utilidadPromedio: null,
              primeraMarcacion: null,
              ultimaMarcacion: null,
            }),
          )
        : undefined,
    );
    ir('#/eventos/12');
    const screen = await render(<App />);

    await expect.element(screen.getByText(/Todavía no hay marcaciones sincronizadas/)).toBeInTheDocument();
    await expect.element(screen.getByText('Sin cupo máximo definido', { exact: true })).toBeInTheDocument();
    await expect.element(screen.getByText(/Todavía no hay encuestas sincronizadas/)).toBeInTheDocument();
    await expect.poll(() => screen.getByText('— / 5', { exact: true }).elements().length).toBe(2);
  });

  it('un 403 explica que falta permiso', async () => {
    iniciarComoCoordinador();
    servidor((l) => (/\/resumen$/.test(l.url) ? new Response(null, { status: 403 }) : undefined));
    ir('#/eventos/12');
    const screen = await render(<App />);

    await expect.poll(textoDe(screen.getByRole('alert'))).toContain('No tienes permiso');
  });

  it('un evento inexistente muestra el mensaje del backend', async () => {
    iniciarComoCoordinador();
    servidor((l) =>
      /\/resumen$/.test(l.url) ? json({ error: 'NOT_FOUND', mensaje: 'El evento no existe', status: 404 }, 404) : undefined,
    );
    ir('#/eventos/12');
    const screen = await render(<App />);

    await expect.poll(textoDe(screen.getByRole('alert'))).toContain('El evento no existe');
  });

  it('un id que no es un número positivo es página no encontrada', async () => {
    iniciarComoCoordinador();
    servidor();
    ir('#/eventos/abc');
    const screen = await render(<App />);

    await expect.element(screen.getByRole('heading', { name: 'Página no encontrada', exact: true })).toBeInTheDocument();
  });

  it('se puede volver a la lista de eventos', async () => {
    iniciarComoCoordinador();
    servidor();
    ir('#/eventos/12');
    const screen = await render(<App />);

    await screen.getByRole('link', { name: /Volver a los eventos/ }).click();

    await expect.element(screen.getByRole('heading', { name: 'Eventos', exact: true })).toBeInTheDocument();
  });
});

describe('monitoreo en vivo', () => {
  const pedidosDeResumen = (llamadas: LlamadaFetch[]) => llamadas.filter((l) => /\/resumen$/.test(l.url)).length;

  it('vuelve a pedir el quórum cada 15 s y se puede apagar', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    iniciarComoCoordinador();
    const { llamadas } = servidor();
    ir('#/eventos/12');
    const screen = await render(<App />);
    await expect.element(screen.getByRole('heading', { name: 'Taller de correo electrónico', exact: true })).toBeInTheDocument();
    expect(pedidosDeResumen(llamadas)).toBe(1);

    await vi.advanceTimersByTimeAsync(REFRESCO_QUORUM_MS);
    expect(pedidosDeResumen(llamadas)).toBe(2);

    // Al apagar "En vivo" deja de actualizarse.
    await screen.getByRole('checkbox', { name: /En vivo/ }).click();
    await vi.advanceTimersByTimeAsync(REFRESCO_QUORUM_MS * 3);
    expect(pedidosDeResumen(llamadas)).toBe(2);
  });

  it('si falla una actualización conserva los últimos datos y avisa', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    iniciarComoCoordinador();
    let cortado = false;
    servidor((l) => {
      if (/\/resumen$/.test(l.url) && cortado) throw new TypeError('Failed to fetch');
      return undefined;
    });
    ir('#/eventos/12');
    const screen = await render(<App />);
    await expect.element(screen.getByText('4,4 / 5', { exact: true })).toBeInTheDocument();

    cortado = true;
    await vi.advanceTimersByTimeAsync(REFRESCO_QUORUM_MS);

    const aviso = screen.getByRole('alert');
    await expect.element(aviso.getByText(/No se pudo actualizar/)).toBeInTheDocument();
    await expect.element(screen.getByText('4,4 / 5', { exact: true })).toBeInTheDocument(); // los datos no desaparecen
    await expect.element(screen.getByText('Cargando el quórum…', { exact: true })).not.toBeInTheDocument();
  });
});

describe('descarga del reporte CSV', () => {
  afterEach(() => vi.restoreAllMocks());

  const filas = [
    {
      codigo: 'TER-9F1C7E62AAAA',
      tipo: 'VECINO',
      estadoInscripcion: 'SIN_INSCRIPCION',
      marcadoEn: '2026-10-28T15:04:11Z',
      estadoValidacion: 'FUERA_DE_RADIO',
      distanciaMetros: 8200,
      satisfaccion: null,
      utilidad: null,
    },
  ];

  it('pide las asistencias, arma el CSV y lo descarga con el nombre del evento', async () => {
    servidor((l) => (l.url.endsWith('/api/eventos/12/asistencias') ? json(sobre(filas)) : undefined));
    const crear = vi.fn(() => 'blob:falso');
    vi.spyOn(URL, 'createObjectURL').mockImplementation(crear);
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
    const clic = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    ir('#/eventos/12');
    const screen = await render(<App />);

    await screen.getByRole('button', { name: 'Descargar CSV' }).click();

    await vi.waitFor(() => expect(clic).toHaveBeenCalledTimes(1));
    const texto = await (crear.mock.calls[0] as unknown as [Blob])[0].text();
    expect(texto).toContain('TER-9F1C7E62AAAA;Vecino;Sin inscripción;2026-10-28T15:04:11Z;Fuera del radio;8200;;');
    await expect.element(screen.getByRole('alert')).not.toBeInTheDocument();
  });

  it('si el servidor falla muestra el error y no descarga nada', async () => {
    servidor((l) =>
      l.url.endsWith('/api/eventos/12/asistencias') ? json({ error: 'FORBIDDEN', mensaje: 'Sin permiso', status: 403 }, 403) : undefined,
    );
    const clic = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    ir('#/eventos/12');
    const screen = await render(<App />);

    await screen.getByRole('button', { name: 'Descargar CSV' }).click();

    await expect.element(screen.getByRole('alert')).toBeInTheDocument();
    expect(clic).not.toHaveBeenCalled();
  });

  it('la pantalla del evento enlaza a su edición', async () => {
    servidor();
    ir('#/eventos/12');
    const screen = await render(<App />);

    await expect.element(screen.getByRole('link', { name: 'Editar evento' })).toHaveAttribute('href', '#/eventos/12/editar');
  });
});
