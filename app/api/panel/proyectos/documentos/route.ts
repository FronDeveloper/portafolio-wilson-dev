import { NextResponse } from "next/server";
import { clientIp, createRateLimiter } from "@/lib/proposal";
import { panelAuthed } from "@/lib/panel-auth";
import {
  agregarDocumento,
  eliminarDocumento,
  hayBaseDeDatos,
} from "@/lib/proyectos-db";

/**
 * Documentos del portal de clientes (privado).
 * Wilson agrega enlaces http(s) a la propuesta, contrato, acta de entrega,
 * factura electrónica u otros archivos. El cliente los ve en su portal
 * privado /proyecto/<token>.
 */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const limited = createRateLimiter(120, 60 * 60 * 1000);

function texto(v: unknown, max: number): string {
  return typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, max) : "";
}

function fecha(v: unknown): string {
  const s = typeof v === "string" ? v.trim() : "";
  return /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : "";
}

function urlSegura(v: unknown): string {
  const s = typeof v === "string" ? v.trim().slice(0, 1000) : "";
  if (!s) return "";
  return /^https?:\/\//i.test(s) ? s : "";
}

export async function POST(request: Request) {
  if (!panelAuthed(request)) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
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

  const proyectoId = Number(body.proyectoId);
  const nombre = texto(body.nombre, 160);
  const url = urlSegura(body.url);
  if (!Number.isInteger(proyectoId) || proyectoId <= 0) {
    return NextResponse.json({ error: "Proyecto inválido" }, { status: 400 });
  }
  if (!nombre) {
    return NextResponse.json(
      { error: "El nombre del documento es obligatorio." },
      { status: 400 }
    );
  }
  if (!url) {
    return NextResponse.json(
      { error: "El enlace debe empezar por http:// o https://" },
      { status: 400 }
    );
  }

  const documento = await agregarDocumento(proyectoId, {
    tipo: texto(body.tipo, 30) || "otro",
    nombre,
    url,
    fecha: fecha(body.fecha),
  });
  if (documento === null) {
    return NextResponse.json(
      { error: "No se pudo guardar el documento." },
      { status: 500 }
    );
  }
  if (documento === "no_encontrado") {
    return NextResponse.json(
      { error: "No se encontró el proyecto." },
      { status: 404 }
    );
  }
  if (documento === "limite") {
    return NextResponse.json(
      { error: "Este proyecto ya tiene el máximo de 80 documentos." },
      { status: 400 }
    );
  }
  return NextResponse.json({ ok: true, documento });
}

export async function DELETE(request: Request) {
  if (!panelAuthed(request)) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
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

  const proyectoId = Number(body.proyectoId);
  const documentoId = texto(body.id, 80);
  if (!Number.isInteger(proyectoId) || proyectoId <= 0) {
    return NextResponse.json({ error: "Proyecto inválido" }, { status: 400 });
  }
  if (!documentoId) {
    return NextResponse.json({ error: "Documento inválido" }, { status: 400 });
  }

  const ok = await eliminarDocumento(proyectoId, documentoId);
  if (ok === null) {
    return NextResponse.json(
      { error: "Base de datos no configurada" },
      { status: 503 }
    );
  }
  if (!ok) {
    return NextResponse.json(
      { error: "No se encontró el documento." },
      { status: 404 }
    );
  }
  return NextResponse.json({ ok: true });
}
