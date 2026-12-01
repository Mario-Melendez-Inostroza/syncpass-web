import { describe, expect, it } from 'vitest';
import { aInputLocal, deInputLocal, numeroOpcional, textoOpcional } from './formulario';

describe('ayudas de formulario', () => {
  it('aInputLocal y deInputLocal son inversas (a la precisión de minutos), sea cual sea la zona horaria', () => {
    const iso = '2026-11-20T15:30:00.000Z';

    expect(deInputLocal(aInputLocal(iso))).toBe(iso);
  });

  it('deInputLocal interpreta el valor en la hora local y lo pasa a ISO UTC', () => {
    expect(deInputLocal('2026-11-20T15:00')).toBe(new Date('2026-11-20T15:00').toISOString());
  });

  it('vacío o ilegible no es una fecha', () => {
    expect(aInputLocal(null)).toBe('');
    expect(aInputLocal('no-es-fecha')).toBe('');
    expect(deInputLocal('')).toBeNull();
  });

  it('numeroOpcional: vacío es null, acepta coma decimal y distingue lo mal escrito con NaN', () => {
    expect(numeroOpcional('')).toBeNull();
    expect(numeroOpcional('  ')).toBeNull();
    expect(numeroOpcional('-33,45')).toBe(-33.45);
    expect(numeroOpcional('200')).toBe(200);
    expect(numeroOpcional('abc')).toBeNaN();
    expect(numeroOpcional('1e3')).toBeNaN();
  });

  it('textoOpcional: quita espacios y el vacío pasa a null', () => {
    expect(textoOpcional('  hola ')).toBe('hola');
    expect(textoOpcional('   ')).toBeNull();
  });
});
