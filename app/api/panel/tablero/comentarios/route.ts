import { NextResponse } from "next/server";
import { clientIp } from "@/lib/proposal";
import { obtenerIdentidad } from "@/lib/panel-auth";
import {
  hayBaseDeDatos,
  obtenerResumenProyecto,
  obtenerUsuarioPorId,
} from "@/lib/proyectos-db";
import { SITE_URL } from "@/lib/pricing";
import { destinatariosAviso, enviarEmail } from "@/lib/email";
import {
  contextoColaborador,
  errorJson,
  leerJson,
  limiteTablero,
  nombreActor,
  proyectoIdValido,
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

interface AccesoTarjeta {
  proyectoId: number;
  /** "owner" para Wilson o el id del colaborador. */
  actorId: string;
  actorNombre: string;
  esOwner: boolean;
  tarjeta: TarjetaTablero;
}

/**
 * Devuelve la tarjeta si el actor puede comentar en ella:
 *  - Colaborador: solo tarjetas de su tablero (mismo proyecto y columna propia).
 *  - Wilson (owner): cualquier tarjeta de cualquier proyecto. Su acceso al
 *    tablero sigue siendo de solo lectura, pero puede comentar y reaccionar
 *    para dar feedback al colaborador.
 */
async function tarjetaAccesible(
  request: Request,
  proyectoIdRaw: unknown,
  tarjetaId: string
): Promise<AccesoTarjeta | { error: NextResponse }> {
  if (!tarjetaId) return { error: errorJson("tarjetaId obligatorio.", 400) };

  const identidad = await obtenerIdentidad(request).catch(() => null);
  if (!identidad) return { error: errorJson("No autorizado.", 401) };
  if (!hayBaseDeDatos()) {
    return {
      error: NextResponse.json(
        { configured: false, error: "Base de datos no configurada." },
        { status: 503 }
      ),
    };
  }

  if (identidad.rol === "owner") {
    if (limiteTablero(clientIp(request))) {
      return { error: errorJson("Demasiadas solicitudes. Espera un momento e intenta de nuevo.", 429) };
    }
    const proyectoId = proyectoIdValido(proyectoIdRaw);
    if (!proyectoId) return { error: errorJson("proyectoId inválido.", 400) };
    const tarjeta = await obtenerTarjetaTablero(tarjetaId);
    if (!tarjeta || tarjeta.proyectoId !== String(proyectoId)) {
      return { error: errorJson("Tarjeta no encontrada.", 404) };
    }
    return {
      proyectoId,
      actorId: "owner",
      actorNombre: nombreActor(identidad),
      esOwner: true,
      tarjeta,
    };
  }

  // Colaborador: debe ser el dueño del tablero donde está la tarjeta.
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
    actorId: ctx.identidad.usuarioId,
    actorNombre: nombreActor(ctx.identidad),
    esOwner: false,
    tarjeta,
  };
}

function escaparHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Aviso por correo de un comentario nuevo. Nunca bloquea ni falla la
 * operación del comentario:
 *  - Si comenta Wilson: se avisa al colaborador responsable de la tarjeta.
 *  - Si comenta un colaborador: se avisa a Wilson solo si lo menciona (@wilson).
 */
async function avisarComentario(acceso: AccesoTarjeta, texto: string): Promise<void> {
  try {
    const { tarjeta, proyectoId } = acceso;
    const resumen = await obtenerResumenProyecto(proyectoId).catch(() => null);
    const proyectoNombre = resumen?.nombre || `Proyecto ${proyectoId}`;

    let to: string[] = [];
    let asunto = "";
    let intro = "";

    if (acceso.esOwner) {
      if (!tarjeta.asignadoA) return;
      const usuario = await obtenerUsuarioPorId(tarjeta.asignadoA).catch(() => null);
      if (!usuario?.email) return;
      to = [usuario.email];
      asunto = `Wilson comentó en «${tarjeta.titulo}» · ${proyectoNombre}`;
      intro = `${acceso.actorNombre} comentó en tu tarjeta «${tarjeta.titulo}» del proyecto ${proyectoNombre}.`;
    } else {
      if (!/@\s*wilson\b/i.test(texto)) return;
      to = destinatariosAviso();
      asunto = `${acceso.actorNombre} te mencionó en «${tarjeta.titulo}» · ${proyectoNombre}`;
      intro = `${acceso.actorNombre} te mencionó en la tarjeta «${tarjeta.titulo}» del proyecto ${proyectoNombre}.`;
    }

    const enlace = `${SITE_URL}/panel/proyectos`;
    await enviarEmail({
      nombreRemitente: "Indexxel · Tablero",
      to,
      subject: asunto,
      html: `<p style="margin:0 0 10px;font-family:Arial,sans-serif;font-size:14px;color:#0F294E">${escaparHtml(
        intro
      )}</p><blockquote style="margin:0 0 12px;padding:10px 14px;border-left:3px solid #1D4ED8;background:#F4F7FB;font-family:Arial,sans-serif;font-size:14px;color:#0F294E;white-space:normal">${escaparHtml(
        texto
      ).replace(/\n/g, "<br/>")}</blockquote><p style="margin:0;font-family:Arial,sans-serif;font-size:13px"><a href="${enlace}" style="color:#1D4ED8">Abrir el tablero en Indexxel</a></p>`,
    });
  } catch {
    // El correo es un aviso: su fallo nunca afecta el comentario.
  }
}

/**
 * POST /api/panel/tablero/comentarios
 * Body: { proyectoId, tarjetaId, texto }
 * Colaborador dueño del tablero o Wilson (owner).
 */
export async function POST(request: Request) {
  const body = await leerJson(request);
  if (!body) return errorJson("JSON inválido.", 400);
  const tarjetaId = typeof body.tarjetaId === "string" ? body.tarjetaId : "";
  const acceso = await tarjetaAccesible(request, body.proyectoId, tarjetaId);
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
    acceso.actorId,
    acceso.actorNombre
  );
  if (!comentario) return errorJson("No se pudo publicar el comentario.", 500);

  await registrarActividadTarjeta(tarjetaId, acceso.actorNombre, "Comentó en la tarjeta");
  void avisarComentario(acceso, texto);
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
  const acceso = await tarjetaAccesible(request, body.proyectoId, tarjetaId);
  if ("error" in acceso) return acceso.error;

  const comentario = acceso.tarjeta.comentarios.find((c) => c.id === comentarioId);
  if (!comentario) return errorJson("Comentario no encontrado.", 404);

  if (body.accion === "reaccion") {
    const actualizado = await alternarReaccionComentario(
      tarjetaId,
      comentarioId,
      acceso.actorId
    );
    if (!actualizado) return errorJson("No se pudo registrar la reacción.", 500);
    const tarjeta = await obtenerTarjetaTablero(tarjetaId);
    return NextResponse.json({ ok: true, comentario: actualizado, tarjeta });
  }

  if (comentario.autorId !== acceso.actorId) {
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
  const acceso = await tarjetaAccesible(request, searchParams.get("proyectoId"), tarjetaId);
  if ("error" in acceso) return acceso.error;

  const comentario = acceso.tarjeta.comentarios.find((c) => c.id === comentarioId);
  if (!comentario) return errorJson("Comentario no encontrado.", 404);
  if (comentario.autorId !== acceso.actorId) {
    return errorJson("Solo puedes eliminar tus propios comentarios.", 403);
  }

  const ok = await eliminarComentarioTarjeta(tarjetaId, comentarioId);
  if (ok === null) return errorJson("Base de datos no disponible.", 503);
  if (!ok) return errorJson("No se pudo eliminar el comentario.", 500);
  const tarjeta = await obtenerTarjetaTablero(tarjetaId);
  return NextResponse.json({ ok: true, tarjeta });
}
