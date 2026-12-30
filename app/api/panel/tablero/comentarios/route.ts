import { NextResponse } from "next/server";
import {
  contextoColaborador,
  errorJson,
  leerJson,
  nombreActor,
  tableroDe,
  textoLibre,
} from "@/lib/tablero-api";
import {
  MAX_COMENTARIOS_TARJETA,
  actualizarComentarioTarjeta,
  agregarComentarioTarjeta,
  alternarReaccionComentario,
  eliminarComentarioTarjeta,
  listarColumnasTablero,
  obtenerTarjetaTablero,
  registrarActividadTarjeta,
  type TarjetaTablero,
} from "@/lib/tablero-db";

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
 * POST /api/panel/tablero/comentarios
 * Body: { proyectoId, tarjetaId, texto }
 */
export async function POST(request: Request) {
  const body = await leerJson(request);
  if (!body) return errorJson("JSON inválido.", 400);
  const tarjetaId = typeof body.tarjetaId === "string" ? body.tarjetaId : "";
  if (!tarjetaId) return errorJson("tarjetaId obligatorio.", 400);
  const acceso = await tarjetaPropia(request, body.proyectoId, tarjetaId);
  if ("error" in acceso) return acceso.error;

  const texto = textoLibre(body.texto, 2000);
  if (!texto) return errorJson("El comentario no puede estar vacío.", 400);
  if (acceso.tarjeta.comentarios.length >= MAX_COMENTARIOS_TARJETA) {
    return errorJson(
      `Llegaste al máximo de ${MAX_COMENTARIOS_TARJETA} comentarios por tarjeta.`,
      409
    );
  }

  const comentario = await agregarComentarioTarjeta(
    tarjetaId,
    texto,
    acceso.usuarioId,
    acceso.nombre
  );
  if (!comentario) return errorJson("No se pudo publicar el comentario.", 500);

  await registrarActividadTarjeta(tarjetaId, acceso.nombre, "Comentó en la tarjeta");
  const tarjeta = await obtenerTarjetaTablero(tarjetaId);
  return NextResponse.json({ ok: true, comentario, tarjeta });
}

/**
 * PATCH /api/panel/tablero/comentarios
 * - Editar: { proyectoId, tarjetaId, comentarioId, accion: "editar", texto }
 * - Reaccionar 👍: { proyectoId, tarjetaId, comentarioId, accion: "reaccion" }
 */
export async function PATCH(request: Request) {
  const body = await leerJson(request);
  if (!body) return errorJson("JSON inválido.", 400);
  const tarjetaId = typeof body.tarjetaId === "string" ? body.tarjetaId : "";
  const comentarioId = typeof body.comentarioId === "string" ? body.comentarioId : "";
  if (!tarjetaId || !comentarioId) {
    return errorJson("tarjetaId y comentarioId son obligatorios.", 400);
  }
  const acceso = await tarjetaPropia(request, body.proyectoId, tarjetaId);
  if ("error" in acceso) return acceso.error;

  const comentario = acceso.tarjeta.comentarios.find((c) => c.id === comentarioId);
  if (!comentario) return errorJson("Comentario no encontrado.", 404);

  if (body.accion === "reaccion") {
    const actualizado = await alternarReaccionComentario(
      tarjetaId,
      comentarioId,
      acceso.usuarioId
    );
    if (!actualizado) return errorJson("No se pudo registrar la reacción.", 500);
    const tarjeta = await obtenerTarjetaTablero(tarjetaId);
    return NextResponse.json({ ok: true, comentario: actualizado, tarjeta });
  }

  if (comentario.autorId !== acceso.usuarioId) {
    return errorJson("Solo puedes editar tus propios comentarios.", 403);
  }
  const texto = textoLibre(body.texto, 2000);
  if (!texto) return errorJson("El comentario no puede estar vacío.", 400);
  const actualizado = await actualizarComentarioTarjeta(tarjetaId, comentarioId, texto);
  if (!actualizado) return errorJson("No se pudo editar el comentario.", 500);
  const tarjeta = await obtenerTarjetaTablero(tarjetaId);
  return NextResponse.json({ ok: true, comentario: actualizado, tarjeta });
}

/** DELETE /api/panel/tablero/comentarios?proyectoId=1&tarjetaId=2&comentarioId=3 */
export async function DELETE(request: Request) {
  const { searchParams } = new URL(request.url);
  const tarjetaId = searchParams.get("tarjetaId") || "";
  const comentarioId = searchParams.get("comentarioId") || "";
  if (!tarjetaId || !comentarioId) {
    return errorJson("tarjetaId y comentarioId son obligatorios.", 400);
  }
  const acceso = await tarjetaPropia(request, searchParams.get("proyectoId"), tarjetaId);
  if ("error" in acceso) return acceso.error;

  const comentario = acceso.tarjeta.comentarios.find((c) => c.id === comentarioId);
  if (!comentario) return errorJson("Comentario no encontrado.", 404);
  if (comentario.autorId !== acceso.usuarioId) {
    return errorJson("Solo puedes eliminar tus propios comentarios.", 403);
  }

  const ok = await eliminarComentarioTarjeta(tarjetaId, comentarioId);
  if (ok === null) return errorJson("Base de datos no disponible.", 503);
  if (!ok) return errorJson("No se pudo eliminar el comentario.", 500);
  const tarjeta = await obtenerTarjetaTablero(tarjetaId);
  return NextResponse.json({ ok: true, tarjeta });
}
