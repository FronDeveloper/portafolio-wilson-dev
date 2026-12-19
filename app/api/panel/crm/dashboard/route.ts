import { NextResponse } from "next/server";
import { crmAuthed, crmRateLimited } from "@/lib/crm-auth";
import { hayBaseCRM, obtenerDashboardCRM } from "@/lib/crm-db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (!crmAuthed(request))
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  if (crmRateLimited(request))
    return NextResponse.json({ error: "Demasiadas solicitudes" }, { status: 429 });
  if (!hayBaseCRM())
    return NextResponse.json({ configured: false, dashboard: null });

  const dashboard = await obtenerDashboardCRM();
  if (!dashboard)
    return NextResponse.json(
      { error: "No se pudo leer la base de datos del CRM." },
      { status: 503 }
    );
  return NextResponse.json({ configured: true, dashboard });
}
