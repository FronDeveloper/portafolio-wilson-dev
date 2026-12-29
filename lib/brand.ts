/**
 * Fuente única de la marca.
 * Cambiar el nombre aquí actualiza títulos, metadatos, JSON-LD y propuestas.
 */

export const BRAND = {
  name: "Indexxel",
  /** Qué es, para debajo del nombre. */
  descriptor: "Lanzamiento digital para emprendedores y pymes",
  /** Nombre público del fundador (foto de /about y menciones de marca). */
  founder: "Wilson Valencia",
  founderRole: "Fundador y desarrollador de software",
  /** Stack que se muestra en el hero. */
  stack: "Next.js · TypeScript · Supabase",
} as const;

/**
 * Titularidad legal de la marca comercial. Persona natural en Colombia.
 * El pie, la política de privacidad, los términos y los datos estructurados
 * salen de aquí para no divergir.
 */
export const LEGAL = {
  name: "Wilson Valencia Arroyo",
  nit: "1.006.192.106-8",
  city: "Itagüí, Antioquia, Colombia",
} as const;

export function lineaTitularidad(locale: "es" | "en" = "es") {
  if (locale === "en") {
    return `${BRAND.name} is a trade name operated by ${LEGAL.name} · NIT ${LEGAL.nit} · ${LEGAL.city}.`;
  }
  return `${BRAND.name} es una marca comercial operada por ${LEGAL.name} · NIT ${LEGAL.nit} · ${LEGAL.city}.`;
}
