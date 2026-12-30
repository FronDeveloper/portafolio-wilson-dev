"use client";

import {
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  closestCorners,
  useSensor,
  useSensors,
  type DragCancelEvent,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { arrayMove, sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import { useCallback, useMemo, useRef, useState } from "react";
import type { ColumnaTablero, TarjetaTablero } from "@/lib/tablero-tipos";

export type TipoActivo = "columna" | "tarjeta" | "hitoMacro" | null;

interface UseTableroDnDProps {
  columnas: ColumnaTablero[];
  tarjetas: TarjetaTablero[];
  setTarjetas: React.Dispatch<React.SetStateAction<TarjetaTablero[]>>;
  /** Persiste el movimiento; `snapshot` es el estado previo al inicio del arrastre. */
  onMoverTarjeta: (
    tarjetaId: string,
    columnaId: string,
    indice: number,
    snapshot: TarjetaTablero[]
  ) => Promise<boolean>;
  onReordenarColumnas: (ordenIds: string[], snapshot: ColumnaTablero[]) => Promise<boolean>;
  onCrearDesdeHito: (hitoMacroId: string, columnaId: string) => Promise<boolean>;
}

const PREFIJO_COL = "col-";
const PREFIJO_CARD = "card-";
const PREFIJO_MACRO = "macro-";

function colIdDe(id: string): string | null {
  return id.startsWith(PREFIJO_COL) ? id.slice(PREFIJO_COL.length) : null;
}
function cardIdDe(id: string): string | null {
  return id.startsWith(PREFIJO_CARD) ? id.slice(PREFIJO_CARD.length) : null;
}
function macroIdDe(id: string): string | null {
  return id.startsWith(PREFIJO_MACRO) ? id.slice(PREFIJO_MACRO.length) : null;
}

/** Agrupa y ordena las tarjetas activas por columna según el orden visible. */
export function listasPorColumna(
  columnas: ColumnaTablero[],
  tarjetas: TarjetaTablero[]
): Map<string, TarjetaTablero[]> {
  const mapa = new Map<string, TarjetaTablero[]>();
  for (const c of columnas) mapa.set(c.id, []);
  for (const t of tarjetas) {
    if (t.archivada) continue;
    const lista = mapa.get(t.columnaId);
    if (lista) lista.push(t);
  }
  for (const lista of mapa.values()) {
    lista.sort((a, b) => a.orden - b.orden || Number(a.id) - Number(b.id));
  }
  return mapa;
}

function aplanar(
  columnas: ColumnaTablero[],
  mapa: Map<string, TarjetaTablero[]>,
  base: TarjetaTablero[]
): TarjetaTablero[] {
  const salida: TarjetaTablero[] = [];
  const incluidas = new Set<string>();
  for (const c of columnas) {
    const lista = mapa.get(c.id) || [];
    lista.forEach((t, i) => {
      salida.push(t.orden === i ? t : { ...t, orden: i });
      incluidas.add(t.id);
    });
  }
  // Conserva tarjetas archivadas o de columnas desconocidas sin tocarlas.
  for (const t of base) {
    if (!incluidas.has(t.id) && (t.archivada || !mapa.has(t.columnaId))) {
      salida.push(t);
    }
  }
  return salida;
}

/** Quita la tarjeta de su columna y la inserta en `indice` de la columna destino. */
export function moverTarjetaAIndice(
  columnas: ColumnaTablero[],
  tarjetas: TarjetaTablero[],
  tarjetaId: string,
  columnaDestinoId: string,
  indice: number
): TarjetaTablero[] {
  const mapa = listasPorColumna(columnas, tarjetas);
  let activa: TarjetaTablero | undefined;
  for (const lista of mapa.values()) {
    const i = lista.findIndex((t) => t.id === tarjetaId);
    if (i !== -1) {
      activa = lista.splice(i, 1)[0];
      break;
    }
  }
  const destino = mapa.get(columnaDestinoId);
  if (!activa || !destino) return tarjetas;
  const idx = Math.max(0, Math.min(Math.floor(indice), destino.length));
  destino.splice(idx, 0, { ...activa, columnaId: columnaDestinoId });
  return aplanar(columnas, mapa, tarjetas);
}

/** Inserta la tarjeta antes de `antesDeId` (o al final si no se encuentra). */
export function moverTarjetaAntesDe(
  columnas: ColumnaTablero[],
  tarjetas: TarjetaTablero[],
  tarjetaId: string,
  columnaDestinoId: string,
  antesDeId: string | null
): TarjetaTablero[] {
  const mapa = listasPorColumna(columnas, tarjetas);
  let activa: TarjetaTablero | undefined;
  for (const lista of mapa.values()) {
    const i = lista.findIndex((t) => t.id === tarjetaId);
    if (i !== -1) {
      activa = lista.splice(i, 1)[0];
      break;
    }
  }
  const destino = mapa.get(columnaDestinoId);
  if (!activa || !destino) return tarjetas;
  let idx = destino.length;
  if (antesDeId) {
    const j = destino.findIndex((t) => t.id === antesDeId);
    if (j !== -1) idx = j;
  }
  destino.splice(idx, 0, { ...activa, columnaId: columnaDestinoId });
  return aplanar(columnas, mapa, tarjetas);
}

export function useTableroDnD({
  columnas,
  tarjetas,
  setTarjetas,
  onMoverTarjeta,
  onReordenarColumnas,
  onCrearDesdeHito,
}: UseTableroDnDProps) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const [columnaDestacadaId, setColumnaDestacadaId] = useState<string | null>(null);

  const columnasRef = useRef(columnas);
  const tarjetasRef = useRef(tarjetas);
  const snapshotTarjetasRef = useRef<TarjetaTablero[] | null>(null);
  const snapshotColumnasRef = useRef<ColumnaTablero[] | null>(null);
  const origenColumnaRef = useRef<string | null>(null);
  columnasRef.current = columnas;
  tarjetasRef.current = tarjetas;

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 220, tolerance: 8 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
      keyboardCodes: { start: ["Space"], cancel: ["Escape"], end: ["Space"] },
    })
  );

  const tipoActivo: TipoActivo = useMemo(() => {
    if (!activeId) return null;
    if (activeId.startsWith(PREFIJO_COL)) return "columna";
    if (activeId.startsWith(PREFIJO_MACRO)) return "hitoMacro";
    if (activeId.startsWith(PREFIJO_CARD)) return "tarjeta";
    return null;
  }, [activeId]);

  const resolverColumna = useCallback((overId: string | null): string | null => {
    if (!overId) return null;
    const col = colIdDe(overId);
    if (col) {
      return columnasRef.current.some((c) => c.id === col) ? col : null;
    }
    const cardId = cardIdDe(overId);
    if (cardId) {
      const tarjeta = tarjetasRef.current.find((t) => t.id === cardId);
      return tarjeta?.columnaId || null;
    }
    return null;
  }, []);

  const handleDragStart = useCallback((event: DragStartEvent) => {
    const id = String(event.active.id);
    setActiveId(id);
    snapshotTarjetasRef.current = tarjetasRef.current;
    snapshotColumnasRef.current = columnasRef.current;
    const cardId = cardIdDe(id);
    if (cardId) {
      const tarjeta = tarjetasRef.current.find((t) => t.id === cardId);
      origenColumnaRef.current = tarjeta?.columnaId || null;
      setColumnaDestacadaId(tarjeta?.columnaId || null);
    } else {
      origenColumnaRef.current = null;
      const col = colIdDe(id);
      setColumnaDestacadaId(col);
    }
  }, []);

  const handleDragOver = useCallback(
    (event: DragOverEvent) => {
      const activeStr = String(event.active.id);
      const overStr = event.over ? String(event.over.id) : null;
      const cardId = cardIdDe(activeStr);
      if (!cardId) {
        if (macroIdDe(activeStr)) {
          setColumnaDestacadaId(resolverColumna(overStr));
        } else if (colIdDe(activeStr)) {
          // Al arrastrar una columna, destaca la columna bajo el puntero.
          const destino = resolverColumna(overStr);
          setColumnaDestacadaId(
            destino && destino !== colIdDe(activeStr) ? destino : null
          );
        }
        return;
      }
      if (!overStr) return;
      const targetCol = resolverColumna(overStr);
      if (!targetCol) return;
      setColumnaDestacadaId(targetCol);

      const actual = tarjetasRef.current;
      const activa = actual.find((t) => t.id === cardId);
      if (!activa) return;

      // Solo se previsualiza al cruzar a otra columna; dentro de la misma
      // columna dnd-kit ya anima el desplazamiento con transform.
      if (activa.columnaId === targetCol) return;

      let antesDe: string | null = null;
      const overCardId = cardIdDe(overStr);
      if (overCardId && overCardId !== cardId) antesDe = overCardId;
      const siguiente = moverTarjetaAntesDe(
        columnasRef.current,
        actual,
        cardId,
        targetCol,
        antesDe
      );
      tarjetasRef.current = siguiente;
      setTarjetas(siguiente);
    },
    [resolverColumna, setTarjetas]
  );

  const limpiarArrastre = useCallback(() => {
    setActiveId(null);
    setColumnaDestacadaId(null);
    origenColumnaRef.current = null;
  }, []);

  const restaurarTarjetas = useCallback(() => {
    const snapshot = snapshotTarjetasRef.current;
    if (snapshot) {
      tarjetasRef.current = snapshot;
      setTarjetas(snapshot);
    }
  }, [setTarjetas]);

  const handleDragCancel = useCallback(
    (_event: DragCancelEvent) => {
      restaurarTarjetas();
      limpiarArrastre();
    },
    [limpiarArrastre, restaurarTarjetas]
  );

  const handleDragEnd = useCallback(
    async (event: DragEndEvent) => {
      const activeStr = String(event.active.id);
      const overStr = event.over ? String(event.over.id) : null;
      const snapshotTarjetas = snapshotTarjetasRef.current || tarjetasRef.current;
      const snapshotColumnas = snapshotColumnasRef.current || columnasRef.current;
      limpiarArrastre();

      if (!overStr) {
        restaurarTarjetas();
        return;
      }

      // 1. Reordenar columnas
      const activeCol = colIdDe(activeStr);
      if (activeCol) {
        const overCol = resolverColumna(overStr);
        if (!overCol || overCol === activeCol) return;
        const actuales = columnasRef.current;
        const from = actuales.findIndex((c) => c.id === activeCol);
        const to = actuales.findIndex((c) => c.id === overCol);
        if (from === -1 || to === -1 || from === to) return;
        const orden = arrayMove(
          actuales.map((c) => c.id),
          from,
          to
        );
        await onReordenarColumnas(orden, snapshotColumnas);
        return;
      }

      // 2. Hito macro soltado en una columna => crea tarjeta vinculada
      const hitoId = macroIdDe(activeStr);
      if (hitoId) {
        const targetCol = resolverColumna(overStr);
        if (targetCol) await onCrearDesdeHito(hitoId, targetCol);
        return;
      }

      // 3. Tarjetas
      const cardId = cardIdDe(activeStr);
      if (!cardId) return;
      const targetCol = resolverColumna(overStr);
      const origen = snapshotTarjetas.find((t) => t.id === cardId);
      if (!targetCol || !origen) {
        restaurarTarjetas();
        return;
      }

      const actual = tarjetasRef.current;
      const listaDestino = (listasPorColumna(columnasRef.current, actual).get(targetCol) || []);
      const posActiva = listaDestino.findIndex((t) => t.id === cardId);
      const overCardId = cardIdDe(overStr);

      let indiceFinal: number;
      if (origen.columnaId === targetCol) {
        if (overCardId) {
          if (overCardId === cardId) {
            restaurarTarjetas();
            return;
          }
          indiceFinal = listaDestino.findIndex((t) => t.id === overCardId);
          if (indiceFinal === -1) {
            restaurarTarjetas();
            return;
          }
        } else {
          indiceFinal = Math.max(0, listaDestino.length - 1);
        }
      } else if (posActiva !== -1) {
        indiceFinal = posActiva;
      } else if (overCardId && overCardId !== cardId) {
        const j = listaDestino.findIndex((t) => t.id === overCardId);
        indiceFinal = j === -1 ? listaDestino.length : j;
      } else {
        indiceFinal = listaDestino.length;
      }

      const indiceOriginal = (() => {
        const enOrigen = snapshotTarjetas
          .filter((t) => !t.archivada && t.columnaId === origen.columnaId)
          .sort((a, b) => a.orden - b.orden || Number(a.id) - Number(b.id));
        return enOrigen.findIndex((t) => t.id === cardId);
      })();

      if (
        origen.columnaId === targetCol &&
        indiceFinal === indiceOriginal
      ) {
        restaurarTarjetas();
        return;
      }

      const final = moverTarjetaAIndice(
        columnasRef.current,
        snapshotTarjetas,
        cardId,
        targetCol,
        indiceFinal
      );
      tarjetasRef.current = final;
      setTarjetas(final);
      await onMoverTarjeta(cardId, targetCol, indiceFinal, snapshotTarjetas);
    },
    [
      limpiarArrastre,
      onCrearDesdeHito,
      onMoverTarjeta,
      onReordenarColumnas,
      resolverColumna,
      restaurarTarjetas,
      setTarjetas,
    ]
  );

  return {
    sensors,
    collisionDetection: closestCorners,
    activeId,
    tipoActivo,
    columnaDestacadaId,
    handleDragStart,
    handleDragOver,
    handleDragEnd,
    handleDragCancel,
  };
}
