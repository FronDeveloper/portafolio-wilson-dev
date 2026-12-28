import type { Metadata } from "next";
import ServicioDetalle from "@/components/ServicioDetalle";
import {
  SLUGS_SERVICIO,
  getContenidoServicio,
  getServicio,
} from "@/lib/servicios";
import { alternatesIdioma } from "@/lib/i18n";

/**
 * /en/services/[slug] — versión inglesa de cada solución.
 */

type Params = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return SLUGS_SERVICIO.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const servicio = getServicio(slug);
  if (!servicio) return { title: "Solution not found | Indexxel" };
  const c = getContenidoServicio(servicio, "en");
  return {
    title: `${c.nombre} — Indexxel solution`,
    description: `${c.tagline} ${c.descripcion}`,
    alternates: alternatesIdioma(
      `/servicios/${servicio.slug}`,
      `/en/services/${servicio.slug}`,
      "en"
    ),
    openGraph: {
      locale: "en_US",
      title: `${c.nombre} — Indexxel solution`,
      description: c.tagline,
      url: `/en/services/${servicio.slug}`,
    },
  };
}

export default async function ServiceDetailPageEn({ params }: Params) {
  const { slug } = await params;
  return <ServicioDetalle slug={slug} locale="en" />;
}
