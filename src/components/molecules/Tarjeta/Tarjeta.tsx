import type { ReactNode } from 'react';

/** Una tarjeta con el estilo común del panel (claro y oscuro según el sistema). */
export function Tarjeta({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <section
      className={`rounded-2xl border border-blue-100 bg-white p-5 shadow-[0_10px_30px_-20px_rgba(11,60,160,0.35)] dark:border-zinc-800 dark:bg-zinc-900 ${className}`}
    >
      {children}
    </section>
  );
}
