"use client";

import { useEffect, useRef, useState } from "react";
import { useSortable, SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { Hito } from "@/lib/proyectos-db";
import type { ColumnaTablero, EtiquetaProyecto, TarjetaTablero, UsuarioMini } from "@/lib/tablero-tipos";
import { TarjetaKanban } from "./TarjetaKanban";

const COLORES_COLUMNA = [
  "#64748b",
  "#3b82f6",
  "#f59e0b",
  "#22c55e",
  "#ef4444",
  "#8b5cf6",
  "#ec4899",
  "#14b8a6",
];

export interface EdicionColumna {
  titulo?: string;
  color?: string | null;
  wipLimit?: number | null;
}

interface ColumnaKanbanProps {
  columna: ColumnaTablero;
  tarjetas: TarjetaTablero[];
  totalTarjetas: number;
  hayFiltros: boolean;
  etiquetasPorId: Map<string, EtiquetaProyecto>;
  hitosPorId: Map<string, Hito>;
  usuariosPorId?: Map<string, UsuarioMini>;
  editable: boolean;
  arrastrable?: boolean;
  destacada?: boolean;
  composerSignal?: { columnaId: string; nonce: number } | null;
  onAbrirTarjeta: (id: string) => void;
  onAgregarTarjeta: (columnaId: string, titulo: string) => Promise<boolean>;
  onEditarColumna: (id: string, data: EdicionColumna) => Promise<boolean>;
  onEliminarColumna: (id: string) => Promise<void>;
  onFocoColumna?: (id: string) => void;
}

export function ColumnaKanban({
  columna,
  tarjetas,
  totalTarjetas,
  hayFiltros,
  etiquetasPorId,
  hitosPorId,
  usuariosPorId,
  editable,
  arrastrable = true,
  destacada = false,
  composerSignal = null,
  onAbrirTarjeta,
  onAgregarTarjeta,
  onEditarColumna,
  onEliminarColumna,
  onFocoColumna,
}: ColumnaKanbanProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: `col-${columna.id}`,
    data: { tipo: "columna", columnaId: columna.id },
    disabled: !editable || !arrastrable,
  });
  const puedeOrdenar = editable && arrastrable;

  const [composerAbierto, setComposerAbierto] = useState(false);
  const [tituloNuevo, setTituloNuevo] = useState("");
  const [guardandoTarjeta, setGuardandoTarjeta] = useState(false);
  const inputNuevaRef = useRef<HTMLTextAreaElement>(null);

  const [menuAbierto, setMenuAbierto] = useState(false);
  const [nombre, setNombre] = useState(columna.titulo);
  const [color, setColor] = useState(columna.color || "#64748b");
  const [wip, setWip] = useState(columna.wipLimit ? String(columna.wipLimit) : "");
  const [guardandoColumna, setGuardandoColumna] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const sobreWip = !!columna.wipLimit && totalTarjetas > columna.wipLimit;

  // Abrir composer cuando el atajo `n` apunta a esta columna.
  useEffect(() => {
    if (composerSignal && composerSignal.columnaId === columna.id) {
      setComposerAbierto(true);
      setMenuAbierto(false);
      window.setTimeout(() => inputNuevaRef.current?.focus(), 0);
    }
  }, [composerSignal, columna.id]);

  useEffect(() => {
    if (!composerAbierto) return;
    inputNuevaRef.current?.focus();
  }, [composerAbierto]);

  useEffect(() => {
    if (!menuAbierto) return;
    const onClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuAbierto(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        setMenuAbierto(false);
      }
    };
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [menuAbierto]);

  const abrirMenu = () => {
    setNombre(columna.titulo);
    setColor(columna.color || "#64748b");
    setWip(columna.wipLimit ? String(columna.wipLimit) : "");
    setMenuAbierto((v) => !v);
  };

  const guardarColumna = async () => {
    const titulo = nombre.trim();
    if (!titulo) return;
    const wipNum = wip.trim() === "" ? 0 : Number(wip);
    if (!Number.isFinite(wipNum) || wipNum < 0 || wipNum > 50) return;
    setGuardandoColumna(true);
    try {
      const ok = await onEditarColumna(columna.id, {
        titulo,
        color,
        wipLimit: wipNum > 0 ? Math.round(wipNum) : null,
      });
      if (ok) setMenuAbierto(false);
    } finally {
      setGuardandoColumna(false);
    }
  };

  const eliminar = async () => {
    if (
      !window.confirm(
        `¿Eliminar la columna «${columna.titulo}»? Se eliminarán también sus ${totalTarjetas} tarjeta(s). Esta acción no se puede deshacer.`
      )
    ) {
      return;
    }
    setMenuAbierto(false);
    await onEliminarColumna(columna.id);
  };

  const enviarTarjeta = async () => {
    const titulo = tituloNuevo.trim();
    if (!titulo || guardandoTarjeta) return;
    setGuardandoTarjeta(true);
    try {
      const ok = await onAgregarTarjeta(columna.id, titulo);
      if (ok) {
        setTituloNuevo("");
        setComposerAbierto(false);
      }
    } finally {
      setGuardandoTarjeta(false);
    }
  };

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.6 : 1,
    borderTopColor: columna.color || "#64748b",
  };

  const colorColumna = columna.color || "#64748b";

  return (
    <section
      ref={setNodeRef}
      style={style}
      aria-labelledby={`columna-titulo-${columna.id}`}
      onFocus={() => onFocoColumna?.(columna.id)}
      className={`flex max-h-full w-[300px] shrink-0 flex-col rounded-2xl border border-t-4 bg-superficie/80 shadow-sm transition ${
        destacada
          ? "border-acento ring-2 ring-acento/40 bg-acento/5"
          : "border-borde"
      }`}
    >
      <header className="flex items-center gap-1.5 px-3 pt-3 pb-2">
        {puedeOrdenar ? (
          <button
            ref={setActivatorNodeRef}
            type="button"
            {...attributes}
            {...listeners}
            aria-label={`Arrastrar columna ${columna.titulo} para reordenar`}
            title="Arrastrar para reordenar la columna"
            className="rounded-md p-1 text-tinta-suave hover:bg-tinta/10 hover:text-tinta cursor-grab active:cursor-grabbing touch-none focus:outline-none focus-visible:ring-2 focus-visible:ring-acento"
          >
            <svg width="12" height="16" viewBox="0 0 12 16" aria-hidden="true" fill="currentColor">
              <circle cx="3" cy="3" r="1.5" />
              <circle cx="9" cy="3" r="1.5" />
              <circle cx="3" cy="8" r="1.5" />
              <circle cx="9" cy="8" r="1.5" />
              <circle cx="3" cy="13" r="1.5" />
              <circle cx="9" cy="13" r="1.5" />
            </svg>
          </button>
        ) : (
          <span
            className="h-2.5 w-2.5 shrink-0 rounded-full"
            style={{ backgroundColor: colorColumna }}
            aria-hidden="true"
          />
        )}

        <h3
          id={`columna-titulo-${columna.id}`}
          className="min-w-0 flex-1 truncate text-xs font-semibold uppercase tracking-wide text-tinta"
          title={columna.titulo}
        >
          {columna.titulo}
        </h3>

        <span
          className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
            sobreWip
              ? "bg-red-500/15 text-red-700"
              : "bg-tinta/10 text-tinta-suave"
          }`}
          title={
            columna.wipLimit
              ? `Límite WIP: ${columna.wipLimit}${sobreWip ? " (excedido)" : ""}`
              : `${totalTarjetas} tarjeta(s)`
          }
        >
          {totalTarjetas}
          {columna.wipLimit ? `/${columna.wipLimit}` : ""}
        </span>

        {editable && (
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={abrirMenu}
              aria-haspopup="menu"
              aria-expanded={menuAbierto}
              aria-label={`Opciones de la columna ${columna.titulo}`}
              className="rounded-md p-1 text-tinta-suave hover:bg-tinta/10 hover:text-tinta focus:outline-none focus-visible:ring-2 focus-visible:ring-acento"
            >
              <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" fill="currentColor">
                <circle cx="3" cy="8" r="1.5" />
                <circle cx="8" cy="8" r="1.5" />
                <circle cx="13" cy="8" r="1.5" />
              </svg>
            </button>

            {menuAbierto && (
              <div
                role="menu"
                aria-label={`Editar columna ${columna.titulo}`}
                className="absolute right-0 top-full z-30 mt-1 w-64 rounded-xl border border-borde bg-superficie p-3 shadow-xl"
              >
                <label className="block text-[11px] font-medium text-tinta-suave mb-1">
                  Nombre de la columna
                  <input
                    type="text"
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)}
                    maxLength={80}
                    className="mt-1 w-full rounded-lg border border-borde bg-fondo px-2 py-1.5 text-xs text-tinta focus:outline-none focus:border-acento"
                  />
                </label>

                <div className="mt-3">
                  <span className="block text-[11px] font-medium text-tinta-suave mb-1">
                    Color
                  </span>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {COLORES_COLUMNA.map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setColor(c)}
                        aria-label={`Color ${c}`}
                        aria-pressed={color.toLowerCase() === c}
                        className={`h-6 w-6 rounded-full border-2 transition ${
                          color.toLowerCase() === c
                            ? "border-tinta scale-110"
                            : "border-transparent hover:scale-105"
                        }`}
                        style={{ backgroundColor: c }}
                      />
                    ))}
                    <input
                      type="color"
                      value={color}
                      onChange={(e) => setColor(e.target.value)}
                      aria-label="Color personalizado"
                      className="h-6 w-7 cursor-pointer rounded border border-borde bg-transparent p-0"
                    />
                  </div>
                </div>

                <label className="mt-3 block text-[11px] font-medium text-tinta-suave mb-1">
                  Límite WIP (0 = sin límite)
                  <input
                    type="number"
                    min={0}
                    max={50}
                    value={wip}
                    onChange={(e) => setWip(e.target.value)}
                    placeholder="Sin límite"
                    className="mt-1 w-full rounded-lg border border-borde bg-fondo px-2 py-1.5 text-xs text-tinta focus:outline-none focus:border-acento"
                  />
                </label>

                <div className="mt-3 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => void eliminar()}
                    className="rounded-lg border border-red-500/40 px-2.5 py-1.5 text-[11px] font-medium text-red-700 hover:bg-red-500/10 transition"
                  >
                    Eliminar
                  </button>
                  <button
                    type="button"
                    onClick={() => void guardarColumna()}
                    disabled={guardandoColumna || !nombre.trim()}
                    className="rounded-lg bg-acento px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-acento-hover disabled:opacity-40 transition"
                  >
                    {guardandoColumna ? "Guardando…" : "Guardar"}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </header>

      <div
        role="list"
        aria-label={`Tarjetas de ${columna.titulo}`}
        className="flex-1 space-y-2 overflow-y-auto px-2.5 pb-2 min-h-[72px] max-h-[calc(100vh-290px)]"
      >
        <SortableContext
          items={tarjetas.map((t) => `card-${t.id}`)}
          strategy={verticalListSortingStrategy}
        >
          {tarjetas.map((tarjeta) => (
            <TarjetaKanban
              key={tarjeta.id}
              tarjeta={tarjeta}
              etiquetasPorId={etiquetasPorId}
              hitosPorId={hitosPorId}
              usuariosPorId={usuariosPorId}
              arrastrable={puedeOrdenar}
              onAbrir={onAbrirTarjeta}
            />
          ))}
        </SortableContext>

        {tarjetas.length === 0 && (
          <div className="flex h-[72px] items-center justify-center rounded-xl border border-dashed border-borde px-3 text-center text-[11px] text-tinta-suave">
            {hayFiltros
              ? "Sin resultados con los filtros actuales"
              : "Suelta aquí una tarjeta o un hito macro"}
          </div>
        )}
      </div>

      {editable && (
        <div className="px-2.5 pb-3 pt-1">
          {composerAbierto ? (
            <div className="rounded-xl border border-borde bg-fondo p-2">
              <label htmlFor={`nueva-tarjeta-${columna.id}`} className="sr-only">
                Título de la nueva tarjeta en {columna.titulo}
              </label>
              <textarea
                id={`nueva-tarjeta-${columna.id}`}
                ref={inputNuevaRef}
                value={tituloNuevo}
                onChange={(e) => setTituloNuevo(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    void enviarTarjeta();
                  } else if (e.key === "Escape") {
                    e.preventDefault();
                    e.stopPropagation();
                    setComposerAbierto(false);
                    setTituloNuevo("");
                  }
                }}
                rows={2}
                maxLength={200}
                placeholder="Título de la tarjeta…"
                className="w-full resize-none rounded-lg border border-borde bg-superficie px-2 py-1.5 text-xs text-tinta placeholder-tinta-suave focus:outline-none focus:border-acento"
              />
              <div className="mt-1.5 flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => void enviarTarjeta()}
                  disabled={!tituloNuevo.trim() || guardandoTarjeta}
                  className="rounded-lg bg-acento px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-acento-hover disabled:opacity-40 transition"
                >
                  {guardandoTarjeta ? "Agregando…" : "Agregar tarjeta"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setComposerAbierto(false);
                    setTituloNuevo("");
                  }}
                  className="rounded-lg px-2.5 py-1.5 text-[11px] text-tinta-suave hover:bg-tinta/10 transition"
                >
                  Cancelar
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setComposerAbierto(true)}
              className="w-full rounded-xl px-2.5 py-2 text-left text-[11px] font-medium text-tinta-suave hover:bg-tinta/5 hover:text-tinta transition focus:outline-none focus-visible:ring-2 focus-visible:ring-acento"
            >
              ＋ Agregar tarjeta
            </button>
          )}
        </div>
      )}
    </section>
  );
}
