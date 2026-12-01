import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import App from '../../App/App';
import { ir } from '../../test/helpers';

beforeEach(() => ir('#/'));

describe('página de inicio (sin sesión)', () => {
  it('la raíz muestra la página de inicio: titular, descripción y accesos', async () => {
    const screen = await render(<App />);

    await expect
      .poll(() => screen.getByRole('heading', { level: 1 }).element().textContent)
      .toContain('Proyectos que conectan. Comunidades que avanzan.');
    await expect.element(screen.getByText(/plataforma integral para la gestión de proyectos comunitarios/i)).toBeInTheDocument();
    await expect.element(screen.getByText('Gestión comunitaria inteligente', { exact: true })).toBeInTheDocument();
    // Las cuatro garantías de la imagen de referencia.
    for (const texto of [/Registro rápido\s*y seguro/, /Funciona offline\s*en terreno/, /Reportes en\s*tiempo real/, /Datos protegidos\s*y confiables/]) {
      await expect.element(screen.getByText(texto)).toBeInTheDocument();
    }
    // No es el formulario de ingreso.
    await expect.element(screen.getByLabelText('Correo')).not.toBeInTheDocument();
  });

  it('el menú tiene solo tres secciones: Inicio, Cómo funciona y Contacto', async () => {
    const screen = await render(<App />);

    const nav = screen.getByRole('navigation', { name: 'Secciones' });
    await expect.element(nav).toBeInTheDocument();
    expect(
      nav
        .getByRole('button')
        .elements()
        .map((b) => b.textContent),
    ).toEqual(['Inicio', 'Cómo funciona', 'Contacto']);
    await expect.element(screen.getByRole('link', { name: 'SyncPass, inicio' })).toHaveAttribute('href', '#/');
  });

  it('Inicio está marcado como la sección actual al abrir', async () => {
    const screen = await render(<App />);

    const nav = screen.getByRole('navigation', { name: 'Secciones' });
    await expect.element(nav.getByRole('button', { name: 'Inicio', exact: true })).toHaveAttribute('aria-current', 'true');
    await expect.element(nav.getByRole('button', { name: 'Cómo funciona', exact: true })).not.toHaveAttribute('aria-current');
  });

  it('todos los "Iniciar sesión" llevan al formulario de ingreso', async () => {
    const screen = await render(<App />);

    const enlaces = screen.getByRole('link', { name: /Iniciar sesión/ }).elements();
    expect(enlaces.length).toBeGreaterThanOrEqual(3);
    for (const enlace of enlaces) expect(enlace.getAttribute('href')).toBe('#/ingresar');
  });

  it('Servicios: los seis servicios reales de la plataforma', async () => {
    const screen = await render(<App />);

    await expect
      .element(screen.getByRole('heading', { level: 2, name: /Todo lo que necesitas en una sola plataforma/ }))
      .toBeInTheDocument();
    for (const titulo of [
      'Funciona sin conexión',
      'Registro por QR',
      'Quórum en vivo',
      'Encuestas al instante',
      'Reportes en Excel',
      'Gestión de proyectos y eventos',
    ]) {
      await expect.element(screen.getByRole('heading', { level: 3, name: titulo, exact: true })).toBeInTheDocument();
    }
  });

  it('Cómo funciona: tres pasos en orden, Planifica, Registra y Mide', async () => {
    const screen = await render(<App />);

    await expect.element(screen.getByRole('heading', { level: 2, name: /Del plan al informe, en tres pasos/ })).toBeInTheDocument();
    const titulos = ['Planifica', 'Registra', 'Mide'].map((t) =>
      screen.getByRole('heading', { level: 3, name: t, exact: true }).element(),
    );
    for (let i = 1; i < titulos.length; i++) {
      expect(titulos[i - 1].compareDocumentPosition(titulos[i]) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    }
  });

  it('la página no dice "datos ficticios" ni nada parecido', async () => {
    await render(<App />);

    expect(document.body.textContent).not.toMatch(/fictici/i);
  });

  it('las metas son las del caso y dicen que son objetivos, no mediciones', async () => {
    const screen = await render(<App />);

    for (const meta of ['< 5 s', '> 65 %', '-80 %', '100 %']) {
      await expect.element(screen.getByText(meta, { exact: true })).toBeInTheDocument();
    }
    await expect.element(screen.getByText(/Son objetivos del proyecto, todavía no mediciones/)).toBeInTheDocument();
    // Ya no están las cifras ilustrativas del diseño anterior.
    await expect.element(screen.getByText('+60%', { exact: true })).not.toBeInTheDocument();
    await expect.element(screen.getByText('+85%', { exact: true })).not.toBeInTheDocument();
  });

  it('la única imagen de contenido es el logo y el hero usa la imagen de fondo de la marca', async () => {
    const { container } = await render(<App />);

    const imagenes = [...container.querySelectorAll('img')];
    expect(imagenes.length).toBeGreaterThan(0);
    for (const img of imagenes) expect(img.getAttribute('alt')).toBe('SyncPass');
    expect(document.getElementById('inicio')!.getAttribute('style')).toContain('background-image');
  });

  it('Contacto: explica cómo obtener una cuenta y no publica datos personales', async () => {
    const screen = await render(<App />);

    await expect.element(screen.getByRole('heading', { level: 2, name: /¿Listo para conectar a tu comunidad\?/ })).toBeInTheDocument();
    await expect.element(screen.getByText(/las cuentas de coordinador y de monitor las crea el equipo/)).toBeInTheDocument();
    const texto = document.body.textContent ?? '';
    expect(texto).not.toMatch(/@\w+\.\w+/);
    expect(texto).not.toMatch(/\+?\d[\d ]{8,}\d/);
  });

  it('los botones del menú desplazan a su sección SIN cambiar la ruta (la ruta vive en el hash)', async () => {
    const desplazar = vi.fn();
    const espia = vi.spyOn(Element.prototype, 'scrollIntoView').mockImplementation(desplazar);
    const screen = await render(<App />);

    await screen.getByRole('navigation', { name: 'Secciones' }).getByRole('button', { name: 'Contacto' }).click();

    expect(desplazar).toHaveBeenCalledTimes(1);
    expect(window.location.hash).toBe('#/');
    await expect.element(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
    espia.mockRestore();
  });

  it('no queda ningún enlace con ancla suelta (#seccion) que rompería el enrutado por hash', async () => {
    const { container } = await render(<App />);

    const sueltos = [...container.querySelectorAll('a[href^="#"]')].filter((a) => !a.getAttribute('href')!.startsWith('#/'));
    expect(sueltos).toHaveLength(0);
  });

  it('con IntersectionObserver la sección visible se marca en el menú', async () => {
    let avisar: (e: Partial<IntersectionObserverEntry>[]) => void = () => {};
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        constructor(callback: IntersectionObserverCallback) {
          avisar = (e) => callback(e as IntersectionObserverEntry[], this as unknown as IntersectionObserver);
        }
        observe() {}
        disconnect() {}
      },
    );
    const screen = await render(<App />);

    const seccion = document.getElementById('como-funciona')!;
    avisar([{ target: seccion, isIntersecting: true, intersectionRatio: 0.8 }]);

    const nav = screen.getByRole('navigation', { name: 'Secciones' });
    await expect.element(nav.getByRole('button', { name: 'Cómo funciona', exact: true })).toHaveAttribute('aria-current', 'true');
    await expect.element(nav.getByRole('button', { name: 'Inicio', exact: true })).not.toHaveAttribute('aria-current');
  });
});
