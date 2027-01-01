"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { DndContext, DragOverlay } from "@dnd-kit/core";
import type { Hito } from "@/lib/proyectos-db";
import type {
  ColumnaTablero,
  EtiquetaProyecto,
  ProyectoResumenTablero,
  TableroColaborador as TableroInfo,
  TarjetaAdjunto,
  TarjetaComentario,
  TarjetaTablero,
  UsuarioMini,
} from "@/lib/tablero-tipos";
import {
  MAX_ADJUNTOS_TARJETA,
  MAX_COMENTARIOS_TARJETA,
  MAX_ETIQUETAS_POR_TARJETA,
  MAX_ITEMS_CHECKLIST,
} from "@/lib/tablero-tipos";
import {
  coincideVencimiento,
  esColumnaHecha,
  estaVencida,
  fechaCortaTablero,
  inferirTipoAdjunto,
  normalizarTexto,
  type FiltroVencimiento,
} from "@/lib/tablero-utils";
import type { EdicionColumna } from "./ColumnaKanban";
import { EtiquetaChip } from "./EtiquetaChip";
import { TableroKanban } from "./TableroKanban";
import { TarjetaDetalle, type CambiosTarjetaDetalle } from "./TarjetaDetalle";
import { ToolbarTablero } from "./ToolbarTablero";
import { VistaLista } from "./VistaLista";
import { listasPorColumna, moverTarjetaAIndice, useTableroDnD } from "./useTableroDnD";

interface RespuestaApi {
  ok?: boolean;
  error?: string;
  configured?: boolean;
  tablero?: TableroInfo | null;
  columnas?: ColumnaTablero[];
  tarjetas?: TarjetaTablero[];
  etiquetas?: EtiquetaProyecto[];
  hitosMacro?: Hito[];
  tarjeta?: TarjetaTablero;
  etiqueta?: EtiquetaProyecto;
  columna?: ColumnaTablero;
}

async function pedir(
  url: string,
  init?: RequestInit
): Promise<{ ok: boolean; status: number; data: RespuestaApi | null; error: string }> {
  try {
    const res = await fetch(url, {
      ...init,
      cache: "no-store",
      headers: { "Content-Type": "application/json", ...(init?.headers || {}) },
    });
    const data = (await res.json().catch(() => null)) as RespuestaApi | null;
    if (res.ok) return { ok: true, status: res.status, data, error: "" };
    return {
      ok: false,
      status: res.status,
      data,
      error: data?.error || `No se pudo completar la acción (${res.status}).`,
    };
  } catch {
    return { ok: false, status: 0, data: null, error: "Error de conexión. Intenta de nuevo." };
  }
}

interface TableroColaboradorProps {
  proyectos: ProyectoResumenTablero[];
  usuario: UsuarioMini | null;
  usuarios: UsuarioMini[];
  onToast: (msg: string) => void;
  /** Informa el fondo del tablero activo para pintarlo en toda la página. */
  onFondoVista?: (fondo: string | null) => void;
}

interface NuevaTarjetaInput {
  columnaId: string;
  titulo: string;
  descripcion?: string;
  hitoMacroId?: string;
}

const VENCIMIENTOS_VACIOS: Record<FiltroVencimiento, number> = {
  hoy: 0,
  semana: 0,
  vencidas: 0,
  sin_fecha: 0,
};

const ESTADO_PROYECTO_LABEL: Record<string, string> = {
  en_progreso: "En progreso",
  en_revision: "En revisión",
  pausado: "Pausado",
  entregado: "Entregado",
};

export function TableroColaborador({
  proyectos,
  usuario,
  usuarios,
  onToast,
  onFondoVista,
}: TableroColaboradorProps) {
  const claveProyecto = `indexxel-tablero-proyecto:${usuario?.id || "anon"}`;

  const [proyectoId, setProyectoId] = useState<string>(() => {
    if (typeof window !== "undefined") {
      try {
        const guardado = window.localStorage.getItem(claveProyecto);
        if (guardado && proyectos.some((p) => p.id === guardado)) return guardado;
      } catch {
        // localStorage bloqueado
      }
    }
    return proyectos[0]?.id || "";
  });

  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState("");
  const [tablero, setTablero] = useState<TableroInfo | null>(null);
  const [columnas, setColumnas] = useState<ColumnaTablero[]>([]);
  const [tarjetas, setTarjetas] = useState<TarjetaTablero[]>([]);
  const [etiquetas, setEtiquetas] = useState<EtiquetaProyecto[]>([]);
  const [hitosMacro, setHitosMacro] = useState<Hito[]>([]);

  const [busqueda, setBusqueda] = useState("");
  const [etiquetasSeleccionadas, setEtiquetasSeleccionadas] = useState<string[]>([]);
  const [filtroVencimiento, setFiltroVencimiento] = useState<FiltroVencimiento | null>(null);
  const [soloMias, setSoloMias] = useState(false);
  const [vista, setVista] = useState<"tablero" | "lista">("tablero");
  const [tarjetaAbiertaId, setTarjetaAbiertaId] = useState<string | null>(null);
  const [columnaEnfocadaId, setColumnaEnfocadaId] = useState<string | null>(null);
  const [composerSignal, setComposerSignal] = useState<{
    columnaId: string;
    nonce: number;
  } | null>(null);
  const [anuncio, setAnuncio] = useState("");

  const busquedaRef = useRef<HTMLInputElement>(null);
  const tarjetasRef = useRef(tarjetas);
  const columnasRef = useRef(columnas);
  tarjetasRef.current = tarjetas;
  columnasRef.current = columnas;

  const anunciar = useCallback((texto: string) => {
    setAnuncio((prev) => (prev === texto ? `${texto}\u00a0` : texto));
  }, []);

  // Si el proyecto seleccionado deja de existir (eliminado o desasignado),
  // vuelve al primero disponible.
  useEffect(() => {
    if (!proyectos.length) return;
    if (!proyectos.some((p) => p.id === proyectoId)) {
      setProyectoId(proyectos[0].id);
    }
  }, [proyectos, proyectoId]);

  const cambiarProyecto = (id: string) => {
    if (id === proyectoId) return;
    try {
      window.localStorage.setItem(claveProyecto, id);
    } catch {
      // sin persistencia local
    }
    setProyectoId(id);
  };

  const cargar = useCallback(
    async (pid: string) => {
      setCargando(true);
      setErrorCarga("");
      try {
        const res = await fetch(`/api/panel/tablero?proyectoId=${encodeURIComponent(pid)}`, {
          cache: "no-store",
        });
        const data = (await res.json().catch(() => null)) as RespuestaApi | null;
        if (!res.ok || !data) {
          setErrorCarga(
            data?.error ||
              (res.status === 401
                ? "Tu sesión expiró. Vuelve a iniciar sesión."
                : "No se pudo cargar tu tablero.")
          );
          return;
        }
        if (data.configured === false) {
          setErrorCarga("La base de datos no está configurada.");
          return;
        }
        setTablero(data.tablero || null);
        setColumnas(data.columnas || []);
        setTarjetas(data.tarjetas || []);
        setEtiquetas(data.etiquetas || []);
        setHitosMacro(data.hitosMacro || []);
      } catch {
        setErrorCarga("Error de conexión al cargar tu tablero.");
      } finally {
        setCargando(false);
      }
    },
    []
  );

  useEffect(() => {
    setTarjetaAbiertaId(null);
    setBusqueda("");
    setEtiquetasSeleccionadas([]);
    setFiltroVencimiento(null);
    setSoloMias(false);
    setColumnaEnfocadaId(null);
    setComposerSignal(null);
    if (!proyectoId) {
      setCargando(false);
      return;
    }
    void cargar(proyectoId);
  }, [proyectoId, cargar]);

  // El fondo del tablero activo se pinta en toda la página (body/main).
  useEffect(() => {
    onFondoVista?.(tablero?.fondo ?? null);
  }, [tablero?.fondo, onFondoVista]);
  useEffect(
    () => () => {
      onFondoVista?.(null);
    },
    [onFondoVista]
  );

  const proyectoActual = proyectos.find((p) => p.id === proyectoId);

  const columnasOrdenadas = useMemo(
    () =>
      [...columnas].sort((a, b) => a.orden - b.orden || Number(a.id) - Number(b.id)),
    [columnas]
  );

  const etiquetasPorId = useMemo(
    () => new Map(etiquetas.map((e) => [e.id, e])),
    [etiquetas]
  );
  const hitosPorId = useMemo(() => new Map(hitosMacro.map((h) => [h.id, h])), [hitosMacro]);

  const tarjetasActivas = useMemo(() => tarjetas.filter((t) => !t.archivada), [tarjetas]);

  const hayFiltros =
    !!busqueda.trim() ||
    etiquetasSeleccionadas.length > 0 ||
    filtroVencimiento !== null ||
    soloMias;

  const tarjetasFiltradas = useMemo(() => {
    const q = normalizarTexto(busqueda.trim());
    return tarjetasActivas.filter((t) => {
      if (soloMias && t.asignadoA !== usuario?.id) return false;
      if (
        etiquetasSeleccionadas.length > 0 &&
        !etiquetasSeleccionadas.every((id) => t.etiquetas.includes(id))
      ) {
        return false;
      }
      if (filtroVencimiento && !coincideVencimiento(t.fechaVence, filtroVencimiento)) {
        return false;
      }
      if (q) {
        const hito = t.hitoMacroId ? hitosPorId.get(t.hitoMacroId) : undefined;
        const texto = normalizarTexto(
          [
            t.titulo,
            t.descripcion,
            proyectoActual?.nombre || "",
            proyectoActual?.cliente || "",
            hito?.titulo || "",
          ].join(" ")
        );
        if (!texto.includes(q)) return false;
      }
      return true;
    });
  }, [
    tarjetasActivas,
    busqueda,
    soloMias,
    usuario?.id,
    etiquetasSeleccionadas,
    filtroVencimiento,
    hitosPorId,
    proyectoActual?.nombre,
    proyectoActual?.cliente,
  ]);

  const tarjetasPorColumna = useMemo(
    () => listasPorColumna(columnasOrdenadas, tarjetasFiltradas),
    [columnasOrdenadas, tarjetasFiltradas]
  );

  const conteoPorColumna = useMemo(() => {
    const conteo: Record<string, number> = {};
    for (const c of columnasOrdenadas) conteo[c.id] = 0;
    for (const t of tarjetasActivas) {
      if (conteo[t.columnaId] !== undefined) conteo[t.columnaId] += 1;
    }
    return conteo;
  }, [columnasOrdenadas, tarjetasActivas]);

  const conteoPorEtiqueta = useMemo(() => {
    const conteo: Record<string, number> = {};
    for (const t of tarjetasActivas) {
      for (const id of t.etiquetas) conteo[id] = (conteo[id] || 0) + 1;
    }
    return conteo;
  }, [tarjetasActivas]);

  const conteoVencimiento = useMemo(() => {
    const conteo = { ...VENCIMIENTOS_VACIOS };
    for (const t of tarjetasActivas) {
      if (coincideVencimiento(t.fechaVence, "hoy")) conteo.hoy += 1;
      if (coincideVencimiento(t.fechaVence, "semana")) conteo.semana += 1;
      if (coincideVencimiento(t.fechaVence, "vencidas")) conteo.vencidas += 1;
      if (coincideVencimiento(t.fechaVence, "sin_fecha")) conteo.sin_fecha += 1;
    }
    return conteo;
  }, [tarjetasActivas]);

  const totalVencidas = useMemo(
    () => tarjetasActivas.filter((t) => !t.fechaCompletada && estaVencida(t.fechaVence)).length,
    [tarjetasActivas]
  );

  const limpiarFiltros = useCallback(() => {
    setBusqueda("");
    setEtiquetasSeleccionadas([]);
    setFiltroVencimiento(null);
    setSoloMias(false);
  }, []);

  const abrirComposer = useCallback(() => {
    const colId =
      columnaEnfocadaId && columnasOrdenadas.some((c) => c.id === columnaEnfocadaId)
        ? columnaEnfocadaId
        : columnasOrdenadas[0]?.id;
    if (!colId) {
      onToast("Primero crea una columna en tu tablero.");
      return;
    }
    if (vista !== "tablero") setVista("tablero");
    setComposerSignal({ columnaId: colId, nonce: Date.now() });
  }, [columnaEnfocadaId, columnasOrdenadas, vista, onToast]);

  // ── Mutaciones optimistas ────────────────────────────────────────────────

  const crearTarjeta = useCallback(
    async (data: NuevaTarjetaInput): Promise<boolean> => {
      if (!proyectoId) return false;
      const titulo = data.titulo.replace(/\s+/g, " ").trim().slice(0, 200);
      if (!titulo) {
        onToast("El título de la tarjeta es obligatorio.");
        return false;
      }
      const columna = columnasRef.current.find((c) => c.id === data.columnaId);
      if (!columna) {
        onToast("Elige una columna para la tarjeta.");
        return false;
      }
      const tempId = `tmp-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
      const ahora = new Date().toISOString();
      const orden = tarjetasRef.current.filter(
        (t) => t.columnaId === data.columnaId && !t.archivada
      ).length;
      const optimista: TarjetaTablero = {
        id: tempId,
        columnaId: data.columnaId,
        proyectoId,
        hitoMacroId: data.hitoMacroId,
        titulo,
        descripcion: data.descripcion || "",
        orden,
        etiquetas: [],
        checklist: [],
        adjuntos: [],
        comentarios: [],
        actividad: [],
        asignadoA: usuario?.id,
        creadoEn: ahora,
        actualizadoEn: ahora,
        archivada: false,
        fechaCompletada: esColumnaHecha(columna.titulo) ? ahora : undefined,
      };
      setTarjetas((prev) => [...prev, optimista]);

      const res = await pedir("/api/panel/tablero/tarjetas", {
        method: "POST",
        body: JSON.stringify({
          proyectoId,
          columnaId: data.columnaId,
          titulo,
          descripcion: data.descripcion || "",
          hitoMacroId: data.hitoMacroId,
        }),
      });
      if (!res.ok || !res.data?.tarjeta) {
        setTarjetas((prev) => prev.filter((t) => t.id !== tempId));
        onToast(res.error || "No se pudo crear la tarjeta.");
        return false;
      }
      const creada = res.data.tarjeta;
      setTarjetas((prev) => prev.map((t) => (t.id === tempId ? creada : t)));
      anunciar(`Tarjeta creada en ${columna.titulo}: ${creada.titulo}.`);
      return true;
    },
    [proyectoId, usuario?.id, onToast, anunciar]
  );

  const moverTarjeta = useCallback(
    async (
      tarjetaId: string,
      columnaId: string,
      indice: number,
      snapshot: TarjetaTablero[]
    ): Promise<boolean> => {
      if (!proyectoId) return false;
      const destino = columnasRef.current.find((c) => c.id === columnaId);
      if (!destino) return false;
      const hecha = esColumnaHecha(destino.titulo);
      const movidas = moverTarjetaAIndice(
        columnasRef.current,
        snapshot,
        tarjetaId,
        columnaId,
        indice
      ).map((t) => {
        if (t.id !== tarjetaId) return t;
        const fechaCompletada = hecha ? t.fechaCompletada || new Date().toISOString() : undefined;
        return { ...t, fechaCompletada };
      });
      tarjetasRef.current = movidas;
      setTarjetas(movidas);

      const res = await pedir("/api/panel/tablero/tarjetas", {
        method: "PATCH",
        body: JSON.stringify({ proyectoId, accion: "mover", id: tarjetaId, columnaId, indice }),
      });
      if (!res.ok) {
        setTarjetas(snapshot);
        onToast(res.error || "No se pudo mover la tarjeta.");
        return false;
      }
      const actualizada = res.data?.tarjeta;
      if (actualizada) {
        setTarjetas((prev) =>
          prev.map((t) => (t.id === actualizada.id ? actualizada : t))
        );
      }
      anunciar(`Tarjeta movida a ${destino.titulo}.`);
      return true;
    },
    [proyectoId, onToast, anunciar]
  );

  const reordenarColumnas = useCallback(
    async (ordenIds: string[], snapshot: ColumnaTablero[]): Promise<boolean> => {
      if (!proyectoId) return false;
      const mapa = new Map(snapshot.map((c) => [c.id, c]));
      const optimistas = ordenIds
        .map((id, i) => {
          const c = mapa.get(id);
          return c ? { ...c, orden: i } : null;
        })
        .filter((c): c is ColumnaTablero => c !== null);
      setColumnas(optimistas);
      const res = await pedir("/api/panel/tablero/columnas", {
        method: "PATCH",
        body: JSON.stringify({ proyectoId, accion: "reordenar", ordenIds }),
      });
      if (!res.ok) {
        setColumnas(snapshot);
        onToast(res.error || "No se pudo reordenar las columnas.");
        return false;
      }
      anunciar("Columnas reordenadas.");
      return true;
    },
    [proyectoId, onToast, anunciar]
  );

  const crearDesdeHito = useCallback(
    async (hitoMacroId: string, columnaId: string): Promise<boolean> => {
      const hito = hitosMacro.find((h) => h.id === hitoMacroId);
      if (!hito) {
        onToast("Hito macro no encontrado.");
        return false;
      }
      const ok = await crearTarjeta({
        columnaId,
        titulo: hito.titulo,
        descripcion: hito.descripcion || "",
        hitoMacroId: hito.id,
      });
      if (ok) onToast("Tarjeta vinculada al hito creada");
      return ok;
    },
    [hitosMacro, crearTarjeta, onToast]
  );

  const cambiarFondo = useCallback(
    async (nuevoFondo: string | null) => {
      if (!proyectoId || !tablero) return;
      const anterior = tablero;
      setTablero((prev) =>
        prev ? { ...prev, fondo: nuevoFondo || undefined } : prev
      );
      const res = await pedir("/api/panel/tablero", {
        method: "PATCH",
        body: JSON.stringify({ proyectoId, fondo: nuevoFondo }),
      });
      if (!res.ok) {
        setTablero(anterior);
        onToast(res.error || "No se pudo cambiar el fondo del tablero.");
        return;
      }
      if (res.data?.tablero) {
        setTablero(res.data.tablero);
      }
      onToast(nuevoFondo ? "Fondo del tablero actualizado" : "Fondo del tablero quitado");
    },
    [proyectoId, tablero, onToast]
  );

  const dnd = useTableroDnD({
    columnas: columnasOrdenadas,
    tarjetas,
    setTarjetas,
    onMoverTarjeta: moverTarjeta,
    onReordenarColumnas: reordenarColumnas,
    onCrearDesdeHito: crearDesdeHito,
  });

  const crearColumna = useCallback(
    async (titulo: string): Promise<boolean> => {
      if (!proyectoId) return false;
      const limpio = titulo.replace(/\s+/g, " ").trim().slice(0, 80);
      if (!limpio) return false;
      const res = await pedir("/api/panel/tablero/columnas", {
        method: "POST",
        body: JSON.stringify({ proyectoId, titulo: limpio }),
      });
      if (!res.ok || !res.data?.columna) {
        onToast(res.error || "No se pudo crear la columna.");
        return false;
      }
      const columna = res.data.columna;
      setColumnas((prev) =>
        prev.some((c) => c.id === columna.id) ? prev : [...prev, columna]
      );
      onToast("Columna agregada");
      anunciar(`Columna creada: ${columna.titulo}.`);
      return true;
    },
    [proyectoId, onToast, anunciar]
  );

  const editarColumna = useCallback(
    async (id: string, data: EdicionColumna): Promise<boolean> => {
      if (!proyectoId) return false;
      const anteriores = columnasRef.current;
      setColumnas((prev) =>
        prev.map((c) =>
          c.id === id
            ? {
                ...c,
                titulo: data.titulo ?? c.titulo,
                color: data.color === null ? undefined : data.color ?? c.color,
                wipLimit:
                  data.wipLimit === null ? undefined : data.wipLimit ?? c.wipLimit,
              }
            : c
        )
      );
      const res = await pedir("/api/panel/tablero/columnas", {
        method: "PATCH",
        body: JSON.stringify({ proyectoId, id, ...data }),
      });
      if (!res.ok || !res.data?.columna) {
        setColumnas(anteriores);
        onToast(res.error || "No se pudo actualizar la columna.");
        return false;
      }
      const columna = res.data.columna;
      setColumnas((prev) => prev.map((c) => (c.id === columna.id ? columna : c)));
      onToast("Columna actualizada");
      return true;
    },
    [proyectoId, onToast]
  );

  const eliminarColumna = useCallback(
    async (id: string): Promise<void> => {
      if (!proyectoId) return;
      const anterioresColumnas = columnasRef.current;
      const anterioresTarjetas = tarjetasRef.current;
      setColumnas((prev) => prev.filter((c) => c.id !== id));
      setTarjetas((prev) => prev.filter((t) => t.columnaId !== id));
      const res = await pedir(
        `/api/panel/tablero/columnas?proyectoId=${encodeURIComponent(
          proyectoId
        )}&id=${encodeURIComponent(id)}`,
        { method: "DELETE" }
      );
      if (!res.ok) {
        setColumnas(anterioresColumnas);
        setTarjetas(anterioresTarjetas);
        onToast(res.error || "No se pudo eliminar la columna.");
        return;
      }
      onToast("Columna eliminada");
      anunciar("Columna eliminada.");
    },
    [proyectoId, onToast, anunciar]
  );

  const actualizarTarjeta = useCallback(
    async (cambios: CambiosTarjetaDetalle): Promise<boolean> => {
      if (!proyectoId || !tarjetaAbiertaId) return false;
      const anteriores = tarjetasRef.current;
      const actual = anteriores.find((t) => t.id === tarjetaAbiertaId);
      if (!actual) return false;

      if (cambios.archivada === true) {
        setTarjetas((prev) => prev.filter((t) => t.id !== actual.id));
        setTarjetaAbiertaId(null);
        const res = await pedir("/api/panel/tablero/tarjetas", {
          method: "PATCH",
          body: JSON.stringify({
            proyectoId,
            accion: "actualizar",
            id: actual.id,
            archivada: true,
          }),
        });
        if (!res.ok) {
          setTarjetas(anteriores);
          onToast(res.error || "No se pudo archivar la tarjeta.");
          return false;
        }
        onToast("Tarjeta archivada");
        anunciar(`Tarjeta archivada: ${actual.titulo}.`);
        return true;
      }

      if (cambios.checklist && cambios.checklist.length > MAX_ITEMS_CHECKLIST) {
        onToast(`La checklist admite hasta ${MAX_ITEMS_CHECKLIST} ítems.`);
        return false;
      }

      const parche: Partial<TarjetaTablero> = {};
      if (cambios.titulo !== undefined) parche.titulo = cambios.titulo;
      if (cambios.descripcion !== undefined) parche.descripcion = cambios.descripcion;
      if (cambios.portada !== undefined) parche.portada = cambios.portada ?? undefined;
      if (cambios.hitoMacroId !== undefined) {
        parche.hitoMacroId = cambios.hitoMacroId ?? undefined;
      }
      if (cambios.fechaInicio !== undefined) {
        parche.fechaInicio = cambios.fechaInicio ?? undefined;
      }
      if (cambios.fechaVence !== undefined) {
        parche.fechaVence = cambios.fechaVence ?? undefined;
      }
      if (cambios.etiquetas !== undefined) parche.etiquetas = cambios.etiquetas;
      if (cambios.checklist !== undefined) parche.checklist = cambios.checklist;

      setTarjetas((prev) => prev.map((t) => (t.id === actual.id ? { ...t, ...parche } : t)));

      const res = await pedir("/api/panel/tablero/tarjetas", {
        method: "PATCH",
        body: JSON.stringify({ proyectoId, accion: "actualizar", id: actual.id, ...cambios }),
      });
      if (!res.ok || !res.data?.tarjeta) {
        setTarjetas(anteriores);
        onToast(res.error || "No se pudo actualizar la tarjeta.");
        return false;
      }
      const actualizada = res.data.tarjeta;
      setTarjetas((prev) => prev.map((t) => (t.id === actualizada.id ? actualizada : t)));
      return true;
    },
    [proyectoId, tarjetaAbiertaId, onToast, anunciar]
  );

  const eliminarTarjeta = useCallback(async (): Promise<boolean> => {
    if (!proyectoId || !tarjetaAbiertaId) return false;
    const id = tarjetaAbiertaId;
    const anteriores = tarjetasRef.current;
    setTarjetas((prev) => prev.filter((t) => t.id !== id));
    setTarjetaAbiertaId(null);
    const res = await pedir(
      `/api/panel/tablero/tarjetas?proyectoId=${encodeURIComponent(
        proyectoId
      )}&id=${encodeURIComponent(id)}`,
      { method: "DELETE" }
    );
    if (!res.ok) {
      setTarjetas(anteriores);
      onToast(res.error || "No se pudo eliminar la tarjeta.");
      return false;
    }
    onToast("Tarjeta eliminada");
    anunciar("Tarjeta eliminada.");
    return true;
  }, [proyectoId, tarjetaAbiertaId, onToast, anunciar]);

  const moverTarjetaDetalle = useCallback(
    async (columnaId: string): Promise<boolean> => {
      if (!tarjetaAbiertaId) return false;
      const snapshot = tarjetasRef.current;
      const indice = snapshot.filter(
        (t) => t.columnaId === columnaId && !t.archivada && t.id !== tarjetaAbiertaId
      ).length;
      return moverTarjeta(tarjetaAbiertaId, columnaId, indice, snapshot);
    },
    [tarjetaAbiertaId, moverTarjeta]
  );

  const crearEtiqueta = useCallback(
    async (nombre: string, color: string): Promise<EtiquetaProyecto | null> => {
      if (!proyectoId) return null;
      const res = await pedir("/api/panel/tablero/etiquetas", {
        method: "POST",
        body: JSON.stringify({ proyectoId, nombre, color }),
      });
      if (!res.ok || !res.data?.etiqueta) {
        onToast(res.error || "No se pudo crear la etiqueta.");
        return null;
      }
      const etiqueta = res.data.etiqueta;
      setEtiquetas((prev) => [...prev, etiqueta]);
      return etiqueta;
    },
    [proyectoId, onToast]
  );

  const mutarTarjetaAbierta = useCallback(
    async (
      optimista: (t: TarjetaTablero) => TarjetaTablero,
      peticion: () => Promise<{ ok: boolean; data: RespuestaApi | null; error: string }>,
      mensajeError: string
    ): Promise<boolean> => {
      const id = tarjetaAbiertaId;
      if (!id) return false;
      const anteriores = tarjetasRef.current;
      setTarjetas((prev) => prev.map((t) => (t.id === id ? optimista(t) : t)));
      const res = await peticion();
      if (!res.ok) {
        setTarjetas(anteriores);
        onToast(res.error || mensajeError);
        return false;
      }
      const actualizada = res.data?.tarjeta;
      if (actualizada) {
        setTarjetas((prev) => prev.map((t) => (t.id === actualizada.id ? actualizada : t)));
      }
      return true;
    },
    [tarjetaAbiertaId, onToast]
  );

  const agregarAdjunto = useCallback(
    async (data: { url: string; nombre: string }): Promise<boolean> => {
      if (!proyectoId || !tarjetaAbiertaId) return false;
      const temp: TarjetaAdjunto = {
        id: `tmp-${Date.now().toString(36)}`,
        tipo: inferirTipoAdjunto(data.url),
        nombre: data.nombre || "Enlace",
        url: data.url,
        subidoPor: usuario?.id || "",
        subidoEn: new Date().toISOString(),
      };
      return mutarTarjetaAbierta(
        (t) =>
          t.adjuntos.length >= MAX_ADJUNTOS_TARJETA
            ? t
            : { ...t, adjuntos: [...t.adjuntos, temp] },
        () =>
          pedir("/api/panel/tablero/adjuntos", {
            method: "POST",
            body: JSON.stringify({
              proyectoId,
              tarjetaId: tarjetaAbiertaId,
              url: data.url,
              nombre: data.nombre,
            }),
          }),
        "No se pudo agregar el adjunto."
      );
    },
    [proyectoId, tarjetaAbiertaId, usuario?.id, mutarTarjetaAbierta]
  );

  const quitarAdjunto = useCallback(
    async (adjuntoId: string): Promise<boolean> => {
      if (!proyectoId || !tarjetaAbiertaId) return false;
      return mutarTarjetaAbierta(
        (t) => ({ ...t, adjuntos: t.adjuntos.filter((a) => a.id !== adjuntoId) }),
        () =>
          pedir(
            `/api/panel/tablero/adjuntos?proyectoId=${encodeURIComponent(
              proyectoId
            )}&tarjetaId=${encodeURIComponent(tarjetaAbiertaId)}&adjuntoId=${encodeURIComponent(
              adjuntoId
            )}`,
            { method: "DELETE" }
          ),
        "No se pudo quitar el adjunto."
      );
    },
    [proyectoId, tarjetaAbiertaId, mutarTarjetaAbierta]
  );

  const agregarComentario = useCallback(
    async (texto: string): Promise<boolean> => {
      if (!proyectoId || !tarjetaAbiertaId) return false;
      const temp: TarjetaComentario = {
        id: `tmp-${Date.now().toString(36)}`,
        autorId: usuario?.id || "",
        autorNombre: usuario?.nombre || "Colaborador",
        texto,
        creadoEn: new Date().toISOString(),
        reacciones: [],
      };
      return mutarTarjetaAbierta(
        (t) =>
          t.comentarios.length >= MAX_COMENTARIOS_TARJETA
            ? t
            : { ...t, comentarios: [...t.comentarios, temp] },
        () =>
          pedir("/api/panel/tablero/comentarios", {
            method: "POST",
            body: JSON.stringify({ proyectoId, tarjetaId: tarjetaAbiertaId, texto }),
          }),
        "No se pudo publicar el comentario."
      );
    },
    [proyectoId, tarjetaAbiertaId, usuario?.id, usuario?.nombre, mutarTarjetaAbierta]
  );

  const editarComentario = useCallback(
    async (comentarioId: string, texto: string): Promise<boolean> => {
      if (!proyectoId || !tarjetaAbiertaId) return false;
      return mutarTarjetaAbierta(
        (t) => ({
          ...t,
          comentarios: t.comentarios.map((c) =>
            c.id === comentarioId
              ? { ...c, texto, editadoEn: new Date().toISOString() }
              : c
          ),
        }),
        () =>
          pedir("/api/panel/tablero/comentarios", {
            method: "PATCH",
            body: JSON.stringify({
              proyectoId,
              tarjetaId: tarjetaAbiertaId,
              comentarioId,
              accion: "editar",
              texto,
            }),
          }),
        "No se pudo editar el comentario."
      );
    },
    [proyectoId, tarjetaAbiertaId, mutarTarjetaAbierta]
  );

  const eliminarComentario = useCallback(
    async (comentarioId: string): Promise<boolean> => {
      if (!proyectoId || !tarjetaAbiertaId) return false;
      return mutarTarjetaAbierta(
        (t) => ({ ...t, comentarios: t.comentarios.filter((c) => c.id !== comentarioId) }),
        () =>
          pedir(
            `/api/panel/tablero/comentarios?proyectoId=${encodeURIComponent(
              proyectoId
            )}&tarjetaId=${encodeURIComponent(
              tarjetaAbiertaId
            )}&comentarioId=${encodeURIComponent(comentarioId)}`,
            { method: "DELETE" }
          ),
        "No se pudo eliminar el comentario."
      );
    },
    [proyectoId, tarjetaAbiertaId, mutarTarjetaAbierta]
  );

  const reaccionarComentario = useCallback(
    async (comentarioId: string): Promise<boolean> => {
      if (!proyectoId || !tarjetaAbiertaId) return false;
      const uid = usuario?.id || "";
      return mutarTarjetaAbierta(
        (t) => ({
          ...t,
          comentarios: t.comentarios.map((c) =>
            c.id === comentarioId
              ? {
                  ...c,
                  reacciones: c.reacciones.includes(uid)
                    ? c.reacciones.filter((r) => r !== uid)
                    : [...c.reacciones, uid],
                }
              : c
          ),
        }),
        () =>
          pedir("/api/panel/tablero/comentarios", {
            method: "PATCH",
            body: JSON.stringify({
              proyectoId,
              tarjetaId: tarjetaAbiertaId,
              comentarioId,
              accion: "reaccion",
            }),
          }),
        "No se pudo registrar la reacción."
      );
    },
    [proyectoId, tarjetaAbiertaId, usuario?.id, mutarTarjetaAbierta]
  );

  // ── Atajos de teclado globales del tablero (S11) ─────────────────────────
  const modalAbierta = !!tarjetaAbiertaId;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (modalAbierta) return; // el modal gestiona sus propios atajos
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || target?.isContentEditable) {
        return;
      }

      const cardEl = target?.closest?.("[data-tarjeta-id]") as HTMLElement | null;
      if (cardEl && ["ArrowRight", "ArrowLeft", "ArrowDown", "ArrowUp"].includes(e.key)) {
        const todas = Array.from(document.querySelectorAll<HTMLElement>("[data-tarjeta-id]"));
        const idx = todas.indexOf(cardEl);
        if (idx !== -1) {
          e.preventDefault();
          const delta = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : -1;
          const destino = todas[Math.min(todas.length - 1, Math.max(0, idx + delta))];
          destino?.focus();
        }
        return;
      }

      if (e.key === "f") {
        e.preventDefault();
        busquedaRef.current?.focus();
        busquedaRef.current?.select();
      } else if (e.key === "n") {
        e.preventDefault();
        abrirComposer();
      } else if (e.key === "Escape" && hayFiltros) {
        e.preventDefault();
        limpiarFiltros();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [modalAbierta, hayFiltros, limpiarFiltros, abrirComposer]);

  if (!proyectos.length) {
    return (
      <div className="rounded-2xl border border-dashed border-borde px-4 py-12 text-center">
        <p className="text-sm text-tinta-suave">
          Aún no tienes proyectos asignados. Cuando Wilson te asigne a un proyecto
          (pestaña «Proyecto» → «Equipo del proyecto»), aquí tendrás tu tablero
          personal con columnas listas para organizar el trabajo.
        </p>
      </div>
    );
  }

  const tarjetaAbierta = tarjetaAbiertaId
    ? tarjetas.find((t) => t.id === tarjetaAbiertaId) || null
    : null;
  const columnaAbierta = tarjetaAbierta
    ? columnasOrdenadas.find((c) => c.id === tarjetaAbierta.columnaId)
    : undefined;

  // Contenido del DragOverlay
  let overlay: React.ReactNode = null;
  if (dnd.activeId) {
    if (dnd.activeId.startsWith("col-")) {
      const c = columnasOrdenadas.find((x) => `col-${x.id}` === dnd.activeId);
      if (c) {
        overlay = (
          <div className="rounded-xl border border-acento bg-superficie px-3 py-2 text-xs font-semibold text-tinta shadow-xl">
            {c.titulo}
          </div>
        );
      }
    } else if (dnd.activeId.startsWith("macro-")) {
      const h = hitosMacro.find((x) => `macro-${x.id}` === dnd.activeId);
      if (h) {
        overlay = (
          <div className="max-w-[260px] truncate rounded-xl border border-acento bg-superficie px-3 py-2 text-xs font-semibold text-tinta shadow-xl">
            🎯 {h.titulo}
          </div>
        );
      }
    } else if (dnd.activeId.startsWith("card-")) {
      const t = tarjetas.find((x) => `card-${x.id}` === dnd.activeId);
      if (t) {
        const etiquetasTarjeta = t.etiquetas
          .map((id) => etiquetasPorId.get(id))
          .filter((e): e is EtiquetaProyecto => Boolean(e));
        overlay = (
          <div className="w-[270px] rotate-2 rounded-xl border border-acento bg-superficie p-3 shadow-2xl">
            {etiquetasTarjeta.length > 0 && (
              <div className="mb-1.5 flex flex-wrap gap-1">
                {etiquetasTarjeta.slice(0, 3).map((e) => (
                  <EtiquetaChip key={e.id} nombre={e.nombre} color={e.color} pequena />
                ))}
              </div>
            )}
            <p className="text-[13px] font-medium text-tinta">{t.titulo}</p>
            {t.fechaVence ? (
              <p className="mt-1 text-[10px] text-tinta-suave">
                📅 {fechaCortaTablero(t.fechaVence)}
              </p>
            ) : null}
          </div>
        );
      }
    }
  }

  return (
    <div
      className="tablero-sin-arrastre flex min-h-0 flex-1 flex-col"
      onDragStart={(e) => e.preventDefault()}
    >
      {/* Barra compacta: proyecto, estado e información plegable.
          Todo en una línea para que el tablero suba y quepa sin scroll. */}
      <div
        className={`mb-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 ${
          tablero?.fondo
            ? "w-fit rounded-2xl bg-superficie/80 px-3 py-2 backdrop-blur-sm"
            : ""
        }`}
      >
        {proyectos.length > 1 ? (
          <label className="flex items-center gap-1.5 text-[11px] font-medium text-tinta-suave">
            Proyecto
            <select
              value={proyectoId}
              onChange={(e) => cambiarProyecto(e.target.value)}
              className="rounded-lg border border-borde bg-fondo px-2.5 py-1.5 text-xs font-semibold text-tinta focus:border-acento focus:outline-none"
            >
              {proyectos.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nombre}
                </option>
              ))}
            </select>
          </label>
        ) : (
          <p className="text-xs font-semibold text-tinta">
            📁 {proyectoActual?.nombre || proyectos[0].nombre}
          </p>
        )}

        {proyectoActual?.cliente ? (
          <span className="text-[11px] text-tinta-suave">
            · {proyectoActual.cliente}
          </span>
        ) : null}
        {proyectoActual?.estado ? (
          <span className="rounded-full bg-acento/10 px-2 py-0.5 text-[10px] font-medium text-acento">
            {ESTADO_PROYECTO_LABEL[proyectoActual.estado] || proyectoActual.estado}
          </span>
        ) : null}
        {proyectoActual?.fechaEntrega ? (
          <span className="text-[11px] text-tinta-suave">
            · Entrega {fechaCortaTablero(proyectoActual.fechaEntrega)}
          </span>
        ) : null}
        {tablero && !cargando ? (
          <span className="text-[11px] text-tinta-suave">
            · {columnas.length} columna{columnas.length === 1 ? "" : "s"} ·{" "}
            {tarjetasActivas.length} tarjeta{tarjetasActivas.length === 1 ? "" : "s"}
          </span>
        ) : null}

        <span className="ml-auto hidden text-[11px] text-tinta-suave xl:inline">
          Arrastra tarjetas y columnas · clic en una tarjeta abre su detalle
        </span>

        {proyectoActual?.descripcion || hitosMacro.length > 0 ? (
          <details className="relative ml-auto xl:ml-0">
            <summary className="cursor-pointer list-none rounded-lg border border-borde bg-superficie/80 px-2.5 py-1 text-[11px] font-medium text-acento hover:border-borde-fuerte">
              ℹ️ Info del proyecto
            </summary>
            <div className="absolute right-0 top-full z-20 mt-1 w-80 max-w-[90vw] rounded-xl border border-borde bg-superficie p-3 text-[11px] shadow-xl">
              {proyectoActual?.descripcion ? (
                <p className="whitespace-pre-line leading-relaxed text-tinta-suave">
                  {proyectoActual.descripcion}
                </p>
              ) : (
                <p className="italic text-tinta-suave">
                  Wilson aún no agregó la descripción de este proyecto.
                </p>
              )}
              {hitosMacro.length > 0 ? (
                <ul className="mt-2 list-disc space-y-1 border-t border-borde pt-2 pl-4 leading-snug text-tinta-suave">
                  {hitosMacro.map((h) => (
                    <li key={h.id}>
                      <span className="font-medium text-tinta">{h.titulo}</span>
                      {h.descripcion ? ` — ${h.descripcion}` : ""}
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          </details>
        ) : null}
      </div>

      {cargando ? (
        <div className="flex gap-3 overflow-hidden" aria-busy="true" aria-live="polite">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-64 w-[280px] shrink-0 animate-pulse rounded-2xl border border-borde bg-superficie/60"
            />
          ))}
          <span className="sr-only">Cargando tu tablero…</span>
        </div>
      ) : errorCarga ? (
        <div className="rounded-2xl border border-red-500/40 bg-red-500/5 px-4 py-6 text-center">
          <p className="text-xs text-red-700">{errorCarga}</p>
          <button
            type="button"
            onClick={() => proyectoId && void cargar(proyectoId)}
            className="mt-3 rounded-lg bg-acento px-4 py-2 text-xs font-semibold text-white hover:bg-acento-hover"
          >
            Reintentar
          </button>
        </div>
      ) : (
        <>
          <ToolbarTablero
            etiquetas={etiquetas}
            busqueda={busqueda}
            onBuscar={setBusqueda}
            busquedaRef={busquedaRef}
            etiquetasSeleccionadas={etiquetasSeleccionadas}
            onFiltrarEtiquetas={setEtiquetasSeleccionadas}
            conteoPorEtiqueta={conteoPorEtiqueta}
            filtroVencimiento={filtroVencimiento}
            onFiltrarVencimiento={setFiltroVencimiento}
            conteoVencimiento={conteoVencimiento}
            soloMias={soloMias}
            onSoloMias={setSoloMias}
            vista={vista}
            onVista={setVista}
            contadores={{
              total: tarjetasActivas.length,
              visibles: tarjetasFiltradas.length,
              vencidas: totalVencidas,
            }}
            fondo={tablero?.fondo}
            onCambiarFondo={cambiarFondo}
            onNuevaTarjeta={abrirComposer}
          />

          {hayFiltros && (
            <p className="mb-3 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-[11px] text-amber-800">
              Hay filtros activos: puedes abrir y editar tarjetas, pero para arrastrar
              limpia los filtros (Esc).
            </p>
          )}

          <DndContext
            sensors={dnd.sensors}
            collisionDetection={dnd.collisionDetection}
            onDragStart={dnd.handleDragStart}
            onDragOver={dnd.handleDragOver}
            onDragEnd={dnd.handleDragEnd}
            onDragCancel={dnd.handleDragCancel}
          >
            <div className="flex min-h-[320px] flex-1 flex-col gap-3 lg:flex-row lg:items-stretch">
              {vista === "tablero" ? (
                <TableroKanban
                  columnas={columnasOrdenadas}
                  tarjetasPorColumna={tarjetasPorColumna}
                  conteoPorColumna={conteoPorColumna}
                  hayFiltros={hayFiltros}
                  arrastrable={!hayFiltros}
                  etiquetasPorId={etiquetasPorId}
                  columnaDestacadaId={dnd.columnaDestacadaId}
                  composerSignal={composerSignal}
                  onAbrirTarjeta={setTarjetaAbiertaId}
                  onAgregarTarjeta={(columnaId, titulo) =>
                    crearTarjeta({ columnaId, titulo })
                  }
                  onEditarColumna={editarColumna}
                  onEliminarColumna={eliminarColumna}
                  onCrearColumna={crearColumna}
                  onFocoColumna={setColumnaEnfocadaId}
                />
              ) : (
                <VistaLista
                  columnas={columnasOrdenadas}
                  tarjetasPorColumna={tarjetasPorColumna}
                  etiquetasPorId={etiquetasPorId}
                  hayFiltros={hayFiltros}
                  onAbrirTarjeta={setTarjetaAbiertaId}
                />
              )}
            </div>

            <DragOverlay
              dropAnimation={{ duration: 150 }}
              className="tablero-sin-arrastre"
            >
              {overlay}
            </DragOverlay>
          </DndContext>
        </>
      )}

      <p
        className={`mt-2 text-[10px] leading-relaxed text-tinta-suave ${
          tablero?.fondo
            ? "w-fit rounded-full bg-superficie/80 px-3 py-1 text-center backdrop-blur-sm"
            : ""
        }`}
      >
        Tu tablero es personal y no modifica los hitos del proyecto ni lo que ve el
        cliente. Atajos: <kbd className="rounded border border-borde px-1">n</kbd> nueva
        tarjeta · <kbd className="rounded border border-borde px-1">f</kbd> buscar ·{" "}
        <kbd className="rounded border border-borde px-1">←/→</kbd> moverte entre
        tarjetas · <kbd className="rounded border border-borde px-1">Enter</kbd> abrir ·{" "}
        <kbd className="rounded border border-borde px-1">Esc</kbd> cerrar o limpiar
        filtros.
      </p>

      <div role="status" aria-live="polite" aria-atomic="true" className="sr-only">
        {anuncio}
      </div>

      {tarjetaAbierta && (
        <TarjetaDetalle
          tarjeta={tarjetaAbierta}
          columna={columnaAbierta}
          columnas={columnasOrdenadas}
          etiquetas={etiquetas}
          hitosMacro={hitosMacro}
          usuarios={usuarios}
          usuarioActualId={usuario?.id}
          onCerrar={() => setTarjetaAbiertaId(null)}
          onActualizar={actualizarTarjeta}
          onMover={moverTarjetaDetalle}
          onEliminar={eliminarTarjeta}
          onCrearEtiqueta={crearEtiqueta}
          onAgregarAdjunto={agregarAdjunto}
          onQuitarAdjunto={quitarAdjunto}
          onAgregarComentario={agregarComentario}
          onEditarComentario={editarComentario}
          onEliminarComentario={eliminarComentario}
          onReaccionar={reaccionarComentario}
        />
      )}
    </div>
  );
}
