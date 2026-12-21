/**
 * Opciones del formulario público /contact.
 * Compartidas entre la página (cliente) y /api/contacto (servidor).
 */

export const TIPOS_PROYECTO = [
  { id: "web_landing", label: "Página web o landing page", servicioCRM: "Desarrollo web" },
  { id: "ecommerce", label: "Tienda online / e-commerce", servicioCRM: "E-commerce" },
  { id: "software", label: "Software a medida", servicioCRM: "Software a medida" },
  { id: "saas", label: "Plataforma SaaS", servicioCRM: "SaaS" },
  { id: "app", label: "Aplicación web o móvil", servicioCRM: "Aplicaciones móviles" },
  { id: "chatbot_ia", label: "Chatbot e inteligencia artificial", servicioCRM: "Chatbots e inteligencia artificial" },
  { id: "automatizacion", label: "Automatización e integraciones", servicioCRM: "Automatizaciones" },
  { id: "otro", label: "Otro", servicioCRM: "Otro" },
] as const;

export const ETAPAS_PROYECTO = [
  { id: "idea", label: "Tengo una idea y quiero comenzar" },
  { id: "digitalizar", label: "Ya tengo un negocio y quiero digitalizarlo" },
  { id: "mejorar", label: "Tengo un sistema y quiero mejorarlo" },
  { id: "ampliar", label: "Necesito ampliar una solución existente" },
] as const;

export function etiquetaTipoProyecto(id: string): string {
  return TIPOS_PROYECTO.find((t) => t.id === id)?.label || "";
}

export function etiquetaEtapaProyecto(id: string): string {
  return ETAPAS_PROYECTO.find((e) => e.id === id)?.label || "";
}

/** Servicio del CRM que corresponde al tipo de proyecto elegido en el formulario. */
export function servicioCrmDeTipo(id: string): string {
  return TIPOS_PROYECTO.find((t) => t.id === id)?.servicioCRM || "";
}
