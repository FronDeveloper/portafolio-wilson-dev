import { NextResponse } from "next/server";
import { crmAuthed, crmRateLimited, jsonBody, sinBase } from "@/lib/crm-auth";
import { crearOportunidadCRM, hayBaseCRM } from "@/lib/crm-db";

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
  if (!body || typeof body.nombre !== "string" || body.nombre.trim().length < 2)
    return NextResponse.json({ error: "Escribe el nombre de la oportunidad" }, { status: 400 });

  const ok = await crearOportunidadCRM(id, {
    nombre: body.nombre,
    servicio: typeof body.servicio === "string" ? body.servicio : "",
    descripcion: typeof body.descripcion === "string" ? body.descripcion : "",
    valorEstimado: Number(body.valorEstimado) || 0,
    fechaCierreEstimada:
      typeof body.fechaCierreEstimada === "string" ? body.fechaCierreEstimada : "",
  });
  if (!ok)
    return NextResponse.json(
      { error: "No se pudo crear la oportunidad." },
      { status: 503 }
    );
  return NextResponse.json({ ok: true }, { status: 201 });
}
