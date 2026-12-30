import { NextResponse } from "next/server";
import {
  colorHex,
  contextoColaborador,
  enteroRango,
  errorJson,
  leerJson,
  textoSimple,
  type ContextoColaborador,
} from "@/lib/tablero-api";
import {
  MAX_COLUMNAS_TABLERO,
  actualizarColumnaTablero,
  crearColumnaTablero,
  eliminarColumnaTablero,
  listarColumnasTablero,
  obtenerColumnaTablero,
  reordenarColumnasTablero,
  type ColumnaInput,
} from "@/lib/tablero-db";
import { tableroDe } from "@/lib/tablero-api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

async function columnasDelTablero(ctx: ContextoColaborador) {
  const tablero = await tableroDe(ctx, false);
  if (!tablero) return { tablero: null, columnas: [] };
  const columnas = (await listarColumnasTablero(tablero.id)) || [];
  return { tablero, columnas };
}

/** GET /api/panel/tablero/columnas?proyectoId=123 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const ctx = await contextoColaborador(request, searchParams.get("proyectoId"));
  if (!ctx.ok) return ctx.error;
  const { columnas } = await columnasDelTablero(ctx.valor);
  return NextResponse.json({ configured: true, columnas });
}

/**
 * POST /api/panel/tablero/columnas
 * Body: { proyectoId, titulo, color?, wipLimit? }
 */
export async function POST(request: Request) {
  const body = await leerJson(request);
  if (!body) return errorJson("JSON inválido.", 400);
  const ctx = await contextoColaborador(request, body.proyectoId);
  if (!ctx.ok) return ctx.error;

  const titulo = textoSimple(body.titulo, 80);
  if (!titulo) return errorJson("El título de la columna es obligatorio.", 400);

  let color: string | undefined;
  if (body.color !== undefined && body.color !== null && body.color !== "") {
    const hex = colorHex(body.color);
    if (!hex) return errorJson("Color inválido (usa formato #RRGGBB).", 400);
    color = hex;
  }

  let wipLimit: number | undefined;
  if (body.wipLimit !== undefined && body.wipLimit !== null && body.wipLimit !== "") {
    const wip = enteroRango(body.wipLimit, 0, 50);
    if (wip === null) return errorJson("Límite WIP inválido (0 a 50).", 400);
    wipLimit = wip;
  }

  const tablero = await tableroDe(ctx.valor, true);
  if (!tablero) return errorJson("No se pudo abrir tu tablero.", 500);
  const actuales = (await listarColumnasTablero(tablero.id)) || [];
  if (actuales.length >= MAX_COLUMNAS_TABLERO) {
    return errorJson(
      `Llegaste al máximo de ${MAX_COLUMNAS_TABLERO} columnas por tablero.`,
      409
    );
  }

  const data: ColumnaInput = { titulo, color, wipLimit };
  const id = await crearColumnaTablero(tablero.id, data);
  if (!id) return errorJson("No se pudo crear la columna.", 500);
  const columna = await obtenerColumnaTablero(id);
  return NextResponse.json({ ok: true, columna });
}

/**
 * PATCH /api/panel/tablero/columnas
 * - Reordenar: { proyectoId, accion: "reordenar", ordenIds: string[] }
 * - Actualizar: { proyectoId, id, titulo?, color?, wipLimit? }
 */
export async function PATCH(request: Request) {
  const body = await leerJson(request);
  if (!body) return errorJson("JSON inválido.", 400);
  const ctx = await contextoColaborador(request, body.proyectoId);
  if (!ctx.ok) return ctx.error;

  const { tablero, columnas } = await columnasDelTablero(ctx.valor);
  if (!tablero) return errorJson("Tablero no encontrado.", 404);

  if (body.accion === "reordenar" || Array.isArray(body.ordenIds)) {
    if (!Array.isArray(body.ordenIds)) {
      return errorJson("ordenIds es obligatorio.", 400);
    }
    const ordenIds = body.ordenIds.map((x) => String(x));
    const actuales = new Set(columnas.map((c) => c.id));
    const mismoConjunto =
      ordenIds.length === columnas.length &&
      new Set(ordenIds).size === ordenIds.length &&
      ordenIds.every((id) => actuales.has(id));
    if (!mismoConjunto) {
      return errorJson("El orden debe incluir todas las columnas del tablero.", 400);
    }
    const ok = await reordenarColumnasTablero(tablero.id, ordenIds);
    if (ok === null) return errorJson("Base de datos no configurada.", 503);
    if (!ok) return errorJson("No se pudo reordenar las columnas.", 500);
    return NextResponse.json({ ok: true });
  }

  const id = typeof body.id === "string" ? body.id : "";
  if (!id) return errorJson("id obligatorio.", 400);
  if (!columnas.some((c) => c.id === id)) {
    return errorJson("Columna no encontrada en tu tablero.", 404);
  }

  const data: Partial<ColumnaInput> = {};
  if (body.titulo !== undefined) {
    const titulo = textoSimple(body.titulo, 80);
    if (!titulo) return errorJson("El título de la columna es obligatorio.", 400);
    data.titulo = titulo;
  }
  if (body.color !== undefined) {
    if (body.color === null || body.color === "") {
      data.color = "";
    } else {
      const hex = colorHex(body.color);
      if (!hex) return errorJson("Color inválido (usa formato #RRGGBB).", 400);
      data.color = hex;
    }
  }
  if (body.wipLimit !== undefined) {
    if (body.wipLimit === null || body.wipLimit === "") {
      data.wipLimit = 0;
    } else {
      const wip = enteroRango(body.wipLimit, 0, 50);
      if (wip === null) return errorJson("Límite WIP inválido (0 a 50).", 400);
      data.wipLimit = wip;
    }
  }
  if (Object.keys(data).length === 0) {
    return errorJson("Nada que actualizar.", 400);
  }

  const ok = await actualizarColumnaTablero(id, data);
  if (ok === null) return errorJson("Base de datos no configurada.", 503);
  if (!ok) return errorJson("No se pudo actualizar la columna.", 500);
  const columna = await obtenerColumnaTablero(id);
  return NextResponse.json({ ok: true, columna });
}

/** DELETE /api/panel/tablero/columnas?proyectoId=123&id=456 */
export async function DELETE(request: Request) {
  const { searchParams } = new URL(request.url);
  const ctx = await contextoColaborador(request, searchParams.get("proyectoId"));
  if (!ctx.ok) return ctx.error;

  const id = searchParams.get("id") || "";
  if (!id) return errorJson("id obligatorio.", 400);

  const { tablero, columnas } = await columnasDelTablero(ctx.valor);
  if (!tablero) return errorJson("Tablero no encontrado.", 404);
  if (!columnas.some((c) => c.id === id)) {
    return errorJson("Columna no encontrada en tu tablero.", 404);
  }
  if (columnas.length <= 1) {
    return errorJson("Debe quedar al menos una columna en el tablero.", 400);
  }

  const ok = await eliminarColumnaTablero(id);
  if (ok === null) return errorJson("Base de datos no configurada.", 503);
  if (!ok) return errorJson("No se pudo eliminar la columna.", 500);
  return NextResponse.json({ ok: true });
}
