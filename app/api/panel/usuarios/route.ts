import { NextResponse } from "next/server";
import { clientIp, createRateLimiter } from "@/lib/proposal";
import { panelAuthed } from "@/lib/panel-auth";
import {
  crearUsuarioColaborador,
  fijarActivoUsuario,
  generarInvitacion,
  hayBaseDeDatos,
  listarUsuarios,
  obtenerUsuarioPorEmail,
  obtenerUsuarioPorId,
} from "@/lib/proyectos-db";
import { enviarInvitacionColaborador } from "@/lib/email";
import { SITE_URL } from "@/lib/pricing";

/**
 * Equipo del panel (solo owner).
 *   GET   → lista de usuarios (sin contraseñas)
 *   POST  → crea un colaborador { nombre, email, password }
 *   PATCH → activa/desactiva { id, activo }
 */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const limited = createRateLimiter(60, 60 * 60 * 1000);

function texto(v: unknown, max: number): string {
  return typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, max) : "";
}

async function enviarInvitacion(
  usuario: { email: string; nombre: string },
  token: string
): Promise<boolean> {
  try {
    const { error } = await enviarInvitacionColaborador({
      to: usuario.email,
      nombre: usuario.nombre || usuario.email,
      urlActivacion: `${SITE_URL}/panel/activar?token=${encodeURIComponent(token)}`,
    });
    return !error;
  } catch {
    return false;
  }
}

export async function GET(request: Request) {
  if (!panelAuthed(request)) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }
  if (!hayBaseDeDatos()) {
    return NextResponse.json({ configured: false, usuarios: [] });
  }
  const usuarios = await listarUsuarios();
  if (usuarios === null) {
    return NextResponse.json(
      { error: "No se pudo leer la base de datos. Revisa DATABASE_URL." },
      { status: 503 }
    );
  }
  return NextResponse.json({ configured: true, usuarios });
}

export async function POST(request: Request) {
  if (!panelAuthed(request)) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }
  if (limited(clientIp(request))) {
    return NextResponse.json({ error: "Demasiadas solicitudes" }, { status: 429 });
  }
  if (!hayBaseDeDatos()) {
    return NextResponse.json({ configured: false }, { status: 503 });
  }

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "JSON inválido" }, { status: 400 });
  }

  const nombre = texto(body.nombre, 120);
  const email = texto(body.email, 160).toLowerCase();

  // Reenvío de la invitación (enlace nuevo, válido 72 h).
  if (body.accion === "reenviar") {
    const id = texto(body.id, 20);
    if (!/^\d+$/.test(id)) {
      return NextResponse.json({ error: "Id inválido" }, { status: 400 });
    }
    const usuario = await obtenerUsuarioPorId(id).catch(() => null);
    if (!usuario) {
      return NextResponse.json({ error: "No se encontró el colaborador." }, { status: 404 });
    }
    const token = await generarInvitacion(id).catch(() => null);
    if (!token) {
      return NextResponse.json({ error: "No se pudo generar la invitación." }, { status: 500 });
    }
    const correoEnviado = await enviarInvitacion(usuario, token);
    return NextResponse.json({
      ok: true,
      correoEnviado,
      aviso: correoEnviado
        ? undefined
        : "La invitación se generó, pero el correo no se pudo enviar. Activa la entrega de correo o avísale a la persona por otro canal.",
    });
  }

  if (!nombre || !email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    return NextResponse.json(
      { error: "Escribe un nombre y un correo válido." },
      { status: 400 }
    );
  }

  const existente = await obtenerUsuarioPorEmail(email).catch(() => null);
  if (existente) {
    return NextResponse.json(
      { error: "Ya existe una cuenta con ese correo. Usa «Reenviar invitación» si no puede entrar." },
      { status: 409 }
    );
  }

  const creado = await crearUsuarioColaborador({ nombre, email });
  if (!creado) {
    return NextResponse.json(
      { error: "No se pudo crear el colaborador." },
      { status: 500 }
    );
  }
  const { setupToken, ...usuario } = creado;
  const correoEnviado = await enviarInvitacion(usuario, setupToken);
  return NextResponse.json({
    ok: true,
    usuario,
    correoEnviado,
    aviso: correoEnviado
      ? undefined
      : "La cuenta se creó, pero el correo de invitación no se pudo enviar. Usa «Reenviar invitación» más tarde o entrégale el acceso por otro canal.",
  });
}

export async function PATCH(request: Request) {
  if (!panelAuthed(request)) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }
  if (!hayBaseDeDatos()) {
    return NextResponse.json({ configured: false }, { status: 503 });
  }

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "JSON inválido" }, { status: 400 });
  }

  const id = texto(body.id, 20);
  if (!/^\d+$/.test(id) || typeof body.activo !== "boolean") {
    return NextResponse.json({ error: "Datos inválidos" }, { status: 400 });
  }

  const ok = await fijarActivoUsuario(id, body.activo);
  if (ok === null) {
    return NextResponse.json(
      { error: "Base de datos no configurada" },
      { status: 503 }
    );
  }
  if (!ok) {
    return NextResponse.json({ error: "No se encontró el usuario." }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
