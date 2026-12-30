import { NextResponse } from "next/server";
import {
  contextoColaborador,
  errorJson,
  leerJson,
  textoSimple,
  type ContextoColaborador,
} from "@/lib/tablero-api";
import {
  listarColumnasTablero,
  listarEtiquetasProyecto,
  listarHitosMacroProyecto,
  listarTarjetasDeTablero,
  obtenerOCrearTableroColaborador,
} from "@/lib/tablero-db";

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
