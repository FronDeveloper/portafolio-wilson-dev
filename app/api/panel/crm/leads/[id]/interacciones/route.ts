import { NextResponse } from "next/server";
import { crmAuthed, crmRateLimited, jsonBody, sinBase } from "@/lib/crm-auth";
import { crearInteraccionCRM, hayBaseCRM } from "@/lib/crm-db";
import { esTipoActividad } from "@/lib/crm-shared";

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
  if (!body || !esTipoActividad(body.tipo))
    return NextResponse.json({ error: "Tipo de actividad inválido" }, { status: 400 });

  const ok = await crearInteraccionCRM(id, {
    tipo: body.tipo,
    fechaHora: typeof body.fechaHora === "string" ? body.fechaHora : undefined,
    descripcion: typeof body.descripcion === "string" ? body.descripcion : "",
    resultado: typeof body.resultado === "string" ? body.resultado : "",
    responsable: typeof body.responsable === "string" ? body.responsable : "",
    proximaAccion: typeof body.proximaAccion === "string" ? body.proximaAccion : "",
  });
  if (!ok)
    return NextResponse.json(
      { error: "No se pudo registrar la interacción." },
      { status: 503 }
    );
  return NextResponse.json({ ok: true }, { status: 201 });
}
