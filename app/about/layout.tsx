import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Sobre Indexxel — Desarrollo de software a medida",
  description:
    "Indexxel es un estudio de desarrollo de software en Medellín, Colombia. Construimos páginas web, tiendas online, SaaS, sistemas a medida, automatización e IA y aplicaciones móviles con Next.js, TypeScript y Supabase. Abiertos a nuevos proyectos.",
  keywords: [
    "indexxel",
    "estudio de desarrollo medellín",
    "desarrollo de software colombia",
    "páginas web, tiendas online, SaaS y aplicaciones móviles",
    "next.js typescript supabase",
  ],
  openGraph: {
    images: ["/og-indexxel.png"],
    title: "Sobre Indexxel — Desarrollo de software a medida",
    description:
      "Estudio de desarrollo de software en Medellín. Construimos páginas web, tiendas online, SaaS, sistemas a medida, automatización e IA y aplicaciones móviles con Next.js, TypeScript y Supabase.",
    url: "/about",
  },
  alternates: {
    canonical: "/about",
  },
};

export default function AboutLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}