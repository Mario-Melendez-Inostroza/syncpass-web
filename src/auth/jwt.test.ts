import { describe, expect, it } from 'vitest';
import { decodificarPayload, esCoordinador, esMonitor, usuarioDe } from './jwt';
import { jwtDePrueba } from '../test/helpers';

describe('jwt', () => {
  it('lee sub, email, nombre y grupos del id token', () => {
    const u = usuarioDe(jwtDePrueba({ grupos: ['COORDINADOR'] }))!;
    expect(u).toEqual({
      sub: 'sub-1',
      email: 'docente.demo@example.com',
      nombre: 'Docente Demo',
      grupos: ['COORDINADOR'],
    });
  });

  it('decodifica nombres con tildes y eñes como UTF-8', () => {
    expect(usuarioDe(jwtDePrueba({ nombre: 'Ñandú Pérez' }))!.nombre).toBe('Ñandú Pérez');
  });

  it('el rol no distingue mayúsculas y un usuario puede tener los dos grupos', () => {
    const u = usuarioDe(jwtDePrueba({ grupos: ['coordinador', 'MONITOR'] }))!;
    expect(esCoordinador(u)).toBe(true);
    expect(esMonitor(u)).toBe(true);
  });

  it('los grupos de otros proyectos no dan rol', () => {
    const u = usuarioDe(jwtDePrueba({ grupos: ['USER', 'profesor', 'Administrador'] }))!;
    expect(esCoordinador(u)).toBe(false);
    expect(esMonitor(u)).toBe(false);
  });

  it('sin el claim de grupos no hay rol', () => {
    const u = usuarioDe(jwtDePrueba({ grupos: null }))!;
    expect(u.grupos).toEqual([]);
    expect(esCoordinador(u)).toBe(false);
  });

  it('un texto que no es un JWT da null en lugar de romper', () => {
    for (const basura of [undefined, null, '', 'undefined', 'a.b', 'a.%%%.c', 'a.bnVsbA.c']) {
      expect(usuarioDe(basura)).toBeNull();
    }
    expect(decodificarPayload('a.WzFd.c')).toBeNull(); // el payload es un arreglo, no un objeto
  });
});
