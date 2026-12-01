import { beforeEach, describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';
import App from '../../App/App';
import { json, resumenDePrueba, sobre, ir, servidor, iniciarComoCoordinador } from '../../test/ayudas';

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
