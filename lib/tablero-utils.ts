/**
 * Utilidades puras del tablero por colaborador.
 * Se pueden importar desde cliente y servidor (sin dependencias de Node).
 */

export type FiltroVencimiento = "hoy" | "semana" | "vencidas" | "sin_fecha";

export type TipoAdjuntoTablero =
  | "drive"
  | "figma"
  | "github"
  | "pdf"
  | "imagen"
  | "otro";

const TIPOS_ADJUNTO: TipoAdjuntoTablero[] = [
  "drive",
  "figma",
  "github",
  "pdf",
  "imagen",
  "otro",
];

export function normalizarTipoAdjunto(
  valor: unknown
): TipoAdjuntoTablero | null {
  return typeof valor === "string" &&
    (TIPOS_ADJUNTO as string[]).includes(valor)
    ? (valor as TipoAdjuntoTablero)
    : null;
}

/** Devuelve la URL normalizada si es http(s); cualquier otro esquema se rechaza. */
export function urlHttpSegura(valor: unknown): string | null {
  if (typeof valor !== "string") return null;
  const crudo = valor.trim();
  if (!crudo || crudo.length > 1000) return null;
  try {
    const url = new URL(crudo);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    return url.toString();
  } catch {
    return null;
  }
}

export function inferirTipoAdjunto(url: string): TipoAdjuntoTablero {
  const u = url.toLowerCase();
  if (u.includes("drive.google.") || u.includes("docs.google.")) return "drive";
  if (u.includes("figma.com")) return "figma";
  if (u.includes("github.com") || u.includes("gitlab.com")) return "github";
  const sinQuery = u.split(/[?#]/)[0];
  if (sinQuery.endsWith(".pdf")) return "pdf";
  if (/\.(png|jpe?g|gif|webp|svg|avif)$/.test(sinQuery)) return "imagen";
  return "otro";
}

/** Una columna se considera «Hecho» por su nombre (el tablero es libre). */
export function esColumnaHecha(titulo: string): boolean {
  const t = titulo
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
  return /\b(hecho|hecha|hechos|hechas|listo|lista|listos|listas|done|completad[oa]s?|finalizad[oa]s?|entregad[oa]s?)\b/.test(
    t
  );
}

export function fechaCortaTablero(valor?: string): string {
  if (!valor || !/^\d{4}-\d{2}-\d{2}$/.test(valor)) return "";
  const fecha = new Date(`${valor}T12:00:00`);
  if (Number.isNaN(fecha.getTime())) return "";
  return fecha.toLocaleDateString("es-CO", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function fechaHoraCorta(iso?: string): string {
  if (!iso) return "";
  const fecha = new Date(iso);
  if (Number.isNaN(fecha.getTime())) return "";
  return fecha.toLocaleString("es-CO", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/** Fecha local de hoy en formato YYYY-MM-DD (sin depender de UTC). */
export function hoyLocalISO(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate()
  ).padStart(2, "0")}`;
}

/** Días desde hoy hasta la fecha (negativo = vencida). */
export function diasHasta(fecha: string, hoy = hoyLocalISO()): number {
  const a = Date.parse(`${fecha}T00:00:00Z`);
  const b = Date.parse(`${hoy}T00:00:00Z`);
  if (Number.isNaN(a) || Number.isNaN(b)) return 0;
  return Math.round((a - b) / 86_400_000);
}

export function estaVencida(
  fechaVence: string | undefined,
  hoy = hoyLocalISO()
): boolean {
  return !!fechaVence && diasHasta(fechaVence, hoy) < 0;
}

export function coincideVencimiento(
  fechaVence: string | undefined,
  filtro: FiltroVencimiento,
  hoy = hoyLocalISO()
): boolean {
  if (filtro === "sin_fecha") return !fechaVence;
  if (!fechaVence) return false;
  const dias = diasHasta(fechaVence, hoy);
  if (filtro === "hoy") return dias === 0;
  if (filtro === "semana") return dias >= 0 && dias <= 7;
  if (filtro === "vencidas") return dias < 0;
  return true;
}

/** Minúsculas y sin tildes para búsquedas tolerantes. */
export function normalizarTexto(valor: string): string {
  return (valor || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

/** Color de texto legible (oscuro o blanco) sobre un fondo hex. */
export function contrasteTexto(hex: string): "#111827" | "#ffffff" {
  const m = /^#?([0-9a-fA-F]{6})$/.exec((hex || "").trim());
  if (!m) return "#ffffff";
  const n = parseInt(m[1], 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return lum > 0.62 ? "#111827" : "#ffffff";
}

export function iniciales(nombre: string): string {
  const partes = nombre
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (!partes.length) return "?";
  if (partes.length === 1) return partes[0].slice(0, 2).toUpperCase();
  return (partes[0][0] + partes[1][0]).toUpperCase();
}
