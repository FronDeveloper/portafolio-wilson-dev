"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { EtiquetaProyecto, TarjetaTablero } from "@/lib/tablero-tipos";
import { estiloFondo, estaVencida, fechaCortaTablero } from "@/lib/tablero-utils";
import { EtiquetaChip } from "./EtiquetaChip";
import { MarkdownLite } from "./MarkdownLite";

interface TarjetaKanbanProps {
  tarjeta: TarjetaTablero;
  etiquetasPorId: Map<string, EtiquetaProyecto>;
  arrastrable?: boolean;
  soloLectura?: boolean;
  onAbrir: (id: string) => void;
}

/**
 * Cara visible de una tarjeta en el tablero personal.
 * Solo muestra lo que sirve para organizar el trabajo (etiquetas, título,
 * resumen, fecha y contadores). Sin responsable, proyecto ni dueño.
 */
export function TarjetaKanban({
  tarjeta,
  etiquetasPorId,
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
  const vencida = !tarjeta.fechaCompletada && estaVencida(tarjeta.fechaVence);
  const hechos = tarjeta.checklist.filter((c) => c.hecho).length;
  const lineasDescripcion = tarjeta.descripcion
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
  const recortarLinea = (l: string) =>
    l.length > 140 ? `${l.slice(0, 137).trimEnd()}…` : l;
  const descripcionVisible = lineasDescripcion
    .slice(0, 4)
    .map(recortarLinea)
    .join("\n");
  const hayMasDescripcion =
    lineasDescripcion.length > 4 ||
    lineasDescripcion.slice(0, 4).some((l) => l.length > 140);
  const portadaEstilo = estiloFondo(tarjeta.portada);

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
      draggable={false}
      onDragStart={(e) => e.preventDefault()}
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
      className={`group relative overflow-hidden rounded-xl border bg-superficie p-3 text-left shadow-sm transition cursor-pointer select-none touch-manipulation focus:outline-none focus-visible:ring-2 focus-visible:ring-acento ${
        vencida
          ? "border-red-500/60 hover:border-red-500"
          : "border-borde hover:border-acento/60 hover:shadow-md"
      } ${soloLectura ? "cursor-pointer" : "active:cursor-grabbing"}`}
    >
      {portadaEstilo ? (
        <div
          className="pointer-events-none -mx-3 -mt-3 mb-3 aspect-square w-[calc(100%+1.5rem)] overflow-hidden"
          style={portadaEstilo}
          draggable={false}
          onDragStart={(e) => e.preventDefault()}
          aria-hidden="true"
        />
      ) : null}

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

      <p className="text-[13px] font-medium leading-snug text-tinta break-words">
        {tarjeta.titulo}
      </p>

      {descripcionVisible ? (
        <div className="mt-1">
          <MarkdownLite texto={descripcionVisible} compacto />
          {hayMasDescripcion ? (
            <span className="text-[10px] text-tinta-suave" aria-hidden="true">
              …
            </span>
          ) : null}
        </div>
      ) : null}

      {(tarjeta.fechaVence ||
        tarjeta.checklist.length > 0 ||
        tarjeta.adjuntos.length > 0 ||
        tarjeta.comentarios.length > 0) && (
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
        </div>
      )}
    </div>
  );
}
