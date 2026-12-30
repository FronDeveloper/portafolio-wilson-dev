import { NextResponse } from "next/server";
import {
  contextoColaborador,
  errorJson,
  leerJson,
  nombreActor,
  tableroDe,
  textoSimple,
} from "@/lib/tablero-api";
import {
  MAX_ADJUNTOS_TARJETA,
  agregarAdjuntoTarjeta,
  eliminarAdjuntoTarjeta,
  listarColumnasTablero,
  obtenerTarjetaTablero,
  registrarActividadTarjeta,
  type TarjetaTablero,
} from "@/lib/tablero-db";
import {
  inferirTipoAdjunto,
  normalizarTipoAdjunto,
  urlHttpSegura,
} from "@/lib/tablero-utils";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

async function tarjetaPropia(
  request: Request,
  proyectoIdRaw: unknown,
  tarjetaId: string
): Promise<
  | { error: NextResponse }
  | { proyectoId: number; usuarioId: string; nombre: string; tarjeta: TarjetaTablero }
> {
  const ctxRes = await contextoColaborador(request, proyectoIdRaw);
  if (!ctxRes.ok) return { error: ctxRes.error };
  const ctx = ctxRes.valor;
  const tablero = await tableroDe(ctx, false);
  if (!tablero) return { error: errorJson("Tarjeta no encontrada en tu tablero.", 404) };
  const tarjeta = await obtenerTarjetaTablero(tarjetaId);
  if (!tarjeta || tarjeta.proyectoId !== String(ctx.proyectoId)) {
    return { error: errorJson("Tarjeta no encontrada en tu tablero.", 404) };
  }
  const columnas = (await listarColumnasTablero(tablero.id)) || [];
  if (!columnas.some((c) => c.id === tarjeta.columnaId)) {
    return { error: errorJson("Tarjeta no encontrada en tu tablero.", 404) };
  }
  return {
    proyectoId: ctx.proyectoId,
    usuarioId: ctx.identidad.usuarioId,
    nombre: nombreActor(ctx.identidad),
    tarjeta,
  };
}

/**
 * POST /api/panel/tablero/adjuntos
 * Body: { proyectoId, tarjetaId, url, nombre?, tipo?, thumbnailUrl? }
 */
export async function POST(request: Request) {
  const body = await leerJson(request);
  if (!body) return errorJson("JSON inválido.", 400);
  const tarjetaId = typeof body.tarjetaId === "string" ? body.tarjetaId : "";
  if (!tarjetaId) return errorJson("tarjetaId obligatorio.", 400);
  const acceso = await tarjetaPropia(request, body.proyectoId, tarjetaId);
  if ("error" in acceso) return acceso.error;

  const url = urlHttpSegura(body.url);
  if (!url) return errorJson("URL inválida: usa un enlace http o https.", 400);
  const thumbnailUrl = body.thumbnailUrl ? urlHttpSegura(body.thumbnailUrl) || undefined : undefined;
  const tipo = normalizarTipoAdjunto(body.tipo) || inferirTipoAdjunto(url);
  const nombre = textoSimple(body.nombre, 160) || "Enlace";
  if (acceso.tarjeta.adjuntos.length >= MAX_ADJUNTOS_TARJETA) {
    return errorJson(
      `Llegaste al máximo de ${MAX_ADJUNTOS_TARJETA} adjuntos por tarjeta.`,
      409
    );
  }

  const adjunto = await agregarAdjuntoTarjeta(
    tarjetaId,
    { url, nombre, tipo, thumbnailUrl },
    acceso.usuarioId
  );
  if (!adjunto) return errorJson("No se pudo agregar el adjunto.", 500);

  await registrarActividadTarjeta(tarjetaId, acceso.nombre, `Adjuntó «${nombre}»`);
  const tarjeta = await obtenerTarjetaTablero(tarjetaId);
  return NextResponse.json({ ok: true, adjunto, tarjeta });
}

/** DELETE /api/panel/tablero/adjuntos?proyectoId=1&tarjetaId=2&adjuntoId=3 */
export async function DELETE(request: Request) {
  const { searchParams } = new URL(request.url);
  const tarjetaId = searchParams.get("tarjetaId") || "";
  const adjuntoId = searchParams.get("adjuntoId") || "";
  if (!tarjetaId || !adjuntoId) {
    return errorJson("tarjetaId y adjuntoId son obligatorios.", 400);
  }
  const acceso = await tarjetaPropia(request, searchParams.get("proyectoId"), tarjetaId);
  if ("error" in acceso) return acceso.error;

  const adjunto = acceso.tarjeta.adjuntos.find((a) => a.id === adjuntoId);
  if (!adjunto) return errorJson("Adjunto no encontrado.", 404);
  const ok = await eliminarAdjuntoTarjeta(tarjetaId, adjuntoId);
  if (ok === null) return errorJson("Base de datos no disponible.", 503);
  if (!ok) return errorJson("No se pudo eliminar el adjunto.", 500);

  await registrarActividadTarjeta(
    tarjetaId,
    acceso.nombre,
    `Quitó el adjunto «${adjunto.nombre}»`
  );
  const tarjeta = await obtenerTarjetaTablero(tarjetaId);
  return NextResponse.json({ ok: true, tarjeta });
}
