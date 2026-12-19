import { NextResponse } from "next/server";
import { crmAuthed, crmRateLimited, jsonBody, sinBase } from "@/lib/crm-auth";
import { actualizarLeadCRM, hayBaseCRM, obtenerLeadCRM } from "@/lib/crm-db";
import { esEstadoValido, esPrioridadValida } from "@/lib/crm-shared";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(request: Request, { params }: Ctx) {
  if (!crmAuthed(request))
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  if (crmRateLimited(request))
    return NextResponse.json({ error: "Demasiadas solicitudes" }, { status: 429 });
  if (!hayBaseCRM()) return sinBase();

  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0)
    return NextResponse.json({ error: "Id inválido" }, { status: 400 });
  const data = await obtenerLeadCRM(id);
  if (!data)
    return NextResponse.json({ error: "Lead no encontrado" }, { status: 404 });
  return NextResponse.json({ configured: true, ...data });
}

export async function PATCH(request: Request, { params }: Ctx) {
  if (!crmAuthed(request))
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  if (crmRateLimited(request))
    return NextResponse.json({ error: "Demasiadas solicitudes" }, { status: 429 });
  if (!hayBaseCRM()) return sinBase();

  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0)
    return NextResponse.json({ error: "Id inválido" }, { status: 400 });
  const body = await jsonBody(request);
  if (!body) return NextResponse.json({ error: "JSON inválido" }, { status: 400 });
  if (body.estado !== undefined && !esEstadoValido(body.estado))
    return NextResponse.json({ error: "Estado inválido" }, { status: 400 });
  if (body.prioridad !== undefined && !esPrioridadValida(body.prioridad))
    return NextResponse.json({ error: "Prioridad inválida" }, { status: 400 });

  const ok = await actualizarLeadCRM(id, body);
  if (ok === null)
    return NextResponse.json(
      { error: "No se pudo actualizar. Revisa DATABASE_URL." },
      { status: 503 }
    );
  if (!ok)
    return NextResponse.json({ error: "Lead no encontrado" }, { status: 404 });
  return NextResponse.json({ ok: true });
}
