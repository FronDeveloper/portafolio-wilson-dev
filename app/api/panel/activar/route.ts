import { NextResponse } from "next/server";
import { clientIp, createRateLimiter } from "@/lib/proposal";
import { activarCuentaConToken, hayBaseDeDatos } from "@/lib/proyectos-db";

/**
 * Activación de cuenta de colaborador desde el enlace del correo.
 *   POST { token, password } → fija la contraseña y consume el token.
 */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const limited = createRateLimiter(10, 60 * 60 * 1000);

export async function POST(request: Request) {
  if (limited(clientIp(request))) {
    return NextResponse.json({ error: "Demasiados intentos. Espera una hora e intenta de nuevo." }, { status: 429 });
  }
  if (!hayBaseDeDatos()) {
    return NextResponse.json({ error: "Base de datos no configurada" }, { status: 503 });
  }

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "JSON inválido" }, { status: 400 });
  }

  const token = typeof body.token === "string" ? body.token.trim() : "";
  const password = typeof body.password === "string" ? body.password : "";
  if (!token) {
    return NextResponse.json({ error: "Falta el token de invitación." }, { status: 400 });
  }
  if (password.length < 10) {
    return NextResponse.json(
      { error: "La contraseña debe tener al menos 10 caracteres." },
      { status: 400 }
    );
  }

  const ok = await activarCuentaConToken(token, password).catch(() => false);
  if (!ok) {
    return NextResponse.json(
      { error: "Este enlace ya no es válido. Puede haber vencido (72 horas) o ya fue usado. Pide a Wilson que te reenvíe la invitación." },
      { status: 400 }
    );
  }
  return NextResponse.json({ ok: true });
}
