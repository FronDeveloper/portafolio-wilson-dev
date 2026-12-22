"use client";

import Navbar from "@/components/Navbar";
import AgendarLlamada from "@/components/AgendarLlamada";
import { useState } from "react";
import Link from "next/link";
import {
  trackMetaEvent,
  trackGAEvent,
  getAttribution,
} from "@/lib/analytics/meta-events";
import {
  TIPOS_PROYECTO,
  ETAPAS_PROYECTO,
} from "@/lib/contacto-opciones";

/**
 * /contact — formulario de contacto en el MISMO pipeline que el chat y
 * /cotizar: API propia (/api/contacto) + Resend + copia en el CRM.
 */

const WHATSAPP_URL =
  "https://wa.me/573236723179?text=Hola%2C%20acabo%20de%20enviar%20mi%20solicitud%20desde%20la%20p%C3%A1gina%20de%20contacto%20de%20Indexxel";

export default function Contact() {
  const [formData, setFormData] = useState({
    nombre: "",
    email: "",
    whatsapp: "",
    telefono: "",
    empresa: "",
    cargo: "",
    pais: "",
    ciudad: "",
    tipoNegocio: "",
    tipoProyecto: "",
    etapa: "",
    mensaje: "",
    sitio_web: "", // honeypot anti-bots
  });
  const [consent, setConsent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    setSuccess(false);
    setError("");

    try {
      const response = await fetch("/api/contacto", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          consent,
          utm: getAttribution(),
        }),
      });

      if (response.ok) {
        // Eventos de conversión solo tras confirmar el registro en el servidor.
        trackMetaEvent("Lead", {
          content_name: "Solicitud de proyecto (contacto)",
          content_category: "Portafolio Lead",
          status: "form_submitted",
        });
        trackGAEvent("generate_lead", { form: "contacto" });

        setSuccess(true);
        setFormData({
          nombre: "",
          email: "",
          whatsapp: "",
          telefono: "",
          empresa: "",
          cargo: "",
          pais: "",
          ciudad: "",
          tipoNegocio: "",
          tipoProyecto: "",
          etapa: "",
          mensaje: "",
          sitio_web: "",
        });
        setConsent(false);
      } else {
        const data = await response.json().catch(() => null);
        setError(
          data?.error ||
            "Hubo un error. Por favor intenta de nuevo o escríbenos por WhatsApp."
        );
      }
    } catch (err) {
      setError("Error de conexión. Intenta de nuevo.");
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "bg-superficie border border-borde p-4 rounded-xl outline-none focus:border-acento transition w-full";

  return (
    <main className="text-tinta min-h-screen">
      <Navbar />

      <section className="px-6 md:px-20 py-16 md:py-20 max-w-3xl mx-auto">
        <h1 className="text-4xl md:text-5xl font-bold mb-5 leading-tight">
          Hagamos realidad tu próximo proyecto digital.
        </h1>

        <p className="text-tinta-suave text-lg mb-4">
          Cuéntanos qué necesitas. En Indexxel desarrollamos páginas web,
          tiendas online, software y aplicaciones que ayudan a los negocios a
          crecer.
        </p>

        <p className="text-green-700 font-semibold mb-8">
          Respuesta en menos de 24 horas hábiles.
        </p>

        <div className="bg-superficie border border-borde rounded-2xl p-6 md:p-8">
          <h2 className="text-2xl font-bold mb-1">
            Cuéntanos sobre tu proyecto
          </h2>
          <p className="text-tinta-suave text-sm mb-6">
            Te daremos una cotización inicial sin compromiso.
          </p>

          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            {/* Honeypot anti-bots (P0-4): los humanos no lo ven. Si un bot lo
                llena, el servidor descarta el envío en silencio. */}
            <div className="hidden" aria-hidden="true">
              <label htmlFor="sitio_web">No llenes este campo</label>
              <input
                id="sitio_web"
                name="sitio_web"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={formData.sitio_web}
                onChange={(e) =>
                  setFormData({ ...formData, sitio_web: e.target.value })
                }
              />
            </div>

            <div>
              <label
                htmlFor="contacto-nombre"
                className="block text-sm font-medium text-tinta mb-2"
              >
                Nombre completo
              </label>
              <input
                id="contacto-nombre"
                type="text"
                name="nombre"
                autoComplete="name"
                required
                maxLength={80}
                value={formData.nombre}
                onChange={(e) =>
                  setFormData({ ...formData, nombre: e.target.value })
                }
                disabled={loading}
                className={inputClass}
                placeholder="Tu nombre"
              />
            </div>

            <div>
              <label
                htmlFor="contacto-email"
                className="block text-sm font-medium text-tinta mb-2"
              >
                Correo electrónico
              </label>
              <input
                id="contacto-email"
                type="email"
                name="email"
                autoComplete="email"
                required
                maxLength={120}
                value={formData.email}
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
                disabled={loading}
                className={inputClass}
                placeholder="tu@correo.com"
              />
            </div>

            <div>
              <label
                htmlFor="contacto-tipo"
                className="block text-sm font-medium text-tinta mb-2"
              >
                ¿Qué necesitas desarrollar?
              </label>
              <select
                id="contacto-tipo"
                name="tipoProyecto"
                value={formData.tipoProyecto}
                onChange={(e) =>
                  setFormData({ ...formData, tipoProyecto: e.target.value })
                }
                disabled={loading}
                className={inputClass}
              >
                <option value="">Selecciona el tipo de proyecto...</option>
                {TIPOS_PROYECTO.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="contacto-etapa"
                className="block text-sm font-medium text-tinta mb-2"
              >
                ¿En qué etapa se encuentra tu proyecto?
              </label>
              <select
                id="contacto-etapa"
                name="etapa"
                value={formData.etapa}
                onChange={(e) =>
                  setFormData({ ...formData, etapa: e.target.value })
                }
                disabled={loading}
                className={inputClass}
              >
                <option value="">Selecciona la etapa de tu proyecto...</option>
                {ETAPAS_PROYECTO.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="contacto-mensaje"
                className="block text-sm font-medium text-tinta mb-2"
              >
                Cuéntanos un poco sobre tu idea
              </label>
              <textarea
                id="contacto-mensaje"
                name="mensaje"
                required
                minLength={10}
                rows={5}
                maxLength={2000}
                value={formData.mensaje}
                onChange={(e) =>
                  setFormData({ ...formData, mensaje: e.target.value })
                }
                disabled={loading}
                className={inputClass}
                placeholder="Describe qué necesitas, qué problema quieres resolver o qué tienes pensado construir..."
              />
            </div>

            <details className="border border-borde rounded-xl p-4 bg-fondo/40">
              <summary className="cursor-pointer text-sm font-medium text-tinta select-none">
                Añadir datos de contacto y empresa{" "}
                <span className="text-tinta-suave font-normal">(opcional)</span>
              </summary>
              <p className="text-xs text-tinta-suave mt-2 mb-4">
                Nos ayudan a preparar mejor tu propuesta. Puedes dejarlos vacíos.
              </p>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="contacto-whatsapp"
                    className="block text-sm font-medium text-tinta mb-2"
                  >
                    WhatsApp
                  </label>
                  <input
                    id="contacto-whatsapp"
                    type="tel"
                    name="whatsapp"
                    autoComplete="tel"
                    maxLength={40}
                    value={formData.whatsapp}
                    onChange={(e) =>
                      setFormData({ ...formData, whatsapp: e.target.value })
                    }
                    disabled={loading}
                    className={inputClass}
                    placeholder="+57 300 000 0000"
                  />
                </div>
                <div>
                  <label
                    htmlFor="contacto-telefono"
                    className="block text-sm font-medium text-tinta mb-2"
                  >
                    Teléfono
                  </label>
                  <input
                    id="contacto-telefono"
                    type="tel"
                    name="telefono"
                    maxLength={40}
                    value={formData.telefono}
                    onChange={(e) =>
                      setFormData({ ...formData, telefono: e.target.value })
                    }
                    disabled={loading}
                    className={inputClass}
                    placeholder="Si es distinto al WhatsApp"
                  />
                </div>
                <div>
                  <label
                    htmlFor="contacto-empresa"
                    className="block text-sm font-medium text-tinta mb-2"
                  >
                    Empresa o negocio
                  </label>
                  <input
                    id="contacto-empresa"
                    type="text"
                    name="empresa"
                    autoComplete="organization"
                    maxLength={120}
                    value={formData.empresa}
                    onChange={(e) =>
                      setFormData({ ...formData, empresa: e.target.value })
                    }
                    disabled={loading}
                    className={inputClass}
                    placeholder="Nombre de tu empresa"
                  />
                </div>
                <div>
                  <label
                    htmlFor="contacto-cargo"
                    className="block text-sm font-medium text-tinta mb-2"
                  >
                    Cargo o rol
                  </label>
                  <input
                    id="contacto-cargo"
                    type="text"
                    name="cargo"
                    autoComplete="organization-title"
                    maxLength={120}
                    value={formData.cargo}
                    onChange={(e) =>
                      setFormData({ ...formData, cargo: e.target.value })
                    }
                    disabled={loading}
                    className={inputClass}
                    placeholder="Fundador, gerente, marketing…"
                  />
                </div>
                <div>
                  <label
                    htmlFor="contacto-pais"
                    className="block text-sm font-medium text-tinta mb-2"
                  >
                    País
                  </label>
                  <input
                    id="contacto-pais"
                    type="text"
                    name="pais"
                    autoComplete="country-name"
                    maxLength={60}
                    value={formData.pais}
                    onChange={(e) =>
                      setFormData({ ...formData, pais: e.target.value })
                    }
                    disabled={loading}
                    className={inputClass}
                    placeholder="Colombia"
                  />
                </div>
                <div>
                  <label
                    htmlFor="contacto-ciudad"
                    className="block text-sm font-medium text-tinta mb-2"
                  >
                    Ciudad
                  </label>
                  <input
                    id="contacto-ciudad"
                    type="text"
                    name="ciudad"
                    autoComplete="address-level2"
                    maxLength={80}
                    value={formData.ciudad}
                    onChange={(e) =>
                      setFormData({ ...formData, ciudad: e.target.value })
                    }
                    disabled={loading}
                    className={inputClass}
                    placeholder="Bogotá"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label
                    htmlFor="contacto-tipo-negocio"
                    className="block text-sm font-medium text-tinta mb-2"
                  >
                    Tipo de negocio
                  </label>
                  <input
                    id="contacto-tipo-negocio"
                    type="text"
                    name="tipoNegocio"
                    maxLength={120}
                    value={formData.tipoNegocio}
                    onChange={(e) =>
                      setFormData({ ...formData, tipoNegocio: e.target.value })
                    }
                    disabled={loading}
                    className={inputClass}
                    placeholder="Ej.: clínica, restaurante, tienda de ropa, inmobiliaria, empresa de servicios…"
                  />
                </div>
              </div>
            </details>

            <div className="flex items-start gap-3">
              <input
                id="contacto-consent"
                type="checkbox"
                required
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
                disabled={loading}
                className="mt-1 h-4 w-4 shrink-0 accent-acento"
              />
              <label
                htmlFor="contacto-consent"
                className="text-tinta-suave text-xs leading-relaxed"
              >
                Acepto la{" "}
                <Link
                  href="/privacidad"
                  className="text-acento underline hover:opacity-80"
                >
                  política de privacidad
                </Link>{" "}
                y el tratamiento de mis datos para responder a esta solicitud.
              </label>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="bg-acento text-white py-4 rounded-xl font-semibold hover:bg-acento-hover transition disabled:opacity-50"
            >
              {loading ? "Enviando..." : "Enviar solicitud de proyecto"}
            </button>
          </form>

          {success && (
            <div
              role="status"
              aria-live="polite"
              className="bg-green-50 border border-green-500 p-4 rounded-lg mt-6"
            >
              <p className="text-green-800 font-medium">
                ✅ ¡Solicitud enviada! Te responderemos en menos de 24 horas
                hábiles.
              </p>
              <p className="text-green-800 text-sm mt-2">
                ¿Quieres adelantar el proceso?{" "}
                <a
                  href={WHATSAPP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline font-semibold"
                >
                  Escríbenos por WhatsApp
                </a>
                .
              </p>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="bg-red-500/10 border border-red-500 p-4 rounded-lg mt-6"
            >
              <p className="text-red-700">
                ❌ {error} Si prefieres,{" "}
                <a
                  href={WHATSAPP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline font-semibold"
                >
                  escríbenos por WhatsApp
                </a>
                .
              </p>
            </div>
          )}
        </div>

        <div className="mt-8 bg-superficie p-6 rounded-xl border border-acento/30">
          <h2 className="text-lg font-semibold mb-2">
            ¿Prefieres hablarlo en vivo?
          </h2>
          <p className="text-tinta text-sm mb-4">
            Agenda una llamada de 15 minutos: revisamos qué necesitas, si te
            podemos ayudar y qué sigue. Sin compromiso.
          </p>
          <AgendarLlamada ubicacion="contacto" />
        </div>

        <div className="mt-10 pt-6 border-t border-borde">
          <h3 className="text-lg font-semibold mb-3">
            También puedes escribirnos directamente:
          </h3>
          <p className="text-tinta-suave">
            📧{" "}
            <a
              href="mailto:contacto@indexxel.com"
              className="text-acento underline hover:opacity-80"
            >
              contacto@indexxel.com
            </a>
          </p>
          <p className="text-tinta-suave">
            💬 WhatsApp:{" "}
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-acento underline hover:opacity-80"
            >
              +57 323 6723179
            </a>
          </p>
        </div>
      </section>
    </main>
  );
}
