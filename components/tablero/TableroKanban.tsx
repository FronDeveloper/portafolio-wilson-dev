"use client";

import { useState } from "react";
import { SortableContext, horizontalListSortingStrategy } from "@dnd-kit/sortable";
import type { Hito } from "@/lib/proyectos-db";
import type { ColumnaTablero, EtiquetaProyecto, TarjetaTablero, UsuarioMini } from "@/lib/tablero-tipos";
import { ColumnaKanban, type EdicionColumna } from "./ColumnaKanban";

interface TableroKanbanProps {
  columnas: ColumnaTablero[];
  tarjetasPorColumna: Map<string, TarjetaTablero[]>;
  conteoPorColumna: Record<string, number>;
  hayFiltros: boolean;
  arrastrable: boolean;
  etiquetasPorId: Map<string, EtiquetaProyecto>;
  hitosPorId: Map<string, Hito>;
  usuariosPorId?: Map<string, UsuarioMini>;
  columnaDestacadaId: string | null;
  composerSignal: { columnaId: string; nonce: number } | null;
  onAbrirTarjeta: (id: string) => void;
  onAgregarTarjeta: (columnaId: string, titulo: string) => Promise<boolean>;
  onEditarColumna: (id: string, data: EdicionColumna) => Promise<boolean>;
  onEliminarColumna: (id: string) => Promise<void>;
  onCrearColumna: (titulo: string) => Promise<boolean>;
  onFocoColumna: (id: string) => void;
}

export function TableroKanban({
  columnas,
  tarjetasPorColumna,
  conteoPorColumna,
  hayFiltros,
  arrastrable,
  etiquetasPorId,
  hitosPorId,
  usuariosPorId,
  columnaDestacadaId,
  composerSignal,
  onAbrirTarjeta,
  onAgregarTarjeta,
  onEditarColumna,
  onEliminarColumna,
  onCrearColumna,
  onFocoColumna,
}: TableroKanbanProps) {
  const [creando, setCreando] = useState(false);
  const [tituloNueva, setTituloNueva] = useState("");
  const [guardando, setGuardando] = useState(false);

  const enviarColumna = async () => {
    const titulo = tituloNueva.trim();
    if (!titulo || guardando) return;
    setGuardando(true);
    try {
      const ok = await onCrearColumna(titulo);
      if (ok) {
        setTituloNueva("");
        setCreando(false);
      }
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div
      role="region"
      aria-label="Columnas del tablero"
      className="flex min-w-0 flex-1 items-start gap-3 overflow-x-auto pb-3"
    >
      <SortableContext
        items={columnas.map((c) => `col-${c.id}`)}
        strategy={horizontalListSortingStrategy}
      >
        {columnas.map((columna) => (
          <ColumnaKanban
            key={columna.id}
            columna={columna}
            tarjetas={tarjetasPorColumna.get(columna.id) || []}
            totalTarjetas={conteoPorColumna[columna.id] || 0}
            hayFiltros={hayFiltros}
            etiquetasPorId={etiquetasPorId}
            hitosPorId={hitosPorId}
            usuariosPorId={usuariosPorId}
            editable
            arrastrable={arrastrable}
            destacada={columnaDestacadaId === columna.id}
            composerSignal={composerSignal}
            onAbrirTarjeta={onAbrirTarjeta}
            onAgregarTarjeta={onAgregarTarjeta}
            onEditarColumna={onEditarColumna}
            onEliminarColumna={onEliminarColumna}
            onFocoColumna={onFocoColumna}
          />
        ))}
      </SortableContext>

      <div className="w-[270px] shrink-0">
        {creando ? (
          <div className="rounded-2xl border border-dashed border-borde bg-superficie/80 p-2.5">
            <label htmlFor="nueva-columna-titulo" className="sr-only">
              Nombre de la nueva columna
            </label>
            <input
              id="nueva-columna-titulo"
              type="text"
              value={tituloNueva}
              maxLength={80}
              autoFocus
              onChange={(e) => setTituloNueva(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  void enviarColumna();
                } else if (e.key === "Escape") {
                  e.preventDefault();
                  e.stopPropagation();
                  setCreando(false);
                  setTituloNueva("");
                }
              }}
              placeholder="Nombre de la columna…"
              className="w-full rounded-lg border border-borde bg-fondo px-2 py-1.5 text-xs text-tinta placeholder-tinta-suave focus:border-acento focus:outline-none"
            />
            <div className="mt-1.5 flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => void enviarColumna()}
                disabled={!tituloNueva.trim() || guardando}
                className="rounded-lg bg-acento px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-acento-hover disabled:opacity-40"
              >
                {guardando ? "Agregando…" : "Agregar columna"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setCreando(false);
                  setTituloNueva("");
                }}
                className="rounded-lg px-2.5 py-1.5 text-[11px] text-tinta-suave hover:bg-tinta/10"
              >
                Cancelar
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setCreando(true)}
            className="w-full rounded-2xl border border-dashed border-borde px-3 py-3 text-left text-xs font-medium text-tinta-suave transition hover:border-borde-fuerte hover:bg-superficie/60 hover:text-tinta focus:outline-none focus-visible:ring-2 focus-visible:ring-acento"
          >
            ＋ Añadir columna
          </button>
        )}
      </div>
    </div>
  );
}
