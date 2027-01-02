import type { Metadata } from "next";
import { alternatesIdioma } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "Contacto — Cuéntanos qué quieres lanzar o hacer crecer",
  description:
    "Cuéntanos qué quieres lanzar o hacer crecer: página web, tienda online, asistente con IA o sistema de gestión. Sin tecnicismos y con respuesta en menos de 24 horas hábiles.",
  keywords: [
    "crear página web para mi negocio",
    "tienda online para emprendedores",
    "asesoría digital pymes colombia",
    "indexxel contacto",
    "lanzar mi negocio en internet",
  ],
  openGraph: {
    images: ["/og-indexxel.png"],
    title: "Contacto — Cuéntanos qué quieres lanzar o hacer crecer",
    description:
      "Página web, tienda online, asistente con IA o sistema de gestión. Respuesta en menos de 24 horas hábiles, sin compromiso.",
    url: "/contact",
  },
  alternates: alternatesIdioma("/contact", "/en/contact", "es"),
};

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
