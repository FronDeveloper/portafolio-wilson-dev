import { Resend } from "resend";

/**
 * Envío de correo con remitente de respaldo.
 *
 * El remitente configurado (EMAIL_FROM) puede fallar si su dominio aún no
 * está verificado en Resend (p. ej. mientras falta el DNS en Hostinger).
 * En ese caso Resend devuelve 403 y el correo se perdería. Para evitarlo,
 * se intenta primero con EMAIL_FROM y, si falla, con el remitente de prueba
 * de Resend (onboarding@resend.dev), que sí entrega al correo de la cuenta.
 *
 * Cuando el dominio quede verificado, EMAIL_FROM vuelve a funcionar y se usa
 * sin cambiar código.
 *
 * Devuelve la misma forma que Resend: { data, error }.
 */

export type EnvioEmail = {
  /** Nombre visible del remitente, ej. "Contacto Indexxel". */
  nombreRemitente: string;
  to: string | string[];
  replyTo?: string;
  subject: string;
  html: string;
};

const FALLBACK = "onboarding@resend.dev";

/** Copias fijas de avisos: correo corporativo + respaldo personal. */
const AVISO_CORPORATIVO = "contacto@indexxel.com";
const AVISO_PERSONAL = "wilson.arroyo12@gmail.com";

/**
 * Destinatarios de los avisos de nuevos mensajes/leads.
 * Siempre incluye el correo corporativo y la copia personal; NOTIFY_EMAIL
 * puede añadir direcciones extra separadas por coma (nunca las reemplaza).
 */
export function destinatariosAviso(): string[] {
  const extra = (process.env.NOTIFY_EMAIL || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  return Array.from(new Set([AVISO_CORPORATIVO, AVISO_PERSONAL, ...extra]));
}

function remitentes(nombre: string): string[] {
  const preferido = (process.env.EMAIL_FROM || "").trim();
  const froms: string[] = [];
  if (preferido) froms.push(`${nombre} <${preferido}>`);
  if (preferido !== FALLBACK) froms.push(`${nombre} <${FALLBACK}>`);
  return froms;
}

export async function enviarEmail(opts: EnvioEmail): Promise<{
  data: { id: string } | null;
  error: unknown | null;
  remitente?: string;
}> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return {
      data: null,
      error: new Error("RESEND_API_KEY no está configurada"),
    };
  }

  const resend = new Resend(apiKey);
  const to = Array.isArray(opts.to) ? opts.to : [opts.to];
  let ultimoError: unknown = null;

  for (const from of remitentes(opts.nombreRemitente)) {
    try {
      const { data, error } = await resend.emails.send({
        from,
        to,
        ...(opts.replyTo ? { replyTo: opts.replyTo } : {}),
        subject: opts.subject,
        html: opts.html,
      });
      if (!error) {
        return { data: data ?? null, error: null, remitente: from };
      }
      ultimoError = error;
      console.error(
        `[email] Resend rechazó el envío con "${from}":`,
        JSON.stringify(error).slice(0, 300)
      );
    } catch (err) {
      ultimoError = err;
      console.error(`[email] Error enviando con "${from}":`, err);
    }
  }

  return { data: null, error: ultimoError };
}
