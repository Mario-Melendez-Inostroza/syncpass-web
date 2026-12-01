import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';
import { CodigoQrSvg } from './CodigoQrSvg';

const dibujo = (svg: Element) => svg.querySelector('path')!.getAttribute('d')!;

describe('CodigoQrSvg', () => {
  it('es una imagen accesible con la etiqueta indicada', async () => {
    const screen = await render(<CodigoQrSvg texto="ASISTENTE_7" etiqueta="Código QR de INS-000007" />);

    await expect.element(screen.getByRole('img', { name: 'Código QR de INS-000007' })).toBeInTheDocument();
  });

  it('dibuja módulos negros (el dibujo no queda vacío)', async () => {
    const screen = await render(<CodigoQrSvg texto="ASISTENTE_7" etiqueta="QR" />);

    expect(dibujo(screen.getByRole('img', { name: 'QR' }).element())).toMatch(/^M\d+ \d+h1v1h-1z/);
  });

  it('el mismo texto da siempre el mismo dibujo y otro texto da otro', async () => {
    const a = await render(<CodigoQrSvg texto="ASISTENTE_7" etiqueta="a" />);
    const b = await render(<CodigoQrSvg texto="ASISTENTE_7" etiqueta="b" />);
    const c = await render(<CodigoQrSvg texto="ASISTENTE_8" etiqueta="c" />);

    const da = dibujo(a.getByRole('img', { name: 'a', exact: true }).element());
    const db = dibujo(b.getByRole('img', { name: 'b', exact: true }).element());
    const dc = dibujo(c.getByRole('img', { name: 'c', exact: true }).element());
    expect(da).toBe(db);
    expect(da).not.toBe(dc);
  });

  it('no inyecta HTML: solo un svg con un path', async () => {
    const screen = await render(<CodigoQrSvg texto="<img src=x onerror=alert(1)>" etiqueta="QR" />);

    const svg = screen.getByRole('img', { name: 'QR' }).element();
    expect(svg.querySelectorAll('*')).toHaveLength(1);
    expect(svg.querySelector('img')).toBeNull();
  });

  it('acepta una clase para el tamaño', async () => {
    const screen = await render(<CodigoQrSvg texto="x" etiqueta="QR" className="h-48 w-48" />);

    expect(screen.getByRole('img', { name: 'QR' }).element().getAttribute('class')).toContain('h-48');
  });
});
