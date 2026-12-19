import { NextResponse } from "next/server";
import { crmAuthed, crmRateLimited, jsonBody, sinBase } from "@/lib/crm-auth";
import { actualizarTareaCRM, hayBaseCRM, listarTareasCRM } from "@/lib/crm-db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (!crmAuthed(request))
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  if (crmRateLimited(request))
    return NextResponse.json({ error: "Demasiadas solicitudes" }, { status: 429 });
  if (!hayBaseCRM()) return sinBase();
  const tareas = await listarTareasCRM();
  if (!tareas)
    return NextResponse.json(
      { error: "No se pudieron leer los seguimientos." },
      { status: 503 }
    );
  return NextResponse.json({ configured: true, tareas });
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!crmAuthed(request))
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  if (crmRateLimited(request))
    return NextResponse.json({ error: "Demasiadas solicitudes" }, { status: 429 });
  if (!hayBaseCRM()) return sinBase();

  const id = Number((await params).id);
  const body = await jsonBody(request);
  const estado = body?.estado;
  if (
    !Number.isInteger(id) ||
    id <= 0 ||
    (estado !== "hecha" && estado !== "cancelada" && estado !== "pendiente")
  ) {
    return NextResponse.json({ error: "Solicitud inválida" }, { status: 400 });
  }
  const ok = await actualizarTareaCRM(id, estado);
  if (ok === null)
    return NextResponse.json({ error: "Error de base de datos" }, { status: 503 });
  if (!ok)
    return NextResponse.json({ error: "Seguimiento no encontrado" }, { status: 404 });
  return NextResponse.json({ ok: true });
}
