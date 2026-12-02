import { describe, expect, it, vi } from 'vitest';
import { sesion } from './session';

const valida = { accessToken: 'a', idToken: 'i', refreshToken: 'r', email: 'docente.demo@example.com' };

describe('sesion', () => {
  it('sin nada guardado no hay sesión', () => {
    expect(sesion.leer()).toBeNull();
  });

  it('lo que se guarda se vuelve a leer igual', () => {
    sesion.guardar(valida);

    expect(sesion.leer()).toEqual(valida);
  });

  it('vive en sessionStorage (se borra al cerrar la pestaña), no en localStorage', () => {
    sesion.guardar(valida);

    expect(sessionStorage.getItem('syncpass.sesion')).not.toBeNull();
    expect(localStorage.getItem('syncpass.sesion')).toBeNull();
  });

  it('limpiar borra la sesión', () => {
    sesion.guardar(valida);

    sesion.limpiar();

    expect(sesion.leer()).toBeNull();
  });

  it('un texto que no es JSON se trata como "sin sesión", sin romper', () => {
    sessionStorage.setItem('syncpass.sesion', 'esto no es json');

    expect(sesion.leer()).toBeNull();
  });

  it.each([
    ['sin accessToken', { idToken: 'i' }],
    ['sin idToken', { accessToken: 'a' }],
    ['con tokens que no son texto', { accessToken: 1, idToken: 2 }],
  ])('un dato guardado %s no es una sesión', (_caso, dato) => {
    sessionStorage.setItem('syncpass.sesion', JSON.stringify(dato));

    expect(sesion.leer()).toBeNull();
  });

  it('un refreshToken o un email ausentes quedan como null y vacío', () => {
    sessionStorage.setItem('syncpass.sesion', JSON.stringify({ accessToken: 'a', idToken: 'i' }));

    expect(sesion.leer()).toEqual({ accessToken: 'a', idToken: 'i', refreshToken: null, email: '' });
  });

  it('avisa a quien se suscribe cuando se guarda o se limpia, y deja de avisar al desuscribirse', () => {
    const oyente = vi.fn();
    const desuscribir = sesion.suscribir(oyente);

    sesion.guardar(valida);
    sesion.limpiar();
    expect(oyente).toHaveBeenCalledTimes(2);

    desuscribir();
    sesion.guardar(valida);
    expect(oyente).toHaveBeenCalledTimes(2);
  });
});
