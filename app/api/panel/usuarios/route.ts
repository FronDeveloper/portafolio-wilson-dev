import { NextResponse } from "next/server";
import { clientIp, createRateLimiter } from "@/lib/proposal";
import { panelAuthed } from "@/lib/panel-auth";
import {
  crearUsuarioColaborador,
  fijarActivoUsuario,
  hayBaseDeDatos,
  listarUsuarios,
  obtenerUsuarioPorEmail,
} from "@/lib/proyectos-db";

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
  const password = typeof body.password === "string" ? body.password : "";
  if (!nombre || !email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    return NextResponse.json(
      { error: "Escribe un nombre y un correo válido." },
      { status: 400 }
    );
  }
  if (password.length < 10) {
    return NextResponse.json(
      { error: "La contraseña temporal debe tener al menos 10 caracteres." },
      { status: 400 }
    );
  }

  const existente = await obtenerUsuarioPorEmail(email).catch(() => null);
  if (existente) {
    return NextResponse.json(
      { error: "Ya existe una cuenta con ese correo." },
      { status: 409 }
    );
  }

  const usuario = await crearUsuarioColaborador({ nombre, email, password });
  if (!usuario) {
    return NextResponse.json(
      { error: "No se pudo crear el colaborador." },
      { status: 500 }
    );
  }
  return NextResponse.json({ ok: true, usuario });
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
