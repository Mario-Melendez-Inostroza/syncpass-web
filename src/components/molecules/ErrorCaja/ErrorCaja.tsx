/** Error con mensaje claro y la opción de reintentar. role="alert" para que un lector de pantalla lo anuncie. */
export function ErrorCaja({ error, onReintentar }: { error: Error; onReintentar?: () => void }) {
  return (
    <div
      role="alert"
      className="rounded-2xl border border-rose-300 bg-rose-50 p-5 text-sm text-rose-800 dark:border-rose-500/40 dark:bg-rose-500/10 dark:text-rose-200"
    >
      <p className="font-medium">{error.message}</p>
      {onReintentar && (
        <button
          type="button"
          onClick={onReintentar}
          className="mt-3 min-h-11 rounded-xl border border-rose-400 px-4 font-medium hover:bg-rose-100 dark:hover:bg-rose-500/20"
        >
          Reintentar
        </button>
      )}
    </div>
  );
}
