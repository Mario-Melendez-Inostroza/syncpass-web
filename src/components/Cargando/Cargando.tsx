export function Cargando({ texto = 'Cargando…' }: { texto?: string }) {
  return (
    <p role="status" className="animate-pulse py-10 text-center text-sm text-zinc-500 dark:text-zinc-400">
      {texto}
    </p>
  );
}
