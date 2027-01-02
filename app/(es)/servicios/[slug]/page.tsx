import type { Metadata } from "next";
import ServicioDetalle from "@/components/ServicioDetalle";
import {
  SLUGS_SERVICIO,
  getContenidoServicio,
  getServicio,
} from "@/lib/servicios";
import { alternatesIdioma } from "@/lib/i18n";

/**
 * /servicios/[slug] — una página por solución con problema, incluye,
 * público, solución relacionada, FAQs y JSON-LD.
 */

type Params = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return SLUGS_SERVICIO.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const servicio = getServicio(slug);
  if (!servicio) return { title: "Solución no encontrada | Indexxel" };
  const c = getContenidoServicio(servicio, "es");
  return {
    title: `${c.nombre} — Solución de Indexxel`,
    description: `${c.tagline} ${c.descripcion}`,
    alternates: alternatesIdioma(
      `/servicios/${servicio.slug}`,
      `/en/services/${servicio.slug}`,
      "es"
    ),
    openGraph: {
      title: `${c.nombre} — Solución de Indexxel`,
      description: c.tagline,
      url: `/servicios/${servicio.slug}`,
    },
  };
}

export default async function ServicioDetailPage({ params }: Params) {
  const { slug } = await params;
  return <ServicioDetalle slug={slug} locale="es" />;
}
