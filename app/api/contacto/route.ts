import { NextResponse } from "next/server";
import { destinatariosAviso, enviarEmail } from "@/lib/email";
import { rateLimitOk } from "@/lib/propuestas";
import { guardarLead } from "@/lib/leads-db";
import { crearLeadCRM } from "@/lib/crm-db";
import {
  etiquetaEtapaProyecto,
  etiquetaTipoProyecto,
  servicioCrmDeTipo,
} from "@/lib/contacto-opciones";
import { SITE_HOST } from "@/lib/pricing";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
// Margen para esperar el correo + la escritura en la base de datos
export const maxDuration = 30;

/**
 * POST /api/contacto — formulario de /contact
 * Reemplaza a emailjs: mismo pipeline que el chat y /cotizar
 * (validación → email a Wilson → copia en la BD del panel).
 */

function escapeHtml(v: string): string {
  return v
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function texto(v: unknown, max: number): string {
  return typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, max) : "";
}

function origenFilas(utm: Record<string, string>): string {
  const filas: [string, string][] = [
    ["Página", utm.page || "—"],
    ["Fuente", utm.utm_source || "Directo (sin UTM)"],
    ["Medio", utm.utm_medium || "—"],
    ["Campaña", utm.utm_campaign || "—"],
    ["Contenido / anuncio", utm.utm_content || "—"],
    ["Referrer", utm.referrer || "—"],
  ];
  return filas
    .map(
      ([k, v]) =>
        `<tr><td style="padding: 6px 0; color: #888; width: 110px;">${k}:</td><td style="padding: 6px 0; color: #ddd; word-break: break-all;">${escapeHtml(
          v
        )}</td></tr>`
    )
    .join("");
}

export async function POST(request: Request) {
  try {
    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    if (!rateLimitOk(ip, 5, 60 * 60 * 1000)) {
      return NextResponse.json(
        { error: "Demasiadas solicitudes. Intenta de nuevo en un rato o escríbanos por WhatsApp." },
        { status: 429 }
      );
    }

    let body: Record<string, unknown>;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: "Datos inválidos" }, { status: 400 });
    }

    // Honeypot anti-bots (P0-4): campo oculto "sitio_web". Los humanos no lo
    // ven; si llega con contenido es un bot: se responde éxito y se descarta
    // en silencio, para no enseñarle al bot qué señales lo delatan.
    const sitioWeb = typeof body.sitio_web === "string" ? body.sitio_web.trim() : "";
    if (sitioWeb) {
      return NextResponse.json({ success: true });
    }

    const nombre = texto(body.nombre, 80);
    const email = texto(body.email, 120);
    const mensaje = typeof body.mensaje === "string" ? body.mensaje.trim().slice(0, 2000) : "";
    const consent = body.consent === true;

    if (!nombre || !email || !mensaje) {
      return NextResponse.json(
        { error: "Faltan campos obligatorios" },
        { status: 400 }
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      return NextResponse.json({ error: "Email inválido" }, { status: 400 });
    }

    if (mensaje.length < 10) {
      return NextResponse.json(
        { error: "Cuéntanos un poco más sobre tu proyecto (mínimo 10 caracteres)." },
        { status: 400 }
      );
    }

    if (!consent) {
      return NextResponse.json(
        { error: "Debes aceptar la política de privacidad para enviar el mensaje." },
        { status: 400 }
      );
    }

    const utmRaw =
      body.utm && typeof body.utm === "object"
        ? (body.utm as Record<string, unknown>)
        : {};
    const utm: Record<string, string> = {
      utm_source: texto(utmRaw.utm_source, 120),
      utm_medium: texto(utmRaw.utm_medium, 120),
      utm_campaign: texto(utmRaw.utm_campaign, 160),
      utm_content: texto(utmRaw.utm_content, 160),
      page: texto(utmRaw.page, 300),
      referrer: texto(utmRaw.referrer, 300),
    };

    // Datos opcionales de contacto y empresa (no son obligatorios para enviar).
    const whatsapp = texto(body.whatsapp, 40);
    const telefono = texto(body.telefono, 40);
    const empresa = texto(body.empresa, 120);
    const cargo = texto(body.cargo, 120);
    const pais = texto(body.pais, 60);
    const ciudad = texto(body.ciudad, 80);
    const tipoNegocio = texto(body.tipoNegocio, 120);

    // Clasificación inicial del proyecto (opcional; valores desconocidos se ignoran).
    const tipoProyectoId = texto(body.tipoProyecto, 40);
    const etapaProyectoId = texto(body.etapa, 40);
    const tipoProyecto = etiquetaTipoProyecto(tipoProyectoId);
    const etapaProyecto = etiquetaEtapaProyecto(etapaProyectoId);
    const servicioCRM = servicioCrmDeTipo(tipoProyectoId);
    const resumenProyecto = [
      tipoProyecto ? `Tipo de proyecto: ${tipoProyecto}` : "",
      etapaProyecto ? `Etapa del proyecto: ${etapaProyecto}` : "",
    ]
      .filter(Boolean)
      .join("\n");

    if (!process.env.RESEND_API_KEY) {
      return NextResponse.json(
        { error: "Servicio de email no configurado" },
        { status: 503 }
      );
    }

    const to = destinatariosAviso();
    const fecha = new Date().toLocaleString("es-CO", {
      timeZone: "America/Bogota",
    });

    const { error } = await enviarEmail({
      nombreRemitente: "Contacto Indexxel",
      to,
      replyTo: email,
      subject: `📬 Nuevo mensaje de contacto — ${nombre.replace(/[\r\n]+/g, " ")}`,
      html: `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; background: #0B0B0B; padding: 40px; border-radius: 12px;">
          <div style="text-align: center; margin-bottom: 30px;">
            <h1 style="color: #C2B280; font-size: 24px; margin-bottom: 5px;">¡Nuevo mensaje de contacto!</h1>
            <p style="color: #888; font-size: 13px;">Desde la página /contact del portafolio</p>
          </div>

          <div style="background: #111; border: 1px solid #333; border-radius: 8px; padding: 25px; margin-bottom: 20px;">
            <h2 style="color: #fff; font-size: 18px; margin-bottom: 15px;">📋 Datos del visitante</h2>
            <table style="width: 100%; font-size: 14px; border-collapse: collapse;">
              <tr><td style="padding: 8px 0; color: #888; width: 130px;">Nombre:</td><td style="padding: 8px 0; color: #fff; font-weight: 600;">${escapeHtml(
                nombre
              )}</td></tr>
              <tr><td style="padding: 8px 0; color: #888;">Email:</td><td style="padding: 8px 0;"><a href="mailto:${escapeHtml(
                email
              )}" style="color: #C2B280;">${escapeHtml(email)}</a></td></tr>
              ${
                tipoProyecto
                  ? `<tr><td style="padding: 8px 0; color: #888;">Tipo de proyecto:</td><td style="padding: 8px 0; color: #fff;">${escapeHtml(tipoProyecto)}</td></tr>`
                  : ""
              }
              ${
                etapaProyecto
                  ? `<tr><td style="padding: 8px 0; color: #888;">Etapa del proyecto:</td><td style="padding: 8px 0; color: #fff;">${escapeHtml(etapaProyecto)}</td></tr>`
                  : ""
              }
              ${[
                ["Empresa", empresa],
                ["Cargo", cargo],
                ["WhatsApp", whatsapp],
                ["Teléfono", telefono],
                ["País", pais],
                ["Ciudad", ciudad],
                ["Tipo de negocio", tipoNegocio],
              ]
                .filter(([, valor]) => valor)
                .map(
                  ([etiqueta, valor]) =>
                    `<tr><td style="padding: 8px 0; color: #888;">${etiqueta}:</td><td style="padding: 8px 0; color: #fff;">${escapeHtml(
                      valor
                    )}</td></tr>`
                )
                .join("")}
            </table>
          </div>

          <div style="background: #111; border: 1px solid #333; border-radius: 8px; padding: 25px; margin-bottom: 20px;">
            <h2 style="color: #fff; font-size: 18px; margin-bottom: 15px;">💬 Mensaje</h2>
            <p style="color: #aaa; font-size: 14px; line-height: 1.6; white-space: pre-wrap;">${escapeHtml(
              mensaje
            )}</p>
          </div>

          <div style="background: #111; border: 1px solid #333; border-radius: 8px; padding: 25px; margin-bottom: 20px;">
            <h2 style="color: #fff; font-size: 18px; margin-bottom: 15px;">📊 Origen</h2>
            <table style="width: 100%; font-size: 13px; border-collapse: collapse;">
              ${origenFilas(utm)}
            </table>
          </div>

          <div style="text-align: center; margin-top: 25px;">
            <a href="mailto:${escapeHtml(
              email
            )}" style="display: inline-block; background: #C2B280; color: #000; padding: 12px 30px; border-radius: 8px; text-decoration: none; font-weight: bold; font-size: 14px;">
              ✉️ Responder por email
            </a>
          </div>

          <div style="text-align: center; margin-top: 30px;">
            <p style="color: #555; font-size: 11px;">
              Lead capturado en ${SITE_HOST}/contact<br>
              ${fecha}<br>
              El visitante aceptó la política de privacidad al enviar el formulario.
            </p>
          </div>
        </div>
      `,
    });

    // Copia del lead para el panel /panel/leads. Se guarda aunque el correo
    // falle: el lead no se pierde. Se ESPERA (no fire-and-forget): en Vercel
    // la función se congela al responder y la escritura se perdería.
    await guardarLead({
      origen: "contacto",
      nombre,
      contacto: email,
      whatsapp: (whatsapp || telefono).replace(/\D/g, ""),
      presupuesto: "No indicó",
      necesidad: resumenProyecto ? `${resumenProyecto}\n\n${mensaje}` : mensaje,
      utm,
    }).catch(() => {});

    // Copia al CRM comercial (tablas crm_*). Sin DATABASE_URL no hace nada.
    await crearLeadCRM({
      origen: "contacto",
      nombre,
      email,
      whatsapp,
      telefono,
      empresa,
      cargo,
      pais,
      ciudad,
      tipoNegocio,
      servicio: servicioCRM,
      etapaProyecto,
      descripcion: mensaje,
      problema: mensaje,
      canal: utm.utm_source || "Web directa",
      campania: utm.utm_campaign,
      anuncio: utm.utm_content,
      utm,
      landing: utm.page || "/contact",
      paginaEntrada: utm.referrer,
      consentimiento: consent,
      consentimientoFinalidad: consent
        ? "Responder el mensaje y contacto comercial relacionado"
        : "",
    }).catch(() => {});

    if (error) {
      console.error("Resend error:", error);
      return NextResponse.json(
        { error: "Error al enviar el email. Intenta de nuevo o escríbenos por WhatsApp." },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("API contacto error:", error);
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}
