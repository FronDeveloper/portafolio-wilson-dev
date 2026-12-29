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

function escaparHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/**
 * Invitación para que un colaborador active su cuenta en el panel de
 * proyectos de Indexxel. El enlace lleva un token de un solo uso (72 h);
 * la contraseña la elige el colaborador, nunca viaja por correo.
 */
export async function enviarInvitacionColaborador(opts: {
  to: string;
  nombre: string;
  urlActivacion: string;
}) {
  const nombre = escaparHtml(opts.nombre || "colaborador");
  const url = escaparHtml(opts.urlActivacion);
  return enviarEmail({
    nombreRemitente: "Indexxel",
    to: opts.to,
    subject: "Te invitaron a trabajar en Indexxel · activa tu acceso",
    html: `
      <div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;color:#26364C">
        <p style="font-size:12px;letter-spacing:2px;color:#4D94F0;font-weight:bold;margin:0">INDEXXEL</p>
        <h1 style="font-size:22px;color:#0F294E;margin:8px 0 12px">Hola, ${nombre}</h1>
        <p style="font-size:15px;line-height:1.6">
          Wilson te dio acceso al espacio de trabajo de proyectos de Indexxel.
          Desde ahí verás tus tareas asignadas, el tablero de avance y los
          documentos de cada cliente.
        </p>
        <p style="font-size:15px;line-height:1.6">
          Activa tu cuenta creando tu contraseña:
        </p>
        <p style="margin:24px 0">
          <a href="${url}" style="background:#0F294E;color:#ffffff;text-decoration:none;font-weight:bold;padding:12px 22px;border-radius:10px;display:inline-block">
            Activar mi acceso
          </a>
        </p>
        <p style="font-size:13px;line-height:1.6;color:#52657E">
          Este enlace es personal y vence en 72 horas. Si no esperabas este
          correo, ignóralo: nadie podrá entrar sin activarlo.
        </p>
        <p style="font-size:13px;color:#52657E;margin-top:24px">
          Indexxel · Tecnología que impulsa tus ideas.<br>
          contacto@indexxel.com
        </p>
      </div>
    `,
  });
}
