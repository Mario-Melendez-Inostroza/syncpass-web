import { describe, expect, it } from 'vitest';
import { normalizarBaseUrl } from './config';

describe('normalizarBaseUrl', () => {
  it('sin valor usa el backend local', () => {
    expect(normalizarBaseUrl(undefined)).toBe('http://localhost:8080');
    expect(normalizarBaseUrl('   ')).toBe('http://localhost:8080');
  });

  it('quita el sufijo /api que llevaba el .env original, para no duplicar la ruta', () => {
    expect(normalizarBaseUrl('http://localhost:8080/api')).toBe('http://localhost:8080');
    expect(normalizarBaseUrl('http://localhost:8080/api/')).toBe('http://localhost:8080');
  });

  it('quita barras finales y espacios', () => {
    expect(normalizarBaseUrl('  https://abc.execute-api.us-east-1.amazonaws.com/  ')).toBe(
      'https://abc.execute-api.us-east-1.amazonaws.com',
    );
  });

  it('no toca un host que solo contiene "api" en el nombre', () => {
    expect(normalizarBaseUrl('https://api.ejemplo.cl')).toBe('https://api.ejemplo.cl');
  });
});
