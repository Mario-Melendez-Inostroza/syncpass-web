import { beforeEach, describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';
import App from '../../App/App';
import { sesion } from '../../auth/session';
import { catalogoDePrueba, json, simularFetch, sobre, textoDe, ir, servidor, iniciarComoCoordinador } from '../../test/helpers';

beforeEach(() => {
  ir('#/');
  iniciarComoCoordinador();
});

describe('lista de eventos', () => {
  it('agrupa por proyecto y enlaza cada evento a su quórum', async () => {
    iniciarComoCoordinador();
    servidor();
    const screen = await render(<App />);

    await expect.element(screen.getByText('Alfabetización digital', { exact: true })).toBeInTheDocument();
    await expect.element(screen.getByText('En curso', { exact: true })).toBeInTheDocument();
    await expect.element(screen.getByRole('link', { name: /Taller de correo electrónico/ })).toHaveAttribute('href', '#/eventos/12');
    await expect.element(screen.getByRole('link', { name: /Taller de seguridad en línea/ })).toHaveAttribute('href', '#/eventos/13');
    // Ordenados por fecha: el de octubre antes que el de noviembre.
    const enlaces = screen.getByRole('link', { name: /Ver quórum/ });
    await expect.poll(textoDe(enlaces.first())).toContain('Taller de correo electrónico');
  });

  it('muestra el nombre del usuario y permite cerrar sesión', async () => {
    iniciarComoCoordinador();
    servidor();
    const screen = await render(<App />);

    await expect.element(screen.getByText('Docente Demo', { exact: true })).toBeInTheDocument();
    await screen.getByRole('button', { name: 'Cerrar sesión' }).click();

    // Al cerrar sesión se vuelve a la página de inicio pública.
    await expect.poll(textoDe(screen.getByRole('heading', { level: 1 }))).toContain('Proyectos que conectan');
    expect(sesion.leer()).toBeNull();
  });

  it('sin catálogo explica que todavía no hay nada', async () => {
    iniciarComoCoordinador();
    servidor((l) =>
      l.url.endsWith('/api/sync/catalogo') ? json(sobre({ servidorEn: 'x', proyectos: [], eventos: [], asistentes: [] })) : undefined,
    );
    const screen = await render(<App />);

    await expect.element(screen.getByText('Todavía no hay proyectos ni eventos.', { exact: true })).toBeInTheDocument();
  });

  it('un error de red se muestra con la opción de reintentar, y reintentar funciona', async () => {
    iniciarComoCoordinador();
    let falla = true;
    servidor((l) => {
      if (l.url.endsWith('/api/sync/catalogo') && falla) throw new TypeError('Failed to fetch');
      return undefined;
    });
    const screen = await render(<App />);

    await expect.poll(textoDe(screen.getByRole('alert'))).toContain('Sin conexión');
    falla = false;
    await screen.getByRole('button', { name: 'Reintentar' }).click();

    await expect.element(screen.getByText('Alfabetización digital', { exact: true })).toBeInTheDocument();
  });

  it('si la renovación es rechazada, la pantalla vuelve al login sola', async () => {
    iniciarComoCoordinador();
    servidor((l) => {
      if (l.url.endsWith('/api/auth/refresh')) return json({ error: 'UNAUTHORIZED', mensaje: 'x', status: 401 }, 401);
      if (l.url.endsWith('/api/sync/catalogo')) return new Response(null, { status: 401 });
      return undefined;
    });
    const screen = await render(<App />);
    // Con la renovación rechazada la sesión termina y se vuelve a la página de inicio pública.
    await expect.poll(textoDe(screen.getByRole('heading', { level: 1 }))).toContain('Proyectos que conectan');
    expect(sesion.leer()).toBeNull();
  });
});

describe('lista de eventos: accesos de gestión', () => {
  it('ofrece crear proyecto y, en cada proyecto, editarlo y crearle un evento', async () => {
    servidor();
    const screen = await render(<App />);

    await expect.element(screen.getByRole('link', { name: 'Nuevo proyecto' })).toHaveAttribute('href', '#/proyectos/nuevo');
    await expect.element(screen.getByRole('link', { name: 'Editar proyecto' })).toHaveAttribute('href', '#/proyectos/1/editar');
    await expect.element(screen.getByRole('link', { name: 'Nuevo evento' })).toHaveAttribute('href', '#/proyectos/1/eventos/nuevo');
  });
});

describe('panel del coordinador: resumen y lista', () => {
  const entrarComoCoordinador = () => {
    iniciarComoCoordinador();
    simularFetch(() => json(sobre(catalogoDePrueba)));
  };


  it('el resumen usa las cifras reales del catálogo descargado', async () => {
    entrarComoCoordinador();
    const screen = await render(<App />);

    await expect.element(screen.getByText('Alfabetización digital', { exact: true })).toBeInTheDocument();
    const resumen = document.querySelector('dl')!;
    const cifra = (etiqueta: string) =>
      [...resumen.querySelectorAll('*')].find((e) => e.children.length === 0 && e.textContent === etiqueta)!.parentElement!.querySelector('dd')!
        .textContent;
    expect(cifra('Proyectos')).toBe('1');
    expect(cifra('Eventos')).toBe('2');
    expect(cifra('Personas en el catálogo')).toBe('0');
  });


  it('cada evento muestra el día y el mes de su fecha', async () => {
    entrarComoCoordinador();
    const screen = await render(<App />);

    const enlace = screen.getByRole('link', { name: /Taller de correo electrónico/ });
    await expect.element(enlace).toBeInTheDocument();
    // 2026-10-28T15:00Z: el día puede ser 28 en cualquier zona horaria razonable; el mes, OCT.
    const texto = enlace.element().textContent!;
    expect(texto).toMatch(/(27|28)/);
    expect(texto).toContain('OCT');
  });
});
