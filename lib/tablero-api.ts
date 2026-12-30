/**
 * Helpers compartidos por las APIs del tablero por colaborador.
 * Reglas de acceso:
 *  - El tablero personal solo lo lee y modifica su dueño (colaborador
 *    asignado al proyecto).
 *  - Wilson (owner) solo tiene lectura vía /api/panel/tablero/seguimiento,
 *    salvo comentar/reaccionar en tarjetas (feedback al colaborador).
 *  - Toda operación verifica que el recurso pertenezca al tablero del usuario
 *    dentro del proyecto indicado (anti-IDOR).
 */

import { NextResponse } from "next/server";
import { clientIp, createRateLimiter } from "./proposal";
import { obtenerIdentidad, type IdentidadPanel } from "./panel-auth";
import { hayBaseDeDatos, tieneAccesoProyecto } from "./proyectos-db";
import {
  listarColumnasTablero,
  obtenerOCrearTableroColaborador,
  obtenerOTableroColaborador,
  obtenerTarjetaTablero,
  type TableroColaborador,
  type TarjetaTablero,
} from "./tablero-db";

/** Límite holgado: el tablero hace varias peticiones por sesión de arrastre. */
export const limiteTablero = createRateLimiter(900, 60 * 60 * 1000);

export type Resultado<T> =
  | { ok: true; valor: T }
  | { ok: false; error: NextResponse };

export interface ContextoColaborador {
  identidad: IdentidadPanel & { usuarioId: string };
  proyectoId: number;
}

export interface ContextoOwner {
  identidad: IdentidadPanel;
  proyectoId: number;
}

export function errorJson(mensaje: string, status: number): NextResponse {
  return NextResponse.json({ error: mensaje }, { status });
}

function limitar(request: Request): NextResponse | null {
  if (limiteTablero(clientIp(request))) {
    return errorJson("Demasiadas solicitudes. Espera un momento e intenta de nuevo.", 429);
  }
  return null;
}

export async function leerJson(
  request: Request
): Promise<Record<string, unknown> | null> {
  try {
    const body = await request.json();
    if (!body || typeof body !== "object" || Array.isArray(body)) return null;
    return body as Record<string, unknown>;
  } catch {
    return null;
  }
}

export function proyectoIdValido(valor: unknown): number | null {
  const n = typeof valor === "number" ? valor : Number(valor);
  return Number.isInteger(n) && n > 0 ? n : null;
}

/** Contexto para operar el tablero propio: colaborador activo y asignado. */
export async function contextoColaborador(
  request: Request,
  proyectoIdRaw: unknown
): Promise<Resultado<ContextoColaborador>> {
  const bloqueo = limitar(request);
  if (bloqueo) return { ok: false, error: bloqueo };

  const proyectoId = proyectoIdValido(proyectoIdRaw);
  if (!proyectoId) return { ok: false, error: errorJson("proyectoId inválido.", 400) };

  const identidad = await obtenerIdentidad(request).catch(() => null);
  if (!identidad) return { ok: false, error: errorJson("No autorizado.", 401) };
  if (identidad.rol !== "colaborador" || !identidad.usuarioId) {
    return {
      ok: false,
      error: errorJson("Solo el colaborador dueño del tablero puede realizar esta acción.", 403),
    };
  }
  if (!hayBaseDeDatos()) {
    return {
      ok: false,
      error: NextResponse.json(
        { configured: false, error: "Base de datos no configurada." },
        { status: 503 }
      ),
    };
  }
  const acceso = await tieneAccesoProyecto(proyectoId, identidad.usuarioId).catch(() => null);
  if (acceso === null) {
    return { ok: false, error: errorJson("No se pudo verificar el acceso. Intenta de nuevo.", 503) };
  }
  if (!acceso) {
    return { ok: false, error: errorJson("Este proyecto no está asignado a tu cuenta.", 403) };
  }
  return {
    ok: true,
    valor: {
      identidad: identidad as IdentidadPanel & { usuarioId: string },
      proyectoId,
    },
  };
}

/** Contexto para acciones de Wilson (owner) sobre un proyecto existente. */
export async function contextoOwner(
  request: Request,
  proyectoIdRaw: unknown
): Promise<Resultado<ContextoOwner>> {
  const bloqueo = limitar(request);
  if (bloqueo) return { ok: false, error: bloqueo };

  const proyectoId = proyectoIdValido(proyectoIdRaw);
  if (!proyectoId) return { ok: false, error: errorJson("proyectoId inválido.", 400) };

  const identidad = await obtenerIdentidad(request).catch(() => null);
  if (!identidad) return { ok: false, error: errorJson("No autorizado.", 401) };
  if (identidad.rol !== "owner") {
    return { ok: false, error: errorJson("Solo Wilson (owner) puede realizar esta acción.", 403) };
  }
  if (!hayBaseDeDatos()) {
    return {
      ok: false,
      error: NextResponse.json(
        { configured: false, error: "Base de datos no configurada." },
        { status: 503 }
      ),
    };
  }
  const existe = await tieneAccesoProyecto(proyectoId, null).catch(() => null);
  if (existe === null) {
    return { ok: false, error: errorJson("No se pudo verificar el proyecto. Intenta de nuevo.", 503) };
  }
  if (!existe) return { ok: false, error: errorJson("Proyecto no encontrado.", 404) };
  return { ok: true, valor: { identidad, proyectoId } };
}

/** Tablero existente del colaborador (o lo crea si `crear` es true). */
export async function tableroDe(
  ctx: ContextoColaborador,
  crear = false
): Promise<TableroColaborador | null> {
  if (crear) {
    return obtenerOCrearTableroColaborador(ctx.proyectoId, ctx.identidad.usuarioId);
  }
  return obtenerOTableroColaborador(ctx.proyectoId, ctx.identidad.usuarioId);
}

/**
 * Verifica que la tarjeta exista, sea del proyecto y esté en una columna del
 * tablero del colaborador autenticado. Devuelve null si no le pertenece.
 */
export async function tarjetaDelTablero(
  ctx: ContextoColaborador,
  tarjetaId: string
): Promise<{ tablero: TableroColaborador; tarjeta: TarjetaTablero } | null> {
  if (!tarjetaId) return null;
  const tablero = await obtenerOTableroColaborador(
    ctx.proyectoId,
    ctx.identidad.usuarioId
  );
  if (!tablero) return null;
  const tarjeta = await obtenerTarjetaTablero(tarjetaId);
  if (!tarjeta || tarjeta.proyectoId !== String(ctx.proyectoId)) return null;
  const columnas = await listarColumnasTablero(tablero.id);
  if (!columnas || !columnas.some((c) => c.id === tarjeta.columnaId)) return null;
  return { tablero, tarjeta };
}

/** Nombre visible del actor para actividad/comentarios. */
export function nombreActor(identidad: IdentidadPanel): string {
  if (identidad.rol === "owner") return "Wilson";
  return identidad.usuario?.nombre || identidad.usuario?.email || "Colaborador";
}

/** Id estable del actor (para autoría de comentarios y reacciones). */
export function idActor(identidad: IdentidadPanel): string {
  return identidad.rol === "owner" ? "owner" : identidad.usuarioId || "";
}

// ── Saneamiento de entradas ──────────────────────────────────────────────────

/** Texto de una línea (colapsa espacios). */
export function textoSimple(valor: unknown, max: number): string {
  return typeof valor === "string"
    ? valor.replace(/\s+/g, " ").trim().slice(0, max)
    : "";
}

/** Texto con formato (descripciones/comentarios): conserva saltos de línea. */
export function textoLibre(valor: unknown, max: number): string {
  return typeof valor === "string" ? valor.replace(/\r\n/g, "\n").trim().slice(0, max) : "";
}

export function fechaDia(valor: unknown): string {
  const s = typeof valor === "string" ? valor.trim() : "";
  return /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : "";
}

export function colorHex(valor: unknown): string | null {
  if (typeof valor !== "string") return null;
  const s = valor.trim();
  return /^#[0-9a-fA-F]{6}$/.test(s) ? s.toLowerCase() : null;
}

export function enteroRango(valor: unknown, min: number, max: number): number | null {
  const n = typeof valor === "number" ? valor : Number(valor);
  if (!Number.isFinite(n)) return null;
  const r = Math.round(n);
  return r >= min && r <= max ? r : null;
}

/** Lista de ids (strings numéricos) sin duplicados. */
export function listaIds(valor: unknown, max: number): string[] {
  if (!Array.isArray(valor)) return [];
  const vistos = new Set<string>();
  for (const x of valor) {
    const s = typeof x === "number" ? String(x) : typeof x === "string" ? x.trim() : "";
    if (/^\d+$/.test(s)) vistos.add(s);
    if (vistos.size >= max) break;
  }
  return [...vistos];
}
