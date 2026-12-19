import { NextResponse } from "next/server";
import { crmAuthed, crmRateLimited, jsonBody, sinBase } from "@/lib/crm-auth";
import { crearTareaCRM, hayBaseCRM } from "@/lib/crm-db";
import { esTipoTarea } from "@/lib/crm-shared";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!crmAuthed(request))
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  if (crmRateLimited(request))
    return NextResponse.json({ error: "Demasiadas solicitudes" }, { status: 429 });
  if (!hayBaseCRM()) return sinBase();

  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0)
    return NextResponse.json({ error: "Id inválido" }, { status: 400 });
  const body = await jsonBody(request);
  if (!body || !esTipoTarea(body.tipo))
    return NextResponse.json({ error: "Tipo de seguimiento inválido" }, { status: 400 });
  const fechaHora = typeof body.fechaHora === "string" ? body.fechaHora : "";
  if (!fechaHora || Number.isNaN(new Date(fechaHora).getTime()))
    return NextResponse.json({ error: "Fecha y hora inválidas" }, { status: 400 });

  const ok = await crearTareaCRM(id, {
    tipo: body.tipo,
    titulo: typeof body.titulo === "string" ? body.titulo : "",
    descripcion: typeof body.descripcion === "string" ? body.descripcion : "",
    fechaHora,
    responsable: typeof body.responsable === "string" ? body.responsable : "",
  });
  if (!ok)
    return NextResponse.json(
      { error: "No se pudo crear el seguimiento." },
      { status: 503 }
    );
  return NextResponse.json({ ok: true }, { status: 201 });
}
