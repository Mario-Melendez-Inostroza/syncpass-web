import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import App from '../../App/App';
import { json, ir, servidor, iniciarComoCoordinador, cifraDe } from '../../test/helpers';

beforeEach(() => {
  ir('#/');
  iniciarComoCoordinador();
});

describe('informes de impacto', () => {
  afterEach(() => vi.restoreAllMocks());

  it('muestra los totales generales y cada proyecto con sus eventos', async () => {
    servidor();
    ir('#/informes');
    const screen = await render(<App />);

    await expect.element(screen.getByRole('heading', { name: 'Todos los proyectos', exact: true })).toBeInTheDocument();
    await expect.poll(cifraDe(screen.getByText('Asistentes únicos', { exact: true }))).toContain('25');
    await expect.poll(cifraDe(screen.getByText('Quórum mínimo cumplido', { exact: true }))).toContain('1 de 1');
    const tabla = screen.getByRole('table', { name: 'Eventos de Alfabetización digital' });
    await expect.element(tabla.getByText('Cumplido (20)', { exact: true })).toBeInTheDocument();
    await expect.element(tabla.getByText('Sin mínimo', { exact: true })).toBeInTheDocument();
    await expect.element(screen.getByText('Este proyecto todavía no tiene eventos.', { exact: true })).toBeInTheDocument();
    await expect.element(screen.getByText(/Muy claro/)).toBeInTheDocument();
  });

  it('al elegir un proyecto muestra solo ese y sus propios totales', async () => {
    servidor();
    ir('#/informes');
    const screen = await render(<App />);
    await expect.element(screen.getByRole('heading', { name: 'Todos los proyectos', exact: true })).toBeInTheDocument();

    await screen.getByLabelText(/^Proyecto/).selectOptions('2');

    // título del informe y de la sección
    await expect.poll(() => screen.getByRole('heading', { name: 'Huerta comunitaria', level: 2, exact: true }).elements().length).toBe(2);
    await expect.element(screen.getByRole('table', { name: 'Eventos de Alfabetización digital' })).not.toBeInTheDocument();
    await expect.poll(cifraDe(screen.getByText('Asistentes únicos', { exact: true }))).toContain('0');
  });

  it('descarga el CSV con una fila por evento y los decimales con coma', async () => {
    servidor();
    const crear = vi.fn(() => 'blob:falso');
    vi.spyOn(URL, 'createObjectURL').mockImplementation(crear);
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
    const clic = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    ir('#/informes');
    const screen = await render(<App />);

    await screen.getByRole('button', { name: 'Descargar CSV' }).click();

    await vi.waitFor(() => expect(clic).toHaveBeenCalledTimes(1));
    const texto = await (crear.mock.calls[0] as unknown as [Blob])[0].text();
    const lineas = texto.replace('﻿', '').trim().split('\r\n');
    expect(lineas).toHaveLength(3); // encabezado + 2 eventos
    expect(lineas[1]).toContain('Alfabetización digital;Taller de correo electrónico;2026-10-28T15:00:00Z;30;20;Cumplido;22;20;1;1;18;81,8;4,4;4,1;1');
  });

  it('imprime con el botón', async () => {
    servidor();
    const imprimir = vi.spyOn(window, 'print').mockImplementation(() => {});
    ir('#/informes');
    const screen = await render(<App />);

    await screen.getByRole('button', { name: 'Imprimir / guardar PDF' }).click();
    await vi.waitFor(() => expect(imprimir).toHaveBeenCalledTimes(1));
  });

  it('si el servidor falla muestra el error con reintento', async () => {
    servidor((l) => (l.url.endsWith('/api/informes') ? json({ error: 'FORBIDDEN', mensaje: 'Sin permiso', status: 403 }, 403) : undefined));
    ir('#/informes');
    const screen = await render(<App />);

    await expect.element(screen.getByRole('alert')).toBeInTheDocument();
    await expect.element(screen.getByRole('button', { name: 'Reintentar' })).toBeInTheDocument();
  });
});

describe('texto del informe', () => {
  it('la línea «Generado el…» no termina una hora «p. m.» con un segundo punto', async () => {
    servidor();
    iniciarComoCoordinador();
    ir('#/informes');
    const screen = await render(<App />);

    await expect.element(screen.getByText(/Generado el/)).toBeInTheDocument();
    const texto = screen.getByText(/Generado el/).element().textContent ?? '';
    expect(texto).not.toContain('..');
    expect(texto).toContain(' · incluye solo lo que ya se sincronizó');
  });
});
