import {
  PANEL_COOKIE,
  clientIp,
  createRateLimiter,
  isValidPanelToken,
} from "@/lib/proposal";

/** Misma sesión que /panel (PANEL_PASSWORD → cookie de 7 días). */
export function crmAuthed(request: Request): boolean {
  const raw = request.headers.get("cookie") || "";
  for (const part of raw.split(";")) {
    const [name, ...rest] = part.trim().split("=");
    if (name === PANEL_COOKIE) return isValidPanelToken(rest.join("="));
  }
  return false;
}

const limited = createRateLimiter(180, 60 * 60 * 1000);

export function crmRateLimited(request: Request): boolean {
  return limited(clientIp(request));
}

export async function jsonBody(request: Request): Promise<Record<string, unknown> | null> {
  try {
    const body = await request.json();
    return body && typeof body === "object" && !Array.isArray(body)
      ? (body as Record<string, unknown>)
      : null;
  } catch {
    return null;
  }
}

export function sinBase() {
  return Response.json(
    {
      configured: false,
      error:
        "Sin base de datos: configura DATABASE_URL (Neon/Supabase) en Vercel y redespliega. Los formularios siguen enviando correo.",
    },
    { status: 503 }
  );
}
