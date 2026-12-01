import { describe, expect, it } from 'vitest';
import { CLASE_BOTON_PELIGRO, CLASE_BOTON_PRIMARIO, CLASE_BOTON_SECUNDARIO, CLASE_CAMPO } from './estilos';

describe('estilos compartidos', () => {
  const todas = { CLASE_CAMPO, CLASE_BOTON_PRIMARIO, CLASE_BOTON_SECUNDARIO, CLASE_BOTON_PELIGRO };

  it.each(Object.entries(todas))('%s no está vacía', (_nombre, clase) => {
    expect(clase.trim().length).toBeGreaterThan(0);
  });

  it.each(Object.entries(todas))('%s tiene un alto táctil mínimo (min-h-11 o min-h-12)', (_nombre, clase) => {
    expect(clase).toMatch(/min-h-1[12]/);
  });

  it('los tres botones son distintos entre sí', () => {
    expect(new Set([CLASE_BOTON_PRIMARIO, CLASE_BOTON_SECUNDARIO, CLASE_BOTON_PELIGRO]).size).toBe(3);
  });

  it('el botón de peligro usa el color de alerta', () => {
    expect(CLASE_BOTON_PELIGRO).toContain('rose');
  });
});
