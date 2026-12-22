import { NextResponse } from "next/server";
import { crmAuthed, crmRateLimited, jsonBody, sinBase } from "@/lib/crm-auth";
import { crearLeadCRM, hayBaseCRM, listarLeadsCRM } from "@/lib/crm-db";
import { esEstadoValido, esPrioridadValida } from "@/lib/crm-shared";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (!crmAuthed(request))
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  if (crmRateLimited(request))
    return NextResponse.json({ error: "Demasiadas solicitudes" }, { status: 429 });
  if (!hayBaseCRM()) return sinBase();

  const url = new URL(request.url);
  const arch = (url.searchParams.get("archivados") || "").toLowerCase();
  const leads = await listarLeadsCRM({
    q: url.searchParams.get("q") || "",
    estado: url.searchParams.get("estado") || "",
    limite: Number(url.searchParams.get("limite")) || 500,
    incluirArchivados: arch === "1" || arch === "true" || arch === "todos",
    soloArchivados: arch === "solo",
  });
  if (!leads)
    return NextResponse.json(
      { error: "No se pudieron leer los leads del CRM." },
      { status: 503 }
    );
  return NextResponse.json({ configured: true, leads });
}

export async function POST(request: Request) {
  if (!crmAuthed(request))
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  if (crmRateLimited(request))
    return NextResponse.json({ error: "Demasiadas solicitudes" }, { status: 429 });
  if (!hayBaseCRM()) return sinBase();

  const body = await jsonBody(request);
  if (!body) return NextResponse.json({ error: "JSON inválido" }, { status: 400 });
  const nombre = typeof body.nombre === "string" ? body.nombre.trim() : "";
  if (nombre.length < 2)
    return NextResponse.json({ error: "Escribe el nombre del contacto" }, { status: 400 });
  if (body.estado !== undefined && !esEstadoValido(body.estado))
    return NextResponse.json({ error: "Estado inválido" }, { status: 400 });
  if (body.prioridad !== undefined && !esPrioridadValida(body.prioridad))
    return NextResponse.json({ error: "Prioridad inválida" }, { status: 400 });

  const datos: Record<string, unknown> = { ...body };
  delete datos.archivado;
  delete datos.archivadoEn;
  const lead = await crearLeadCRM({ ...datos, nombre } as Parameters<typeof crearLeadCRM>[0]);
  if (!lead)
    return NextResponse.json(
      { error: "No se pudo guardar el lead. Revisa DATABASE_URL." },
      { status: 503 }
    );
  return NextResponse.json({ ok: true, lead }, { status: 201 });
}
