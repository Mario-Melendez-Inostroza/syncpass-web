import type { ReactNode } from 'react';

/**
 * Etiqueta + control (+ ayuda opcional). La etiqueta envuelve al control, así los lectores de pantalla y los tests lo
 * asocian solos. La ayuda va FUERA de la etiqueta para que no pase a formar parte del nombre del campo.
 */
export function Field({ etiqueta, ayuda, children }: { etiqueta: string; ayuda?: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <label className="flex flex-col gap-1 text-sm font-medium">
        {etiqueta}
        {children}
      </label>
      {ayuda && <span className="text-xs text-zinc-500 dark:text-zinc-400">{ayuda}</span>}
    </div>
  );
}
