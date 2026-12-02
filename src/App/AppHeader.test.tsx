import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { page } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import '../index.css';
import App from './App';
import { catalogoDePrueba, iniciarComoCoordinador, ir, json, simularFetch, sobre } from '../test/helpers';

beforeEach(() => ir('#/'));

// Necesita los estilos reales: en un teléfono el logo llegaba a medir 0 px y «Cerrar sesión» salía de la pantalla.
describe('cabecera en un teléfono', () => {
  afterEach(async () => {
    await page.viewport(1280, 720);
  });

  it.each([320, 360])('a %i px el logo se ve y nada se sale de la pantalla', async (ancho) => {
    await page.viewport(ancho, 740);
    iniciarComoCoordinador();
    simularFetch(() => json(sobre(catalogoDePrueba)));
    const screen = await render(<App />);
    await expect.element(screen.getByText('Alfabetización digital', { exact: true })).toBeInTheDocument();

    const logo = screen.getByRole('img', { name: 'SyncPass' }).element();
    await expect.poll(() => logo.getBoundingClientRect().width).toBeGreaterThan(60);
    const salida = screen.getByRole('button', { name: 'Cerrar sesión' }).element();
    expect(salida.getBoundingClientRect().right).toBeLessThanOrEqual(ancho);
    expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(ancho);
  });
});
