import { NextResponse } from "next/server";
import {
  contextoColaborador,
  errorJson,
  leerJson,
  tableroDe,
  textoSimple,
  type ContextoColaborador,
} from "@/lib/tablero-api";
import {
  actualizarTableroColaborador,
  listarColumnasTablero,
  listarEtiquetasProyecto,
  listarHitosMacroProyecto,
  listarTarjetasDeTablero,
  obtenerOCrearTableroColaborador,
} from "@/lib/tablero-db";
import { normalizarFondo } from "@/lib/tablero-utils";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

async function cargarTablero(
  ctx: ContextoColaborador,
  nombre?: string
): Promise<NextResponse> {
  const tablero = await obtenerOCrearTableroColaborador(
    ctx.proyectoId,
    ctx.identidad.usuarioId,
    nombre
  );
  if (!tablero) return errorJson("No se pudo abrir tu tablero.", 500);

  const [columnas, tarjetas, etiquetas, hitosMacro] = await Promise.all([
    listarColumnasTablero(tablero.id),
    listarTarjetasDeTablero(tablero.id, ctx.proyectoId),
    listarEtiquetasProyecto(ctx.proyectoId, ctx.identidad.usuarioId),
    listarHitosMacroProyecto(ctx.proyectoId),
  ]);

  return NextResponse.json({
    configured: true,
    tablero,
    columnas: columnas || [],
    tarjetas: tarjetas || [],
    etiquetas: etiquetas || [],
    hitosMacro: hitosMacro || [],
  });
}

/**
 * GET /api/panel/tablero?proyectoId=123
 * Tablero personal del colaborador autenticado (se crea con 4 columnas por
 * defecto la primera vez). Incluye hitos macro del proyecto como referencia.
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const ctx = await contextoColaborador(request, searchParams.get("proyectoId"));
  if (!ctx.ok) return ctx.error;
  return cargarTablero(ctx.valor);
}

/**
 * POST /api/panel/tablero
 * Body: { proyectoId, nombre? }. Crea u obtiene el tablero personal.
 */
export async function POST(request: Request) {
  const body = await leerJson(request);
  if (!body) return errorJson("JSON inválido.", 400);
  const ctx = await contextoColaborador(request, body.proyectoId);
  if (!ctx.ok) return ctx.error;
  const nombre = textoSimple(body.nombre, 80) || undefined;
  return cargarTablero(ctx.valor, nombre);
}

/**
 * PATCH /api/panel/tablero
 * Body: { proyectoId, nombre?, fondo? }. Personaliza el tablero: nombre o
 * fondo (color hex, degradado `grad:*`, URL de imagen http(s) o data URL de
 * imagen local; vacío lo quita).
 */
export async function PATCH(request: Request) {
  const body = await leerJson(request);
  if (!body) return errorJson("JSON inválido.", 400);
  const ctxRes = await contextoColaborador(request, body.proyectoId);
  if (!ctxRes.ok) return ctxRes.error;
  const ctx = ctxRes.valor;

  const data: { nombre?: string; fondo?: string | null } = {};
  if (body.nombre !== undefined) {
    const nombre = textoSimple(body.nombre, 80);
    if (!nombre) return errorJson("El nombre del tablero es obligatorio.", 400);
    data.nombre = nombre;
  }
  if (body.fondo !== undefined) {
    const fondo = normalizarFondo(body.fondo);
    if (body.fondo && !fondo) {
      return errorJson(
        "Fondo inválido. Usa un color, un degradado, una URL de imagen http(s) o una imagen local.",
        400
      );
    }
    data.fondo = fondo;
  }
  if (data.nombre === undefined && data.fondo === undefined) {
    return errorJson("Nada que actualizar.", 400);
  }

  const tablero = await tableroDe(ctx, true);
  if (!tablero) return errorJson("No se pudo abrir tu tablero.", 500);
  const actualizado = await actualizarTableroColaborador(tablero.id, data);
  if (!actualizado) return errorJson("No se pudo actualizar tu tablero.", 500);
  return NextResponse.json({ ok: true, tablero: actualizado });
}
