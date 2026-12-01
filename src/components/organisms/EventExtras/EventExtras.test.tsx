import { beforeEach, describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';
import App from '../../../App/App';
import { json, resumenDePrueba, sobre, ir, servidor, iniciarComoCoordinador } from '../../../test/helpers';

beforeEach(() => {
  ir('#/');
  iniciarComoCoordinador();
});

describe('quórum mínimo en el evento', () => {
  it('muestra cuántos faltan cuando aún no se cumple', async () => {
    servidor();
    ir('#/eventos/12');
    const screen = await render(<App />);

    await expect.element(screen.getByText('Faltan 2 para el quórum', { exact: true })).toBeInTheDocument();
    await expect
      .element(screen.getByRole('progressbar', { name: 'Avance hacia el quórum mínimo', exact: true }))
      .toHaveAttribute('aria-valuenow', '18');
  });

  it('indica que se cumplió', async () => {
    servidor((l) =>
      /\/resumen$/.test(l.url) ? json(sobre({ ...resumenDePrueba, totalMarcados: 25, quorumCumplido: true })) : undefined,
    );
    ir('#/eventos/12');
    const screen = await render(<App />);

    await expect.element(screen.getByText('Quórum cumplido', { exact: true })).toBeInTheDocument();
  });

  it('si el evento no define mínimo lo dice y ofrece editarlo, sin dar un veredicto', async () => {
    servidor((l) =>
      /\/resumen$/.test(l.url) ? json(sobre({ ...resumenDePrueba, quorumMinimo: null, quorumCumplido: null })) : undefined,
    );
    ir('#/eventos/12');
    const screen = await render(<App />);

    await expect.element(screen.getByText(/no define un quórum mínimo/)).toBeInTheDocument();
    await expect.element(screen.getByText('Quórum cumplido', { exact: true })).not.toBeInTheDocument();
    await expect.element(screen.getByRole('link', { name: 'editar el evento' })).toHaveAttribute('href', '#/eventos/12/editar');
  });
});

describe('comentarios del evento', () => {
  it('lista los comentarios sin ningún dato de quién los escribió', async () => {
    servidor((l) =>
      /\/comentarios$/.test(l.url)
        ? json(sobre([{ satisfaccion: 5, utilidad: 4, comentario: 'Aprendí mucho', enviadaEn: '2026-10-28T16:00:00Z' }]))
        : undefined,
    );
    ir('#/eventos/12');
    const screen = await render(<App />);

    await expect.element(screen.getByText('Aprendí mucho', { exact: true })).toBeInTheDocument();
    await expect.element(screen.getByText(/Satisfacción 5\/5 · Utilidad 4\/5/)).toBeInTheDocument();
  });

  it('sin comentarios lo dice', async () => {
    servidor();
    ir('#/eventos/12');
    const screen = await render(<App />);

    await expect.element(screen.getByText('Todavía no hay comentarios.', { exact: true })).toBeInTheDocument();
  });
});

describe('quién asistió', () => {
  const filas = [
    { codigo: 'DEMO-002', tipo: 'ESTUDIANTE', estadoInscripcion: 'INSCRITO', marcadoEn: '2026-11-05T15:20:00Z', estadoValidacion: 'FUERA_DE_RADIO', distanciaMetros: 340, satisfaccion: null, utilidad: null },
    { codigo: 'DEMO-001', tipo: 'VECINO', estadoInscripcion: 'INSCRITO', marcadoEn: '2026-11-05T15:05:00Z', estadoValidacion: 'VALIDA', distanciaMetros: 12, satisfaccion: 5, utilidad: 4 },
  ];

  it('no pide la lista hasta que se abre, y luego la muestra ordenada por hora', async () => {
    const llamadas: string[] = [];
    servidor((l) => {
      llamadas.push(l.url);
      return /\/api\/eventos\/12\/asistencias$/.test(l.url) ? json(sobre(filas)) : undefined;
    });
    ir('#/eventos/12');
    const screen = await render(<App />);
    await expect.element(screen.getByRole('button', { name: 'Ver quién asistió' })).toBeInTheDocument();
    expect(llamadas.some((u) => u.endsWith('/asistencias'))).toBe(false);

    await screen.getByRole('button', { name: 'Ver quién asistió' }).click();

    await expect.element(screen.getByText('2 personas asistieron', { exact: true })).toBeInTheDocument();
    const codigos = [...document.querySelectorAll('tbody td:first-child')].map((td) => td.textContent);
    expect(codigos).toEqual(['DEMO-001', 'DEMO-002']);
    const celdas = [...document.querySelectorAll('tbody td')].map((td) => td.textContent);
    expect(celdas).toContain('Fuera del radio');
    expect(celdas).toContain('Dentro del radio');
    expect(celdas.filter((c) => c === 'Respondida')).toHaveLength(1);
  });

  it('si todavía no hay asistencias lo dice', async () => {
    servidor((l) => (/\/asistencias$/.test(l.url) ? json(sobre([])) : undefined));
    ir('#/eventos/12');
    const screen = await render(<App />);

    await screen.getByRole('button', { name: 'Ver quién asistió' }).click();

    await expect.element(screen.getByText('Todavía no hay asistencias sincronizadas.', { exact: true })).toBeInTheDocument();
  });
});
