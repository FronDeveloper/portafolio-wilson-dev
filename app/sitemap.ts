import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/pricing";
import { SLUGS_SERVICIO } from "@/lib/servicios";
import { SLUGS_PROYECTO } from "@/lib/proyectos-contenido";

type Cambio = "weekly" | "monthly" | "yearly";

/**
 * Entradas bilingües (ES + EN) con hreflang es / en / x-default.
 * Cada URL de idioma se lista por separado, como pide Google.
 */
function bilingue(
  rutaEs: string,
  rutaEn: string,
  ahora: Date,
  cambio: Cambio,
  prioridad: number
): MetadataRoute.Sitemap {
  const languages = {
    es: `${SITE_URL}${rutaEs}`,
    en: `${SITE_URL}${rutaEn}`,
    "x-default": `${SITE_URL}${rutaEs}`,
  };
  const base = {
    lastModified: ahora,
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
  const ahora = new Date();

  const estaticas: MetadataRoute.Sitemap = [
    ...bilingue("/", "/en", ahora, "weekly", 1),
    ...bilingue("/servicios", "/en/services", ahora, "monthly", 0.9),
    ...bilingue("/projects", "/en/projects", ahora, "weekly", 0.9),
    ...bilingue("/about", "/en/about", ahora, "monthly", 0.8),
    ...bilingue("/contact", "/en/contact", ahora, "monthly", 0.8),
    {
      url: `${SITE_URL}/cotizar`,
      lastModified: ahora,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/fuzychat`,
      lastModified: ahora,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/alianzas`,
      lastModified: ahora,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${SITE_URL}/costo-tienda-online-colombia`,
      lastModified: ahora,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${SITE_URL}/privacidad`,
      lastModified: ahora,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${SITE_URL}/terminos`,
      lastModified: ahora,
      changeFrequency: "yearly",
      priority: 0.3,
    },
  ];

  const proyectos: MetadataRoute.Sitemap = SLUGS_PROYECTO.flatMap((slug) =>
    bilingue(
      `/projects/${slug}`,
      `/en/projects/${slug}`,
      ahora,
      "monthly",
      0.7
    )
  );

  const servicios: MetadataRoute.Sitemap = SLUGS_SERVICIO.flatMap((slug) =>
    bilingue(
      `/servicios/${slug}`,
      `/en/services/${slug}`,
      ahora,
      "monthly",
      0.7
    )
  );

  return [...estaticas, ...proyectos, ...servicios];
}
