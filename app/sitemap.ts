import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/pricing";
import { SLUGS_SERVICIO } from "@/lib/servicios";
import { SLUGS_PROYECTO } from "@/lib/proyectos-contenido";

type Cambio = "weekly" | "monthly" | "yearly";

/**
 * Entradas bilingües (ES + EN) con hreflang es / en / x-default.
 * Cada URL de idioma se lista por separado, como pide Google.
 *
 * Nota: no se emite `lastModified`. Antes se usaba `new Date()` en cada
 * petición, así que todas las URLs aparecían "modificadas" siempre; Google
 * ignora un lastmod que no refleja cambios reales. Sin él, el rastreo se
 * apoya en el contenido y en los enlaces internos.
 */
function bilingue(
  rutaEs: string,
  rutaEn: string,
  cambio: Cambio,
  prioridad: number
): MetadataRoute.Sitemap {
  const languages = {
    es: `${SITE_URL}${rutaEs}`,
    en: `${SITE_URL}${rutaEn}`,
    "x-default": `${SITE_URL}${rutaEs}`,
  };
  const base = {
    changeFrequency: cambio,
    priority: prioridad,
    alternates: { languages },
  };
  if (rutaEs === rutaEn) {
    return [{ url: `${SITE_URL}${rutaEs}`, ...base }];
  }
  return [
    { url: `${SITE_URL}${rutaEs}`, ...base },
    { url: `${SITE_URL}${rutaEn}`, ...base },
  ];
}

export default function sitemap(): MetadataRoute.Sitemap {
  const estaticas: MetadataRoute.Sitemap = [
    ...bilingue("/", "/en", "weekly", 1),
    ...bilingue("/servicios", "/en/services", "monthly", 0.9),
    ...bilingue("/projects", "/en/projects", "weekly", 0.9),
    ...bilingue("/about", "/en/about", "monthly", 0.8),
    ...bilingue("/contact", "/en/contact", "monthly", 0.8),
    {
      url: `${SITE_URL}/cotizar`,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/fuzychat`,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/alianzas`,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${SITE_URL}/costo-tienda-online-colombia`,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${SITE_URL}/privacidad`,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${SITE_URL}/terminos`,
      changeFrequency: "yearly",
      priority: 0.3,
    },
  ];

  const proyectos: MetadataRoute.Sitemap = SLUGS_PROYECTO.flatMap((slug) =>
    bilingue(`/projects/${slug}`, `/en/projects/${slug}`, "monthly", 0.7)
  );

  const servicios: MetadataRoute.Sitemap = SLUGS_SERVICIO.flatMap((slug) =>
    bilingue(`/servicios/${slug}`, `/en/services/${slug}`, "monthly", 0.7)
  );

  return [...estaticas, ...proyectos, ...servicios];
}
