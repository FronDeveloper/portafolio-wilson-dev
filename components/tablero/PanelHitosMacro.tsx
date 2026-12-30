"use client";

import { useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import type { Hito } from "@/lib/proyectos-db";
import type { TarjetaTablero } from "@/lib/tablero-tipos";
import { fechaCortaTablero } from "@/lib/tablero-utils";

export interface ProyectoResumenTablero {
  id: string;
  nombre: string;
  cliente?: string;
  descripcion?: string;
  estado?: string;
  fechaEntrega?: string;
}

interface PanelHitosMacroProps {
  proyecto?: ProyectoResumenTablero;
  hitosMacro: Hito[];
  tarjetas: TarjetaTablero[];
  abierto: boolean;
  onToggle: () => void;
  onUsarHito: (hito: Hito) => void;
}

const ESTADO_MACRO: Record<string, { label: string; clase: string }> = {
  pendiente: { label: "Pendiente", clase: "bg-tinta/10 text-tinta-suave" },
  en_curso: { label: "En curso", clase: "bg-blue-500/15 text-blue-700" },
  en_revision: { label: "En revisión", clase: "bg-amber-500/15 text-amber-700" },
  completado: { label: "Completado", clase: "bg-green-500/15 text-green-700" },
};

function HitoMacroItem({
  hito,
  vinculadas,
  onUsar,
}: {
  hito: Hito;
  vinculadas: number;
  onUsar: (hito: Hito) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: `macro-${hito.id}`,
    data: { tipo: "hitoMacro", hitoId: hito.id },
  });

  const estado = ESTADO_MACRO[hito.estado] || ESTADO_MACRO.pendiente;

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform) }}
      className={`rounded-xl border border-borde bg-fondo p-2.5 ${
        isDragging ? "opacity-40 ring-2 ring-acento" : ""
      }`}
    >
      <div className="flex items-start gap-1.5">
        <button
          type="button"
          {...attributes}
          {...listeners}
          aria-label={`Arrastrar hito macro «${hito.titulo}» a una columna del tablero`}
          title="Arrastra este hito a una columna para crear una tarjeta vinculada"
          className="mt-0.5 shrink-0 cursor-grab touch-none rounded-md p-1 text-tinta-suave hover:bg-tinta/10 hover:text-tinta active:cursor-grabbing focus:outline-none focus-visible:ring-2 focus-visible:ring-acento"
        >
          <svg width="10" height="14" viewBox="0 0 12 16" aria-hidden="true" fill="currentColor">
            <circle cx="3" cy="3" r="1.4" />
            <circle cx="9" cy="3" r="1.4" />
            <circle cx="3" cy="8" r="1.4" />
            <circle cx="9" cy="8" r="1.4" />
            <circle cx="3" cy="13" r="1.4" />
            <circle cx="9" cy="13" r="1.4" />
          </svg>
        </button>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold leading-snug text-tinta break-words">
            {hito.titulo}
          </p>
          <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[10px]">
            <span className={`rounded px-1.5 py-0.5 font-medium ${estado.clase}`}>
              {estado.label}
            </span>
            {hito.fecha ? (
              <span className="text-tinta-suave">📅 {fechaCortaTablero(hito.fecha)}</span>
            ) : null}
            {vinculadas > 0 ? (
              <span className="text-tinta-suave">🔗 {vinculadas} en tu tablero</span>
            ) : null}
          </div>
          {hito.descripcion ? (
            <p className="mt-1.5 text-[11px] leading-snug text-tinta-suave line-clamp-3 whitespace-pre-line">
              {hito.descripcion}
            </p>
          ) : null}
          <button
            type="button"
            onClick={() => onUsar(hito)}
            className="mt-2 rounded-lg border border-borde px-2 py-1 text-[10px] font-medium text-tinta-suave hover:border-acento/50 hover:text-acento transition"
          >
            ＋ Crear tarjeta vinculada
          </button>
        </div>
      </div>
    </li>
  );
}

export function PanelHitosMacro({
  proyecto,
  hitosMacro,
  tarjetas,
  abierto,
  onToggle,
  onUsarHito,
}: PanelHitosMacroProps) {
  if (!abierto) {
    return (
      <aside className="shrink-0">
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={false}
          className="flex items-center gap-1.5 rounded-xl border border-borde bg-superficie px-3 py-2 text-xs font-medium text-tinta-suave hover:border-borde-fuerte hover:text-tinta transition"
        >
          <span aria-hidden="true">🎯</span>
          Hitos del proyecto ({hitosMacro.length})
        </button>
      </aside>
    );
  }

  return (
    <aside
      aria-label="Hitos macro del proyecto"
      className="w-full shrink-0 rounded-2xl border border-borde bg-superficie/80 p-3 lg:w-72"
    >
      <div className="mb-2 flex items-center justify-between gap-2">
        <h2 className="text-xs font-semibold uppercase tracking-wide text-tinta">
          🎯 Hitos del proyecto
        </h2>
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={true}
          className="rounded-md px-1.5 py-0.5 text-[10px] text-tinta-suave hover:bg-tinta/10 hover:text-tinta transition"
        >
          Ocultar
        </button>
      </div>

      {proyecto ? (
        <div className="mb-3 rounded-xl border border-borde bg-fondo p-2.5">
          <p className="text-[10px] font-semibold uppercase tracking-wide text-tinta-suave">
            Proyecto
          </p>
          <p className="mt-0.5 text-xs font-semibold text-tinta break-words">
            {proyecto.nombre}
          </p>
          {proyecto.cliente ? (
            <p className="text-[11px] text-tinta-suave">Cliente: {proyecto.cliente}</p>
          ) : null}
          {proyecto.descripcion ? (
            <p className="mt-1 text-[11px] leading-snug text-tinta-suave line-clamp-4 whitespace-pre-line">
              {proyecto.descripcion}
            </p>
          ) : null}
        </div>
      ) : null}

      <p className="mb-2 text-[10px] leading-snug text-tinta-suave">
        Wilson define estos hitos macro. Arrástralos a una columna (o pulsa «Crear tarjeta
        vinculada») para trabajar sobre ellos en tu tablero sin modificar el hito original.
      </p>

      {hitosMacro.length === 0 ? (
        <p className="rounded-xl border border-dashed border-borde px-3 py-4 text-center text-[11px] text-tinta-suave">
          Wilson aún no ha definido hitos macro en este proyecto.
        </p>
      ) : (
        <ul className="space-y-2 max-h-[calc(100vh-380px)] overflow-y-auto pr-0.5">
          {hitosMacro.map((hito) => (
            <HitoMacroItem
              key={hito.id}
              hito={hito}
              vinculadas={
                tarjetas.filter((t) => t.hitoMacroId === hito.id && !t.archivada).length
              }
              onUsar={onUsarHito}
            />
          ))}
        </ul>
      )}
    </aside>
  );
}
