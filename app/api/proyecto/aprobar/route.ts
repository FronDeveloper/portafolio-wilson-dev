import { NextResponse } from "next/server";
import { Resend } from "resend";
import { clientIp, createRateLimiter } from "@/lib/proposal";
import { aprobarHitoPorToken, hayBaseDeDatos } from "@/lib/proyectos-db";
import { CONTACT_EMAIL, SITE_HOST } from "@/lib/pricing";

/**
 * Aprobación de una etapa por parte del cliente.
 *
 * Público a propósito: el token privado del proyecto es la credencial.
 * Solo se puede aprobar una etapa que Indexxel marcó como completada,
 * una sola vez y dejando el nombre de quien aprueba.
 */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const limited = createRateLimiter(12, 60 * 60 * 1000);

function texto(v: unknown, max: number): string {
  return typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, max) : "";
}

function escapeHtml(v: string): string {
  return v
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Aviso por correo a Indexxel. Nunca bloquea la aprobación del cliente. */
async function avisarAprobacion(datos: {
  proyecto: string;
  hito: string;
  cliente: string;
}) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return;

  const to = process.env.NOTIFY_EMAIL || CONTACT_EMAIL;
  const fecha = new Date().toLocaleString("es-CO", {
    timeZone: "America/Bogota",
  });

  try {
    const resend = new Resend(apiKey);
    await resend.emails.send({
      from: `Aprobaciones Indexxel <${process.env.EMAIL_FROM || "onboarding@resend.dev"}>`,
      to: [to],
      subject: `✅ ${datos.cliente} aprobó una etapa — ${datos.proyecto}`,
      html: `
        <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;max-width:600px;margin:0 auto;background:#F4F7FB;padding:32px;border-radius:12px;">
          <div style="background:#0F294E;color:#fff;border-radius:10px;padding:18px 22px;margin-bottom:18px;">
            <p style="margin:0;font-size:15px;font-weight:600;">Etapa aprobada por el cliente</p>
            <p style="margin:4px 0 0;font-size:13px;color:#C7D3E6;">${escapeHtml(
              SITE_HOST
            )} · Portal del cliente</p>
          </div>
          <table style="width:100%;font-size:14px;border-collapse:collapse;color:#0F294E;">
            <tr><td style="padding:8px 0;color:#52657E;width:120px;">Proyecto:</td><td style="padding:8px 0;font-weight:600;">${escapeHtml(
              datos.proyecto
            )}</td></tr>
            <tr><td style="padding:8px 0;color:#52657E;">Etapa:</td><td style="padding:8px 0;font-weight:600;">${escapeHtml(
              datos.hito
            )}</td></tr>
            <tr><td style="padding:8px 0;color:#52657E;">Aprobó:</td><td style="padding:8px 0;">${escapeHtml(
              datos.cliente
            )}</td></tr>
            <tr><td style="padding:8px 0;color:#52657E;">Fecha:</td><td style="padding:8px 0;">${escapeHtml(
              fecha
            )}</td></tr>
          </table>
          <p style="margin:18px 0 0;font-size:13px;color:#52657E;line-height:1.6;">
            La aprobación ya quedó registrada en el portal. Puedes continuar con
            la siguiente etapa.
          </p>
        </div>
      `,
    });
  } catch (err) {
    console.error("[Portal] No se pudo enviar el aviso de aprobación:", err);
  }
}

export async function POST(request: Request) {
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

  const token = texto(body.token, 80);
  const hitoId = Number(body.hitoId);
  const nombre = texto(body.nombre, 80);

  if (token.length < 10) {
    return NextResponse.json({ error: "Enlace inválido." }, { status: 400 });
  }
  if (!Number.isInteger(hitoId) || hitoId <= 0) {
    return NextResponse.json({ error: "Etapa inválida." }, { status: 400 });
  }
  if (nombre.length < 2) {
    return NextResponse.json(
      { error: "Escribe tu nombre para registrar la aprobación." },
      { status: 400 }
    );
  }

  const resultado = await aprobarHitoPorToken(token, hitoId, nombre);

  switch (resultado.estado) {
    case "ok":
      await avisarAprobacion(resultado);
      return NextResponse.json({ ok: true });
    case "ya_aprobado":
      return NextResponse.json(
        { error: "Esta etapa ya estaba aprobada." },
        { status: 409 }
      );
    case "no_completado":
      return NextResponse.json(
        { error: "Esta etapa todavía no está lista para aprobar." },
        { status: 409 }
      );
    case "no_encontrado":
      return NextResponse.json(
        { error: "No encontramos esta etapa en tu proyecto." },
        { status: 404 }
      );
    case "sin_db":
      return NextResponse.json({ configured: false }, { status: 503 });
    default:
      return NextResponse.json(
        { error: "No se pudo registrar la aprobación. Intenta de nuevo." },
        { status: 500 }
      );
  }
}
