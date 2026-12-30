import { NextResponse } from "next/server";
import { clientIp, createRateLimiter } from "@/lib/proposal";
import { obtenerIdentidad, type IdentidadPanel } from "@/lib/panel-auth";
import {
  ESTADOS_HITO,
  actualizarHito,
  crearHito,
  eliminarHito,
  hayBaseDeDatos,
  obtenerAsignadoHito,
  obtenerChecklist,
  obtenerEstadoHito,
  obtenerProyectoDeHito,
  obtenerUsuarioPorId,
  sanitizarChecklist,
  tieneAccesoProyecto,
  type EstadoHito,
} from "@/lib/proyectos-db";

/** Hitos del portal de clientes (privado). */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const limited = createRateLimiter(180, 60 * 60 * 1000);

function texto(v: unknown, max: number): string {
  return typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, max) : "";
}

function fecha(v: unknown): string {
  const s = typeof v === "string" ? v.trim() : "";
  return /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : "";
}

function datos(body: Record<string, unknown>) {
  return {
    titulo: texto(body.titulo, 160),
    descripcion: typeof body.descripcion === "string" ? body.descripcion.trim().slice(0, 1000) : "",
    estado: (ESTADOS_HITO.includes(body.estado as EstadoHito)
      ? body.estado
      : "pendiente") as EstadoHito,
    fecha: fecha(body.fecha),
    asignadoA: texto(body.asignadoA, 20),
    checklist: Array.isArray(body.checklist)
      ? sanitizarChecklist(body.checklist)
      : undefined,
  };
}

async function accesoProyecto(
  request: Request,
  proyectoId: number
): Promise<{ identidad: IdentidadPanel; respuesta: null } | { identidad: null; respuesta: NextResponse }> {
  const identidad = await obtenerIdentidad(request).catch(() => null);
  if (!identidad) {
    return { identidad: null, respuesta: NextResponse.json({ error: "No autorizado" }, { status: 401 }) };
  }
  const acceso = await tieneAccesoProyecto(
    proyectoId,
    identidad.rol === "owner" ? null : identidad.usuarioId
  ).catch(() => null);
  if (acceso === null) {
    return { identidad: null, respuesta: NextResponse.json({ error: "Base de datos no configurada" }, { status: 503 }) };
  }
  if (!acceso) {
    return { identidad: null, respuesta: NextResponse.json({ error: "Este proyecto no está asignado a tu cuenta." }, { status: 403 }) };
  }
  return { identidad, respuesta: null };
}

async function asignadoValido(
  asignadoA: string,
  identidad: IdentidadPanel
): Promise<boolean> {
  if (!asignadoA) return true;
  if (identidad.rol === "colaborador") return asignadoA === identidad.usuarioId;
  const usuario = await obtenerUsuarioPorId(asignadoA).catch(() => null);
  return !!usuario?.activo;
}

export async function POST(request: Request) {
  if (limited(clientIp(request))) {
    return NextResponse.json({ error: "Demasiadas solicitudes" }, { status: 429 });
  }
  if (!hayBaseDeDatos()) {
    return NextResponse.json({ configured: false }, { status: 503 });
  }

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "JSON inválido" }, { status: 400 });
  }

  const proyectoId = Number(body.proyectoId);
  const data = datos(body);
  if (!Number.isInteger(proyectoId) || proyectoId <= 0) {
    return NextResponse.json({ error: "Proyecto inválido" }, { status: 400 });
  }
  if (!data.titulo) {
    return NextResponse.json({ error: "El título del hito es obligatorio." }, { status: 400 });
  }
  const { identidad, respuesta } = await accesoProyecto(request, proyectoId);
  if (respuesta) return respuesta;
  if (!(await asignadoValido(data.asignadoA, identidad))) {
    return NextResponse.json({ error: "Responsable inválido para este proyecto." }, { status: 400 });
  }
  // Nadie se autoaprueba: solo el owner marca un hito como completado.
  if (identidad.rol === "colaborador" && data.estado === "completado") {
    return NextResponse.json(
      { error: "Solo Wilson (owner) puede marcar un hito como completado. Deja el hito en «En revisión»." },
      { status: 403 }
    );
  }
  if (
    (data.estado === "en_revision" || data.estado === "completado") &&
    data.checklist &&
    data.checklist.length > 0 &&
    !data.checklist.every((i) => i.hecho)
  ) {
    return NextResponse.json(
      { error: "Completa primero el checklist de este hito antes de pasarlo a «En revisión» o «Completado»." },
      { status: 403 }
    );
  }

  const id = await crearHito(proyectoId, data);
  if (!id) {
    return NextResponse.json({ error: "No se pudo crear el hito." }, { status: 500 });
  }
  return NextResponse.json({ ok: true, id });
}

export async function PATCH(request: Request) {
  if (limited(clientIp(request))) {
    return NextResponse.json({ error: "Demasiadas solicitudes" }, { status: 429 });
  }
  if (!hayBaseDeDatos()) {
    return NextResponse.json({ configured: false }, { status: 503 });
  }

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "JSON inválido" }, { status: 400 });
  }

  const id = Number(body.id);
  const data = datos(body);
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: "Id inválido" }, { status: 400 });
  }
  if (!data.titulo) {
    return NextResponse.json({ error: "El título del hito es obligatorio." }, { status: 400 });
  }
  const proyectoIdStr = await obtenerProyectoDeHito(id).catch(() => null);
  if (!proyectoIdStr) {
    return NextResponse.json({ error: "No se encontró el hito." }, { status: 404 });
  }
  const { identidad, respuesta } = await accesoProyecto(request, Number(proyectoIdStr));
  if (respuesta) return respuesta;
  // Un colaborador puede editar un hito asignado a otro sin cambiar el
  // responsable; lo prohibido es reasignarlo a un tercero.
  const asignadoActual = await obtenerAsignadoHito(id).catch(() => null);
  const mismoAsignado =
    asignadoActual !== null && data.asignadoA === asignadoActual;
  if (
    !mismoAsignado &&
    !(await asignadoValido(data.asignadoA, identidad))
  ) {
    return NextResponse.json({ error: "Responsable inválido para este proyecto." }, { status: 400 });
  }
  if (identidad.rol === "colaborador") {
    // Nadie se autoaprueba: solo el owner marca un hito como completado.
    if (data.estado === "completado") {
      return NextResponse.json(
        { error: "Solo Wilson (owner) puede marcar un hito como completado. Deja el hito en «En revisión»." },
        { status: 403 }
      );
    }
    // Y tampoco revierte el QA del owner sobre un hito ya completado.
    const estadoActual = await obtenerEstadoHito(id).catch(() => null);
    if (estadoActual === null) {
      return NextResponse.json(
        { error: "No se pudo verificar el estado actual del hito. Intenta de nuevo." },
        { status: 503 }
      );
    }
    if (estadoActual === "completado") {
      return NextResponse.json(
        { error: "Este hito ya fue completado por Wilson. Solo él puede moverlo de nuevo." },
        { status: 403 }
      );
    }
  }

  // Checklist: para pasar a «En revisión» o «Completado» debe estar al 100%.
  if (data.estado === "en_revision" || data.estado === "completado") {
    const actual = await obtenerEstadoHito(id).catch(() => null);
    if (actual && actual !== data.estado) {
      const items =
        data.checklist !== undefined
          ? data.checklist
          : await obtenerChecklist(id).catch(() => null);
      if (items === null) {
        return NextResponse.json(
          { error: "No se pudo verificar el checklist del hito. Intenta de nuevo." },
          { status: 503 }
        );
      }
      if (items.length > 0 && !items.every((i) => i.hecho)) {
        return NextResponse.json(
          {
            error:
              "Completa primero el checklist de este hito antes de pasarlo a «" +
              (data.estado === "completado" ? "Completado" : "En revisión") +
              "».",
          },
          { status: 403 }
        );
      }
    }
  }

  const ok = await actualizarHito(id, data);
  if (ok === null) {
    return NextResponse.json({ error: "Base de datos no configurada" }, { status: 503 });
  }
  if (!ok) {
    return NextResponse.json({ error: "No se encontró el hito." }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}

export async function DELETE(request: Request) {
  const identidad = await obtenerIdentidad(request).catch(() => null);
  if (!identidad) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }
  if (identidad.rol !== "owner") {
    return NextResponse.json({ error: "Solo Wilson (owner) puede borrar hitos." }, { status: 403 });
  }
  if (limited(clientIp(request))) {
    return NextResponse.json({ error: "Demasiadas solicitudes" }, { status: 429 });
  }
  if (!hayBaseDeDatos()) {
    return NextResponse.json({ configured: false }, { status: 503 });
  }

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "JSON inválido" }, { status: 400 });
  }
  const id = Number(body.id);
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: "Id inválido" }, { status: 400 });
  }

  const ok = await eliminarHito(id);
  if (ok === null) {
    return NextResponse.json({ error: "Base de datos no configurada" }, { status: 503 });
  }
  if (!ok) {
    return NextResponse.json({ error: "No se encontró el hito." }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
