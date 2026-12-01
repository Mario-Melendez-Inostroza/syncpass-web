import { describe, expect, it, vi } from 'vitest';
import { renderHook } from 'vitest-browser-react';
import { useCarga } from './useCarga';

/** Una promesa que el test resuelve o rechaza cuando quiere. */
function diferido<T>() {
  let resolver!: (valor: T) => void;
  let rechazar!: (error: unknown) => void;
  const promesa = new Promise<T>((res, rej) => {
    resolver = res;
    rechazar = rej;
  });
  return { promesa, resolver, rechazar };
}

describe('useCarga', () => {
  it('parte cargando y, cuando llegan los datos, los entrega con la hora de actualización', async () => {
    const d = diferido<string>();
    const { result } = await renderHook(() => useCarga(() => d.promesa));

    expect(result.current).toMatchObject({ datos: null, error: null, cargando: true, actualizadoEn: null });

    d.resolver('listo');
    await vi.waitFor(() => expect(result.current.datos).toBe('listo'));
    expect(result.current.cargando).toBe(false);
    expect(result.current.error).toBeNull();
    expect(result.current.actualizadoEn).toBeInstanceOf(Date);
  });

  it('si la carga falla, informa el error y deja de cargar', async () => {
    const { result } = await renderHook(() => useCarga(() => Promise.reject(new Error('Sin conexión'))));

    await vi.waitFor(() => expect(result.current.error?.message).toBe('Sin conexión'));
    expect(result.current.datos).toBeNull();
    expect(result.current.cargando).toBe(false);
  });

  it('un rechazo que no es un Error también se convierte en Error', async () => {
    const { result } = await renderHook(() => useCarga(() => Promise.reject('texto suelto')));

    await vi.waitFor(() => expect(result.current.error).toBeInstanceOf(Error));
    expect(result.current.error?.message).toBe('texto suelto');
  });

  it('recargar vuelve a pedir los datos y muestra los nuevos', async () => {
    let n = 0;
    const { result, act } = await renderHook(() => useCarga(async () => `dato ${++n}`));
    await vi.waitFor(() => expect(result.current.datos).toBe('dato 1'));

    await act(async () => {
      await result.current.recargar();
    });

    expect(result.current.datos).toBe('dato 2');
  });

  it('al recargar enciende el indicador de carga y conserva los datos mientras llega la respuesta', async () => {
    const segunda = diferido<string>();
    let llamadas = 0;
    const { result, act } = await renderHook(() =>
      useCarga(() => (++llamadas === 1 ? Promise.resolve('primero') : segunda.promesa)),
    );
    await vi.waitFor(() => expect(result.current.datos).toBe('primero'));
    expect(result.current.cargando).toBe(false);

    let recarga!: Promise<void>;
    await act(async () => {
      recarga = result.current.recargar();
    });

    // La recarga está en curso: el indicador está encendido y el panel no se vacía.
    expect(result.current.cargando).toBe(true);
    expect(result.current.datos).toBe('primero');

    await act(async () => {
      segunda.resolver('segundo');
      await recarga;
    });

    expect(result.current.cargando).toBe(false);
    expect(result.current.datos).toBe('segundo');
  });

  it('si una actualización falla CONSERVA los últimos datos buenos y avisa del error', async () => {
    let n = 0;
    const { result, act } = await renderHook(() =>
      useCarga(async () => {
        if (++n === 2) throw new Error('Se cortó la red');
        return 'datos buenos';
      }),
    );
    await vi.waitFor(() => expect(result.current.datos).toBe('datos buenos'));

    await act(async () => {
      await result.current.recargar();
    });

    expect(result.current.datos).toBe('datos buenos');
    expect(result.current.error?.message).toBe('Se cortó la red');
    expect(result.current.cargando).toBe(false);
  });

  it('una respuesta atrasada NO pisa a una más reciente', async () => {
    const vieja = diferido<string>();
    const nueva = diferido<string>();
    const pedidos = [vieja, nueva];
    let n = 0;
    const { result, act } = await renderHook(() => useCarga(() => pedidos[n++].promesa));

    // El segundo pedido sale antes de que llegue el primero.
    await act(async () => {
      void result.current.recargar();
    });
    nueva.resolver('nuevo');
    await vi.waitFor(() => expect(result.current.datos).toBe('nuevo'));

    vieja.resolver('viejo');
    await new Promise((r) => setTimeout(r, 50));

    expect(result.current.datos).toBe('nuevo');
  });

  it('con cadaMs vuelve a pedir los datos periódicamente', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const cargar = vi.fn(async () => 'x');
    await renderHook(() => useCarga(cargar, { cadaMs: 1000 }));
    await vi.waitFor(() => expect(cargar).toHaveBeenCalledTimes(1));

    await vi.advanceTimersByTimeAsync(3000);

    expect(cargar.mock.calls.length).toBeGreaterThanOrEqual(4);
  });

  it('sin cadaMs pide los datos una sola vez', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const cargar = vi.fn(async () => 'x');
    await renderHook(() => useCarga(cargar));
    await vi.waitFor(() => expect(cargar).toHaveBeenCalledTimes(1));

    await vi.advanceTimersByTimeAsync(60_000);

    expect(cargar).toHaveBeenCalledTimes(1);
  });

  it('al desmontar deja de repetir y no aplica una respuesta que llega tarde', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const d = diferido<string>();
    const cargar = vi.fn(() => d.promesa);
    const { result, unmount } = await renderHook(() => useCarga(cargar, { cadaMs: 1000 }));
    await vi.waitFor(() => expect(cargar).toHaveBeenCalledTimes(1));

    await unmount();
    const llamadas = cargar.mock.calls.length;
    d.resolver('tarde');
    await vi.advanceTimersByTimeAsync(5000);

    expect(cargar.mock.calls.length).toBe(llamadas);
    expect(result.current.datos).toBeNull();
  });
});
