import { NextResponse } from "next/server";
import { obtenerIdentidad } from "@/lib/panel-auth";
import { clientIp } from "@/lib/proposal";
import { hayBaseDeDatos } from "@/lib/proyectos-db";
import {
  errorJson,
  limiteTablero,
  proyectoIdValido,
} from "@/lib/tablero-api";
import { obtenerSeguimientoTableros } from "@/lib/tablero-db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

/**
 * GET /api/panel/tablero/seguimiento?proyectoId=123
 * Solo Wilson (owner). Devuelve los tableros de colaboradores con sus
 * columnas, tarjetas activas, etiquetas e hitos macro (solo lectura).
 * Sin proyectoId agrega todos los proyectos.
 */
export async function GET(request: Request) {
  if (limiteTablero(clientIp(request))) {
    return errorJson("Demasiadas solicitudes. Espera un momento.", 429);
  }
  const identidad = await obtenerIdentidad(request).catch(() => null);
  if (!identidad) return errorJson("No autorizado.", 401);
  if (identidad.rol !== "owner") {
    return errorJson("La vista de Seguimiento es exclusiva de Wilson (owner).", 403);
  }
  if (!hayBaseDeDatos()) {
    return NextResponse.json(
      { configured: false, error: "Base de datos no configurada." },
      { status: 503 }
    );
  }

  const { searchParams } = new URL(request.url);
  const proyectoIdParam = searchParams.get("proyectoId");
  let proyectoId: number | undefined;
  if (proyectoIdParam) {
    const n = proyectoIdValido(proyectoIdParam);
    if (!n) return errorJson("proyectoId inválido.", 400);
    proyectoId = n;
  }

  const seguimientos = await obtenerSeguimientoTableros(proyectoId);
  if (seguimientos === null) {
    return errorJson("No se pudo cargar el seguimiento.", 503);
  }
  return NextResponse.json({ configured: true, seguimientos });
}
