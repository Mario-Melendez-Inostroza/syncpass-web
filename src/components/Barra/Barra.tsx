/** Barra de progreso accesible: el valor también se expone como texto para quien no la ve. */
export function Barra({
  etiqueta,
  valor,
  maximo,
  detalle,
  color = 'bg-blue-600',
}: {
  etiqueta: string;
  valor: number;
  maximo: number;
  detalle?: string;
  color?: string;
}) {
  const porcentaje = maximo > 0 ? Math.min(100, Math.round((valor / maximo) * 100)) : 0;
  return (
    <div>
      <div className="mb-1 flex items-baseline justify-between text-sm">
        <span>{etiqueta}</span>
        <span className="font-semibold tabular-nums">{detalle ?? `${valor} de ${maximo}`}</span>
      </div>
      <div
        role="progressbar"
        aria-label={etiqueta}
        aria-valuemin={0}
        aria-valuemax={maximo}
        aria-valuenow={valor}
        className="h-2.5 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800"
      >
        <div className={`h-full rounded-full ${color}`} style={{ width: `${porcentaje}%` }} />
      </div>
    </div>
  );
}
