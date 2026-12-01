import { beforeEach, describe, expect, it } from 'vitest';
import { actualizarEvento, actualizarProyecto, crearEvento, crearProyecto, eliminarEvento, eliminarProyecto, obtenerAsistenciasEvento, actualizarAsistente, crearAsistentes, eliminarAsistente, obtenerAsistentes, obtenerComentarios, obtenerInforme } from './endpoints';
import { API_BASE_URL } from '../config/config';
import { json, simularFetch, sobre, servidor, iniciarComoCoordinador, proyectoEntrada, eventoEntrada } from '../test/helpers';

beforeEach(() => {
  iniciarComoCoordinador();
});

describe('endpoints de gestión: contrato con el backend', () => {
  it('crear proyecto: POST /api/proyectos con el cuerpo tal cual', async () => {
    const { llamadas } = simularFetch(() => json(sobre({ id: 9 }), 201));

    await crearProyecto(proyectoEntrada);

    expect(llamadas[0].metodo).toBe('POST');
    expect(llamadas[0].url).toBe(`${API_BASE_URL}/api/proyectos`);
    expect(llamadas[0].cuerpo).toEqual(proyectoEntrada);
    expect(llamadas[0].cabeceras.Authorization).toBe('Bearer acceso-1');
  });

  it('editar y eliminar proyecto usan PUT y DELETE sobre /api/proyectos/{id}', async () => {
    const { llamadas } = simularFetch(() => json(sobre(null)));

    await actualizarProyecto(3, proyectoEntrada);
    await eliminarProyecto(3);

    expect(llamadas[0]).toMatchObject({ metodo: 'PUT', url: `${API_BASE_URL}/api/proyectos/3`, cuerpo: proyectoEntrada });
    expect(llamadas[1]).toMatchObject({ metodo: 'DELETE', url: `${API_BASE_URL}/api/proyectos/3`, cuerpo: undefined });
  });

  it('crear, editar y eliminar evento usan /api/eventos', async () => {
    const { llamadas } = simularFetch(() => json(sobre(null)));

    await crearEvento(eventoEntrada);
    await actualizarEvento(12, eventoEntrada);
    await eliminarEvento(12);

    expect(llamadas.map((l) => `${l.metodo} ${l.url.replace(API_BASE_URL, '')}`)).toEqual([
      'POST /api/eventos',
      'PUT /api/eventos/12',
      'DELETE /api/eventos/12',
    ]);
    expect(llamadas[0].cuerpo).toEqual(eventoEntrada);
  });

  it('asistencias de un evento: GET /api/eventos/{id}/asistencias', async () => {
    const { llamadas } = simularFetch(() => json(sobre([{ codigo: 'ASI-0001' }])));

    const filas = await obtenerAsistenciasEvento(12);

    expect(llamadas[0].url).toBe(`${API_BASE_URL}/api/eventos/12/asistencias`);
    expect(filas[0].codigo).toBe('ASI-0001');
  });
});

describe('endpoints nuevos', () => {
  it('asistentes: URL, método y cuerpo de cada operación', async () => {
    const { llamadas } = servidor();

    await obtenerAsistentes();
    await crearAsistentes({ tipo: 'VECINO', estadoInscripcion: 'INSCRITO', cantidad: 3 });
    await actualizarAsistente(7, { tipo: 'DOCENTE', estadoInscripcion: 'SIN_INSCRIPCION' });
    await eliminarAsistente(7);

    expect(llamadas.map((l) => `${l.metodo} ${l.url.replace(API_BASE_URL, '')}`)).toEqual([
      'GET /api/asistentes',
      'POST /api/asistentes',
      'PUT /api/asistentes/7',
      'DELETE /api/asistentes/7',
    ]);
    expect(llamadas[1].cuerpo).toEqual({ tipo: 'VECINO', estadoInscripcion: 'INSCRITO', cantidad: 3 });
    expect(llamadas[2].cuerpo).toEqual({ tipo: 'DOCENTE', estadoInscripcion: 'SIN_INSCRIPCION' });
  });

  it('informe y comentarios: URL, con y sin proyecto', async () => {
    const { llamadas } = servidor();
    await obtenerInforme();
    await obtenerInforme(2);
    await obtenerComentarios(12);

    expect(llamadas.map((l) => l.url.replace(API_BASE_URL, ''))).toEqual([
      '/api/informes',
      '/api/informes?proyectoId=2',
      '/api/eventos/12/comentarios',
    ]);
  });
});
