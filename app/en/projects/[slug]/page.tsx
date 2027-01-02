import type { Metadata } from "next";
import ProyectoDetalle from "@/components/ProyectoDetalle";
import {
  PROYECTOS_CONTENIDO,
  getContenidoProyecto,
  getProyectoPortada,
  getProyectoContenido,
} from "@/lib/proyectos-contenido";
import { alternatesIdioma } from "@/lib/i18n";

type Params = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return PROYECTOS_CONTENIDO.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const proyecto = getProyectoContenido(slug);
  if (!proyecto) return { title: "Project not found | Indexxel" };
  const c = getContenidoProyecto(proyecto, "en");
  return {
    title: `${c.title} — ${proyecto.tipo === "caso" ? "Success story" : "Solution ready to implement"}`,
    description: c.description,
    alternates: alternatesIdioma(
      `/projects/${proyecto.slug}`,
      `/en/projects/${proyecto.slug}`,
      "en"
    ),
    openGraph: {
      locale: "en_US",
      title: c.title,
      description: c.description,
      url: `/en/projects/${proyecto.slug}`,
      images: [getProyectoPortada(proyecto)],
    },
  };
}

export default async function ProjectDetailPageEn({ params }: Params) {
  const { slug } = await params;
  return <ProyectoDetalle slug={slug} locale="en" />;
}
