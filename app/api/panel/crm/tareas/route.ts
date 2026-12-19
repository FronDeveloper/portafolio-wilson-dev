import { NextResponse } from "next/server";
import { crmAuthed, crmRateLimited, sinBase } from "@/lib/crm-auth";
import { hayBaseCRM, listarTareasCRM } from "@/lib/crm-db";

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
