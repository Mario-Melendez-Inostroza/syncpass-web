import { useState } from 'react';
import { obtenerAsistenciasEvento, obtenerComentarios } from '../../../api/endpoints';
import type { AsistenciaFila, ResumenEvento } from '../../../api/tipos';
import { Barra } from '../../atoms/Barra/Barra';
import { Cargando } from '../../atoms/Cargando/Cargando';
import { ErrorCaja } from '../../molecules/ErrorCaja/ErrorCaja';
import { Tarjeta } from '../../molecules/Tarjeta/Tarjeta';
import { REFRESCO_QUORUM_MS } from '../../../config/config';
import { fechaHora } from '../../../utils/formato';
import { useCarga } from '../../../hooks/useCarga/useCarga';

/**
 * Cumplimiento del quórum mínimo del evento (caso §3.1: el coordinador "supervisa el cumplimiento del quórum
 * mínimo en el lugar"). Si el evento no define un mínimo, lo dice y no inventa un veredicto.
 */
export function TarjetaQuorum({ resumen: r, urlEditar }: { resumen: ResumenEvento; urlEditar: string }) {
  if (r.quorumMinimo == null) {
    return (
      <Tarjeta>
        <h2 className="text-lg font-semibold">Quórum mínimo</h2>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          Este evento no define un quórum mínimo. Puedes agregarlo al <a href={`#${urlEditar}`} className="font-medium text-blue-600 dark:text-blue-400">editar el evento</a>.
        </p>
      </Tarjeta>
    );
  }

  const faltan = Math.max(0, r.quorumMinimo - r.totalMarcados);
  const cumplido = r.quorumCumplido === true;
  return (
    <Tarjeta>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">Quórum mínimo</h2>
        <span
          role="status"
          className={`rounded-full px-3 py-1 text-sm font-semibold ${
            cumplido
              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-200'
              : 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-200'
          }`}
        >
          {cumplido ? 'Quórum cumplido' : `Faltan ${faltan} para el quórum`}
        </span>
      </div>
      <div className="mt-4">
        <Barra
          etiqueta="Avance hacia el quórum mínimo"
          valor={Math.min(r.totalMarcados, r.quorumMinimo)}
          maximo={r.quorumMinimo}
          detalle={`${r.totalMarcados} de ${r.quorumMinimo}`}
          color={cumplido ? 'bg-emerald-600' : 'bg-amber-500'}
        />
      </div>
    </Tarjeta>
  );
}

/** Comentarios de las encuestas (caso §3.2 y §2.4: "percepción cualitativa"). Sin nada que identifique a quien los escribió. */
export function TarjetaComentarios({ eventoId, enVivo }: { eventoId: number; enVivo: boolean }) {
  const { datos, error, cargando, recargar } = useCarga(() => obtenerComentarios(eventoId), {
    cadaMs: enVivo ? REFRESCO_QUORUM_MS : null,
  });

  return (
    <Tarjeta>
      <h2 className="mb-1 text-lg font-semibold">Comentarios de los asistentes</h2>
      <p className="mb-4 text-sm text-zinc-500 dark:text-zinc-400">
        Lo que escribieron en la encuesta, del más reciente al más antiguo. No se muestra quién los escribió.
      </p>
      {error && !datos && <ErrorCaja error={error} onReintentar={() => void recargar()} />}
      {cargando && !datos && <Cargando texto="Cargando comentarios…" />}
      {datos && datos.length === 0 && (
        <p className="text-sm text-zinc-500 dark:text-zinc-400">Todavía no hay comentarios.</p>
      )}
      {datos && datos.length > 0 && (
        <ul className="flex flex-col divide-y divide-zinc-200 dark:divide-zinc-800">
          {datos.map((c, i) => (
            <li key={`${c.enviadaEn}-${i}`} className="py-3 first:pt-0 last:pb-0">
              <p className="whitespace-pre-line">{c.comentario}</p>
              <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                Satisfacción {c.satisfaccion}/5 · Utilidad {c.utilidad}/5 · {fechaHora(c.enviadaEn)}
              </p>
            </li>
          ))}
        </ul>
      )}
    </Tarjeta>
  );
}

const UBICACION: Record<AsistenciaFila['estadoValidacion'], string> = {
  VALIDA: 'Dentro del radio',
  FUERA_DE_RADIO: 'Fuera del radio',
  SIN_UBICACION: 'Sin ubicación',
};

function ListaAsistencias({ eventoId }: { eventoId: number }) {
  const { datos, error, cargando, recargar } = useCarga(() => obtenerAsistenciasEvento(eventoId));
  if (error && !datos) return <ErrorCaja error={error} onReintentar={() => void recargar()} />;
  if (cargando && !datos) return <Cargando texto="Cargando la lista…" />;
  if (!datos || datos.length === 0) {
    return <p className="text-sm text-zinc-500 dark:text-zinc-400">Todavía no hay asistencias sincronizadas.</p>;
  }
  const filas = [...datos].sort((a, b) => a.marcadoEn.localeCompare(b.marcadoEn));
  return (
    <div className="overflow-x-auto">
      <p className="mb-2 text-sm font-medium">
        {filas.length} {filas.length === 1 ? 'persona asistió' : 'personas asistieron'}
      </p>
      <table className="w-full text-left text-sm">
        <thead className="text-xs uppercase text-zinc-500 dark:text-zinc-400">
          <tr>
            <th className="py-2 pr-3">Código</th>
            <th className="py-2 pr-3">Tipo</th>
            <th className="py-2 pr-3">Hora</th>
            <th className="py-2 pr-3">Ubicación</th>
            <th className="py-2">Encuesta</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
          {filas.map((f) => (
            <tr key={f.codigo}>
              <td className="py-2 pr-3 font-medium">{f.codigo}</td>
              <td className="py-2 pr-3">{f.tipo.charAt(0) + f.tipo.slice(1).toLowerCase()}</td>
              <td className="py-2 pr-3">{fechaHora(f.marcadoEn)}</td>
              <td className="py-2 pr-3">{UBICACION[f.estadoValidacion]}</td>
              <td className="py-2">{f.satisfaccion !== null ? 'Respondida' : '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/**
 * Quién asistió al evento (caso §2.4: trazabilidad con marcas de tiempo). Solo código sintético y tipo: ningún dato personal
 * (§5.1). Se pide al servidor únicamente cuando se abre, para no cargar la página con una lista larga.
 */
export function TarjetaAsistencias({ eventoId }: { eventoId: number }) {
  const [abierta, setAbierta] = useState(false);
  return (
    <Tarjeta>
      <h2 className="mb-1 text-lg font-semibold">Quién asistió</h2>
      <p className="mb-4 text-sm text-zinc-500 dark:text-zinc-400">
        Una fila por persona marcada y ya sincronizada, con su hora. No incluye datos personales.
      </p>
      {abierta ? (
        <ListaAsistencias eventoId={eventoId} />
      ) : (
        <button
          type="button"
          onClick={() => setAbierta(true)}
          className="inline-flex min-h-11 items-center rounded-xl border border-blue-200 px-4 text-sm font-semibold text-blue-700 hover:bg-blue-50"
        >
          Ver quién asistió
        </button>
      )}
    </Tarjeta>
  );
}
