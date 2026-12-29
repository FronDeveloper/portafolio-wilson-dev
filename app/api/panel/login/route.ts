import { NextResponse } from "next/server";
import {
  PANEL_COOKIE,
  PANEL_MAX_AGE,
  checkPanelPassword,
  clientIp,
  createRateLimiter,
  expectedPanelToken,
  isValidPanelToken,
} from "@/lib/proposal";
import {
  firmarTokenColaborador,
  obtenerIdentidad,
  readPanelCookie,
} from "@/lib/panel-auth";
import {
  hayBaseDeDatos,
  obtenerUsuarioPorEmail,
  verificarPasswordUsuario,
} from "@/lib/proyectos-db";

/**
 * Autenticación del panel privado /panel
 *   POST    { password }          → owner (Wilson, PANEL_PASSWORD)
 *   POST    { email, password }   → colaborador con cuenta propia
 *   GET                         → { authed, configured, rol, usuario }
 *   DELETE                      → cierra sesión (borra la cookie)
 */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const limited = createRateLimiter(10, 60 * 60 * 1000); // 10 intentos/hora/IP

function readCookie(request: Request): string | null {
  const raw = request.headers.get("cookie") || "";
  for (const part of raw.split(";")) {
    const [name, ...rest] = part.trim().split("=");
    if (name === PANEL_COOKIE) return rest.join("=");
  }
  return null;
}

function cookieSesion(res: NextResponse, token: string) {
  res.cookies.set(PANEL_COOKIE, token, {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/",
    maxAge: PANEL_MAX_AGE,
  });
  return res;
}

export async function GET(request: Request) {
  if (isValidPanelToken(readCookie(request))) {
    return NextResponse.json({
      authed: true,
      configured: !!process.env.PANEL_PASSWORD,
      rol: "owner",
      usuario: null,
    });
  }
  const identidad = await obtenerIdentidad(request).catch(() => null);
  return NextResponse.json({
    authed: !!identidad,
    configured: !!process.env.PANEL_PASSWORD,
    rol: identidad?.rol || null,
    usuario: identidad?.usuario || null,
  });
}

export async function POST(request: Request) {
  if (limited(clientIp(request))) {
    return NextResponse.json(
      { error: "Demasiados intentos. Espera una hora e intenta de nuevo." },
      { status: 429 }
    );
  }

  if (!process.env.PANEL_PASSWORD) {
    return NextResponse.json(
      {
        error:
          "PANEL_PASSWORD no está configurada. Agrégala en Vercel → Settings → Environment Variables y redespliega.",
      },
      { status: 503 }
    );
  }

  let body: { password?: unknown; email?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "JSON inválido" }, { status: 400 });
  }

  const password = typeof body.password === "string" ? body.password : "";
  const email = typeof body.email === "string" ? body.email.trim() : "";
  if (!password) {
    return NextResponse.json({ error: "Escribe la contraseña" }, { status: 400 });
  }

  // Cuenta de colaborador (solo proyectos asignados).
  if (email && hayBaseDeDatos()) {
    const usuario = await obtenerUsuarioPorEmail(email).catch(() => null);
    if (
      usuario?.activo &&
      usuario.rol === "colaborador" &&
      verificarPasswordUsuario(usuario.passwordHash, password)
    ) {
      const tokenColab = firmarTokenColaborador(usuario.id);
      if (tokenColab) {
        return cookieSesion(
          NextResponse.json({ ok: true, rol: "colaborador" }),
          tokenColab
        );
      }
    }
    return NextResponse.json(
      { error: "Correo o contraseña incorrectos" },
      { status: 401 }
    );
  }

  const token = expectedPanelToken();
  const ok = !!token && checkPanelPassword(password);

  if (!ok) {
    return NextResponse.json({ error: "Contraseña incorrecta" }, { status: 401 });
  }

  const res = NextResponse.json({ ok: true, rol: "owner" });
  return cookieSesion(res, token!);
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(PANEL_COOKIE, "", {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return res;
}
