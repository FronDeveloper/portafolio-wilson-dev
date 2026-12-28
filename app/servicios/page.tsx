import type { Metadata } from "next";
import SolucionesPage from "@/components/SolucionesPage";
import { alternatesIdioma } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "Soluciones para lanzar y hacer crecer tu negocio",
  description:
    "Página web, tienda online, sistemas de gestión, automatizaciones con IA y aplicaciones móviles, organizados según la etapa de tu negocio: iniciar tu presencia digital, vender online o automatizar un negocio que ya vende.",
  alternates: alternatesIdioma("/servicios", "/en/services", "es"),
  openGraph: {
    url: "/servicios",
    title: "Soluciones para lanzar y hacer crecer tu negocio",
    description:
      "Página web, tienda online, automatización con IA y sistemas a medida según la etapa de tu negocio. Sin tecnicismos.",
  },
};

export default function ServiciosPage() {
  return <SolucionesPage locale="es" />;
}
