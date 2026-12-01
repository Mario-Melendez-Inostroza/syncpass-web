import { vi } from 'vitest';
import type { AsistenteFila, EventoEntrada, Informe, Proyecto, ProyectoEntrada } from '../api/tipos';
import { sesion } from '../auth/sesion';

/** Construye un JWT con los claims dados. La firma es falsa: la web no la verifica (lo hace el servidor). */
export function jwtDePrueba(
  opciones: { sub?: string; email?: string; nombre?: string; grupos?: string[] | null } = {},
): string {
  const { sub = 'sub-1', email = 'docente.demo@example.com', nombre = 'Docente Demo', grupos = ['COORDINADOR'] } = opciones;
  const payload: Record<string, unknown> = { sub, email, name: nombre, exp: 4_102_444_800 };
  if (grupos !== null) payload['cognito:groups'] = grupos;
  // base64url sin depender de Buffer (que no existe en el navegador ni en los tipos de la app).
  const codificar = (valor: unknown) =>
    btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(valor))))
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '');
  return `${codificar({ alg: 'none' })}.${codificar(payload)}.firma`;
}

/** El envoltorio {success, data, message, timestamp} con el que responde el backend. */
export const sobre = <T>(data: T, message = 'ok') => ({
  success: true,
  data,
  message,
  timestamp: '2026-10-28T15:00:00Z',
});

export function json(cuerpo: unknown, estado = 200): Response {
  return new Response(JSON.stringify(cuerpo), {
    status: estado,
    headers: { 'Content-Type': 'application/json' },
  });
}

export interface LlamadaFetch {
  url: string;
  metodo: string;
  cabeceras: Record<string, string>;
  cuerpo: unknown;
}

/** Sustituye fetch por un doble y registra cada llamada; [manejador] decide la respuesta. */
export function simularFetch(manejador: (llamada: LlamadaFetch) => Response | Promise<Response>) {
  const llamadas: LlamadaFetch[] = [];
  const doble = vi.fn(async (entrada: RequestInfo | URL, init?: RequestInit) => {
    const llamada: LlamadaFetch = {
      url: String(entrada),
      metodo: init?.method ?? 'GET',
      cabeceras: { ...(init?.headers as Record<string, string> | undefined) },
      cuerpo: typeof init?.body === 'string' ? JSON.parse(init.body) : undefined,
    };
    llamadas.push(llamada);
    return manejador(llamada);
  });
  vi.stubGlobal('fetch', doble);
  return { llamadas, doble };
}

/**
 * El texto de un elemento, para usarlo con expect.poll(textoDe(locator)).toContain('…').
 * En Browser Mode toHaveTextContent exige el texto completo; esto permite comprobar solo un fragmento y reintenta hasta que aparece.
 */
export const textoDe = (locator: { element(): Element }) => () => locator.element().textContent;

export const catalogoDePrueba = {
  servidorEn: '2026-10-28T15:00:00Z',
  proyectos: [
    {
      id: 1,
      titulo: 'Alfabetización digital',
      descripcion: null,
      areaTematica: 'tecnologia',
      unidadVecinal: 'UV-12',
      fechaInicio: '2026-08-01',
      fechaTermino: '2026-12-15',
      estado: 'EN_CURSO',
      actualizadoEn: '2026-10-20T12:00:00Z',
    },
  ],
  eventos: [
    {
      id: 12,
      proyectoId: 1,
      nombre: 'Taller de correo electrónico',
      fechaHoraProgramada: '2026-10-28T15:00:00Z',
      cuposMaximos: 30,
      recinto: 'Sede UV-12',
      latitud: -33.5121,
      longitud: -70.6003,
      radioMetros: 200,
      actualizadoEn: '2026-10-20T12:00:00Z',
    },
    {
      id: 13,
      proyectoId: 1,
      nombre: 'Taller de seguridad en línea',
      fechaHoraProgramada: '2026-11-05T15:00:00Z',
      cuposMaximos: null,
      recinto: null,
      latitud: null,
      longitud: null,
      radioMetros: 200,
      actualizadoEn: '2026-10-20T12:00:00Z',
    },
  ],
  asistentes: [],
};

export const resumenDePrueba = {
  eventoId: 12,
  nombre: 'Taller de correo electrónico',
  cuposMaximos: 30,
  quorumMinimo: 20,
  quorumCumplido: false,
  totalMarcados: 18,
  validas: 16,
  fueraDeRadio: 1,
  sinUbicacion: 1,
  encuestasRecibidas: 14,
  satisfaccionPromedio: 4.4,
  utilidadPromedio: 4.1,
  primeraMarcacion: '2026-10-28T15:01:00Z',
  ultimaMarcacion: '2026-10-28T15:42:00Z',
};

/** Cambia la dirección (el enrutado vive en el hash). */
export const ir = (hash: string) => {
  window.location.hash = hash;
};

/** Deja guardada una sesión de coordinador, como si ya hubiera iniciado sesión. */
export const iniciarComoCoordinador = () =>
  sesion.guardar({
    accessToken: 'acceso-1',
    idToken: jwtDePrueba({ nombre: 'Docente Demo' }),
    refreshToken: 'refresh-1',
    email: 'docente.demo@example.com',
  });

export const perfil = { id: 7, codigo: 'REG-AB12CD34', tipo: 'VECINO', qr: 'ASISTENTE_7' };

export const taller = (sobrescribir: object = {}) => ({
  id: 12,
  nombre: 'Taller de correo electrónico',
  proyecto: 'Alfabetización digital',
  fechaHoraProgramada: '2026-10-28T15:00:00Z',
  recinto: 'Sede UV-12',
  cuposMaximos: 30,
  inscritos: 4,
  cuposDisponibles: 26,
  inscrito: false,
  ...sobrescribir,
});

export const entrarComoAsistente = () =>
  sesion.guardar({
    accessToken: 'a',
    idToken: jwtDePrueba({ grupos: ['ASISTENTE'], email: 'vecina@example.com', nombre: 'Vecina Demo' }),
    refreshToken: 'r',
    email: 'vecina@example.com',
  });


export const proyectoEntrada: ProyectoEntrada = {
  titulo: 'Huerta comunitaria',
  descripcion: null,
  areaTematica: 'emprendimiento',
  unidadVecinal: 'UV-5',
  fechaInicio: '2026-09-01',
  fechaTermino: null,
  estado: 'PLANIFICADO',
};

export const eventoEntrada: EventoEntrada = {
  proyectoId: 1,
  nombre: 'Taller de compostaje',
  fechaHoraProgramada: '2026-11-20T18:00:00.000Z',
  cuposMaximos: 25,
  quorumMinimo: null,
  recinto: null,
  latitud: -33.45,
  longitud: -70.66,
  radioMetros: 200,
};


export const asistentesDePrueba: AsistenteFila[] = [
  { id: 1, codigo: 'INS-000001', tipo: 'ESTUDIANTE', estadoInscripcion: 'INSCRITO', totalAsistencias: 2, creadoEnTerreno: false },
  { id: 2, codigo: 'INS-000002', tipo: 'VECINO', estadoInscripcion: 'INSCRITO', totalAsistencias: 0, creadoEnTerreno: false },
  { id: 3, codigo: 'TER-9F1C7E62AAAA', tipo: 'VECINO', estadoInscripcion: 'SIN_INSCRIPCION', totalAsistencias: 1, creadoEnTerreno: true },
];

const proyectoBase: Proyecto = { ...catalogoDePrueba.proyectos[0], estado: 'EN_CURSO' };

export const informeDePrueba: Informe = {
  generadoEn: '2026-10-28T18:00:00Z',
  totales: {
    eventos: 2,
    eventosConQuorumMinimo: 1,
    eventosQuorumCumplido: 1,
    totalMarcados: 30,
    asistentesUnicos: 25,
    encuestasRecibidas: 20,
    tasaRespuesta: 0.667,
    satisfaccionPromedio: 4.3,
    utilidadPromedio: 4.0,
  },
  proyectos: [
    {
      proyecto: { ...proyectoBase, id: 1, titulo: 'Alfabetización digital' },
      totales: {
        eventos: 2,
        eventosConQuorumMinimo: 1,
        eventosQuorumCumplido: 1,
        totalMarcados: 30,
        asistentesUnicos: 25,
        encuestasRecibidas: 20,
        tasaRespuesta: 0.667,
        satisfaccionPromedio: 4.3,
        utilidadPromedio: 4.0,
      },
      eventos: [
        {
          eventoId: 12,
          nombre: 'Taller de correo electrónico',
          fechaHoraProgramada: '2026-10-28T15:00:00Z',
          cuposMaximos: 30,
          quorumMinimo: 20,
          quorumCumplido: true,
          totalMarcados: 22,
          validas: 20,
          fueraDeRadio: 1,
          sinUbicacion: 1,
          encuestasRecibidas: 18,
          tasaRespuesta: 0.818,
          satisfaccionPromedio: 4.4,
          utilidadPromedio: 4.1,
          comentarios: [{ satisfaccion: 5, utilidad: 4, comentario: 'Muy claro; =SUMA(1)', enviadaEn: '2026-10-28T16:00:00Z' }],
        },
        {
          eventoId: 13,
          nombre: 'Taller de seguridad en línea',
          fechaHoraProgramada: '2026-11-05T15:00:00Z',
          cuposMaximos: null,
          quorumMinimo: null,
          quorumCumplido: null,
          totalMarcados: 8,
          validas: 8,
          fueraDeRadio: 0,
          sinUbicacion: 0,
          encuestasRecibidas: 2,
          tasaRespuesta: 0.25,
          satisfaccionPromedio: 3.5,
          utilidadPromedio: 3.0,
          comentarios: [],
        },
      ],
    },
    {
      proyecto: { ...proyectoBase, id: 2, titulo: 'Huerta comunitaria' },
      totales: {
        eventos: 0,
        eventosConQuorumMinimo: 0,
        eventosQuorumCumplido: 0,
        totalMarcados: 0,
        asistentesUnicos: 0,
        encuestasRecibidas: 0,
        tasaRespuesta: null,
        satisfaccionPromedio: null,
        utilidadPromedio: null,
      },
      eventos: [],
    },
  ],
};


/** Servidor falso con todas las rutas que usan las pantallas; cada prueba puede sobrescribir una. */
export function servidor(sobrescribir: (l: LlamadaFetch) => Response | undefined = () => undefined) {
  return simularFetch((l) => {
    const propia = sobrescribir(l);
    if (propia) return propia;
    if (l.url.endsWith('/api/sync/catalogo')) return json(sobre(catalogoDePrueba));
    if (/\/api\/eventos\/12\/resumen$/.test(l.url)) return json(sobre(resumenDePrueba));
    if (/\/api\/eventos\/12\/comentarios$/.test(l.url)) return json(sobre([]));
    if (l.url.includes('/api/informes')) return json(sobre(informeDePrueba));
    if (l.url.endsWith('/api/asistentes') && l.metodo === 'GET') return json(sobre(asistentesDePrueba));
    if (l.url.endsWith('/api/asistentes') && l.metodo === 'POST') {
      return json(sobre([{ ...asistentesDePrueba[1], id: 9, codigo: 'INS-000009' }]), 201);
    }
    if (/\/api\/asistentes\/\d+$/.test(l.url) && l.metodo === 'PUT') return json(sobre(asistentesDePrueba[0]));
    if (l.url.endsWith('/api/auth/logout')) return json(sobre(null, 'Logout exitoso'));
    if (l.metodo === 'POST' || l.metodo === 'PUT') return json(sobre({ id: 99 }), l.metodo === 'POST' ? 201 : 200);
    if (l.metodo === 'DELETE') return json(sobre(null));
    return new Response(null, { status: 404 });
  });
}

export const llamadasDe = (llamadas: LlamadaFetch[], metodo: string) => llamadas.filter((l) => l.metodo === metodo);

/** El texto del elemento que precede a la etiqueta dada (las cifras del resumen van antes de su rótulo). */
export const cifraDe = (rotulo: { element(): Element }) => () => rotulo.element().previousElementSibling?.textContent;
