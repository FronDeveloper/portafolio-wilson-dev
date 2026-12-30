import { NextResponse } from "next/server";
import { obtenerIdentidad, type IdentidadPanel } from "@/lib/panel-auth";
import { clientIp } from "@/lib/proposal";
import { hayBaseDeDatos, tieneAccesoProyecto } from "@/lib/proyectos-db";
import {
  colorHex,
  errorJson,
  leerJson,
  limiteTablero,
  proyectoIdValido,
  textoSimple,
} from "@/lib/tablero-api";
import {
  MAX_ETIQUETAS_PROYECTO,
  actualizarEtiquetaProyecto,
  contarEtiquetasProyecto,
  crearEtiquetaProyecto,
  eliminarEtiquetaProyecto,
  listarEtiquetasProyecto,
  obtenerEtiquetaProyecto,
  type EtiquetaProyecto,
} from "@/lib/tablero-db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

interface ContextoEtiquetas {
  identidad: IdentidadPanel & { usuarioId: string | null };
  proyectoId: number;
  esOwner: boolean;
}

/**
 * Contexto para etiquetas:
 *  - Colaborador: debe tener el proyecto asignado; gestiona solo sus etiquetas
 *    personales y ve las globales.
 *  - Owner (Wilson): gestiona las etiquetas globales del proyecto.
 */
async function contextoEtiquetas(
  request: Request,
  proyectoIdRaw: unknown
): Promise<{ ok: true; valor: ContextoEtiquetas } | { ok: false; error: NextResponse }> {
  if (limiteTablero(clientIp(request))) {
    return { ok: false, error: errorJson("Demasiadas solicitudes. Espera un momento.", 429) };
  }
  const proyectoId = proyectoIdValido(proyectoIdRaw);
  if (!proyectoId) return { ok: false, error: errorJson("proyectoId inválido.", 400) };
  const identidad = await obtenerIdentidad(request).catch(() => null);
  if (!identidad) return { ok: false, error: errorJson("No autorizado.", 401) };
  if (!hayBaseDeDatos()) {
    return {
      ok: false,
      error: NextResponse.json(
        { configured: false, error: "Base de datos no configurada." },
        { status: 503 }
      ),
    };
  }
  const esOwner = identidad.rol === "owner";
  const acceso = await tieneAccesoProyecto(proyectoId, esOwner ? null : identidad.usuarioId).catch(
    () => null
  );
  if (acceso === null) {
    return { ok: false, error: errorJson("No se pudo verificar el acceso.", 503) };
  }
  if (!acceso) {
    return {
      ok: false,
      error: errorJson(esOwner ? "Proyecto no encontrado." : "Este proyecto no está asignado a tu cuenta.", 403),
    };
  }
  return { ok: true, valor: { identidad, proyectoId, esOwner } };
}

function puedeGestionar(ctx: ContextoEtiquetas, etiqueta: EtiquetaProyecto): boolean {
  if (ctx.esOwner) return !etiqueta.usuarioId;
  return !!ctx.identidad.usuarioId && etiqueta.usuarioId === ctx.identidad.usuarioId;
}

/** GET /api/panel/tablero/etiquetas?proyectoId=123 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const ctxRes = await contextoEtiquetas(request, searchParams.get("proyectoId"));
  if (!ctxRes.ok) return ctxRes.error;
  const ctx = ctxRes.valor;
  const etiquetas = await listarEtiquetasProyecto(
    ctx.proyectoId,
    ctx.esOwner ? undefined : ctx.identidad.usuarioId || undefined
  );
  if (etiquetas === null) return errorJson("No se pudieron cargar las etiquetas.", 503);
  return NextResponse.json({ configured: true, etiquetas });
}

/**
 * POST /api/panel/tablero/etiquetas
 * Body: { proyectoId, nombre, color }
 * El colaborador crea una etiqueta personal; Wilson crea una global.
 */
export async function POST(request: Request) {
  const body = await leerJson(request);
  if (!body) return errorJson("JSON inválido.", 400);
  const ctxRes = await contextoEtiquetas(request, body.proyectoId);
  if (!ctxRes.ok) return ctxRes.error;
  const ctx = ctxRes.valor;

  const nombre = textoSimple(body.nombre, 40);
  if (!nombre) return errorJson("El nombre de la etiqueta es obligatorio.", 400);
  const color = colorHex(body.color) || "#6366f1";

  const total = await contarEtiquetasProyecto(
    ctx.proyectoId,
    ctx.esOwner ? undefined : ctx.identidad.usuarioId || undefined
  );
  if (total === null) return errorJson("Base de datos no disponible.", 503);
  if (total >= MAX_ETIQUETAS_PROYECTO) {
    return errorJson(
      `Llegaste al máximo de ${MAX_ETIQUETAS_PROYECTO} etiquetas disponibles en este proyecto.`,
      409
    );
  }

  const id = await crearEtiquetaProyecto(ctx.proyectoId, {
    nombre,
    color,
    usuarioId: ctx.esOwner ? undefined : ctx.identidad.usuarioId || undefined,
  });
  if (!id) return errorJson("No se pudo crear la etiqueta.", 500);
  const etiqueta = await obtenerEtiquetaProyecto(id);
  return NextResponse.json({ ok: true, etiqueta });
}

/**
 * PATCH /api/panel/tablero/etiquetas
 * Body: { proyectoId, id, nombre?, color? }
 */
export async function PATCH(request: Request) {
  const body = await leerJson(request);
  if (!body) return errorJson("JSON inválido.", 400);
  const ctxRes = await contextoEtiquetas(request, body.proyectoId);
  if (!ctxRes.ok) return ctxRes.error;
  const ctx = ctxRes.valor;

  const id = typeof body.id === "string" ? body.id : "";
  if (!id) return errorJson("id obligatorio.", 400);
  const etiqueta = await obtenerEtiquetaProyecto(id);
  if (!etiqueta || etiqueta.proyectoId !== String(ctx.proyectoId)) {
    return errorJson("Etiqueta no encontrada.", 404);
  }
  if (!puedeGestionar(ctx, etiqueta)) {
    return errorJson(
      ctx.esOwner
        ? "Solo puedes editar las etiquetas globales del proyecto."
        : "Solo puedes editar tus propias etiquetas.",
      403
    );
  }

  const data: { nombre?: string; color?: string } = {};
  if (body.nombre !== undefined) {
    const nombre = textoSimple(body.nombre, 40);
    if (!nombre) return errorJson("El nombre de la etiqueta es obligatorio.", 400);
    data.nombre = nombre;
  }
  if (body.color !== undefined) {
    const color = colorHex(body.color);
    if (!color) return errorJson("Color inválido (usa formato #RRGGBB).", 400);
    data.color = color;
  }
  if (!Object.keys(data).length) return errorJson("Nada que actualizar.", 400);

  const ok = await actualizarEtiquetaProyecto(id, data);
  if (ok === null) return errorJson("Base de datos no disponible.", 503);
  if (!ok) return errorJson("No se pudo actualizar la etiqueta.", 500);
  const actualizada = await obtenerEtiquetaProyecto(id);
  return NextResponse.json({ ok: true, etiqueta: actualizada });
}

/** DELETE /api/panel/tablero/etiquetas?proyectoId=123&id=456 */
export async function DELETE(request: Request) {
  const { searchParams } = new URL(request.url);
  const ctxRes = await contextoEtiquetas(request, searchParams.get("proyectoId"));
  if (!ctxRes.ok) return ctxRes.error;
  const ctx = ctxRes.valor;

  const id = searchParams.get("id") || "";
  if (!id) return errorJson("id obligatorio.", 400);
  const etiqueta = await obtenerEtiquetaProyecto(id);
  if (!etiqueta || etiqueta.proyectoId !== String(ctx.proyectoId)) {
    return errorJson("Etiqueta no encontrada.", 404);
  }
  if (!puedeGestionar(ctx, etiqueta)) {
    return errorJson(
      ctx.esOwner
        ? "Solo puedes eliminar las etiquetas globales del proyecto."
        : "Solo puedes eliminar tus propias etiquetas.",
      403
    );
  }
  const ok = await eliminarEtiquetaProyecto(id);
  if (ok === null) return errorJson("Base de datos no disponible.", 503);
  if (!ok) return errorJson("No se pudo eliminar la etiqueta.", 500);
  return NextResponse.json({ ok: true });
}
