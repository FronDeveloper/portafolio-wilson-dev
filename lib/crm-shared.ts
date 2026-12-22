/** Constantes y tipos compartidos entre el CRM del panel y sus rutas API. */

export const CRM_ESTADOS = [
  { id: "nuevo", label: "Nuevo" },
  { id: "pendiente_contacto", label: "Pendiente de contacto" },
  { id: "contactado", label: "Contactado" },
  { id: "calificado", label: "Calificado" },
  { id: "reunion_programada", label: "Reunión programada" },
  { id: "propuesta_enviada", label: "Propuesta enviada" },
  { id: "negociacion", label: "Negociación" },
  { id: "ganado", label: "Ganado" },
  { id: "perdido", label: "Perdido" },
  { id: "seguimiento_futuro", label: "En seguimiento futuro" },
] as const;
export type CrmEstado = (typeof CRM_ESTADOS)[number]["id"];

export const CRM_PRIORIDADES = ["alta", "media", "baja"] as const;
export type CrmPrioridad = (typeof CRM_PRIORIDADES)[number];

export const CRM_TIPOS_ACTIVIDAD = [
  "llamada",
  "whatsapp",
  "correo",
  "reunion",
  "nota",
] as const;
export type CrmTipoActividad = (typeof CRM_TIPOS_ACTIVIDAD)[number];

export const CRM_TIPOS_TAREA = [
  "llamar",
  "whatsapp",
  "cotizacion",
  "informacion",
  "reunion",
  "seguimiento_propuesta",
  "retomar",
] as const;
export type CrmTipoTarea = (typeof CRM_TIPOS_TAREA)[number];

export const CRM_SERVICIOS = [
  "Desarrollo web",
  "Landing pages",
  "E-commerce",
  "Software a medida",
  "SaaS",
  "Aplicaciones móviles",
  "Chatbots e inteligencia artificial",
  "Automatizaciones",
  "Mantenimiento y soporte",
  "Otro",
] as const;

export const CRM_FUENTES = [
  "Facebook",
  "Instagram",
  "Google",
  "Web directa",
  "Recomendación",
  "WhatsApp",
  "Otro",
] as const;

export type CrmDiagnostico = {
  problema?: string;
  importancia?: string;
  consecuencia?: string;
  claridad?: string;
  presupuesto?: string;
  momento?: string;
  decisor?: string;
};

export interface CrmLead {
  id: number;
  creadoEn: string;
  origen: string;
  nombre: string;
  empresa: string;
  cargo: string;
  telefono: string;
  whatsapp: string;
  email: string;
  pais: string;
  ciudad: string;
  tipoNegocio: string;
  sector: string;
  sitioWeb: string;
  servicio: string;
  etapaProyecto: string;
  problema: string;
  descripcion: string;
  presupuesto: string;
  urgencia: string;
  fechaEstimada: string;
  canal: string;
  campania: string;
  anuncio: string;
  referencia: string;
  utm: Record<string, string>;
  landing: string;
  primeraVisita: string | null;
  paginaEntrada: string;
  estado: CrmEstado;
  prioridad: CrmPrioridad;
  responsable: string;
  notas: string;
  diagnostico: CrmDiagnostico;
  consentimiento: boolean;
  consentimientoFinalidad: string;
  ultimoContacto: string | null;
  proximaActividad: string | null;
  archivado: boolean;
  archivadoEn: string | null;
}

export interface CrmInteraccion {
  id: number;
  leadId: number;
  tipo: CrmTipoActividad;
  fechaHora: string;
  descripcion: string;
  resultado: string;
  responsable: string;
  proximaAccion: string;
  creadoEn: string;
}

export interface CrmTarea {
  id: number;
  leadId: number;
  leadNombre: string;
  tipo: CrmTipoTarea;
  titulo: string;
  descripcion: string;
  fechaHora: string;
  estado: "pendiente" | "hecha" | "cancelada";
  responsable: string;
  creadoEn: string;
}

export interface CrmOportunidad {
  id: number;
  leadId: number;
  nombre: string;
  servicio: string;
  descripcion: string;
  valorEstimado: number;
  valorCotizado: number;
  estado: string;
  fechaEnvio: string | null;
  fechaCierreEstimada: string | null;
  motivoPerdida: string;
  creadoEn: string;
}

export interface CrmDashboard {
  leadsHoy: number;
  leadsSemana: number;
  sinRespuesta: number;
  tareasPendientes: number;
  propuestasPendientes: number;
  valorEstimado: number;
  conversion: number;
  totalLeads: number;
  ganados: number;
  perdidos: number;
  funnel: { estado: CrmEstado; label: string; total: number }[];
  tareasHoy: CrmTarea[];
  proximasTareas: CrmTarea[];
  actividad: { id: number; leadId: number; leadNombre: string; tipo: string; fechaHora: string; descripcion: string }[];
  servicios: { nombre: string; total: number }[];
  canales: { nombre: string; total: number }[];
}

export function etiquetaEstado(id: string): string {
  return CRM_ESTADOS.find((e) => e.id === id)?.label || id;
}

export function etiquetaTarea(id: string): string {
  const map: Record<string, string> = {
    llamar: "Llamar al cliente",
    whatsapp: "Escribir por WhatsApp",
    cotizacion: "Enviar cotización",
    informacion: "Solicitar información adicional",
    reunion: "Agendar reunión",
    seguimiento_propuesta: "Dar seguimiento a una propuesta",
    retomar: "Retomar contacto",
  };
  return map[id] || id;
}

export function esEstadoValido(v: unknown): v is CrmEstado {
  return CRM_ESTADOS.some((e) => e.id === v);
}

export function esPrioridadValida(v: unknown): v is CrmPrioridad {
  return CRM_PRIORIDADES.includes(v as CrmPrioridad);
}

export function esTipoActividad(v: unknown): v is CrmTipoActividad {
  return CRM_TIPOS_ACTIVIDAD.includes(v as CrmTipoActividad);
}

export function esTipoTarea(v: unknown): v is CrmTipoTarea {
  return CRM_TIPOS_TAREA.includes(v as CrmTipoTarea);
}
