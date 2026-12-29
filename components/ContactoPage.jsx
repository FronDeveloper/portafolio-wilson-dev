"use client";

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import AgendarLlamada from "@/components/AgendarLlamada";
import { useEffect, useState } from "react";
import Link from "next/link";
import {
  trackMetaEvent,
  trackGAEvent,
  getAttribution,
} from "@/lib/analytics/meta-events";
import { TIPOS_PROYECTO, ETAPAS_FORMULARIO } from "@/lib/contacto-opciones";
import { CONTACT_EMAIL, WHATSAPP_PHONE } from "@/lib/pricing";
import { TEXTOS } from "@/lib/i18n";
import { LineaAcento, Reveal, Stagger, StaggerItem } from "@/components/Reveal";

/**
 * /contact (ES) y /en/contact (EN) — mismo pipeline que el chat y
 * /cotizar: API propia (/api/contacto) + Resend + copia en el CRM.
 * Los IDs enviados al CRM no cambian con el idioma.
 */

const FORM_VACIO = {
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
};

// Preselección desde los CTA que llegan con ?tipo=landing, ?tipo=ecommerce, etc.
const TIPO_QUERY_A_ID = {
  landing: "web_landing",
  web: "web_landing",
  ecommerce: "ecommerce",
  sistema: "software",
  software: "software",
  saas: "saas",
  app: "app",
  chatbot_ia: "chatbot_ia",
  automatizacion: "automatizacion",
  mantenimiento: "mantenimiento",
};

export default function ContactoPage({ locale = "es" }) {
  const t = TEXTOS[locale].contacto;
  const [formData, setFormData] = useState(FORM_VACIO);
  const [consent, setConsent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const tipo = new URLSearchParams(window.location.search).get("tipo");
    const id = tipo ? TIPO_QUERY_A_ID[tipo] : "";
    if (!id) return;
    setFormData((prev) => (prev.tipoProyecto ? prev : { ...prev, tipoProyecto: id }));
  }, []);

  const whatsappUrl = `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(
    t.whatsappMensaje
  )}`;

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
          content_name:
            locale === "en"
              ? "Project request (contact EN)"
              : "Solicitud de proyecto (contacto)",
          content_category: "Portafolio Lead",
          status: "form_submitted",
        });
        trackGAEvent("generate_lead", {
          form: locale === "en" ? "contact_en" : "contacto",
        });

        setSuccess(true);
        setFormData(FORM_VACIO);
        setConsent(false);
      } else {
        const data = await response.json().catch(() => null);
        setError(
          locale === "en"
            ? t.errorDefault
            : data?.error || t.errorDefault
        );
      }
    } catch (err) {
      setError(t.errorConexion);
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "bg-superficie border border-borde p-4 rounded-xl outline-none focus:border-acento transition w-full";

  return (
    <main className="min-h-screen text-tinta">
      <Navbar locale={locale} />

      <section className="mx-auto max-w-3xl px-6 py-16 md:px-10 md:py-20">
        <h1 className="mb-5 text-4xl font-bold leading-tight md:text-5xl">
          {t.titulo}
        </h1>

        <p className="mb-4 text-lg text-tinta-suave">{t.intro}</p>

        <p className="mb-8 font-semibold text-green-700">{t.respuesta}</p>

        <div className="rounded-2xl border border-borde bg-superficie p-6 md:p-8">
          <h2 className="mb-1 text-2xl font-bold">{t.formTitulo}</h2>
          <p className="mb-6 text-sm text-tinta-suave">{t.formSub}</p>

          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            {/* Honeypot anti-bots: los humanos no lo ven. Si un bot lo
                llena, el servidor descarta el envío en silencio. */}
            <div className="hidden" aria-hidden="true">
              <label htmlFor="sitio_web">{t.honeypotLabel}</label>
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
                className="mb-2 block text-sm font-medium text-tinta"
              >
                {t.nombre}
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
                placeholder={t.nombrePh}
              />
            </div>

            <div>
              <label
                htmlFor="contacto-email"
                className="mb-2 block text-sm font-medium text-tinta"
              >
                {t.email}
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
                placeholder={t.emailPh}
              />
            </div>

            <div>
              <label
                htmlFor="contacto-etapa"
                className="mb-2 block text-sm font-medium text-tinta"
              >
                {t.etapa}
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
                <option value="">{t.etapaPh}</option>
                {ETAPAS_FORMULARIO.map((etapa) => (
                  <option key={etapa.id} value={etapa.id}>
                    {t.etapas[etapa.id] || etapa.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="contacto-tipo"
                className="mb-2 block text-sm font-medium text-tinta"
              >
                {t.tipo}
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
                <option value="">{t.tipoPh}</option>
                {TIPOS_PROYECTO.map((tipo) => (
                  <option key={tipo.id} value={tipo.id}>
                    {t.tipos[tipo.id] || tipo.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="contacto-mensaje"
                className="mb-2 block text-sm font-medium text-tinta"
              >
                {t.mensaje}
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
                placeholder={t.mensajePh}
              />
            </div>

            <details className="rounded-xl border border-borde bg-fondo/40 p-4">
              <summary className="cursor-pointer select-none text-sm font-medium text-tinta">
                {t.opcional}{" "}
                <span className="font-normal text-tinta-suave">
                  {t.opcionalNota}
                </span>
              </summary>
              <p className="mb-4 mt-2 text-xs text-tinta-suave">
                {t.opcionalDesc}
              </p>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contacto-whatsapp"
                    className="mb-2 block text-sm font-medium text-tinta"
                  >
                    {t.whatsapp}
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
                    className="mb-2 block text-sm font-medium text-tinta"
                  >
                    {t.telefono}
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
                    placeholder={t.telefonoPh}
                  />
                </div>
                <div>
                  <label
                    htmlFor="contacto-empresa"
                    className="mb-2 block text-sm font-medium text-tinta"
                  >
                    {t.empresa}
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
                    placeholder={t.empresaPh}
                  />
                </div>
                <div>
                  <label
                    htmlFor="contacto-cargo"
                    className="mb-2 block text-sm font-medium text-tinta"
                  >
                    {t.cargo}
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
                    placeholder={t.cargoPh}
                  />
                </div>
                <div>
                  <label
                    htmlFor="contacto-pais"
                    className="mb-2 block text-sm font-medium text-tinta"
                  >
                    {t.pais}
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
                    placeholder={t.paisPh}
                  />
                </div>
                <div>
                  <label
                    htmlFor="contacto-ciudad"
                    className="mb-2 block text-sm font-medium text-tinta"
                  >
                    {t.ciudad}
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
                    placeholder={t.ciudadPh}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label
                    htmlFor="contacto-tipo-negocio"
                    className="mb-2 block text-sm font-medium text-tinta"
                  >
                    {t.tipoNegocio}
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
                    placeholder={t.tipoNegocioPh}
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
                className="text-xs leading-relaxed text-tinta-suave"
              >
                {t.consentPrefix}{" "}
                <Link
                  href="/privacidad"
                  className="text-acento underline hover:opacity-80"
                >
                  {t.consentLink}
                </Link>{" "}
                {t.consentSuffix}
              </label>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="rounded-xl bg-acento py-4 font-semibold text-white transition hover:bg-acento-hover disabled:opacity-50"
            >
              {loading ? t.enviando : t.submit}
            </button>
          </form>

          {success && (
            <div
              role="status"
              aria-live="polite"
              className="mt-6 rounded-lg border border-green-500 bg-green-50 p-4"
            >
              <p className="font-medium text-green-800">✅ {t.exitoTitulo}</p>
              <p className="mt-2 text-sm text-green-800">
                {t.exitoTexto}{" "}
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold underline"
                >
                  {t.exitoWa}
                </a>
                .
              </p>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="mt-6 rounded-lg border border-red-500 bg-red-500/10 p-4"
            >
              <p className="text-red-700">
                ❌ {error} {t.errorPrefijo}{" "}
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold underline"
                >
                  {t.errorWa}
                </a>
                .
              </p>
            </div>
          )}
        </div>

        <div className="mt-8 rounded-xl border border-acento/30 bg-superficie p-6">
          <h2 className="mb-2 text-lg font-semibold">{t.llamadaTitulo}</h2>
          <p className="mb-4 text-sm text-tinta">{t.llamadaTexto}</p>
          <AgendarLlamada ubicacion={`contacto-${locale}`} etiqueta={t.llamadaBoton} />
        </div>

        <div className="mt-10 border-t border-borde pt-6">
          <h3 className="mb-3 text-lg font-semibold">{t.directo}</h3>
          <p className="text-tinta-suave">
            📧{" "}
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="text-acento underline hover:opacity-80"
            >
              {CONTACT_EMAIL}
            </a>
          </p>
          <p className="text-tinta-suave">
            💬 {t.whatsappLabel}:{" "}
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-acento underline hover:opacity-80"
            >
              +57 323 6723179
            </a>
          </p>
        </div>
      </section>

      {/* Cómo contratamos y qué documentos recibe el cliente */}
      <section
        id="contratacion"
        aria-labelledby="contratacion-titulo"
        className="mx-auto max-w-5xl scroll-mt-28 px-6 pb-16 md:px-10 md:pb-20"
      >
        <Reveal variant="blur" className="max-w-2xl">
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-acento">
            {t.contratacion.etiqueta}
          </p>
          <h2
            id="contratacion-titulo"
            className="text-3xl font-bold leading-tight md:text-4xl"
          >
            {t.contratacion.titulo}
          </h2>
          <LineaAcento className="mt-4" />
          <p className="mt-4 text-base leading-relaxed text-tinta-suave">
            {t.contratacion.intro}
          </p>
        </Reveal>

        <Stagger
          step={0.1}
          className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3"
        >
          {t.contratacion.pasos.map((paso, i) => (
            <StaggerItem
              key={paso.titulo}
              variant="card"
              className="h-full rounded-2xl border border-borde bg-superficie p-5"
            >
              <span className="mb-3 inline-flex h-9 w-9 items-center justify-center rounded-full bg-acento/10 text-sm font-bold text-acento">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="mb-1.5 text-base font-semibold text-tinta">
                {paso.titulo}
              </h3>
              <p className="text-sm leading-relaxed text-tinta-suave">
                {paso.texto}
              </p>
            </StaggerItem>
          ))}
        </Stagger>

        <Reveal
          delay={0.1}
          className="mt-8 rounded-2xl border border-acento/30 bg-gradient-to-r from-acento/10 via-superficie to-acento/5 p-6"
        >
          <ul className="grid gap-3 sm:grid-cols-2">
            {t.contratacion.sellos.map((sello) => (
              <li
                key={sello}
                className="flex items-start gap-2 text-sm font-medium text-tinta"
              >
                <span className="mt-0.5 text-acento" aria-hidden="true">
                  ✓
                </span>
                {sello}
              </li>
            ))}
          </ul>
          <p className="mt-5 border-t border-borde pt-4 text-xs text-tinta-suave">
            {t.contratacion.legalesAntes}{" "}
            <Link
              href="/privacidad"
              className="text-acento underline hover:opacity-80"
            >
              {t.contratacion.privacidad}
            </Link>{" "}
            {t.contratacion.legalesUnion}{" "}
            <Link
              href="/terminos"
              className="text-acento underline hover:opacity-80"
            >
              {t.contratacion.terminos}
            </Link>
            .
          </p>
        </Reveal>
      </section>

      <Footer locale={locale} />
    </main>
  );
}
