import type { Metadata } from "next";
import { alternatesIdioma } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "Sobre Indexxel — Lanzamiento digital para emprendedores y pymes",
  description:
    "Indexxel es un estudio digital en Medellín, Colombia. Ayudamos a emprendedores y pymes a lanzar y hacer crecer su negocio en internet: páginas web, tiendas online, asistentes con IA y sistemas de gestión, con acompañamiento de la idea al lanzamiento.",
  keywords: [
    "indexxel",
    "estudio digital medellín",
    "lanzamiento digital para emprendedores",
    "páginas web para pymes colombia",
    "tiendas online para emprendimientos",
    "acompañamiento digital pymes",
  ],
  openGraph: {
    images: ["/og-indexxel.png"],
    title: "Sobre Indexxel — Lanzamiento digital para emprendedores y pymes",
    description:
      "Estudio digital en Medellín. Ayudamos a emprendedores y pymes a lanzar y hacer crecer su negocio en internet, sin barreras técnicas.",
    url: "/about",
  },
  alternates: alternatesIdioma("/about", "/en/about", "es"),
};

export default function AboutLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
