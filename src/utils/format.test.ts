import { describe, expect, it } from 'vitest';
import { fechaHora, soloFecha, hora, decimal, porcentaje } from './format';
import{ numeroOpcional} from './form';

describe('formato', () => {
  it('decimal usa coma y un decimal', () => {
    expect(decimal(4.4)).toBe('4,4');
    expect(decimal(null)).toBe('—');
  });

  it('porcentaje redondea y tolera total 0', () => {
    expect(porcentaje(16, 18)).toBe(89);
    expect(porcentaje(5, 0)).toBe(0);
  });

  it('soloFecha no corre el día por la zona horaria', () => {
    expect(soloFecha('2026-08-01')).toContain('1');
    expect(soloFecha(null)).toBe('—');
  });
});

describe('formato de fechas y horas', () => {
  it('sin valor muestran un guion largo', () => {
    expect(fechaHora(null)).toBe('—');
    expect(fechaHora(undefined)).toBe('—');
    expect(soloFecha(null)).toBe('—');
    expect(hora(null)).toBe('—');
  });

  it('un texto que no es fecha no rompe la pantalla', () => {
    expect(fechaHora('no-es-fecha')).toBe('—');
  });

  it('una fecha ISO válida se muestra con el año', () => {
    expect(fechaHora('2026-10-28T15:00:00Z')).toContain('2026');
  });
  
});
describe('hora', () => {
  it('con una fecha válida muestra los minutos', () => {
    expect(hora(new Date(2026, 9, 28, 15, 5))).toContain('05');
  });
});

describe('numeroOpcional con otros casos', () => {
  it('acepta negativos y espacios alrededor, y rechaza dos puntos decimales', () => {
    expect(numeroOpcional('-7')).toBe(-7);
    expect(numeroOpcional(' 12 ')).toBe(12);
    expect(numeroOpcional('1.2.3')).toBeNaN();
  });
});

