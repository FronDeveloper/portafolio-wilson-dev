import { NextResponse } from "next/server";
import {
  contextoColaborador,
  enteroRango,
  errorJson,
  fechaDia,
  leerJson,
  listaIds,
  nombreActor,
  tableroDe,
  textoLibre,
  textoSimple,
  type ContextoColaborador,
} from "@/lib/tablero-api";
import { sanitizarChecklist } from "@/lib/proyectos-db";
import {
  MAX_ETIQUETAS_POR_TARJETA,
  MAX_TARJETAS_TABLERO,
  actualizarTarjetaTablero,
  contarTarjetasActivasDeTablero,
  contarTarjetasActivasEnColumna,
  crearTarjetaTablero,
  eliminarTarjetaTablero,
  listarColumnasTablero,
  listarEtiquetasProyecto,
  listarHitosMacroProyecto,
  listarTarjetasDeTablero,
  moverTarjetaTablero,
  obtenerTarjetaTablero,
  registrarActividadTarjeta,
  type ColumnaTablero,
  type TableroColaborador,
  type TarjetaInput,
  type TarjetaTablero,
  type TarjetaUpdate,
} from "@/lib/tablero-db";
import { esColumnaHecha, normalizarFondo } from "@/lib/tablero-utils";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

interface EstadoTablero {
  ctx: ContextoColaborador;
  tablero: TableroColaborador;
  columnas: ColumnaTablero[];
}

async function cargarEstado(
  ctx: ContextoColaborador,
  crear: boolean
): Promise<EstadoTablero | null> {
  const tablero = await tableroDe(ctx, crear);
  if (!tablero) return null;
  const columnas = (await listarColumnasTablero(tablero.id)) || [];
  return { ctx, tablero, columnas };
}

async function tarjetaPropia(
  estado: EstadoTablero,
  id: string
): Promise<TarjetaTablero | null> {
  if (!id) return null;
  const tarjeta = await obtenerTarjetaTablero(id);
  if (!tarjeta || tarjeta.proyectoId !== String(estado.ctx.proyectoId)) return null;
  return estado.columnas.some((c) => c.id === tarjeta.columnaId) ? tarjeta : null;
}

/** Filtra ids de etiquetas a las que el colaborador puede usar en el proyecto. */
async function etiquetasValidas(
  ctx: ContextoColaborador,
  raw: unknown
): Promise<string[]> {
  const ids = listaIds(raw, 30);
  if (!ids.length) return [];
  const disponibles = (await listarEtiquetasProyecto(ctx.proyectoId, ctx.identidad.usuarioId)) || [];
  const permitidas = new Set(disponibles.map((e) => e.id));
  return ids.filter((id) => permitidas.has(id)).slice(0, MAX_ETIQUETAS_POR_TARJETA);
}

/** Devuelve el id del hito si pertenece al proyecto; "" si se quiere limpiar; null si es inválido. */
async function validarHitoMacro(
  ctx: ContextoColaborador,
  raw: unknown
): Promise<string | null> {
  if (raw === null || raw === undefined || raw === "") return "";
  const id = typeof raw === "number" ? String(raw) : typeof raw === "string" ? raw.trim() : "";
  if (!/^\d+$/.test(id)) return null;
  const hitos = (await listarHitosMacroProyecto(ctx.proyectoId)) || [];
  return hitos.some((h) => h.id === id) ? id : null;
}

function rangoFechasValido(inicio: string, vence: string): boolean {
  if (!inicio || !vence) return true;
  return inicio <= vence;
}

/**
 * GET /api/panel/tablero/tarjetas?proyectoId=123&columnaId=456&archivada=false&hitoMacroId=789
 * Solo devuelve tarjetas del tablero del colaborador autenticado.
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const ctx = await contextoColaborador(request, searchParams.get("proyectoId"));
  if (!ctx.ok) return ctx.error;

  const tablero = await tableroDe(ctx.valor, false);
  if (!tablero) {
    return NextResponse.json({ configured: true, tarjetas: [], sinTablero: true });
  }
  const columnas = (await listarColumnasTablero(tablero.id)) || [];
  const columnaId = searchParams.get("columnaId") || undefined;
  if (columnaId && !columnas.some((c) => c.id === columnaId)) {
    return errorJson("Columna no encontrada en tu tablero.", 404);
  }
  const archivadaParam = searchParams.get("archivada");
  const archivada =
    archivadaParam === "true" ? true : archivadaParam === "todos" ? undefined : false;
  const hitoMacroId = searchParams.get("hitoMacroId") || undefined;

  const tarjetas = await listarTarjetasDeTablero(tablero.id, ctx.valor.proyectoId, {
    archivada,
    hitoMacroId,
  });
  if (tarjetas === null) return errorJson("No se pudieron cargar las tarjetas.", 503);
  return NextResponse.json({ configured: true, tarjetas });
}

/**
 * POST /api/panel/tablero/tarjetas
 * Body: { proyectoId, columnaId, titulo, descripcion?, hitoMacroId?, fechaInicio?,
 *         fechaVence?, etiquetas?, checklist? }
 */
export async function POST(request: Request) {
  const body = await leerJson(request);
  if (!body) return errorJson("JSON inválido.", 400);
  const ctxRes = await contextoColaborador(request, body.proyectoId);
  if (!ctxRes.ok) return ctxRes.error;
  const ctx = ctxRes.valor;

  const estado = await cargarEstado(ctx, true);
  if (!estado) return errorJson("No se pudo abrir tu tablero.", 500);

  const columnaId = typeof body.columnaId === "string" ? body.columnaId : "";
  const columna = estado.columnas.find((c) => c.id === columnaId);
  if (!columna) return errorJson("Columna no encontrada en tu tablero.", 404);

  const titulo = textoSimple(body.titulo, 200);
  if (!titulo) return errorJson("El título de la tarjeta es obligatorio.", 400);

  const descripcion = textoLibre(body.descripcion, 10000);
  let portada: string | undefined;
  if (body.portada !== undefined && body.portada !== null && body.portada !== "") {
    const p = normalizarFondo(body.portada);
    if (!p) {
      return errorJson(
        "Portada inválida. Usa un color, un degradado, una URL de imagen http(s) o una imagen local.",
        400
      );
    }
    portada = p;
  }
  const fechaInicio = fechaDia(body.fechaInicio);
  const fechaVence = fechaDia(body.fechaVence);
  if (!rangoFechasValido(fechaInicio, fechaVence)) {
    return errorJson("La fecha de inicio no puede ser posterior a la de vencimiento.", 400);
  }

  let hitoMacroId: string | undefined;
  if (body.hitoMacroId !== undefined && body.hitoMacroId !== null && body.hitoMacroId !== "") {
    const hito = await validarHitoMacro(ctx, body.hitoMacroId);
    if (!hito) return errorJson("El hito macro no pertenece a este proyecto.", 400);
    hitoMacroId = hito;
  }

  const total = await contarTarjetasActivasDeTablero(estado.tablero.id, ctx.proyectoId);
  if (total === null) return errorJson("Base de datos no disponible.", 503);
  if (total >= MAX_TARJETAS_TABLERO) {
    return errorJson(
      `Llegaste al máximo de ${MAX_TARJETAS_TABLERO} tarjetas activas en tu tablero.`,
      409
    );
  }

  if (columna.wipLimit) {
    const enColumna = await contarTarjetasActivasEnColumna(columna.id);
    if (enColumna === null) return errorJson("Base de datos no disponible.", 503);
    if (enColumna >= columna.wipLimit) {
      return errorJson(
        `La columna «${columna.titulo}» alcanzó su límite WIP de ${columna.wipLimit}.`,
        409
      );
    }
  }

  const etiquetas = await etiquetasValidas(ctx, body.etiquetas);
  const checklist = sanitizarChecklist(body.checklist);
  const data: TarjetaInput = {
    columnaId: columna.id,
    titulo,
    descripcion,
    portada,
    hitoMacroId,
    fechaInicio: fechaInicio || undefined,
    fechaVence: fechaVence || undefined,
    asignadoA: ctx.identidad.usuarioId,
    etiquetas,
    checklist,
  };

  const fechaCompletada = esColumnaHecha(columna.titulo) ? new Date().toISOString() : undefined;
  const id = await crearTarjetaTablero(ctx.proyectoId, data, ctx.identidad.usuarioId, fechaCompletada);
  if (!id) return errorJson("No se pudo crear la tarjeta.", 500);

  await registrarActividadTarjeta(id, nombreActor(ctx.identidad), "Creó la tarjeta");
  const tarjeta = await obtenerTarjetaTablero(id);
  return NextResponse.json({ ok: true, tarjeta });
}

/**
 * PATCH /api/panel/tablero/tarjetas
 * - Mover: { proyectoId, accion: "mover", id, columnaId, indice }
 * - Actualizar: { proyectoId, accion: "actualizar", id, titulo?, descripcion?,
 *     hitoMacroId?, fechaInicio?, fechaVence?, etiquetas?, checklist?, archivada? }
 */
export async function PATCH(request: Request) {
  const body = await leerJson(request);
  if (!body) return errorJson("JSON inválido.", 400);
  const ctxRes = await contextoColaborador(request, body.proyectoId);
  if (!ctxRes.ok) return ctxRes.error;
  const ctx = ctxRes.valor;

  const estado = await cargarEstado(ctx, false);
  if (!estado) return errorJson("Tablero no encontrado.", 404);

  const id = typeof body.id === "string" ? body.id : "";
  const tarjeta = await tarjetaPropia(estado, id);
  if (!tarjeta) return errorJson("Tarjeta no encontrada en tu tablero.", 404);

  const accion = body.accion === "mover" ? "mover" : "actualizar";

  if (accion === "mover") {
    const columnaId = typeof body.columnaId === "string" ? body.columnaId : "";
    const destino = estado.columnas.find((c) => c.id === columnaId);
    if (!destino) return errorJson("Columna destino no encontrada en tu tablero.", 404);

    const indice = enteroRango(body.indice ?? body.orden ?? 0, 0, MAX_TARJETAS_TABLERO) ?? 0;
    const cambiaColumna = destino.id !== tarjeta.columnaId;

    if (cambiaColumna && destino.wipLimit) {
      const enDestino = await contarTarjetasActivasEnColumna(destino.id, tarjeta.id);
      if (enDestino === null) return errorJson("Base de datos no disponible.", 503);
      if (enDestino >= destino.wipLimit) {
        return errorJson(
          `La columna «${destino.titulo}» alcanzó su límite WIP de ${destino.wipLimit}.`,
          409
        );
      }
    }

    const destinoHecha = esColumnaHecha(destino.titulo);
    let fechaCompletada: string | null | undefined;
    if (destinoHecha && !tarjeta.fechaCompletada) {
      fechaCompletada = new Date().toISOString();
    } else if (!destinoHecha && tarjeta.fechaCompletada) {
      fechaCompletada = null;
    }

    const ok = await moverTarjetaTablero(tarjeta.id, destino.id, indice, fechaCompletada);
    if (ok === null) return errorJson("Base de datos no disponible.", 503);
    if (!ok) return errorJson("No se pudo mover la tarjeta.", 500);

    if (cambiaColumna) {
      await registrarActividadTarjeta(
        tarjeta.id,
        nombreActor(ctx.identidad),
        `Movió la tarjeta a «${destino.titulo}»`
      );
    }
    const actualizada = await obtenerTarjetaTablero(tarjeta.id);
    return NextResponse.json({ ok: true, tarjeta: actualizada });
  }

  // Actualizar campos
  const data: TarjetaUpdate = {};
  const cambios: string[] = [];

  if (body.titulo !== undefined) {
    const titulo = textoSimple(body.titulo, 200);
    if (!titulo) return errorJson("El título de la tarjeta es obligatorio.", 400);
    if (titulo !== tarjeta.titulo) {
      data.titulo = titulo;
      cambios.push("título");
    }
  }
  if (body.descripcion !== undefined) {
    const descripcion = textoLibre(body.descripcion, 10000);
    if (descripcion !== tarjeta.descripcion) {
      data.descripcion = descripcion;
      cambios.push("descripción");
    }
  }
  if (body.portada !== undefined) {
    const portada = normalizarFondo(body.portada);
    if (body.portada && !portada) {
      return errorJson(
        "Portada inválida. Usa un color, un degradado, una URL de imagen http(s) o una imagen local.",
        400
      );
    }
    if ((portada || "") !== (tarjeta.portada || "")) {
      data.portada = portada || null;
      cambios.push("portada");
    }
  }

  let fechaInicio = tarjeta.fechaInicio || "";
  let fechaVence = tarjeta.fechaVence || "";
  if (body.fechaInicio !== undefined) {
    fechaInicio = fechaDia(body.fechaInicio);
    if (body.fechaInicio && !fechaInicio) {
      return errorJson("Fecha de inicio inválida (usa YYYY-MM-DD).", 400);
    }
    if (fechaInicio !== (tarjeta.fechaInicio || "")) {
      data.fechaInicio = fechaInicio || undefined;
      cambios.push("fecha de inicio");
    }
  }
  if (body.fechaVence !== undefined) {
    fechaVence = fechaDia(body.fechaVence);
    if (body.fechaVence && !fechaVence) {
      return errorJson("Fecha de vencimiento inválida (usa YYYY-MM-DD).", 400);
    }
    if (fechaVence !== (tarjeta.fechaVence || "")) {
      data.fechaVence = fechaVence || undefined;
      cambios.push("fecha de vencimiento");
    }
  }
  if (!rangoFechasValido(fechaInicio, fechaVence)) {
    return errorJson("La fecha de inicio no puede ser posterior a la de vencimiento.", 400);
  }

  if (body.hitoMacroId !== undefined) {
    const hito = await validarHitoMacro(ctx, body.hitoMacroId);
    if (hito === null) return errorJson("El hito macro no pertenece a este proyecto.", 400);
    if (hito !== (tarjeta.hitoMacroId || "")) {
      data.hitoMacroId = hito || null;
      cambios.push(hito ? "hito macro" : "hito macro (desvinculado)");
    }
  }

  if (body.etiquetas !== undefined) {
    const etiquetas = await etiquetasValidas(ctx, body.etiquetas);
    const antes = [...tarjeta.etiquetas].sort().join(",");
    const despues = [...etiquetas].sort().join(",");
    if (antes !== despues) {
      data.etiquetas = etiquetas;
      cambios.push("etiquetas");
    }
  }

  if (body.checklist !== undefined) {
    const checklist = sanitizarChecklist(body.checklist);
    if (JSON.stringify(checklist) !== JSON.stringify(tarjeta.checklist)) {
      data.checklist = checklist;
      cambios.push("checklist");
    }
  }

  if (body.archivada !== undefined) {
    const archivada = Boolean(body.archivada);
    if (archivada !== tarjeta.archivada) {
      data.archivada = archivada;
      cambios.push(archivada ? "archivó la tarjeta" : "restauró la tarjeta");
    }
  }

  if (Object.keys(data).length === 0) {
    return NextResponse.json({ ok: true, tarjeta, sinCambios: true });
  }

  const ok = await actualizarTarjetaTablero(tarjeta.id, data);
  if (ok === null) return errorJson("Base de datos no disponible.", 503);
  if (!ok) return errorJson("No se pudo actualizar la tarjeta.", 500);

  let textoActividad = "Editó la tarjeta";
  if (cambios.length === 1) {
    const c = cambios[0];
    if (c === "checklist") textoActividad = "Actualizó la checklist";
    else if (c === "etiquetas") textoActividad = "Actualizó las etiquetas";
    else if (c === "archivó la tarjeta" || c === "restauró la tarjeta") textoActividad = `La ${c}`;
    else textoActividad = `Cambió ${c}`;
  } else if (cambios.length > 1) {
    textoActividad = `Editó la tarjeta (${cambios.join(", ")})`;
  }
  await registrarActividadTarjeta(tarjeta.id, nombreActor(ctx.identidad), textoActividad);

  const actualizada = await obtenerTarjetaTablero(tarjeta.id);
  return NextResponse.json({ ok: true, tarjeta: actualizada });
}

/** DELETE /api/panel/tablero/tarjetas?proyectoId=123&id=456 */
export async function DELETE(request: Request) {
  const { searchParams } = new URL(request.url);
  const ctxRes = await contextoColaborador(request, searchParams.get("proyectoId"));
  if (!ctxRes.ok) return ctxRes.error;

  const estado = await cargarEstado(ctxRes.valor, false);
  if (!estado) return errorJson("Tablero no encontrado.", 404);

  const id = searchParams.get("id") || "";
  const tarjeta = await tarjetaPropia(estado, id);
  if (!tarjeta) return errorJson("Tarjeta no encontrada en tu tablero.", 404);

  const ok = await eliminarTarjetaTablero(tarjeta.id);
  if (ok === null) return errorJson("Base de datos no disponible.", 503);
  if (!ok) return errorJson("No se pudo eliminar la tarjeta.", 500);
  return NextResponse.json({ ok: true });
}
