import type { Metadata } from "next";
import ProyectoDetalle from "@/components/ProyectoDetalle";
import {
  getContenidoProyecto,
  getProyectoPortada,
  getProyectoContenido,
  PROYECTOS_CONTENIDO,
} from "@/lib/proyectos-contenido";
import { alternatesIdioma } from "@/lib/i18n";

type Params = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return PROYECTOS_CONTENIDO.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const proyecto = getProyectoContenido(slug);
  if (!proyecto) return { title: "Proyecto no encontrado | Indexxel" };
  const c = getContenidoProyecto(proyecto, "es");
  return {
    title: `${c.title} — ${proyecto.tipo === "caso" ? "Caso de éxito" : "Solución lista para implementar"}`,
    description: c.description,
    alternates: alternatesIdioma(
      `/projects/${proyecto.slug}`,
      `/en/projects/${proyecto.slug}`,
      "es"
    ),
    openGraph: {
      title: c.title,
      description: c.description,
      url: `/projects/${proyecto.slug}`,
      images: [getProyectoPortada(proyecto)],
    },
  };
}

export default async function ProjectDetailPage({ params }: Params) {
  const { slug } = await params;
  return <ProyectoDetalle slug={slug} locale="es" />;
}
