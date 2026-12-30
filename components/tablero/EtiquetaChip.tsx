"use client";

import { contrasteTexto } from "@/lib/tablero-utils";

export function EtiquetaChip({
  nombre,
  color,
  global = false,
  pequena = false,
  onQuitar,
}: {
  nombre: string;
  color: string;
  global?: boolean;
  pequena?: boolean;
  onQuitar?: () => void;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md font-semibold leading-none ${
        pequena ? "px-1.5 py-0.5 text-[10px]" : "px-2 py-1 text-[11px]"
      }`}
      style={{ backgroundColor: color, color: contrasteTexto(color) }}
      title={global ? `${nombre} (etiqueta global del proyecto)` : nombre}
    >
      {global ? <span aria-hidden="true">◎</span> : null}
      <span className="max-w-[130px] truncate">{nombre}</span>
      {onQuitar ? (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onQuitar();
          }}
          className="ml-0.5 rounded hover:bg-black/20 px-0.5"
          aria-label={`Quitar etiqueta ${nombre}`}
        >
          ×
        </button>
      ) : null}
    </span>
  );
}
