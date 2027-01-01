"use client";

import { useEffect, useRef, useState } from "react";
import type { EtiquetaProyecto } from "@/lib/tablero-tipos";
import type { FiltroVencimiento } from "@/lib/tablero-utils";
import {
  FONDOS_TABLERO,
  contrasteTexto,
  normalizarFondo,
} from "@/lib/tablero-utils";
import { comprimirImagen } from "@/lib/tablero-imagen";

interface ToolbarTableroProps {
  etiquetas: EtiquetaProyecto[];
  busqueda: string;
  onBuscar: (texto: string) => void;
  busquedaRef?: React.RefObject<HTMLInputElement | null>;
  etiquetasSeleccionadas: string[];
  onFiltrarEtiquetas: (ids: string[]) => void;
  conteoPorEtiqueta: Record<string, number>;
  filtroVencimiento: FiltroVencimiento | null;
  onFiltrarVencimiento: (filtro: FiltroVencimiento | null) => void;
  conteoVencimiento: Record<FiltroVencimiento, number>;
  soloMias: boolean;
  onSoloMias: (solo: boolean) => void;
  vista: "tablero" | "lista";
  onVista: (vista: "tablero" | "lista") => void;
  contadores: { total: number; visibles: number; vencidas: number };
  fondo?: string;
  onCambiarFondo?: (fondo: string | null) => void;
  onNuevaTarjeta: () => void;
}

const OPCIONES_VENCIMIENTO: { value: FiltroVencimiento | null; label: string }[] = [
  { value: null, label: "Cualquier fecha" },
  { value: "hoy", label: "Vence hoy" },
  { value: "semana", label: "Esta semana" },
  { value: "vencidas", label: "Vencidas" },
  { value: "sin_fecha", label: "Sin fecha" },
];

export function ToolbarTablero({
  etiquetas,
  busqueda,
  onBuscar,
  busquedaRef,
  etiquetasSeleccionadas,
  onFiltrarEtiquetas,
  conteoPorEtiqueta,
  filtroVencimiento,
  onFiltrarVencimiento,
  conteoVencimiento,
  soloMias,
  onSoloMias,
  vista,
  onVista,
  contadores,
  fondo,
  onCambiarFondo,
  onNuevaTarjeta,
}: ToolbarTableroProps) {
  const [etiquetasAbierto, setEtiquetasAbierto] = useState(false);
  const [vencimientoAbierto, setVencimientoAbierto] = useState(false);
  const [fondoAbierto, setFondoAbierto] = useState(false);
  const [fondoUrl, setFondoUrl] = useState("");
  const [fondoError, setFondoError] = useState("");
  const [fondoColor, setFondoColor] = useState("#1d4ed8");
  const [fondoSubiendo, setFondoSubiendo] = useState(false);
  const etiquetasRef = useRef<HTMLDivElement>(null);
  const vencimientoRef = useRef<HTMLDivElement>(null);
  const fondoRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const target = e.target as Node;
      if (etiquetasRef.current && !etiquetasRef.current.contains(target)) {
        setEtiquetasAbierto(false);
      }
      if (vencimientoRef.current && !vencimientoRef.current.contains(target)) {
        setVencimientoAbierto(false);
      }
      if (fondoRef.current && !fondoRef.current.contains(target)) {
        setFondoAbierto(false);
      }
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const aplicarFondo = (valor: string | null) => {
    if (!onCambiarFondo) return;
    const normalizado = valor ? normalizarFondo(valor) : null;
    if (valor && !normalizado) {
      setFondoError(
        "Usa un color, un degradado, una URL de imagen http(s) o sube una imagen."
      );
      return;
    }
    setFondoError("");
    setFondoUrl("");
    onCambiarFondo(normalizado);
  };

  const subirFondoArchivo = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const archivo = e.target.files?.[0];
    e.target.value = "";
    if (!archivo) return;
    setFondoSubiendo(true);
    setFondoError("");
    try {
      const dataUrl = await comprimirImagen(archivo, {
        maxLado: 1920,
        maxChars: 1_000_000,
      });
      aplicarFondo(dataUrl);
    } catch (err) {
      setFondoError(
        err instanceof Error ? err.message : "No se pudo procesar la imagen."
      );
    } finally {
      setFondoSubiendo(false);
    }
  };

  const toggleEtiqueta = (id: string) => {
    onFiltrarEtiquetas(
      etiquetasSeleccionadas.includes(id)
        ? etiquetasSeleccionadas.filter((x) => x !== id)
        : [...etiquetasSeleccionadas, id]
    );
  };

  const hayFiltros =
    etiquetasSeleccionadas.length > 0 || filtroVencimiento !== null || soloMias || !!busqueda;

  const limpiar = () => {
    onBuscar("");
    onFiltrarEtiquetas([]);
    onFiltrarVencimiento(null);
    onSoloMias(false);
  };

  const etiquetaFiltro = OPCIONES_VENCIMIENTO.find((o) => o.value === filtroVencimiento);

  return (
    <div
      className="flex flex-wrap items-center gap-2 mb-4"
      role="toolbar"
      aria-label="Barra de herramientas del tablero"
    >
      {/* Búsqueda */}
      <div className="relative min-w-[190px] flex-1 max-w-md">
        <label htmlFor="buscar-tablero" className="sr-only">
          Buscar tarjetas por título o descripción
        </label>
        <span
          className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-tinta-suave"
          aria-hidden="true"
        >
          <svg width="14" height="14" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="8.5" cy="8.5" r="5.5" />
            <path d="M13 13l4 4" strokeLinecap="round" />
          </svg>
        </span>
        <input
          id="buscar-tablero"
          ref={busquedaRef}
          type="search"
          value={busqueda}
          onChange={(e) => onBuscar(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              e.stopPropagation();
              onBuscar("");
              (e.target as HTMLInputElement).blur();
            }
          }}
          placeholder="Buscar tarjetas… (f)"
          className="w-full rounded-lg border border-borde bg-fondo py-2 pl-8 pr-3 text-xs text-tinta placeholder-tinta-suave focus:border-acento focus:outline-none focus-visible:ring-2 focus-visible:ring-acento/40"
        />
      </div>

      {/* Contadores */}
      <div className="hidden items-center gap-3 text-[11px] text-tinta-suave sm:flex">
        <span className="inline-flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-red-500" aria-hidden="true" />
          {contadores.vencidas} vencida{contadores.vencidas === 1 ? "" : "s"}
        </span>
        <span>
          {hayFiltros
            ? `${contadores.visibles} de ${contadores.total}`
            : `${contadores.total} tarjeta${contadores.total === 1 ? "" : "s"}`}
        </span>
      </div>

      {/* Filtro por etiquetas */}
      <div className="relative" ref={etiquetasRef}>
        <button
          type="button"
          onClick={() => {
            setEtiquetasAbierto((v) => !v);
            setVencimientoAbierto(false);
            setFondoAbierto(false);
          }}
          aria-expanded={etiquetasAbierto}
          aria-haspopup="true"
          className={`flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs transition ${
            etiquetasSeleccionadas.length
              ? "border-acento/50 bg-acento/10 text-acento"
              : "border-borde text-tinta-suave hover:border-borde-fuerte hover:text-tinta"
          }`}
        >
          <span aria-hidden="true">🏷</span>
          {etiquetasSeleccionadas.length
            ? `Etiquetas (${etiquetasSeleccionadas.length})`
            : "Etiquetas"}
        </button>

        {etiquetasAbierto && (
          <div
            role="group"
            aria-label="Filtrar por etiquetas"
            className="absolute right-0 top-full z-30 mt-1 max-h-72 w-64 overflow-y-auto rounded-xl border border-borde bg-superficie p-2 shadow-xl"
          >
            <div className="mb-1.5 flex items-center justify-between px-1">
              <span className="text-xs font-semibold text-tinta">Filtrar por etiqueta</span>
              {etiquetasSeleccionadas.length > 0 && (
                <button
                  type="button"
                  onClick={() => onFiltrarEtiquetas([])}
                  className="text-[11px] text-acento hover:underline"
                >
                  Limpiar
                </button>
              )}
            </div>
            {etiquetas.length === 0 ? (
              <p className="px-1 py-2 text-[11px] text-tinta-suave">
                No hay etiquetas todavía. Créalas dentro de una tarjeta o pídele a Wilson
                etiquetas globales.
              </p>
            ) : (
              <ul className="space-y-1">
                {etiquetas.map((e) => {
                  const activa = etiquetasSeleccionadas.includes(e.id);
                  return (
                    <li key={e.id}>
                      <label className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-fondo">
                        <input
                          type="checkbox"
                          checked={activa}
                          onChange={() => toggleEtiqueta(e.id)}
                          className="accent-acento"
                        />
                        <span
                          className="inline-flex min-w-0 flex-1 items-center truncate rounded px-1.5 py-0.5 text-[10px] font-semibold"
                          style={{ backgroundColor: e.color, color: contrasteTexto(e.color) }}
                        >
                          {e.usuarioId ? "" : "◎ "}
                          {e.nombre}
                        </span>
                        <span className="shrink-0 text-[10px] text-tinta-suave">
                          {conteoPorEtiqueta[e.id] || 0}
                        </span>
                      </label>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        )}
      </div>

      {/* Filtro por vencimiento */}
      <div className="relative" ref={vencimientoRef}>
        <button
          type="button"
          onClick={() => {
            setVencimientoAbierto((v) => !v);
            setEtiquetasAbierto(false);
            setFondoAbierto(false);
          }}
          aria-expanded={vencimientoAbierto}
          aria-haspopup="true"
          className={`flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs transition ${
            filtroVencimiento
              ? "border-amber-500/50 bg-amber-500/10 text-amber-700"
              : "border-borde text-tinta-suave hover:border-borde-fuerte hover:text-tinta"
          }`}
        >
          <span aria-hidden="true">📅</span>
          {filtroVencimiento ? etiquetaFiltro?.label : "Vencimiento"}
        </button>

        {vencimientoAbierto && (
          <div
            role="group"
            aria-label="Filtrar por vencimiento"
            className="absolute right-0 top-full z-30 mt-1 w-52 rounded-xl border border-borde bg-superficie p-1.5 shadow-xl"
          >
            {OPCIONES_VENCIMIENTO.map((opcion) => (
              <button
                key={opcion.value ?? "todas"}
                type="button"
                onClick={() => {
                  onFiltrarVencimiento(opcion.value);
                  setVencimientoAbierto(false);
                }}
                className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs transition ${
                  filtroVencimiento === opcion.value
                    ? "bg-acento/10 font-medium text-acento"
                    : "text-tinta-suave hover:bg-fondo hover:text-tinta"
                }`}
              >
                <span>{opcion.label}</span>
                {opcion.value ? (
                  <span className="text-[10px] text-tinta-suave">
                    {conteoVencimiento[opcion.value]}
                  </span>
                ) : null}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Solo mías */}
      <label
        className={`flex cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-2 text-xs transition ${
          soloMias
            ? "border-blue-500/50 bg-blue-500/10 text-blue-700"
            : "border-borde text-tinta-suave hover:border-borde-fuerte hover:text-tinta"
        }`}
      >
        <input
          type="checkbox"
          checked={soloMias}
          onChange={(e) => onSoloMias(e.target.checked)}
          className="accent-blue-500"
        />
        Solo mías
      </label>

      {/* Fondo del tablero */}
      {onCambiarFondo && (
        <div className="relative" ref={fondoRef}>
          <button
            type="button"
            onClick={() => {
              setFondoAbierto((v) => !v);
              setEtiquetasAbierto(false);
              setVencimientoAbierto(false);
            }}
            aria-expanded={fondoAbierto}
            aria-haspopup="true"
            className={`flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs transition ${
              fondo
                ? "border-acento/50 bg-acento/10 text-acento"
                : "border-borde text-tinta-suave hover:border-borde-fuerte hover:text-tinta"
            }`}
          >
            <span aria-hidden="true">🎨</span>
            Fondo
          </button>

          {fondoAbierto && (
            <div
              role="group"
              aria-label="Personalizar fondo del tablero"
              className="absolute right-0 top-full z-30 mt-1 w-72 rounded-xl border border-borde bg-superficie p-3 shadow-xl"
            >
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-tinta">Fondo del tablero</span>
                {fondo ? (
                  <button
                    type="button"
                    onClick={() => {
                      aplicarFondo(null);
                      setFondoAbierto(false);
                    }}
                    className="text-[11px] text-acento hover:underline"
                  >
                    Quitar fondo
                  </button>
                ) : null}
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {FONDOS_TABLERO.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => aplicarFondo(f.id)}
                    title={f.nombre}
                    aria-label={`Fondo ${f.nombre}`}
                    aria-pressed={fondo === f.id}
                    className={`h-9 rounded-lg border-2 transition ${
                      fondo === f.id
                        ? "border-tinta"
                        : "border-transparent hover:border-borde-fuerte"
                    }`}
                    style={{ backgroundImage: f.css }}
                  />
                ))}
              </div>
              <div className="mt-2.5 flex items-center gap-1.5">
                <label htmlFor="fondo-color" className="sr-only">
                  Color de fondo
                </label>
                <input
                  id="fondo-color"
                  type="color"
                  value={fondoColor}
                  onChange={(e) => setFondoColor(e.target.value)}
                  className="h-8 w-10 cursor-pointer rounded border border-borde bg-fondo p-0.5"
                />
                <button
                  type="button"
                  onClick={() => aplicarFondo(fondoColor)}
                  className="rounded-lg border border-borde px-2.5 py-1.5 text-[11px] font-medium text-tinta-suave hover:border-borde-fuerte hover:text-tinta"
                >
                  Aplicar color
                </button>
              </div>
              <div className="mt-2 flex items-center gap-1.5">
                <label htmlFor="fondo-url" className="sr-only">
                  URL de imagen para el fondo
                </label>
                <input
                  id="fondo-url"
                  type="url"
                  value={fondoUrl}
                  onChange={(e) => {
                    setFondoUrl(e.target.value);
                    if (fondoError) setFondoError("");
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      aplicarFondo(fondoUrl);
                    }
                  }}
                  placeholder="Imagen (https://…)"
                  className="min-w-0 flex-1 rounded-lg border border-borde bg-fondo px-2.5 py-1.5 text-[11px] text-tinta placeholder-tinta-suave focus:border-acento focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => aplicarFondo(fondoUrl)}
                  disabled={!fondoUrl.trim()}
                  className="rounded-lg bg-acento px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-acento-hover disabled:opacity-40"
                >
                  Aplicar
                </button>
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <label
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-borde px-2.5 py-1.5 text-[11px] font-medium text-tinta transition hover:border-acento/60 hover:bg-acento/5 focus-within:ring-2 focus-within:ring-acento/40 ${
                    fondoSubiendo ? "pointer-events-none opacity-50" : ""
                  }`}
                >
                  <span aria-hidden="true">📁</span>
                  {fondoSubiendo ? "Procesando…" : "Subir imagen local"}
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/gif"
                    className="sr-only"
                    disabled={fondoSubiendo}
                    onChange={subirFondoArchivo}
                    aria-label="Subir imagen local para el fondo del tablero"
                  />
                </label>
                <span className="text-[10px] text-tinta-suave">
                  PNG, JPG, WebP o GIF
                </span>
              </div>
              {fondoError ? (
                <p className="mt-1 text-[10px] text-red-700" role="alert">
                  {fondoError}
                </p>
              ) : null}
            </div>
          )}
        </div>
      )}

      {/* Vista tablero / lista */}
      <div
        className="flex overflow-hidden rounded-lg border border-borde"
        role="group"
        aria-label="Vista del tablero"
      >
        <button
          type="button"
          onClick={() => onVista("tablero")}
          aria-pressed={vista === "tablero"}
          className={`px-3 py-2 text-xs transition ${
            vista === "tablero"
              ? "bg-acento font-semibold text-white"
              : "text-tinta-suave hover:bg-fondo hover:text-tinta"
          }`}
        >
          Tablero
        </button>
        <button
          type="button"
          onClick={() => onVista("lista")}
          aria-pressed={vista === "lista"}
          className={`px-3 py-2 text-xs transition ${
            vista === "lista"
              ? "bg-acento font-semibold text-white"
              : "text-tinta-suave hover:bg-fondo hover:text-tinta"
          }`}
        >
          Lista
        </button>
      </div>

      {hayFiltros && (
        <button
          type="button"
          onClick={limpiar}
          className="rounded-lg border border-borde px-3 py-2 text-xs text-tinta-suave transition hover:border-red-500/50 hover:text-red-700"
        >
          Limpiar filtros
        </button>
      )}

      <button
        type="button"
        onClick={onNuevaTarjeta}
        className="shrink-0 rounded-lg bg-acento px-4 py-2 text-xs font-semibold text-white transition hover:bg-acento-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-acento/50"
      >
        ＋ Nueva tarjeta
      </button>
    </div>
  );
}
