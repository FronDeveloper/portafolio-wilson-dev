"use client";

import type { Hito } from "@/lib/proyectos-db";
import type { ColumnaTablero, EtiquetaProyecto, TarjetaTablero } from "@/lib/tablero-tipos";
import { estaVencida, fechaCortaTablero } from "@/lib/tablero-utils";
import { EtiquetaChip } from "./EtiquetaChip";

interface VistaListaProps {
  columnas: ColumnaTablero[];
  tarjetasPorColumna: Map<string, TarjetaTablero[]>;
  etiquetasPorId: Map<string, EtiquetaProyecto>;
  hitosPorId: Map<string, Hito>;
  hayFiltros: boolean;
  onAbrirTarjeta: (id: string) => void;
}

export function VistaLista({
  columnas,
  tarjetasPorColumna,
  etiquetasPorId,
  hitosPorId,
  hayFiltros,
  onAbrirTarjeta,
}: VistaListaProps) {
  return (
    <div
      role="region"
      aria-label="Lista de tarjetas por columna"
      className="min-w-0 flex-1 space-y-4"
    >
      {columnas.map((columna) => {
        const tarjetas = tarjetasPorColumna.get(columna.id) || [];
        const color = columna.color || "#64748b";
        return (
          <section
            key={columna.id}
            aria-labelledby={`lista-col-${columna.id}`}
            className="overflow-hidden rounded-2xl border border-borde bg-superficie/80"
          >
            <header className="flex items-center gap-2 border-b border-borde px-3 py-2.5">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: color }}
                aria-hidden="true"
              />
              <h3
                id={`lista-col-${columna.id}`}
                className="text-xs font-semibold uppercase tracking-wide text-tinta"
              >
                {columna.titulo}
              </h3>
              <span className="rounded-full bg-tinta/10 px-2 py-0.5 text-[10px] font-semibold text-tinta-suave">
                {tarjetas.length}
              </span>
            </header>

            {tarjetas.length === 0 ? (
              <p className="px-3 py-4 text-[11px] text-tinta-suave">
                {hayFiltros
                  ? "Sin resultados con los filtros actuales."
                  : "Sin tarjetas en esta columna."}
              </p>
            ) : (
              <ul className="divide-y divide-borde">
                {tarjetas.map((t) => {
                  const vencida = !t.fechaCompletada && estaVencida(t.fechaVence);
                  const etiquetas = t.etiquetas
                    .map((id) => etiquetasPorId.get(id))
                    .filter((e): e is EtiquetaProyecto => Boolean(e));
                  const hito = t.hitoMacroId ? hitosPorId.get(t.hitoMacroId) : undefined;
                  const hechos = t.checklist.filter((c) => c.hecho).length;
                  return (
                    <li key={t.id}>
                      <button
                        type="button"
                        onClick={() => onAbrirTarjeta(t.id)}
                        data-tarjeta-id={t.id}
                        className="flex w-full items-start gap-3 px-3 py-2.5 text-left transition hover:bg-fondo focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-acento"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            {etiquetas.slice(0, 4).map((e) => (
                              <EtiquetaChip
                                key={e.id}
                                nombre={e.nombre}
                                color={e.color}
                                global={!e.usuarioId}
                                pequena
                              />
                            ))}
                            {hito ? (
                              <span className="rounded bg-acento/10 px-1.5 py-0.5 text-[10px] font-medium text-acento">
                                🎯 {hito.titulo}
                              </span>
                            ) : null}
                          </div>
                          <p className="mt-1 break-words text-[13px] font-medium text-tinta">
                            {t.titulo}
                          </p>
                          {t.descripcion ? (
                            <p className="mt-0.5 line-clamp-1 text-[11px] text-tinta-suave">
                              {t.descripcion.replace(/[#*`>_-]/g, "").replace(/\s+/g, " ").trim()}
                            </p>
                          ) : null}
                        </div>
                        <div className="flex shrink-0 flex-wrap items-center justify-end gap-1.5 text-[10px] text-tinta-suave">
                          {t.fechaVence ? (
                            <span
                              className={`rounded px-1.5 py-0.5 font-medium ${
                                vencida
                                  ? "bg-red-500/15 text-red-700"
                                  : "bg-tinta/5"
                              }`}
                            >
                              📅 {fechaCortaTablero(t.fechaVence)}
                            </span>
                          ) : null}
                          {t.checklist.length > 0 ? (
                            <span
                              className={`rounded px-1.5 py-0.5 font-medium ${
                                hechos === t.checklist.length
                                  ? "bg-green-500/15 text-green-700"
                                  : "bg-tinta/5"
                              }`}
                            >
                              ☑ {hechos}/{t.checklist.length}
                            </span>
                          ) : null}
                          {t.adjuntos.length > 0 ? <span>📎 {t.adjuntos.length}</span> : null}
                          {t.comentarios.length > 0 ? (
                            <span>💬 {t.comentarios.length}</span>
                          ) : null}
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        );
      })}
    </div>
  );
}
