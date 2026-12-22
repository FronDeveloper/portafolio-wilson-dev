import { NextResponse } from "next/server";
import { crmAuthed, crmRateLimited, jsonBody, sinBase } from "@/lib/crm-auth";
import {
  actualizarLeadCRM,
  eliminarLeadCRM,
  hayBaseCRM,
  obtenerLeadCRM,
  type CrmLeadInput,
} from "@/lib/crm-db";
import { esEstadoValido, esPrioridadValida } from "@/lib/crm-shared";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

/**
 * Campos que el panel puede editar. Se excluyen a propósito id, creadoEn,
 * origen y utm (la atribución original no se reescribe desde la ficha).
 */
const CAMPOS_EDITABLES = [
  "nombre",
  "empresa",
  "cargo",
  "telefono",
  "whatsapp",
  "email",
  "pais",
  "ciudad",
  "tipoNegocio",
  "sector",
  "sitioWeb",
  "servicio",
  "etapaProyecto",
  "problema",
  "descripcion",
  "presupuesto",
  "urgencia",
  "fechaEstimada",
  "canal",
  "campania",
  "anuncio",
  "referencia",
  "landing",
  "paginaEntrada",
  "estado",
  "prioridad",
  "responsable",
  "notas",
  "diagnostico",
  "consentimiento",
  "consentimientoFinalidad",
] as const;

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
  if (body.archivado !== undefined && typeof body.archivado !== "boolean")
    return NextResponse.json({ error: "Valor de archivado inválido" }, { status: 400 });
  if (
    body.diagnostico !== undefined &&
    (typeof body.diagnostico !== "object" ||
      body.diagnostico === null ||
      Array.isArray(body.diagnostico))
  )
    return NextResponse.json({ error: "Diagnóstico inválido" }, { status: 400 });

  const cambios: Partial<CrmLeadInput> = {};
  for (const campo of CAMPOS_EDITABLES) {
    if (body[campo] !== undefined) {
      (cambios as Record<string, unknown>)[campo] = body[campo];
    }
  }

  if (body.nombre !== undefined) {
    const nombre = typeof body.nombre === "string" ? body.nombre.trim() : "";
    if (nombre.length < 2)
      return NextResponse.json({ error: "El nombre es obligatorio" }, { status: 400 });
    cambios.nombre = nombre;
  }
  if (body.email !== undefined) {
    const email = typeof body.email === "string" ? body.email.trim() : "";
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email))
      return NextResponse.json({ error: "Correo inválido" }, { status: 400 });
    cambios.email = email;
  }
  if (body.archivado !== undefined) {
    cambios.archivado = body.archivado as boolean;
    cambios.archivadoEn = body.archivado ? new Date().toISOString() : null;
  }
  if (cambios.consentimiento === true && !cambios.consentimientoFinalidad) {
    cambios.consentimientoFinalidad = "Gestión comercial y contacto";
  }

  const ok = await actualizarLeadCRM(id, cambios);
  if (ok === null)
    return NextResponse.json(
      { error: "No se pudo actualizar. Revisa DATABASE_URL." },
      { status: 503 }
    );
  if (!ok)
    return NextResponse.json({ error: "Lead no encontrado" }, { status: 404 });
  return NextResponse.json({ ok: true });
}

export async function DELETE(request: Request, { params }: Ctx) {
  if (!crmAuthed(request))
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  if (crmRateLimited(request))
    return NextResponse.json({ error: "Demasiadas solicitudes" }, { status: 429 });
  if (!hayBaseCRM()) return sinBase();

  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0)
    return NextResponse.json({ error: "Id inválido" }, { status: 400 });

  const ok = await eliminarLeadCRM(id);
  if (ok === null)
    return NextResponse.json(
      { error: "No se pudo eliminar. Revisa DATABASE_URL." },
      { status: 503 }
    );
  if (!ok)
    return NextResponse.json({ error: "Lead no encontrado" }, { status: 404 });
  return NextResponse.json({ ok: true });
}
