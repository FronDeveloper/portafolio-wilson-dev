"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { Hito } from "@/lib/proyectos-db";
import type { EtiquetaProyecto, TarjetaTablero, UsuarioMini } from "@/lib/tablero-tipos";
import { estaVencida, fechaCortaTablero, iniciales } from "@/lib/tablero-utils";
import { EtiquetaChip } from "./EtiquetaChip";

interface TarjetaKanbanProps {
  tarjeta: TarjetaTablero;
  etiquetasPorId: Map<string, EtiquetaProyecto>;
  hitosPorId: Map<string, Hito>;
  usuariosPorId?: Map<string, UsuarioMini>;
  arrastrable?: boolean;
  soloLectura?: boolean;
  onAbrir: (id: string) => void;
}

export function TarjetaKanban({
  tarjeta,
  etiquetasPorId,
  hitosPorId,
  usuariosPorId,
  arrastrable = true,
  soloLectura = false,
  onAbrir,
}: TarjetaKanbanProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: `card-${tarjeta.id}`,
    data: { tipo: "tarjeta", tarjetaId: tarjeta.id, columnaId: tarjeta.columnaId },
    disabled: !arrastrable || soloLectura,
  });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.35 : 1,
  };

  const etiquetas = tarjeta.etiquetas
    .map((id) => etiquetasPorId.get(id))
    .filter((e): e is EtiquetaProyecto => Boolean(e));
  const hito = tarjeta.hitoMacroId ? hitosPorId.get(tarjeta.hitoMacroId) : undefined;
  const vencida = !tarjeta.fechaCompletada && estaVencida(tarjeta.fechaVence);
  const hechos = tarjeta.checklist.filter((c) => c.hecho).length;
  const asignado = tarjeta.asignadoA ? usuariosPorId?.get(tarjeta.asignadoA) : undefined;
  const nombreAsignado = asignado?.nombre || "Yo";
  const descripcionCorta = tarjeta.descripcion
    .replace(/[#*`>_-]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 110);

  const resumen = [
    "Tarjeta:",
    tarjeta.titulo,
    vencida ? "Vencida." : "",
    tarjeta.fechaVence ? `Vence ${fechaCortaTablero(tarjeta.fechaVence)}.` : "",
    tarjeta.checklist.length
      ? `Checklist ${hechos} de ${tarjeta.checklist.length}.`
      : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div
      ref={setNodeRef}
      style={style}
      data-tarjeta-id={tarjeta.id}
      data-columna-id={tarjeta.columnaId}
      {...attributes}
      {...listeners}
      role="button"
      aria-label={resumen}
      aria-roledescription="tarjeta arrastrable"
      onClick={() => onAbrir(tarjeta.id)}
      onKeyDown={(e) => {
        listeners?.onKeyDown?.(e);
        if (e.key === "Enter" && !e.defaultPrevented) {
          e.preventDefault();
          e.stopPropagation();
          onAbrir(tarjeta.id);
        }
      }}
      className={`group relative rounded-xl border bg-superficie p-3 text-left shadow-sm transition cursor-pointer select-none touch-manipulation focus:outline-none focus-visible:ring-2 focus-visible:ring-acento ${
        vencida
          ? "border-red-500/60 hover:border-red-500"
          : "border-borde hover:border-acento/60 hover:shadow-md"
      } ${soloLectura ? "cursor-pointer" : "active:cursor-grabbing"}`}
    >
      {etiquetas.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-2">
          {etiquetas.slice(0, 4).map((e) => (
            <EtiquetaChip key={e.id} nombre={e.nombre} color={e.color} global={!e.usuarioId} pequena />
          ))}
          {etiquetas.length > 4 && (
            <span className="text-[10px] text-tinta-suave">+{etiquetas.length - 4}</span>
          )}
        </div>
      )}

      {hito && (
        <div
          className="mb-1.5 inline-flex max-w-full items-center gap-1 rounded-md bg-acento/10 px-1.5 py-0.5 text-[10px] font-medium text-acento"
          title={`Hito macro: ${hito.titulo}`}
        >
          <span aria-hidden="true">🎯</span>
          <span className="truncate">{hito.titulo}</span>
        </div>
      )}

      <p className="text-[13px] font-medium leading-snug text-tinta break-words">
        {tarjeta.titulo}
      </p>

      {descripcionCorta ? (
        <p className="mt-1 text-[11px] leading-snug text-tinta-suave line-clamp-2">
          {descripcionCorta}
        </p>
      ) : null}

      <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-[10px] text-tinta-suave">
        {tarjeta.fechaVence ? (
          <span
            className={`inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 font-medium ${
              vencida
                ? "bg-red-500/15 text-red-700"
                : "bg-tinta/5 text-tinta-suave"
            }`}
            title={vencida ? "Vencida" : "Fecha de vencimiento"}
          >
            <span aria-hidden="true">📅</span>
            {fechaCortaTablero(tarjeta.fechaVence)}
          </span>
        ) : null}

        {tarjeta.checklist.length > 0 ? (
          <span
            className={`inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 font-medium ${
              hechos === tarjeta.checklist.length
                ? "bg-green-500/15 text-green-700"
                : "bg-tinta/5"
            }`}
            title={`Checklist: ${hechos} de ${tarjeta.checklist.length}`}
          >
            <span aria-hidden="true">☑</span>
            {hechos}/{tarjeta.checklist.length}
          </span>
        ) : null}

        {tarjeta.adjuntos.length > 0 ? (
          <span title={`${tarjeta.adjuntos.length} adjunto(s)`} className="inline-flex items-center gap-0.5">
            <span aria-hidden="true">📎</span>
            {tarjeta.adjuntos.length}
          </span>
        ) : null}

        {tarjeta.comentarios.length > 0 ? (
          <span title={`${tarjeta.comentarios.length} comentario(s)`} className="inline-flex items-center gap-0.5">
            <span aria-hidden="true">💬</span>
            {tarjeta.comentarios.length}
          </span>
        ) : null}

        <span
          className="ml-auto inline-flex h-5 w-5 items-center justify-center rounded-full bg-acento/15 text-[9px] font-bold text-acento"
          title={`Asignada a ${nombreAsignado}`}
          aria-label={`Asignada a ${nombreAsignado}`}
        >
          {iniciales(nombreAsignado)}
        </span>
      </div>
    </div>
  );
}
