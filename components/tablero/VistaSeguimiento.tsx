"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { Hito } from "@/lib/proyectos-db";
import type {
  ColumnaTablero,
  EtiquetaProyecto,
  TableroSeguimiento,
  TarjetaTablero,
} from "@/lib/tablero-tipos";
import {
  esColumnaHecha,
  estaVencida,
  fechaCortaTablero,
  iniciales,
} from "@/lib/tablero-utils";
import { EtiquetaChip } from "./EtiquetaChip";
import { TarjetaDetalle } from "./TarjetaDetalle";

/** Llamadas a la API de comentarios con la sesión de Wilson (owner). */
async function apiComentario(
  metodo: "POST" | "PATCH" | "DELETE",
  cuerpo: {
    proyectoId: string;
    tarjetaId: string;
    comentarioId?: string;
    accion?: string;
    texto?: string;
  }
): Promise<boolean> {
  try {
    const url =
      metodo === "DELETE"
        ? `/api/panel/tablero/comentarios?proyectoId=${encodeURIComponent(
            cuerpo.proyectoId
          )}&tarjetaId=${encodeURIComponent(cuerpo.tarjetaId)}&comentarioId=${encodeURIComponent(
            cuerpo.comentarioId || ""
          )}`
        : "/api/panel/tablero/comentarios";
    const res = await fetch(url, {
      method: metodo,
      headers: { "Content-Type": "application/json" },
      body: metodo === "DELETE" ? undefined : JSON.stringify(cuerpo),
    });
    return res.ok;
  } catch {
    return false;
  }
}
import type { ProyectoResumenTablero } from "./PanelHitosMacro";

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

interface VistaSeguimientoProps {
  proyectos: ProyectoResumenTablero[];
  onToast: (msg: string) => void;
}

interface RespuestaSeguimiento {
  error?: string;
  configured?: boolean;
  seguimientos?: TableroSeguimiento[];
  etiquetas?: EtiquetaProyecto[];
  etiqueta?: EtiquetaProyecto;
}

interface TarjetaConOrigen {
  tarjeta: TarjetaTablero;
  seguimiento: TableroSeguimiento;
  columna?: ColumnaTablero;
}

interface Contadores {
  total: number;
  enCurso: number;
  vencidas: number;
  completadas: number;
}

function contarTarjetas(seguimiento: TableroSeguimiento): Contadores {
  const colPorId = new Map(seguimiento.columnas.map((c) => [c.id, c]));
  const c: Contadores = { total: 0, enCurso: 0, vencidas: 0, completadas: 0 };
  for (const t of seguimiento.tarjetas) {
    c.total += 1;
    const col = colPorId.get(t.columnaId);
    const hecha = !!col && esColumnaHecha(col.titulo);
    const completada = hecha || !!t.fechaCompletada;
    if (completada) {
      c.completadas += 1;
    } else {
      c.enCurso += 1;
      if (estaVencida(t.fechaVence)) c.vencidas += 1;
    }
  }
  return c;
}

function sumarContadores(lista: Contadores[]): Contadores {
  return lista.reduce<Contadores>(
    (acc, c) => ({
      total: acc.total + c.total,
      enCurso: acc.enCurso + c.enCurso,
      vencidas: acc.vencidas + c.vencidas,
      completadas: acc.completadas + c.completadas,
    }),
    { total: 0, enCurso: 0, vencidas: 0, completadas: 0 }
  );
}

function ContadorChip({
  valor,
  etiqueta,
  clase,
}: {
  valor: number;
  etiqueta: string;
  clase: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${clase}`}
    >
      <span className="tabular-nums">{valor}</span>
      <span className="font-normal opacity-80">{etiqueta}</span>
    </span>
  );
}

function FilaTarjeta({
  item,
  mostrarColaborador,
  onAbrir,
}: {
  item: TarjetaConOrigen;
  mostrarColaborador?: boolean;
  onAbrir: (item: TarjetaConOrigen) => void;
}) {
  const { tarjeta, seguimiento, columna } = item;
  const etiquetasPorId = useMemo(
    () => new Map(seguimiento.etiquetas.map((e) => [e.id, e])),
    [seguimiento.etiquetas]
  );
  const hecha =
    (!!columna && esColumnaHecha(columna.titulo)) || !!tarjeta.fechaCompletada;
  const vencida = !hecha && estaVencida(tarjeta.fechaVence);
  const etiquetas = tarjeta.etiquetas
    .map((id) => etiquetasPorId.get(id))
    .filter((e): e is EtiquetaProyecto => Boolean(e));
  const hechos = tarjeta.checklist.filter((c) => c.hecho).length;

  return (
    <li>
      <button
        type="button"
        onClick={() => onAbrir(item)}
        className="flex w-full items-start gap-2 rounded-xl border border-borde bg-fondo px-2.5 py-2 text-left transition hover:border-borde-fuerte focus:outline-none focus-visible:ring-2 focus-visible:ring-acento"
      >
        <div className="min-w-0 flex-1">
          {etiquetas.length > 0 && (
            <div className="mb-1 flex flex-wrap gap-1">
              {etiquetas.slice(0, 4).map((e) => (
                <EtiquetaChip
                  key={e.id}
                  nombre={e.nombre}
                  color={e.color}
                  global={!e.usuarioId}
                  pequena
                />
              ))}
            </div>
          )}
          <p className="break-words text-xs font-medium text-tinta">{tarjeta.titulo}</p>
          <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[10px] text-tinta-suave">
            {mostrarColaborador ? (
              <span className="rounded bg-tinta/10 px-1.5 py-0.5 font-medium text-tinta">
                {seguimiento.colaborador.nombre}
              </span>
            ) : null}
            {columna ? (
              <span className="inline-flex items-center gap-1">
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: columna.color || "#64748b" }}
                  aria-hidden="true"
                />
                {columna.titulo}
              </span>
            ) : null}
            {tarjeta.fechaVence ? (
              <span
                className={
                  vencida
                    ? "rounded bg-red-500/15 px-1.5 py-0.5 font-semibold text-red-700"
                    : ""
                }
              >
                📅 {fechaCortaTablero(tarjeta.fechaVence)}
                {vencida ? " · vencida" : ""}
              </span>
            ) : null}
            {tarjeta.checklist.length > 0 ? (
              <span>
                ☑ {hechos}/{tarjeta.checklist.length}
              </span>
            ) : null}
            {tarjeta.adjuntos.length > 0 ? <span>📎 {tarjeta.adjuntos.length}</span> : null}
            {tarjeta.comentarios.length > 0 ? (
              <span>💬 {tarjeta.comentarios.length}</span>
            ) : null}
          </div>
        </div>
        {tarjeta.asignadoA ? (
          <span
            className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-acento/15 text-[9px] font-bold text-acento"
            aria-hidden="true"
          >
            {iniciales(seguimiento.colaborador.nombre)}
          </span>
        ) : null}
      </button>
    </li>
  );
}

export function VistaSeguimiento({ proyectos, onToast }: VistaSeguimientoProps) {
  const [proyectoId, setProyectoId] = useState<string>("");
  const [agrupacion, setAgrupacion] = useState<"colaborador" | "hito">("colaborador");
  const [seguimientos, setSeguimientos] = useState<TableroSeguimiento[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [abierta, setAbierta] = useState<TarjetaConOrigen | null>(null);

  // Gestor de etiquetas globales (solo con un proyecto concreto seleccionado)
  const [etiquetasProyecto, setEtiquetasProyecto] = useState<EtiquetaProyecto[]>([]);
  const [gestorAbierto, setGestorAbierto] = useState(false);
  const [nuevaNombre, setNuevaNombre] = useState("");
  const [nuevaColor, setNuevaColor] = useState("#6366f1");
  const [editandoId, setEditandoId] = useState<string | null>(null);
  const [edicionNombre, setEdicionNombre] = useState("");
  const [edicionColor, setEdicionColor] = useState("#6366f1");
  const [ocupado, setOcupado] = useState(false);

  const cargar = useCallback(async (pid: string) => {
    setCargando(true);
    setError("");
    try {
      const query = pid ? `?proyectoId=${encodeURIComponent(pid)}` : "";
      const res = await fetch(`/api/panel/tablero/seguimiento${query}`, { cache: "no-store" });
      const data = (await res.json().catch(() => null)) as RespuestaSeguimiento | null;
      if (!res.ok || !data) {
        setError(data?.error || "No se pudo cargar el seguimiento.");
        setSeguimientos([]);
        return;
      }
      setSeguimientos(data.seguimientos || []);
    } catch {
      setError("Error de conexión al cargar el seguimiento.");
      setSeguimientos([]);
    } finally {
      setCargando(false);
    }
  }, []);

  const cargarEtiquetas = useCallback(async (pid: string) => {
    if (!pid) {
      setEtiquetasProyecto([]);
      return;
    }
    try {
      const res = await fetch(
        `/api/panel/tablero/etiquetas?proyectoId=${encodeURIComponent(pid)}`,
        { cache: "no-store" }
      );
      const data = (await res.json().catch(() => null)) as RespuestaSeguimiento | null;
      if (res.ok && data) {
        setEtiquetasProyecto(data.etiquetas || []);
      }
    } catch {
      // el gestor mostrará la lista vacía; el seguimiento sigue funcionando
    }
  }, []);

  useEffect(() => {
    void cargar(proyectoId);
  }, [proyectoId, cargar]);

  useEffect(() => {
    setGestorAbierto(false);
    setEditandoId(null);
    void cargarEtiquetas(proyectoId);
  }, [proyectoId, cargarEtiquetas]);

  const totales = useMemo(
    () => sumarContadores(seguimientos.map(contarTarjetas)),
    [seguimientos]
  );

  const etiquetasGlobales = useMemo(
    () => etiquetasProyecto.filter((e) => !e.usuarioId),
    [etiquetasProyecto]
  );
  const etiquetasPersonales = useMemo(
    () => etiquetasProyecto.filter((e) => !!e.usuarioId),
    [etiquetasProyecto]
  );

  const crearEtiqueta = async () => {
    const nombre = nuevaNombre.replace(/\s+/g, " ").trim().slice(0, 40);
    if (!nombre || !proyectoId || ocupado) return;
    setOcupado(true);
    try {
      const res = await fetch("/api/panel/tablero/etiquetas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ proyectoId, nombre, color: nuevaColor }),
      });
      const data = (await res.json().catch(() => null)) as RespuestaSeguimiento | null;
      if (!res.ok || !data?.etiqueta) {
        onToast(data?.error || "No se pudo crear la etiqueta global.");
        return;
      }
      const nueva = data.etiqueta;
      setEtiquetasProyecto((prev) => [...prev, nueva]);
      setSeguimientos((prev) =>
        prev.map((s) =>
          s.proyectoId === proyectoId ? { ...s, etiquetas: [...s.etiquetas, nueva] } : s
        )
      );
      setNuevaNombre("");
      onToast("Etiqueta global creada");
    } catch {
      onToast("Error de conexión al crear la etiqueta.");
    } finally {
      setOcupado(false);
    }
  };

  const guardarEdicionEtiqueta = async (id: string) => {
    const nombre = edicionNombre.replace(/\s+/g, " ").trim().slice(0, 40);
    if (!nombre || !proyectoId || ocupado) return;
    setOcupado(true);
    try {
      const res = await fetch("/api/panel/tablero/etiquetas", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ proyectoId, id, nombre, color: edicionColor }),
      });
      const data = (await res.json().catch(() => null)) as RespuestaSeguimiento | null;
      if (!res.ok || !data?.etiqueta) {
        onToast(data?.error || "No se pudo actualizar la etiqueta.");
        return;
      }
      const editada = data.etiqueta;
      setEtiquetasProyecto((prev) => prev.map((e) => (e.id === editada.id ? editada : e)));
      setSeguimientos((prev) =>
        prev.map((s) =>
          s.proyectoId === proyectoId
            ? {
                ...s,
                etiquetas: s.etiquetas.map((e) => (e.id === editada.id ? editada : e)),
              }
            : s
        )
      );
      setEditandoId(null);
      onToast("Etiqueta global actualizada");
    } catch {
      onToast("Error de conexión al actualizar la etiqueta.");
    } finally {
      setOcupado(false);
    }
  };

  const eliminarEtiqueta = async (etiqueta: EtiquetaProyecto) => {
    if (!proyectoId) return;
    if (
      !window.confirm(
        `¿Eliminar la etiqueta global «${etiqueta.nombre}»? Desaparecerá de las tarjetas de todos los colaboradores.`
      )
    ) {
      return;
    }
    setOcupado(true);
    try {
      const res = await fetch(
        `/api/panel/tablero/etiquetas?proyectoId=${encodeURIComponent(
          proyectoId
        )}&id=${encodeURIComponent(etiqueta.id)}`,
        { method: "DELETE" }
      );
      const data = (await res.json().catch(() => null)) as RespuestaSeguimiento | null;
      if (!res.ok) {
        onToast(data?.error || "No se pudo eliminar la etiqueta.");
        return;
      }
      setEtiquetasProyecto((prev) => prev.filter((e) => e.id !== etiqueta.id));
      setSeguimientos((prev) =>
        prev.map((s) =>
          s.proyectoId === proyectoId
            ? {
                ...s,
                etiquetas: s.etiquetas.filter((e) => e.id !== etiqueta.id),
                tarjetas: s.tarjetas.map((t) => ({
                  ...t,
                  etiquetas: t.etiquetas.filter((x) => x !== etiqueta.id),
                })),
              }
            : s
        )
      );
      onToast("Etiqueta global eliminada");
    } catch {
      onToast("Error de conexión al eliminar la etiqueta.");
    } finally {
      setOcupado(false);
    }
  };

  // Agrupación por hito macro: proyecto → hito → tarjetas (de todos los tableros)
  const gruposPorHito = useMemo(() => {
    if (agrupacion !== "hito") return [];
    const porProyecto = new Map<
      string,
      {
        proyectoId: string;
        proyectoNombre: string;
        hitos: Hito[];
        items: TarjetaConOrigen[];
      }
    >();
    for (const s of seguimientos) {
      let g = porProyecto.get(s.proyectoId);
      if (!g) {
        g = {
          proyectoId: s.proyectoId,
          proyectoNombre: s.proyectoNombre,
          hitos: s.hitosMacro,
          items: [],
        };
        porProyecto.set(s.proyectoId, g);
      }
      if (g.hitos.length === 0 && s.hitosMacro.length > 0) g.hitos = s.hitosMacro;
      const colPorId = new Map(s.columnas.map((c) => [c.id, c]));
      for (const t of s.tarjetas) {
        g.items.push({ tarjeta: t, seguimiento: s, columna: colPorId.get(t.columnaId) });
      }
    }
    return Array.from(porProyecto.values()).map((g) => {
      const conHito = new Map<string, TarjetaConOrigen[]>();
      const sinHito: TarjetaConOrigen[] = [];
      const idsHitos = new Set(g.hitos.map((h) => h.id));
      for (const item of g.items) {
        const hid = item.tarjeta.hitoMacroId;
        if (hid && idsHitos.has(hid)) {
          const lista = conHito.get(hid) || [];
          lista.push(item);
          conHito.set(hid, lista);
        } else {
          sinHito.push(item);
        }
      }
      return {
        ...g,
        secciones: [
          ...g.hitos.map((h) => ({
            id: h.id,
            titulo: h.titulo,
            estado: h.estado,
            items: conHito.get(h.id) || [],
          })),
          { id: "__sin_hito__", titulo: "Sin hito macro vinculado", estado: "", items: sinHito },
        ].filter((sec) => sec.items.length > 0 || sec.id !== "__sin_hito__"),
      };
    });
  }, [agrupacion, seguimientos]);

  const detalle = abierta
    ? (() => {
        const s = seguimientos.find((x) => x.tablero.id === abierta.seguimiento.tablero.id);
        const tarjetaActual = s?.tarjetas.find((t) => t.id === abierta.tarjeta.id);
        if (!s || !tarjetaActual) return null;
        return { seguimiento: s, tarjeta: tarjetaActual };
      })()
    : null;

  return (
    <div>
      {/* Cabecera: selector y contadores */}
      <div className="mb-4 flex flex-wrap items-end gap-x-4 gap-y-2">
        <label className="flex flex-col gap-1 text-[11px] font-medium text-tinta-suave">
          Proyecto
          <select
            value={proyectoId}
            onChange={(e) => setProyectoId(e.target.value)}
            className="min-w-[200px] rounded-lg border border-borde bg-fondo px-2.5 py-1.5 text-xs font-semibold text-tinta focus:border-acento focus:outline-none"
          >
            <option value="">Todos los proyectos</option>
            {proyectos.map((p) => (
              <option key={p.id} value={p.id}>
                {p.nombre}
              </option>
            ))}
          </select>
        </label>

        <div className="flex flex-wrap items-center gap-1.5" aria-label="Resumen de seguimiento">
          <ContadorChip
            valor={totales.total}
            etiqueta="total"
            clase="bg-tinta/10 text-tinta"
          />
          <ContadorChip
            valor={totales.enCurso}
            etiqueta="en curso"
            clase="bg-blue-500/15 text-blue-700"
          />
          <ContadorChip
            valor={totales.vencidas}
            etiqueta="vencidas"
            clase={
              totales.vencidas > 0
                ? "bg-red-500/15 text-red-700"
                : "bg-tinta/10 text-tinta-suave"
            }
          />
          <ContadorChip
            valor={totales.completadas}
            etiqueta="completadas"
            clase="bg-green-500/15 text-green-700"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            className="flex overflow-hidden rounded-lg border border-borde"
            role="group"
            aria-label="Agrupación del seguimiento"
          >
            <button
              type="button"
              onClick={() => setAgrupacion("colaborador")}
              aria-pressed={agrupacion === "colaborador"}
              className={`px-3 py-1.5 text-xs transition ${
                agrupacion === "colaborador"
                  ? "bg-acento font-semibold text-white"
                  : "text-tinta-suave hover:bg-fondo hover:text-tinta"
              }`}
            >
              Por colaborador
            </button>
            <button
              type="button"
              onClick={() => setAgrupacion("hito")}
              aria-pressed={agrupacion === "hito"}
              className={`px-3 py-1.5 text-xs transition ${
                agrupacion === "hito"
                  ? "bg-acento font-semibold text-white"
                  : "text-tinta-suave hover:bg-fondo hover:text-tinta"
              }`}
            >
              Por hito macro
            </button>
          </div>

          <button
            type="button"
            onClick={() => void cargar(proyectoId)}
            disabled={cargando}
            className="rounded-lg border border-borde px-3 py-1.5 text-xs text-tinta-suave transition hover:border-borde-fuerte hover:text-tinta disabled:opacity-50"
          >
            Actualizar
          </button>
        </div>
      </div>

      <p className="mb-4 rounded-lg border border-borde bg-superficie/70 px-3 py-2 text-[11px] leading-relaxed text-tinta-suave">
        Seguimiento en <strong className="text-tinta">solo lectura</strong>: ves el avance de los
        tableros personales de tus colaboradores. Puedes <strong className="text-tinta">comentar y
        reaccionar</strong> en cualquier tarjeta para dar feedback, pero no editar su contenido ni
        moverla: el tablero sigue siendo del colaborador. Los hitos macro que definiste aparecen
        con las tarjetas que cada colaborador vinculó a ellos.
      </p>

      {cargando ? (
        <div className="space-y-3" aria-busy="true" aria-live="polite">
          {[0, 1].map((i) => (
            <div
              key={i}
              className="h-36 animate-pulse rounded-2xl border border-borde bg-superficie/60"
            />
          ))}
          <span className="sr-only">Cargando seguimiento…</span>
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-red-500/40 bg-red-500/5 px-4 py-6 text-center">
          <p className="text-xs text-red-700">{error}</p>
          <button
            type="button"
            onClick={() => void cargar(proyectoId)}
            className="mt-3 rounded-lg bg-acento px-4 py-2 text-xs font-semibold text-white hover:bg-acento-hover"
          >
            Reintentar
          </button>
        </div>
      ) : seguimientos.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-borde px-4 py-12 text-center">
          <p className="text-sm text-tinta-suave">
            {proyectoId
              ? "Ningún colaborador ha empezado a usar su tablero en este proyecto todavía."
              : "Todavía no hay tableros de colaboradores. Cuando un colaborador abra «Mi tablero» en un proyecto asignado, aparecerá aquí."}
          </p>
        </div>
      ) : agrupacion === "colaborador" ? (
        <div className="space-y-4">
          {seguimientos.map((s) => {
            const c = contarTarjetas(s);
            const colPorId = new Map(s.columnas.map((x) => [x.id, x]));
            const ordenadas = [...s.columnas].sort(
              (a, b) => a.orden - b.orden || Number(a.id) - Number(b.id)
            );
            const sinColumna = s.tarjetas.filter((t) => !colPorId.has(t.columnaId));
            return (
              <section
                key={s.tablero.id}
                aria-label={`Tablero de ${s.colaborador.nombre} en ${s.proyectoNombre}`}
                className="rounded-2xl border border-borde bg-superficie/80 p-3 sm:p-4"
              >
                <header className="mb-3 flex flex-wrap items-center gap-2">
                  <span
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-acento/15 text-xs font-bold text-acento"
                    aria-hidden="true"
                  >
                    {iniciales(s.colaborador.nombre)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate text-sm font-semibold text-tinta">
                      {s.colaborador.nombre}
                    </h3>
                    <p className="truncate text-[11px] text-tinta-suave">
                      {s.proyectoNombre} · {s.colaborador.email}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <ContadorChip
                      valor={c.total}
                      etiqueta="totales"
                      clase="bg-tinta/10 text-tinta"
                    />
                    <ContadorChip
                      valor={c.enCurso}
                      etiqueta="en curso"
                      clase="bg-blue-500/15 text-blue-700"
                    />
                    <ContadorChip
                      valor={c.vencidas}
                      etiqueta="vencidas"
                      clase={
                        c.vencidas > 0
                          ? "bg-red-500/15 text-red-700"
                          : "bg-tinta/10 text-tinta-suave"
                      }
                    />
                    <ContadorChip
                      valor={c.completadas}
                      etiqueta="completadas"
                      clase="bg-green-500/15 text-green-700"
                    />
                  </div>
                </header>

                <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
                  {ordenadas.map((col) => {
                    const tarjetas = s.tarjetas.filter((t) => t.columnaId === col.id);
                    const hecha = esColumnaHecha(col.titulo);
                    const sobreWip = !!col.wipLimit && tarjetas.length > col.wipLimit;
                    return (
                      <div
                        key={col.id}
                        className="rounded-xl border border-t-4 border-borde bg-fondo/60 p-2"
                        style={{ borderTopColor: col.color || "#64748b" }}
                      >
                        <div className="mb-1.5 flex items-center justify-between gap-2 px-1">
                          <h4 className="truncate text-[11px] font-semibold uppercase tracking-wide text-tinta">
                            {col.titulo}
                          </h4>
                          <span
                            className={`shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${
                              sobreWip || (hecha && tarjetas.length === 0)
                                ? "bg-red-500/15 text-red-700"
                                : "bg-tinta/10 text-tinta-suave"
                            }`}
                          >
                            {tarjetas.length}
                            {col.wipLimit ? `/${col.wipLimit}` : ""}
                          </span>
                        </div>
                        {tarjetas.length === 0 ? (
                          <p className="px-1 py-2 text-[11px] text-tinta-suave">Sin tarjetas.</p>
                        ) : (
                          <ul className="space-y-1.5">
                            {tarjetas.map((t) => (
                              <FilaTarjeta
                                key={t.id}
                                item={{ tarjeta: t, seguimiento: s, columna: col }}
                                onAbrir={setAbierta}
                              />
                            ))}
                          </ul>
                        )}
                      </div>
                    );
                  })}
                  {sinColumna.length > 0 && (
                    <div className="rounded-xl border border-borde bg-fondo/60 p-2">
                      <h4 className="mb-1.5 px-1 text-[11px] font-semibold uppercase tracking-wide text-tinta">
                        Sin columna
                      </h4>
                      <ul className="space-y-1.5">
                        {sinColumna.map((t) => (
                          <FilaTarjeta
                            key={t.id}
                            item={{ tarjeta: t, seguimiento: s }}
                            onAbrir={setAbierta}
                          />
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </section>
            );
          })}
        </div>
      ) : (
        <div className="space-y-4">
          {gruposPorHito.map((g) => (
            <section
              key={g.proyectoId}
              aria-label={`Seguimiento por hito macro de ${g.proyectoNombre}`}
              className="rounded-2xl border border-borde bg-superficie/80 p-3 sm:p-4"
            >
              <h3 className="mb-3 text-sm font-semibold text-tinta">{g.proyectoNombre}</h3>
              <div className="space-y-3">
                {g.secciones.map((sec) => (
                  <div
                    key={sec.id}
                    className="rounded-xl border border-borde bg-fondo/60 p-2.5"
                  >
                    <div className="mb-2 flex flex-wrap items-center gap-2">
                      <h4 className="text-xs font-semibold text-tinta">
                        {sec.id === "__sin_hito__" ? sec.titulo : `🎯 ${sec.titulo}`}
                      </h4>
                      <span className="rounded-full bg-tinta/10 px-2 py-0.5 text-[10px] font-semibold text-tinta-suave">
                        {sec.items.length} tarjeta{sec.items.length === 1 ? "" : "s"}
                      </span>
                    </div>
                    {sec.items.length === 0 ? (
                      <p className="text-[11px] text-tinta-suave">
                        Ningún colaborador ha vinculado tarjetas a este hito todavía.
                      </p>
                    ) : (
                      <ul className="grid gap-1.5 md:grid-cols-2 xl:grid-cols-3">
                        {sec.items.map((item) => (
                          <FilaTarjeta
                            key={`${item.seguimiento.tablero.id}-${item.tarjeta.id}`}
                            item={item}
                            mostrarColaborador
                            onAbrir={setAbierta}
                          />
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      {/* Gestor de etiquetas globales del proyecto */}
      <section
        aria-label="Etiquetas globales del proyecto"
        className="mt-6 rounded-2xl border border-borde bg-superficie/80 p-3 sm:p-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wide text-tinta">
              Etiquetas globales del proyecto
            </h3>
            <p className="mt-0.5 text-[11px] text-tinta-suave">
              Las etiquetas globales las creas tú y las ven todos los colaboradores del
              proyecto (marcadas con ◎). Las personales las crea cada colaborador.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setGestorAbierto((v) => !v)}
            aria-expanded={gestorAbierto}
            disabled={!proyectoId}
            className="rounded-lg border border-borde px-3 py-1.5 text-xs text-tinta-suave transition hover:border-borde-fuerte hover:text-tinta disabled:opacity-40"
          >
            {proyectoId
              ? gestorAbierto
                ? "Ocultar etiquetas"
                : `Gestionar etiquetas (${etiquetasGlobales.length})`
              : "Elige un proyecto para gestionar etiquetas"}
          </button>
        </div>

        {gestorAbierto && proyectoId && (
          <div className="mt-3 space-y-3">
            {etiquetasGlobales.length === 0 ? (
              <p className="text-[11px] text-tinta-suave">
                Aún no hay etiquetas globales en este proyecto.
              </p>
            ) : (
              <ul className="space-y-1.5">
                {etiquetasGlobales.map((e) => {
                  const enEdicion = editandoId === e.id;
                  return (
                    <li
                      key={e.id}
                      className="flex flex-wrap items-center gap-2 rounded-xl border border-borde bg-fondo px-2.5 py-2"
                    >
                      {enEdicion ? (
                        <>
                          <input
                            type="text"
                            value={edicionNombre}
                            maxLength={40}
                            onChange={(ev) => setEdicionNombre(ev.target.value)}
                            aria-label="Nombre de la etiqueta global"
                            className="min-w-[140px] flex-1 rounded-lg border border-borde bg-superficie px-2 py-1 text-xs text-tinta focus:border-acento focus:outline-none"
                          />
                          <input
                            type="color"
                            value={edicionColor}
                            onChange={(ev) => setEdicionColor(ev.target.value)}
                            aria-label="Color de la etiqueta global"
                            className="h-7 w-8 cursor-pointer rounded border border-borde bg-transparent p-0"
                          />
                          <button
                            type="button"
                            onClick={() => void guardarEdicionEtiqueta(e.id)}
                            disabled={ocupado || !edicionNombre.trim()}
                            className="rounded-lg bg-acento px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-acento-hover disabled:opacity-40"
                          >
                            Guardar
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditandoId(null)}
                            className="rounded-lg px-2 py-1 text-[11px] text-tinta-suave hover:bg-tinta/10"
                          >
                            Cancelar
                          </button>
                        </>
                      ) : (
                        <>
                          <EtiquetaChip nombre={e.nombre} color={e.color} global pequena />
                          <span className="flex-1" />
                          <button
                            type="button"
                            onClick={() => {
                              setEditandoId(e.id);
                              setEdicionNombre(e.nombre);
                              setEdicionColor(e.color);
                            }}
                            className="rounded px-2 py-1 text-[11px] text-tinta-suave hover:bg-tinta/10 hover:text-tinta"
                          >
                            Editar
                          </button>
                          <button
                            type="button"
                            onClick={() => void eliminarEtiqueta(e)}
                            className="rounded px-2 py-1 text-[11px] text-tinta-suave hover:bg-red-500/10 hover:text-red-700"
                          >
                            Eliminar
                          </button>
                        </>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}

            <div className="flex flex-wrap items-center gap-2 rounded-xl border border-dashed border-borde p-2.5">
              <label htmlFor="nueva-etiqueta-global" className="sr-only">
                Nombre de la nueva etiqueta global
              </label>
              <input
                id="nueva-etiqueta-global"
                type="text"
                value={nuevaNombre}
                maxLength={40}
                onChange={(ev) => setNuevaNombre(ev.target.value)}
                onKeyDown={(ev) => {
                  if (ev.key === "Enter") {
                    ev.preventDefault();
                    void crearEtiqueta();
                  }
                }}
                placeholder="Nueva etiqueta global…"
                className="min-w-[160px] flex-1 rounded-lg border border-borde bg-fondo px-2.5 py-1.5 text-xs text-tinta placeholder-tinta-suave focus:border-acento focus:outline-none"
              />
              <div className="flex items-center gap-1">
                {COLORES_ETIQUETA.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setNuevaColor(c)}
                    aria-label={`Color ${c}`}
                    aria-pressed={nuevaColor === c}
                    className={`h-4 w-4 rounded-full border transition ${
                      nuevaColor === c ? "scale-110 border-tinta" : "border-transparent"
                    }`}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
              <button
                type="button"
                onClick={() => void crearEtiqueta()}
                disabled={ocupado || !nuevaNombre.trim()}
                className="rounded-lg bg-acento px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-acento-hover disabled:opacity-40"
              >
                Crear global
              </button>
            </div>

            {etiquetasPersonales.length > 0 && (
              <p className="text-[10px] text-tinta-suave">
                Los colaboradores han creado {etiquetasPersonales.length} etiqueta
                {etiquetasPersonales.length === 1 ? "" : "s"} personal
                {etiquetasPersonales.length === 1 ? "" : "es"} en este proyecto (solo
                visibles para cada uno de ellos).
              </p>
            )}
          </div>
        )}
      </section>

      {detalle && (
        <TarjetaDetalle
          tarjeta={detalle.tarjeta}
          columna={detalle.seguimiento.columnas.find(
            (c) => c.id === detalle.tarjeta.columnaId
          )}
          columnas={detalle.seguimiento.columnas}
          etiquetas={detalle.seguimiento.etiquetas}
          hitosMacro={detalle.seguimiento.hitosMacro}
          usuarios={[detalle.seguimiento.colaborador]}
          usuarioActualId="owner"
          soloLectura
          puedeComentar
          onCerrar={() => setAbierta(null)}
          onAgregarComentario={async (texto) => {
            const ok = await apiComentario("POST", {
              proyectoId: detalle.seguimiento.proyectoId,
              tarjetaId: detalle.tarjeta.id,
              texto,
            });
            if (ok) await cargar(proyectoId);
            return ok;
          }}
          onReaccionar={async (comentarioId) => {
            const ok = await apiComentario("PATCH", {
              proyectoId: detalle.seguimiento.proyectoId,
              tarjetaId: detalle.tarjeta.id,
              comentarioId,
              accion: "reaccion",
            });
            if (ok) await cargar(proyectoId);
            return ok;
          }}
          onEditarComentario={async (comentarioId, texto) => {
            const ok = await apiComentario("PATCH", {
              proyectoId: detalle.seguimiento.proyectoId,
              tarjetaId: detalle.tarjeta.id,
              comentarioId,
              accion: "editar",
              texto,
            });
            if (ok) await cargar(proyectoId);
            return ok;
          }}
          onEliminarComentario={async (comentarioId) => {
            const ok = await apiComentario("DELETE", {
              proyectoId: detalle.seguimiento.proyectoId,
              tarjetaId: detalle.tarjeta.id,
              comentarioId,
            });
            if (ok) await cargar(proyectoId);
            return ok;
          }}
        />
      )}
    </div>
  );
}
