/**
 * Opciones del formulario público /contact.
 * Compartidas entre la página (cliente), /api/contacto y el CRM.
 *
 * Los IDs del CRM se conservan para no romper leads históricos. Las
 * etiquetas visibles pueden mejorar; el CRM guarda la etiqueta en español.
 */

import type { Locale } from "./i18n";

export interface TipoProyectoOpcion {
  id: string;
  label: string;
  labelEn: string;
  servicioCRM: string;
}

/**
 * Primera opción: el visitante aún no sabe qué necesita. El ID "otro" se
 * mantiene por compatibilidad con el CRM y los leads ya guardados.
 */
export const TIPOS_PROYECTO: TipoProyectoOpcion[] = [
  {
    id: "otro",
    label: "Todavía no lo tengo claro, necesito orientación",
    labelEn: "I'm not sure yet — I need guidance",
    servicioCRM: "Otro",
  },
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
    label: "Sistema de gestión a medida",
    labelEn: "Custom management system",
    servicioCRM: "Software a medida",
  },
  {
    id: "saas",
    label: "Plataforma web / SaaS",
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
    label: "Asistente con IA / chatbot",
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
    id: "mantenimiento",
    label: "Mantenimiento y acompañamiento mensual",
    labelEn: "Monthly care and maintenance",
    servicioCRM: "Mantenimiento y soporte",
  },
];

export interface EtapaProyectoOpcion {
  id: string;
  label: string;
  labelEn: string;
  /** Opción histórica que ya no se muestra en el formulario, pero sigue en el CRM. */
  legacy?: boolean;
}

export const ETAPAS_PROYECTO: EtapaProyectoOpcion[] = [
  {
    id: "idea",
    label: "Tengo una idea y quiero comenzar",
    labelEn: "I have an idea and want to get started",
  },
  {
    id: "digitalizar",
    label: "Tengo un negocio, pero todavía no estoy en internet",
    labelEn: "I have a business, but I'm not online yet",
  },
  {
    id: "redes",
    label: "Ya vendo por redes sociales y quiero dar el siguiente paso",
    labelEn: "I already sell on social media and want to take the next step",
  },
  {
    id: "mejorar",
    label: "Tengo una empresa y quiero mejorar mis procesos",
    labelEn: "I have a company and want to improve my processes",
  },
  {
    id: "producto",
    label: "Quiero desarrollar una aplicación o plataforma propia",
    labelEn: "I want to build my own app or platform",
  },
  {
    id: "ampliar",
    label: "Necesito ampliar una solución existente",
    labelEn: "I need to expand an existing solution",
    legacy: true,
  },
];

/** Opciones que se muestran en el formulario público, en orden. */
export const ETAPAS_FORMULARIO = ETAPAS_PROYECTO.filter((e) => !e.legacy);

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
