/**
 * Opciones del formulario público /contact.
 * Compartidas entre la página (cliente) y /api/contacto (servidor).
 *
 * Los IDs y valores NO cambian: el CRM y las etiquetas en español dependen
 * de ellos. Solo se añade la etiqueta en inglés para la versión /en/contact.
 */

import type { Locale } from "./i18n";

export const TIPOS_PROYECTO = [
  {
    id: "web_landing",
    label: "Página web o landing page",
    labelEn: "Website or landing page",
    servicioCRM: "Desarrollo web",
  },
  {
    id: "ecommerce",
    label: "Tienda online / e-commerce",
    labelEn: "Online store / e-commerce",
    servicioCRM: "E-commerce",
  },
  {
    id: "software",
    label: "Software a medida",
    labelEn: "Custom software",
    servicioCRM: "Software a medida",
  },
  {
    id: "saas",
    label: "Plataforma SaaS",
    labelEn: "Web platform / SaaS",
    servicioCRM: "SaaS",
  },
  {
    id: "app",
    label: "Aplicación web o móvil",
    labelEn: "Web or mobile app",
    servicioCRM: "Aplicaciones móviles",
  },
  {
    id: "chatbot_ia",
    label: "Chatbot e inteligencia artificial",
    labelEn: "AI assistant / chatbot",
    servicioCRM: "Chatbots e inteligencia artificial",
  },
  {
    id: "automatizacion",
    label: "Automatización e integraciones",
    labelEn: "Automation and integrations",
    servicioCRM: "Automatizaciones",
  },
  {
    id: "otro",
    label: "Otro",
    labelEn: "Something else",
    servicioCRM: "Otro",
  },
] as const;

export const ETAPAS_PROYECTO = [
  {
    id: "idea",
    label: "Tengo una idea y quiero comenzar",
    labelEn: "I have an idea and want to get started",
  },
  {
    id: "digitalizar",
    label: "Ya tengo un negocio y quiero digitalizarlo",
    labelEn: "I have a business and want to take it online",
  },
  {
    id: "mejorar",
    label: "Tengo un sistema y quiero mejorarlo",
    labelEn: "I have a system and want to improve it",
  },
  {
    id: "ampliar",
    label: "Necesito ampliar una solución existente",
    labelEn: "I need to expand an existing solution",
  },
] as const;

export function etiquetaTipoProyecto(id: string, locale: Locale = "es"): string {
  const t = TIPOS_PROYECTO.find((x) => x.id === id);
  if (!t) return "";
  return locale === "en" ? t.labelEn : t.label;
}

export function etiquetaEtapaProyecto(id: string, locale: Locale = "es"): string {
  const e = ETAPAS_PROYECTO.find((x) => x.id === id);
  if (!e) return "";
  return locale === "en" ? e.labelEn : e.label;
}

/** Servicio del CRM que corresponde al tipo de proyecto elegido en el formulario. */
export function servicioCrmDeTipo(id: string): string {
  return TIPOS_PROYECTO.find((t) => t.id === id)?.servicioCRM || "";
}
