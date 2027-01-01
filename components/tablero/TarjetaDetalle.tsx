"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { ChecklistItem, Hito } from "@/lib/proyectos-db";
import type {
  ColumnaTablero,
  EtiquetaProyecto,
  TarjetaAdjunto,
  TarjetaTablero,
  UsuarioMini,
} from "@/lib/tablero-tipos";
import {
  FONDOS_TABLERO,
  estiloFondo,
  fechaCortaTablero,
  fechaHoraCorta,
  iniciales,
  urlHttpSegura,
} from "@/lib/tablero-utils";
import { comprimirImagen } from "@/lib/tablero-imagen";
import { EditorDescripcion, type EditorDescripcionHandle } from "./EditorDescripcion";
import { EtiquetaChip } from "./EtiquetaChip";
import { MarkdownLite } from "./MarkdownLite";

const COLORES_ETIQUETA = [
  "#6366f1",
  "#3b82f6",
  "#14b8a6",
  "#22c55e",
  "#f59e0b",
  "#ef4444",
  "#ec4899",
  "#8b5cf6",
];

const ICONO_ADJUNTO: Record<string, string> = {
  drive: "📁",
  figma: "🎨",
  github: "🐙",
  pdf: "📄",
  imagen: "🖼",
  otro: "🔗",
};

export interface CambiosTarjetaDetalle {
  titulo?: string;
  descripcion?: string;
  portada?: string | null;
  hitoMacroId?: string | null;
  fechaInicio?: string | null;
  fechaVence?: string | null;
  etiquetas?: string[];
  checklist?: ChecklistItem[];
  archivada?: boolean;
}

interface TarjetaDetalleProps {
  tarjeta: TarjetaTablero;
  columna?: ColumnaTablero;
  columnas: ColumnaTablero[];
  etiquetas: EtiquetaProyecto[];
  hitosMacro: Hito[];
  usuarios?: UsuarioMini[];
  usuarioActualId?: string;
  soloLectura?: boolean;
  /** Wilson ve el tablero en solo lectura, pero puede comentar y reaccionar. */
  puedeComentar?: boolean;
  onCerrar: () => void;
  onActualizar?: (cambios: CambiosTarjetaDetalle) => Promise<boolean>;
  onMover?: (columnaId: string) => Promise<boolean>;
  onEliminar?: () => Promise<boolean>;
  onCrearEtiqueta?: (nombre: string, color: string) => Promise<EtiquetaProyecto | null>;
  onAgregarAdjunto?: (data: { url: string; nombre: string }) => Promise<boolean>;
  onQuitarAdjunto?: (adjuntoId: string) => Promise<boolean>;
  onAgregarComentario?: (texto: string) => Promise<boolean>;
  onEditarComentario?: (id: string, texto: string) => Promise<boolean>;
  onEliminarComentario?: (id: string) => Promise<boolean>;
  onReaccionar?: (id: string) => Promise<boolean>;
}

function nuevoId(): string {
  try {
    if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
      return crypto.randomUUID().replace(/-/g, "").slice(0, 12);
    }
  } catch {
    // sin crypto.randomUUID (contexto no seguro)
  }
  return Math.random().toString(36).slice(2, 12) + Date.now().toString(36).slice(-4);
}

const claseInput =
  "w-full rounded-lg border border-borde bg-fondo px-2.5 py-1.5 text-xs text-tinta placeholder-tinta-suave focus:border-acento focus:outline-none focus-visible:ring-2 focus-visible:ring-acento/40";

function scrollSuave(el: HTMLElement | null) {
  if (!el) return;
  let reducido = false;
  try {
    reducido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    reducido = false;
  }
  el.scrollIntoView({ behavior: reducido ? "auto" : "smooth", block: "start" });
}

function AccionRapida({
  icono,
  etiqueta,
  onClick,
}: {
  icono: string;
  etiqueta: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-1.5 rounded-lg border border-borde bg-fondo px-2.5 py-1.5 text-[11px] font-medium text-tinta transition hover:border-acento/60 hover:bg-acento/5 focus:outline-none focus-visible:ring-2 focus-visible:ring-acento"
    >
      <span aria-hidden="true">{icono}</span>
      {etiqueta}
    </button>
  );
}

/**
 * Detalle de tarjeta en modal central estilo Trello: cabecera del color de la
 * columna, título grande, acciones rápidas, contenido a la izquierda y
 * «Comentarios y Actividad» en el panel lateral.
 */
export function TarjetaDetalle({
  tarjeta,
  columna,
  columnas,
  etiquetas,
  hitosMacro,
  usuarios,
  usuarioActualId,
  soloLectura = false,
  puedeComentar = false,
  onCerrar,
  onActualizar,
  onMover,
  onEliminar,
  onCrearEtiqueta,
  onAgregarAdjunto,
  onQuitarAdjunto,
  onAgregarComentario,
  onEditarComentario,
  onEliminarComentario,
  onReaccionar,
}: TarjetaDetalleProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const editorDescRef = useRef<EditorDescripcionHandle>(null);
  const portadaRef = useRef<HTMLElement>(null);
  const etiquetasRef = useRef<HTMLElement>(null);
  const checklistRef = useRef<HTMLElement>(null);
  const fechasRef = useRef<HTMLElement>(null);
  const adjuntosRef = useRef<HTMLElement>(null);
  const miembrosRef = useRef<HTMLElement>(null);
  const onCerrarRef = useRef(onCerrar);
  onCerrarRef.current = onCerrar;

  const [titulo, setTitulo] = useState(tarjeta.titulo);
  const [descripcion, setDescripcion] = useState(tarjeta.descripcion);
  const [modoDesc, setModoDesc] = useState<"editar" | "preview">(
    tarjeta.descripcion ? "preview" : soloLectura ? "preview" : "editar"
  );
  const [tituloFoco, setTituloFoco] = useState(false);
  const [descFoco, setDescFoco] = useState(false);

  const [mostrarChecklist, setMostrarChecklist] = useState(true);
  const [nuevoItem, setNuevoItem] = useState("");
  const [arrastrandoItem, setArrastrandoItem] = useState<number | null>(null);

  const [nuevaEtiquetaNombre, setNuevaEtiquetaNombre] = useState("");
  const [nuevaEtiquetaColor, setNuevaEtiquetaColor] = useState("#6366f1");
  const [creandoEtiqueta, setCreandoEtiqueta] = useState(false);

  const [portadaUrl, setPortadaUrl] = useState("");
  const [portadaError, setPortadaError] = useState("");
  const [portadaSubiendo, setPortadaSubiendo] = useState(false);

  const [adjUrl, setAdjUrl] = useState("");
  const [adjNombre, setAdjNombre] = useState("");
  const [adjOcupado, setAdjOcupado] = useState(false);

  const [comentario, setComentario] = useState("");
  const [enviandoComentario, setEnviandoComentario] = useState(false);

  // @menciones: candidatos = Wilson + colaboradores del proyecto; se sugieren
  // al escribir "@" y se insertan con clic, Enter o Tab.
  const candidatosMencion = useMemo(() => {
    const base: UsuarioMini[] = [{ id: "owner", nombre: "Wilson" }];
    for (const u of usuarios || []) {
      if (u.id !== "owner" && u.nombre) base.push({ id: u.id, nombre: u.nombre });
    }
    return base;
  }, [usuarios]);
  const [menciones, setMenciones] = useState<{
    query: string;
    items: UsuarioMini[];
  } | null>(null);
  const [mencionIndice, setMencionIndice] = useState(0);

  const detectarMencion = (valor: string, caret: number) => {
    const hasta = valor.slice(0, caret);
    const m = /(^|\s)@([^\s@]*)$/.exec(hasta);
    if (!m) {
      setMenciones(null);
      return;
    }
    const q = m[2].toLowerCase();
    const items = candidatosMencion
      .filter((c) => c.nombre.toLowerCase().includes(q))
      .slice(0, 6);
    setMenciones(items.length ? { query: m[2], items } : null);
    setMencionIndice(0);
  };

  const insertarMencion = (nombre: string) => {
    if (!nombre) return;
    setComentario((prev) => prev.replace(/@([^\s@]*)$/, `@${nombre} `));
    setMenciones(null);
  };
  const [editandoComentarioId, setEditandoComentarioId] = useState<string | null>(null);
  const [textoEdicion, setTextoEdicion] = useState("");

  // Sincroniza campos locales cuando llega una versión nueva de la tarjeta
  // (p. ej. tras guardar o tras un rollback por error del servidor).
  useEffect(() => {
    setTitulo(tarjeta.titulo);
  }, [tarjeta.titulo]);
  useEffect(() => {
    if (!descFoco) setDescripcion(tarjeta.descripcion);
  }, [tarjeta.descripcion, descFoco]);
  useEffect(() => {
    setNuevoItem("");
    setComentario("");
    setEditandoComentarioId(null);
    setArrastrandoItem(null);
    setAdjUrl("");
    setAdjNombre("");
    setMenciones(null);
    setPortadaUrl("");
    setPortadaError("");
    setPortadaSubiendo(false);
  }, [tarjeta.id]);

  // Bloqueo de scroll, foco inicial, trampa de foco y restauración al cerrar.
  useEffect(() => {
    const anterior = document.activeElement as HTMLElement | null;
    const overflowPrevio = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const enfocables = (): HTMLElement[] => {
      const panel = panelRef.current;
      if (!panel) return [];
      return Array.from(
        panel.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      ).filter((el) => el.offsetParent !== null);
    };

    const timer = window.setTimeout(() => {
      const lista = enfocables();
      const primero = lista.find((el) => !el.hasAttribute("data-overlay"));
      (primero || panelRef.current)?.focus();
    }, 0);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        onCerrarRef.current();
        return;
      }
      if (e.key === "Tab") {
        const lista = enfocables();
        if (!lista.length) return;
        const primero = lista[0];
        const ultimo = lista[lista.length - 1];
        const activo = document.activeElement as HTMLElement | null;
        if (e.shiftKey && (activo === primero || activo === panelRef.current)) {
          e.preventDefault();
          ultimo.focus();
        } else if (!e.shiftKey && activo === ultimo) {
          e.preventDefault();
          primero.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);

    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflowPrevio;
      anterior?.focus?.();
    };
  }, []);

  // Atajos internos del modal: c = plegar/desplegar checklist, l = ir a etiquetas.
  useEffect(() => {
    if (soloLectura) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || target?.isContentEditable) {
        return;
      }
      if (e.key === "c") {
        e.preventDefault();
        setMostrarChecklist((v) => !v);
      } else if (e.key === "l") {
        e.preventDefault();
        etiquetasRef.current?.focus();
        scrollSuave(etiquetasRef.current);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [soloLectura]);

  const guardarTitulo = () => {
    const limpio = titulo.replace(/\s+/g, " ").trim().slice(0, 200);
    if (!limpio) {
      setTitulo(tarjeta.titulo);
      return;
    }
    if (limpio !== tarjeta.titulo) void onActualizar?.({ titulo: limpio });
  };

  const guardarDescripcion = () => {
    const limpia = descripcion.replace(/\r\n/g, "\n").trim().slice(0, 10000);
    setDescFoco(false);
    if (limpia !== tarjeta.descripcion) {
      void onActualizar?.({ descripcion: limpia });
    }
    setModoDesc("preview");
  };

  const aplicarPortadaUrl = () => {
    const url = urlHttpSegura(portadaUrl);
    if (!url) {
      setPortadaError("Escribe una URL http(s) válida (https://…).");
      return;
    }
    setPortadaError("");
    setPortadaUrl("");
    void onActualizar?.({ portada: url });
  };

  const subirPortadaArchivo = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const archivo = e.target.files?.[0];
    e.target.value = "";
    if (!archivo) return;
    setPortadaSubiendo(true);
    setPortadaError("");
    try {
      const dataUrl = await comprimirImagen(archivo, {
        maxLado: 640,
        maxChars: 320_000,
      });
      const ok = await onActualizar?.({ portada: dataUrl });
      if (ok === false) {
        setPortadaError("No se pudo guardar la portada. Intenta de nuevo.");
      }
    } catch (err) {
      setPortadaError(
        err instanceof Error ? err.message : "No se pudo procesar la imagen."
      );
    } finally {
      setPortadaSubiendo(false);
    }
  };

  const guardarChecklist = (items: ChecklistItem[]) => {
    if (soloLectura) return;
    void onActualizar?.({ checklist: items });
  };

  const alternarItem = (id: string) => {
    guardarChecklist(
      tarjeta.checklist.map((it) => (it.id === id ? { ...it, hecho: !it.hecho } : it))
    );
  };

  const agregarItem = () => {
    const texto = nuevoItem.replace(/\s+/g, " ").trim().slice(0, 200);
    if (!texto) return;
    if (tarjeta.checklist.length >= 50) return;
    guardarChecklist([...tarjeta.checklist, { id: nuevoId(), texto, hecho: false }]);
    setNuevoItem("");
  };

  const eliminarItem = (id: string) => {
    guardarChecklist(tarjeta.checklist.filter((it) => it.id !== id));
  };

  const moverItem = (de: number, a: number) => {
    if (a < 0 || a >= tarjeta.checklist.length || de === a) return;
    const copia = [...tarjeta.checklist];
    const [item] = copia.splice(de, 1);
    copia.splice(a, 0, item);
    guardarChecklist(copia);
  };

  const soltarItem = (indiceDestino: number) => {
    if (arrastrandoItem === null || arrastrandoItem === indiceDestino) {
      setArrastrandoItem(null);
      return;
    }
    moverItem(arrastrandoItem, indiceDestino);
    setArrastrandoItem(null);
  };

  const alternarEtiqueta = (id: string) => {
    if (soloLectura) return;
    const actuales = tarjeta.etiquetas;
    if (actuales.includes(id)) {
      void onActualizar?.({ etiquetas: actuales.filter((x) => x !== id) });
    } else {
      if (actuales.length >= 8) return;
      void onActualizar?.({ etiquetas: [...actuales, id] });
    }
  };

  const crearEtiqueta = async () => {
    const nombre = nuevaEtiquetaNombre.replace(/\s+/g, " ").trim().slice(0, 40);
    if (!nombre || creandoEtiqueta || !onCrearEtiqueta) return;
    setCreandoEtiqueta(true);
    try {
      const nueva = await onCrearEtiqueta(nombre, nuevaEtiquetaColor);
      if (nueva) {
        setNuevaEtiquetaNombre("");
        if (tarjeta.etiquetas.length < 8) {
          await onActualizar?.({ etiquetas: [...tarjeta.etiquetas, nueva.id] });
        }
      }
    } finally {
      setCreandoEtiqueta(false);
    }
  };

  const agregarAdjunto = async () => {
    if (!adjUrl.trim() || adjOcupado || !onAgregarAdjunto) return;
    setAdjOcupado(true);
    try {
      const ok = await onAgregarAdjunto({ url: adjUrl.trim(), nombre: adjNombre.trim() });
      if (ok) {
        setAdjUrl("");
        setAdjNombre("");
      }
    } finally {
      setAdjOcupado(false);
    }
  };

  const enviarComentario = async () => {
    const texto = comentario.trim();
    if (!texto || enviandoComentario || !onAgregarComentario) return;
    setEnviandoComentario(true);
    try {
      const ok = await onAgregarComentario(texto);
      if (ok) setComentario("");
    } finally {
      setEnviandoComentario(false);
    }
  };

  const irA = (
    ref: React.RefObject<HTMLElement | null>,
    extra?: () => void,
    selectorFoco?: string
  ) => {
    extra?.();
    const el = ref.current;
    scrollSuave(el);
    if (!el) return;
    window.setTimeout(() => {
      const objetivo =
        (selectorFoco ? el.querySelector<HTMLElement>(selectorFoco) : null) ||
        el.querySelector<HTMLElement>(
          'input:not([type="hidden"]):not([disabled]), select:not([disabled]), textarea:not([disabled]), button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
      objetivo?.focus({ preventScroll: true });
    }, 140);
  };

  const checklistHechos = tarjeta.checklist.filter((c) => c.hecho).length;
  const progreso =
    tarjeta.checklist.length > 0
      ? Math.round((checklistHechos / tarjeta.checklist.length) * 100)
      : 0;
  const actividadReciente = [...tarjeta.actividad].reverse();
  const colorColumna = columna?.color || "#64748b";
  const hitoVinculado = tarjeta.hitoMacroId
    ? hitosMacro.find((h) => h.id === tarjeta.hitoMacroId)
    : undefined;
  const asignado = tarjeta.asignadoA
    ? usuarios?.find((u) => u.id === tarjeta.asignadoA)
    : undefined;
  const nombreAsignado = asignado?.nombre || (tarjeta.asignadoA ? "Colaborador" : "");
  const puedeEscribirComentario = (!soloLectura || puedeComentar) && !!onAgregarComentario;

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center bg-black/60 p-2 sm:p-6"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onCerrar();
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="detalle-titulo"
        tabIndex={-1}
        onDragStart={(e) => e.preventDefault()}
        className="tablero-sin-arrastre relative max-h-[calc(100dvh-1rem)] w-full max-w-[1080px] overflow-y-auto rounded-2xl border border-borde bg-superficie shadow-2xl focus:outline-none sm:max-h-[calc(100dvh-3rem)]"
      >
        {/* Cabecera de color (estilo Trello) */}
        <div
          className="relative px-4 pb-4 pt-4 sm:px-6 sm:pb-5 sm:pt-5"
          style={{
            background: `linear-gradient(135deg, ${colorColumna} 0%, ${colorColumna} 55%, #1f2937 140%)`,
          }}
        >
          <div className="flex flex-wrap items-center gap-2 pr-20 text-[11px] font-medium text-white/85">
            {columna ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-2 py-0.5 text-white">
                <span
                  className="h-2 w-2 rounded-full bg-white"
                  aria-hidden="true"
                />
                {columna.titulo}
              </span>
            ) : null}
            <span>Creada {fechaHoraCorta(tarjeta.creadoEn)}</span>
            {tarjeta.fechaCompletada ? (
              <span>· Completada {fechaHoraCorta(tarjeta.fechaCompletada)}</span>
            ) : null}
            {tarjeta.archivada ? (
              <span className="rounded-full bg-white/20 px-2 py-0.5">Archivada</span>
            ) : null}
            {soloLectura ? (
              <span className="rounded-full bg-white/20 px-2 py-0.5">
                {puedeComentar ? "Solo lectura · puedes comentar" : "Solo lectura"}
              </span>
            ) : null}
          </div>

          {soloLectura ? (
            <h2
              id="detalle-titulo"
              className="mt-2 break-words pr-10 text-lg font-semibold leading-snug text-white sm:text-xl"
            >
              {tarjeta.titulo}
            </h2>
          ) : (
            <>
              <label htmlFor="detalle-titulo" className="sr-only">
                Título de la tarjeta
              </label>
              <input
                id="detalle-titulo"
                type="text"
                value={titulo}
                maxLength={200}
                onChange={(e) => setTitulo(e.target.value)}
                onFocus={() => setTituloFoco(true)}
                onBlur={() => {
                  setTituloFoco(false);
                  guardarTitulo();
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    (e.target as HTMLInputElement).blur();
                  }
                }}
                className="mt-1.5 w-full rounded-lg border border-transparent bg-transparent px-2 py-1 text-lg font-semibold leading-snug text-white placeholder-white/60 hover:border-white/30 focus:border-white/60 focus:bg-white/15 focus:outline-none sm:text-xl"
              />
              {tituloFoco && titulo !== tarjeta.titulo ? (
                <p className="px-2 text-[10px] text-white/75">
                  Se guarda al salir del campo (Enter).
                </p>
              ) : null}
            </>
          )}

          <button
            type="button"
            onClick={onCerrar}
            aria-label="Cerrar detalle de la tarjeta (Esc)"
            className="absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/15 text-lg leading-none text-white transition hover:bg-white/30 focus:outline-none focus-visible:ring-2 focus-visible:ring-white sm:right-5 sm:top-5"
          >
            ✕
          </button>
        </div>

        <div className="grid gap-6 p-4 sm:p-6 md:grid-cols-[minmax(0,1fr)_320px]">
          {/* Columna principal */}
          <div className="min-w-0 space-y-6">
            {/* Acciones rápidas */}
            <div
              className="flex flex-wrap items-center gap-1.5"
              role="toolbar"
              aria-label="Acciones de la tarjeta"
            >
              <AccionRapida
                icono="🖼"
                etiqueta="Portada"
                onClick={() => irA(portadaRef)}
              />
              <AccionRapida
                icono="📎"
                etiqueta="Añadir"
                onClick={() =>
                  irA(adjuntosRef, undefined, soloLectura ? undefined : "#adj-url")
                }
              />
              <AccionRapida
                icono="🏷"
                etiqueta="Etiquetas"
                onClick={() =>
                  irA(
                    etiquetasRef,
                    () => {
                      if (!soloLectura) setNuevaEtiquetaNombre("");
                    },
                    !soloLectura && onCrearEtiqueta
                      ? "#nueva-etiqueta-nombre"
                      : undefined
                  )
                }
              />
              <AccionRapida
                icono="📅"
                etiqueta="Fechas"
                onClick={() => irA(fechasRef, undefined, 'input[type="date"]')}
              />
              <AccionRapida
                icono="☑"
                etiqueta="Checklist"
                onClick={() =>
                  irA(
                    checklistRef,
                    () => {
                      if (!soloLectura) setMostrarChecklist(true);
                    },
                    !soloLectura ? "#nuevo-item-checklist" : undefined
                  )
                }
              />
              <AccionRapida
                icono="👤"
                etiqueta="Miembros"
                onClick={() =>
                  irA(miembrosRef, undefined, 'select[aria-label="Hito macro vinculado"]')
                }
              />
            </div>

            {/* Portada */}
            <section
              ref={portadaRef}
              aria-labelledby="detalle-portada-titulo"
              className="scroll-mt-4"
            >
              <h3
                id="detalle-portada-titulo"
                className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-tinta-suave"
              >
                Portada
              </h3>
              {tarjeta.portada ? (
                <div
                  className="mb-2 aspect-square w-40 max-w-full overflow-hidden rounded-xl border border-borde"
                  style={estiloFondo(tarjeta.portada)}
                  role="img"
                  aria-label="Portada actual de la tarjeta"
                  draggable={false}
                  onDragStart={(e) => e.preventDefault()}
                />
              ) : null}
              {soloLectura ? (
                !tarjeta.portada ? (
                  <p className="text-[11px] text-tinta-suave">Sin portada.</p>
                ) : null
              ) : (
                <>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {FONDOS_TABLERO.map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => void onActualizar?.({ portada: f.id })}
                        aria-label={`Portada ${f.nombre}`}
                        aria-pressed={tarjeta.portada === f.id}
                        title={f.nombre}
                        className={`h-9 w-9 rounded-lg border-2 transition ${
                          tarjeta.portada === f.id
                            ? "border-tinta"
                            : "border-transparent hover:border-borde-fuerte"
                        }`}
                        style={{ backgroundImage: f.css }}
                      />
                    ))}
                    {COLORES_ETIQUETA.map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => void onActualizar?.({ portada: c })}
                        aria-label={`Portada color ${c}`}
                        aria-pressed={(tarjeta.portada || "").toLowerCase() === c}
                        className={`h-6 w-6 rounded-full border-2 transition ${
                          (tarjeta.portada || "").toLowerCase() === c
                            ? "border-tinta scale-110"
                            : "border-transparent hover:scale-105"
                        }`}
                        style={{ backgroundColor: c }}
                      />
                    ))}
                  </div>
                  <div className="mt-2 flex flex-wrap items-center gap-1.5">
                    <label htmlFor="portada-url" className="sr-only">
                      URL de imagen para la portada
                    </label>
                    <input
                      id="portada-url"
                      type="url"
                      value={portadaUrl}
                      onChange={(e) => {
                        setPortadaUrl(e.target.value);
                        if (portadaError) setPortadaError("");
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          aplicarPortadaUrl();
                        }
                      }}
                      placeholder="URL de imagen (https://…)"
                      className={`${claseInput} min-w-[180px] flex-1`}
                    />
                    <button
                      type="button"
                      onClick={aplicarPortadaUrl}
                      disabled={!portadaUrl.trim()}
                      className="rounded-lg bg-acento px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-acento-hover disabled:opacity-40"
                    >
                      Aplicar
                    </button>
                    {tarjeta.portada ? (
                      <button
                        type="button"
                        onClick={() => void onActualizar?.({ portada: null })}
                        className="rounded-lg border border-borde px-3 py-1.5 text-[11px] font-medium text-tinta-suave hover:border-borde-fuerte hover:text-tinta"
                      >
                        Quitar
                      </button>
                    ) : null}
                  </div>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <label
                      className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-borde px-3 py-1.5 text-[11px] font-medium text-tinta transition hover:border-acento/60 hover:bg-acento/5 focus-within:ring-2 focus-within:ring-acento/40 ${
                        portadaSubiendo ? "pointer-events-none opacity-50" : ""
                      }`}
                    >
                      <span aria-hidden="true">📁</span>
                      {portadaSubiendo ? "Procesando…" : "Subir imagen local"}
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp,image/gif"
                        className="sr-only"
                        disabled={portadaSubiendo}
                        onChange={subirPortadaArchivo}
                        aria-label="Subir imagen de portada desde tu equipo"
                      />
                    </label>
                    <span className="text-[10px] text-tinta-suave">
                      PNG, JPG, WebP o GIF · se optimiza al guardar
                    </span>
                  </div>
                  {portadaError ? (
                    <p className="mt-1 text-[10px] text-red-700" role="alert">
                      {portadaError}
                    </p>
                  ) : null}
                </>
              )}
            </section>

            {/* Descripción */}
            <section aria-labelledby="detalle-desc-titulo">
              <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                <h3
                  id="detalle-desc-titulo"
                  className="text-[11px] font-semibold uppercase tracking-wide text-tinta-suave"
                >
                  Descripción
                </h3>
                {!soloLectura && (
                  <div className="flex items-center gap-1.5">
                    {modoDesc === "editar" ? (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            setDescFoco(false);
                            setModoDesc("preview");
                          }}
                          className="rounded-md border border-borde px-2 py-0.5 text-[10px] text-tinta-suave hover:text-tinta"
                        >
                          Vista previa
                        </button>
                        <button
                          type="button"
                          onClick={guardarDescripcion}
                          disabled={descripcion.trim() === tarjeta.descripcion}
                          className="rounded-md bg-acento px-2 py-0.5 text-[10px] font-semibold text-white hover:bg-acento-hover disabled:opacity-40"
                        >
                          Guardar
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setModoDesc("editar")}
                        className="rounded-md border border-borde px-2 py-0.5 text-[10px] text-tinta-suave hover:border-acento/50 hover:text-acento"
                      >
                        Editar
                      </button>
                    )}
                  </div>
                )}
              </div>

              {modoDesc === "editar" && !soloLectura ? (
                <div className="rounded-xl border border-borde bg-fondo">
                  <div
                    className="flex flex-wrap items-center gap-1 border-b border-borde px-2 py-1.5"
                    role="toolbar"
                    aria-label="Formato de la descripción"
                  >
                    <button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => editorDescRef.current?.negrita()}
                      className="rounded px-2 py-0.5 text-[11px] font-bold text-tinta-suave hover:bg-tinta/10 hover:text-tinta"
                      title="Negrita"
                      aria-label="Aplicar negrita"
                    >
                      B
                    </button>
                    <button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => editorDescRef.current?.lista()}
                      className="rounded px-2 py-0.5 text-[11px] font-medium text-tinta-suave hover:bg-tinta/10 hover:text-tinta"
                      title="Lista con viñetas (Enter crea el siguiente punto)"
                      aria-label="Insertar lista con viñetas"
                    >
                      • Lista
                    </button>
                    <button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => editorDescRef.current?.codigo()}
                      className="rounded px-2 py-0.5 font-mono text-[11px] text-tinta-suave hover:bg-tinta/10 hover:text-tinta"
                      title="Código en línea"
                      aria-label="Aplicar código en línea"
                    >
                      {"</>"}
                    </button>
                    <span className="ml-auto text-[10px] text-tinta-suave">
                      Enter en una lista crea el siguiente punto
                    </span>
                  </div>
                  <EditorDescripcion
                    ref={editorDescRef}
                    valor={descripcion}
                    onChange={setDescripcion}
                    onFocus={() => setDescFoco(true)}
                    onBlur={() => setDescFoco(false)}
                    placeholder="Describe el trabajo, criterios de aceptación, enlaces…"
                    ariaLabel="Descripción de la tarjeta"
                  />
                </div>
              ) : (
                <div
                  className={`rounded-xl border border-borde bg-fondo px-3 py-2.5 ${
                    !soloLectura ? "cursor-text" : ""
                  }`}
                  onDoubleClick={() => {
                    if (!soloLectura) setModoDesc("editar");
                  }}
                >
                  {descripcion.trim() ? (
                    <MarkdownLite texto={descripcion} />
                  ) : (
                    <p className="text-xs italic text-tinta-suave">
                      {soloLectura
                        ? "Sin descripción."
                        : "Sin descripción. Pulsa «Editar» para agregar detalles."}
                    </p>
                  )}
                </div>
              )}
            </section>

            {/* Checklist */}
            <section
              ref={checklistRef}
              aria-labelledby="detalle-checklist-titulo"
              className="scroll-mt-4"
            >
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setMostrarChecklist((v) => !v)}
                  aria-expanded={mostrarChecklist}
                  aria-controls="detalle-checklist"
                  className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wide text-tinta-suave hover:text-tinta"
                  title="Plegar/desplegar checklist (c)"
                >
                  <span aria-hidden="true">{mostrarChecklist ? "▾" : "▸"}</span>
                  <span id="detalle-checklist-titulo">
                    Checklist ({checklistHechos}/{tarjeta.checklist.length})
                  </span>
                </button>
                {tarjeta.checklist.length > 0 && (
                  <div className="flex items-center gap-2">
                    <div
                      className="h-1.5 w-24 overflow-hidden rounded-full bg-tinta/10"
                      role="progressbar"
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={progreso}
                      aria-label="Progreso de la checklist"
                    >
                      <div
                        className={`h-full rounded-full transition-all ${
                          progreso === 100 ? "bg-green-500" : "bg-acento"
                        }`}
                        style={{ width: `${progreso}%` }}
                      />
                    </div>
                    <span className="text-[10px] text-tinta-suave">{progreso}%</span>
                  </div>
                )}
              </div>

              {mostrarChecklist && (
                <div id="detalle-checklist" className="space-y-1.5">
                  {tarjeta.checklist.length === 0 ? (
                    <p className="rounded-xl border border-dashed border-borde px-3 py-2 text-[11px] text-tinta-suave">
                      {soloLectura
                        ? "Sin ítems en la checklist."
                        : "Sin ítems todavía. Agrega subtareas concretas para medir el avance."}
                    </p>
                  ) : (
                    <ul className="space-y-1">
                      {tarjeta.checklist.map((item, idx) => (
                        <li
                          key={item.id}
                          draggable={!soloLectura}
                          onDragStart={() => setArrastrandoItem(idx)}
                          onDragOver={(e) => {
                            if (!soloLectura) e.preventDefault();
                          }}
                          onDrop={(e) => {
                            if (soloLectura) return;
                            e.preventDefault();
                            soltarItem(idx);
                          }}
                          onDragEnd={() => setArrastrandoItem(null)}
                          className={`flex items-center gap-2 rounded-lg border px-2 py-1.5 ${
                            arrastrandoItem === idx
                              ? "border-acento bg-acento/5 opacity-60"
                              : "border-borde bg-fondo"
                          }`}
                        >
                          {!soloLectura && (
                            <span
                              className="cursor-grab select-none text-tinta-suave active:cursor-grabbing"
                              aria-hidden="true"
                              title="Arrastra para reordenar"
                            >
                              ⋮⋮
                            </span>
                          )}
                          <input
                            type="checkbox"
                            id={`check-${item.id}`}
                            checked={item.hecho}
                            disabled={soloLectura}
                            onChange={() => alternarItem(item.id)}
                            className="accent-acento"
                          />
                          <label
                            htmlFor={`check-${item.id}`}
                            className={`min-w-0 flex-1 break-words text-xs ${
                              item.hecho ? "text-tinta-suave line-through" : "text-tinta"
                            } ${soloLectura ? "" : "cursor-pointer"}`}
                          >
                            {item.texto}
                          </label>
                          {!soloLectura && (
                            <span className="flex shrink-0 items-center gap-0.5">
                              <button
                                type="button"
                                onClick={() => moverItem(idx, idx - 1)}
                                disabled={idx === 0}
                                aria-label={`Subir «${item.texto}»`}
                                className="rounded px-1 text-[10px] text-tinta-suave hover:bg-tinta/10 disabled:opacity-30"
                              >
                                ▲
                              </button>
                              <button
                                type="button"
                                onClick={() => moverItem(idx, idx + 1)}
                                disabled={idx === tarjeta.checklist.length - 1}
                                aria-label={`Bajar «${item.texto}»`}
                                className="rounded px-1 text-[10px] text-tinta-suave hover:bg-tinta/10 disabled:opacity-30"
                              >
                                ▼
                              </button>
                              <button
                                type="button"
                                onClick={() => eliminarItem(item.id)}
                                aria-label={`Eliminar ítem «${item.texto}»`}
                                className="rounded px-1 text-[11px] text-tinta-suave hover:bg-red-500/10 hover:text-red-700"
                              >
                                ×
                              </button>
                            </span>
                          )}
                        </li>
                      ))}
                    </ul>
                  )}

                  {!soloLectura && (
                    <div className="flex items-center gap-1.5 pt-0.5">
                      <label htmlFor="nuevo-item-checklist" className="sr-only">
                        Nuevo ítem de checklist
                      </label>
                      <input
                        id="nuevo-item-checklist"
                        type="text"
                        value={nuevoItem}
                        maxLength={200}
                        onChange={(e) => setNuevoItem(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            agregarItem();
                          }
                        }}
                        placeholder="Agregar un ítem y presionar Enter…"
                        className={claseInput}
                      />
                      <button
                        type="button"
                        onClick={agregarItem}
                        disabled={!nuevoItem.trim() || tarjeta.checklist.length >= 50}
                        className="shrink-0 rounded-lg bg-acento px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-acento-hover disabled:opacity-40"
                      >
                        Agregar
                      </button>
                    </div>
                  )}
                </div>
              )}
            </section>

            {/* Adjuntos */}
            <section
              ref={adjuntosRef}
              aria-labelledby="detalle-adjuntos-titulo"
              className="scroll-mt-4"
            >
              <h3
                id="detalle-adjuntos-titulo"
                className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-tinta-suave"
              >
                Adjuntos ({tarjeta.adjuntos.length})
              </h3>
              {tarjeta.adjuntos.length === 0 ? (
                <p className="rounded-xl border border-dashed border-borde px-3 py-2 text-[11px] text-tinta-suave">
                  {soloLectura
                    ? "Sin adjuntos."
                    : "Sin adjuntos. Pega enlaces de Drive, Figma, GitHub, PDF o imágenes."}
                </p>
              ) : (
                <ul className="space-y-1.5">
                  {tarjeta.adjuntos.map((a: TarjetaAdjunto) => (
                    <li
                      key={a.id}
                      className="flex items-center gap-2 rounded-lg border border-borde bg-fondo px-2.5 py-1.5"
                    >
                      <span aria-hidden="true">{ICONO_ADJUNTO[a.tipo] || "🔗"}</span>
                      <a
                        href={a.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="min-w-0 flex-1 truncate text-xs font-medium text-acento hover:underline"
                        title={a.url}
                      >
                        {a.nombre}
                      </a>
                      <span className="hidden shrink-0 text-[10px] uppercase text-tinta-suave sm:inline">
                        {a.tipo}
                      </span>
                      {!soloLectura && onQuitarAdjunto && (
                        <button
                          type="button"
                          onClick={() => void onQuitarAdjunto(a.id)}
                          aria-label={`Quitar adjunto ${a.nombre}`}
                          className="rounded px-1 text-[11px] text-tinta-suave hover:bg-red-500/10 hover:text-red-700"
                        >
                          ×
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              )}

              {!soloLectura && (
                <div className="mt-1.5 grid gap-1.5 sm:grid-cols-[1fr_1.4fr_auto]">
                  <label className="sr-only" htmlFor="adj-nombre">
                    Nombre del adjunto
                  </label>
                  <input
                    id="adj-nombre"
                    type="text"
                    value={adjNombre}
                    maxLength={160}
                    onChange={(e) => setAdjNombre(e.target.value)}
                    placeholder="Nombre (opcional)"
                    className={claseInput}
                  />
                  <label className="sr-only" htmlFor="adj-url">
                    URL del adjunto (http o https)
                  </label>
                  <input
                    id="adj-url"
                    type="url"
                    value={adjUrl}
                    onChange={(e) => setAdjUrl(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        void agregarAdjunto();
                      }
                    }}
                    placeholder="https://drive.google.com/…"
                    className={claseInput}
                  />
                  <button
                    type="button"
                    onClick={() => void agregarAdjunto()}
                    disabled={!adjUrl.trim() || adjOcupado}
                    className="rounded-lg bg-acento px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-acento-hover disabled:opacity-40"
                  >
                    {adjOcupado ? "Agregando…" : "Adjuntar"}
                  </button>
                </div>
              )}
            </section>

            {/* Etiquetas */}
            <section
              ref={etiquetasRef}
              aria-labelledby="detalle-etiquetas-titulo"
              className="scroll-mt-4"
            >
              <h3
                id="detalle-etiquetas-titulo"
                className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-tinta-suave"
              >
                Etiquetas
              </h3>
              <div className="flex flex-wrap gap-1.5 rounded-lg">
                {etiquetas.length === 0 ? (
                  <p className="text-[11px] text-tinta-suave">Sin etiquetas disponibles.</p>
                ) : (
                  etiquetas.map((e) => {
                    const activa = tarjeta.etiquetas.includes(e.id);
                    return (
                      <button
                        key={e.id}
                        type="button"
                        onClick={() => alternarEtiqueta(e.id)}
                        disabled={soloLectura || (!activa && tarjeta.etiquetas.length >= 8)}
                        aria-pressed={activa}
                        aria-label={`${activa ? "Quitar" : "Asignar"} etiqueta ${e.nombre}${e.usuarioId ? "" : " (global)"}`}
                        className={`rounded-md transition focus:outline-none focus-visible:ring-2 focus-visible:ring-acento ${
                          activa
                            ? "ring-2 ring-offset-1 ring-acento ring-offset-superficie"
                            : "opacity-80 hover:opacity-100"
                        } ${soloLectura ? "cursor-default" : ""}`}
                      >
                        <EtiquetaChip
                          nombre={e.nombre}
                          color={e.color}
                          global={!e.usuarioId}
                          pequena
                        />
                      </button>
                    );
                  })
                )}
              </div>
              <p className="mt-1 text-[10px] text-tinta-suave">
                {tarjeta.etiquetas.length}/8 en esta tarjeta. ◎ = etiqueta global del proyecto.
              </p>

              {!soloLectura && onCrearEtiqueta && (
                <div className="mt-2 space-y-1.5 rounded-xl border border-borde bg-fondo p-2">
                  <label htmlFor="nueva-etiqueta-nombre" className="sr-only">
                    Nombre de la nueva etiqueta personal
                  </label>
                  <input
                    id="nueva-etiqueta-nombre"
                    type="text"
                    value={nuevaEtiquetaNombre}
                    maxLength={40}
                    onChange={(e) => setNuevaEtiquetaNombre(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        void crearEtiqueta();
                      }
                    }}
                    placeholder="Nueva etiqueta personal…"
                    className={claseInput}
                  />
                  <div className="flex items-center justify-between gap-1.5">
                    <div className="flex items-center gap-1">
                      {COLORES_ETIQUETA.map((c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => setNuevaEtiquetaColor(c)}
                          aria-label={`Color ${c}`}
                          aria-pressed={nuevaEtiquetaColor === c}
                          className={`h-4 w-4 rounded-full border transition ${
                            nuevaEtiquetaColor === c ? "border-tinta scale-110" : "border-transparent"
                          }`}
                          style={{ backgroundColor: c }}
                        />
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => void crearEtiqueta()}
                      disabled={!nuevaEtiquetaNombre.trim() || creandoEtiqueta}
                      className="rounded-lg bg-acento px-2.5 py-1 text-[10px] font-semibold text-white hover:bg-acento-hover disabled:opacity-40"
                    >
                      {creandoEtiqueta ? "Creando…" : "Crear"}
                    </button>
                  </div>
                </div>
              )}
            </section>

            {/* Fechas */}
            <section
              ref={fechasRef}
              aria-labelledby="detalle-fechas-titulo"
              className="scroll-mt-4 space-y-2"
            >
              <h3
                id="detalle-fechas-titulo"
                className="text-[11px] font-semibold uppercase tracking-wide text-tinta-suave"
              >
                Fechas
              </h3>
              {soloLectura ? (
                <dl className="grid grid-cols-2 gap-2 text-[11px] text-tinta">
                  <div className="rounded-lg border border-borde bg-fondo px-2.5 py-1.5">
                    <dt className="text-tinta-suave">Inicio</dt>
                    <dd>{tarjeta.fechaInicio ? fechaCortaTablero(tarjeta.fechaInicio) : "—"}</dd>
                  </div>
                  <div className="rounded-lg border border-borde bg-fondo px-2.5 py-1.5">
                    <dt className="text-tinta-suave">Vencimiento</dt>
                    <dd>{tarjeta.fechaVence ? fechaCortaTablero(tarjeta.fechaVence) : "—"}</dd>
                  </div>
                </dl>
              ) : (
                <div className="grid gap-2 sm:grid-cols-2">
                  <label className="block text-[11px] text-tinta-suave">
                    Inicio
                    <input
                      type="date"
                      value={tarjeta.fechaInicio || ""}
                      onChange={(e) =>
                        void onActualizar?.({ fechaInicio: e.target.value || null })
                      }
                      className={`${claseInput} mt-1`}
                    />
                  </label>
                  <label className="block text-[11px] text-tinta-suave">
                    Vencimiento
                    <input
                      type="date"
                      value={tarjeta.fechaVence || ""}
                      onChange={(e) =>
                        void onActualizar?.({ fechaVence: e.target.value || null })
                      }
                      className={`${claseInput} mt-1`}
                    />
                  </label>
                </div>
              )}
            </section>

            {/* Miembros y vínculo con el proyecto */}
            <section
              ref={miembrosRef}
              aria-labelledby="detalle-miembros-titulo"
              className="scroll-mt-4 space-y-3"
            >
              <div>
                <h3
                  id="detalle-miembros-titulo"
                  className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-tinta-suave"
                >
                  Miembros
                </h3>
                <div className="flex flex-wrap items-center gap-2">
                  {tarjeta.asignadoA ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-borde bg-fondo py-0.5 pl-0.5 pr-2.5 text-[11px] font-medium text-tinta">
                      <span
                        className="flex h-5 w-5 items-center justify-center rounded-full bg-acento/15 text-[9px] font-bold text-acento"
                        aria-hidden="true"
                      >
                        {iniciales(nombreAsignado || "Yo")}
                      </span>
                      {nombreAsignado || "Yo"}
                      {usuarioActualId && tarjeta.asignadoA === usuarioActualId ? " (tú)" : ""}
                    </span>
                  ) : (
                    <span className="text-[11px] text-tinta-suave">Sin asignar.</span>
                  )}
                </div>
                <p className="mt-1 text-[10px] text-tinta-suave">
                  {soloLectura
                    ? "Tarjeta del tablero personal del colaborador."
                    : "Esta tarjeta vive en tu tablero personal: solo tú la ves y la organizas."}
                </p>
              </div>

              <div className="grid gap-2 sm:grid-cols-2">
                <div>
                  <h4
                    id="detalle-hito-titulo"
                    className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-tinta-suave"
                  >
                    Hito macro del proyecto
                  </h4>
                  {soloLectura ? (
                    <p className="text-[11px] text-tinta">
                      {hitoVinculado?.titulo || "Sin vínculo"}
                    </p>
                  ) : (
                    <select
                      value={tarjeta.hitoMacroId || ""}
                      onChange={(e) =>
                        void onActualizar?.({ hitoMacroId: e.target.value || null })
                      }
                      aria-label="Hito macro vinculado"
                      className={claseInput}
                    >
                      <option value="">Sin vínculo</option>
                      {hitosMacro.map((h) => (
                        <option key={h.id} value={h.id}>
                          {h.titulo}
                        </option>
                      ))}
                    </select>
                  )}
                </div>

                {!soloLectura && onMover && (
                  <div>
                    <h4
                      id="detalle-columna-titulo"
                      className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-tinta-suave"
                    >
                      Columna
                    </h4>
                    <select
                      value={tarjeta.columnaId}
                      onChange={(e) => {
                        if (e.target.value !== tarjeta.columnaId) void onMover(e.target.value);
                      }}
                      aria-label="Mover tarjeta a otra columna"
                      className={claseInput}
                    >
                      {columnas.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.titulo}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              {!soloLectura && (
                <div className="flex flex-wrap items-center gap-2 border-t border-borde pt-3">
                  {onActualizar && (
                    <button
                      type="button"
                      onClick={() =>
                        void onActualizar({ archivada: !tarjeta.archivada })
                      }
                      className="rounded-lg border border-borde px-3 py-1.5 text-[11px] font-medium text-tinta-suave transition hover:border-borde-fuerte hover:text-tinta"
                    >
                      {tarjeta.archivada ? "Restaurar tarjeta" : "Archivar tarjeta"}
                    </button>
                  )}
                  {onEliminar && (
                    <button
                      type="button"
                      onClick={() => {
                        if (
                          window.confirm(
                            `¿Eliminar la tarjeta «${tarjeta.titulo}»? Esta acción no se puede deshacer.`
                          )
                        ) {
                          void onEliminar();
                        }
                      }}
                      className="rounded-lg border border-red-500/40 px-3 py-1.5 text-[11px] font-medium text-red-700 transition hover:bg-red-500/10"
                    >
                      Eliminar tarjeta
                    </button>
                  )}
                  <span className="text-[10px] text-tinta-suave">
                    Atajos: c = checklist · l = etiquetas · Esc = cerrar
                  </span>
                </div>
              )}
            </section>
          </div>

          {/* Panel lateral: Comentarios y Actividad */}
          <aside
            aria-labelledby="detalle-comentarios-titulo"
            className="min-w-0 space-y-4 rounded-2xl border border-borde bg-fondo/60 p-3 md:sticky md:top-4 md:self-start"
          >
            <div className="flex items-center justify-between gap-2">
              <h3
                id="detalle-comentarios-titulo"
                className="text-[11px] font-semibold uppercase tracking-wide text-tinta"
              >
                💬 Comentarios y Actividad
              </h3>
              <span className="rounded-full bg-tinta/10 px-2 py-0.5 text-[10px] font-semibold text-tinta-suave">
                {tarjeta.comentarios.length}
              </span>
            </div>

            {puedeEscribirComentario && (
              <div className="space-y-1.5">
                <label htmlFor="nuevo-comentario" className="sr-only">
                  Escribir un comentario
                </label>
                <textarea
                  id="nuevo-comentario"
                  value={comentario}
                  onChange={(e) => {
                    setComentario(e.target.value);
                    detectarMencion(e.target.value, e.target.selectionStart);
                  }}
                  onKeyDown={(e) => {
                    if (menciones) {
                      if (e.key === "ArrowDown") {
                        e.preventDefault();
                        setMencionIndice((i) => (i + 1) % menciones.items.length);
                        return;
                      }
                      if (e.key === "ArrowUp") {
                        e.preventDefault();
                        setMencionIndice(
                          (i) => (i - 1 + menciones.items.length) % menciones.items.length
                        );
                        return;
                      }
                      if (e.key === "Enter" || e.key === "Tab") {
                        e.preventDefault();
                        insertarMencion(menciones.items[mencionIndice]?.nombre || "");
                        return;
                      }
                      if (e.key === "Escape") {
                        setMenciones(null);
                        return;
                      }
                    }
                    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
                      e.preventDefault();
                      void enviarComentario();
                    }
                  }}
                  rows={3}
                  maxLength={2000}
                  placeholder="Escribe un comentario… (**negrita**, `código`, - lista, @mención). Ctrl+Enter para enviar."
                  className={claseInput}
                />
                {menciones && (
                  <ul
                    className="flex flex-wrap gap-1"
                    role="listbox"
                    aria-label="Personas para mencionar"
                  >
                    {menciones.items.map((m, i) => (
                      <li key={m.id} role="option" aria-selected={i === mencionIndice}>
                        <button
                          type="button"
                          onMouseDown={(e) => {
                            e.preventDefault();
                            insertarMencion(m.nombre);
                          }}
                          className={`rounded-full border px-2 py-0.5 text-[11px] transition ${
                            i === mencionIndice
                              ? "border-acento bg-acento/10 text-acento"
                              : "border-borde text-tinta-suave hover:border-borde-fuerte"
                          }`}
                        >
                          @{m.nombre}
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
                <button
                  type="button"
                  onClick={() => void enviarComentario()}
                  disabled={!comentario.trim() || enviandoComentario}
                  className="rounded-lg bg-acento px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-acento-hover disabled:opacity-40"
                >
                  {enviandoComentario ? "Publicando…" : "Comentar"}
                </button>
              </div>
            )}

            {tarjeta.comentarios.length === 0 ? (
              <p className="rounded-xl border border-dashed border-borde px-3 py-2 text-[11px] text-tinta-suave">
                Sin comentarios todavía.
              </p>
            ) : (
              <ul className="space-y-2">
                {tarjeta.comentarios.map((c) => {
                  const mio = !!usuarioActualId && c.autorId === usuarioActualId;
                  const reaccione = !!usuarioActualId && c.reacciones.includes(usuarioActualId);
                  const editando = editandoComentarioId === c.id;
                  return (
                    <li key={c.id} className="rounded-xl border border-borde bg-superficie p-2.5">
                      <div className="flex items-center gap-2">
                        <span
                          className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-acento/15 text-[9px] font-bold text-acento"
                          aria-hidden="true"
                        >
                          {iniciales(c.autorNombre)}
                        </span>
                        <span className="min-w-0 flex-1 truncate text-xs font-semibold text-tinta">
                          {c.autorNombre}
                        </span>
                        <span className="shrink-0 text-[10px] text-tinta-suave">
                          {fechaHoraCorta(c.creadoEn)}
                          {c.editadoEn ? " · editado" : ""}
                        </span>
                      </div>

                      {editando ? (
                        <div className="mt-2 space-y-1.5">
                          <textarea
                            value={textoEdicion}
                            onChange={(e) => setTextoEdicion(e.target.value)}
                            rows={2}
                            maxLength={2000}
                            aria-label="Editar comentario"
                            className={claseInput}
                          />
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={async () => {
                                const texto = textoEdicion.trim();
                                if (!texto) return;
                                const ok = await onEditarComentario?.(c.id, texto);
                                if (ok) setEditandoComentarioId(null);
                              }}
                              className="rounded-lg bg-acento px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-acento-hover"
                            >
                              Guardar
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditandoComentarioId(null)}
                              className="rounded-lg px-2 py-1 text-[11px] text-tinta-suave hover:bg-tinta/10"
                            >
                              Cancelar
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="mt-1.5 pl-1">
                          <MarkdownLite texto={c.texto} />
                        </div>
                      )}

                      {!editando && (
                        <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                          {(!soloLectura || puedeComentar) && onReaccionar && (
                            <button
                              type="button"
                              onClick={() => void onReaccionar(c.id)}
                              aria-pressed={reaccione}
                              aria-label={`${reaccione ? "Quitar" : "Agregar"} reacción 👍 a comentario de ${c.autorNombre}`}
                              className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] transition ${
                                reaccione
                                  ? "border-acento/50 bg-acento/10 text-acento"
                                  : "border-borde text-tinta-suave hover:border-borde-fuerte"
                              }`}
                            >
                              👍 <span>{c.reacciones.length}</span>
                            </button>
                          )}
                          {(!soloLectura || puedeComentar) && mio && (
                            <>
                              <button
                                type="button"
                                onClick={() => {
                                  setEditandoComentarioId(c.id);
                                  setTextoEdicion(c.texto);
                                }}
                                className="rounded px-1.5 py-0.5 text-[10px] text-tinta-suave hover:bg-tinta/10 hover:text-tinta"
                              >
                                Editar
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  if (window.confirm("¿Eliminar este comentario?")) {
                                    void onEliminarComentario?.(c.id);
                                  }
                                }}
                                className="rounded px-1.5 py-0.5 text-[10px] text-tinta-suave hover:bg-red-500/10 hover:text-red-700"
                              >
                                Eliminar
                              </button>
                            </>
                          )}
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}

            <div className="border-t border-borde pt-3">
              <h4
                id="detalle-actividad-titulo"
                className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-tinta-suave"
              >
                Actividad
              </h4>
              {actividadReciente.length === 0 ? (
                <p className="text-[11px] text-tinta-suave">Sin actividad registrada.</p>
              ) : (
                <ol className="space-y-2">
                  {actividadReciente.map((a) => (
                    <li key={a.id} className="flex gap-2 text-[11px] leading-snug">
                      <span
                        className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-acento/60"
                        aria-hidden="true"
                      />
                      <div className="min-w-0">
                        <p className="break-words text-tinta">
                          <span className="font-medium">{a.usuarioNombre || "Alguien"}:</span>{" "}
                          {a.texto}
                        </p>
                        <p className="text-[10px] text-tinta-suave">{fechaHoraCorta(a.creadoEn)}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              )}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
